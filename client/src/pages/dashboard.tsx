import { useState, useEffect } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Link } from "wouter";
import {
  Clock,
  CheckCircle2,
  XCircle,
  ArrowRight,
  Wallet,
  Headphones,
  ShoppingCart,
  TrendingUp,
  LogIn,
  Coins,
  IndianRupee,
  AlertCircle,
  RefreshCw,
  Briefcase,
  BarChart3,
  Users,
  ArrowUpRight,
  FileText,
  Sparkles,
} from "lucide-react";
import { useAuth } from "@/lib/auth-context";
import { Orders as OrdersService, Wallet as WalletService, Users as UsersService, MyNetwork } from "@/lib/firestore";
import type { OrderData } from "@shared/schema";

const statusColors: Record<string, string> = {
  pending: "bg-yellow-100 text-yellow-800 dark:bg-yellow-500/10 dark:text-yellow-400 dark:border dark:border-yellow-500/20",
  in_progress: "bg-blue-100 text-blue-800 dark:bg-blue-500/10 dark:text-blue-400 dark:border dark:border-blue-500/20",
  accepted: "bg-blue-100 text-blue-800 dark:bg-blue-500/10 dark:text-blue-400 dark:border dark:border-blue-500/20",
  completed: "bg-green-100 text-green-800 dark:bg-green-500/10 dark:text-green-400 dark:border dark:border-green-500/20",
  cancelled: "bg-red-100 text-red-800 dark:bg-red-500/10 dark:text-red-400 dark:border dark:border-red-500/20",
  rejected: "bg-red-100 text-red-800 dark:bg-red-500/10 dark:text-red-400 dark:border dark:border-red-500/20",
};

const statusIcons: Record<string, typeof Clock> = {
  pending: Clock,
  in_progress: TrendingUp,
  accepted: TrendingUp,
  completed: CheckCircle2,
  cancelled: XCircle,
  rejected: XCircle,
};

