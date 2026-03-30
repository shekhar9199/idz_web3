import { useState, useEffect, useCallback, useMemo } from "react";
import { useLocation } from "wouter";
import { useAdmin } from "@/lib/admin-context";
import {
  Users, Orders as OrdersService, OttApps, Withdrawals, WalletOrders,
  Chats, BusinessOwners, Bookings, Contacts, SubRequests,
  Settings as SettingsService, Wallet as WalletService, Notifications,
  Earnings, resetAllData
} from "@/lib/firestore";
import type { UserProfile, OrderData, WalletOrder, WithdrawalRequest, WalletTransaction } from "@/lib/firestore";
import type { ChatData, ChatMessage, BusinessOwnerData } from "@/lib/firestore";
import type { OttApp, Booking, ContactMessage, SubRequest } from "@/lib/firestore";
import {
  LayoutDashboard, Users as UsersIcon, ShoppingCart, Wallet, Tv, MessageCircle,
  CreditCard, ArrowDown, Settings, Briefcase, LogOut, Loader2, CheckCircle, XCircle,
  Clock, Eye, Trash2, Plus, Save, ChevronDown, ChevronUp, BookOpen, Search, X,
  Copy, AlertTriangle, Ban, ShieldCheck, Mail, Phone, Fingerprint, Calendar,
  Video, Download, RefreshCw, CreditCard as CardIcon, Globe, Share2, AlertCircle
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";

type Tab = "overview" | "users" | "orders" | "ott" | "withdrawals" | "payments" | "chats" | "bookings" | "messages" | "business" | "settings" | "accountdetails";

const ICON_OPTIONS = [
  "youtube", "movie-open-outline", "television-play", "play-circle-outline",
  "netflix", "spotify", "music-circle-outline", "filmstrip", "video-outline",
  "play-box-outline", "cast-connected", "television", "monitor-cellphone",
];

const COLOR_OPTIONS = [
  "#FF0000", "#00A8E1", "#1A1A2E", "#8B5CF6", "#E50914",
  "#1DB954", "#FF6F00", "#0078D7", "#E91E63", "#00BFA5",
];

function formatDate(iso: string) {
  if (!iso) return "N/A";
  const d = new Date(iso);
  if (isNaN(d.getTime())) return "N/A";
  return d.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
}

function formatDateTime(iso: string) {
  if (!iso) return "N/A";
  const d = new Date(iso);
  if (isNaN(d.getTime())) return "N/A";
  const date = d.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
  const time = d.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit", hour12: true });
  return `${date}, ${time}`;
}

export default function AdminDashboard() {
  const { isAdmin, isAdminLoading, adminLogout } = useAdmin();
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState<Tab>("overview");

  useEffect(() => {
    if (!isAdminLoading && !isAdmin) navigate("/admin/login");
  }, [isAdminLoading, isAdmin, navigate]);

  if (isAdminLoading) return <div className="flex justify-center py-20"><Loader2 className="w-8 h-8 animate-spin text-teal-600" /></div>;
  if (!isAdmin) return null;

  const tabs: { id: Tab; label: string; icon: any }[] = [
    { id: "overview", label: "Overview", icon: LayoutDashboard },
    { id: "users", label: "Users", icon: UsersIcon },
    { id: "orders", label: "Orders", icon: ShoppingCart },
    { id: "ott", label: "OTT Apps", icon: Tv },
    { id: "payments", label: "Payments", icon: CreditCard },
    { id: "withdrawals", label: "Withdrawals", icon: ArrowDown },
    { id: "chats", label: "Chats", icon: MessageCircle },
    { id: "bookings", label: "Bookings", icon: BookOpen },
    { id: "messages", label: "Premium Orders", icon: ShoppingCart },
    { id: "business", label: "Business Owners", icon: Briefcase },
    { id: "accountdetails", label: "Account Details", icon: CardIcon },
    { id: "settings", label: "Settings", icon: Settings },
  ];

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950" data-testid="admin-dashboard">
      <div className="bg-white dark:bg-slate-900 border-b px-4 py-3 flex items-center justify-between sticky top-0 z-50">
        <h1 className="text-lg font-bold text-teal-600">IDZ Admin Panel</h1>
        <Button variant="ghost" size="sm" onClick={() => { adminLogout(); navigate("/"); }} className="gap-2 text-red-500" data-testid="button-admin-logout">
          <LogOut className="w-4 h-4" /> Logout
        </Button>
      </div>

      <div className="flex overflow-x-auto border-b bg-white dark:bg-slate-900 px-2 scrollbar-hide sticky top-[53px] z-40">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-1.5 px-3 py-3 text-xs font-medium whitespace-nowrap border-b-2 transition-colors ${
                activeTab === tab.id ? "border-teal-600 text-teal-600" : "border-transparent text-slate-500 hover:text-slate-700"
              }`}
              data-testid={`tab-${tab.id}`}
            >
              <Icon className="w-4 h-4" />{tab.label}
            </button>
          );
        })}
      </div>

      <div className="p-4 md:p-6 max-w-6xl mx-auto">
        {activeTab === "overview" && <OverviewTab onTabChange={setActiveTab} />}
        {activeTab === "users" && <UsersTab />}
        {activeTab === "orders" && <OrdersTab />}
        {activeTab === "ott" && <OttTab />}
        {activeTab === "payments" && <PaymentsTab />}
        {activeTab === "withdrawals" && <WithdrawalsTab />}
        {activeTab === "chats" && <ChatsTab />}
        {activeTab === "bookings" && <BookingsTab />}
        {activeTab === "messages" && <MessagesTab />}
        {activeTab === "business" && <BusinessTab />}
        {activeTab === "accountdetails" && <AccountDetailsTab />}
        {activeTab === "settings" && <SettingsTab />}
      </div>
    </div>
  );
}

function OverviewTab({ onTabChange }: { onTabChange: (tab: Tab) => void }) {
  const [, navigate] = useLocation();
  const [stats, setStats] = useState({ users: 0, orders: 0, pendingOrders: 0, pendingPayments: 0, pendingWithdrawals: 0, chats: 0, bookings: 0, subRequests: 0, ottApps: 0, businessOwners: 0, pendingAccounts: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      Users.getAll(), OrdersService.getAll(), WalletOrders.getAll(), Withdrawals.getAll(), Chats.getAll(),
      Bookings.getAll(), SubRequests.getAll(), OttApps.getAll(), BusinessOwners.getAll()
    ]).then(([users, orders, walletOrders, withdrawals, chats, bookings, subRequests, ottApps, bizOwners]) => {
      const pendingAccounts = users.filter((u: any) =>
        (!!u.bankAccountName && !u.bankVerified && !u.bankRejected) ||
        (!!u.bankPan && !u.panVerified && !u.panRejected)
      ).length;
      setStats({
        users: users.length,
        orders: orders.length,
        pendingOrders: orders.filter((o) => o.status === "pending").length,
        pendingPayments: walletOrders.filter((w) => w.status === "verification_pending").length,
        pendingWithdrawals: withdrawals.filter((w) => w.status === "pending").length,
        chats: chats.length,
        bookings: bookings.length,
        subRequests: subRequests.length,
        ottApps: ottApps.length,
        businessOwners: bizOwners.length,
        pendingAccounts,
      });
    }).catch(console.error).finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="flex justify-center py-12"><Loader2 className="w-6 h-6 animate-spin text-teal-600" /></div>;

  const quickCards: { key: Tab; label: string; count: number; color: string; badge?: boolean }[] = [
    { key: "bookings", label: "Bookings", count: stats.bookings, color: "#0D9488" },
    { key: "messages", label: "Premium Orders", count: stats.subRequests, color: "#F97316" },
    { key: "payments", label: "Payments", count: stats.pendingPayments, color: "#6366F1" },
    { key: "accountdetails", label: "Account Details", count: stats.pendingAccounts, color: "#3B82F6", badge: stats.pendingAccounts > 0 },
    { key: "ott", label: "OTT Apps", count: stats.ottApps, color: "#EC4899" },
    { key: "business", label: "Business Owners", count: stats.businessOwners, color: "#F59E0B" },
  ];

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
        {quickCards.map((card) => (
          <button
            key={card.key}
            onClick={() => onTabChange(card.key)}
            className="relative bg-white dark:bg-slate-800 rounded-2xl border p-5 text-left hover:border-teal-200 transition-colors"
            data-testid={`card-${card.key}`}
          >
            {card.badge && <span className="absolute top-3 right-3 w-2 h-2 bg-red-500 rounded-full" />}
            <div className="w-12 h-12 rounded-xl flex items-center justify-center mb-3" style={{ backgroundColor: card.color + "18" }}>
              <span className="text-xl font-bold" style={{ color: card.color }}>{card.count}</span>
            </div>
            <p className="text-sm font-medium text-slate-600 dark:text-slate-300">{card.label}</p>
          </button>
        ))}
      </div>

      <button
        onClick={() => navigate("/admin/business-book")}
        className="w-full flex items-center gap-4 bg-white dark:bg-slate-800 rounded-2xl border p-4 hover:border-purple-200 transition-colors text-left"
        data-testid="link-business-book"
      >
        <div className="w-10 h-10 rounded-xl flex items-center justify-center bg-purple-500/10">
          <BookOpen className="w-5 h-5 text-purple-500" />
        </div>
        <div className="flex-1">
          <p className="font-semibold text-sm">Business Book</p>
          <p className="text-xs text-slate-400">Revenue, expenses & profit reports</p>
        </div>
        <ChevronDown className="w-4 h-4 text-slate-400 -rotate-90" />
      </button>

      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        {[
          { label: "Total Users", value: stats.users, color: "bg-blue-500" },
          { label: "Total Orders", value: stats.orders, color: "bg-green-500" },
          { label: "Pending Orders", value: stats.pendingOrders, color: "bg-amber-500" },
          { label: "Pending Payments", value: stats.pendingPayments, color: "bg-purple-500" },
          { label: "Pending Withdrawals", value: stats.pendingWithdrawals, color: "bg-red-500" },
          { label: "Active Chats", value: stats.chats, color: "bg-teal-500" },
        ].map((c) => (
          <div key={c.label} className="bg-white dark:bg-slate-800 rounded-2xl border p-5">
            <div className={`w-10 h-10 ${c.color} rounded-xl flex items-center justify-center mb-3`}>
              <span className="text-white font-bold text-lg">{c.value}</span>
            </div>
            <p className="text-sm font-medium text-slate-600 dark:text-slate-300">{c.label}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

function UsersTab() {
  const { toast } = useToast();
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [userDetail, setUserDetail] = useState<any>(null);
  const [walletModal, setWalletModal] = useState<{ visible: boolean; userId: string; userName: string }>({ visible: false, userId: "", userName: "" });
  const [walletAmount, setWalletAmount] = useState("");
  const [walletNote, setWalletNote] = useState("");
  const [walletAdding, setWalletAdding] = useState(false);
  const [suspendModal, setSuspendModal] = useState(false);
  const [suspendReason, setSuspendReason] = useState("");

  useEffect(() => {
    Users.getAll().then(setUsers).catch(console.error).finally(() => setLoading(false));
    const unsub = Users.subscribeToAll((updated) => setUsers(updated));
    return () => unsub();
  }, []);

  const filtered = useMemo(() => {
    const q = search.toLowerCase().trim();
    if (!q) return users;
    return users.filter((u) =>
      u.name?.toLowerCase().includes(q) || u.email?.toLowerCase().includes(q) ||
      u.phone?.includes(q) || u.uniqueId?.toLowerCase().includes(q)
    );
  }, [users, search]);

  async function openUserDetail(userId: string, userName: string) {
    setUserDetail({ visible: true, userId, userName, loading: true, balance: 0, coinBalance: 0, transactions: [], orders: [], uniqueId: "", referredBy: "", email: "", phone: "", suspended: false, createdAt: "", bankAccountName: "", bankName: "", bankAccountNumber: "", bankIfsc: "", bankPan: "", bankDob: "", bankVerified: false, bankRejected: false, bankEditAllowed: false, panVerified: false, panRejected: false, panEditAllowed: false, totalEarnings: 0, totalDeposited: 0, totalPayouts: 0 });
    try {
      const [balance, transactions, userOrders, userDoc, userWalletOrders] = await Promise.all([
        WalletService.getRupeeBalance(userId),
        WalletService.getTransactions(userId),
        OrdersService.getByUser(userId),
        Users.getById(userId),
        WalletOrders.getByUser(userId).catch(() => []),
      ]);
      const coinBalance = userDoc?.coins || userDoc?.walletCoins || 0;
      const earningTypes = ["level_commission", "referral_bonus", "welcome_bonus"];
      const totalEarnings = transactions.filter((tx: any) => earningTypes.includes(tx.type) && (tx.amountRupees || 0) > 0).reduce((sum: number, tx: any) => sum + (tx.amountRupees || 0), 0);
      const totalDeposited = (userWalletOrders as any[]).filter((wo: any) => wo.status === "paid").reduce((sum: number, wo: any) => sum + (wo.amount || 0), 0);
      const totalPayouts = transactions.filter((tx: any) => tx.type === "admin_payout" || tx.type === "withdrawal").reduce((sum: number, tx: any) => sum + Math.abs(tx.amountRupees || 0), 0);
      setUserDetail((prev: any) => ({
        ...prev, loading: false, balance, coinBalance, transactions: transactions.slice(0, 20), orders: userOrders.slice(0, 20),
        uniqueId: userDoc?.uniqueId || "", referredBy: userDoc?.referredBy || "", email: userDoc?.email || "", phone: userDoc?.phone || "",
        suspended: userDoc?.suspended || false, createdAt: userDoc?.createdAt || "",
        bankAccountName: userDoc?.bankAccountName || "", bankName: userDoc?.bankName || "", bankAccountNumber: userDoc?.bankAccountNumber || "",
        bankIfsc: userDoc?.bankIfsc || "", bankPan: userDoc?.bankPan || "", bankDob: userDoc?.bankDob || "",
        bankVerified: userDoc?.bankVerified || false, bankRejected: userDoc?.bankRejected || false, bankEditAllowed: userDoc?.bankEditAllowed || false,
        panVerified: userDoc?.panVerified || false, panRejected: userDoc?.panRejected || false, panEditAllowed: userDoc?.panEditAllowed || false,
        totalEarnings, totalDeposited, totalPayouts,
      }));
    } catch (e) {
      console.error("Error loading user details:", e);
      setUserDetail((prev: any) => ({ ...prev, loading: false }));
    }
  }

  async function handleToggleSuspend() {
    if (!userDetail) return;
    if (userDetail.suspended) {
      try {
        await Users.update(userDetail.userId, { suspended: false, suspendReason: "" });
        setUserDetail((p: any) => ({ ...p, suspended: false }));
        toast({ title: "Account Reactivated", description: `${userDetail.userName}'s account is now active.` });
      } catch { toast({ title: "Error", variant: "destructive" }); }
    } else {
      setSuspendReason("");
      setSuspendModal(true);
    }
  }

  async function performSuspend() {
    if (!userDetail) return;
    try {
      await Users.update(userDetail.userId, { suspended: true, suspendReason: suspendReason.trim() || "Account suspended by admin" });
      setUserDetail((p: any) => ({ ...p, suspended: true }));
      setSuspendModal(false);
      toast({ title: "Account Suspended", description: `${userDetail.userName}'s account has been suspended.` });
    } catch { toast({ title: "Error", variant: "destructive" }); }
  }

  async function handleAddMoney() {
    const rupees = parseInt(walletAmount, 10);
    if (isNaN(rupees) || rupees <= 0) { toast({ title: "Invalid", description: "Please enter a valid amount.", variant: "destructive" }); return; }
    setWalletAdding(true);
    try {
      await WalletService.addRupees(walletModal.userId, rupees);
      await WalletService.addTransaction({ userId: walletModal.userId, type: "admin_credit", coins: 0, amountRupees: rupees, description: walletNote.trim() || "Admin wallet credit", createdAt: new Date().toISOString() });
      toast({ title: "Done", description: `Added ₹${rupees} to ${walletModal.userName}'s wallet.` });
      setWalletModal({ visible: false, userId: "", userName: "" });
      setWalletAmount(""); setWalletNote("");
    } catch { toast({ title: "Error", variant: "destructive" }); }
    finally { setWalletAdding(false); }
  }

  if (loading) return <div className="flex justify-center py-12"><Loader2 className="w-6 h-6 animate-spin text-teal-600" /></div>;

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <h2 className="text-lg font-bold">Registered Users ({users.length})</h2>
      </div>
      <div className="relative max-w-sm">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
        <Input placeholder="Search by name, email, phone or DE ID..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9 rounded-xl" data-testid="input-search-users" />
        {search && <button onClick={() => setSearch("")} className="absolute right-3 top-1/2 -translate-y-1/2"><X className="w-4 h-4 text-slate-400" /></button>}
      </div>

      <div className="space-y-2">
        {filtered.length === 0 ? <p className="text-center py-8 text-slate-400">{search ? "No users match your search" : "No registered users yet"}</p> : (
          filtered.map((u) => (
            <div key={u.id} className="bg-white dark:bg-slate-800 rounded-xl border p-4 flex items-center gap-3 cursor-pointer hover:border-teal-200 transition-colors" onClick={() => openUserDetail(u.id, u.name)} data-testid={`user-row-${u.id}`}>
              <div className="w-10 h-10 bg-teal-600 rounded-full flex items-center justify-center shrink-0">
                <span className="text-white font-bold text-sm">{(u.name || "?").charAt(0).toUpperCase()}</span>
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className={`font-semibold text-sm ${u.suspended ? "text-amber-500" : ""}`}>{u.name}</span>
                  {u.suspended && <span className="text-[10px] font-bold bg-amber-500/10 text-amber-500 px-1.5 py-0.5 rounded">Suspended</span>}
                  {u.uniqueId && <span className="text-[10px] font-bold bg-teal-500/10 text-teal-600 px-1.5 py-0.5 rounded">{u.uniqueId}</span>}
                </div>
                <p className="text-xs text-slate-400 truncate">{u.email}</p>
                {u.phone && <p className="text-xs text-slate-400">{u.phone}</p>}
              </div>
              <button onClick={(e) => { e.stopPropagation(); setWalletModal({ visible: true, userId: u.id, userName: u.name }); setWalletAmount(""); setWalletNote(""); }} className="p-2 hover:bg-teal-50 dark:hover:bg-teal-900/20 rounded-lg" data-testid={`btn-wallet-${u.id}`}>
                <Wallet className="w-5 h-5 text-teal-600" />
              </button>
            </div>
          ))
        )}
      </div>

      {userDetail?.visible && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" onClick={() => setUserDetail(null)}>
          <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 max-w-lg w-full max-h-[85vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center ${userDetail.suspended ? "bg-red-500" : "bg-teal-600"}`}>
                  <span className="text-white font-bold">{(userDetail.userName || "?").charAt(0).toUpperCase()}</span>
                </div>
                <div>
                  <h3 className="font-bold text-lg">{userDetail.userName}</h3>
                  {userDetail.suspended && <span className="text-xs text-red-500 font-semibold flex items-center gap-1"><Ban className="w-3 h-3" /> Suspended</span>}
                </div>
              </div>
              <button onClick={() => setUserDetail(null)}><X className="w-5 h-5 text-slate-400" /></button>
            </div>

            {userDetail.loading ? <div className="flex justify-center py-10"><Loader2 className="w-6 h-6 animate-spin text-teal-600" /></div> : (
              <div className="space-y-4">
                <div className="bg-slate-50 dark:bg-slate-700/50 rounded-xl p-4 space-y-2 text-sm">
                  {userDetail.email && <div className="flex items-center gap-2"><Mail className="w-4 h-4 text-slate-400" /><span>{userDetail.email}</span></div>}
                  {userDetail.phone && <div className="flex items-center gap-2"><Phone className="w-4 h-4 text-slate-400" /><span>{userDetail.phone}</span></div>}
                  {userDetail.uniqueId && <div className="flex items-center gap-2"><Fingerprint className="w-4 h-4 text-slate-400" /><span>DE ID: </span><span className="bg-teal-500/10 text-teal-600 px-2 py-0.5 rounded font-bold tracking-wider">{userDetail.uniqueId}</span></div>}
                  {userDetail.referredBy && <div className="flex items-center gap-2"><UsersIcon className="w-4 h-4 text-slate-400" /><span>Referred By: </span><span className="bg-purple-500/10 text-purple-600 px-2 py-0.5 rounded font-semibold">{userDetail.referredBy}</span></div>}
                  {userDetail.createdAt && <div className="flex items-center gap-2"><Calendar className="w-4 h-4 text-slate-400" /><span className="text-slate-500">Joined {formatDateTime(userDetail.createdAt)}</span></div>}
                </div>

                <div className="grid grid-cols-3 gap-2">
                  <div className="bg-green-50 dark:bg-green-900/20 rounded-xl p-3 text-center">
                    <p className="text-lg font-bold text-green-600">₹{userDetail.balance?.toFixed(2)}</p>
                    <p className="text-[10px] text-slate-500">Balance</p>
                  </div>
                  <div className="bg-amber-50 dark:bg-amber-900/20 rounded-xl p-3 text-center">
                    <p className="text-lg font-bold text-amber-600">{userDetail.coinBalance}</p>
                    <p className="text-[10px] text-slate-500">Coins</p>
                  </div>
                  <div className="bg-blue-50 dark:bg-blue-900/20 rounded-xl p-3 text-center">
                    <p className="text-lg font-bold text-blue-600">₹{userDetail.totalEarnings?.toFixed(0)}</p>
                    <p className="text-[10px] text-slate-500">Earned</p>
                  </div>
                </div>

                {(userDetail.bankAccountName || userDetail.bankName || userDetail.bankAccountNumber || userDetail.bankIfsc) && (
                  <div className="bg-amber-50 dark:bg-amber-900/10 rounded-xl p-4 border border-amber-200/50 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-sm flex items-center gap-2"><Wallet className="w-4 h-4 text-amber-500" /> Account Details</span>
                      {userDetail.bankVerified ? (
                        <span className="text-[10px] font-semibold bg-green-100 text-green-600 px-2 py-0.5 rounded-full flex items-center gap-1"><ShieldCheck className="w-3 h-3" />Verified</span>
                      ) : (
                        <span className="text-[10px] font-semibold bg-amber-100 text-amber-600 px-2 py-0.5 rounded-full flex items-center gap-1"><Clock className="w-3 h-3" />Pending</span>
                      )}
                    </div>
                    {userDetail.bankAccountName && <p className="text-xs text-slate-500">Name: <span className="font-medium text-slate-700 dark:text-slate-300">{userDetail.bankAccountName}</span></p>}
                    {userDetail.bankName && <p className="text-xs text-slate-500">Bank: <span className="font-medium text-slate-700 dark:text-slate-300">{userDetail.bankName}</span></p>}
                    {userDetail.bankAccountNumber && (
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-slate-500">A/C: <span className="font-medium text-slate-700 dark:text-slate-300">{userDetail.bankAccountNumber}</span></span>
                        <button onClick={() => { navigator.clipboard.writeText(userDetail.bankAccountNumber); toast({ title: "Copied!" }); }}><Copy className="w-3 h-3 text-slate-400" /></button>
                      </div>
                    )}
                    {userDetail.bankIfsc && (
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-slate-500">IFSC: <span className="font-medium text-slate-700 dark:text-slate-300">{userDetail.bankIfsc}</span></span>
                        <button onClick={() => { navigator.clipboard.writeText(userDetail.bankIfsc); toast({ title: "Copied!" }); }}><Copy className="w-3 h-3 text-slate-400" /></button>
                      </div>
                    )}
                    {userDetail.bankPan && (
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-slate-500">PAN: <span className="font-medium text-slate-700 dark:text-slate-300">{userDetail.bankPan}</span></span>
                        <div className="flex items-center gap-2">
                          {userDetail.panVerified ? <span className="text-[10px] bg-green-100 text-green-600 px-1.5 py-0.5 rounded">PAN Verified</span> :
                           userDetail.panRejected ? <span className="text-[10px] bg-red-100 text-red-500 px-1.5 py-0.5 rounded">Rejected</span> :
                           <span className="text-[10px] bg-amber-100 text-amber-600 px-1.5 py-0.5 rounded">PAN Pending</span>}
                          <button onClick={() => { navigator.clipboard.writeText(userDetail.bankPan); toast({ title: "Copied!" }); }}><Copy className="w-3 h-3 text-slate-400" /></button>
                        </div>
                      </div>
                    )}
                    {userDetail.bankDob && <p className="text-xs text-slate-500">DOB: <span className="font-medium text-slate-700 dark:text-slate-300">{userDetail.bankDob}</span></p>}
                  </div>
                )}

                <button
                  onClick={handleToggleSuspend}
                  className={`w-full flex items-center justify-center gap-2 py-3 rounded-xl font-semibold text-sm border ${
                    userDetail.suspended ? "bg-green-500/10 border-green-500/30 text-green-600 hover:bg-green-500/20" : "bg-red-500/10 border-red-500/30 text-red-500 hover:bg-red-500/20"
                  }`}
                  data-testid="btn-toggle-suspend"
                >
                  {userDetail.suspended ? <><CheckCircle className="w-4 h-4" /> Reactivate Account</> : <><Ban className="w-4 h-4" /> Suspend Account</>}
                </button>

                {userDetail.transactions.length > 0 && (
                  <div>
                    <h4 className="font-semibold text-sm mb-2">Recent Transactions</h4>
                    {userDetail.transactions.map((tx: any, i: number) => (
                      <div key={i} className="flex justify-between items-center py-2 border-b border-slate-100 dark:border-slate-700 last:border-0">
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium truncate">{tx.description || tx.type}</p>
                          <p className="text-[10px] text-slate-400">{tx.createdAt ? new Date(tx.createdAt).toLocaleDateString() : ""}</p>
                        </div>
                        <span className={`text-sm font-semibold ${(tx.amountRupees || 0) >= 0 ? "text-green-600" : "text-red-500"}`}>
                          {(tx.amountRupees || 0) >= 0 ? "+" : ""}₹{(tx.amountRupees || 0).toLocaleString("en-IN")}
                        </span>
                      </div>
                    ))}
                  </div>
                )}

                {userDetail.orders.length > 0 && (
                  <div>
                    <h4 className="font-semibold text-sm mb-2">Recent Orders</h4>
                    {userDetail.orders.map((order: any, i: number) => (
                      <div key={i} className="flex justify-between items-center py-2 border-b border-slate-100 dark:border-slate-700 last:border-0">
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium truncate">{order.service_name || "Order"}</p>
                          <p className="text-[10px] text-slate-400">{order.status || "pending"}</p>
                        </div>
                        <span className="text-sm font-semibold">₹{(order.price || 0).toLocaleString("en-IN")}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {suspendModal && (
        <div className="fixed inset-0 bg-black/50 flex items-end sm:items-center justify-center z-[60] p-4" onClick={() => setSuspendModal(false)}>
          <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 max-w-sm w-full" onClick={(e) => e.stopPropagation()}>
            <div className="flex flex-col items-center gap-3 mb-4">
              <div className="w-14 h-14 bg-amber-100 rounded-full flex items-center justify-center"><Ban className="w-7 h-7 text-amber-500" /></div>
              <h3 className="font-bold text-lg">Suspend {userDetail?.userName}?</h3>
              <p className="text-sm text-slate-500 text-center">They won't be able to use the app until reactivated.</p>
            </div>
            <div className="mb-4">
              <label className="text-xs text-slate-500 mb-1 block">Reason (shown to user on login)</label>
              <textarea value={suspendReason} onChange={(e) => setSuspendReason(e.target.value)} placeholder="e.g. Suspicious activity, Policy violation..." className="w-full border rounded-lg p-3 text-sm resize-none bg-transparent min-h-[60px]" />
            </div>
            <div className="flex gap-3">
              <Button variant="outline" className="flex-1" onClick={() => setSuspendModal(false)}>Cancel</Button>
              <Button className="flex-1 bg-amber-500 hover:bg-amber-600" onClick={performSuspend}>Suspend</Button>
            </div>
          </div>
        </div>
      )}

      {walletModal.visible && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" onClick={() => setWalletModal({ visible: false, userId: "", userName: "" })}>
          <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 max-w-sm w-full" onClick={(e) => e.stopPropagation()}>
            <div className="flex flex-col items-center gap-3 mb-4">
              <div className="w-14 h-14 bg-teal-100 rounded-full flex items-center justify-center"><Wallet className="w-7 h-7 text-teal-600" /></div>
              <h3 className="font-bold text-lg">Add Money</h3>
              <p className="text-sm text-slate-500">Add money to {walletModal.userName}'s wallet</p>
            </div>
            <div className="space-y-3 mb-4">
              <div>
                <label className="text-xs text-slate-500 mb-1 block">Amount (₹) *</label>
                <Input placeholder="e.g. 500" value={walletAmount} onChange={(e) => setWalletAmount(e.target.value.replace(/[^0-9]/g, ""))} className="rounded-xl" />
              </div>
              <div>
                <label className="text-xs text-slate-500 mb-1 block">Note (optional)</label>
                <Input placeholder="e.g. Bonus reward" value={walletNote} onChange={(e) => setWalletNote(e.target.value)} className="rounded-xl" />
              </div>
            </div>
            <div className="flex gap-3">
              <Button variant="outline" className="flex-1" onClick={() => setWalletModal({ visible: false, userId: "", userName: "" })}>Cancel</Button>
              <Button className="flex-1 bg-teal-600 hover:bg-teal-700" onClick={handleAddMoney} disabled={walletAdding}>
                {walletAdding ? <Loader2 className="w-4 h-4 animate-spin" /> : "Add Money"}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function OrdersTab() {
  const { toast } = useToast();
  const [, navigate] = useLocation();
  const [orders, setOrders] = useState<OrderData[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState("all");
  const [categoryFilter, setCategoryFilter] = useState<"all" | "meta_ads" | "premium">("all");
  const [metaSubFilter, setMetaSubFilter] = useState<"all" | "business_owner" | "direct_seller">("all");
  const [search, setSearch] = useState("");
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [visibleCount, setVisibleCount] = useState(15);
  const [cancelModal, setCancelModal] = useState<{ visible: boolean; orderId: string; newStatus: string; doRefund: boolean; reason: string }>({ visible: false, orderId: "", newStatus: "", doRefund: false, reason: "" });

  useEffect(() => { OrdersService.getAll().then(setOrders).catch(console.error).finally(() => setLoading(false)); }, []);

  function isMetaAds(order: any) { return order.service_name?.toLowerCase().includes("meta ads"); }
  function isPremium(order: any) { return order.service_name?.toLowerCase().includes("premium"); }

  const filtered = useMemo(() => {
    let result = orders;
    if (categoryFilter === "meta_ads") {
      result = result.filter((o) => isMetaAds(o));
      if (metaSubFilter === "business_owner") result = result.filter((o) => o.service_name?.includes("Business Owner"));
      else if (metaSubFilter === "direct_seller") result = result.filter((o) => o.service_name === "Meta Ads Setup");
    } else if (categoryFilter === "premium") {
      result = result.filter((o) => isPremium(o));
    }
    if (statusFilter !== "all") result = result.filter((o) => o.status === statusFilter);
    const q = search.trim().toLowerCase();
    if (q) result = result.filter((o) => o.id?.toLowerCase().includes(q) || o.user_name?.toLowerCase().includes(q) || o.user_email?.toLowerCase().includes(q) || o.service_name?.toLowerCase().includes(q) || o.plan?.toLowerCase().includes(q));
    return result;
  }, [orders, categoryFilter, metaSubFilter, statusFilter, search]);

  const visibleOrders = filtered.slice(0, visibleCount);
  const hasMore = filtered.length > visibleCount;

  async function handleStatusChange(orderId: string, newStatus: string) {
    const orderBefore = orders.find((o) => o.id === orderId);
    const isCancelOrReject = (isMetaAds(orderBefore) && newStatus === "rejected") || (isPremium(orderBefore) && newStatus === "cancelled");
    if (isCancelOrReject) {
      const needsRefund = orderBefore && !orderBefore.refunded;
      setCancelModal({ visible: true, orderId, newStatus, doRefund: !!needsRefund, reason: "" });
      return;
    }
    await executeStatusChange(orderId, newStatus, false, "");
  }

  async function executeStatusChange(orderId: string, newStatus: string, doRefund: boolean, reason: string) {
    const orderBefore = orders.find((o) => o.id === orderId);
    setOrders((prev) => prev.map((o) => o.id === orderId ? { ...o, status: newStatus, ...(reason.trim() ? { cancellationReason: reason.trim() } : {}), ...(doRefund ? { refunded: true } : {}) } : o));
    try {
      const order = await OrdersService.updateStatus(orderId, newStatus);
      if (order) {
        if (reason.trim()) await OrdersService.updateFields(orderId, { cancellationReason: reason.trim() });
        const shortId = order.id;
        const prevStatus = orderBefore?.status;

        if (newStatus === "completed" && prevStatus !== "completed" && order.user_id) {
          Earnings.distributeCommissions(order.user_id, order.id, parseFloat(order.price) || 0).catch(() => {});
          const u = await Users.getById(order.user_id);
          if (u) await Users.update(order.user_id, { spinsEarned: (u.spinsEarned || 0) + 1 });
          await Notifications.create({ user_id: order.user_id, title: "Order Completed — Spin & Win Unlocked!", message: `Your order #${shortId} (${order.service_name} - ${order.plan}) is completed! You've earned a free spin.`, type: "order_update", order_id: order.id });
        } else {
          await Notifications.create({ user_id: order.user_id, title: "Order Status Updated", message: `Your order #${shortId} (${order.service_name} - ${order.plan}) has been updated to ${newStatus}.${reason.trim() ? `\nReason: ${reason.trim()}` : ""}`, type: "order_update", order_id: order.id });
        }

        if (doRefund && order.user_id) {
          const refundAmount = parseInt(order.price, 10) || 0;
          if (refundAmount > 0) {
            await OrdersService.updateFields(orderId, { refunded: true });
            await WalletService.addRupees(order.user_id, refundAmount);
            await WalletService.addTransaction({ userId: order.user_id, type: "admin_credit", coins: 0, amountRupees: refundAmount, description: `Refund for ${order.service_name} - ${order.plan} (Order #${shortId})`, orderId: order.id, createdAt: new Date().toISOString() });
          }
        }
      }
      toast({ title: "Updated", description: `Order status changed to ${newStatus}` });
    } catch {
      if (orderBefore) setOrders((prev) => prev.map((o) => o.id === orderId ? orderBefore : o));
      toast({ title: "Error", description: "Failed to update", variant: "destructive" });
    }
  }

  async function handleDelete(orderId: string) {
    if (!confirm("Delete this order?")) return;
    const order = orders.find((o) => o.id === orderId);
    try {
      await OrdersService.delete(orderId);
      if (order) {
        const [allBookings, allSubRequests] = await Promise.all([Bookings.getAll().catch(() => []), SubRequests.getAll().catch(() => [])]);
        const linkedBooking = allBookings.find((b: any) => b.email === order.user_email && b.serviceId === order.service_name);
        const linkedSub = allSubRequests.find((s: any) => s.userEmail === order.user_email && s.appName === order.service_name);
        if (linkedBooking) Bookings.remove(linkedBooking.id).catch(() => {});
        if (linkedSub) SubRequests.remove(linkedSub.id).catch(() => {});
      }
      setOrders((prev) => prev.filter((o) => o.id !== orderId));
      toast({ title: "Deleted" });
    } catch { toast({ title: "Error", variant: "destructive" }); }
  }

  async function handleChatWithUser(order: any) {
    try {
      const userChats = await Chats.getByUser(order.user_id);
      const orderChat = userChats.find((c: any) => c.issueType?.includes(`Order #${order.id}`) && c.status === "open");
      if (orderChat) { navigate(`/admin/chat?chatId=${orderChat.chatId}`); return; }
      const data = await Chats.create(order.user_id, order.user_name || "User", order.service_name, `Order #${order.id} - ${order.plan}`);
      navigate(`/admin/chat?chatId=${data.chat.chatId}`);
    } catch { toast({ title: "Error", description: "Failed to start chat", variant: "destructive" }); }
  }

  if (loading) return <div className="flex justify-center py-12"><Loader2 className="w-6 h-6 animate-spin text-teal-600" /></div>;

  const statusColors: Record<string, string> = {
    pending: "text-amber-600 bg-amber-50", accepted: "text-blue-600 bg-blue-50", in_progress: "text-blue-600 bg-blue-50",
    completed: "text-green-600 bg-green-50", rejected: "text-red-600 bg-red-50", cancelled: "text-red-600 bg-red-50",
  };

  return (
    <div className="space-y-4">
      <h2 className="text-lg font-bold">Orders ({orders.length})</h2>

      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
        <Input placeholder="Search by Order ID, name, or email..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9 rounded-xl" data-testid="input-search-orders" />
        {search && <button onClick={() => setSearch("")} className="absolute right-3 top-1/2 -translate-y-1/2"><X className="w-4 h-4 text-slate-400" /></button>}
      </div>

      <div className="flex gap-2 overflow-x-auto pb-1">
        {(["all", "meta_ads", "premium"] as const).map((c) => (
          <button key={c} onClick={() => { setCategoryFilter(c); if (c !== "meta_ads") setMetaSubFilter("all"); }}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap ${categoryFilter === c ? "bg-teal-600 text-white" : "bg-slate-100 dark:bg-slate-700"}`}>
            {c === "all" ? "All" : c === "meta_ads" ? "Meta Ads" : "Premium"}
          </button>
        ))}
      </div>

      {categoryFilter === "meta_ads" && (
        <div className="flex gap-2 overflow-x-auto pb-1">
          {(["all", "business_owner", "direct_seller"] as const).map((s) => (
            <button key={s} onClick={() => setMetaSubFilter(s)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap ${metaSubFilter === s ? "bg-amber-500 text-white" : "bg-slate-100 dark:bg-slate-700"}`}>
              {s === "all" ? "All" : s === "business_owner" ? "Business Owner" : "Direct Seller"}
            </button>
          ))}
        </div>
      )}

      <div className="flex gap-2 overflow-x-auto pb-2">
        {["all", "pending", "accepted", "in_progress", "completed", "rejected", "cancelled"].map((f) => (
          <button key={f} onClick={() => setStatusFilter(f)}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap ${statusFilter === f ? "bg-teal-600 text-white" : "bg-slate-100 dark:bg-slate-700"}`}>
            {f === "all" ? `All (${filtered.length})` : `${f.replace("_", " ")} (${filtered.filter((o) => o.status === f).length})`}
          </button>
        ))}
      </div>

      <div className="space-y-2">
        {visibleOrders.map((order) => {
          const isMeta = isMetaAds(order);
          const isBO = order.service_name?.includes("Business Owner");
          const categoryBadge = isMeta
            ? { label: isBO ? "Business Owner" : "Direct Seller", color: isBO ? "#F59E0B" : "#0D9488" }
            : { label: "Premium", color: "#F97316" };
          const statusButtons = isMeta ? [
            { key: "pending", label: "Pending", color: "#F59E0B" },
            { key: "accepted", label: "Accepted", color: "#3B82F6" },
            { key: "completed", label: "Completed", color: "#10B981" },
            { key: "rejected", label: "Rejected", color: "#EF4444" },
          ] : [
            { key: "pending", label: "Pending", color: "#F59E0B" },
            { key: "in_progress", label: "In Progress", color: "#3B82F6" },
            { key: "completed", label: "Completed", color: "#10B981" },
            { key: "cancelled", label: "Cancelled", color: "#EF4444" },
          ];

          return (
            <div key={order.id} className="bg-white dark:bg-slate-800 rounded-xl border p-4">
              <div className="flex items-center gap-2 mb-2 flex-wrap">
                <span className="text-[10px] font-bold px-2 py-0.5 rounded" style={{ backgroundColor: categoryBadge.color + "15", color: categoryBadge.color }}>{categoryBadge.label}</span>
                {order.refunded && <span className="text-[10px] font-semibold bg-green-50 text-green-600 px-1.5 py-0.5 rounded flex items-center gap-1"><CheckCircle className="w-2.5 h-2.5" />Refunded</span>}
              </div>

              <div className="flex items-start justify-between">
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-sm">{order.service_name}</p>
                  <p className="text-xs text-slate-400">{order.plan}</p>
                  <p className="text-xs text-slate-400 mt-1">{order.user_name} • {order.user_email}</p>
                  {order.customer_phone && <p className="text-xs text-slate-400">{order.customer_phone}</p>}
                </div>
                <div className="flex flex-col items-end gap-1">
                  <button onClick={() => handleDelete(order.id)} className="text-red-400 hover:text-red-500"><X className="w-4 h-4" /></button>
                  <span className="text-sm font-bold text-teal-600">₹{order.price}</span>
                  <span className={`text-xs font-semibold px-2 py-0.5 rounded-lg capitalize ${statusColors[order.status] || ""}`}>{order.status?.replace("_", " ")}</span>
                </div>
              </div>

              {order.details && (
                <div className="mt-3 pt-3 border-t space-y-1">
                  <p className="text-[10px] font-semibold text-slate-400 uppercase">Details</p>
                  {order.details.split(" | ").map((part, pi) => {
                    const idx = part.indexOf(": ");
                    if (idx > -1) {
                      const lbl = part.slice(0, idx).trim();
                      const val = part.slice(idx + 2).trim();
                      return (
                        <div key={pi} className="flex items-center justify-between">
                          <div><p className="text-[10px] text-teal-600">{lbl}</p><p className="text-sm font-semibold">{val}</p></div>
                          <button onClick={() => { navigator.clipboard.writeText(val); toast({ title: "Copied!" }); }} className="p-1.5 bg-teal-50 dark:bg-teal-900/20 rounded"><Copy className="w-3 h-3 text-teal-600" /></button>
                        </div>
                      );
                    }
                    return <p key={pi} className="text-xs">{part}</p>;
                  })}
                </div>
              )}

              {isBO && order.video_url && !order.video_url.startsWith("[upload-pending]") && (
                <div className="mt-3 pt-3 border-t">
                  <a href={order.video_url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 p-3 rounded-xl bg-amber-50 dark:bg-amber-900/10 border border-amber-200/50 hover:bg-amber-100 transition-colors">
                    <div className="w-10 h-10 rounded-xl bg-amber-200/50 flex items-center justify-center"><Video className="w-5 h-5 text-amber-600" /></div>
                    <div className="flex-1"><p className="text-sm font-semibold">Download Video</p><p className="text-xs text-slate-500">Tap to view/download uploaded video</p></div>
                    <Download className="w-5 h-5 text-amber-600" />
                  </a>
                </div>
              )}

              <div className="flex items-center justify-between mt-3">
                <span className="text-[10px] text-slate-400">{formatDateTime(order.created_at)}</span>
                <button onClick={() => { navigator.clipboard.writeText(order.id); toast({ title: "Copied!" }); }} className="text-xs font-semibold text-teal-600 bg-teal-50 dark:bg-teal-900/20 px-2 py-0.5 rounded flex items-center gap-1">
                  #{order.id}<Copy className="w-3 h-3" />
                </button>
              </div>

              <div className="mt-3 pt-3 border-t">
                <p className="text-[10px] font-semibold text-slate-400 uppercase mb-2">Change Status</p>
                <div className="flex flex-wrap gap-1.5">
                  {statusButtons.map((s) => (
                    <button key={s.key}
                      onClick={() => { if (order.status !== s.key && confirm(`Change status to "${s.label}"?`)) handleStatusChange(order.id, s.key); }}
                      className={`px-2.5 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1 ${order.status === s.key ? "border font-semibold" : "bg-slate-50 dark:bg-slate-700/50"}`}
                      style={order.status === s.key ? { backgroundColor: s.color + "15", borderColor: s.color, color: s.color } : {}}
                    >
                      {order.status === s.key && <CheckCircle className="w-3 h-3" />}{s.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="mt-3 pt-3 border-t">
                <button onClick={() => handleChatWithUser(order)} className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl bg-teal-50 dark:bg-teal-900/20 text-teal-600 font-semibold text-sm hover:bg-teal-100 transition-colors">
                  <MessageCircle className="w-4 h-4" /> Chat with {order.user_name || "User"}
                </button>
              </div>
            </div>
          );
        })}
        {hasMore && (
          <button onClick={() => setVisibleCount((c) => c + 15)} className="w-full text-center py-3 rounded-xl bg-teal-50 dark:bg-teal-900/20 text-teal-600 font-semibold text-sm hover:bg-teal-100">
            Show More ({filtered.length - visibleCount} remaining)
          </button>
        )}
        {filtered.length === 0 && <p className="text-center py-8 text-slate-400">No orders found</p>}
      </div>

      {cancelModal.visible && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" onClick={() => setCancelModal((p) => ({ ...p, visible: false }))}>
          <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 max-w-sm w-full" onClick={(e) => e.stopPropagation()}>
            <div className="flex flex-col items-center gap-3 mb-4">
              <div className="w-14 h-14 bg-red-100 rounded-full flex items-center justify-center"><AlertCircle className="w-7 h-7 text-red-500" /></div>
              <h3 className="font-bold text-lg">{cancelModal.newStatus === "rejected" ? "Reject Order" : "Cancel Order"}</h3>
              <p className="text-sm text-slate-500 text-center">{cancelModal.doRefund ? "The order amount will be refunded to the user's wallet automatically." : "This order has already been refunded."}</p>
            </div>
            <textarea value={cancelModal.reason} onChange={(e) => setCancelModal((p) => ({ ...p, reason: e.target.value }))} placeholder="Reason (optional)..." className="w-full border rounded-xl p-3 text-sm resize-none bg-transparent min-h-[80px] mb-4" autoFocus />
            <div className="flex gap-3">
              <Button variant="outline" className="flex-1" onClick={() => setCancelModal((p) => ({ ...p, visible: false }))}>Go Back</Button>
              <Button className="flex-1 bg-red-500 hover:bg-red-600" onClick={async () => {
                const { orderId, newStatus, doRefund, reason } = cancelModal;
                setCancelModal((p) => ({ ...p, visible: false }));
                await executeStatusChange(orderId, newStatus, doRefund, reason);
              }}>
                {cancelModal.newStatus === "rejected" ? "Reject" : "Cancel"}{cancelModal.doRefund ? " & Refund" : ""}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function OttTab() {
  const { toast } = useToast();
  const [apps, setApps] = useState<OttApp[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingOtt, setEditingOtt] = useState<OttApp | null>(null);
  const [form, setForm] = useState({ name: "", description: "", price: "", icon: "play-circle-outline", color: "#8B5CF6", durationMonths: "1", durationYear: "", stockCount: "0" });

  useEffect(() => { OttApps.getAll().then(setApps).catch(console.error).finally(() => setLoading(false)); }, []);

  function openModal(app?: OttApp) {
    if (app) {
      setEditingOtt(app);
      setForm({ name: app.name, description: app.description, price: app.price, icon: app.icon, color: app.color, durationMonths: app.durationMonths || "1", durationYear: app.durationYear || "", stockCount: String(app.stockCount ?? 0) });
    } else {
      setEditingOtt(null);
      setForm({ name: "", description: "", price: "", icon: "play-circle-outline", color: "#8B5CF6", durationMonths: "1", durationYear: "", stockCount: "0" });
    }
    setModalVisible(true);
  }

  async function handleSave() {
    if (!form.name.trim() || !form.price.trim()) { toast({ title: "Missing Fields", description: "Name and price are required.", variant: "destructive" }); return; }
    const stockNum = parseInt(form.stockCount, 10) || 0;
    const saveData = { name: form.name, description: form.description, price: form.price, icon: form.icon, color: form.color, durationMonths: form.durationMonths, durationYear: form.durationYear, stockCount: stockNum, outOfStock: stockNum <= 0 };
    try {
      if (editingOtt) {
        await OttApps.update(editingOtt.id, saveData);
      } else {
        await OttApps.save(saveData as any);
      }
      const refreshed = await OttApps.getAll();
      setApps(refreshed);
      setModalVisible(false);
      toast({ title: "Saved" });
    } catch { toast({ title: "Error", variant: "destructive" }); }
  }

  async function handleDelete(id: string) {
    if (!confirm("Delete this OTT app?")) return;
    try { await OttApps.remove(id); setApps((prev) => prev.filter((a) => a.id !== id)); toast({ title: "Deleted" }); } catch {}
  }

  if (loading) return <div className="flex justify-center py-12"><Loader2 className="w-6 h-6 animate-spin text-teal-600" /></div>;

  const stockNum = parseInt(form.stockCount, 10) || 0;
  const stockColor = stockNum <= 0 ? "text-red-500 bg-red-50" : stockNum <= 5 ? "text-amber-500 bg-amber-50" : "text-green-500 bg-green-50";
  const stockLabel = stockNum <= 0 ? "Out of Stock" : stockNum <= 5 ? "Low Stock" : "In Stock";

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-bold">OTT Apps ({apps.length})</h2>
        <Button onClick={() => openModal()} className="bg-teal-600 hover:bg-teal-700 rounded-xl gap-2"><Plus className="w-4 h-4" /> Add App</Button>
      </div>

      <div className="space-y-3">
        {apps.length === 0 ? <p className="text-center py-8 text-slate-400">No OTT apps added yet</p> : apps.map((app) => (
          <div key={app.id} className="bg-white dark:bg-slate-800 rounded-xl border overflow-hidden">
            <div className="flex items-center gap-4 p-4">
              <div className="w-12 h-12 rounded-xl flex items-center justify-center shrink-0" style={{ backgroundColor: app.color + "18" }}>
                <Tv className="w-6 h-6" style={{ color: app.color }} />
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-semibold">{app.name}</p>
                <p className="text-xs text-slate-400 truncate">{app.description}</p>
              </div>
              <div className="text-right shrink-0">
                <p className="font-bold text-teal-600">₹{app.price}</p>
                <p className="text-[10px] text-slate-400">
                  {app.durationMonths && parseInt(app.durationMonths) > 0 ? `${app.durationMonths} mo` : ""}
                  {app.durationYear && parseInt(app.durationYear) > 0 ? ` / ${app.durationYear} yr` : ""}
                </p>
                <p className={`text-[10px] font-semibold ${(app.stockCount ?? 0) > 0 ? "text-green-500" : "text-red-500"}`}>
                  Stock: {app.stockCount ?? 0}
                </p>
              </div>
            </div>
            <div className="flex border-t">
              <button onClick={() => openModal(app)} className="flex-1 flex items-center justify-center gap-2 py-2.5 text-sm font-semibold text-teal-600 hover:bg-teal-50 transition-colors">
                <Eye className="w-4 h-4" /> Edit
              </button>
              <button onClick={() => handleDelete(app.id)} className="flex-1 flex items-center justify-center gap-2 py-2.5 text-sm font-semibold text-red-500 hover:bg-red-50 transition-colors border-l">
                <Trash2 className="w-4 h-4" /> Delete
              </button>
            </div>
          </div>
        ))}
      </div>

      {modalVisible && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" onClick={() => setModalVisible(false)}>
          <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 max-w-lg w-full max-h-[85vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-lg">{editingOtt ? "Edit App" : "Add New App"}</h3>
              <button onClick={() => setModalVisible(false)}><X className="w-5 h-5 text-slate-400" /></button>
            </div>

            <div className="space-y-4">
              <div><label className="text-xs text-slate-500 mb-1 block">App Name *</label><Input value={form.name} onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))} placeholder="e.g. Netflix" className="rounded-xl" /></div>
              <div><label className="text-xs text-slate-500 mb-1 block">Description</label><textarea value={form.description} onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))} placeholder="Brief description. Use **bold**, _italic_, or • bullets" className="w-full border rounded-xl p-3 text-sm resize-none bg-transparent min-h-[80px]" /></div>
              <div><label className="text-xs text-slate-500 mb-1 block">Price (₹) *</label><Input value={form.price} onChange={(e) => setForm((p) => ({ ...p, price: e.target.value }))} placeholder="e.g. 199" className="rounded-xl" /></div>

              <div className="grid grid-cols-2 gap-3">
                <div><label className="text-xs text-slate-500 mb-1 block">Duration (Months)</label><Input value={form.durationMonths} onChange={(e) => setForm((p) => ({ ...p, durationMonths: e.target.value }))} placeholder="e.g. 1" className="rounded-xl" /></div>
                <div><label className="text-xs text-slate-500 mb-1 block">Duration (Year)</label><Input value={form.durationYear} onChange={(e) => setForm((p) => ({ ...p, durationYear: e.target.value }))} placeholder="e.g. 1" className="rounded-xl" /></div>
              </div>

              <div>
                <label className="text-xs text-slate-500 mb-1 block">Stock Count *</label>
                <p className="text-[10px] text-slate-400 mb-1">Set to 0 for out of stock. Decreases automatically on purchase.</p>
                <div className="flex items-center gap-3">
                  <Input value={form.stockCount} onChange={(e) => setForm((p) => ({ ...p, stockCount: e.target.value.replace(/[^0-9]/g, "") }))} placeholder="e.g. 10" className="rounded-xl flex-1" />
                  <span className={`text-xs font-semibold px-3 py-2 rounded-lg ${stockColor}`}>{stockLabel}</span>
                </div>
              </div>

              <div>
                <label className="text-xs text-slate-500 mb-1 block">Color</label>
                <div className="flex flex-wrap gap-2">
                  {COLOR_OPTIONS.map((c) => (
                    <button key={c} onClick={() => setForm((p) => ({ ...p, color: c }))} className={`w-8 h-8 rounded-lg flex items-center justify-center ${form.color === c ? "ring-2 ring-offset-2 ring-teal-500" : ""}`} style={{ backgroundColor: c }}>
                      {form.color === c && <CheckCircle className="w-4 h-4 text-white" />}
                    </button>
                  ))}
                </div>
              </div>

              <div className="bg-slate-50 dark:bg-slate-700/50 rounded-xl p-4">
                <p className="text-xs text-slate-500 mb-2">Preview</p>
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-xl flex items-center justify-center" style={{ backgroundColor: form.color + "18" }}>
                    <Tv className="w-6 h-6" style={{ color: form.color }} />
                  </div>
                  <div className="flex-1"><p className="font-semibold">{form.name || "App Name"}</p><p className="text-xs text-slate-400 truncate">{form.description || "Description"}</p></div>
                  <span className="font-bold text-teal-600">₹{form.price || "0"}</span>
                </div>
              </div>
            </div>

            <div className="flex gap-3 mt-6">
              <Button variant="outline" className="flex-1" onClick={() => setModalVisible(false)}>Cancel</Button>
              <Button className="flex-1 bg-teal-600 hover:bg-teal-700" onClick={handleSave}>
                {editingOtt ? "Update" : "Add App"}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function PaymentsTab() {
  const { toast } = useToast();
  const [orders, setOrders] = useState<WalletOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState<string | null>(null);
  const [upiId, setUpiId] = useState("shekhar9267@ibl");
  const [upiName, setUpiName] = useState("Shekhar Cricket Club");
  const [upiQrImage, setUpiQrImage] = useState("");
  const [upiSaved, setUpiSaved] = useState(false);

  useEffect(() => {
    Promise.all([WalletOrders.getAll(), SettingsService.getUpiSettings().catch(() => ({ upiId: "shekhar9267@ibl", upiName: "Shekhar Cricket Club", qrCodeImage: "" }))])
      .then(([wo, upi]) => { setOrders(wo); setUpiId(upi.upiId); setUpiName(upi.upiName); setUpiQrImage(upi.qrCodeImage || ""); })
      .catch(console.error).finally(() => setLoading(false));
  }, []);

  async function handleSaveUpi() {
    if (!upiId.trim() || !upiName.trim()) { toast({ title: "Invalid", description: "Please enter both UPI ID and Name.", variant: "destructive" }); return; }
    try {
      await SettingsService.setUpiSettings(upiId, upiName, upiQrImage);
      setUpiSaved(true); setTimeout(() => setUpiSaved(false), 2000);
      toast({ title: "UPI Settings Saved" });
    } catch { toast({ title: "Error", variant: "destructive" }); }
  }

  async function handlePaymentAction(order: WalletOrder, action: "paid" | "rejected") {
    const actionLabel = action === "paid" ? "Approve" : "Reject";
    if (!confirm(`${actionLabel} ₹${order.amount} wallet recharge for ${order.userName || "User"}?`)) return;
    setProcessing(order.id);
    setOrders((prev) => prev.map((o) => o.id === order.id ? { ...o, status: action } : o));
    try {
      const currentOrders = await WalletOrders.getAll();
      const current = currentOrders.find((o) => o.id === order.id);
      if (!current || current.status !== "verification_pending") { toast({ title: "Already Processed" }); WalletOrders.getAll().then(setOrders).catch(() => {}); return; }
      await WalletOrders.updateStatus(order.id, action);
      if (action === "paid" && order.amount && order.userId) {
        await WalletService.addRupees(order.userId, order.amount);
        await WalletService.addTransaction({ userId: order.userId, type: "admin_credit", coins: 0, amountRupees: order.amount, description: `Wallet recharge via UPI (${order.orderId || order.id})`, createdAt: new Date().toISOString() });
        Earnings.checkAndAwardReferralReward(order.userId, order.amount).catch(() => {});
      }
      if (order.userId) {
        await Notifications.create({ user_id: order.userId, title: action === "paid" ? "Wallet Recharge Approved" : "Wallet Recharge Rejected", message: action === "paid" ? `Your wallet recharge of ₹${order.amount} has been approved and added to your wallet.` : `Your wallet recharge of ₹${order.amount} has been rejected.`, type: "wallet_update", order_id: "" });
      }
      toast({ title: action === "paid" ? "Approved & Credited" : "Rejected" });
    } catch {
      setOrders((prev) => prev.map((o) => o.id === order.id ? order : o));
      toast({ title: "Error", variant: "destructive" });
    } finally { setProcessing(null); }
  }

  async function handleDeleteBroken(id: string) {
    if (!confirm("Delete this broken record?")) return;
    try { setOrders((prev) => prev.filter((o) => o.id !== id)); await WalletOrders.delete(id); toast({ title: "Deleted" }); } catch { toast({ title: "Error", variant: "destructive" }); }
  }

  if (loading) return <div className="flex justify-center py-12"><Loader2 className="w-6 h-6 animate-spin text-teal-600" /></div>;

  const visibleOrders = orders.filter((wo) => wo.status !== "pending");
  const statusConfig: Record<string, { label: string; color: string }> = {
    pending: { label: "Pending", color: "text-slate-500 bg-slate-50" },
    verification_pending: { label: "Awaiting Verification", color: "text-amber-600 bg-amber-50" },
    paid: { label: "Approved", color: "text-green-600 bg-green-50" },
    rejected: { label: "Rejected", color: "text-red-600 bg-red-50" },
  };

  return (
    <div className="space-y-4">
      <div className="bg-white dark:bg-slate-800 rounded-2xl border p-5 space-y-4">
        <h3 className="font-bold">UPI Settings</h3>
        <div><label className="text-xs text-slate-500 mb-1 block">UPI ID</label><Input value={upiId} onChange={(e) => setUpiId(e.target.value)} placeholder="Enter UPI ID" className="rounded-xl" /></div>
        <div><label className="text-xs text-slate-500 mb-1 block">UPI Name</label><Input value={upiName} onChange={(e) => setUpiName(e.target.value)} placeholder="Enter UPI Name" className="rounded-xl" /></div>
        <div>
          <label className="text-xs text-slate-500 mb-1 block">Payment QR Code</label>
          <label className="block border-2 border-dashed rounded-xl p-6 text-center cursor-pointer hover:bg-slate-50 transition-colors">
            {upiQrImage ? (
              <img src={upiQrImage} alt="QR Code" className="w-44 h-44 mx-auto rounded-lg object-contain" />
            ) : (
              <div className="text-slate-400"><p className="text-sm">Click to upload QR code</p></div>
            )}
            <input type="file" accept="image/*" className="hidden" onChange={(e) => {
              const file = e.target.files?.[0];
              if (!file) return;
              const reader = new FileReader();
              reader.onload = (ev) => setUpiQrImage(ev.target?.result as string);
              reader.readAsDataURL(file);
            }} />
          </label>
          {upiQrImage && <button onClick={() => setUpiQrImage("")} className="text-xs text-red-500 mt-1">Remove QR</button>}
        </div>
        <Button onClick={handleSaveUpi} className={`${upiSaved ? "bg-green-500" : "bg-teal-600"} hover:bg-teal-700 rounded-xl gap-2`}>
          {upiSaved ? <><CheckCircle className="w-4 h-4" /> Saved</> : <><Save className="w-4 h-4" /> Save UPI</>}
        </Button>
      </div>

      <h3 className="font-bold">Wallet Payment Requests</h3>
      {visibleOrders.length === 0 ? <p className="text-center py-8 text-slate-400">No wallet payment requests yet</p> : visibleOrders.map((wo, i) => {
        const isBroken = !wo.amount || !wo.userId;
        if (isBroken) return (
          <div key={wo.id || `wo-${i}`} className="bg-white dark:bg-slate-800 rounded-xl border border-red-200 p-4">
            <div className="flex items-center gap-2 text-red-500 mb-2"><AlertTriangle className="w-4 h-4" /><span className="font-semibold text-sm">Invalid Entry</span></div>
            <p className="text-xs text-slate-500">This record has missing data and cannot be processed.</p>
            <button onClick={() => handleDeleteBroken(wo.id)} className="mt-3 flex items-center gap-2 text-red-500 text-sm font-semibold bg-red-50 px-3 py-2 rounded-lg w-full justify-center"><Trash2 className="w-4 h-4" /> Delete Invalid Entry</button>
          </div>
        );
        const st = statusConfig[wo.status] || statusConfig.pending;
        return (
          <div key={wo.id || `wo-${i}`} className="bg-white dark:bg-slate-800 rounded-xl border p-4">
            <div className="flex items-start justify-between">
              <div><p className="font-semibold text-sm">{wo.userName || "User"}</p><p className="text-xs text-slate-400">{wo.userEmail || "N/A"}</p><p className="text-xs text-slate-400">{wo.orderId || wo.id}</p></div>
              <div className="text-right"><p className="font-bold text-teal-600">₹{wo.amount}</p><span className={`text-xs font-semibold px-2 py-0.5 rounded-lg ${st.color}`}>{st.label}</span></div>
            </div>
            {wo.utr && (
              <div className="flex items-center justify-between mt-2 pt-2 border-t">
                <span className="text-xs text-slate-400">UTR: {wo.utr}</span>
                <button onClick={() => { navigator.clipboard.writeText(wo.utr); toast({ title: "UTR Copied!" }); }} className="p-1 bg-teal-50 rounded"><Copy className="w-3 h-3 text-teal-600" /></button>
              </div>
            )}
            <p className="text-[10px] text-slate-400 mt-1">{formatDate(wo.createdAt)}</p>
            {wo.status === "verification_pending" && (
              <div className="flex gap-2 mt-3 pt-3 border-t">
                <button onClick={() => handlePaymentAction(wo, "paid")} disabled={processing === wo.id} className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl bg-green-50 text-green-600 font-semibold text-sm hover:bg-green-100 disabled:opacity-50">
                  {processing === wo.id ? <Loader2 className="w-4 h-4 animate-spin" /> : <><CheckCircle className="w-4 h-4" /> Approve</>}
                </button>
                <button onClick={() => handlePaymentAction(wo, "rejected")} disabled={processing === wo.id} className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl bg-red-50 text-red-500 font-semibold text-sm hover:bg-red-100 disabled:opacity-50">
                  <XCircle className="w-4 h-4" /> Reject
                </button>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

function WithdrawalsTab() {
  const { toast } = useToast();
  const [withdrawals, setWithdrawals] = useState<WithdrawalRequest[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => { Withdrawals.getAll().then(setWithdrawals).catch(console.error).finally(() => setLoading(false)); }, []);

  async function handleApprove(id: string) {
    try { await Withdrawals.updateStatus(id, "approved"); setWithdrawals((prev) => prev.map((w) => w.id === id ? { ...w, status: "approved" } : w)); toast({ title: "Approved" }); } catch { toast({ title: "Error", variant: "destructive" }); }
  }
  async function handleReject(id: string) {
    try { await Withdrawals.updateStatus(id, "failed"); setWithdrawals((prev) => prev.map((w) => w.id === id ? { ...w, status: "failed" } : w)); toast({ title: "Rejected & Refunded" }); } catch { toast({ title: "Error", variant: "destructive" }); }
  }

  if (loading) return <div className="flex justify-center py-12"><Loader2 className="w-6 h-6 animate-spin text-teal-600" /></div>;

  return (
    <div className="space-y-2">
      <h2 className="text-lg font-bold mb-3">Withdrawals ({withdrawals.length})</h2>
      {withdrawals.length === 0 ? <p className="text-center py-8 text-slate-400">No withdrawal requests</p> : withdrawals.map((w) => {
        const stColor = w.status === "approved" ? "text-green-600 bg-green-50" : w.status === "failed" ? "text-red-600 bg-red-50" : "text-amber-600 bg-amber-50";
        return (
          <div key={w.id} className="bg-white dark:bg-slate-800 rounded-xl border p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-semibold text-sm">{w.userName} - ₹{w.amount}</p>
                <p className="text-xs text-slate-400">Tax: {w.taxPercent}% (-₹{w.taxAmount?.toFixed(2)}) • Net: ₹{w.finalAmount?.toFixed(2)}</p>
                <p className="text-xs text-slate-400">UPI: {w.upiId} • {formatDate(w.createdAt)}</p>
                <p className="text-xs text-slate-400">Bank: {w.bankName} • A/C: {w.bankAccountNumber}</p>
              </div>
              <span className={`text-xs font-semibold px-2 py-1 rounded-lg capitalize ${stColor}`}>{w.status}</span>
            </div>
            {w.status === "pending" && (
              <div className="flex gap-2 mt-3 pt-3 border-t">
                <Button size="sm" onClick={() => handleApprove(w.id)} className="bg-green-600 hover:bg-green-700 text-xs h-8 gap-1 flex-1"><CheckCircle className="w-3 h-3" /> Approve</Button>
                <Button size="sm" variant="destructive" onClick={() => handleReject(w.id)} className="text-xs h-8 gap-1 flex-1"><XCircle className="w-3 h-3" /> Reject</Button>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

function ChatsTab() {
  const { toast } = useToast();
  const [chats, setChats] = useState<ChatData[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedChat, setSelectedChat] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [reply, setReply] = useState("");
  const [sending, setSending] = useState(false);

  useEffect(() => { Chats.getAll().then(setChats).catch(console.error).finally(() => setLoading(false)); }, []);

  useEffect(() => {
    if (!selectedChat) return;
    const unsub = Chats.onMessagesSnapshot(selectedChat, setMessages);
    Chats.markRead(selectedChat, "admin");
    return unsub;
  }, [selectedChat]);

  async function handleSend() {
    if (!reply.trim() || !selectedChat) return;
    setSending(true);
    try { await Chats.sendMessage(selectedChat, "admin", reply.trim()); setReply(""); } catch {} finally { setSending(false); }
  }

  async function toggleStatus(chatId: string, currentStatus: string) {
    const newStatus = currentStatus === "open" ? "resolved" : "open";
    setChats((prev) => prev.map((c) => c.chatId === chatId ? { ...c, status: newStatus as any } : c));
    try { await Chats.updateStatus(chatId, newStatus); toast({ title: newStatus === "resolved" ? "Chat Resolved" : "Chat Reopened" }); } catch {
      setChats((prev) => prev.map((c) => c.chatId === chatId ? { ...c, status: currentStatus as any } : c));
    }
  }

  async function handleDelete(chatId: string) {
    if (!confirm("Delete this chat?")) return;
    try { await Chats.deleteChat(chatId); setChats((prev) => prev.filter((c) => c.chatId !== chatId)); toast({ title: "Deleted" }); } catch {}
  }

  if (loading) return <div className="flex justify-center py-12"><Loader2 className="w-6 h-6 animate-spin text-teal-600" /></div>;

  if (selectedChat) {
    const chat = chats.find((c) => c.chatId === selectedChat);
    return (
      <div className="space-y-4">
        <button onClick={() => setSelectedChat(null)} className="text-sm text-teal-600 font-semibold">← Back to Chats</button>
        {chat && <p className="text-sm text-slate-500">{chat.userName} • {chat.issueCategory} - {chat.issueType}</p>}
        <div className="bg-white dark:bg-slate-800 rounded-2xl border overflow-hidden" style={{ height: "500px" }}>
          <div className="h-[420px] overflow-y-auto p-4 space-y-2">
            {messages.map((msg) => {
              const isAdmin = msg.sender === "admin";
              return (
                <div key={msg.messageId} className={`flex ${isAdmin ? "justify-end" : "justify-start"}`}>
                  <div className={`max-w-[70%] rounded-2xl px-4 py-2.5 text-sm ${isAdmin ? "bg-teal-600 text-white" : "bg-slate-100 dark:bg-slate-700"}`}>
                    {msg.imageUri && <img src={msg.imageUri} alt="" className="max-w-full rounded-lg mb-2" />}
                    <p>{msg.message}</p>
                    <p className={`text-[10px] mt-1 ${isAdmin ? "text-teal-200" : "text-slate-400"}`}>{new Date(msg.timestamp).toLocaleTimeString()}</p>
                  </div>
                </div>
              );
            })}
          </div>
          <div className="flex items-center gap-2 px-4 py-3 border-t">
            <Input value={reply} onChange={(e) => setReply(e.target.value)} placeholder="Reply..." className="flex-1 rounded-xl" onKeyDown={(e) => e.key === "Enter" && handleSend()} />
            <Button size="icon" onClick={handleSend} disabled={!reply.trim() || sending} className="bg-teal-600 hover:bg-teal-700 rounded-xl"><MessageCircle className="w-4 h-4" /></Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      <h2 className="text-lg font-bold mb-3">Chats ({chats.length})</h2>
      {chats.length === 0 ? <p className="text-center py-8 text-slate-400">No chats yet</p> : chats.map((chat) => (
        <div key={chat.chatId} className="bg-white dark:bg-slate-800 rounded-xl border p-4">
          <div className="flex items-start justify-between mb-2">
            <div>
              <div className="flex items-center gap-2">
                <span className="font-semibold text-sm">{chat.userName}</span>
                {(chat.unreadAdmin || 0) > 0 && <span className="bg-teal-600 text-white text-xs font-bold w-5 h-5 rounded-full flex items-center justify-center">{chat.unreadAdmin}</span>}
              </div>
              <p className="text-xs text-slate-400">{chat.issueCategory} - {chat.issueType}</p>
            </div>
            <span className={`text-xs font-semibold px-2 py-0.5 rounded-full flex items-center gap-1 ${chat.status === "open" ? "bg-green-50 text-green-600" : "bg-slate-100 text-slate-500"}`}>
              <span className={`w-1.5 h-1.5 rounded-full ${chat.status === "open" ? "bg-green-500" : "bg-slate-400"}`} />{chat.status}
            </span>
          </div>
          <p className="text-[10px] text-slate-400 mb-1">{formatDate(chat.createdAt)}</p>
          <p className="text-xs text-slate-500 truncate mb-3">{chat.lastMessage}</p>
          <div className="flex gap-2">
            <button onClick={() => setSelectedChat(chat.chatId)} className="flex-1 flex items-center justify-center gap-2 py-2 rounded-lg bg-teal-50 dark:bg-teal-900/20 text-teal-600 font-semibold text-xs">
              <MessageCircle className="w-3.5 h-3.5" /> Reply
            </button>
            <button onClick={() => toggleStatus(chat.chatId, chat.status)} className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-lg font-semibold text-xs ${chat.status === "open" ? "bg-green-50 text-green-600" : "bg-amber-50 text-amber-600"}`}>
              {chat.status === "open" ? <><CheckCircle className="w-3.5 h-3.5" /> Resolve</> : <><RefreshCw className="w-3.5 h-3.5" /> Reopen</>}
            </button>
            <button onClick={() => handleDelete(chat.chatId)} className="px-3 py-2 rounded-lg bg-red-50 text-red-500"><Trash2 className="w-3.5 h-3.5" /></button>
          </div>
        </div>
      ))}
    </div>
  );
}

