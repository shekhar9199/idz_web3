import { useState, useEffect, useCallback } from "react";
import { useLocation } from "wouter";
import { useAuth } from "@/lib/auth-context";
import { Users, Wallet, MyNetwork, Earnings } from "@/lib/firestore";
import { createUserWithEmailAndPassword, getAuth } from "firebase/auth";
import { initializeApp, getApps, deleteApp } from "firebase/app";
import type { UserProfile, WalletTransaction, NetworkMember, EarningRecord } from "@shared/schema";
import {
  Copy, Share2, Gift, Coins, ArrowDown, Check, Loader2, ArrowLeft,
  UserPlus, Users as UsersIcon, WalletIcon, Trash2, Eye, EyeOff, Lock,
  Mail, Phone, User, KeyRound, RefreshCw, X, Search, ChevronDown,
  ChevronUp, Bookmark, TrendingUp, Star, Receipt, Gem, RotateCw,
  Crown, Shield,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { useToast } from "@/hooks/use-toast";

const FIREBASE_CONFIG = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

const REDEEM_PRESETS = [100, 200, 500, 1000];

export default function MyNetworkPage() {
  const { user, isAuthenticated } = useAuth();
  const [, navigate] = useLocation();
  const { toast } = useToast();

  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [walletCoins, setWalletCoins] = useState(0);
  const [walletBalance, setWalletBalance] = useState(0);
  const [transactions, setTransactions] = useState<WalletTransaction[]>([]);
  const [downline, setDownline] = useState<UserProfile[]>([]);
  const [networkMembers, setNetworkMembers] = useState<NetworkMember[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [codeCopied, setCodeCopied] = useState(false);
  const [activeSection, setActiveSection] = useState<"network" | "earning">("network");
  const [memberSearch, setMemberSearch] = useState("");

  const [redeemAmount, setRedeemAmount] = useState("");
  const [selectedPreset, setSelectedPreset] = useState<number | null>(null);
  const [redeeming, setRedeeming] = useState(false);

  const [regVisible, setRegVisible] = useState(false);
  const [regName, setRegName] = useState("");
  const [regEmail, setRegEmail] = useState("");
  const [regPhone, setRegPhone] = useState("");
  const [regPassword, setRegPassword] = useState("");
  const [regShowPassword, setRegShowPassword] = useState(false);
  const [registering, setRegistering] = useState(false);
  const [regError, setRegError] = useState("");

  const [removeMember, setRemoveMember] = useState<NetworkMember | null>(null);

  const [earningRecords, setEarningRecords] = useState<any[]>([]);
  const [totalEarnings, setTotalEarnings] = useState(0);
  const [totalPayouts, setTotalPayouts] = useState(0);
  const [welcomeBonusTotal, setWelcomeBonusTotal] = useState(0);
  const [referralBonusTotal, setReferralBonusTotal] = useState(0);
  const [commissionTotal, setCommissionTotal] = useState(0);
  const [memberCommission, setMemberCommission] = useState<Record<string, number>>({});
  const [historyVisible, setHistoryVisible] = useState(false);

  const [allLevelMembers, setAllLevelMembers] = useState<{ user: UserProfile; level: number }[]>([]);
  const [expandedMemberId, setExpandedMemberId] = useState<string | null>(null);
  const [memberDownline, setMemberDownline] = useState<Record<string, { user: UserProfile; level: number }[]>>({});
  const [expandingMember, setExpandingMember] = useState<string | null>(null);
  const [starredIds, setStarredIds] = useState<Set<string>>(new Set());

  const loadData = useCallback(async () => {
    if (!user) return;
    try {
      const [prof, txns, members, earnings] = await Promise.all([
        Users.getById(user.id),
        Wallet.getTransactions(user.id),
        MyNetwork.getMembers(user.id),
        Earnings.getByUser(user.id),
      ]);
      setProfile(prof);
      setWalletCoins(prof?.walletCoins || 0);
      setWalletBalance(prof?.walletBalance || 0);
      setNetworkMembers(members);

      const coinTxns = txns.filter(
        (t) => t.type === "referral_reward" || t.type === "bonus" || t.type === "redemption" || t.type === "spin_reward"
      );
      setTransactions(coinTxns);

      const coinRewardTxns = txns.filter((t) => t.type === "referral_reward");
      const coinAsEarnings = coinRewardTxns.map((t) => ({
        id: (t as any).id || t.createdAt,
        userId: t.userId,
        fromUserId: t.sourceUserId || "",
        fromUserName: t.description?.replace("Referral reward from ", "") || "a user",
        level: 0,
        amount: t.coins,
        type: "referral_reward",
        createdAt: t.createdAt,
      }));
      const spinRewardTxns = txns.filter((t) => t.type === "spin_reward");
      const spinAsEarnings = spinRewardTxns.map((t) => ({
        id: (t as any).id || t.createdAt,
        userId: t.userId,
        fromUserId: "",
        fromUserName: "",
        level: 0,
        amount: t.coins,
        type: "spin_reward",
        createdAt: t.createdAt,
      }));
      const redemptionTxns = txns.filter((t) => t.type === "redemption");
      const redemptionAsEarnings = redemptionTxns.map((t) => ({
        id: (t as any).id || t.createdAt,
        userId: t.userId,
        fromUserId: "",
        fromUserName: "",
        level: 0,
        amount: t.amountRupees || 0,
        type: "redemption",
        createdAt: t.createdAt,
      }));
      const welcomeTxns = txns.filter((t) => t.type === "welcome_bonus");
      const welcomeAsEarnings = welcomeTxns.map((t) => ({
        id: (t as any).id || t.createdAt,
        userId: t.userId,
        fromUserId: "",
        fromUserName: "",
        level: 0,
        amount: t.amountRupees || 0,
        type: "welcome_bonus",
        createdAt: t.createdAt,
      }));
      const referralBonusTxns = txns.filter((t) => t.type === "referral_bonus");
      const referralBonusAsEarnings = referralBonusTxns.map((t) => ({
        id: (t as any).id || t.createdAt,
        userId: t.userId,
        fromUserId: t.sourceUserId || "",
        fromUserName: t.description?.replace("Referral bonus – ", "").replace(" made first deposit", "") || "a user",
        level: 0,
        amount: t.amountRupees || 0,
        type: "referral_bonus",
        createdAt: t.createdAt,
      }));
      const allEarnings = [...earnings, ...coinAsEarnings, ...spinAsEarnings, ...redemptionAsEarnings, ...welcomeAsEarnings, ...referralBonusAsEarnings]
        .sort((a, b) => (b.createdAt || "").localeCompare(a.createdAt || ""));
      setEarningRecords(allEarnings);

      let wb = 0, rb = 0, ct = 0;
      for (const e of earnings) {
        if ((e.type as string) === "welcome_bonus") wb += e.amount;
        else if ((e.type as string) === "referral_bonus") rb += e.amount;
        else if (e.type === "level_commission") ct += e.amount;
      }
      for (const t of txns) {
        if (t.type === "welcome_bonus") wb += (t.amountRupees || 0);
        else if (t.type === "referral_bonus") rb += (t.amountRupees || 0);
      }
      setWelcomeBonusTotal(wb);
      setReferralBonusTotal(rb);
      setCommissionTotal(ct);
      setTotalEarnings(wb + rb + ct);

      const payoutSum = txns
        .filter(t => t.type === "admin_payout" || t.type === "withdrawal")
        .reduce((s, t) => s + Math.abs(t.amountRupees || 0), 0);
      setTotalPayouts(payoutSum);

      const commByMember: Record<string, number> = {};
      for (const e of earnings) {
        if (e.fromUserId) {
          commByMember[e.fromUserId] = (commByMember[e.fromUserId] || 0) + e.amount;
        }
      }
      setMemberCommission(commByMember);

      if (prof?.uniqueId) {
        const dl = await Users.getByReferredBy(prof.uniqueId);
        setDownline(dl);
        const all: { user: UserProfile; level: number }[] = dl.map(u => ({ user: u, level: 1 }));
        const l2Promises = dl.filter(m => m.uniqueId).map(m => Users.getByReferredBy(m.uniqueId!));
        const l2Results = await Promise.all(l2Promises);
        const l2Flat = l2Results.flat();
        for (const m of l2Flat) all.push({ user: m, level: 2 });
        const l3Promises = l2Flat.filter(m => m.uniqueId).map(m => Users.getByReferredBy(m.uniqueId!));
        const l3Results = await Promise.all(l3Promises);
        for (const arr of l3Results) for (const m of arr) all.push({ user: m, level: 3 });
        setAllLevelMembers(all);
      }

      try {
        const stored = localStorage.getItem(`starred_members_${user.id}`);
        if (stored) setStarredIds(new Set(JSON.parse(stored)));
      } catch {}
    } catch {
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => { loadData(); }, [loadData]);

  useEffect(() => {
    if (!user && !isAuthenticated) navigate("/auth");
  }, [user, isAuthenticated, navigate]);

  if (!user || !isAuthenticated) return null;

  const uniqueId = profile?.uniqueId || "";
  const rupeeEquivalent = (walletCoins / 100) * 10;
  const allNetworkCount = allLevelMembers.length > 0 ? allLevelMembers.length : (downline.length + networkMembers.length);

  async function handleCopyId() {
    if (!uniqueId) return;
    await navigator.clipboard.writeText(uniqueId);
    setCodeCopied(true);
    toast({ title: "Sponsor ID copied!" });
    setTimeout(() => setCodeCopied(false), 2000);
  }

  async function handleShare() {
    if (!uniqueId) return;
    const msg = `Hey! Join iDigitalZone using my Sponsor ID: ${uniqueId} and start your digital journey!\n\nhttps://idigitalzone.app`;
    if (navigator.share) {
      try { await navigator.share({ title: "Join iDigitalZone", text: msg }); } catch {}
    } else {
      await navigator.clipboard.writeText(msg);
      toast({ title: "Referral message copied!" });
    }
  }

  async function handleRefresh() {
    setRefreshing(true);
    setLoading(true);
    try { await loadData(); } catch {} finally { setRefreshing(false); }
  }

  function handlePresetTap(amount: number) {
    setSelectedPreset(amount);
    setRedeemAmount(String(amount));
  }

  function handleRedeemAmountChange(val: string) {
    const cleaned = val.replace(/[^0-9]/g, "");
    setRedeemAmount(cleaned);
    const num = parseInt(cleaned, 10);
    setSelectedPreset(REDEEM_PRESETS.includes(num) ? num : null);
  }

  async function handleRedeem() {
    const coins = parseInt(redeemAmount, 10);
    if (isNaN(coins) || coins <= 0 || !user) return;
    setRedeeming(true);
    try {
      const result = await Wallet.redeemCoins(user.id, coins);
      if (result.success) {
        toast({ title: "Redeemed!", description: result.message });
        setRedeemAmount("");
        setSelectedPreset(null);
        await loadData();
      } else {
        toast({ title: "Cannot Redeem", description: result.message, variant: "destructive" });
      }
    } catch {
      toast({ title: "Error", description: "Something went wrong", variant: "destructive" });
    } finally { setRedeeming(false); }
  }

  function openRegisterModal() {
    setRegName(""); setRegEmail(""); setRegPhone(""); setRegPassword("");
    setRegShowPassword(false); setRegError(""); setRegVisible(true);
  }

  async function handleRegisterMember() {
    setRegError("");
    if (!regName.trim()) { setRegError("Please enter full name"); return; }
    if (!regEmail.trim() || !/\S+@\S+\.\S+/.test(regEmail.trim())) { setRegError("Please enter a valid email"); return; }
    if (!regPhone.trim() || !/^\d{10,}$/.test(regPhone.trim().replace(/[^0-9]/g, ""))) { setRegError("Please enter a valid phone number (min 10 digits)"); return; }
    if (!regPassword.trim() || regPassword.length < 6) { setRegError("Password must be at least 6 characters"); return; }
    if (!user || !uniqueId) return;

    setRegistering(true);
    const emailLower = regEmail.toLowerCase().trim();
    const phoneCleaned = regPhone.trim().replace(/[^0-9]/g, "");

    let secondaryApp;
    try {
      const existingApps = getApps();
      const existing = existingApps.find((a) => a.name === "registerMember");
      if (existing) await deleteApp(existing);

      secondaryApp = initializeApp(FIREBASE_CONFIG, "registerMember");
      const secondaryAuth = getAuth(secondaryApp);

      const cred = await createUserWithEmailAndPassword(secondaryAuth, emailLower, regPassword);
      const newUid = cred.user.uid;

      let newUniqueId = "";
      try { newUniqueId = await Users.generateUniqueId(); } catch {}
      if (!newUniqueId) {
        setRegError("Failed to generate member ID. Please try again.");
        await secondaryAuth.signOut();
        return;
      }

      await Users.save(newUid, {
        name: regName.trim(),
        email: emailLower,
        phone: phoneCleaned,
        createdAt: new Date().toISOString(),
        referredBy: uniqueId,
        uniqueId: newUniqueId,
        sponsorId: uniqueId,
        walletCoins: 0,
        walletBalance: 0,
        coins: 0,
        referralCode: Math.random().toString(36).substring(2, 8).toUpperCase(),
      } as any);

      await MyNetwork.addMember(user.id, uniqueId, newUniqueId);

      await secondaryAuth.signOut();
      await deleteApp(secondaryApp);
      secondaryApp = null;

      toast({ title: "Registered!", description: `${regName.trim()} has been registered with ID: ${newUniqueId}` });
      setRegVisible(false);
      await loadData();
    } catch (err: any) {
      if (err.code === "auth/email-already-in-use") {
        setRegError("This email is already registered");
      } else if (err.code === "auth/weak-password") {
        setRegError("Password should be at least 6 characters");
      } else {
        setRegError(err.message || "Registration failed. Please try again.");
      }
    } finally {
      if (secondaryApp) { try { await deleteApp(secondaryApp); } catch {} }
      setRegistering(false);
    }
  }

  async function confirmRemoveMember() {
    if (!removeMember) return;
    try {
      await MyNetwork.removeMember(removeMember.id);
      toast({ title: "Removed", description: `${removeMember.memberName} removed from your network` });
      setRemoveMember(null);
      await loadData();
    } catch {
      toast({ title: "Error", description: "Failed to remove member", variant: "destructive" });
    }
  }

  async function toggleMemberExpand(memberId: string, memberUniqueId?: string) {
    if (expandedMemberId === memberId) {
      setExpandedMemberId(null);
      return;
    }
    setExpandedMemberId(memberId);
    if (!memberUniqueId || memberDownline[memberId]) return;
    setExpandingMember(memberId);
    try {
      const allDl: { user: UserProfile; level: number }[] = [];
      const l2Members = await Users.getByReferredBy(memberUniqueId);
      for (const m of l2Members) allDl.push({ user: m, level: 2 });
      const l3Promises = l2Members.filter((m) => m.uniqueId).map((m) => Users.getByReferredBy(m.uniqueId!));
      const l3Results = await Promise.all(l3Promises);
      for (const l3Members of l3Results) for (const m of l3Members) allDl.push({ user: m, level: 3 });
      setMemberDownline((prev) => ({ ...prev, [memberId]: allDl }));
    } catch {
      setMemberDownline((prev) => ({ ...prev, [memberId]: [] }));
    } finally {
      setExpandingMember(null);
    }
  }

  function toggleStar(memberId: string) {
    if (!user) return;
    const next = new Set(starredIds);
    if (next.has(memberId)) next.delete(memberId); else next.add(memberId);
    setStarredIds(next);
    try { localStorage.setItem(`starred_members_${user.id}`, JSON.stringify(Array.from(next))); } catch {}
  }

  function formatDate(iso: string) {
    const d = new Date(iso);
    const now = new Date();
    const diff = now.getTime() - d.getTime();
    if (diff < 60000) return "Just now";
    if (diff < 3600000) return `${Math.floor(diff / 60000)}m ago`;
    if (diff < 86400000) return `${Math.floor(diff / 3600000)}h ago`;
    return d.toLocaleDateString("en-IN", { day: "numeric", month: "short" });
  }

  const redeemCoinsNum = parseInt(redeemAmount, 10) || 0;
  const redeemValid = redeemCoinsNum >= 100 && redeemCoinsNum % 100 === 0 && redeemCoinsNum <= walletCoins;

  const levelColors: Record<number, string> = { 1: "#3B82F6", 2: "#6366F1", 3: "#0EA5E9" };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-20 gap-3" data-testid="my-network-page">
        <Loader2 className="h-8 w-8 animate-spin" style={{ color: "#2dd4bf" }} />
        <p className="text-xs" style={{ color: "#64748b" }}>Loading network...</p>
      </div>
    );
  }

  const registeredIds = new Set(networkMembers.map((m) => m.memberUniqueId));
  const searchLower = memberSearch.toLowerCase().trim();
  const starredMembers = allLevelMembers.filter(m => starredIds.has(m.user.id));
  const filteredDownline = searchLower
    ? downline.filter(m => (m.name || "").toLowerCase().includes(searchLower) || (m.uniqueId || "").toLowerCase().includes(searchLower) || (m.phone || "").includes(searchLower))
    : downline;
  const filteredNetworkMembers = searchLower
    ? networkMembers.filter(nm => (nm.memberName || "").toLowerCase().includes(searchLower) || (nm.memberUniqueId || "").toLowerCase().includes(searchLower))
    : networkMembers;

  function MemberRow({ name, uniqueId: uid, level, earnings: earn, joinDate, isSuspended, isRegistered, memberId, onExpand, isExpanded, isExpandLoading, onStar, isStarred, onRemove }: {
    name: string; uniqueId: string; level?: number; earnings: number; joinDate?: string; isSuspended?: boolean; isRegistered?: boolean; memberId: string;
    onExpand?: () => void; isExpanded?: boolean; isExpandLoading?: boolean; onStar?: () => void; isStarred?: boolean; onRemove?: () => void;
  }) {
    const lvlColor = level ? levelColors[level] || "#3B82F6" : "#3B82F6";
    return (
      <div
        className="flex items-center gap-3 px-4 py-3 transition-colors"
        style={{ borderBottom: "1px solid rgba(255,255,255,0.03)" }}
        onMouseEnter={(e) => { e.currentTarget.style.background = "rgba(255,255,255,0.02)"; }}
        onMouseLeave={(e) => { e.currentTarget.style.background = "transparent"; }}
      >
        <Avatar className="h-9 w-9 flex-shrink-0">
          <AvatarFallback className="text-sm font-bold" style={{ color: lvlColor, background: `${lvlColor}15` }}>
            {(name || "?").charAt(0).toUpperCase()}
          </AvatarFallback>
        </Avatar>
        {(() => {
          const inner = (
            <>
              <div className="flex items-center gap-2 flex-wrap">
                <p className={`text-sm font-semibold truncate ${isSuspended ? "text-red-400" : "text-white"}`}>{name}</p>
                {level && (
                  <span className="text-[9px] font-bold text-white px-1.5 py-0.5 rounded" style={{ backgroundColor: lvlColor }}>L{level}</span>
                )}
                {isSuspended && <span className="text-[9px] font-bold text-white bg-red-500 px-1.5 py-0.5 rounded">Suspended</span>}
                {isRegistered && !isSuspended && <span className="text-[9px] font-bold px-1.5 py-0.5 rounded" style={{ background: "rgba(52,211,153,0.15)", color: "#34d399" }}>Registered</span>}
              </div>
              <p className="text-[11px]" style={{ color: "#475569" }}>
                {uid || "\u2014"}{joinDate ? ` \u2022 ${joinDate}` : ""}
              </p>
            </>
          );
          return onExpand ? (
            <button className="flex-1 min-w-0 text-left" onClick={onExpand}>{inner}</button>
          ) : (
            <div className="flex-1 min-w-0">{inner}</div>
          );
        })()}
        <span className="text-sm font-bold flex-shrink-0" style={{ color: "#34d399" }}>{"\u20B9"}{earn.toFixed(2)}</span>
        {onStar && (
          <button onClick={onStar} className="p-1 flex-shrink-0">
            <Bookmark className={`h-4 w-4 ${isStarred ? "text-amber-500 fill-amber-500" : ""}`} style={!isStarred ? { color: "#334155" } : undefined} />
          </button>
        )}
        {onRemove && (
          <button onClick={onRemove} className="p-1 flex-shrink-0 opacity-40 hover:opacity-100 transition-opacity">
            <Trash2 className="h-3.5 w-3.5" style={{ color: "#f87171" }} />
          </button>
        )}
        {onExpand && (
          isExpandLoading ? <Loader2 className="h-4 w-4 animate-spin flex-shrink-0" style={{ color: "#475569" }} />
          : isExpanded ? <ChevronUp className="h-4 w-4 flex-shrink-0" style={{ color: "#475569" }} />
          : <ChevronDown className="h-4 w-4 flex-shrink-0" style={{ color: "#475569" }} />
        )}
      </div>
    );
  }

  return (
    <div className="min-h-full" data-testid="my-network-page">
      <div className="max-w-3xl mx-auto p-4 md:p-6 lg:p-8 space-y-5">

        {/* Header */}
        <div className="flex items-center gap-3 flex-wrap">
          <button onClick={() => navigate("/dashboard/profile")} className="p-2 rounded-lg transition-colors" style={{ color: "#94a3b8" }} data-testid="button-back">
            <ArrowLeft className="h-5 w-5" />
          </button>
          <div className="flex-1 min-w-0">
            <h1 className="text-xl font-bold leading-tight">My Network</h1>
            <p className="text-xs" style={{ color: "#64748b" }}>Manage referrals, earnings & network growth</p>
          </div>
          <Button variant="ghost" size="icon" onClick={handleRefresh} disabled={refreshing} data-testid="button-refresh" className="flex-shrink-0">
            <RefreshCw className={`h-4 w-4 ${refreshing ? "animate-spin" : ""}`} />
          </Button>
        </div>

        {/* Hero Profile Card */}
        <div
          className="relative rounded-[20px] overflow-hidden"
          style={{
            background: "linear-gradient(135deg, #0c1a2e 0%, #0f2136 40%, #122a40 100%)",
            border: "1px solid rgba(20,184,166,0.08)",
            boxShadow: "0 8px 40px rgba(0,0,0,0.3), inset 0 1px 0 rgba(255,255,255,0.03)",
          }}
          data-testid="card-profile-header"
        >
          <div className="absolute top-0 right-0 w-64 h-64 rounded-full" style={{ background: "radial-gradient(circle, rgba(20,184,166,0.06) 0%, transparent 70%)" }} />
          <div className="absolute bottom-0 left-0 w-48 h-48 rounded-full" style={{ background: "radial-gradient(circle, rgba(99,102,241,0.04) 0%, transparent 70%)" }} />

          <div className="relative z-10 p-6">
            <div className="flex items-center gap-4 mb-5">
              <Avatar className="h-14 w-14 flex-shrink-0" style={{ border: "2px solid rgba(20,184,166,0.2)" }}>
                {profile?.photoURL && <AvatarImage src={profile.photoURL} />}
                <AvatarFallback className="text-xl font-bold text-white" style={{ background: "rgba(20,184,166,0.15)" }}>
                  {(user.name || "U").charAt(0).toUpperCase()}
                </AvatarFallback>
              </Avatar>
              <div className="flex-1 min-w-0">
                <p className="text-lg font-bold text-white truncate">{profile?.name || user.name}</p>
                <p className="text-xs" style={{ color: "rgba(255,255,255,0.4)" }}>
                  DE ID: <span className="font-bold tracking-wider" style={{ color: "rgba(255,255,255,0.7)" }}>{uniqueId || "\u2014"}</span>
                </p>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3">
              {[
                { label: "Network", value: String(allNetworkCount), color: "#60a5fa" },
                { label: "Digi Points", value: walletCoins.toLocaleString("en-IN"), color: "#fbbf24" },
                { label: "Wallet", value: `\u20B9${walletBalance.toLocaleString("en-IN", { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`, color: "#2dd4bf" },
              ].map((s) => (
                <div key={s.label} className="text-center rounded-xl py-3 px-2" style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.04)" }}>
                  <p className="text-[10px] font-semibold uppercase tracking-widest" style={{ color: "rgba(255,255,255,0.35)" }}>{s.label}</p>
                  <p className="text-xl font-bold mt-1" style={{ color: s.color }} data-testid={`text-${s.label.toLowerCase().replace(" ", "-")}`}>{s.value}</p>
                </div>
              ))}
            </div>

            {allLevelMembers.length > 0 && (
              <div className="mt-4 flex items-center gap-2">
                {[1, 2, 3].map(level => {
                  const count = allLevelMembers.filter(m => m.level === level).length;
                  return (
                    <span key={level} className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold" style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.06)" }}>
                      <span style={{ color: levelColors[level] }}>L{level}</span>
                      <span className="text-white">{count}</span>
                    </span>
                  );
                })}
                <span className="text-[10px]" style={{ color: "rgba(255,255,255,0.25)" }}>members</span>
              </div>
            )}
          </div>
        </div>

        {/* Sponsor ID + Search */}
        <div className="grid gap-3 sm:grid-cols-2">
          <div
            className="rounded-[16px] p-4 flex items-center justify-between gap-3"
            style={{ background: "#0f1d2f", border: "1px solid rgba(255,255,255,0.04)" }}
            data-testid="card-sponsor-id"
          >
            <div className="min-w-0">
              <p className="text-[10px] font-semibold uppercase tracking-widest" style={{ color: "#64748b" }}>Sponsor ID</p>
              <p className="text-lg font-bold tracking-wider text-white mt-0.5" data-testid="text-sponsor-id">{uniqueId || "\u2014"}</p>
            </div>
            <div className="flex items-center gap-2 flex-shrink-0">
              <button
                onClick={handleCopyId}
                disabled={!uniqueId}
                className="w-9 h-9 rounded-lg flex items-center justify-center transition-all"
                style={{ background: codeCopied ? "rgba(52,211,153,0.15)" : "rgba(20,184,166,0.1)", border: `1px solid ${codeCopied ? "rgba(52,211,153,0.2)" : "rgba(20,184,166,0.15)"}` }}
                data-testid="button-copy-id"
              >
                {codeCopied ? <Check className="w-4 h-4" style={{ color: "#34d399" }} /> : <Copy className="w-4 h-4" style={{ color: "#2dd4bf" }} />}
              </button>
              <button
                onClick={handleShare}
                disabled={!uniqueId}
                className="w-9 h-9 rounded-lg flex items-center justify-center transition-all"
                style={{ background: "rgba(99,102,241,0.1)", border: "1px solid rgba(99,102,241,0.15)" }}
                data-testid="button-share-id"
              >
                <Share2 className="w-4 h-4" style={{ color: "#818cf8" }} />
              </button>
            </div>
          </div>

          <div
            className="rounded-[16px] p-3 flex items-center gap-2"
            style={{ background: "#0f1d2f", border: "1px solid rgba(255,255,255,0.04)" }}
          >
            <Search className="h-4 w-4 flex-shrink-0" style={{ color: "#475569" }} />
            <input
              placeholder="Search by name, ID, or phone..."
              value={memberSearch}
              onChange={(e) => setMemberSearch(e.target.value)}
              className="flex-1 bg-transparent text-sm text-white placeholder:text-slate-600 outline-none"
              data-testid="input-member-search"
            />
            {memberSearch && (
              <button onClick={() => setMemberSearch("")} className="p-1">
                <X className="h-3.5 w-3.5" style={{ color: "#475569" }} />
              </button>
            )}
          </div>
        </div>

        {/* Tabs */}
        <div className="flex rounded-[14px] p-1" style={{ background: "#0f1d2f", border: "1px solid rgba(255,255,255,0.04)" }}>
          {[
            { key: "network" as const, label: `Network (${allNetworkCount})`, icon: UsersIcon },
            { key: "earning" as const, label: "My Earning", icon: WalletIcon },
          ].map((tab) => {
            const isActive = activeSection === tab.key;
            return (
              <button
                key={tab.key}
                className="flex flex-1 items-center justify-center gap-2 rounded-xl py-2.5 text-sm font-semibold transition-all"
                style={isActive ? {
                  background: "linear-gradient(135deg, #0d9488, #14b8a6)",
                  color: "#fff",
                  boxShadow: "0 2px 12px rgba(20,184,166,0.25)",
                } : { color: "#64748b" }}
                onClick={() => setActiveSection(tab.key)}
                data-testid={`tab-${tab.key}`}
              >
                <tab.icon className="h-4 w-4" /> {tab.label}
              </button>
            );
          })}
        </div>

        {/* NETWORK TAB */}
        {activeSection === "network" ? (
          <div className="space-y-4" data-testid="section-network">

            {/* Commission Structure */}
            <div
              className="rounded-[18px] overflow-hidden"
              style={{ background: "linear-gradient(135deg, #1e1b4b 0%, #312e81 100%)", border: "1px solid rgba(99,102,241,0.15)" }}
              data-testid="card-commission-structure"
            >
              <div className="p-5">
                <div className="flex items-center gap-2 mb-4">
                  <TrendingUp className="h-4 w-4" style={{ color: "#818cf8" }} />
                  <p className="text-sm font-bold text-white">Commission Structure</p>
                </div>
                <div className="grid grid-cols-3 gap-2 mb-3">
                  {[
                    { level: "L1", rate: "5%", label: "Direct", color: "#3B82F6" },
                    { level: "L2", rate: "2.5%", label: "2nd Level", color: "#6366F1" },
                    { level: "L3", rate: "1%", label: "3rd Level", color: "#0EA5E9" },
                  ].map((l) => (
                    <div key={l.level} className="rounded-xl text-center py-3 px-2" style={{ background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.08)" }}>
                      <p className="text-[10px] font-semibold uppercase tracking-wider" style={{ color: "rgba(255,255,255,0.45)" }}>{l.label}</p>
                      <p className="text-xl font-black text-white mt-0.5">{l.rate}</p>
                      <p className="text-[10px]" style={{ color: l.color }}>{l.level}</p>
                    </div>
                  ))}
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div className="rounded-xl px-3 py-2" style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.06)" }}>
                    <p className="text-[10px]" style={{ color: "rgba(255,255,255,0.4)" }}>Welcome Bonus</p>
                    <p className="text-sm font-bold text-white">{"\u20B9"}20 <span className="text-[10px] font-normal" style={{ color: "rgba(255,255,255,0.35)" }}>1st deposit {"\u2265\u20B9"}500</span></p>
                  </div>
                  <div className="rounded-xl px-3 py-2" style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.06)" }}>
                    <p className="text-[10px]" style={{ color: "rgba(255,255,255,0.4)" }}>Referral Bonus</p>
                    <p className="text-sm font-bold text-white">{"\u20B9"}20 <span className="text-[10px] font-normal" style={{ color: "rgba(255,255,255,0.35)" }}>when referee deposits</span></p>
                  </div>
                </div>
              </div>
            </div>

            {/* Stats Row */}
            <div className="grid grid-cols-3 gap-3">
              {[
                { label: "Total Commission", value: `\u20B9${commissionTotal.toFixed(2)}`, color: "#34d399" },
                { label: "Active Earners", value: String(Object.values(memberCommission).filter(v => v > 0).length), color: "#60a5fa" },
                { label: "Total Network", value: String(allNetworkCount), color: "#a78bfa" },
              ].map((s) => (
                <div key={s.label} className="rounded-[16px] p-4 text-center" style={{ background: "#0f1d2f", border: "1px solid rgba(255,255,255,0.04)" }}>
                  <p className="text-[10px] font-semibold uppercase tracking-wider" style={{ color: "#64748b" }}>{s.label}</p>
                  <p className="text-lg font-bold mt-1" style={{ color: s.color }}>{s.value}</p>
                </div>
              ))}
            </div>

            {/* Register Member CTA */}
            <button
              onClick={openRegisterModal}
              className="w-full rounded-[16px] p-4 flex items-center gap-3 transition-all duration-200"
              style={{
                background: "linear-gradient(135deg, rgba(20,184,166,0.08), rgba(20,184,166,0.04))",
                border: "1px solid rgba(20,184,166,0.15)",
              }}
              onMouseEnter={(e) => { e.currentTarget.style.borderColor = "rgba(20,184,166,0.3)"; e.currentTarget.style.boxShadow = "0 4px 20px rgba(20,184,166,0.1)"; }}
              onMouseLeave={(e) => { e.currentTarget.style.borderColor = "rgba(20,184,166,0.15)"; e.currentTarget.style.boxShadow = "none"; }}
              data-testid="button-register-member"
            >
              <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: "rgba(20,184,166,0.15)" }}>
                <UserPlus className="w-5 h-5" style={{ color: "#2dd4bf" }} />
              </div>
              <div className="flex-1 text-left">
                <p className="text-sm font-bold text-white">Register Member</p>
                <p className="text-[11px]" style={{ color: "#64748b" }}>Add a new member to your network</p>
              </div>
              <ChevronDown className="w-4 h-4 -rotate-90" style={{ color: "#2dd4bf" }} />
            </button>

            {/* Bookmarked */}
            {starredMembers.length > 0 && (
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <Bookmark className="h-4 w-4" style={{ color: "#fbbf24" }} />
                  <p className="text-sm font-semibold text-white">Bookmarked</p>
                </div>
                <div className="rounded-[16px] overflow-hidden" style={{ background: "#0f1d2f", border: "1px solid rgba(251,191,36,0.1)" }}>
                  {starredMembers.map((entry) => (
                    <MemberRow
                      key={entry.user.id}
                      name={entry.user.name || ""}
                      uniqueId={entry.user.uniqueId || ""}
                      level={entry.level}
                      earnings={memberCommission[entry.user.id] ?? 0}
                      onStar={() => toggleStar(entry.user.id)}
                      isStarred={true}
                      memberId={entry.user.id}
                    />
                  ))}
                </div>
              </div>
            )}

            {/* Direct Referrals */}
            {filteredDownline.length > 0 && (
              <div>
                <p className="mb-2 text-sm font-semibold text-white">Direct Referrals ({downline.length})</p>
                <div className="rounded-[16px] overflow-hidden" style={{ background: "#0f1d2f", border: "1px solid rgba(255,255,255,0.04)" }}>
                  {filteredDownline.map((member) => {
                    const isExpanded = expandedMemberId === member.id;
                    const dl = memberDownline[member.id];
                    const isReg = member.uniqueId ? registeredIds.has(member.uniqueId) : false;
                    return (
                      <div key={member.id}>
                        <MemberRow
                          name={member.name || ""}
                          uniqueId={member.uniqueId || ""}
                          level={1}
                          earnings={memberCommission[member.id] ?? 0}
                          joinDate={member.createdAt ? formatDate(String(member.createdAt)) : undefined}
                          isSuspended={member.suspended}
                          isRegistered={isReg}
                          memberId={member.id}
                          onExpand={() => toggleMemberExpand(member.id, member.uniqueId)}
                          isExpanded={isExpanded}
                          isExpandLoading={expandingMember === member.id}
                          onStar={() => toggleStar(member.id)}
                          isStarred={starredIds.has(member.id)}
                        />
                        {isExpanded && (
                          <div className="mx-4 mb-3 rounded-xl p-2" style={{ background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.03)" }}>
                            {!dl && expandingMember === member.id ? (
                              <div className="flex justify-center py-3">
                                <Loader2 className="h-4 w-4 animate-spin" style={{ color: "#475569" }} />
                              </div>
                            ) : dl && dl.length > 0 ? (
                              dl.map((sub) => (
                                <div key={sub.user.id} className="flex items-center gap-3 px-3 py-2" style={{ borderBottom: "1px solid rgba(255,255,255,0.02)" }}>
                                  <Avatar className="h-8 w-8">
                                    <AvatarFallback className="text-xs font-bold" style={{ color: levelColors[sub.level] || "#3B82F6", background: `${levelColors[sub.level] || "#3B82F6"}15` }}>
                                      {(sub.user.name || "?").charAt(0).toUpperCase()}
                                    </AvatarFallback>
                                  </Avatar>
                                  <div className="flex-1 min-w-0">
                                    <div className="flex items-center gap-2 flex-wrap">
                                      <p className={`text-xs font-semibold truncate ${sub.user.suspended ? "text-red-400" : "text-white"}`}>{sub.user.name}</p>
                                      {sub.user.suspended && <span className="text-[8px] font-bold text-white bg-red-500 px-1 py-0.5 rounded">Suspended</span>}
                                      <span className="text-[9px] font-bold text-white px-1.5 py-0.5 rounded" style={{ backgroundColor: levelColors[sub.level] }}>L{sub.level}</span>
                                    </div>
                                    <p className="text-[11px]" style={{ color: "#475569" }}>
                                      {sub.user.uniqueId || "\u2014"} {sub.user.createdAt ? `\u2022 ${formatDate(String(sub.user.createdAt))}` : ""}
                                    </p>
                                  </div>
                                  <span className="text-xs font-semibold" style={{ color: "#34d399" }}>{"\u20B9"}{(memberCommission[sub.user.id] ?? 0).toFixed(2)}</span>
                                  <button onClick={() => toggleStar(sub.user.id)} className="p-1">
                                    <Bookmark className={`h-3.5 w-3.5 ${starredIds.has(sub.user.id) ? "text-amber-500 fill-amber-500" : ""}`} style={!starredIds.has(sub.user.id) ? { color: "#334155" } : undefined} />
                                  </button>
                                </div>
                              ))
                            ) : (
                              <p className="text-xs text-center py-3" style={{ color: "#475569" }}>No downline members</p>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Registered Members (when no downline) */}
            {downline.length === 0 && filteredNetworkMembers.length > 0 && (
              <div>
                <p className="mb-2 text-sm font-semibold text-white">My Members ({networkMembers.length})</p>
                <div className="rounded-[16px] overflow-hidden" style={{ background: "#0f1d2f", border: "1px solid rgba(255,255,255,0.04)" }}>
                  {filteredNetworkMembers.map((member) => (
                    <MemberRow
                      key={member.id}
                      name={member.memberName || ""}
                      uniqueId={member.memberUniqueId || ""}
                      earnings={memberCommission[member.memberId] ?? 0}
                      joinDate={member.addedAt ? formatDate(member.addedAt) : undefined}
                      memberId={member.id}
                      onRemove={() => setRemoveMember(member)}
                    />
                  ))}
                </div>
              </div>
            )}

            {/* Registered Members (when both exist) */}
            {downline.length > 0 && networkMembers.length > 0 && (
              <div>
                <p className="mb-2 text-sm font-semibold text-white">Registered Members ({networkMembers.length})</p>
                <div className="rounded-[16px] overflow-hidden" style={{ background: "#0f1d2f", border: "1px solid rgba(255,255,255,0.04)" }}>
                  {filteredNetworkMembers.map((member) => (
                    <MemberRow
                      key={member.id}
                      name={member.memberName || ""}
                      uniqueId={member.memberUniqueId || ""}
                      earnings={memberCommission[member.memberId] ?? 0}
                      joinDate={member.addedAt ? formatDate(member.addedAt) : undefined}
                      isRegistered={true}
                      memberId={member.id}
                      onRemove={() => setRemoveMember(member)}
                    />
                  ))}
                </div>
              </div>
            )}

            {/* Empty State */}
            {downline.length === 0 && networkMembers.length === 0 && (
              <div className="rounded-[18px] p-8 text-center" style={{ background: "#0f1d2f", border: "1px solid rgba(255,255,255,0.04)" }}>
                <div className="w-16 h-16 rounded-2xl mx-auto mb-4 flex items-center justify-center" style={{ background: "rgba(20,184,166,0.08)" }}>
                  <UsersIcon className="w-8 h-8" style={{ color: "rgba(20,184,166,0.4)" }} />
                </div>
                <p className="text-base font-bold text-white">No members yet</p>
                <p className="text-xs mt-2 max-w-[250px] mx-auto" style={{ color: "#64748b" }}>
                  Share your Sponsor ID or register members to start building your network
                </p>
                <div className="flex items-center justify-center gap-3 mt-4">
                  <button
                    onClick={handleShare}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold transition-all"
                    style={{ background: "rgba(20,184,166,0.1)", color: "#2dd4bf", border: "1px solid rgba(20,184,166,0.15)" }}
                  >
                    <Share2 className="w-3.5 h-3.5" /> Share ID
                  </button>
                  <button
                    onClick={openRegisterModal}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold transition-all"
                    style={{ background: "linear-gradient(135deg, #0d9488, #14b8a6)", color: "#fff" }}
                  >
                    <UserPlus className="w-3.5 h-3.5" /> Register
                  </button>
                </div>
              </div>
            )}
          </div>
        ) : (
          /* EARNING TAB */
          <div className="space-y-4" data-testid="section-earning">

            {/* Wallet Balance */}
            <div
              className="relative rounded-[18px] overflow-hidden"
              style={{
                background: "linear-gradient(135deg, #064e3b 0%, #065f46 50%, #047857 100%)",
                border: "1px solid rgba(52,211,153,0.15)",
                boxShadow: "0 8px 32px rgba(0,0,0,0.3)",
              }}
              data-testid="card-wallet-balance"
            >
              <div className="absolute top-0 right-0 w-48 h-48 rounded-full" style={{ background: "radial-gradient(circle, rgba(52,211,153,0.1) 0%, transparent 70%)" }} />
              <div className="relative z-10 p-5">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2">
                    <WalletIcon className="h-4 w-4" style={{ color: "rgba(255,255,255,0.5)" }} />
                    <p className="text-sm font-semibold" style={{ color: "rgba(255,255,255,0.7)" }}>Wallet Balance</p>
                  </div>
                  <button
                    onClick={() => setHistoryVisible(true)}
                    className="flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-all"
                    style={{ background: "rgba(255,255,255,0.1)", color: "rgba(255,255,255,0.7)", border: "1px solid rgba(255,255,255,0.1)" }}
                    data-testid="button-earning-history"
                  >
                    <Receipt className="h-3 w-3" /> History
                  </button>
                </div>
                <p className="text-4xl font-black text-white" data-testid="text-wallet-balance-earn">
                  {"\u20B9"}{walletBalance.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </p>
                <p className="text-xs mt-1" style={{ color: "rgba(255,255,255,0.35)" }}>Available for withdrawal</p>
                <div className="mt-4 grid grid-cols-3 gap-2">
                  {[
                    { label: "Welcome", value: `\u20B9${welcomeBonusTotal.toFixed(0)}` },
                    { label: "Referral", value: `\u20B9${referralBonusTotal.toFixed(0)}` },
                    { label: "Commission", value: `\u20B9${commissionTotal.toFixed(0)}` },
                  ].map((s) => (
                    <div key={s.label} className="rounded-xl text-center py-2 px-1" style={{ background: "rgba(255,255,255,0.08)", border: "1px solid rgba(255,255,255,0.1)" }}>
                      <p className="text-[9px] uppercase tracking-wider" style={{ color: "rgba(255,255,255,0.4)" }}>{s.label}</p>
                      <p className="text-sm font-bold text-white mt-0.5">{s.value}</p>
                    </div>
                  ))}
                </div>
                {totalPayouts > 0 && (
                  <div className="mt-3 flex items-center justify-between text-xs" style={{ color: "rgba(255,255,255,0.35)" }}>
                    <span>Total Payouts</span>
                    <span className="font-semibold" style={{ color: "rgba(255,255,255,0.6)" }}>{"\u20B9"}{totalPayouts.toFixed(2)}</span>
                  </div>
                )}
              </div>
            </div>

            {/* Digi Points */}
            <div className="rounded-[16px] p-5" style={{ background: "#0f1d2f", border: "1px solid rgba(255,255,255,0.04)" }} data-testid="card-digi-points">
              <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: "rgba(251,191,36,0.1)" }}>
                    <Gem className="w-5 h-5" style={{ color: "#fbbf24" }} />
                  </div>
                  <div>
                    <p className="text-[11px]" style={{ color: "#64748b" }}>Digi Points</p>
                    <p className="text-2xl font-bold text-white">{walletCoins.toLocaleString("en-IN")}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-[11px]" style={{ color: "#64748b" }}>Worth</p>
                  <p className="text-lg font-bold" style={{ color: "#fbbf24" }}>{"\u20B9"}{rupeeEquivalent.toFixed(0)}</p>
                </div>
              </div>
              <div className="mt-3 rounded-xl px-3 py-2 text-xs" style={{ background: "rgba(251,191,36,0.06)", border: "1px solid rgba(251,191,36,0.1)", color: "#fbbf24" }}>
                100 coins = {"\u20B9"}10 {"\u2192"} added to wallet on redemption
              </div>
            </div>

            {/* Redeem Coins */}
            <div className="rounded-[16px] p-5 space-y-4" style={{ background: "#0f1d2f", border: "1px solid rgba(255,255,255,0.04)" }}>
              <p className="text-sm font-bold text-white">Redeem Coins</p>
              <div className="flex flex-wrap gap-2">
                {REDEEM_PRESETS.map((amt) => (
                  <button
                    key={amt}
                    className="rounded-xl px-4 py-2 text-sm font-semibold transition-all"
                    style={selectedPreset === amt ? {
                      background: "rgba(251,191,36,0.15)",
                      color: "#fbbf24",
                      border: "1px solid rgba(251,191,36,0.3)",
                    } : {
                      background: "rgba(255,255,255,0.03)",
                      color: "#94a3b8",
                      border: "1px solid rgba(255,255,255,0.06)",
                    }}
                    onClick={() => handlePresetTap(amt)}
                    data-testid={`button-preset-${amt}`}
                  >
                    {amt} <span className="text-[10px] opacity-60">= {"\u20B9"}{(amt / 100) * 10}</span>
                  </button>
                ))}
              </div>
              <div className="flex gap-2">
                <input
                  type="text"
                  inputMode="numeric"
                  placeholder="Enter coins (min 100, multiples of 100)"
                  value={redeemAmount}
                  onChange={(e) => handleRedeemAmountChange(e.target.value)}
                  className="flex-1 rounded-xl px-4 py-2.5 text-sm text-white placeholder:text-slate-600 outline-none"
                  style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.06)" }}
                  data-testid="input-redeem-coins"
                />
                <Button
                  onClick={handleRedeem}
                  disabled={redeeming || !redeemValid}
                  className="rounded-xl px-6 font-semibold"
                  style={{ background: redeemValid ? "linear-gradient(135deg, #d97706, #f59e0b)" : undefined }}
                  data-testid="button-redeem"
                >
                  {redeeming ? <Loader2 className="h-4 w-4 animate-spin" /> : "Redeem"}
                </Button>
              </div>
              {redeemCoinsNum > 0 && redeemValid && (
                <p className="text-sm font-medium" style={{ color: "#34d399" }}>
                  You'll receive {"\u20B9"}{((redeemCoinsNum / 100) * 10).toFixed(0)} in your wallet
                </p>
              )}
              {redeemCoinsNum > 0 && !redeemValid && (
                <p className="text-xs" style={{ color: "#f87171" }}>
                  {redeemCoinsNum > walletCoins ? "Not enough coins" : "Enter multiples of 100 (min 100)"}
                </p>
              )}
            </div>

            {/* Coin Transactions */}
            {transactions.length > 0 ? (
              <div className="rounded-[16px] overflow-hidden" style={{ background: "#0f1d2f", border: "1px solid rgba(255,255,255,0.04)" }}>
                <div className="px-5 py-3" style={{ borderBottom: "1px solid rgba(255,255,255,0.04)" }}>
                  <p className="text-sm font-bold text-white">Recent Coin Activity</p>
                </div>
                <div className="max-h-[300px] overflow-y-auto">
                  {transactions.slice(0, 20).map((txn) => {
                    const isPositive = txn.coins > 0;
                    return (
                      <div key={txn.id || txn.createdAt} className="flex items-center gap-3 px-5 py-3" style={{ borderBottom: "1px solid rgba(255,255,255,0.03)" }} data-testid={`txn-${txn.id}`}>
                        <div className="w-8 h-8 rounded-full flex items-center justify-center" style={{ background: isPositive ? "rgba(52,211,153,0.1)" : "rgba(251,146,60,0.1)" }}>
                          <ArrowDown className={`h-4 w-4 ${isPositive ? "" : "rotate-180"}`} style={{ color: isPositive ? "#34d399" : "#fb923c" }} />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-white truncate">{txn.description}</p>
                          <p className="text-[11px]" style={{ color: "#475569" }}>
                            {new Date(txn.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}
                          </p>
                        </div>
                        <span className="text-sm font-bold" style={{ color: isPositive ? "#34d399" : "#fb923c" }}>
                          {isPositive ? "+" : ""}{txn.coins} coins
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            ) : (
              <div className="rounded-[18px] p-8 text-center" style={{ background: "#0f1d2f", border: "1px solid rgba(255,255,255,0.04)" }}>
                <div className="w-14 h-14 rounded-2xl mx-auto mb-3 flex items-center justify-center" style={{ background: "rgba(251,191,36,0.08)" }}>
                  <Coins className="w-7 h-7" style={{ color: "rgba(251,191,36,0.4)" }} />
                </div>
                <p className="text-sm font-bold text-white">No earnings yet</p>
                <p className="text-xs mt-1" style={{ color: "#64748b" }}>Earn coins by growing your network and referrals</p>
              </div>
            )}
          </div>
        )}

        {/* Earning History Dialog */}
        <Dialog open={historyVisible} onOpenChange={setHistoryVisible}>
          <DialogContent className="max-w-lg max-h-[80vh] flex flex-col" data-testid="dialog-earning-history">
            <DialogHeader>
              <DialogTitle>Earning History</DialogTitle>
              {earningRecords.length > 0 && (
                <DialogDescription>{earningRecords.length} transactions</DialogDescription>
              )}
            </DialogHeader>
            <div className="flex-1 overflow-y-auto">
              {earningRecords.length === 0 ? (
                <div className="flex flex-col items-center py-12 text-center">
                  <div className="w-14 h-14 rounded-full flex items-center justify-center mb-3" style={{ background: "rgba(59,130,246,0.1)" }}>
                    <WalletIcon className="h-7 w-7" style={{ color: "#60a5fa" }} />
                  </div>
                  <p className="text-sm font-medium text-muted-foreground">No earnings yet</p>
                  <p className="text-xs text-muted-foreground mt-1">Build your network and start earning!</p>
                </div>
              ) : (
                earningRecords.map((rec, i) => {
                  const isWelcome = rec.type === "welcome_bonus";
                  const isReferralBonus = rec.type === "referral_bonus";
                  const isCoinReward = rec.type === "referral_reward";
                  const isRedemption = rec.type === "redemption";
                  const isSpinReward = rec.type === "spin_reward";
                  const iconColor = isSpinReward ? "#F59E0B" : isRedemption ? "#10B981" : isCoinReward ? "#FCD34D" : isWelcome ? "#3B82F6" : isReferralBonus ? "#6366F1" : "#0EA5E9";
                  const IconComp = isSpinReward ? Star : isRedemption ? RotateCw : isCoinReward ? Gem : isWelcome ? Gift : isReferralBonus ? UsersIcon : TrendingUp;
                  const desc = isSpinReward
                    ? "Spin & Win Reward"
                    : isRedemption
                      ? "Coins Redeemed"
                      : isCoinReward
                        ? `Coin reward from ${rec.fromUserName}`
                        : isWelcome
                          ? "Welcome Bonus"
                          : isReferralBonus
                            ? `Referral Bonus \u2013 ${rec.fromUserName}`
                            : `L${rec.level} from ${rec.fromUserName}`;
                  return (
                    <div key={rec.id || i}>
                      {i > 0 && <div className="h-px ml-12" style={{ background: "rgba(255,255,255,0.06)" }} />}
                      <div className="flex items-center gap-3 py-3 px-1" data-testid={`earning-${rec.id || i}`}>
                        <div className="w-10 h-10 rounded-full flex items-center justify-center" style={{ backgroundColor: iconColor + "15" }}>
                          <IconComp className="h-4 w-4" style={{ color: iconColor }} />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium truncate">{desc}</p>
                          <p className="text-[11px] text-muted-foreground mt-0.5">{formatDate(rec.createdAt)}</p>
                        </div>
                        <div className="text-right">
                          <p className="text-sm font-bold" style={{ color: isSpinReward ? "#F59E0B" : isRedemption ? "#10B981" : isCoinReward ? "#FCD34D" : "#3B82F6" }}>
                            {isCoinReward || isSpinReward ? `+${rec.amount} coins` : `+\u20B9${rec.amount.toFixed(2)}`}
                          </p>
                          {rec.level > 0 && (
                            <p className="text-[10px] font-medium mt-0.5" style={{ color: iconColor }}>Level {rec.level}</p>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </DialogContent>
        </Dialog>

        {/* Register Member Dialog */}
        <Dialog open={regVisible} onOpenChange={setRegVisible}>
          <DialogContent className="max-w-md" data-testid="dialog-register-member">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <UserPlus className="h-5 w-5 text-teal-600" /> Register New Member
              </DialogTitle>
              <DialogDescription>
                Create an account for a new member. They will be added to your network with you as their sponsor.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 mt-2">
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-muted-foreground">Full Name *</label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <Input placeholder="Enter full name" value={regName} onChange={(e) => setRegName(e.target.value)} className="pl-10" data-testid="input-reg-name" />
                </div>
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-muted-foreground">Email *</label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <Input type="email" placeholder="email@example.com" value={regEmail} onChange={(e) => setRegEmail(e.target.value)} className="pl-10" data-testid="input-reg-email" />
                </div>
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-muted-foreground">Phone Number *</label>
                <div className="relative">
                  <Phone className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <Input type="tel" placeholder="9876543210" value={regPhone} onChange={(e) => setRegPhone(e.target.value)} className="pl-10" data-testid="input-reg-phone" />
                </div>
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-muted-foreground">Password *</label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <Input type={regShowPassword ? "text" : "password"} placeholder="Min. 6 characters" value={regPassword} onChange={(e) => setRegPassword(e.target.value)} className="pl-10 pr-10" data-testid="input-reg-password" />
                  <button type="button" className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground" onClick={() => setRegShowPassword(!regShowPassword)}>
                    {regShowPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>
              <div className="flex items-center gap-2 rounded-lg border border-teal-200 bg-teal-50 px-3 py-2 dark:border-teal-800 dark:bg-teal-900/20">
                <KeyRound className="h-4 w-4 text-teal-600" />
                <p className="text-sm">DE ID: <span className="font-bold text-teal-600">{uniqueId}</span></p>
              </div>
              {regError && (
                <div className="flex items-center gap-2 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600 dark:bg-red-900/20">
                  <X className="h-4 w-4 shrink-0" />{regError}
                </div>
              )}
              <Button className="w-full bg-teal-600 hover:bg-teal-700 h-11" onClick={handleRegisterMember} disabled={registering} data-testid="button-submit-register">
                {registering ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                Register & Add to Network
              </Button>
            </div>
          </DialogContent>
        </Dialog>

        {/* Remove Member Dialog */}
        <AlertDialog open={!!removeMember} onOpenChange={(open) => !open && setRemoveMember(null)}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Remove Member</AlertDialogTitle>
              <AlertDialogDescription>
                Remove {removeMember?.memberName} from your network? This action cannot be undone.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction onClick={confirmRemoveMember} className="bg-red-600 hover:bg-red-700">Remove</AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>

      </div>
    </div>
  );
}
