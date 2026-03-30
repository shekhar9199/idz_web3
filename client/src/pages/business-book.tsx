import { useState, useEffect, useCallback, useMemo } from "react";
import { useLocation } from "wouter";
import { ArrowLeft, TrendingUp, DollarSign, ShoppingCart, Wallet, Plus, Trash2, Copy, Search, X, CreditCard, Users as UsersIcon, Loader2, Lock } from "lucide-react";
import { useAdmin } from "@/lib/admin-context";
import { Orders as OrdersService, Expenses, ExtraEarnings, Wallet as WalletService, Users, Notifications as NotificationsService } from "@/lib/firestore";
import type { OrderData, ExpenseData, ExtraEarningData, WalletTransaction } from "@/lib/firestore";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";

type DateFilter = "today" | "week" | "month" | "all";
type ViewTab = "overview" | "orders" | "expenses" | "earnings" | "payouts";

const EXPENSE_CATEGORIES = ["Operations", "Marketing", "Software", "Salaries", "Infrastructure", "Other"];
const EARNING_CATEGORIES = ["Freelance", "Consulting", "Offline Sales", "Partnership", "Investment", "Other"];

function getDateRange(filter: DateFilter) {
  const now = new Date();
  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const todayEnd = new Date(todayStart.getTime() + 86400000);
  switch (filter) {
    case "today": return { start: todayStart, end: todayEnd };
    case "week": { const ws = new Date(todayStart); ws.setDate(ws.getDate() - ws.getDay()); return { start: ws, end: todayEnd }; }
    case "month": return { start: new Date(now.getFullYear(), now.getMonth(), 1), end: todayEnd };
    default: return { start: null as Date | null, end: null as Date | null };
  }
}

function isInRange(dateStr: string, start: Date | null, end: Date | null) {
  if (!start) return true;
  const d = new Date(dateStr);
  return end ? d >= start && d <= end : d >= start;
}

function fmt(val: number) {
  if (val >= 100000) return "₹" + (val / 100000).toFixed(1) + "L";
  if (val >= 1000) return "₹" + (val / 1000).toFixed(1) + "K";
  return "₹" + val.toLocaleString("en-IN");
}