function BookingsTab() {
  const { toast } = useToast();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => { Bookings.getAll().then(setBookings).catch(console.error).finally(() => setLoading(false)); }, []);

  async function handleDelete(id: string) {
    if (!confirm("Delete this booking?")) return;
    try { await Bookings.remove(id); setBookings((prev) => prev.filter((b) => b.id !== id)); toast({ title: "Deleted" }); } catch {}
  }

  async function handleClearAll() {
    if (!confirm("Delete ALL bookings? This cannot be undone.")) return;
    try { await Bookings.clearAll(); setBookings([]); toast({ title: "All bookings cleared" }); } catch {}
  }

  if (loading) return <div className="flex justify-center py-12"><Loader2 className="w-6 h-6 animate-spin text-teal-600" /></div>;

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between mb-3">
        <h2 className="text-lg font-bold">Bookings ({bookings.length})</h2>
        {bookings.length > 0 && <Button variant="ghost" size="sm" onClick={handleClearAll} className="text-red-500 text-xs gap-1"><Trash2 className="w-3 h-3" /> Clear All</Button>}
      </div>
      {bookings.length === 0 ? <p className="text-center py-8 text-slate-400">No bookings yet</p> : bookings.map((b) => {
        const reqParts = b.requirement?.split(" | ").map((part) => {
          const idx = part.indexOf(": ");
          if (idx > -1) return { label: part.slice(0, idx).trim(), value: part.slice(idx + 2).trim() };
          return { label: "", value: part };
        }) || [];
        return (
          <div key={b.id} className="bg-white dark:bg-slate-800 rounded-xl border p-4">
            <div className="flex items-start justify-between mb-2">
              <div>
                <p className="font-semibold text-sm">{b.name}</p>
                <p className="text-xs text-slate-400">{b.email}</p>
              </div>
              <button onClick={() => handleDelete(b.id)} className="text-red-400 hover:text-red-500"><Trash2 className="w-4 h-4" /></button>
            </div>
            {reqParts.length > 0 && (
              <div className="space-y-1.5 pt-2 border-t">
                <p className="text-[10px] font-semibold text-slate-400 uppercase">Requirement Details</p>
                {reqParts.map((part, pi) => (
                  <div key={pi} className="flex items-center justify-between">
                    <div>
                      {part.label && <p className="text-[10px] text-teal-600">{part.label}</p>}
                      <p className="text-sm font-medium">{part.value}</p>
                    </div>
                    {part.value && (
                      <button onClick={() => { navigator.clipboard.writeText(part.value); toast({ title: "Copied!" }); }} className="p-1.5 bg-teal-50 dark:bg-teal-900/20 rounded"><Copy className="w-3 h-3 text-teal-600" /></button>
                    )}
                  </div>
                ))}
              </div>
            )}
            <p className="text-[10px] text-slate-400 mt-2">{formatDate(b.createdAt)}</p>
          </div>
        );
      })}
    </div>
  );
}

