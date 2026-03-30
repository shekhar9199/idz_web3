import React from "react";
import {
  LayoutDashboard,
  ShoppingCart,
  Wallet,
  Briefcase,
  Repeat,
  Users,
  MessageCircle,
  Bell,
  User,
  Activity,
  CreditCard,
  Coins,
  ArrowRight,
  TrendingUp,
  Package,
  CheckCircle2,
  Clock
} from "lucide-react";

export default function MidnightPro() {
  const navItems = [
    { icon: LayoutDashboard, label: "Dashboard", active: true },
    { icon: ShoppingCart, label: "Orders" },
    { icon: Wallet, label: "Wallet" },
    { icon: Briefcase, label: "Services" },
    { icon: Repeat, label: "Subscriptions" },
    { icon: Users, label: "My Network" },
    { icon: MessageCircle, label: "Chat Support" },
    { icon: Bell, label: "Notifications" },
    { icon: User, label: "Profile" },
  ];

  const recentOrders = [
    { id: "ORD-7392", service: "Website Development", status: "Completed", date: "Today, 10:45 AM", amount: "₹15,000", icon: CheckCircle2, statusColor: "text-emerald-400" },
    { id: "ORD-7391", service: "SEO Optimization", status: "In Progress", date: "Yesterday, 2:30 PM", amount: "₹5,500", icon: Activity, statusColor: "text-blue-400" },
    { id: "ORD-7390", service: "Logo Design", status: "Pending", date: "Oct 24, 2023", amount: "₹2,000", icon: Clock, statusColor: "text-amber-400" },
  ];

  const quickActions = [
    { label: "New Order", icon: ShoppingCart },
    { label: "Add Funds", icon: Wallet },
    { label: "Invite Friends", icon: Users },
    { label: "Support Ticket", icon: MessageCircle },
  ];

  return (
    <div className="min-h-screen flex bg-slate-900 text-slate-300 font-sans selection:bg-blue-500/30">
      {/* Sidebar */}
      <aside className="w-[220px] bg-[#0b1120] border-r border-white/5 flex flex-col shrink-0">
        <div className="p-6">
          <div className="flex items-center gap-3 text-blue-500">
            <div className="w-8 h-8 rounded-lg bg-blue-500/10 flex items-center justify-center border border-blue-500/20 shadow-[0_0_15px_rgba(59,130,246,0.15)]">
              <Activity className="w-5 h-5" />
            </div>
            <span className="font-bold text-lg tracking-tight text-white">IDZ Digital</span>
          </div>
        </div>

        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          {navItems.map((item, index) => {
            const Icon = item.icon;
            return (
              <button
                key={index}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 group relative ${
                  item.active
                    ? "text-blue-400 bg-blue-500/10"
                    : "text-slate-400 hover:text-slate-200 hover:bg-white/5"
                }`}
              >
                {item.active && (
                  <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-5 bg-blue-500 rounded-r-full shadow-[0_0_10px_rgba(59,130,246,0.5)]" />
                )}
                <Icon className={`w-5 h-5 transition-colors ${item.active ? "text-blue-500" : "text-slate-500 group-hover:text-slate-300"}`} />
                {item.label}
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-white/5">
          <div className="flex items-center gap-3 px-3 py-2 rounded-lg bg-white/5 backdrop-blur-sm border border-white/5 hover:bg-white/10 transition-colors cursor-pointer">
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-cyan-400 p-[1px]">
              <div className="w-full h-full rounded-full bg-slate-900 flex items-center justify-center">
                <span className="text-xs font-bold text-white">SK</span>
              </div>
            </div>
            <div className="flex flex-col flex-1 overflow-hidden">
              <span className="text-sm font-medium text-white truncate">Shekhar</span>
              <span className="text-xs text-slate-500 truncate">Pro Member</span>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0 overflow-y-auto">
        {/* Header */}
        <header className="h-20 flex items-center justify-between px-8 border-b border-white/5 bg-slate-900/50 backdrop-blur-md sticky top-0 z-10">
          <div>
            <h1 className="text-2xl font-semibold text-white tracking-tight">Welcome back, Shekhar</h1>
            <p className="text-sm text-slate-400 mt-1">Here's what's happening with your services today.</p>
          </div>
          <div className="flex items-center gap-4">
            <button className="relative p-2 rounded-full text-slate-400 hover:text-white hover:bg-white/5 transition-colors">
              <Bell className="w-5 h-5" />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-blue-500 shadow-[0_0_8px_rgba(59,130,246,0.8)]" />
            </button>
            <button className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white text-sm font-medium rounded-lg shadow-[0_0_15px_rgba(37,99,235,0.4)] transition-all flex items-center gap-2">
              <span className="hidden sm:inline">New Service</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </header>

        {/* Dashboard Content */}
        <div className="p-8 space-y-8 max-w-7xl mx-auto w-full">
          {/* Stats Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="bg-slate-800 rounded-2xl p-6 border border-white/5 hover:border-blue-500/30 transition-colors group relative overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/5 rounded-full blur-3xl -mr-10 -mt-10 transition-opacity group-hover:bg-blue-500/10" />
              <div className="flex items-center justify-between mb-4">
                <span className="text-slate-400 text-sm font-medium">Total Orders</span>
                <div className="w-10 h-10 rounded-xl bg-blue-500/10 flex items-center justify-center">
                  <Package className="w-5 h-5 text-blue-400" />
                </div>
              </div>
              <div className="flex items-baseline gap-2">
                <span className="text-3xl font-bold text-white tracking-tight">23</span>
                <span className="text-emerald-400 text-xs font-medium flex items-center">
                  <TrendingUp className="w-3 h-3 mr-1" /> +12%
                </span>
              </div>
            </div>

            <div className="bg-slate-800 rounded-2xl p-6 border border-white/5 hover:border-cyan-500/30 transition-colors group relative overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-cyan-500/5 rounded-full blur-3xl -mr-10 -mt-10 transition-opacity group-hover:bg-cyan-500/10" />
              <div className="flex items-center justify-between mb-4">
                <span className="text-slate-400 text-sm font-medium">Wallet Balance</span>
                <div className="w-10 h-10 rounded-xl bg-cyan-500/10 flex items-center justify-center">
                  <CreditCard className="w-5 h-5 text-cyan-400" />
                </div>
              </div>
              <div className="flex items-baseline gap-2">
                <span className="text-3xl font-bold text-white tracking-tight">₹2,450</span>
              </div>
            </div>

            <div className="bg-slate-800 rounded-2xl p-6 border border-white/5 hover:border-amber-500/30 transition-colors group relative overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-amber-500/5 rounded-full blur-3xl -mr-10 -mt-10 transition-opacity group-hover:bg-amber-500/10" />
              <div className="flex items-center justify-between mb-4">
                <span className="text-slate-400 text-sm font-medium">Coins Balance</span>
                <div className="w-10 h-10 rounded-xl bg-amber-500/10 flex items-center justify-center">
                  <Coins className="w-5 h-5 text-amber-400" />
                </div>
              </div>
              <div className="flex items-baseline gap-2">
                <span className="text-3xl font-bold text-white tracking-tight">1,280</span>
                <span className="text-amber-400 text-xs font-medium">coins</span>
              </div>
            </div>

            <div className="bg-slate-800 rounded-2xl p-6 border border-white/5 hover:border-indigo-500/30 transition-colors group relative overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/5 rounded-full blur-3xl -mr-10 -mt-10 transition-opacity group-hover:bg-indigo-500/10" />
              <div className="flex items-center justify-between mb-4">
                <span className="text-slate-400 text-sm font-medium">Network</span>
                <div className="w-10 h-10 rounded-xl bg-indigo-500/10 flex items-center justify-center">
                  <Users className="w-5 h-5 text-indigo-400" />
                </div>
              </div>
              <div className="flex items-baseline gap-2">
                <span className="text-3xl font-bold text-white tracking-tight">15</span>
                <span className="text-slate-400 text-xs font-medium">members</span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Recent Orders */}
            <div className="lg:col-span-2 space-y-6">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-semibold text-white">Recent Orders</h2>
                <button className="text-sm text-blue-400 hover:text-blue-300 transition-colors font-medium">View All</button>
              </div>
              <div className="bg-slate-800 rounded-2xl border border-white/5 overflow-hidden">
                <div className="divide-y divide-white/5">
                  {recentOrders.map((order, i) => (
                    <div key={i} className="p-5 flex items-center hover:bg-white/[0.02] transition-colors">
                      <div className="flex-1 flex items-center gap-4">
                        <div className="w-12 h-12 rounded-xl bg-slate-900 border border-white/5 flex items-center justify-center">
                          <order.icon className={`w-5 h-5 ${order.statusColor}`} />
                        </div>
                        <div>
                          <p className="text-sm font-medium text-white">{order.service}</p>
                          <p className="text-xs text-slate-500 mt-1">{order.id} • {order.date}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-6">
                        <div className="text-right">
                          <p className="text-sm font-semibold text-white">{order.amount}</p>
                          <p className={`text-xs font-medium mt-1 ${order.statusColor}`}>{order.status}</p>
                        </div>
                        <button className="w-8 h-8 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 flex items-center justify-center transition-colors">
                          <ArrowRight className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Quick Actions */}
            <div className="space-y-6">
              <h2 className="text-lg font-semibold text-white">Quick Actions</h2>
              <div className="grid grid-cols-2 gap-4">
                {quickActions.map((action, i) => (
                  <button 
                    key={i} 
                    className="p-4 bg-white/[0.03] hover:bg-white/[0.08] backdrop-blur-md border border-white/5 rounded-2xl flex flex-col items-center justify-center gap-3 transition-all duration-300 hover:-translate-y-1 hover:border-blue-500/30 group"
                  >
                    <div className="w-10 h-10 rounded-full bg-slate-800 border border-white/5 flex items-center justify-center group-hover:scale-110 transition-transform duration-300 shadow-lg">
                      <action.icon className="w-5 h-5 text-blue-400" />
                    </div>
                    <span className="text-sm font-medium text-slate-300 group-hover:text-white transition-colors">{action.label}</span>
                  </button>
                ))}
              </div>
              
              <div className="mt-6 p-6 bg-gradient-to-br from-blue-900/40 to-slate-900 border border-blue-500/20 rounded-2xl relative overflow-hidden">
                <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/20 blur-3xl -mr-10 -mt-10" />
                <h3 className="text-white font-semibold mb-2 relative z-10">Pro Subscription</h3>
                <p className="text-sm text-blue-200/70 mb-4 relative z-10">Get 20% off on all services and priority support.</p>
                <button className="w-full py-2.5 bg-blue-500 hover:bg-blue-400 text-white text-sm font-medium rounded-xl shadow-[0_0_15px_rgba(59,130,246,0.3)] transition-colors relative z-10">
                  Upgrade Now
                </button>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