export default function Dashboard() {
  const { user, isAuthenticated, isLoading: authLoading } = useAuth();

  const [orders, setOrders] = useState<OrderData[]>([]);
  const [walletBalance, setWalletBalance] = useState(0);
  const [coinBalance, setCoinBalance] = useState(0);
  const [networkCount, setNetworkCount] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  async function loadDashboardData() {
    if (!user?.id) return;
    setIsLoading(true);
    setError(null);
    try {
      const [ordersData, rupees, coins, profile, members] = await Promise.all([
        OrdersService.getByUser(user.id).catch((err) => {
          console.error("Orders fetch error:", err);
          if (err?.message?.includes("index")) {
            throw new Error("Firebase requires a database index for this query. Please check your Firebase console for index creation links.");
          }
          return [];
        }),
        WalletService.getRupeeBalance(user.id).catch(() => 0),
        WalletService.getBalance(user.id).catch(() => 0),
        UsersService.getById(user.id).catch(() => null),
        MyNetwork.getMembers(user.id).catch(() => []),
      ]);
      setOrders(ordersData);
      setWalletBalance(rupees);
      setCoinBalance(coins);
      let total = members.length;
      if (profile?.uniqueId) {
        const dl = await UsersService.getByReferredBy(profile.uniqueId).catch(() => []);
        total += dl.length;
      }
      setNetworkCount(total);
    } catch (err: any) {
      console.error("Dashboard data error:", err);
      setError(err?.message || "Failed to load dashboard data. Please check your Firebase connection.");
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    if (user?.id) {
      loadDashboardData();
    } else if (!authLoading) {
      setIsLoading(false);
    }
  }, [user?.id, authLoading]);

  if (authLoading) {
    return (
      <div className="space-y-8 p-1" data-testid="page-dashboard">
        <Skeleton className="h-8 w-48" />
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Card key={i}><CardContent className="p-6"><Skeleton className="h-16 w-full" /></CardContent></Card>
          ))}
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center px-4" data-testid="page-dashboard">
        <div className="bg-white dark:bg-[#111827] rounded-2xl border border-gray-200 dark:border-white/[0.06] shadow-sm dark:shadow-xl w-full max-w-md">
          <div className="flex flex-col items-center py-12 px-6 text-center">
            <div className="mb-4 rounded-2xl bg-gradient-to-br from-teal-500 to-cyan-600 p-4 shadow-lg shadow-teal-500/20">
              <LogIn className="h-8 w-8 text-white" />
            </div>
            <h2 className="text-xl font-bold text-gray-800 dark:text-white">Login Required</h2>
            <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">Please log in to access your dashboard</p>
            <Link href="/auth">
              <Button className="mt-6 bg-gradient-to-r from-teal-500 to-cyan-600 hover:from-teal-600 hover:to-cyan-700 text-white border-0 rounded-xl shadow-lg shadow-teal-500/20 px-8" data-testid="button-login-prompt">
                Login / Sign Up
              </Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const allOrders = orders;
  const pending = allOrders.filter((o) => o.status === "pending").length;
  const inProgress = allOrders.filter((o) => o.status === "in_progress" || o.status === "accepted").length;
  const completed = allOrders.filter((o) => o.status === "completed").length;
  const cancelled = allOrders.filter((o) => o.status === "cancelled" || o.status === "rejected").length;

  const orderStatCards = [
    { title: "Total Orders", value: allOrders.length, icon: ShoppingCart, iconBg: "bg-teal-100 dark:bg-teal-500/10", iconColor: "text-teal-600 dark:text-teal-400" },
    { title: "Pending", value: pending, icon: Clock, iconBg: "bg-amber-100 dark:bg-amber-500/10", iconColor: "text-amber-600 dark:text-amber-400" },
    { title: "In Progress", value: inProgress, icon: TrendingUp, iconBg: "bg-blue-100 dark:bg-blue-500/10", iconColor: "text-blue-600 dark:text-blue-400" },
    { title: "Completed", value: completed, icon: CheckCircle2, iconBg: "bg-green-100 dark:bg-green-500/10", iconColor: "text-green-600 dark:text-green-400" },
  ];

  const quickLinks = [
    { label: "Browse Services", description: "Explore our digital services", href: "/dashboard/services", icon: Briefcase, iconBg: "bg-teal-100 dark:bg-teal-500/10", iconColor: "text-teal-600 dark:text-teal-400", glowClass: "glow-teal", testId: "button-quick-services" },
    { label: "My Wallet", description: "Check balance & transactions", href: "/dashboard/wallet", icon: Wallet, iconBg: "bg-blue-100 dark:bg-blue-500/10", iconColor: "text-blue-600 dark:text-blue-400", glowClass: "glow-blue", testId: "button-quick-wallet" },
    { label: "Chat Support", description: "Get help from our team", href: "/dashboard/chat", icon: Headphones, iconBg: "bg-purple-100 dark:bg-purple-500/10", iconColor: "text-purple-600 dark:text-purple-400", glowClass: "glow-purple", testId: "button-quick-support" },
    { label: "My Network", description: "Referrals & invite rewards", href: "/dashboard/invite", icon: Users, iconBg: "bg-amber-100 dark:bg-amber-500/10", iconColor: "text-amber-600 dark:text-amber-400", glowClass: "glow-amber", testId: "button-quick-invite" },
  ];

  return (
    <div className="space-y-8 dark-page-bg min-h-full" data-testid="page-dashboard">

      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Sparkles className="h-5 w-5 text-teal-500" />
            <h1 className="text-2xl font-bold tracking-tight text-gray-800 dark:text-white" data-testid="text-dashboard-title">
              Welcome back, {user?.name || "User"}
            </h1>
          </div>
          <p className="text-gray-500 dark:text-gray-400 text-sm">Here's an overview of your activity and recent orders.</p>
        </div>
        <Link href="/dashboard/services">
          <Button className="bg-gradient-to-r from-teal-500 to-cyan-600 hover:from-teal-600 hover:to-cyan-700 text-white border-0 rounded-xl shadow-md shadow-teal-500/15 dark:shadow-teal-500/25 gap-2 hover:shadow-lg hover:shadow-teal-500/20 dark:hover:shadow-teal-500/30 transition-all" data-testid="button-explore-services-dash">
            <Briefcase className="h-4 w-4" />
            Explore Services
          </Button>
        </Link>
      </div>

      {error && (
        <div className="bg-white dark:bg-[#111827] rounded-2xl border border-red-200 dark:border-red-500/20 shadow-sm p-5 flex items-start gap-3">
          <div className="rounded-xl bg-red-100 dark:bg-red-500/10 p-2">
            <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0" />
          </div>
          <div className="flex-1">
            <p className="text-sm text-red-700 dark:text-red-400 font-medium">Something went wrong</p>
            <p className="text-xs text-red-600/80 dark:text-red-400/60 mt-0.5">{error}</p>
            <Button variant="outline" size="sm" className="mt-2 gap-1.5 rounded-xl dark:border-white/10 dark:hover:bg-white/[0.04]" onClick={loadDashboardData} data-testid="button-retry">
              <RefreshCw className="w-3.5 h-3.5" /> Retry
            </Button>
          </div>
        </div>
      )}

      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-teal-500 to-teal-700 dark:from-teal-600/80 dark:to-teal-800/90 text-white p-6 shadow-sm hover:shadow-md dark:hover:shadow-lg transition-all hover:scale-[1.02] border border-teal-400/30 dark:border-teal-400/20 glow-teal dark-card-hover" data-testid="card-wallet-balance">
          <div className="absolute top-0 right-0 w-28 h-28 bg-white/10 rounded-full -translate-y-8 translate-x-8" />
          <div className="absolute bottom-0 left-0 w-16 h-16 bg-white/[0.05] rounded-full translate-y-6 -translate-x-4" />
          <div className="relative">
            <div className="flex items-center justify-between gap-2">
              <p className="text-sm font-medium text-teal-100">Wallet Balance</p>
              <div className="rounded-xl p-2.5 bg-white/20 backdrop-blur-sm">
                <IndianRupee className="h-4 w-4" />
              </div>
            </div>
            <p className="mt-3 text-3xl font-bold tracking-tight">
              {isLoading ? "..." : `₹${walletBalance.toLocaleString("en-IN")}`}
            </p>
            <div className="mt-3 flex items-center gap-1 text-xs text-teal-200">
              <ArrowUpRight className="h-3 w-3" />
              <span>Available balance</span>
            </div>
          </div>
        </div>

        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-amber-500 to-orange-600 dark:from-amber-500/80 dark:to-orange-700/90 text-white p-6 shadow-sm hover:shadow-md dark:hover:shadow-lg transition-all hover:scale-[1.02] border border-amber-400/30 dark:border-amber-400/20 glow-amber dark-card-hover" data-testid="card-coin-balance">
          <div className="absolute top-0 right-0 w-28 h-28 bg-white/10 rounded-full -translate-y-8 translate-x-8" />
          <div className="absolute bottom-0 left-0 w-16 h-16 bg-white/[0.05] rounded-full translate-y-6 -translate-x-4" />
          <div className="relative">
            <div className="flex items-center justify-between gap-2">
              <p className="text-sm font-medium text-amber-100">Coins</p>
              <div className="rounded-xl p-2.5 bg-white/20 backdrop-blur-sm">
                <Coins className="h-4 w-4" />
              </div>
            </div>
            <p className="mt-3 text-3xl font-bold tracking-tight">
              {isLoading ? "..." : coinBalance.toLocaleString("en-IN")}
            </p>
            <div className="mt-3 flex items-center gap-1 text-xs text-amber-200">
              <ArrowUpRight className="h-3 w-3" />
              <span>Referral coins</span>
            </div>
          </div>
        </div>

        <div className="relative overflow-hidden rounded-2xl bg-white dark:bg-[#111827] p-6 shadow-sm hover:shadow-md transition-all hover:scale-[1.02] border border-gray-200 dark:border-white/[0.06] glow-blue dark-card-hover" data-testid="card-total-orders">
          <div className="flex items-center justify-between gap-2">
            <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Total Orders</p>
            <div className="rounded-xl p-2.5 bg-blue-100 dark:bg-blue-500/10">
              <ShoppingCart className="h-4 w-4 text-blue-600 dark:text-blue-400" />
            </div>
          </div>
          <p className="mt-3 text-3xl font-bold tracking-tight text-gray-800 dark:text-white">
            {isLoading ? "..." : allOrders.length}
          </p>
          <div className="mt-3 flex items-center gap-1 text-xs text-gray-500 dark:text-gray-500">
            <BarChart3 className="h-3 w-3" />
            <span>All time orders</span>
          </div>
        </div>

        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-purple-500 to-indigo-700 dark:from-purple-500/80 dark:to-indigo-800/90 text-white p-6 shadow-sm hover:shadow-md dark:hover:shadow-lg transition-all hover:scale-[1.02] border border-purple-400/30 dark:border-purple-400/20 glow-purple dark-card-hover" data-testid="card-network">
          <div className="absolute top-0 right-0 w-28 h-28 bg-white/10 rounded-full -translate-y-8 translate-x-8" />
          <div className="absolute bottom-0 left-0 w-16 h-16 bg-white/[0.05] rounded-full translate-y-6 -translate-x-4" />
          <div className="relative">
            <div className="flex items-center justify-between gap-2">
              <p className="text-sm font-medium text-purple-100">My Network</p>
              <div className="rounded-xl p-2.5 bg-white/20 backdrop-blur-sm">
                <Users className="h-4 w-4" />
              </div>
            </div>
            <p className="mt-3 text-3xl font-bold tracking-tight">
              {isLoading ? "..." : networkCount}
            </p>
            <div className="mt-3 flex items-center gap-1 text-xs text-purple-200">
              <ArrowUpRight className="h-3 w-3" />
              <span>Referral network</span>
            </div>
          </div>
        </div>
      </div>

      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {isLoading
          ? Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="bg-white dark:bg-[#111827] rounded-2xl border border-gray-200 dark:border-white/[0.06] p-6">
                <Skeleton className="h-16 w-full" />
              </div>
            ))
          : orderStatCards.map((stat) => (
              <div
                key={stat.title}
                className="bg-white dark:bg-[#111827] rounded-2xl border border-gray-200 dark:border-white/[0.06] p-6 shadow-sm hover:shadow-md transition-all hover:scale-[1.02] dark-card-hover"
                data-testid={`card-stat-${stat.title.toLowerCase().replace(/\s+/g, '-')}`}
              >
                <div className="flex items-center justify-between gap-2">
                  <p className="text-sm font-medium text-gray-500 dark:text-gray-400">{stat.title}</p>
                  <div className={`rounded-xl p-2.5 ${stat.iconBg}`}>
                    <stat.icon className={`h-4 w-4 ${stat.iconColor}`} />
                  </div>
                </div>
                <p className="mt-3 text-3xl font-bold tracking-tight text-gray-800 dark:text-white">{stat.value}</p>
              </div>
            ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 bg-white dark:bg-[#111827] rounded-2xl border border-gray-200 dark:border-white/[0.06] shadow-sm overflow-hidden">
          <div className="flex items-center justify-between gap-2 px-6 py-5 border-b border-gray-200 dark:border-white/[0.06]">
            <div className="flex items-center gap-2.5">
              <div className="rounded-lg p-1.5 bg-teal-100 dark:bg-teal-500/10">
                <FileText className="h-3.5 w-3.5 text-teal-600 dark:text-teal-400" />
              </div>
              <h3 className="text-base font-semibold text-gray-800 dark:text-white">Recent Orders</h3>
            </div>
            <Link href="/dashboard/orders">
              <Button variant="ghost" size="sm" className="text-teal-600 dark:text-teal-400 hover:text-teal-700 hover:bg-teal-50 dark:hover:bg-teal-500/10 gap-1 rounded-xl" data-testid="button-view-all-orders">
                View All
                <ArrowRight className="h-3.5 w-3.5" />
              </Button>
            </Link>
          </div>
          <div className="px-6 py-5">
            {isLoading ? (
              <div className="space-y-3">
                {Array.from({ length: 3 }).map((_, i) => (
                  <Skeleton key={i} className="h-14 w-full rounded-xl" />
                ))}
              </div>
            ) : allOrders.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="text-xs text-gray-500 dark:text-gray-500 border-b border-gray-100 dark:border-white/[0.06]">
                      <th className="text-left py-3 px-3 font-medium">Service</th>
                      <th className="text-left py-3 px-3 font-medium hidden sm:table-cell">Plan</th>
                      <th className="text-right py-3 px-3 font-medium">Amount</th>
                      <th className="text-right py-3 px-3 font-medium">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {allOrders.slice(0, 5).map((order) => {
                      const StatusIcon = statusIcons[order.status || "pending"] || Clock;
                      return (
                        <Link key={order.id} href={`/dashboard/order-detail?id=${order.id}`}>
                          <tr className="border-b border-gray-100 dark:border-white/[0.04] last:border-b-0 hover:bg-gray-50 dark:hover:bg-white/[0.02] transition-colors cursor-pointer group" data-testid={`row-order-${order.id}`}>
                            <td className="py-4 px-3">
                              <span className="text-sm font-medium text-gray-800 dark:text-gray-200 group-hover:text-teal-600 dark:group-hover:text-teal-400 transition-colors">{order.service_name}</span>
                            </td>
                            <td className="py-4 px-3 hidden sm:table-cell">
                              <span className="text-xs text-gray-500 dark:text-gray-500">{order.plan}</span>
                            </td>
                            <td className="py-4 px-3 text-right">
                              <span className="text-sm font-semibold text-gray-800 dark:text-gray-200">₹{Number(order.price).toLocaleString("en-IN")}</span>
                            </td>
                            <td className="py-4 px-3 text-right">
                              <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium ${statusColors[order.status || "pending"] || "bg-gray-100 text-gray-600"}`}>
                                <StatusIcon className="h-3 w-3" />
                                {(order.status || "pending").replace("_", " ")}
                              </span>
                            </td>
                          </tr>
                        </Link>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="py-12 text-center">
                <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-gray-100 dark:bg-white/[0.04]">
                  <ShoppingCart className="h-7 w-7 text-gray-400 dark:text-gray-500" />
                </div>
                <p className="font-medium text-gray-800 dark:text-white">No orders yet</p>
                <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                  Start by exploring our services!
                </p>
                <Link href="/dashboard/services">
                  <Button variant="outline" size="sm" className="mt-4 rounded-xl gap-1.5 border-gray-200 dark:border-white/10 dark:hover:bg-white/[0.04]">
                    Browse Services <ArrowRight className="h-3.5 w-3.5" />
                  </Button>
                </Link>
              </div>
            )}
          </div>
        </div>

        <div className="bg-white dark:bg-[#111827] rounded-2xl border border-gray-200 dark:border-white/[0.06] shadow-sm overflow-hidden">
          <div className="flex items-center gap-2.5 px-6 py-5 border-b border-gray-200 dark:border-white/[0.06]">
            <div className="rounded-lg p-1.5 bg-purple-100 dark:bg-purple-500/10">
              <Sparkles className="h-3.5 w-3.5 text-purple-600 dark:text-purple-400" />
            </div>
            <h3 className="text-base font-semibold text-gray-800 dark:text-white">Quick Links</h3>
          </div>
          <div className="p-4 space-y-2">
            {quickLinks.map((link) => (
              <Link key={link.label} href={link.href}>
                <div
                  className={`flex items-center gap-3.5 p-3.5 rounded-xl border border-gray-100 dark:border-white/[0.04] bg-white dark:bg-white/[0.02] hover:bg-gray-50 dark:hover:bg-white/[0.04] hover:border-gray-200 dark:hover:border-white/[0.08] hover:shadow-sm transition-all cursor-pointer group dark-card-hover ${link.glowClass}`}
                  data-testid={link.testId}
                >
                  <div className={`rounded-xl p-2.5 ${link.iconBg} group-hover:scale-105 transition-transform`}>
                    <link.icon className={`h-4 w-4 ${link.iconColor}`} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <span className="text-sm font-medium text-gray-800 dark:text-gray-200 block">{link.label}</span>
                    <span className="text-xs text-gray-500 dark:text-gray-500 block">{link.description}</span>
                  </div>
                  <ArrowRight className="h-4 w-4 text-gray-400 dark:text-gray-600 group-hover:text-teal-500 dark:group-hover:text-teal-400 group-hover:translate-x-0.5 transition-all flex-shrink-0" />
                </div>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
