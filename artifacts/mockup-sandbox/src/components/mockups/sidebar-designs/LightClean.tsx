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

export function LightClean() {
  return (
    <div className="w-[260px] h-screen flex flex-col bg-white border-r border-gray-200">
      <div className="px-4 py-4 border-b border-gray-100 flex items-center gap-3">
        <img src="/__mockup/images/idz-logo.png" alt="logo" className="h-9 w-9 rounded-xl object-contain" />
        <div>
          <span className="text-sm font-bold text-gray-900">iDigitalZone</span>
          <p className="text-[10px] text-gray-400">Dashboard</p>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-3 py-3 space-y-0.5">
        {items.map((item) => (
          <div
            key={item.title}
            className={`flex items-center gap-3 px-3 py-2 rounded-lg text-[13px] cursor-pointer transition-all ${
              item.active
                ? "bg-indigo-50 text-indigo-700 font-medium"
                : "text-gray-500 hover:text-gray-800 hover:bg-gray-50"
            }`}
          >
            <item.icon className={`h-[18px] w-[18px] ${item.active ? "text-indigo-600" : "text-gray-400"}`} />
            <span>{item.title}</span>
          </div>
        ))}
      </div>

      <div className="border-t border-gray-100 px-3 py-3">
        <div className="flex items-center gap-3 px-3 py-2.5 rounded-lg border border-gray-200 bg-gray-50 cursor-pointer hover:bg-white hover:border-gray-300 hover:shadow-sm transition-all group">
          <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center">
            <span className="text-[10px] font-bold text-white">U</span>
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-xs font-medium text-gray-800 truncate">User Name</p>
            <p className="text-[10px] text-gray-400 truncate">Free Plan</p>
          </div>
          <ArrowRight className="h-3.5 w-3.5 text-gray-400 group-hover:text-indigo-500 transition-colors" />
        </div>
      </div>
    </div>
  );
}
