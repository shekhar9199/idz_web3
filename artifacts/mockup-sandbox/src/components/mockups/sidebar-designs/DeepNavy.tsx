import {
  LayoutDashboard, ShoppingCart, Wallet, Briefcase, MessageCircle,
  Gift, Tv, Bell, CreditCard, Phone, User, Settings, Scale, Sparkles, ArrowRight,
} from "lucide-react";

const items = [
  { title: "Dashboard", icon: LayoutDashboard, active: true },
  { title: "Orders", icon: ShoppingCart },
  { title: "Wallet", icon: Wallet },
  { title: "Services", icon: Briefcase },
  { title: "Subscriptions", icon: Tv },
  { title: "My Network", icon: Gift },
  { title: "Chat Support", icon: MessageCircle },
  { title: "Notifications", icon: Bell },
  { title: "Bank Details", icon: CreditCard },
  { title: "Contact Us", icon: Phone },
  { title: "Profile", icon: User },
  { title: "Settings", icon: Settings },
  { title: "Legal & Policies", icon: Scale },
];

export function DeepNavy() {
  return (
    <div className="w-[260px] h-screen flex flex-col" style={{ background: "hsl(232 40% 13%)" }}>
      <div className="px-4 py-4 border-b border-white/10 flex items-center gap-2.5">
        <img src="/__mockup/images/idz-logo.png" alt="logo" className="h-9 w-9 rounded-xl object-contain" />
        <div>
          <span className="text-sm font-bold text-white">iDigitalZone</span>
          <p className="text-[10px] text-indigo-300/70">Dashboard</p>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-2 py-2 space-y-0.5">
        {items.map((item) => (
          <div
            key={item.title}
            className={`flex items-center gap-3 px-3 py-2 rounded-md text-sm cursor-pointer transition-colors ${
              item.active
                ? "bg-gradient-to-r from-indigo-500/20 to-purple-500/10 text-indigo-300 border-l-2 border-indigo-400"
                : "text-slate-400 hover:text-white hover:bg-white/5"
            }`}
          >
            <item.icon className="h-4 w-4" />
            <span>{item.title}</span>
          </div>
        ))}
      </div>

      <div className="border-t border-white/10 px-3 py-3">
        <div className="flex items-center gap-2.5 rounded-lg px-3 py-2 hover:bg-white/5 transition-all cursor-pointer group">
          <div className="rounded-md p-1.5 bg-gradient-to-br from-indigo-500 to-purple-600">
            <Sparkles className="h-3.5 w-3.5 text-white" />
          </div>
          <span className="text-xs font-medium text-slate-300 flex-1">Explore Services</span>
          <ArrowRight className="h-3.5 w-3.5 text-slate-500" />
        </div>
      </div>
    </div>
  );
}