function fmtFull(val: number) {
  return "₹" + val.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

export default function BusinessBookPage() {
  const [, navigate] = useLocation();
  const { isAdmin, isAdminLoading } = useAdmin();
  const { toast } = useToast();
  const [viewTab, setViewTab] = useState<ViewTab>("overview");
  const [loading, setLoading] = useState(true);
  const [orders, setOrders] = useState<OrderData[]>([]);
  const [expenses, setExpenses] = useState<ExpenseData[]>([]);
  const [extraEarnings, setExtraEarnings] = useState<ExtraEarningData[]>([]);
  const [walletTxns, setWalletTxns] = useState<WalletTransaction[]>([]);
  const [allUsers, setAllUsers] = useState<any[]>([]);
  const [dateFilter, setDateFilter] = useState<DateFilter>("month");
  const [searchQuery, setSearchQuery] = useState("");
  const [payoutSearch, setPayoutSearch] = useState("");
  const [expenseModal, setExpenseModal] = useState(false);
  const [expenseTitle, setExpenseTitle] = useState("");
  const [expenseAmount, setExpenseAmount] = useState("");
  const [expenseCategory, setExpenseCategory] = useState("Operations");
  const [savingExpense, setSavingExpense] = useState(false);
  const [earningModal, setEarningModal] = useState(false);
  const [earningTitle, setEarningTitle] = useState("");
  const [earningAmount, setEarningAmount] = useState("");
  const [earningCategory, setEarningCategory] = useState("Freelance");
  const [savingEarning, setSavingEarning] = useState(false);
  const [payoutModal, setPayoutModal] = useState<{ visible: boolean; userId: string; userName: string; bankAccountName: string; bankAccountNumber: string; bankIfsc: string; bankName: string; balance: number; earningBalance: number }>({ visible: false, userId: "", userName: "", bankAccountName: "", bankAccountNumber: "", bankIfsc: "", bankName: "", balance: 0, earningBalance: 0 });
  const [payoutAmountInput, setPayoutAmountInput] = useState("");
  const [payoutNoteInput, setPayoutNoteInput] = useState("");
  const [payoutProcessing, setPayoutProcessing] = useState(false);

  const fetchData = useCallback(async () => {
    try {
      const results = await Promise.allSettled([
        OrdersService.getAll(), Expenses.getAll(), ExtraEarnings.getAll(), WalletService.getAllTransactions(), Users.getAll(),
      ]);
      if (results[0].status === "fulfilled") setOrders(results[0].value);
      if (results[1].status === "fulfilled") setExpenses(results[1].value);
      if (results[2].status === "fulfilled") setExtraEarnings(results[2].value);
      if (results[3].status === "fulfilled") setWalletTxns(results[3].value);
      if (results[4].status === "fulfilled") setAllUsers(results[4].value);
    } catch (e) { console.error(e); } finally { setLoading(false); }
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  const { start: rangeStart, end: rangeEnd } = getDateRange(dateFilter);

  const filteredOrders = useMemo(() => orders.filter((o) => {
    if (!isInRange(o.created_at, rangeStart, rangeEnd)) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return o.id?.toLowerCase().includes(q) || o.user_name?.toLowerCase().includes(q) || o.service_name?.toLowerCase().includes(q);
    }
    return true;
  }), [orders, rangeStart, rangeEnd, searchQuery]);

  const filteredExpenses = useMemo(() => expenses.filter((e) => isInRange(e.createdAt, rangeStart, rangeEnd)), [expenses, rangeStart, rangeEnd]);
  const filteredExtraEarnings = useMemo(() => extraEarnings.filter((e) => isInRange(e.createdAt, rangeStart, rangeEnd)), [extraEarnings, rangeStart, rangeEnd]);
  const filteredTxns = useMemo(() => walletTxns.filter((t) => isInRange(t.createdAt, rangeStart, rangeEnd)), [walletTxns, rangeStart, rangeEnd]);

  const distributionCosts = useMemo(() => {
    const sumByType = (type: string) =>
      filteredTxns.filter((t) => t.type === type).reduce((s, t) => s + (t.amountRupees || 0), 0);
    const referralBonus = sumByType("referral_bonus");
    const welcomeBonus = sumByType("welcome_bonus");
    const levelCommission = sumByType("level_commission");
    const coinRedemptions = sumByType("redemption");
    const allBonuses = referralBonus + welcomeBonus;
    const total = allBonuses + levelCommission + coinRedemptions;
    return { referralBonus, welcomeBonus, levelCommission, coinRedemptions, allBonuses, total };
  }, [filteredTxns]);

  const stats = useMemo(() => {
    const completedOrders = filteredOrders.filter((o) => o.status === "completed");
    const pendingOrders = filteredOrders.filter((o) => o.status === "pending" || o.status === "in_progress");
    const orderRevenue = completedOrders.reduce((s, o) => s + (parseFloat(o.price) || 0), 0);
    const extraTotal = filteredExtraEarnings.reduce((s, e) => s + (e.amount || 0), 0);
    const totalRevenue = orderRevenue + extraTotal;
    const totalExpenses = filteredExpenses.reduce((s, e) => s + (e.amount || 0), 0);
    const allExpenses = totalExpenses + distributionCosts.total;
    const netProfit = totalRevenue - allExpenses;
    const pipelineValue = pendingOrders.reduce((s, o) => s + (parseFloat(o.price) || 0), 0);
    const profitMargin = totalRevenue > 0 ? (netProfit / totalRevenue) * 100 : 0;
    return { totalOrders: filteredOrders.length, totalRevenue, totalExpenses: allExpenses, netProfit, completedCount: completedOrders.length, pipelineValue, pipelineCount: pendingOrders.length, profitMargin, orderRevenue, extraTotal };
  }, [filteredOrders, filteredExpenses, filteredExtraEarnings, distributionCosts]);

  const earningTypes = ["level_commission", "referral_bonus", "welcome_bonus"];
  const payoutTypes = ["admin_payout", "withdrawal"];

  const usersWithEarnings = useMemo(() => {
    const txnsByUser: Record<string, WalletTransaction[]> = {};
    for (const t of walletTxns) {
      if (!txnsByUser[t.userId]) txnsByUser[t.userId] = [];
      txnsByUser[t.userId].push(t);
    }
    return allUsers
      .map((u: any) => {
        const userTxns = txnsByUser[u.id] || [];
        const totalEarned = userTxns.filter(t => earningTypes.includes(t.type) && (t.amountRupees || 0) > 0).reduce((s, t) => s + (t.amountRupees || 0), 0);
        const totalPaidOut = userTxns.filter(t => payoutTypes.includes(t.type)).reduce((s, t) => s + Math.abs(t.amountRupees || 0), 0);
        const earningBalance = Math.max(0, totalEarned - totalPaidOut);
        return { ...u, totalEarned, totalPaidOut, earningBalance, walletBalance: u.walletBalance || 0 };
      })
      .filter((u: any) => u.totalEarned > 0)
      .sort((a: any, b: any) => b.earningBalance - a.earningBalance);
  }, [allUsers, walletTxns]);

  const filteredPayoutUsers = useMemo(() => {
    if (!payoutSearch.trim()) return usersWithEarnings;
    const q = payoutSearch.toLowerCase().trim();
    return usersWithEarnings.filter((u: any) =>
      u.name?.toLowerCase().includes(q) || u.uniqueId?.toLowerCase().includes(q) || u.email?.toLowerCase().includes(q) || u.phone?.includes(q)
    );
  }, [usersWithEarnings, payoutSearch]);

  const payoutStats = useMemo(() => {
    const totalPaidOut = walletTxns.filter(t => payoutTypes.includes(t.type)).reduce((s, t) => s + Math.abs(t.amountRupees || 0), 0);
    const totalEarningBalance = usersWithEarnings.reduce((s: number, u: any) => s + u.earningBalance, 0);
    const payoutCount = walletTxns.filter(t => t.type === "admin_payout").length;
    return { totalPaidOut, totalEarningBalance, payoutCount };
  }, [walletTxns, usersWithEarnings]);

  async function handleAddExpense() {
    if (!expenseTitle.trim() || !expenseAmount.trim()) return;
    const amount = parseFloat(expenseAmount);
    if (isNaN(amount) || amount <= 0) return;
    setSavingExpense(true);
    try {
      const expense = await Expenses.create({ title: expenseTitle.trim(), amount, category: expenseCategory, createdAt: new Date().toISOString() });
      setExpenses((prev) => [expense, ...prev]);
      setExpenseTitle(""); setExpenseAmount(""); setExpenseModal(false);
      toast({ title: "Expense added" });
    } catch { toast({ title: "Failed to add expense", variant: "destructive" }); }
    finally { setSavingExpense(false); }
  }

  async function handleAddEarning() {
    if (!earningTitle.trim() || !earningAmount.trim()) return;
    const amount = parseFloat(earningAmount);
    if (isNaN(amount) || amount <= 0) return;
    setSavingEarning(true);
    try {
      const earning = await ExtraEarnings.create({ title: earningTitle.trim(), amount, category: earningCategory, createdAt: new Date().toISOString() });
      setExtraEarnings((prev) => [earning, ...prev]);
      setEarningTitle(""); setEarningAmount(""); setEarningModal(false);
      toast({ title: "Earning added" });
    } catch { toast({ title: "Failed to add earning", variant: "destructive" }); }
    finally { setSavingEarning(false); }
  }

  async function handlePayout() {
    const amount = parseFloat(payoutAmountInput);
    if (isNaN(amount) || amount <= 0) { toast({ title: "Enter valid amount", variant: "destructive" }); return; }
    if (amount > payoutModal.earningBalance) { toast({ title: "Amount exceeds earning balance", variant: "destructive" }); return; }
    setPayoutProcessing(true);
    try {
      await WalletService.addRupees(payoutModal.userId, -amount);
      await WalletService.addTransaction({
        userId: payoutModal.userId,
        type: "admin_payout",
        coins: 0,
        amountRupees: -amount,
        description: payoutNoteInput.trim() || `Admin payout of ₹${amount}`,
        createdAt: new Date().toISOString(),
      });
      await NotificationsService.create({
        user_id: payoutModal.userId,
        title: "Payout Processed",
        message: `₹${amount} has been paid out to your bank account.`,
        type: "wallet_update",
      });
      toast({ title: "Payout processed successfully" });
      setPayoutModal({ ...payoutModal, visible: false });
      setPayoutAmountInput("");
      setPayoutNoteInput("");
      fetchData();
    } catch {
      toast({ title: "Payout failed", variant: "destructive" });
    } finally { setPayoutProcessing(false); }
  }

  const TABS: { key: ViewTab; label: string }[] = [
    { key: "overview", label: "Overview" }, { key: "orders", label: "Orders" },
    { key: "expenses", label: "Expenses" }, { key: "earnings", label: "Earnings" },
    { key: "payouts", label: "Payouts" },
  ];
  const DATE_FILTERS: { key: DateFilter; label: string }[] = [
    { key: "today", label: "Today" }, { key: "week", label: "Week" }, { key: "month", label: "Month" }, { key: "all", label: "All" },
  ];

  if (isAdminLoading || loading) {
    return <div className="flex items-center justify-center h-full"><Loader2 className="w-8 h-8 animate-spin text-teal-500" /></div>;
  }

  if (!isAdmin) {
    return (
      <div className="flex flex-col items-center justify-center h-full p-6">
        <Lock className="w-10 h-10 text-muted-foreground mb-4" />
        <h2 className="text-lg font-bold mb-2">Admin Access Required</h2>
        <Button onClick={() => navigate("/admin/login")} className="mt-4 bg-teal-600" data-testid="button-admin-login">Login as Admin</Button>
      </div>
    );
  }

  return (
    <div className="min-h-full" data-testid="business-book-page">
      <div className="flex items-center gap-3 px-5 py-4">
        <Button variant="ghost" size="icon" onClick={() => navigate("/admin")} data-testid="button-back-admin">
          <ArrowLeft className="w-4 h-4" />
        </Button>
        <h1 className="font-bold text-lg">Business Book</h1>
      </div>

      <div className="px-5 flex gap-2 mb-4 overflow-x-auto flex-wrap">
        {TABS.map((tab) => (
          <button
            key={tab.key}
            onClick={() => setViewTab(tab.key)}
            className={`px-3 py-1.5 rounded-md text-xs font-semibold whitespace-nowrap transition-colors ${viewTab === tab.key ? "bg-teal-600 text-white" : "bg-muted text-muted-foreground"}`}
            data-testid={`tab-${tab.key}`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="px-5 flex gap-2 mb-4 flex-wrap">
        {DATE_FILTERS.map((f) => (
          <button
            key={f.key}
            onClick={() => setDateFilter(f.key)}
            className={`px-2.5 py-1 rounded-md text-[11px] font-semibold transition-colors ${dateFilter === f.key ? "bg-blue-600 text-white" : "bg-muted text-muted-foreground"}`}
            data-testid={`date-filter-${f.key}`}
          >
            {f.label}
          </button>
        ))}
      </div>

      <div className="px-5 pb-10">
        {viewTab === "overview" && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center gap-2 mb-2"><TrendingUp className="w-4 h-4 text-green-500" /><span className="text-xs text-muted-foreground">Revenue</span></div>
                  <p className="text-lg font-bold text-green-600" data-testid="text-revenue">{fmt(stats.totalRevenue)}</p>
                  <p className="text-[11px] text-muted-foreground mt-1">Orders: {fmt(stats.orderRevenue)} | Extra: {fmt(stats.extraTotal)}</p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center gap-2 mb-2"><DollarSign className="w-4 h-4 text-red-500" /><span className="text-xs text-muted-foreground">Expenses</span></div>
                  <p className="text-lg font-bold text-red-600" data-testid="text-expenses">{fmt(stats.totalExpenses)}</p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center gap-2 mb-2"><ShoppingCart className="w-4 h-4 text-blue-500" /><span className="text-xs text-muted-foreground">Orders</span></div>
                  <p className="text-lg font-bold" data-testid="text-total-orders">{stats.totalOrders}</p>
                  <p className="text-[11px] text-muted-foreground">{stats.completedCount} completed</p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center gap-2 mb-2"><Wallet className="w-4 h-4 text-purple-500" /><span className="text-xs text-muted-foreground">Net Profit</span></div>
                  <p className={`text-lg font-bold ${stats.netProfit >= 0 ? "text-green-600" : "text-red-600"}`} data-testid="text-net-profit">{fmt(stats.netProfit)}</p>
                  <p className="text-[11px] text-muted-foreground">{stats.profitMargin.toFixed(1)}% margin</p>
                </CardContent>
              </Card>
            </div>

            {stats.pipelineCount > 0 && (
              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-xs text-muted-foreground">Pipeline</p>
                      <p className="text-sm font-bold">{stats.pipelineCount} pending orders</p>
                    </div>
                    <p className="text-lg font-bold text-amber-600">{fmt(stats.pipelineValue)}</p>
                  </div>
                </CardContent>
              </Card>
            )}

            {distributionCosts.total > 0 && (
              <Card>
                <CardContent className="p-4">
                  <h4 className="text-sm font-bold mb-3">Distribution Costs</h4>
                  <div className="space-y-2 text-sm">
                    {distributionCosts.allBonuses > 0 && (
                      <div className="flex justify-between"><span className="text-muted-foreground">Referral & Welcome Bonuses</span><span className="text-red-600">{fmtFull(distributionCosts.allBonuses)}</span></div>
                    )}
                    {distributionCosts.levelCommission > 0 && (
                      <div className="flex justify-between"><span className="text-muted-foreground">Level Commissions</span><span className="text-red-600">{fmtFull(distributionCosts.levelCommission)}</span></div>
                    )}
                    {distributionCosts.coinRedemptions > 0 && (
                      <div className="flex justify-between"><span className="text-muted-foreground">Coin Redemptions</span><span className="text-red-600">{fmtFull(distributionCosts.coinRedemptions)}</span></div>
                    )}
                    <div className="flex justify-between border-t pt-2 font-bold"><span>Total</span><span className="text-red-600">{fmtFull(distributionCosts.total)}</span></div>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        )}

        {viewTab === "orders" && (
          <div className="space-y-3">
            <div className="relative">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <Input className="pl-9" placeholder="Search orders..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} data-testid="input-search-orders" />
            </div>
            {filteredOrders.map((o) => (
              <Card key={o.id}>
                <CardContent className="p-4">
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <p className="text-sm font-bold" data-testid={`text-order-service-${o.id}`}>{o.service_name}</p>
                      <p className="text-xs text-muted-foreground">{o.user_name}</p>
                    </div>
                    <Badge variant={o.status === "completed" ? "default" : o.status === "pending" ? "secondary" : "outline"} className="text-xs">
                      {o.status}
                    </Badge>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-xs text-muted-foreground">{new Date(o.created_at).toLocaleDateString("en-IN")}</span>
                    <span className="font-bold text-sm text-teal-600">₹{o.price}</span>
                  </div>
                </CardContent>
              </Card>
            ))}
            {filteredOrders.length === 0 && <p className="text-center text-sm text-muted-foreground py-8">No orders found</p>}
          </div>
        )}

        {viewTab === "expenses" && (
          <div className="space-y-3">
            <Button onClick={() => setExpenseModal(true)} className="w-full bg-red-500 hover:bg-red-600" data-testid="button-add-expense">
              <Plus className="w-4 h-4 mr-2" /> Add Expense
            </Button>
            {filteredExpenses.map((e) => (
              <Card key={e.id}>
                <CardContent className="p-4 flex items-center gap-3">
                  <div className="flex-1">
                    <p className="text-sm font-bold" data-testid={`text-expense-${e.id}`}>{e.title}</p>
                    <p className="text-xs text-muted-foreground">{e.category} &middot; {new Date(e.createdAt).toLocaleDateString("en-IN")}</p>
                  </div>
                  <span className="text-sm font-bold text-red-600">-₹{e.amount}</span>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={async () => { if (!window.confirm("Delete?")) return; await Expenses.delete(e.id); setExpenses((p) => p.filter((x) => x.id !== e.id)); }}
                    data-testid={`button-delete-expense-${e.id}`}
                  >
                    <Trash2 className="w-4 h-4 text-muted-foreground" />
                  </Button>
                </CardContent>
              </Card>
            ))}
            {filteredExpenses.length === 0 && <p className="text-center text-sm text-muted-foreground py-8">No expenses</p>}
          </div>
        )}

        {viewTab === "earnings" && (
          <div className="space-y-3">
            <Button onClick={() => setEarningModal(true)} className="w-full bg-green-500 hover:bg-green-600" data-testid="button-add-earning">
              <Plus className="w-4 h-4 mr-2" /> Add Extra Earning
            </Button>
            {filteredExtraEarnings.map((e) => (
              <Card key={e.id}>
                <CardContent className="p-4 flex items-center gap-3">
                  <div className="flex-1">
                    <p className="text-sm font-bold" data-testid={`text-earning-${e.id}`}>{e.title}</p>
                    <p className="text-xs text-muted-foreground">{e.category} &middot; {new Date(e.createdAt).toLocaleDateString("en-IN")}</p>
                  </div>
                  <span className="text-sm font-bold text-green-600">+₹{e.amount}</span>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={async () => { if (!window.confirm("Delete?")) return; await ExtraEarnings.delete(e.id); setExtraEarnings((p) => p.filter((x) => x.id !== e.id)); }}
                    data-testid={`button-delete-earning-${e.id}`}
                  >
                    <Trash2 className="w-4 h-4 text-muted-foreground" />
                  </Button>
                </CardContent>
              </Card>
            ))}
            {filteredExtraEarnings.length === 0 && <p className="text-center text-sm text-muted-foreground py-8">No extra earnings</p>}
          </div>
        )}

        {viewTab === "payouts" && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <Card>
                <CardContent className="p-4">
                  <p className="text-xs text-muted-foreground mb-1">Total Paid Out</p>
                  <p className="text-lg font-bold text-green-600" data-testid="text-total-paid-out">{fmtFull(payoutStats.totalPaidOut)}</p>
                  <p className="text-[11px] text-muted-foreground">{payoutStats.payoutCount} payouts</p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-4">
                  <p className="text-xs text-muted-foreground mb-1">Pending Balance</p>
                  <p className="text-lg font-bold text-amber-600" data-testid="text-pending-balance">{fmtFull(payoutStats.totalEarningBalance)}</p>
                  <p className="text-[11px] text-muted-foreground">{usersWithEarnings.length} users</p>
                </CardContent>
              </Card>
            </div>

            <div className="relative">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <Input className="pl-9" placeholder="Search users..." value={payoutSearch} onChange={(e) => setPayoutSearch(e.target.value)} data-testid="input-search-payouts" />
            </div>

            {filteredPayoutUsers.map((u: any) => (
              <Card key={u.id}>
                <CardContent className="p-4">
                  <div className="flex items-center justify-between mb-2">
                    <div>
                      <p className="text-sm font-bold" data-testid={`text-payout-user-${u.id}`}>{u.name}</p>
                      <p className="text-xs text-muted-foreground">{u.uniqueId || u.email}</p>
                    </div>
                    <Button
                      size="sm"
                      className="bg-teal-600 hover:bg-teal-700"
                      disabled={u.earningBalance <= 0}
                      onClick={() => {
                        setPayoutModal({
                          visible: true,
                          userId: u.id,
                          userName: u.name,
                          bankAccountName: u.bankAccountName || "",
                          bankAccountNumber: u.bankAccountNumber || "",
                          bankIfsc: u.bankIfsc || "",
                          bankName: u.bankName || "",
                          balance: u.walletBalance,
                          earningBalance: u.earningBalance,
                        });
                        setPayoutAmountInput(String(u.earningBalance));
                      }}
                      data-testid={`button-payout-${u.id}`}
                    >
                      <CreditCard className="w-3 h-3 mr-1" /> Pay
                    </Button>
                  </div>
                  <div className="grid grid-cols-3 gap-2 text-xs">
                    <div><span className="text-muted-foreground">Earned</span><p className="font-semibold text-green-600">{fmtFull(u.totalEarned)}</p></div>
                    <div><span className="text-muted-foreground">Paid</span><p className="font-semibold">{fmtFull(u.totalPaidOut)}</p></div>
                    <div><span className="text-muted-foreground">Balance</span><p className="font-semibold text-amber-600">{fmtFull(u.earningBalance)}</p></div>
                  </div>
                </CardContent>
              </Card>
            ))}
            {filteredPayoutUsers.length === 0 && <p className="text-center text-sm text-muted-foreground py-8">No users with earnings</p>}
          </div>
        )}
      </div>

      {(expenseModal || earningModal) && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-end sm:items-center justify-center" onClick={() => { setExpenseModal(false); setEarningModal(false); }}>
          <div className="bg-background rounded-t-md sm:rounded-md p-5 w-full max-w-md" onClick={(e) => e.stopPropagation()}>
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-bold">{expenseModal ? "Add Expense" : "Add Extra Earning"}</h3>
              <Button variant="ghost" size="icon" onClick={() => { setExpenseModal(false); setEarningModal(false); }} data-testid="button-close-modal"><X className="w-5 h-5" /></Button>
            </div>
            <Input className="mb-3" placeholder="Title" value={expenseModal ? expenseTitle : earningTitle} onChange={(e) => expenseModal ? setExpenseTitle(e.target.value) : setEarningTitle(e.target.value)} data-testid="input-modal-title" />
            <Input className="mb-3" type="number" placeholder="Amount (₹)" value={expenseModal ? expenseAmount : earningAmount} onChange={(e) => expenseModal ? setExpenseAmount(e.target.value) : setEarningAmount(e.target.value)} data-testid="input-modal-amount" />
            <select
              className="w-full border rounded-md px-3.5 py-2.5 text-sm mb-4 bg-background"
              value={expenseModal ? expenseCategory : earningCategory}
              onChange={(e) => expenseModal ? setExpenseCategory(e.target.value) : setEarningCategory(e.target.value)}
              data-testid="select-modal-category"
            >
              {(expenseModal ? EXPENSE_CATEGORIES : EARNING_CATEGORIES).map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
            <Button
              onClick={expenseModal ? handleAddExpense : handleAddEarning}
              disabled={expenseModal ? savingExpense : savingEarning}
              className={`w-full ${expenseModal ? "bg-red-500 hover:bg-red-600" : "bg-green-500 hover:bg-green-600"}`}
              data-testid="button-modal-save"
            >
              {(expenseModal ? savingExpense : savingEarning) ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
              {(expenseModal ? savingExpense : savingEarning) ? "Saving..." : "Add"}
            </Button>
          </div>
        </div>
      )}

      {payoutModal.visible && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-end sm:items-center justify-center" onClick={() => setPayoutModal({ ...payoutModal, visible: false })}>
          <div className="bg-background rounded-t-md sm:rounded-md p-5 w-full max-w-md" onClick={(e) => e.stopPropagation()}>
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-bold">Process Payout</h3>
              <Button variant="ghost" size="icon" onClick={() => setPayoutModal({ ...payoutModal, visible: false })} data-testid="button-close-payout"><X className="w-5 h-5" /></Button>
            </div>
            <div className="mb-4 space-y-2 text-sm">
              <div className="flex justify-between"><span className="text-muted-foreground">User</span><span className="font-semibold" data-testid="text-payout-modal-user">{payoutModal.userName}</span></div>
              <div className="flex justify-between"><span className="text-muted-foreground">Earning Balance</span><span className="font-semibold text-amber-600">{fmtFull(payoutModal.earningBalance)}</span></div>
              {payoutModal.bankAccountName && (
                <>
                  <div className="flex justify-between"><span className="text-muted-foreground">Account Name</span><span className="font-medium">{payoutModal.bankAccountName}</span></div>
                  <div className="flex justify-between"><span className="text-muted-foreground">Account No.</span><span className="font-medium">{payoutModal.bankAccountNumber}</span></div>
                  <div className="flex justify-between"><span className="text-muted-foreground">IFSC</span><span className="font-medium">{payoutModal.bankIfsc}</span></div>
                  <div className="flex justify-between"><span className="text-muted-foreground">Bank</span><span className="font-medium">{payoutModal.bankName}</span></div>
                </>
              )}
              {!payoutModal.bankAccountName && (
                <p className="text-xs text-red-500">No bank details on file</p>
              )}
            </div>
            <Input className="mb-3" type="number" placeholder="Payout Amount (₹)" value={payoutAmountInput} onChange={(e) => setPayoutAmountInput(e.target.value)} data-testid="input-payout-amount" />
            <Input className="mb-4" placeholder="Note (optional)" value={payoutNoteInput} onChange={(e) => setPayoutNoteInput(e.target.value)} data-testid="input-payout-note" />
            <Button onClick={handlePayout} disabled={payoutProcessing} className="w-full bg-teal-600 hover:bg-teal-700" data-testid="button-process-payout">
              {payoutProcessing ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <CreditCard className="w-4 h-4 mr-2" />}
              {payoutProcessing ? "Processing..." : "Process Payout"}
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
