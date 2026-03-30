import { useState, useEffect } from "react";
import { useLocation, useSearch } from "wouter";
import { useAuth } from "@/lib/auth-context";
import { WalletOrders, Settings } from "@/lib/firestore";
import type { WalletOrder } from "@shared/schema";
import { ArrowLeft, Copy, Loader2, CheckCircle, Clock, Hourglass } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";

export default function UpiPaymentPage() {
  const { user } = useAuth();
  const [, navigate] = useLocation();
  const search = useSearch();
  const params = new URLSearchParams(search);
  const amount = parseInt(params.get("amount") || "0", 10);
  const existingOrderId = params.get("orderId");
  const isWaitingMode = params.get("mode") === "waiting";
  const { toast } = useToast();

  const [walletOrder, setWalletOrder] = useState<WalletOrder | null>(null);
  const [creating, setCreating] = useState(true);
  const [utr, setUtr] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [upiId, setUpiId] = useState("");
  const [upiName, setUpiName] = useState("");
  const [qrCodeImage, setQrCodeImage] = useState("");

  useEffect(() => {
    Settings.getUpiSettings().then((s) => { setUpiId(s.upiId); setUpiName(s.upiName); setQrCodeImage(s.qrCodeImage || ""); }).catch(() => { setUpiId("shekhar9267@ibl"); setUpiName("Shekhar Cricket Club"); });
  }, []);

  useEffect(() => {
    if (!user) { setCreating(false); return; }
    if (existingOrderId) {
      WalletOrders.getById(existingOrderId).then((order) => {
        if (order) {
          setWalletOrder(order);
          if (order.utr) { setUtr(order.utr); setSubmitted(true); }
        }
      }).catch(() => {}).finally(() => setCreating(false));
      return;
    }
    if (!amount || amount <= 0) { setCreating(false); return; }

    const sessionKey = `walletOrder_${user.id}_${amount}`;
    const savedOrderId = sessionStorage.getItem(sessionKey);
    if (savedOrderId) {
      WalletOrders.getById(savedOrderId).then((order) => {
        if (order && (order.status === "pending" || order.status === "verification_pending")) {
          setWalletOrder(order);
          if (order.utr) { setUtr(order.utr); setSubmitted(true); }
        } else if (order && order.status === "paid") {
          sessionStorage.removeItem(sessionKey);
          setWalletOrder(order);
          setSubmitted(true);
        } else {
          sessionStorage.removeItem(sessionKey);
          createNewOrder();
        }
      }).catch(() => createNewOrder()).finally(() => setCreating(false));
      return;
    }

    function createNewOrder() {
      WalletOrders.create({
        orderId: `WO-${Date.now()}`,
        userId: user!.id, userName: user!.name || "User", userEmail: user!.email || "",
        amount, status: "pending", utr: "", createdAt: new Date().toISOString(),
      }).then((order) => {
        setWalletOrder(order);
        sessionStorage.setItem(sessionKey, order.id);
      }).catch(() => {}).finally(() => setCreating(false));
    }
    createNewOrder();
  }, [user, amount, existingOrderId]);

  async function handleCopyUPI() {
    await navigator.clipboard.writeText(upiId);
    toast({ title: "Copied", description: "UPI ID copied to clipboard" });
  }

  async function handleSubmitUTR() {
    if (!utr.trim() || utr.trim().length < 6) {
      toast({ title: "Invalid UTR", description: "Enter a valid UTR/Transaction ID (at least 6 characters)", variant: "destructive" });
      return;
    }
    if (!walletOrder) return;
    setSubmitting(true);
    try {
      await WalletOrders.updateUtr(walletOrder.id, utr.trim());
      setSubmitted(true);
      toast({ title: "UTR Submitted", description: "Our team will verify your payment." });
    } catch {
      toast({ title: "Error", description: "Failed to submit UTR", variant: "destructive" });
    } finally { setSubmitting(false); }
  }

  if (creating) {
    return (
      <div className="flex flex-col items-center justify-center py-20 gap-3">
        <Loader2 className="w-8 h-8 animate-spin text-teal-600" />
        <p className="text-sm text-slate-500">Creating order...</p>
      </div>
    );
  }

  const displayAmount = walletOrder?.amount || amount;

  if ((submitted || isWaitingMode) && walletOrder) {
    return (
      <div className="p-4 md:p-6 max-w-2xl mx-auto space-y-6" data-testid="payment-status-page">
        <div className="flex items-center gap-3">
          <button onClick={() => navigate("/dashboard/wallet")} className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg">
            <ArrowLeft className="w-5 h-5" />
          </button>
          <h1 className="text-lg font-bold">Payment Status</h1>
        </div>

        <div className="text-center py-4">
          <div className="w-20 h-20 bg-amber-100 dark:bg-amber-900/20 rounded-full flex items-center justify-center mx-auto mb-3">
            <Hourglass className="w-10 h-10 text-amber-500" />
          </div>
          <h2 className="text-xl font-bold">Verification In Progress</h2>
          <p className="text-sm text-slate-500 mt-1">Our team is verifying your payment. Amount will be credited once confirmed.</p>
        </div>

        <div className="bg-slate-50 dark:bg-slate-800 rounded-2xl border p-5 space-y-3">
          <div className="flex justify-between"><span className="text-sm text-slate-400">Amount</span><span className="text-lg font-bold text-teal-600">₹{displayAmount}</span></div>
          <div className="h-px bg-slate-200 dark:bg-slate-700" />
          <div className="flex justify-between"><span className="text-sm text-slate-400">Order ID</span><span className="text-sm font-medium">{walletOrder.orderId}</span></div>
          <div className="h-px bg-slate-200 dark:bg-slate-700" />
          <div className="flex justify-between"><span className="text-sm text-slate-400">UTR</span><span className="text-sm font-medium">{utr || walletOrder.utr}</span></div>
          <div className="h-px bg-slate-200 dark:bg-slate-700" />
          <div className="flex justify-between items-center"><span className="text-sm text-slate-400">Status</span><span className="text-xs font-semibold px-2.5 py-1 bg-amber-100 text-amber-600 rounded-lg">Verifying</span></div>
        </div>

        <div className="space-y-3 border-l-2 border-slate-200 dark:border-slate-700 pl-4 ml-2">
          {[
            { title: "Payment Made", sub: "UPI payment completed", done: true },
            { title: "UTR Submitted", sub: "Transaction reference shared", done: true },
            { title: "Under Verification", sub: "Team is reviewing", active: true },
            { title: "Wallet Credited", sub: "Balance added to wallet", pending: true },
          ].map((step, i) => (
            <div key={i} className="flex items-center gap-3 relative">
              <div className={`w-3 h-3 rounded-full -ml-[22px] ${step.done ? "bg-green-500" : step.active ? "bg-amber-500" : "bg-slate-300"}`} />
              <div className="flex-1">
                <p className={`text-sm font-medium ${step.active ? "text-amber-600" : step.pending ? "text-slate-400" : ""}`}>{step.title}</p>
                <p className="text-xs text-slate-400">{step.sub}</p>
              </div>
              {step.done && <CheckCircle className="w-4 h-4 text-green-500" />}
              {step.active && <Loader2 className="w-4 h-4 text-amber-500 animate-spin" />}
            </div>
          ))}
        </div>

        <div className="bg-amber-50 dark:bg-amber-900/10 border border-amber-200 dark:border-amber-800 rounded-xl p-3 flex items-start gap-2">
          <Clock className="w-4 h-4 text-amber-500 mt-0.5" />
          <p className="text-xs text-amber-700 dark:text-amber-300">Usually takes 5-10 minutes. Contact support if not credited within 30 minutes.</p>
        </div>

        <Button onClick={() => navigate("/dashboard/wallet")} className="w-full bg-teal-600 hover:bg-teal-700 rounded-xl h-12" data-testid="button-back-wallet">
          Back to Wallet
        </Button>
      </div>
    );
  }

  return (
    <div className="p-4 md:p-6 max-w-2xl mx-auto space-y-6" data-testid="upi-payment-page">
      <div className="flex items-center gap-3">
        <button onClick={() => navigate("/dashboard/wallet")} className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg">
          <ArrowLeft className="w-5 h-5" />
        </button>
        <h1 className="text-lg font-bold">UPI Payment</h1>
      </div>

      <div className="bg-slate-50 dark:bg-slate-800 rounded-2xl border p-5 text-center">
        <p className="text-sm text-slate-400">Amount to Pay</p>
        <p className="text-3xl font-bold text-teal-600" data-testid="text-payment-amount">₹{displayAmount}</p>
        <p className="text-xs text-slate-400 mt-1">Order: {walletOrder?.orderId}</p>
      </div>

      <div className="bg-white dark:bg-slate-800 rounded-2xl border p-5 space-y-4">
        <h3 className="font-semibold">Step 1: Pay via UPI</h3>
        <p className="text-xs text-slate-500">Scan the QR code or copy the UPI ID below, open any UPI app (GPay, PhonePe, Paytm), and send ₹{displayAmount}.</p>

        {qrCodeImage && (
          <div className="flex justify-center py-2">
            <div className="bg-white rounded-2xl p-4 border shadow-sm">
              <img src={qrCodeImage} alt="Payment QR Code" className="w-52 h-52 object-contain rounded-lg" data-testid="img-qr-code" />
              <p className="text-center text-xs text-slate-500 mt-2">Scan to pay ₹{displayAmount}</p>
            </div>
          </div>
        )}

        <div className="flex items-center gap-2 bg-slate-50 dark:bg-slate-700 rounded-xl p-4">
          <div className="flex-1">
            <p className="text-xs text-slate-400">UPI ID</p>
            <p className="font-bold text-base" data-testid="text-upi-id">{upiId}</p>
            <p className="text-xs text-slate-400 mt-0.5">Pay to: {upiName}</p>
          </div>
          <Button onClick={handleCopyUPI} className="bg-teal-600 hover:bg-teal-700 rounded-xl gap-2" data-testid="button-copy-upi">
            <Copy className="w-4 h-4" /> Copy
          </Button>
        </div>
      </div>

      <div className="bg-white dark:bg-slate-800 rounded-2xl border p-5 space-y-4">
        <h3 className="font-semibold">Step 2: Enter UTR / Transaction ID</h3>
        <p className="text-xs text-slate-500">After payment, enter the UTR/Transaction ID from your UPI app for verification.</p>
        <Input
          value={utr}
          onChange={(e) => setUtr(e.target.value)}
          placeholder="Enter UTR / Transaction ID"
          className="rounded-xl"
          data-testid="input-utr"
        />
        <Button
          onClick={handleSubmitUTR}
          disabled={!utr.trim() || utr.trim().length < 6 || submitting}
          className="w-full bg-teal-600 hover:bg-teal-700 rounded-xl h-12"
          data-testid="button-submit-utr"
        >
          {submitting ? <Loader2 className="w-5 h-5 animate-spin" /> : "Submit for Verification"}
        </Button>
      </div>
    </div>
  );
}
