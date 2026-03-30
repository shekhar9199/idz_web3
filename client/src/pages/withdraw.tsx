import { useState, useEffect, useCallback } from "react";
import { useLocation } from "wouter";
import { useAuth } from "@/lib/auth-context";
import { Users, Wallet, Withdrawals, Settings } from "@/lib/firestore";
import type { WithdrawalRequest, WalletTransaction } from "@shared/schema";
import { ArrowLeft, Loader2, Clock, CheckCircle, XCircle, AlertTriangle, ChevronDown, WalletIcon, ArrowDownCircle, RefreshCw, AlertCircle, Receipt } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";

const MIN_WITHDRAWAL = 200;
const INITIAL_COUNT = 10;

export default function WithdrawPage() {
  const { user, isLoading: authLoading } = useAuth();
  const [, navigate] = useLocation();
  const { toast } = useToast();

  const [walletBalance, setWalletBalance] = useState(0);
  const [taxPercent, setTaxPercent] = useState(18);
  const [amount, setAmount] = useState("");
  const [upiId, setUpiId] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [hasPending, setHasPending] = useState(false);
  const [history, setHistory] = useState<WithdrawalRequest[]>([]);
  const [payouts, setPayouts] = useState<WalletTransaction[]>([]);
  const [showAllPayouts, setShowAllPayouts] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    if (!user) return;
    try {
      setError(null);
      const [prof, tax, pending, hist, txns] = await Promise.all([
        Users.getById(user.id),
        Settings.getWithdrawalTaxPercent(),
        Withdrawals.hasPendingWithdrawal(user.id),
        Withdrawals.getByUser(user.id),
        Wallet.getTransactions(user.id),
      ]);
      setWalletBalance(prof?.walletBalance || 0);
      setTaxPercent(tax);
      setHasPending(pending);
      setHistory(hist);
      setPayouts(txns.filter(item => item.type === "admin_payout" || item.type === "withdrawal"));
    } catch {
      setError("Something went wrong");
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => { loadData(); }, [loadData]);

  useEffect(() => {
    if (!authLoading && !user) navigate("/auth");
  }, [user, authLoading, navigate]);

  if (!user) return null;

  const amountNum = parseInt(amount, 10) || 0;
  const taxAmount = Math.round((amountNum * taxPercent) / 100 * 100) / 100;
  const finalAmount = Math.round((amountNum - taxAmount) * 100) / 100;
  const isValid = amountNum >= MIN_WITHDRAWAL && amountNum <= walletBalance && upiId.trim().length >= 5 && !hasPending;

  async function handleSubmit() {
    if (!isValid || !user) return;

    if (!confirm(`Confirm withdrawal?\n\nAmount: ₹${amountNum}\nTax (${taxPercent}%): -₹${taxAmount.toFixed(2)}\nYou'll receive: ₹${finalAmount.toFixed(2)}\nUPI: ${upiId.trim()}`)) return;

    setSubmitting(true);
    try {
      await Wallet.addRupees(user.id, -amountNum);
      try {
        await Wallet.addTransaction({
          userId: user.id, type: "withdrawal", coins: 0, amountRupees: -amountNum,
          description: `Withdrawal request - ₹${amountNum} (UPI: ${upiId.trim()})`, createdAt: new Date().toISOString(),
        });
        await Withdrawals.create({
          userId: user.id, userName: user.name || "", userEmail: user.email || "",
          amount: amountNum, taxPercent, taxAmount, finalAmount, upiId: upiId.trim(), status: "pending",
          bankAccountName: "", bankAccountNumber: "", bankIfsc: "", bankName: "",
        });
      } catch {
        await Wallet.addRupees(user.id, amountNum);
        throw new Error("Failed");
      }
      toast({ title: "Request Submitted", description: `Your withdrawal of ₹${finalAmount.toFixed(2)} has been submitted.` });
      setAmount(""); setUpiId("");
      await loadData();
    } catch {
      toast({ title: "Error", description: "Something went wrong. Please try again.", variant: "destructive" });
    } finally { setSubmitting(false); }
  }

  function formatDate(iso: string) {
    const d = new Date(iso);
    const now = new Date();
    const diff = now.getTime() - d.getTime();
    if (diff < 60000) return "Just now";
    if (diff < 3600000) return `${Math.floor(diff / 60000)}m ago`;
    if (diff < 86400000) return `${Math.floor(diff / 3600000)}h ago`;
    return d.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: d.getFullYear() !== now.getFullYear() ? "numeric" : undefined });
  }

  const statusColors: Record<string, string> = { pending: "text-amber-500", approved: "text-green-500", failed: "text-red-500" };
  const statusIcons: Record<string, any> = { pending: Clock, approved: CheckCircle, failed: XCircle };

  const totalPaid = payouts.reduce((sum, p) => sum + Math.abs(p.amountRupees || 0), 0);
  const displayPayouts = showAllPayouts ? payouts : payouts.slice(0, INITIAL_COUNT);
  const remainingCount = payouts.length - INITIAL_COUNT;

  return (
    <div className="p-4 md:p-6 max-w-2xl mx-auto space-y-6" data-testid="withdraw-page">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="icon" onClick={() => navigate("/dashboard/wallet")} data-testid="button-back">
          <ArrowLeft className="w-5 h-5" />
        </Button>
        <h1 className="text-xl font-bold">Withdraw Money</h1>
      </div>

      {loading ? (
        <div className="flex justify-center py-12"><Loader2 className="w-8 h-8 animate-spin text-teal-600" /></div>
      ) : error ? (
        <div className="flex flex-col items-center py-16 gap-4">
          <AlertCircle className="w-12 h-12 text-muted-foreground" />
          <p className="font-medium">{error}</p>
          <Button onClick={() => { setError(null); setLoading(true); loadData(); }} className="gap-2">
            <RefreshCw className="w-4 h-4" /> Retry
          </Button>
        </div>
      ) : (
        <>
          <div className="bg-slate-50 dark:bg-slate-800 rounded-2xl border p-5 text-center">
            <p className="text-sm text-muted-foreground">Available Balance</p>
            <p className="text-2xl font-bold" data-testid="text-balance">₹{walletBalance.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</p>
          </div>

          {hasPending && (
            <div className="flex items-start gap-2 bg-amber-50 dark:bg-amber-900/10 border border-amber-200 dark:border-amber-800 rounded-xl p-3">
              <AlertTriangle className="w-4 h-4 text-amber-500 mt-0.5" />
              <p className="text-xs text-amber-700 dark:text-amber-300">You have a pending withdrawal request. Please wait for it to be processed.</p>
            </div>
          )}

          <div className="bg-white dark:bg-slate-800 rounded-2xl border p-5 space-y-4">
            <div>
              <label className="text-xs text-muted-foreground mb-1 block">Withdrawal Amount</label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground font-medium">₹</span>
                <Input
                  type="number" placeholder={`Min ₹${MIN_WITHDRAWAL}`} value={amount}
                  onChange={(e) => setAmount(e.target.value.replace(/[^0-9]/g, ""))}
                  className="pl-8 rounded-xl" disabled={hasPending} data-testid="input-withdraw-amount"
                />
              </div>
              {amountNum > 0 && amountNum < MIN_WITHDRAWAL && <p className="text-xs text-red-500 mt-1">Minimum withdrawal is ₹{MIN_WITHDRAWAL}</p>}
              {amountNum > walletBalance && <p className="text-xs text-red-500 mt-1">Amount exceeds your balance</p>}
            </div>

            <div>
              <label className="text-xs text-muted-foreground mb-1 block">UPI ID</label>
              <Input
                placeholder="yourname@upi" value={upiId} onChange={(e) => setUpiId(e.target.value)}
                className="rounded-xl" disabled={hasPending} data-testid="input-upi-id"
              />
            </div>

            {amountNum >= MIN_WITHDRAWAL && amountNum <= walletBalance && (
              <div className="bg-green-50 dark:bg-green-900/10 border border-green-200 dark:border-green-800 rounded-xl p-4 space-y-2">
                <p className="text-sm font-semibold">Tax Breakdown</p>
                <div className="flex justify-between text-sm"><span className="text-muted-foreground">Amount</span><span>₹{amountNum.toLocaleString("en-IN")}</span></div>
                <div className="flex justify-between text-sm"><span className="text-red-500">Tax ({taxPercent}%)</span><span className="text-red-500">-₹{taxAmount.toFixed(2)}</span></div>
                <div className="h-px bg-green-200 dark:bg-green-800" />
                <div className="flex justify-between text-sm font-bold"><span className="text-green-600">You'll Receive</span><span className="text-green-600">₹{finalAmount.toFixed(2)}</span></div>
              </div>
            )}

            <Button onClick={handleSubmit} disabled={!isValid || submitting} className="w-full bg-teal-600 hover:bg-teal-700 rounded-xl" data-testid="button-submit-withdrawal">
              {submitting ? <Loader2 className="w-5 h-5 animate-spin" /> : hasPending ? "Withdrawal Pending..." : isValid ? `Withdraw ₹${finalAmount.toFixed(2)}` : "Enter details to withdraw"}
            </Button>
          </div>

          {payouts.length > 0 && (
            <div>
              <div className="bg-blue-50 dark:bg-blue-900/10 border border-blue-200/50 dark:border-blue-800/30 rounded-2xl p-6 text-center mb-4">
                <div className="w-12 h-12 rounded-full bg-teal-500/10 flex items-center justify-center mx-auto mb-3">
                  <WalletIcon className="w-6 h-6 text-teal-600" />
                </div>
                <p className="text-sm text-muted-foreground mb-1">Total Payouts Received</p>
                <p className="text-3xl font-bold" data-testid="text-total-payouts">₹{totalPaid.toLocaleString("en-IN")}</p>
                <p className="text-xs text-muted-foreground mt-1">{payouts.length} {payouts.length !== 1 ? "payouts" : "payout"}</p>
              </div>

              <h3 className="font-semibold mb-3">Payout History</h3>
              <div className="bg-white dark:bg-slate-800 rounded-2xl border overflow-hidden">
                {displayPayouts.map((p, i) => {
                  const desc = p.description || "";
                  const bankMatch = desc.match(/to\s+(.+?)\s+\*{4}(\d+)$/);
                  const noteMatch = desc.match(/\(([^)]+)\)/);
                  return (
                    <div key={p.id}>
                      {i > 0 && <div className="h-px bg-slate-100 dark:bg-slate-700 ml-16" />}
                      <div className="flex items-center gap-3 p-4">
                        <div className="w-10 h-10 rounded-full flex items-center justify-center bg-teal-500/10">
                          <ArrowDownCircle className="w-5 h-5 text-teal-600" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-semibold">₹{Math.abs(p.amountRupees || 0).toLocaleString("en-IN")}</p>
                          <p className="text-xs text-muted-foreground truncate">
                            {bankMatch ? `${bankMatch[1]} ****${bankMatch[2]}` : "Bank Transfer"} · {formatDate(p.createdAt)}
                          </p>
                          {noteMatch && <p className="text-[11px] text-muted-foreground italic truncate">{noteMatch[1]}</p>}
                        </div>
                        <span className="text-xs font-semibold text-teal-600 bg-teal-500/10 px-2.5 py-1 rounded-lg">Paid</span>
                      </div>
                    </div>
                  );
                })}
              </div>
              {payouts.length > INITIAL_COUNT && !showAllPayouts && (
                <button
                  onClick={() => setShowAllPayouts(true)}
                  className="w-full mt-3 py-3 flex items-center justify-center gap-1.5 bg-slate-50 dark:bg-slate-800 border rounded-2xl text-sm font-semibold text-teal-600"
                  data-testid="button-show-more-payouts"
                >
                  Show {remainingCount} more {remainingCount === 1 ? "payout" : "payouts"}
                  <ChevronDown className="w-4 h-4" />
                </button>
              )}
            </div>
          )}

          {history.length > 0 && (
            <div>
              <h3 className="font-semibold mb-3">Withdrawal Requests</h3>
              <div className="bg-white dark:bg-slate-800 rounded-2xl border overflow-hidden">
                {history.map((w, i) => {
                  const StIcon = statusIcons[w.status] || Clock;
                  const stColor = statusColors[w.status] || "text-slate-500";
                  return (
                    <div key={w.id}>
                      {i > 0 && <div className="h-px bg-slate-100 dark:bg-slate-700 ml-16" />}
                      <div className="flex items-center gap-3 p-4">
                        <div className="w-9 h-9 rounded-full flex items-center justify-center bg-slate-100 dark:bg-slate-700">
                          <StIcon className={`w-4 h-4 ${stColor}`} />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium">₹{w.amount.toLocaleString("en-IN")}</p>
                          <p className="text-xs text-muted-foreground">UPI: {w.upiId} · {new Date(w.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}</p>
                        </div>
                        <div className="text-right">
                          <span className={`text-xs font-semibold ${stColor} capitalize`}>{w.status}</span>
                          <p className="text-xs text-muted-foreground">₹{w.finalAmount.toFixed(2)} net</p>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
