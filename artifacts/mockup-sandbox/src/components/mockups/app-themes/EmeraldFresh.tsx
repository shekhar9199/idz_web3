import React from 'react';
import { 
  LayoutDashboard, 
  ShoppingCart, 
  Wallet, 
  Briefcase, 
  RefreshCw, 
  Users, 
  MessageSquare, 
  Bell, 
  User,
  Search,
  Plus,
  ArrowRight,
  TrendingUp,
  CreditCard,
  Coins,
  MoreVertical,
  CheckCircle2,
  Clock,
  ExternalLink
} from 'lucide-react';

export default function EmeraldFresh() {
  return (
    <div className="flex min-h-screen bg-[#fdfcf8] font-sans text-stone-800">
      {/* Sidebar */}
      <aside className="w-64 bg-white border-r border-emerald-100 flex flex-col shrink-0 relative hidden md:flex">
        {/* Accent border */}
        <div className="absolute left-0 top-0 bottom-0 w-1 bg-emerald-500"></div>
        
        <div className="p-6">
          <div className="flex items-center gap-2 text-emerald-700 font-bold text-xl tracking-tight">
            <div className="w-8 h-8 rounded-lg bg-emerald-600 flex items-center justify-center text-white">
              <span className="text-sm">IDZ</span>
            </div>
            Digital Services
          </div>
        </div>

        <nav className="flex-1 px-4 space-y-1 overflow-y-auto mt-2">
          <NavItem icon={<LayoutDashboard size={20} />} label="Dashboard" active />
          <NavItem icon={<ShoppingCart size={20} />} label="Orders" />
          <NavItem icon={<Wallet size={20} />} label="Wallet" />
          <NavItem icon={<Briefcase size={20} />} label="Services" />
          <NavItem icon={<RefreshCw size={20} />} label="Subscriptions" />
          <NavItem icon={<Users size={20} />} label="My Network" />
          <NavItem icon={<MessageSquare size={20} />} label="Chat Support" badge="3" />
          <NavItem icon={<Bell size={20} />} label="Notifications" />
          <NavItem icon={<User size={20} />} label="Profile" />
        </nav>

        <div className="p-4 m-4 rounded-xl bg-emerald-50 border border-emerald-100">
          <h4 className="text-sm font-semibold text-emerald-900 mb-1">Need help?</h4>
          <p className="text-xs text-emerald-700/80 mb-3">Our support team is available 24/7.</p>
          <button className="w-full text-sm font-medium text-emerald-700 bg-white border border-emerald-200 py-2 rounded-lg hover:bg-emerald-50 transition-colors">
            Contact Support
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col max-w-7xl mx-auto w-full">
        {/* Header */}
        <header className="h-20 px-8 flex items-center justify-between border-b border-emerald-100/50 bg-[#fdfcf8]/80 backdrop-blur-sm sticky top-0 z-10">
          <div>
            <h1 className="text-2xl font-bold text-emerald-950">Welcome back, Shekhar</h1>
            <p className="text-stone-500 text-sm mt-0.5">Here's what's happening with your services today.</p>
          </div>
          <div className="flex items-center gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400" size={18} />
              <input 
                type="text" 
                placeholder="Search services..." 
                className="pl-10 pr-4 py-2 rounded-full border border-stone-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 w-64 transition-all"
              />
            </div>
            <button className="bg-orange-500 hover:bg-orange-600 text-white px-4 py-2 rounded-full text-sm font-medium flex items-center gap-2 shadow-sm shadow-orange-500/20 transition-all">
              <Plus size={18} />
              New Order
            </button>
          </div>
        </header>

        {/* Dashboard Content */}
        <div className="p-8 space-y-8 overflow-y-auto">
          {/* Stat Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <StatCard 
              title="Total Orders" 
              value="23" 
              trend="+12% this month"
              icon={<ShoppingCart size={24} />}
              color="emerald"
            />
            <StatCard 
              title="Wallet Balance" 
              value="₹2,450" 
              trend="Updated just now"
              icon={<Wallet size={24} />}
              color="emerald"
            />
            <StatCard 
              title="Coins Balance" 
              value="1,280" 
              trend="+150 from referrals"
              icon={<Coins size={24} />}
              color="orange"
            />
            <StatCard 
              title="Network" 
              value="15" 
              trend="3 active today"
              icon={<Users size={24} />}
              color="emerald"
            />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Recent Orders List */}
            <div className="lg:col-span-2 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-bold text-emerald-950">Recent Orders</h2>
                <button className="text-sm font-medium text-emerald-600 hover:text-emerald-700 flex items-center gap-1">
                  View all <ArrowRight size={16} />
                </button>
              </div>
              
              <div className="bg-white rounded-2xl border border-emerald-100 shadow-[0_4px_20px_-4px_rgba(16,185,129,0.05)] overflow-hidden">
                <div className="divide-y divide-emerald-50">
                  <OrderRow 
                    id="ORD-2023-8942" 
                    service="Facebook Ad Account Setup" 
                    date="Today, 2:45 PM" 
                    status="completed" 
                    amount="₹850" 
                  />
                  <OrderRow 
                    id="ORD-2023-8941" 
                    service="WhatsApp API Integration" 
                    date="Yesterday, 11:20 AM" 
                    status="in-progress" 
                    amount="₹1,200" 
                  />
                  <OrderRow 
                    id="ORD-2023-8938" 
                    service="Instagram Verification Profile" 
                    date="Oct 12, 2023" 
                    status="completed" 
                    amount="₹400" 
                  />
                </div>
              </div>
            </div>

            {/* Quick Actions */}
            <div className="space-y-4">
              <h2 className="text-lg font-bold text-emerald-950">Quick Actions</h2>
              <div className="bg-white rounded-2xl border border-emerald-100 shadow-[0_4px_20px_-4px_rgba(16,185,129,0.05)] p-5 space-y-3">
                <QuickAction icon={<CreditCard size={20} />} label="Add Money to Wallet" desc="Top up via UPI or Card" color="emerald" />
                <QuickAction icon={<Briefcase size={20} />} label="Browse Services" desc="Explore new digital tools" color="emerald" />
                <QuickAction icon={<Users size={20} />} label="Invite Friends" desc="Earn coins for referrals" color="orange" />
              </div>

              {/* Promo Banner */}
              <div className="mt-6 bg-gradient-to-br from-emerald-600 to-emerald-800 rounded-2xl p-6 text-white relative overflow-hidden">
                <div className="absolute -right-6 -top-6 w-24 h-24 bg-white/10 rounded-full blur-2xl"></div>
                <div className="absolute -left-6 -bottom-6 w-32 h-32 bg-emerald-400/20 rounded-full blur-3xl"></div>
                <h3 className="font-bold text-lg mb-2 relative z-10">Premium Subscription</h3>
                <p className="text-emerald-100 text-sm mb-4 relative z-10">Get 20% off on all services and priority 24/7 support.</p>
                <button className="bg-white text-emerald-800 px-4 py-2 rounded-lg text-sm font-semibold shadow-sm w-full relative z-10 hover:bg-emerald-50 transition-colors">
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

function NavItem({ icon, label, active, badge }: { icon: React.ReactNode, label: string, active?: boolean, badge?: string }) {
  return (
    <a 
      href="#" 
      className={`flex items-center justify-between px-3 py-2.5 rounded-xl cursor-pointer transition-all ${
        active 
          ? 'bg-emerald-600 text-white font-medium shadow-md shadow-emerald-600/20' 
          : 'text-stone-600 hover:bg-emerald-50 hover:text-emerald-800'
      }`}
    >
      <div className="flex items-center gap-3">
        <div className={active ? "text-white" : "text-emerald-600"}>
          {icon}
        </div>
        <span className="text-sm">{label}</span>
      </div>
      {badge && (
        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
          active ? 'bg-white text-emerald-600' : 'bg-orange-500 text-white'
        }`}>
          {badge}
        </span>
      )}
    </a>
  );
}

function StatCard({ title, value, trend, icon, color }: { title: string, value: string, trend: string, icon: React.ReactNode, color: 'emerald' | 'orange' }) {
  const isEmerald = color === 'emerald';
  
  return (
    <div className="bg-white p-6 rounded-2xl border border-emerald-100 shadow-[0_4px_20px_-4px_rgba(16,185,129,0.05)] relative overflow-hidden group">
      <div className={`absolute top-0 right-0 w-24 h-24 rounded-bl-full -mr-8 -mt-8 transition-transform group-hover:scale-110 ${
        isEmerald ? 'bg-emerald-50/50' : 'bg-orange-50/50'
      }`}></div>
      
      <div className="flex justify-between items-start relative z-10">
        <div>
          <p className="text-sm font-medium text-stone-500 mb-1">{title}</p>
          <h3 className="text-2xl font-bold text-emerald-950">{value}</h3>
        </div>
        <div className={`p-3 rounded-xl ${
          isEmerald ? 'bg-emerald-100/50 text-emerald-600' : 'bg-orange-100/50 text-orange-600'
        }`}>
          {icon}
        </div>
      </div>
      <div className="mt-4 flex items-center gap-1.5 text-sm">
        <TrendingUp size={14} className={isEmerald ? "text-emerald-500" : "text-orange-500"} />
        <span className="text-stone-500">{trend}</span>
      </div>
    </div>
  );
}

function OrderRow({ id, service, date, status, amount }: { id: string, service: string, date: string, status: 'completed' | 'in-progress', amount: string }) {
  const isCompleted = status === 'completed';
  
  return (
    <div className="p-4 hover:bg-stone-50/50 transition-colors flex items-center justify-between group cursor-pointer">
      <div className="flex items-center gap-4">
        <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
          isCompleted ? 'bg-emerald-100/50 text-emerald-600' : 'bg-amber-100/50 text-amber-600'
        }`}>
          {isCompleted ? <CheckCircle2 size={20} /> : <Clock size={20} />}
        </div>
        <div>
          <h4 className="font-semibold text-emerald-950 text-sm group-hover:text-emerald-700 transition-colors">{service}</h4>
          <div className="flex items-center gap-2 text-xs text-stone-500 mt-1">
            <span>{id}</span>
            <span className="w-1 h-1 rounded-full bg-stone-300"></span>
            <span>{date}</span>
          </div>
        </div>
      </div>
      <div className="flex items-center gap-6">
        <div className="text-right">
          <p className="font-bold text-stone-800 text-sm">{amount}</p>
          <span className={`text-[10px] font-medium px-2 py-0.5 rounded-full mt-1 inline-block ${
            isCompleted ? 'bg-emerald-50 text-emerald-700 border border-emerald-200/50' : 'bg-amber-50 text-amber-700 border border-amber-200/50'
          }`}>
            {isCompleted ? 'Completed' : 'In Progress'}
          </span>
        </div>
        <button className="text-stone-400 hover:text-emerald-600 opacity-0 group-hover:opacity-100 transition-all">
          <MoreVertical size={20} />
        </button>
      </div>
    </div>
  );
}

function QuickAction({ icon, label, desc, color }: { icon: React.ReactNode, label: string, desc: string, color: 'emerald' | 'orange' }) {
  const isEmerald = color === 'emerald';
  
  return (
    <button className="w-full flex items-center gap-4 p-3 rounded-xl hover:bg-stone-50 border border-transparent hover:border-stone-100 transition-all group text-left">
      <div className={`w-10 h-10 rounded-xl flex items-center justify-center transition-transform group-hover:scale-105 shadow-sm ${
        isEmerald ? 'bg-emerald-100 text-emerald-700' : 'bg-orange-100 text-orange-600'
      }`}>
        {icon}
      </div>
      <div className="flex-1">
        <h4 className="text-sm font-semibold text-stone-800 group-hover:text-emerald-700 transition-colors">{label}</h4>
        <p className="text-xs text-stone-500 mt-0.5">{desc}</p>
      </div>
      <ExternalLink size={16} className="text-stone-300 group-hover:text-emerald-500 transition-colors" />
    </button>
  );
}
