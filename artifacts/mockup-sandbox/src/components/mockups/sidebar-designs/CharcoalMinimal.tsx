import {
  LayoutDashboard, ShoppingCart, Wallet, Briefcase, MessageCircle,
  Gift, Tv, Bell, CreditCard, Phone, User, Settings, Scale, ArrowRight,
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

export function CharcoalMinimal() {
  return (
    <div className="w-[260px] h-screen flex flex-col bg-zinc-900">
      <div className="px-4 py-4 border-b border-zinc-800 flex items-center gap-3">
        <img src="/__mockup/images/idz-logo.png" alt="logo" className="h-8 w-8 rounded-lg object-contain" />
        <span className="text-sm font-semibold text-zinc-100 tracking-tight">iDigitalZone</span>
      </div>

      <div className="flex-1 overflow-y-auto px-3 py-3 space-y-0.5">
        {items.map((item) => (
          <div
            key={item.title}
            className={`flex items-center gap-3 px-3 py-2 rounded-lg text-[13px] cursor-pointer transition-all ${
              item.active
                ? "bg-zinc-800 text-white font-medium"
                : "text-zinc-500 hover:text-zinc-200 hover:bg-zinc-800/60"
            }`}
          >
            <item.icon className={`h-[18px] w-[18px] ${item.active ? "text-emerald-400" : ""}`} />
            <span>{item.title}</span>
            {item.active && <div className="ml-auto h-1.5 w-1.5 rounded-full bg-emerald-400" />}
          </div>
        ))}
      </div>

      <div className="border-t border-zinc-800 px-3 py-3">
        <div className="flex items-center gap-3 px-3 py-2.5 rounded-lg bg-zinc-800/80 cursor-pointer hover:bg-zinc-800 transition-colors group">
          <div className="h-7 w-7 rounded-full bg-gradient-to-br from-emerald-400 to-teal-500 flex items-center justify-center text-[10px] font-bold text-white">
            U
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-xs font-medium text-zinc-200 truncate">User Name</p>
            <p className="text-[10px] text-zinc-500 truncate">user@email.com</p>
          </div>
          <ArrowRight className="h-3.5 w-3.5 text-zinc-600 group-hover:text-zinc-400 transition-colors" />
        </div>
      </div>
    </div>
  );
}
