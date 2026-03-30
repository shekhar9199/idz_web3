import React from 'react';
import { 
  LayoutDashboard, 
  ShoppingCart, 
  Wallet, 
  Briefcase, 
  Repeat, 
  Users, 
  MessageSquare, 
  Bell, 
  User,
  ArrowRight,
  TrendingUp,
  CreditCard,
  Zap,
  Star,
  Plus,
  Search,
  MoreVertical,
  CheckCircle2,
  Clock
} from 'lucide-react';

export default function RoyalIndigo() {
  return (
    <div className="flex min-h-screen bg-[#faf8ff] font-sans text-slate-800">
      {/* Sidebar */}
      <aside className="w-[220px] bg-gradient-to-b from-indigo-900 to-indigo-950 text-indigo-50 flex flex-col shadow-xl z-10 shrink-0">
        <div className="p-6 flex items-center gap-3 border-b border-indigo-800/50">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-amber-400 to-amber-600 flex items-center justify-center text-indigo-950 font-bold text-lg shadow-md shadow-amber-500/20">
            I
          </div>
          <span className="font-bold text-lg tracking-tight text-white">IDZ Digital</span>
        </div>
        
        <div className="flex-1 py-6 px-3 overflow-y-auto space-y-1">
          <div className="text-xs font-semibold text-indigo-300/70 uppercase tracking-wider mb-3 px-3">Main Menu</div>
          
          <NavItem icon={<LayoutDashboard size={20} />} label="Dashboard" active />
          <NavItem icon={<ShoppingCart size={20} />} label="Orders" />
          <NavItem icon={<Wallet size={20} />} label="Wallet" />
          <NavItem icon={<Briefcase size={20} />} label="Services" />
          <NavItem icon={<Repeat size={20} />} label="Subscriptions" />
          
          <div className="text-xs font-semibold text-indigo-300/70 uppercase tracking-wider mt-8 mb-3 px-3">Community & Support</div>
          
          <NavItem icon={<Users size={20} />} label="My Network" />
          <NavItem icon={<MessageSquare size={20} />} label="Chat Support" badge="2" />
          <NavItem icon={<Bell size={20} />} label="Notifications" />
          <NavItem icon={<User size={20} />} label="Profile" />
        </div>
        
        <div className="p-4 m-4 rounded-xl bg-indigo-800/40 border border-indigo-700/50 backdrop-blur-sm">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-full bg-indigo-700 border-2 border-amber-500 flex items-center justify-center overflow-hidden">
              <img src="https://i.pravatar.cc/150?u=shekhar" alt="User" className="w-full h-full object-cover" />
            </div>
            <div>
              <div className="text-sm font-medium text-white">Shekhar</div>
              <div className="text-xs text-indigo-300">Premium Member</div>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col max-h-screen overflow-y-auto">
        {/* Header */}
        <header className="h-20 px-8 flex items-center justify-between bg-white/50 backdrop-blur-md border-b border-indigo-100 sticky top-0 z-10">
          <div>
            <h1 className="text-2xl font-bold text-indigo-950">Welcome back, Shekhar</h1>
            <p className="text-sm text-indigo-600/70 mt-1">Here's what's happening with your account today.</p>
          </div>
          
          <div className="flex items-center gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-indigo-300" size={18} />
              <input 
                type="text" 
                placeholder="Search services..." 
                className="pl-10 pr-4 py-2.5 rounded-full bg-white border border-indigo-100 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent w-64 shadow-sm"
              />
            </div>
            
            <button className="w-10 h-10 rounded-full bg-white border border-indigo-100 flex items-center justify-center text-indigo-600 hover:bg-indigo-50 hover:text-indigo-800 transition-colors relative shadow-sm">
              <Bell size={20} />
              <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-amber-500 border border-white"></span>
            </button>
            
            <button className="px-5 py-2.5 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-indigo-950 font-semibold rounded-full shadow-md shadow-amber-500/20 transition-all flex items-center gap-2 text-sm">
              <Plus size={18} />
              <span>New Order</span>
            </button>
          </div>
        </header>

        {/* Dashboard Content */}
        <div className="p-8 space-y-8 max-w-7xl mx-auto w-full">
          
          {/* Stats Row */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <StatCard 
              title="Total Orders" 
              value="23" 
              icon={<ShoppingCart size={24} className="text-indigo-600" />}
              trend="+12% from last month"
              trendUp={true}
            />
            <StatCard 
              title="Wallet Balance" 
              value="₹2,450" 
              icon={<Wallet size={24} className="text-amber-500" />}
              trend="Updated just now"
              highlight
            />
            <StatCard 
              title="Coins Balance" 
              value="1,280" 
              icon={<Star size={24} className="text-amber-500" />}
              trend="+150 earned today"
              trendUp={true}
            />
            <StatCard 
              title="Network" 
              value="15 members" 
              icon={<Users size={24} className="text-indigo-600" />}
              trend="+2 new this week"
              trendUp={true}
            />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Quick Actions */}
            <div className="lg:col-span-1 space-y-6">
              <div className="bg-white rounded-2xl p-6 border border-indigo-100 shadow-sm shadow-indigo-100/50">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-lg font-bold text-indigo-950">Quick Actions</h2>
                  <button className="text-sm font-medium text-indigo-600 hover:text-indigo-800 flex items-center gap-1">
                    View all <ArrowRight size={16} />
                  </button>
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <QuickActionButton icon={<Zap className="text-amber-500" size={24} />} label="Topup Wallet" />
                  <QuickActionButton icon={<CreditCard className="text-indigo-600" size={24} />} label="Pay Bill" />
                  <QuickActionButton icon={<Briefcase className="text-indigo-600" size={24} />} label="Book Service" />
                  <QuickActionButton icon={<Users className="text-indigo-600" size={24} />} label="Invite Friends" />
                </div>
                
                <div className="mt-6 pt-6 border-t border-indigo-50">
                  <div className="bg-indigo-50 rounded-xl p-4 flex items-start gap-4 border border-indigo-100">
                    <div className="w-10 h-10 rounded-full bg-indigo-100 flex items-center justify-center shrink-0 mt-1">
                      <Star className="text-indigo-600" size={20} />
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-indigo-900">Upgrade to Pro</h4>
                      <p className="text-xs text-indigo-600/80 mt-1 mb-3">Get 5% cashback on all service bookings.</p>
                      <button className="text-xs font-semibold bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition-colors">
                        Upgrade Now
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Recent Orders */}
            <div className="lg:col-span-2 space-y-6">
              <div className="bg-white rounded-2xl border border-indigo-100 shadow-sm shadow-indigo-100/50 overflow-hidden">
                <div className="p-6 border-b border-indigo-50 flex items-center justify-between bg-white">
                  <h2 className="text-lg font-bold text-indigo-950">Recent Orders</h2>
                  <button className="text-indigo-600 hover:bg-indigo-50 p-2 rounded-lg transition-colors">
                    <MoreVertical size={20} />
                  </button>
                </div>
                
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-slate-50/50 text-xs uppercase tracking-wider text-indigo-400 font-semibold border-b border-indigo-50">
                        <th className="px-6 py-4">Service</th>
                        <th className="px-6 py-4">Date</th>
                        <th className="px-6 py-4">Amount</th>
                        <th className="px-6 py-4">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-indigo-50 text-sm">
                      <OrderRow 
                        service="Facebook Ads Setup" 
                        category="Marketing"
                        date="Today, 10:30 AM" 
                        amount="₹1,200" 
                        status="Completed"
                        statusColor="text-emerald-600 bg-emerald-50 border-emerald-200"
                        icon={<CheckCircle2 size={16} />}
                      />
                      <OrderRow 
                        service="SEO Optimization" 
                        category="Digital Marketing"
                        date="Yesterday, 04:15 PM" 
                        amount="₹3,500" 
                        status="In Progress"
                        statusColor="text-amber-600 bg-amber-50 border-amber-200"
                        icon={<Clock size={16} />}
                      />
                      <OrderRow 
                        service="Logo Design" 
                        category="Graphics"
                        date="Oct 12, 09:00 AM" 
                        amount="₹850" 
                        status="Completed"
                        statusColor="text-emerald-600 bg-emerald-50 border-emerald-200"
                        icon={<CheckCircle2 size={16} />}
                      />
                    </tbody>
                  </table>
                </div>
                <div className="p-4 border-t border-indigo-50 bg-slate-50/30 text-center">
                  <button className="text-sm font-medium text-indigo-600 hover:text-indigo-800">
                    View complete order history
                  </button>
                </div>
              </div>
            </div>
            
          </div>
        </div>
      </main>
    </div>
  );
}

