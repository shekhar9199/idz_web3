import { useState, useEffect, useCallback, useMemo } from "react";
import { useLocation } from "wouter";
import { useAuth } from "@/lib/auth-context";
import { Users, Wallet as WalletService } from "@/lib/firestore";
import type { UserProfile, WalletTransaction } from "@shared/schema";
import {
  ArrowLeft, Plus, Loader2, Receipt, Coins,
  Wallet as WalletIcon, CreditCard,
  RefreshCw, AlertCircle, ChevronRight, Shield, Star,
  ArrowUpRight, ArrowDownLeft, Gift, Zap, RotateCcw,
  TrendingUp, TrendingDown, Award, CheckCircle, Lock,
  Headphones,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

const PRESETS = [50, 100, 200, 500, 1000];
const MIN_ADD_AMOUNT = 50;
const REDEEM_PRESETS = [100, 200, 500, 1000];

const TX_TYPES_CREDIT = ["referral_reward", "bonus", "admin_credit", "withdrawal_refund", "level_commission", "spin_reward", "referral_bonus", "welcome_bonus"];
const TX_TYPES_DEBIT = ["deduction", "withdrawal", "admin_payout"];
const TX_TYPES_REWARD = ["referral_reward", "referral_bonus", "welcome_bonus", "spin_reward", "level_commission", "bonus"];

function txIcon(type: WalletTransaction["type"]) {
  switch (type) {
    case "deduction": return <ArrowUpRight className="w-4 h-4" />;
    case "withdrawal": case "admin_payout": return <ArrowUpRight className="w-4 h-4" />;
    case "referral_reward": case "referral_bonus": case "level_commission": return <Gift className="w-4 h-4" />;
    case "welcome_bonus": case "bonus": case "spin_reward": return <Zap className="w-4 h-4" />;
    case "withdrawal_refund": case "admin_credit": return <ArrowDownLeft className="w-4 h-4" />;
    case "redemption": return <RotateCcw className="w-4 h-4" />;
    default: return <ArrowDownLeft className="w-4 h-4" />;
  }
}

function txIconColor(type: WalletTransaction["type"]) {
  switch (type) {
    case "deduction": case "withdrawal": case "admin_payout": return { bg: "rgba(239,68,68,0.1)", fg: "#f87171" };
    case "referral_reward": case "referral_bonus": case "level_commission": return { bg: "rgba(139,92,246,0.1)", fg: "#a78bfa" };
    case "welcome_bonus": case "bonus": case "spin_reward": return { bg: "rgba(245,158,11,0.1)", fg: "#fbbf24" };
    case "redemption": return { bg: "rgba(20,184,166,0.1)", fg: "#2dd4bf" };
    default: return { bg: "rgba(16,185,129,0.1)", fg: "#34d399" };
  }
}

function txAmountColor(type: WalletTransaction["type"]) {
  if (TX_TYPES_DEBIT.includes(type)) return "#f87171";
  return "#34d399";
}

function txSign(type: WalletTransaction["type"]) {
  return TX_TYPES_DEBIT.includes(type) ? "-" : "+";
}

function txLabel(type: WalletTransaction["type"]) {
  const map: Record<string, string> = {
    referral_reward: "Referral Reward", bonus: "Bonus", deduction: "Deduction",
    admin_credit: "Wallet Credit", redemption: "Coin Redemption", withdrawal: "Withdrawal",
    withdrawal_refund: "Withdrawal Refund", level_commission: "Commission", spin_reward: "Spin Reward",
    referral_bonus: "Referral Bonus", welcome_bonus: "Welcome Bonus", admin_payout: "Payout",
  };
  return map[type] || type;
}

function formatDate(iso: string) {
  const d = new Date(iso);
  return d.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
}

function formatTime(iso: string) {
  const d = new Date(iso);
  return d.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" });
}

type TxFilter = "all" | "credits" | "debits" | "rewards";

export default function WalletPage() {
  const { user, isLoading: authLoading } = useAuth();
  const [, navigate] = useLocation();
  const { toast } = useToast();

  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [addMoneyVisible, setAddMoneyVisible] = useState(false);
  const [selectedPreset, setSelectedPreset] = useState<number | null>(null);
  const [customAmount, setCustomAmount] = useState("");
  const [redeemVisible, setRedeemVisible] = useState(false);
  const [redeemCoins, setRedeemCoins] = useState("");
  const [redeemLoading, setRedeemLoading] = useState(false);
  const [allTxns, setAllTxns] = useState<WalletTransaction[]>([]);
  const [txFilter, setTxFilter] = useState<TxFilter>("all");

  const loadData = useCallback(async () => {
    if (!user) return;
    try {
      setError(null);
      const [prof, txns] = await Promise.all([
        Users.getById(user.id),
        WalletService.getTransactions(user.id),
      ]);
      setProfile(prof);
      setAllTxns(txns);
    } catch {
      setError("Something went wrong");
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => { loadData(); }, [loadData]);
  useEffect(() => { if (!authLoading && !user) navigate("/auth"); }, [user, authLoading, navigate]);

  const walletBalance = profile?.walletBalance || 0;
  const coinBalance = profile?.walletCoins || profile?.coins || 0;
  const rupeeBalance = walletBalance.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

  const monthStartMs = useMemo(() => new Date(new Date().getFullYear(), new Date().getMonth(), 1).getTime(), []);

  const insights = useMemo(() => {
    const thisMonth = allTxns.filter((t) => new Date(t.createdAt).getTime() >= monthStartMs);
    const credited = thisMonth.filter((t) => TX_TYPES_CREDIT.includes(t.type) && (t.amountRupees || 0) > 0).reduce((s, t) => s + (t.amountRupees || 0), 0);
    const spent = thisMonth.filter((t) => TX_TYPES_DEBIT.includes(t.type)).reduce((s, t) => s + Math.abs(t.amountRupees || 0), 0);
    const rewards = thisMonth.filter((t) => TX_TYPES_REWARD.includes(t.type)).reduce((s, t) => s + (t.coins || 0), 0);
    const completed = thisMonth.filter((t) => t.amountRupees != null || t.coins != null).length;
    return { credited, spent, rewards, completed };
  }, [allTxns, monthStartMs]);

  const filteredTxns = useMemo(() => {
    switch (txFilter) {
      case "credits": return allTxns.filter((t) => TX_TYPES_CREDIT.includes(t.type));
      case "debits": return allTxns.filter((t) => TX_TYPES_DEBIT.includes(t.type));
      case "rewards": return allTxns.filter((t) => TX_TYPES_REWARD.includes(t.type));
      default: return allTxns;
    }
  }, [allTxns, txFilter]);

  const displayTxns = filteredTxns.slice(0, 10);

  const payAmount = parseInt(customAmount, 10) || 0;

  function handlePresetTap(amount: number) {
    setSelectedPreset(amount);
    setCustomAmount(String(amount));
  }

  function handleCustomChange(text: string) {
    const cleaned = text.replace(/[^0-9]/g, "");
    setCustomAmount(cleaned);
    const num = parseInt(cleaned, 10);
    setSelectedPreset(PRESETS.includes(num) ? num : null);
  }

  function handleProceedPay() {
    if (payAmount < MIN_ADD_AMOUNT) {
      toast({ title: "Minimum Amount", description: `Minimum add amount is ₹${MIN_ADD_AMOUNT}`, variant: "destructive" });
      return;
    }
    setAddMoneyVisible(false);
    setSelectedPreset(null);
    setCustomAmount("");
    navigate(`/dashboard/upi-payment?amount=${payAmount}`);
  }

  function handleCloseAddMoney() {
    setAddMoneyVisible(false);
    setSelectedPreset(null);
    setCustomAmount("");
  }

  async function handleRedeemCoins() {
    const coins = parseInt(redeemCoins, 10);
    if (isNaN(coins) || coins <= 0) {
      toast({ title: "Invalid Input", description: "Please enter a valid number of coins", variant: "destructive" });
      return;
    }
    if (coins < 100) {
      toast({ title: "Minimum", description: "Minimum 100 coins required to redeem", variant: "destructive" });
      return;
    }
    if (coins % 100 !== 0) {
      toast({ title: "Invalid Input", description: "Coins must be in multiples of 100", variant: "destructive" });
      return;
    }
    if (coins > coinBalance) {
      toast({ title: "Insufficient", description: "You don't have enough coins", variant: "destructive" });
      return;
    }
    setRedeemLoading(true);
    try {
      const result = await WalletService.redeemCoins(user!.id, coins);
      if (result.success) {
        const rupees = (coins / 100) * 10;
        setProfile((prev) => prev ? {
          ...prev,
          walletCoins: (prev.walletCoins || 0) - coins,
          walletBalance: (prev.walletBalance || 0) + rupees,
        } : prev);
        setRedeemVisible(false);
        setRedeemCoins("");
        toast({ title: "Success", description: result.message });
        loadData();
      } else {
        toast({ title: "Error", description: result.message, variant: "destructive" });
      }
    } catch {
      toast({ title: "Error", description: "Failed to redeem coins", variant: "destructive" });
    } finally {
      setRedeemLoading(false);
    }
  }

  if (!user) return null;

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20 gap-3">
        <Loader2 className="w-6 h-6 animate-spin" style={{ color: "#2dd4bf" }} />
        <span className="text-sm" style={{ color: "#64748b" }}>Loading wallet...</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center py-20 gap-4" data-testid="wallet-error">
        <AlertCircle className="w-12 h-12" style={{ color: "#64748b" }} />
        <p className="text-base font-medium">{error}</p>
        <Button onClick={() => { setError(null); setLoading(true); loadData(); }} className="gap-2">
          <RefreshCw className="w-4 h-4" /> Retry
        </Button>
      </div>
    );
  }

  const redeemCoinsNum = parseInt(redeemCoins, 10) || 0;
  const redeemExceeds = redeemCoinsNum > coinBalance;
  const redeemValid = redeemCoinsNum >= 100 && redeemCoinsNum % 100 === 0 && !redeemExceeds;

  const filterTabs: { key: TxFilter; label: string }[] = [
    { key: "all", label: "All" },
    { key: "credits", label: "Credits" },
    { key: "debits", label: "Debits" },
    { key: "rewards", label: "Rewards" },
  ];

  const insightCards = [
    { label: "Credited", value: `₹${insights.credited.toLocaleString("en-IN")}`, icon: TrendingUp, color: "#34d399" },
    { label: "Spent", value: `₹${insights.spent.toLocaleString("en-IN")}`, icon: TrendingDown, color: "#f87171" },
    { label: "Rewards", value: `${insights.rewards} coins`, icon: Award, color: "#fbbf24" },
    { label: "Transactions", value: String(insights.completed), icon: CheckCircle, color: "#60a5fa" },
  ];

  return (
    <div className="min-h-full" data-testid="wallet-page">
      <div className="max-w-4xl mx-auto p-4 md:p-6 lg:p-8 space-y-6">

        {/* Header */}
        <div className="flex items-center gap-3 flex-wrap">
          <Button variant="ghost" size="icon" onClick={() => navigate("/dashboard")} data-testid="button-back" className="flex-shrink-0">
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <div className="flex-1 min-w-0">
            <h1 className="text-xl font-bold leading-tight">Wallet</h1>
            <p className="text-xs" style={{ color: "#64748b" }}>Manage your balance, rewards, and transactions</p>
          </div>
          <Button
            onClick={() => setAddMoneyVisible(true)}
            className="rounded-xl gap-2 text-sm font-semibold shadow-lg"
            style={{ background: "linear-gradient(135deg, #0d9488, #14b8a6)", boxShadow: "0 4px 20px rgba(20,184,166,0.25)" }}
            data-testid="button-add-money-header"
          >
            <Plus className="w-4 h-4" /> Add Money
          </Button>
        </div>

        {/* Hero Balance Card */}
        <div
          className="relative rounded-[20px] overflow-hidden"
          style={{
            background: "linear-gradient(135deg, #0c1a2e 0%, #0f2136 40%, #122a40 100%)",
            border: "1px solid rgba(45,212,191,0.08)",
            boxShadow: "0 8px 40px rgba(0,0,0,0.3), inset 0 1px 0 rgba(255,255,255,0.03)",
          }}
        >
          <div className="absolute top-0 right-0 w-64 h-64 rounded-full" style={{ background: "radial-gradient(circle, rgba(20,184,166,0.06) 0%, transparent 70%)" }} />
          <div className="absolute bottom-0 left-0 w-48 h-48 rounded-full" style={{ background: "radial-gradient(circle, rgba(99,102,241,0.04) 0%, transparent 70%)" }} />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-80 h-80 rounded-full" style={{ background: "radial-gradient(circle, rgba(20,184,166,0.03) 0%, transparent 60%)" }} />

          <div className="relative z-10 p-6 md:p-8">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
              {/* Balance */}
              <div className="sm:col-span-1">
                <div className="flex items-center gap-2 mb-3">
                  <div className="w-8 h-8 rounded-xl flex items-center justify-center" style={{ background: "rgba(20,184,166,0.12)", border: "1px solid rgba(20,184,166,0.15)" }}>
                    <WalletIcon className="w-4 h-4" style={{ color: "#2dd4bf" }} />
                  </div>
                  <span className="text-[11px] font-semibold uppercase tracking-widest" style={{ color: "rgba(255,255,255,0.45)" }}>Available Balance</span>
                </div>
                <p className="text-4xl md:text-5xl font-bold tracking-tight text-white" data-testid="text-wallet-balance">
                  ₹{rupeeBalance}
                </p>
                <p className="text-xs mt-2" style={{ color: "rgba(255,255,255,0.3)" }}>Updated just now</p>
              </div>

              {/* Divider */}
              <div className="hidden sm:flex items-center justify-center">
                <div className="w-px h-24" style={{ background: "rgba(255,255,255,0.06)" }} />
              </div>

              {/* Coins */}
              <div className="sm:col-span-1">
                <div className="flex items-center gap-2 mb-3">
                  <div className="w-8 h-8 rounded-full flex items-center justify-center" style={{ background: "rgba(251,191,36,0.12)", border: "1px solid rgba(251,191,36,0.15)" }}>
                    <span className="text-xs font-bold" style={{ color: "#fbbf24" }}>D</span>
                  </div>
                  <span className="text-[11px] font-semibold uppercase tracking-widest" style={{ color: "rgba(255,255,255,0.45)" }}>Digi Coins</span>
                </div>
                <p className="text-4xl md:text-5xl font-bold tracking-tight" style={{ color: "#fbbf24" }} data-testid="text-coin-balance">
                  {coinBalance.toLocaleString("en-IN")}
                </p>
                <div className="flex items-center gap-3 mt-3">
                  <span className="text-xs" style={{ color: "rgba(255,255,255,0.3)" }}>100 coins = ₹10</span>
                  <button
                    onClick={() => setRedeemVisible(true)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[11px] font-semibold transition-all duration-200"
                    style={{
                      background: "rgba(251,191,36,0.1)",
                      border: "1px solid rgba(251,191,36,0.2)",
                      color: "#fbbf24",
                    }}
                    onMouseEnter={(e) => { e.currentTarget.style.background = "rgba(251,191,36,0.18)"; e.currentTarget.style.borderColor = "rgba(251,191,36,0.35)"; }}
                    onMouseLeave={(e) => { e.currentTarget.style.background = "rgba(251,191,36,0.1)"; e.currentTarget.style.borderColor = "rgba(251,191,36,0.2)"; }}
                    data-testid="button-redeem"
                  >
                    <Coins className="w-3 h-3" /> Redeem
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Wallet Insights */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {insightCards.map((card) => (
            <div
              key={card.label}
              className="rounded-[16px] p-4"
              style={{
                background: "#0f1d2f",
                border: "1px solid rgba(255,255,255,0.04)",
              }}
            >
              <div className="flex items-center gap-2 mb-2">
                <card.icon className="w-3.5 h-3.5" style={{ color: card.color }} />
                <span className="text-[10px] font-medium uppercase tracking-wider" style={{ color: "#64748b" }}>{card.label}</span>
              </div>
              <p className="text-lg font-bold text-white">{card.value}</p>
              <p className="text-[10px] mt-0.5" style={{ color: "#475569" }}>This month</p>
            </div>
          ))}
        </div>

        {/* Recent Transactions */}
        <div
          className="rounded-[20px] overflow-hidden"
          style={{
            background: "#0f1d2f",
            border: "1px solid rgba(255,255,255,0.04)",
          }}
        >
          <div className="px-5 pt-5 pb-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div>
              <h2 className="text-base font-bold text-white">Recent Transactions</h2>
              <p className="text-xs" style={{ color: "#64748b" }}>Your latest wallet activity</p>
            </div>
            <button
              onClick={() => navigate("/dashboard/transactions")}
              className="text-xs font-semibold flex items-center gap-1 transition-opacity hover:opacity-80"
              style={{ color: "#2dd4bf" }}
              data-testid="button-view-all-transactions"
            >
              View All <ChevronRight className="w-3 h-3" />
            </button>
          </div>

          {/* Filter Tabs */}
          <div className="px-5 pb-3 flex gap-2 overflow-x-auto">
            {filterTabs.map((tab) => (
              <button
                key={tab.key}
                onClick={() => setTxFilter(tab.key)}
                className="px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all duration-200"
                style={
                  txFilter === tab.key
                    ? { background: "rgba(20,184,166,0.12)", color: "#2dd4bf", border: "1px solid rgba(20,184,166,0.2)" }
                    : { background: "transparent", color: "#64748b", border: "1px solid rgba(255,255,255,0.06)" }
                }
                data-testid={`button-filter-${tab.key}`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Transaction List */}
          {displayTxns.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-14 gap-3">
              <div className="w-14 h-14 rounded-2xl flex items-center justify-center" style={{ background: "rgba(100,116,139,0.08)" }}>
                <Receipt className="w-6 h-6" style={{ color: "#475569" }} />
              </div>
              <p className="text-sm font-medium" style={{ color: "#64748b" }}>No transactions found</p>
              <p className="text-xs" style={{ color: "#475569" }}>
                {txFilter !== "all" ? "Try a different filter" : "Add money to get started"}
              </p>
            </div>
          ) : (
            <div>
              {displayTxns.map((txn, i) => {
                const hasRupees = txn.amountRupees != null && txn.amountRupees !== 0;
                const hasCoins = txn.coins != null && txn.coins !== 0;
                const colors = txIconColor(txn.type);
                return (
                  <div
                    key={txn.id}
                    className="flex items-center gap-3.5 px-5 py-3.5 transition-colors"
                    style={{ borderTop: i === 0 ? "1px solid rgba(255,255,255,0.04)" : "none", borderBottom: "1px solid rgba(255,255,255,0.03)" }}
                    onMouseEnter={(e) => { e.currentTarget.style.background = "rgba(255,255,255,0.02)"; }}
                    onMouseLeave={(e) => { e.currentTarget.style.background = "transparent"; }}
                    data-testid={`txn-row-${txn.id}`}
                  >
                    <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0" style={{ background: colors.bg }}>
                      <span style={{ color: colors.fg }}>{txIcon(txn.type)}</span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-white truncate">{txn.description || txLabel(txn.type)}</p>
                      <div className="flex items-center gap-2 mt-0.5">
                        <span className="text-[11px]" style={{ color: "#475569" }}>{formatDate(txn.createdAt)}</span>
                        <span className="text-[11px]" style={{ color: "#334155" }}>·</span>
                        <span className="text-[11px]" style={{ color: "#475569" }}>{formatTime(txn.createdAt)}</span>
                      </div>
                    </div>
                    <div className="text-right flex-shrink-0">
                      {hasRupees && (
                        <p className="text-sm font-bold" style={{ color: txAmountColor(txn.type) }}>
                          {txSign(txn.type)}₹{Math.abs(txn.amountRupees!).toLocaleString("en-IN", { minimumFractionDigits: 2 })}
                        </p>
                      )}
                      {hasCoins && (
                        <p className="text-[11px] font-medium" style={{ color: "#fbbf24" }}>
                          {txn.coins > 0 ? "+" : ""}{txn.coins} coins
                        </p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Payment Methods */}
        <div
          className="rounded-[20px] p-5"
          style={{
            background: "#0f1d2f",
            border: "1px solid rgba(255,255,255,0.04)",
          }}
        >
          <h3 className="text-sm font-bold text-white mb-4">Payment & Account</h3>
          <div className="space-y-3">
            <button
              onClick={() => navigate("/dashboard/bank-details")}
              className="w-full flex items-center gap-3 p-3 rounded-xl transition-colors"
              style={{ background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.04)" }}
              onMouseEnter={(e) => { e.currentTarget.style.background = "rgba(255,255,255,0.04)"; }}
              onMouseLeave={(e) => { e.currentTarget.style.background = "rgba(255,255,255,0.02)"; }}
              data-testid="button-bank-details"
            >
              <div className="w-9 h-9 rounded-lg flex items-center justify-center" style={{ background: "rgba(96,165,250,0.1)" }}>
                <CreditCard className="w-4 h-4" style={{ color: "#60a5fa" }} />
              </div>
              <div className="flex-1 text-left">
                <p className="text-xs font-semibold text-white">Bank Account</p>
                <p className="text-[10px]" style={{ color: "#475569" }}>{profile?.bankAccountName ? "Linked" : "Add your bank details"}</p>
              </div>
              <ChevronRight className="w-4 h-4" style={{ color: "#334155" }} />
            </button>

            <button
              onClick={() => navigate("/dashboard/withdraw")}
              className="w-full flex items-center gap-3 p-3 rounded-xl transition-colors"
              style={{ background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.04)" }}
              onMouseEnter={(e) => { e.currentTarget.style.background = "rgba(255,255,255,0.04)"; }}
              onMouseLeave={(e) => { e.currentTarget.style.background = "rgba(255,255,255,0.02)"; }}
              data-testid="button-withdraw-section"
            >
              <div className="w-9 h-9 rounded-lg flex items-center justify-center" style={{ background: "rgba(52,211,153,0.1)" }}>
                <WalletIcon className="w-4 h-4" style={{ color: "#34d399" }} />
              </div>
              <div className="flex-1 text-left">
                <p className="text-xs font-semibold text-white">Withdraw Money</p>
                <p className="text-[10px]" style={{ color: "#475569" }}>Transfer balance to your UPI</p>
              </div>
              <ChevronRight className="w-4 h-4" style={{ color: "#334155" }} />
            </button>
          </div>
        </div>

        {/* Trust Indicators */}
        <div className="flex flex-wrap items-center justify-center gap-4 pb-4">
          {[
            { icon: Shield, label: "Safe & Secure" },
            { icon: Lock, label: "Encrypted" },
            { icon: Headphones, label: "24/7 Support" },
          ].map((t) => (
            <div key={t.label} className="flex items-center gap-1.5">
              <t.icon className="w-3.5 h-3.5" style={{ color: "#2dd4bf" }} />
              <span className="text-[11px] font-medium" style={{ color: "#475569" }}>{t.label}</span>
            </div>
          ))}
        </div>

      </div>

      {/* Add Money Dialog */}
      <Dialog open={addMoneyVisible} onOpenChange={(open) => { if (!open) handleCloseAddMoney(); }}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Add Money to Wallet</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 pt-2">
            <div className="grid grid-cols-5 gap-2">
              {PRESETS.map((amt) => (
                <button
                  key={amt}
                  onClick={() => handlePresetTap(amt)}
                  className={`py-2.5 rounded-xl border text-sm font-semibold transition-all ${
                    selectedPreset === amt
                      ? "bg-teal-600/10 text-teal-600 border-teal-600"
                      : "bg-slate-50 dark:bg-slate-800 hover:border-teal-300 border-border"
                  }`}
                  data-testid={`button-preset-${amt}`}
                >
                  ₹{amt}
                </button>
              ))}
            </div>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground font-medium">₹</span>
              <Input
                type="text"
                inputMode="numeric"
                placeholder="Enter custom amount"
                value={customAmount}
                onChange={(e) => handleCustomChange(e.target.value)}
                className="pl-8 rounded-xl"
                data-testid="input-custom-amount"
              />
            </div>
            <Button
              onClick={handleProceedPay}
              disabled={payAmount < MIN_ADD_AMOUNT}
              className="w-full bg-teal-600 hover:bg-teal-700 rounded-xl gap-2"
              data-testid="button-proceed-pay"
            >
              {payAmount >= MIN_ADD_AMOUNT ? `Proceed to Pay ₹${payAmount}` : `Min ₹${MIN_ADD_AMOUNT} required`}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Redeem Coins Dialog */}
      <Dialog open={redeemVisible} onOpenChange={(open) => { if (!open) { setRedeemVisible(false); setRedeemCoins(""); } }}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Redeem Coins</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 pt-2">
            <div className="bg-amber-50 dark:bg-amber-900/10 border border-amber-200 dark:border-amber-800/30 rounded-xl p-4">
              <div className="flex items-center gap-2 mb-2">
                <Star className="w-4 h-4 text-amber-500" />
                <span className="text-sm font-semibold">Your Coins</span>
              </div>
              <p className="text-3xl font-bold text-amber-500">{coinBalance.toLocaleString("en-IN")}</p>
              <p className="text-xs text-muted-foreground mt-1">100 coins = ₹10</p>
            </div>
            <div className="grid grid-cols-4 gap-2">
              {REDEEM_PRESETS.map((amt) => (
                <button
                  key={amt}
                  onClick={() => setRedeemCoins(String(amt))}
                  className={`py-2.5 rounded-xl border text-sm font-semibold transition-all ${
                    redeemCoins === String(amt)
                      ? "bg-amber-500/10 text-amber-500 border-amber-500"
                      : "bg-slate-50 dark:bg-slate-800 hover:border-amber-300 border-border"
                  }`}
                  data-testid={`button-redeem-preset-${amt}`}
                >
                  {amt}
                </button>
              ))}
            </div>
            <div className="relative">
              <Star className={`absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 ${redeemExceeds ? "text-red-500" : "text-muted-foreground"}`} />
              <Input
                type="text"
                inputMode="numeric"
                placeholder="Enter coins to redeem"
                value={redeemCoins}
                onChange={(e) => setRedeemCoins(e.target.value.replace(/[^0-9]/g, ""))}
                className={`pl-9 rounded-xl ${redeemExceeds ? "border-red-500 focus-visible:ring-red-500/30" : ""}`}
                data-testid="input-redeem-coins"
              />
            </div>
            {redeemExceeds && (
              <div className="flex items-center justify-center gap-1.5 bg-red-50 dark:bg-red-900/10 py-2 px-3 rounded-lg">
                <AlertCircle className="w-4 h-4 text-red-500" />
                <span className="text-sm font-medium text-red-500">Not enough coins (You have {coinBalance.toLocaleString("en-IN")})</span>
              </div>
            )}
            {!redeemExceeds && redeemCoinsNum >= 100 && redeemCoinsNum % 100 === 0 && (
              <div className="flex items-center justify-center gap-1.5">
                <span className="text-sm text-muted-foreground">You'll receive</span>
                <span className="text-base font-bold text-emerald-500">₹{((redeemCoinsNum / 100) * 10).toFixed(0)}</span>
                <span className="text-sm text-muted-foreground">in wallet</span>
              </div>
            )}
            <Button
              onClick={handleRedeemCoins}
              disabled={!redeemValid || redeemLoading}
              className={`w-full rounded-xl gap-2 ${redeemValid ? "bg-amber-500 hover:bg-amber-600" : ""}`}
              data-testid="button-redeem-submit"
            >
              {redeemLoading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : redeemExceeds ? (
                "Insufficient Coins"
              ) : redeemCoinsNum >= 100 ? (
                `Redeem ${redeemCoins} Coins`
              ) : (
                "Min 100 coins"
              )}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