function MessagesTab() {
  const { toast } = useToast();
  const [subRequests, setSubRequests] = useState<SubRequest[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => { SubRequests.getAll().then(setSubRequests).catch(console.error).finally(() => setLoading(false)); }, []);

  async function handleDelete(id: string) {
    if (!confirm("Delete this request?")) return;
    try { await SubRequests.remove(id); setSubRequests((prev) => prev.filter((s) => s.id !== id)); toast({ title: "Deleted" }); } catch {}
  }

  async function handleClearAll() {
    if (!confirm("Delete ALL subscription requests? This cannot be undone.")) return;
    try { await SubRequests.clearAll(); setSubRequests([]); toast({ title: "All requests cleared" }); } catch {}
  }

  if (loading) return <div className="flex justify-center py-12"><Loader2 className="w-6 h-6 animate-spin text-teal-600" /></div>;

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between mb-3">
        <h2 className="text-lg font-bold">Premium Orders ({subRequests.length})</h2>
        {subRequests.length > 0 && <Button variant="ghost" size="sm" onClick={handleClearAll} className="text-red-500 text-xs gap-1"><Trash2 className="w-3 h-3" /> Clear All</Button>}
      </div>
      {subRequests.length === 0 ? <p className="text-center py-8 text-slate-400">No subscription requests yet</p> : subRequests.map((sr) => (
        <div key={sr.id} className="bg-white dark:bg-slate-800 rounded-xl border p-4">
          <div className="flex items-start justify-between">
            <div>
              <p className="font-semibold text-sm">{sr.appName}</p>
              <p className="text-xs text-slate-400 mt-1">{sr.userName} • {sr.userEmail}</p>
              <p className="text-[10px] text-slate-400 mt-1">{formatDate(sr.createdAt)}</p>
            </div>
            <button onClick={() => handleDelete(sr.id)} className="text-red-400 hover:text-red-500"><Trash2 className="w-4 h-4" /></button>
          </div>
        </div>
      ))}
    </div>
  );
}