// Subcomponents

function NavItem({ icon, label, active = false, badge }: { icon: React.ReactNode, label: string, active?: boolean, badge?: string }) {
  return (
    <button 
      className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl transition-all duration-200 ${
        active 
          ? 'bg-indigo-800/80 text-amber-400 font-medium border border-indigo-700/50 shadow-inner' 
          : 'text-indigo-200 hover:bg-indigo-800/40 hover:text-white'
      }`}
    >
      <div className="flex items-center gap-3">
        <div className={`${active ? 'text-amber-400' : 'text-indigo-400'}`}>
          {icon}
        </div>
        <span>{label}</span>
      </div>
      {badge && (
        <span className="bg-amber-500 text-indigo-950 text-[10px] font-bold px-2 py-0.5 rounded-full">
          {badge}
        </span>
      )}
    </button>
  );
}

function StatCard({ title, value, icon, trend, trendUp, highlight = false }: any) {
  return (
    <div className={`p-6 rounded-2xl border transition-all hover:shadow-md ${
      highlight 
        ? 'bg-gradient-to-br from-indigo-900 to-indigo-800 border-indigo-700 text-white shadow-lg shadow-indigo-900/20' 
        : 'bg-white border-indigo-100 shadow-sm shadow-indigo-100/50'
    }`}>
      <div className="flex items-start justify-between mb-4">
        <div className={`p-3 rounded-xl ${highlight ? 'bg-indigo-700/50 border border-indigo-600' : 'bg-indigo-50'}`}>
          {icon}
        </div>
      </div>
      <div>
        <h3 className={`text-sm font-medium mb-1 ${highlight ? 'text-indigo-200' : 'text-slate-500'}`}>{title}</h3>
        <div className={`text-3xl font-bold ${highlight ? 'text-white' : 'text-indigo-950'}`}>{value}</div>
      </div>
      {trend && (
        <div className={`mt-4 text-xs flex items-center gap-1 font-medium ${
          highlight ? 'text-indigo-300' : (trendUp ? 'text-emerald-600' : 'text-slate-400')
        }`}>
          {trendUp && <TrendingUp size={14} />}
          {trend}
        </div>
      )}
    </div>
  );
}

function QuickActionButton({ icon, label }: { icon: React.ReactNode, label: string }) {
  return (
    <button className="flex flex-col items-center justify-center p-4 rounded-xl border border-indigo-50 bg-slate-50/50 hover:bg-indigo-50 hover:border-indigo-100 transition-all group">
      <div className="w-12 h-12 rounded-full bg-white shadow-sm flex items-center justify-center mb-3 group-hover:scale-110 transition-transform duration-300">
        {icon}
      </div>
      <span className="text-sm font-medium text-indigo-950">{label}</span>
    </button>
  );
}

function OrderRow({ service, category, date, amount, status, statusColor, icon }: any) {
  return (
    <tr className="hover:bg-indigo-50/30 transition-colors group">
      <td className="px-6 py-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-600">
            <Briefcase size={20} />
          </div>
          <div>
            <div className="font-bold text-indigo-950 group-hover:text-indigo-700 transition-colors">{service}</div>
            <div className="text-xs text-slate-500 mt-0.5">{category}</div>
          </div>
        </div>
      </td>
      <td className="px-6 py-4 text-slate-600">{date}</td>
      <td className="px-6 py-4 font-semibold text-indigo-950">{amount}</td>
      <td className="px-6 py-4">
        <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border ${statusColor}`}>
          {icon}
          {status}
        </span>
      </td>
    </tr>
  );
}
