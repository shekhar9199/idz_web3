import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { useAuth } from "@/lib/auth-context";
import { Orders, Wallet, Bookings, Settings, atomicPurchase } from "@/lib/firestore";
import type { MetaAdsPricing } from "@shared/schema";
import { ArrowLeft, Megaphone, Check, Loader2, Eye, EyeOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";

type AdsPlan = "one-time" | "manage-weekly" | "manage-15days" | "manage-monthly";

export default function ServiceDetailPage() {
  const { user } = useAuth();
  const [, navigate] = useLocation();
  const { toast } = useToast();

  const [selectedPlan, setSelectedPlan] = useState<AdsPlan | null>(null);
  const [showCredentials, setShowCredentials] = useState(false);
  const [customerName, setCustomerName] = useState(user?.name || "");
  const [customerPhone, setCustomerPhone] = useState(user?.phone || "");
  const [fbId, setFbId] = useState("");
  const [fbPassword, setFbPassword] = useState("");
  const [igId, setIgId] = useState("");
  const [igPassword, setIgPassword] = useState("");
  const [showFbPass, setShowFbPass] = useState(false);
  const [showIgPass, setShowIgPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [booked, setBooked] = useState(false);
  const [pricing, setPricing] = useState<MetaAdsPricing>({
    oneTime: 349, weekly: 499, fifteenDays: 849, monthly: 1499,
    origOneTime: 500, origWeekly: 699, origFifteenDays: 1399, origMonthly: 2999,
  });

  useEffect(() => { Settings.getMetaAdsPricing().then(setPricing).catch(() => {}); }, []);

  function getPlanPrice(plan: AdsPlan | null): number {
    if (plan === "one-time") return pricing.oneTime;
    if (plan === "manage-weekly") return pricing.weekly;
    if (plan === "manage-15days") return pricing.fifteenDays;
    if (plan === "manage-monthly") return pricing.monthly;
    return 0;
  }
  function getPlanName(plan: AdsPlan | null): string {
    if (plan === "one-time") return "One Time Ads Setup";
    if (plan === "manage-weekly") return "Manage Ads - 1 Week";
    if (plan === "manage-15days") return "Manage Ads - 15 Days";
    if (plan === "manage-monthly") return "Manage Ads - 1 Month";
    return "";
  }

  function handleSelectPlan(plan: AdsPlan) {
    setSelectedPlan(plan);
    setShowCredentials(true);
  }

  function handleBack() {
    if (showCredentials && !booked) {
      setShowCredentials(false);
      setSelectedPlan(null);
    } else {
      navigate("/dashboard/meta-ads");
    }
  }

  async function handleSubmit() {
    if (!customerName.trim() || !customerPhone.trim()) {
      toast({ title: "Missing Fields", description: "Please enter your name and phone number", variant: "destructive" }); return;
    }
    if (!fbId.trim() || !fbPassword.trim() || !igId.trim() || !igPassword.trim()) {
      toast({ title: "Missing Fields", description: "Please enter all Facebook & Instagram credentials", variant: "destructive" }); return;
    }
    if (!user || !selectedPlan) return;

    const priceRs = getPlanPrice(selectedPlan);
    setLoading(true);
    try {
      const balance = await Wallet.getRupeeBalance(user.id);
      if (balance < priceRs) {
        toast({ title: "Insufficient Balance", description: `You need ₹${priceRs} but have ₹${balance.toFixed(2)}. Please add money first.`, variant: "destructive" });
        setLoading(false);
        return;
      }

      await atomicPurchase({
        userId: user.id,
        amount: priceRs,
        orderData: {
          user_id: user.id,
          user_name: customerName.trim(),
          user_email: user.email || "",
          service_name: "Meta Ads Setup",
          plan: getPlanName(selectedPlan),
          price: String(priceRs),
          details: `Phone: ${customerPhone.trim()} | FB ID: ${fbId.trim()} | FB Pass: ${fbPassword.trim()} | IG ID: ${igId.trim()} | IG Pass: ${igPassword.trim()} | Paid via Wallet (₹${priceRs})`,
          fb_id: fbId.trim(),
          fb_password: fbPassword.trim(),
          ig_id: igId.trim(),
          ig_password: igPassword.trim(),
          customer_phone: customerPhone.trim(),
        },
        description: `Payment for ${getPlanName(selectedPlan)}`,
      });

      Bookings.save({
        serviceId: `meta-ads-${selectedPlan}`,
        name: customerName.trim(),
        email: user.email || "",
        requirement: `Plan: ${getPlanName(selectedPlan)} | Phone: ${customerPhone.trim()} | FB ID: ${fbId.trim()} | IG ID: ${igId.trim()}`,
      }).catch(() => {});

      setBooked(true);
      toast({ title: "Order Placed!", description: `Your ${getPlanName(selectedPlan)} has been booked successfully.` });
    } catch {
      toast({ title: "Error", description: "Failed to process. Please try again.", variant: "destructive" });
    } finally { setLoading(false); }
  }

  const fmtPrice = (n: number) => n.toLocaleString("en-IN");

  if (booked) {
    return (
      <div className="p-4 md:p-6 max-w-2xl mx-auto text-center py-20">
        <div className="w-20 h-20 bg-green-100 dark:bg-green-900/20 rounded-full flex items-center justify-center mx-auto mb-4">
          <Check className="w-10 h-10 text-green-600" />
        </div>
        <h2 className="text-2xl font-bold mb-2">Order Placed!</h2>
        <p className="text-slate-500 mb-6">Your Meta Ads setup request has been submitted. We'll start working on it shortly.</p>
        <Button onClick={() => navigate("/dashboard/orders")} className="bg-teal-600 hover:bg-teal-700 rounded-xl">View Orders</Button>
      </div>
    );
  }

  return (
    <div className="p-4 md:p-6 max-w-2xl mx-auto" data-testid="service-detail-page">
      <div className="flex items-center gap-3 mb-6">
        <button onClick={handleBack} className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg">
          <ArrowLeft className="w-5 h-5" />
        </button>
        <h1 className="text-xl font-bold">Meta Ads Setup</h1>
      </div>

      <div className="bg-gradient-to-br from-teal-600 to-emerald-700 rounded-2xl p-6 text-white mb-6">
        <div className="w-16 h-16 bg-white/20 rounded-2xl flex items-center justify-center mb-3">
          <Megaphone className="w-8 h-8" />
        </div>
        <h2 className="text-xl font-bold">Meta Ads Setup</h2>
        <p className="text-sm text-teal-100">Facebook & Instagram Advertising</p>
      </div>

      {!showCredentials ? (
        <div className="space-y-4">
          <h3 className="font-semibold">Choose Your Plan</h3>

          <button
            onClick={() => handleSelectPlan("one-time")}
            className="w-full bg-white dark:bg-slate-800 rounded-2xl border p-5 text-left hover:border-indigo-300 transition-all"
            data-testid="plan-one-time"
          >
            <span className="inline-block px-3 py-1 bg-gradient-to-r from-indigo-500 to-indigo-400 text-white text-xs font-semibold rounded-full mb-2">Basic Plan</span>
            <div className="flex justify-between items-center">
              <div>
                <h4 className="font-bold">One Time Ads Setup</h4>
                <p className="text-xs text-slate-500 mt-1">Complete one-time FB & IG ad campaign setup</p>
              </div>
              <div className="text-right">
                <p className="text-xs text-slate-400 line-through">₹{fmtPrice(pricing.origOneTime)}</p>
                <p className="text-xl font-bold text-teal-600">₹{fmtPrice(pricing.oneTime)}</p>
                <p className="text-xs text-green-600 font-semibold">Save ₹{fmtPrice(pricing.origOneTime - pricing.oneTime)}</p>
              </div>
            </div>
          </button>

          <div className="bg-white dark:bg-slate-800 rounded-2xl border p-5">
            <span className="inline-block px-3 py-1 bg-gradient-to-r from-orange-500 to-orange-400 text-white text-xs font-semibold rounded-full mb-3">Premium Plan</span>
            <h4 className="font-bold mb-1">Manage Ads Setup</h4>
            <p className="text-xs text-slate-500 mb-4">Full management with daily monitoring, optimization & reports</p>
            <div className="space-y-2">
              {([
                { key: "manage-weekly" as AdsPlan, duration: "1 Week", price: pricing.weekly, orig: pricing.origWeekly },
                { key: "manage-15days" as AdsPlan, duration: "15 Days", price: pricing.fifteenDays, orig: pricing.origFifteenDays, recommended: true },
                { key: "manage-monthly" as AdsPlan, duration: "1 Month", price: pricing.monthly, orig: pricing.origMonthly },
              ]).map((plan) => (
                <button
                  key={plan.key}
                  onClick={() => handleSelectPlan(plan.key)}
                  className={`w-full flex items-center justify-between p-4 rounded-xl border transition-all ${plan.recommended ? "border-teal-300 bg-teal-50/50 dark:bg-teal-900/10" : "hover:border-slate-300"}`}
                  data-testid={`plan-${plan.key}`}
                >
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-sm">{plan.duration}</span>
                    {plan.recommended && <span className="text-[10px] px-2 py-0.5 bg-teal-600 text-white rounded-full font-semibold">Recommended</span>}
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-slate-400 line-through">₹{fmtPrice(plan.orig)}</p>
                    <p className="font-bold text-teal-600">₹{fmtPrice(plan.price)}</p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="bg-teal-50 dark:bg-teal-900/10 rounded-xl p-3 text-sm text-teal-700 dark:text-teal-300 font-medium">
            Selected: {getPlanName(selectedPlan)} - ₹{fmtPrice(getPlanPrice(selectedPlan))}
          </div>

          <div className="bg-white dark:bg-slate-800 rounded-2xl border p-5 space-y-4">
            <h3 className="font-semibold">Your Details</h3>
            <div>
              <label className="text-xs text-slate-500 mb-1 block">Full Name</label>
              <Input value={customerName} onChange={(e) => setCustomerName(e.target.value)} placeholder="Your name" className="rounded-xl" data-testid="input-customer-name" />
            </div>
            <div>
              <label className="text-xs text-slate-500 mb-1 block">Phone Number</label>
              <Input value={customerPhone} onChange={(e) => setCustomerPhone(e.target.value)} placeholder="10-digit phone" className="rounded-xl" data-testid="input-customer-phone" />
            </div>
          </div>

          <div className="bg-white dark:bg-slate-800 rounded-2xl border p-5 space-y-4">
            <h3 className="font-semibold">Facebook Credentials</h3>
            <div>
              <label className="text-xs text-slate-500 mb-1 block">Facebook ID / Email</label>
              <Input value={fbId} onChange={(e) => setFbId(e.target.value)} placeholder="Facebook ID or Email" className="rounded-xl" data-testid="input-fb-id" />
            </div>
            <div className="relative">
              <label className="text-xs text-slate-500 mb-1 block">Facebook Password</label>
              <Input type={showFbPass ? "text" : "password"} value={fbPassword} onChange={(e) => setFbPassword(e.target.value)} placeholder="Facebook Password" className="rounded-xl pr-10" data-testid="input-fb-password" />
              <button type="button" onClick={() => setShowFbPass(!showFbPass)} className="absolute right-3 top-8 text-slate-400 hover:text-slate-600">
                {showFbPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <div className="bg-white dark:bg-slate-800 rounded-2xl border p-5 space-y-4">
            <h3 className="font-semibold">Instagram Credentials</h3>
            <div>
              <label className="text-xs text-slate-500 mb-1 block">Instagram ID / Username</label>
              <Input value={igId} onChange={(e) => setIgId(e.target.value)} placeholder="Instagram username" className="rounded-xl" data-testid="input-ig-id" />
            </div>
            <div className="relative">
              <label className="text-xs text-slate-500 mb-1 block">Instagram Password</label>
              <Input type={showIgPass ? "text" : "password"} value={igPassword} onChange={(e) => setIgPassword(e.target.value)} placeholder="Instagram Password" className="rounded-xl pr-10" data-testid="input-ig-password" />
              <button type="button" onClick={() => setShowIgPass(!showIgPass)} className="absolute right-3 top-8 text-slate-400 hover:text-slate-600">
                {showIgPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <Button onClick={handleSubmit} disabled={loading} className="w-full bg-teal-600 hover:bg-teal-700 rounded-xl h-12 text-base" data-testid="button-submit-order">
            {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : `Pay ₹${fmtPrice(getPlanPrice(selectedPlan))} & Book`}
          </Button>
        </div>
      )}
    </div>
  );
}