function BusinessTab() {
  const { toast } = useToast();
  const [owners, setOwners] = useState<BusinessOwnerData[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => { BusinessOwners.getAll().then(setOwners).catch(console.error).finally(() => setLoading(false)); }, []);

  async function handleDelete(id: string, name: string) {
    if (!confirm(`Remove "${name}"? The user will be able to submit a new form after this.`)) return;
    try { setOwners((prev) => prev.filter((b) => b.id !== id)); await BusinessOwners.delete(id); toast({ title: "Deleted" }); } catch { toast({ title: "Error", variant: "destructive" }); }
  }

  if (loading) return <div className="flex justify-center py-12"><Loader2 className="w-6 h-6 animate-spin text-teal-600" /></div>;

  return (
    <div className="space-y-3">
      <h2 className="text-lg font-bold mb-3">Business Owners ({owners.length})</h2>
      {owners.length === 0 ? <p className="text-center py-8 text-slate-400">No business owner submissions yet</p> :
        owners.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()).map((bo) => (
          <div key={bo.id} className="bg-white dark:bg-slate-800 rounded-xl border p-4 space-y-3">
            <div className="flex items-start justify-between">
              <div><p className="font-semibold">{bo.businessName}</p><p className="text-xs text-slate-400">{bo.ownerName}</p></div>
              <span className="text-xs font-semibold bg-teal-50 text-teal-600 px-2 py-0.5 rounded">{bo.businessType || "N/A"}</span>
            </div>

            <div className="space-y-1.5 text-sm">
              <div className="flex items-center gap-2"><Phone className="w-3.5 h-3.5 text-slate-400" /><span>{bo.contactNumber}</span></div>
              <div className="flex items-center gap-2"><Mail className="w-3.5 h-3.5 text-slate-400" /><span>{bo.email}</span></div>
              {bo.location && <div className="flex items-center gap-2"><Globe className="w-3.5 h-3.5 text-slate-400" /><span>{bo.location}</span></div>}
              {bo.website && <div className="flex items-center gap-2"><Globe className="w-3.5 h-3.5 text-slate-400" /><span>{bo.website}</span></div>}
            </div>

            <div className="flex flex-wrap gap-1.5">
              {bo.industry && <span className="text-[10px] font-medium bg-purple-50 text-purple-600 px-2 py-0.5 rounded">{bo.industry}</span>}
              {bo.sellMode && <span className="text-[10px] font-medium bg-green-50 text-green-600 px-2 py-0.5 rounded">{bo.sellMode}</span>}
              {bo.adGoal && <span className="text-[10px] font-medium bg-amber-50 text-amber-600 px-2 py-0.5 rounded">{bo.adGoal}</span>}
              {bo.audienceType && <span className="text-[10px] font-medium bg-cyan-50 text-cyan-600 px-2 py-0.5 rounded">{bo.audienceType}</span>}
              {bo.targetGender && <span className="text-[10px] font-medium bg-pink-50 text-pink-600 px-2 py-0.5 rounded">{bo.targetGender}</span>}
            </div>

            {(bo.targetAgeRange || bo.targetLocation) && (
              <div className="pt-2 border-t text-xs text-slate-500">
                {bo.targetAgeRange && <span>Age: {bo.targetAgeRange}</span>}
                {bo.targetAgeRange && bo.targetLocation && <span> • </span>}
                {bo.targetLocation && <span>Location: {bo.targetLocation}</span>}
              </div>
            )}

            {bo.usp && <div className="pt-2 border-t"><p className="text-[10px] font-semibold text-slate-400 uppercase">USP</p><p className="text-xs">{bo.usp}</p></div>}
            {bo.problemSolved && <div><p className="text-[10px] font-semibold text-slate-400 uppercase">Problem Solved</p><p className="text-xs">{bo.problemSolved}</p></div>}

            <div className="flex flex-wrap gap-3 text-xs text-slate-500 pt-2 border-t">
              <span className="flex items-center gap-1">{bo.ranAdsBefore ? <CheckCircle className="w-3 h-3 text-green-500" /> : <XCircle className="w-3 h-3 text-red-500" />} Ran Ads</span>
              <span className="flex items-center gap-1">{bo.creativesReady ? <CheckCircle className="w-3 h-3 text-green-500" /> : <XCircle className="w-3 h-3 text-red-500" />} Creatives</span>
              {bo.monthlyAdBudget && <span>Budget: ₹{bo.monthlyAdBudget}</span>}
              {bo.yearsInBusiness && <span>{bo.yearsInBusiness}yr exp</span>}
            </div>

            {bo.platformsUsed && bo.platformsUsed.length > 0 && (
              <div className="flex gap-1.5">{bo.platformsUsed.map((p) => <span key={p} className="text-[10px] bg-teal-50 text-teal-600 px-1.5 py-0.5 rounded">{p}</span>)}</div>
            )}

            {bo.socialLinks && <div className="pt-2 border-t"><p className="text-[10px] font-semibold text-slate-400 uppercase">Social Links</p><p className="text-xs">{bo.socialLinks}</p></div>}

            <div className="flex items-center justify-between pt-2 border-t">
              <span className="text-[10px] text-slate-400">Submitted: {formatDateTime(bo.createdAt)}</span>
              <button onClick={() => handleDelete(bo.id, bo.businessName)} className="flex items-center gap-1 text-xs font-semibold text-red-500 bg-red-50 px-2 py-1 rounded-lg"><Trash2 className="w-3 h-3" /> Delete</button>
            </div>
          </div>
        ))}
    </div>
  );
}

function AccountDetailsTab() {
  const { toast } = useToast();
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Users.getAll().then((allUsers) => {
      const pending = allUsers.filter((u: any) =>
        (!!u.bankAccountName && !u.bankVerified && !u.bankRejected) ||
        (!!u.bankPan && !u.panVerified && !u.panRejected)
      );
      setUsers(pending);
    }).catch(console.error).finally(() => setLoading(false));
  }, []);

  async function verifyBank(userId: string, userName: string) {
    try {
      await Users.update(userId, { bankVerified: true, bankRejected: false, bankRejectedMessage: "", bankEditAllowed: false });
      setUsers((prev) => prev.filter((u) => {
        if (u.id !== userId) return true;
        return !!u.bankPan && !u.panVerified && !u.panRejected;
      }));
      await Notifications.create({ user_id: userId, title: "Bank Account Verified", message: "Your bank account details have been verified successfully.", type: "bank_update", order_id: "" });
      toast({ title: "Verified", description: `${userName}'s bank account verified.` });
    } catch { toast({ title: "Error", variant: "destructive" }); }
  }

  async function rejectBank(userId: string, userName: string) {
    if (!confirm(`Reject ${userName}'s bank account?`)) return;
    try {
      await Users.update(userId, { bankVerified: false, bankRejected: true, bankRejectedMessage: "Please enter correct bank information", bankEditAllowed: true });
      setUsers((prev) => prev.filter((u) => {
        if (u.id !== userId) return true;
        return !!u.bankPan && !u.panVerified && !u.panRejected;
      }));
      await Notifications.create({ user_id: userId, title: "Bank Account Rejected", message: "Your bank account details have been rejected. Please enter correct information.", type: "bank_update", order_id: "" });
      toast({ title: "Rejected" });
    } catch { toast({ title: "Error", variant: "destructive" }); }
  }

  async function verifyPan(userId: string, userName: string) {
    try {
      await Users.update(userId, { panVerified: true, panRejected: false, panRejectedMessage: "", panEditAllowed: false });
      setUsers((prev) => prev.filter((u) => {
        if (u.id !== userId) return true;
        return !!u.bankAccountName && !u.bankVerified && !u.bankRejected;
      }));
      await Notifications.create({ user_id: userId, title: "PAN Card Verified", message: "Your PAN card details have been verified successfully.", type: "bank_update", order_id: "" });
      toast({ title: "Verified", description: `${userName}'s PAN card verified.` });
    } catch { toast({ title: "Error", variant: "destructive" }); }
  }

  async function rejectPan(userId: string, userName: string) {
    if (!confirm(`Reject ${userName}'s PAN card?`)) return;
    try {
      await Users.update(userId, { panVerified: false, panRejected: true, panRejectedMessage: "Please enter correct PAN information", panEditAllowed: true });
      setUsers((prev) => prev.filter((u) => {
        if (u.id !== userId) return true;
        return !!u.bankAccountName && !u.bankVerified && !u.bankRejected;
      }));
      await Notifications.create({ user_id: userId, title: "PAN Card Rejected", message: "Your PAN card details have been rejected. Please enter correct information.", type: "bank_update", order_id: "" });
      toast({ title: "Rejected" });
    } catch { toast({ title: "Error", variant: "destructive" }); }
  }

  if (loading) return <div className="flex justify-center py-12"><Loader2 className="w-6 h-6 animate-spin text-teal-600" /></div>;

  return (
    <div className="space-y-3">
      <h2 className="text-lg font-bold mb-3">Pending Account Verifications ({users.length})</h2>
      {users.length === 0 ? <p className="text-center py-8 text-slate-400">No pending verifications</p> : users.map((u: any) => (
        <div key={u.id} className="bg-white dark:bg-slate-800 rounded-xl border p-4 space-y-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-teal-600 rounded-full flex items-center justify-center shrink-0"><span className="text-white font-bold text-sm">{(u.name || "?").charAt(0).toUpperCase()}</span></div>
            <div><p className="font-semibold text-sm">{u.name}</p><p className="text-xs text-slate-400">{u.email}</p></div>
          </div>

          {!!u.bankAccountName && !u.bankVerified && !u.bankRejected && (
            <div className="bg-amber-50 dark:bg-amber-900/10 rounded-xl p-4 space-y-2 border border-amber-200/50">
              <p className="font-semibold text-sm flex items-center gap-2"><Wallet className="w-4 h-4 text-amber-500" /> Bank Account</p>
              <div className="text-xs space-y-1">
                <p className="text-slate-500">Name: <span className="font-medium text-slate-700 dark:text-slate-300">{u.bankAccountName}</span></p>
                {u.bankName && <p className="text-slate-500">Bank: <span className="font-medium text-slate-700 dark:text-slate-300">{u.bankName}</span></p>}
                {u.bankAccountNumber && <p className="text-slate-500">A/C: <span className="font-medium text-slate-700 dark:text-slate-300">{u.bankAccountNumber}</span></p>}
                {u.bankIfsc && <p className="text-slate-500">IFSC: <span className="font-medium text-slate-700 dark:text-slate-300">{u.bankIfsc}</span></p>}
                {u.bankDob && <p className="text-slate-500">DOB: <span className="font-medium text-slate-700 dark:text-slate-300">{u.bankDob}</span></p>}
              </div>
              <div className="flex gap-2 mt-2">
                <button onClick={() => verifyBank(u.id, u.name)} className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg bg-green-100 text-green-600 font-semibold text-xs border border-green-200"><CheckCircle className="w-3.5 h-3.5" /> Verify Bank</button>
                <button onClick={() => rejectBank(u.id, u.name)} className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg bg-red-100 text-red-500 font-semibold text-xs border border-red-200"><XCircle className="w-3.5 h-3.5" /> Reject Bank</button>
              </div>
            </div>
          )}

          {!!u.bankPan && !u.panVerified && !u.panRejected && (
            <div className="bg-blue-50 dark:bg-blue-900/10 rounded-xl p-4 space-y-2 border border-blue-200/50">
              <p className="font-semibold text-sm flex items-center gap-2"><CardIcon className="w-4 h-4 text-blue-500" /> PAN Card</p>
              <p className="text-xs text-slate-500">PAN: <span className="font-medium text-slate-700 dark:text-slate-300">{u.bankPan}</span></p>
              <div className="flex gap-2 mt-2">
                <button onClick={() => verifyPan(u.id, u.name)} className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg bg-green-100 text-green-600 font-semibold text-xs border border-green-200"><CheckCircle className="w-3.5 h-3.5" /> Verify PAN</button>
                <button onClick={() => rejectPan(u.id, u.name)} className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg bg-red-100 text-red-500 font-semibold text-xs border border-red-200"><XCircle className="w-3.5 h-3.5" /> Reject PAN</button>
              </div>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

function SettingsTab() {
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [boPricing, setBoPricing] = useState({ setupManage: "499", oneTime: "349" });
  const [boPricingSaved, setBoPricingSaved] = useState(false);
  const [metaPricing, setMetaPricing] = useState({ oneTime: "349", weekly: "499", fifteenDays: "849", monthly: "1499", origOneTime: "500", origWeekly: "699", origFifteenDays: "1399", origMonthly: "2999" });
  const [pricingSaved, setPricingSaved] = useState(false);
  const [metaStock, setMetaStock] = useState({ oneTime: "0", weekly: "0", fifteenDays: "0", monthly: "0", boSetupManage: "0", boOneTime: "0" });
  const [stockSaved, setStockSaved] = useState(false);
  const [supportEmail, setSupportEmail] = useState("support@idigitalzone.in");
  const [supportEmailSaved, setSupportEmailSaved] = useState(false);
  const [socialLinks, setSocialLinks] = useState({ instagram: "", facebook: "", youtube: "", x: "", whatsapp: "" });
  const [socialSaved, setSocialSaved] = useState(false);
  const [resetting, setResetting] = useState(false);
  const [resetPasswordModal, setResetPasswordModal] = useState(false);
  const [resetPassword, setResetPassword] = useState("");
  const [resetError, setResetError] = useState("");

  useEffect(() => {
    Promise.all([
      SettingsService.getMetaAdsPricing().catch(() => ({ oneTime: 349, weekly: 499, fifteenDays: 849, monthly: 1499, origOneTime: 500, origWeekly: 699, origFifteenDays: 1399, origMonthly: 2999 })),
      SettingsService.getBusinessOwnerPricing().catch(() => ({ setupManage: 499, oneTime: 349 })),
      SettingsService.getMetaAdsStock().catch(() => ({ oneTime: 0, weekly: 0, fifteenDays: 0, monthly: 0, boSetupManage: 0, boOneTime: 0 })),
      SettingsService.getSupportEmail().catch(() => "support@idigitalzone.in"),
      SettingsService.getSocialLinks().catch(() => ({ instagram: "", facebook: "", youtube: "", x: "", whatsapp: "" })),
    ]).then(([mp, bp, ms, se, sl]) => {
      setMetaPricing({ oneTime: String(mp.oneTime), weekly: String(mp.weekly), fifteenDays: String(mp.fifteenDays), monthly: String(mp.monthly), origOneTime: String(mp.origOneTime), origWeekly: String(mp.origWeekly), origFifteenDays: String(mp.origFifteenDays), origMonthly: String(mp.origMonthly) });
      setBoPricing({ setupManage: String(bp.setupManage), oneTime: String(bp.oneTime) });
      setMetaStock({ oneTime: String(ms.oneTime), weekly: String(ms.weekly), fifteenDays: String(ms.fifteenDays), monthly: String(ms.monthly), boSetupManage: String(ms.boSetupManage), boOneTime: String(ms.boOneTime) });
      setSupportEmail(se || "support@idigitalzone.in");
      setSocialLinks(sl);
    }).catch(console.error).finally(() => setLoading(false));
  }, []);

  async function saveBoPricing() {
    const sm = parseInt(boPricing.setupManage, 10), ot = parseInt(boPricing.oneTime, 10);
    if ([sm, ot].some((v) => isNaN(v) || v <= 0)) { toast({ title: "Invalid", description: "All prices must be positive.", variant: "destructive" }); return; }
    try { await SettingsService.setBusinessOwnerPricing({ setupManage: sm, oneTime: ot }); setBoPricingSaved(true); setTimeout(() => setBoPricingSaved(false), 2000); toast({ title: "Saved" }); } catch { toast({ title: "Error", variant: "destructive" }); }
  }

  async function saveMetaPricing() {
    const vals = [metaPricing.oneTime, metaPricing.weekly, metaPricing.fifteenDays, metaPricing.monthly, metaPricing.origOneTime, metaPricing.origWeekly, metaPricing.origFifteenDays, metaPricing.origMonthly].map((v) => parseInt(v, 10));
    if (vals.some((v) => isNaN(v) || v <= 0)) { toast({ title: "Invalid", description: "All prices must be positive.", variant: "destructive" }); return; }
    try { await SettingsService.setMetaAdsPricing({ oneTime: vals[0], weekly: vals[1], fifteenDays: vals[2], monthly: vals[3], origOneTime: vals[4], origWeekly: vals[5], origFifteenDays: vals[6], origMonthly: vals[7] }); setPricingSaved(true); setTimeout(() => setPricingSaved(false), 2000); toast({ title: "Saved" }); } catch { toast({ title: "Error", variant: "destructive" }); }
  }

  async function saveStock() {
    const parsed = { oneTime: parseInt(metaStock.oneTime, 10) || 0, weekly: parseInt(metaStock.weekly, 10) || 0, fifteenDays: parseInt(metaStock.fifteenDays, 10) || 0, monthly: parseInt(metaStock.monthly, 10) || 0, boSetupManage: parseInt(metaStock.boSetupManage, 10) || 0, boOneTime: parseInt(metaStock.boOneTime, 10) || 0 };
    try { await SettingsService.setMetaAdsStock(parsed); setStockSaved(true); setTimeout(() => setStockSaved(false), 2000); toast({ title: "Saved" }); } catch { toast({ title: "Error", variant: "destructive" }); }
  }

  async function saveSupportEmail() {
    try { await SettingsService.setSupportEmail(supportEmail.trim()); setSupportEmailSaved(true); setTimeout(() => setSupportEmailSaved(false), 2000); toast({ title: "Saved" }); } catch { toast({ title: "Error", variant: "destructive" }); }
  }

  async function saveSocialLinks() {
    try { await SettingsService.setSocialLinks({ instagram: socialLinks.instagram.trim(), facebook: socialLinks.facebook.trim(), youtube: socialLinks.youtube.trim(), x: socialLinks.x.trim(), whatsapp: socialLinks.whatsapp.trim() }); setSocialSaved(true); setTimeout(() => setSocialSaved(false), 2000); toast({ title: "Saved" }); } catch { toast({ title: "Error", variant: "destructive" }); }
  }

  function handleResetRequest() {
    setResetPassword(""); setResetError("");
    setResetPasswordModal(true);
  }

  async function handleResetConfirm() {
    if (resetPassword !== "2486") { setResetError("Incorrect password"); return; }
    setResetPasswordModal(false);
    if (!confirm("Delete ALL data? This will permanently delete ALL users, orders, transactions, wallet history, earnings, referral network, chats, notifications, payouts, payments, bookings, contacts, and business owners.\n\nSettings & OTT apps will be kept.\n\nThis action CANNOT be undone!")) return;
    setResetting(true);
    try {
      const result = await resetAllData();
      setResetting(false);
      if (result.errors.length > 0) toast({ title: "Partial Reset", description: `Deleted ${result.deleted} documents. Some errors occurred.` });
      else toast({ title: "Reset Complete", description: `Successfully deleted ${result.deleted} documents.` });
      setTimeout(() => window.location.reload(), 1500);
    } catch { setResetting(false); toast({ title: "Error", variant: "destructive" }); }
  }

  if (loading) return <div className="flex justify-center py-12"><Loader2 className="w-6 h-6 animate-spin text-teal-600" /></div>;

  return (
    <div className="space-y-6">
      <h2 className="text-lg font-bold">App Settings</h2>

      <div className="bg-white dark:bg-slate-800 rounded-2xl border p-5 space-y-4">
        <div className="flex items-center gap-3"><div className="w-10 h-10 rounded-xl bg-amber-500/10 flex items-center justify-center"><Briefcase className="w-5 h-5 text-amber-500" /></div><div><p className="font-semibold text-sm">Business Owner Plans</p><p className="text-xs text-slate-400">Setup + Managing and One Time Setup prices</p></div></div>
        {[{ label: "Setup + Managing", key: "setupManage" as const }, { label: "One Time Setup", key: "oneTime" as const }].map((item) => (
          <div key={item.key} className="flex items-center justify-between">
            <span className="text-sm text-slate-500">{item.label}</span>
            <div className="flex items-center gap-1 border rounded-lg px-2 w-24"><span className="text-xs text-amber-500">₹</span><input value={boPricing[item.key]} onChange={(e) => setBoPricing((p) => ({ ...p, [item.key]: e.target.value }))} className="w-full py-2 text-sm font-semibold text-amber-500 bg-transparent outline-none" /></div>
          </div>
        ))}
        <Button size="sm" onClick={saveBoPricing} className={`${boPricingSaved ? "bg-green-500" : "bg-amber-500"} hover:bg-amber-600 ml-auto rounded-lg gap-1`}>
          {boPricingSaved ? <><CheckCircle className="w-3 h-3" /> Saved</> : <><Save className="w-3 h-3" /> Save Pricing</>}
        </Button>
      </div>

      <div className="bg-white dark:bg-slate-800 rounded-2xl border p-5 space-y-4">
        <div className="flex items-center gap-3"><div className="w-10 h-10 rounded-xl bg-teal-500/10 flex items-center justify-center"><Share2 className="w-5 h-5 text-teal-500" /></div><div><p className="font-semibold text-sm">Direct Seller Pricing (₹)</p><p className="text-xs text-slate-400">Original (strikethrough) and discounted prices</p></div></div>
        <div className="grid grid-cols-3 gap-2 text-xs font-semibold text-slate-500"><span>Plan</span><span className="text-center text-slate-400">Original</span><span className="text-center text-teal-600">Sale Price</span></div>
        {[{ label: "One Time", discKey: "oneTime" as const, origKey: "origOneTime" as const }, { label: "Weekly", discKey: "weekly" as const, origKey: "origWeekly" as const }, { label: "15 Days", discKey: "fifteenDays" as const, origKey: "origFifteenDays" as const }, { label: "Monthly", discKey: "monthly" as const, origKey: "origMonthly" as const }].map((item) => (
          <div key={item.discKey} className="grid grid-cols-3 gap-2 items-center">
            <span className="text-sm text-slate-500">{item.label}</span>
            <div className="flex items-center gap-1 border rounded-lg px-2"><span className="text-xs text-slate-400">₹</span><input value={metaPricing[item.origKey]} onChange={(e) => setMetaPricing((p) => ({ ...p, [item.origKey]: e.target.value }))} className="w-full py-2 text-sm text-slate-400 bg-transparent outline-none" /></div>
            <div className="flex items-center gap-1 border border-teal-200 rounded-lg px-2"><span className="text-xs text-teal-600">₹</span><input value={metaPricing[item.discKey]} onChange={(e) => setMetaPricing((p) => ({ ...p, [item.discKey]: e.target.value }))} className="w-full py-2 text-sm font-semibold text-teal-600 bg-transparent outline-none" /></div>
          </div>
        ))}
        <Button size="sm" onClick={saveMetaPricing} className={`${pricingSaved ? "bg-green-500" : "bg-teal-600"} hover:bg-teal-700 ml-auto rounded-lg gap-1`}>
          {pricingSaved ? <><CheckCircle className="w-3 h-3" /> Saved</> : <><Save className="w-3 h-3" /> Save Pricing</>}
        </Button>
      </div>

      <div className="bg-white dark:bg-slate-800 rounded-2xl border p-5 space-y-4">
        <div className="flex items-center gap-3"><div className="w-10 h-10 rounded-xl bg-amber-500/10 flex items-center justify-center"><ShoppingCart className="w-5 h-5 text-amber-500" /></div><div><p className="font-semibold text-sm">Meta Ads Stock</p><p className="text-xs text-slate-400">Set how many slots are available for each plan</p></div></div>
        <p className="text-xs font-semibold text-slate-500">Direct Seller Plans</p>
        {[{ label: "One Time", key: "oneTime" as const }, { label: "Weekly", key: "weekly" as const }, { label: "15 Days", key: "fifteenDays" as const }, { label: "Monthly", key: "monthly" as const }].map((item) => (
          <div key={item.key} className="flex items-center justify-between"><span className="text-sm text-slate-500">{item.label}</span><div className="flex items-center border rounded-lg px-2 w-24"><input value={metaStock[item.key]} onChange={(e) => setMetaStock((p) => ({ ...p, [item.key]: e.target.value }))} className="w-full py-2 text-sm font-semibold bg-transparent outline-none" /></div></div>
        ))}
        <p className="text-xs font-semibold text-slate-500 pt-2">Business Owner Plans</p>
        {[{ label: "Setup + Manage", key: "boSetupManage" as const }, { label: "One Time Setup", key: "boOneTime" as const }].map((item) => (
          <div key={item.key} className="flex items-center justify-between"><span className="text-sm text-slate-500">{item.label}</span><div className="flex items-center border rounded-lg px-2 w-24"><input value={metaStock[item.key]} onChange={(e) => setMetaStock((p) => ({ ...p, [item.key]: e.target.value }))} className="w-full py-2 text-sm font-semibold bg-transparent outline-none" /></div></div>
        ))}
        <Button size="sm" onClick={saveStock} className={`${stockSaved ? "bg-green-500" : "bg-amber-500"} hover:bg-amber-600 ml-auto rounded-lg gap-1`}>
          {stockSaved ? <><CheckCircle className="w-3 h-3" /> Saved</> : <><Save className="w-3 h-3" /> Save Stock</>}
        </Button>
      </div>

      <div className="bg-white dark:bg-slate-800 rounded-2xl border p-5 space-y-4">
        <div className="flex items-center gap-3"><div className="w-10 h-10 rounded-xl bg-blue-500/10 flex items-center justify-center"><Mail className="w-5 h-5 text-blue-500" /></div><div><p className="font-semibold text-sm">Contact Email</p><p className="text-xs text-slate-400">Shown on the Contact Us page</p></div></div>
        <Input value={supportEmail} onChange={(e) => setSupportEmail(e.target.value)} placeholder="support@idigitalzone.in" className="rounded-xl" />
        <Button size="sm" onClick={saveSupportEmail} className={`${supportEmailSaved ? "bg-green-500" : "bg-blue-500"} hover:bg-blue-600 ml-auto rounded-lg gap-1`}>
          {supportEmailSaved ? <><CheckCircle className="w-3 h-3" /> Saved</> : <><Save className="w-3 h-3" /> Save Email</>}
        </Button>
      </div>

      <div className="bg-white dark:bg-slate-800 rounded-2xl border p-5 space-y-4">
        <div className="flex items-center gap-3"><div className="w-10 h-10 rounded-xl bg-pink-500/10 flex items-center justify-center"><Share2 className="w-5 h-5 text-pink-500" /></div><div><p className="font-semibold text-sm">Follow Us Links</p><p className="text-xs text-slate-400">Shown on the Contact Us page</p></div></div>
        {[
          { label: "Instagram", key: "instagram" as const, color: "#E1306C", placeholder: "https://instagram.com/yourpage" },
          { label: "Facebook", key: "facebook" as const, color: "#1877F2", placeholder: "https://facebook.com/yourpage" },
          { label: "YouTube", key: "youtube" as const, color: "#FF0000", placeholder: "https://youtube.com/@yourchannel" },
          { label: "X (Twitter)", key: "x" as const, color: "#14171A", placeholder: "https://x.com/yourhandle" },
          { label: "WhatsApp Group", key: "whatsapp" as const, color: "#25D366", placeholder: "https://chat.whatsapp.com/yourlink" },
        ].map((item) => (
          <div key={item.key}>
            <label className="text-xs font-medium text-slate-500 mb-1 block" style={{ color: item.color }}>{item.label}</label>
            <Input value={socialLinks[item.key]} onChange={(e) => setSocialLinks((p) => ({ ...p, [item.key]: e.target.value }))} placeholder={item.placeholder} className="rounded-xl" />
          </div>
        ))}
        <Button size="sm" onClick={saveSocialLinks} className={`${socialSaved ? "bg-green-500" : "bg-pink-500"} hover:bg-pink-600 ml-auto rounded-lg gap-1`}>
          {socialSaved ? <><CheckCircle className="w-3 h-3" /> Saved</> : <><Save className="w-3 h-3" /> Save Links</>}
        </Button>
      </div>

      <div className="border-t border-red-200 pt-6">
        <div className="flex items-center gap-2 mb-3"><AlertTriangle className="w-5 h-5 text-red-500" /><h3 className="font-bold text-red-500">Danger Zone</h3></div>
        <div className="bg-red-50 dark:bg-red-900/10 rounded-2xl border border-red-200 p-5 space-y-4">
          <div className="flex items-center gap-3"><div className="w-10 h-10 rounded-xl bg-red-500/10 flex items-center justify-center"><Trash2 className="w-5 h-5 text-red-500" /></div><div><p className="font-semibold text-sm text-red-500">Reset All Data</p><p className="text-xs text-slate-500">Delete all users, orders, transactions, chats, and more. Settings & OTT apps will be kept.</p></div></div>
          <Button onClick={handleResetRequest} disabled={resetting} className="bg-red-500 hover:bg-red-600 gap-2">
            {resetting ? <Loader2 className="w-4 h-4 animate-spin" /> : <><AlertTriangle className="w-4 h-4" /> Reset All Data</>}
          </Button>
        </div>
      </div>

      {resetPasswordModal && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4" onClick={() => setResetPasswordModal(false)}>
          <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 max-w-sm w-full" onClick={(e) => e.stopPropagation()}>
            <div className="flex flex-col items-center gap-3 mb-4">
              <div className="w-14 h-14 bg-red-100 rounded-full flex items-center justify-center"><AlertTriangle className="w-7 h-7 text-red-500" /></div>
              <h3 className="font-bold text-lg">Enter Password</h3>
              <p className="text-sm text-slate-500 text-center">This action requires admin password</p>
            </div>
            <Input type="password" value={resetPassword} onChange={(e) => { setResetPassword(e.target.value); setResetError(""); }} placeholder="Enter password" className={`rounded-xl mb-1 ${resetError ? "border-red-500" : ""}`} autoFocus />
            {resetError && <p className="text-xs text-red-500 mb-3">{resetError}</p>}
            <div className="flex gap-3 mt-4">
              <Button variant="outline" className="flex-1" onClick={() => setResetPasswordModal(false)}>Cancel</Button>
              <Button className="flex-1 bg-red-500 hover:bg-red-600" onClick={handleResetConfirm}>Confirm</Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
