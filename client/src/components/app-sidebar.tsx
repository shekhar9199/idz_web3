import { Link, useLocation } from "wouter";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarHeader,
  SidebarFooter,
} from "@/components/ui/sidebar";
import {
  LayoutDashboard,
  ShoppingCart,
  Wallet,
  Briefcase,
  MessageCircle,
  Gift,
  Tv,
  Scale,
  CreditCard,
  Bell,
  Phone,
  Sparkles,
  ArrowRight,
  ChevronRight,
  Users,
} from "lucide-react";
import { useTheme } from "@/lib/theme-context";
import logoIcon from "@assets/adaptive-icon_(1)_1774767200487.png";

const sidebarItems = [
  { title: "Dashboard", url: "/dashboard", icon: LayoutDashboard },
  { title: "Orders", url: "/dashboard/orders", icon: ShoppingCart },
  { title: "Wallet", url: "/dashboard/wallet", icon: Wallet },
  { title: "Services", url: "/dashboard/services", icon: Briefcase },
  { title: "Subscriptions", url: "/dashboard/subscriptions", icon: Tv },
  { title: "My Network", url: "/dashboard/invite", icon: Gift },
  { title: "Chat Support", url: "/dashboard/chat", icon: MessageCircle },
  { title: "Notifications", url: "/dashboard/notifications", icon: Bell },
  { title: "Bank Details", url: "/dashboard/bank-details", icon: CreditCard },
  { title: "Contact Us", url: "/dashboard/contact-us", icon: Phone },
  { title: "Legal & Policies", url: "/dashboard/legal", icon: Scale },
];

export function AppSidebar() {
  const [location] = useLocation();
  const { theme } = useTheme();
  const isDark = theme === "dark";

  return (
    <Sidebar className={isDark ? "dark-sidebar" : ""}>
      <SidebarHeader
        className={`px-4 py-5 border-b ${
          isDark ? "border-white/[0.05]" : "border-gray-100"
        }`}
      >
        <div className="flex items-center gap-3">
          <div className={`relative ${isDark ? "drop-shadow-[0_0_8px_rgba(20,184,166,0.3)]" : ""}`}>
            <img src={logoIcon} alt="iDigitalZone" className="h-9 w-9 rounded-xl object-contain" />
          </div>
          <div>
            <span
              className={`text-sm font-bold tracking-tight ${
                isDark ? "text-white" : "text-gray-900"
              }`}
            >
              iDigitalZone
            </span>
            <p
              className={`text-[10px] font-medium uppercase tracking-widest ${
                isDark ? "text-teal-400/70" : "text-gray-500"
              }`}
            >
              Dashboard
            </p>
          </div>
        </div>
      </SidebarHeader>

      <SidebarContent className="px-2 py-3">
        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu className="space-y-0.5">
              {sidebarItems.map((item) => {
                const isActive =
                  item.url === "/dashboard"
                    ? location === "/dashboard"
                    : location.startsWith(item.url);
                return (
                  <SidebarMenuItem key={item.title}>
                    <SidebarMenuButton
                      asChild
                      isActive={isActive}
                      className={
                        isActive
                          ? isDark
                            ? "sidebar-active-link text-white font-medium"
                            : "bg-teal-50 text-teal-700 border-l-2 border-teal-500 rounded-l-none font-medium"
                          : isDark
                          ? "text-slate-400 hover:text-slate-100 hover:bg-white/[0.05] transition-all duration-200 rounded-xl"
                          : "text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-xl"
                      }
                      data-testid={`link-sidebar-${item.title
                        .toLowerCase()
                        .replace(/\s+/g, "-")}`}
                    >
                      <Link href={item.url}>
                        <item.icon
                          className={`h-4 w-4 ${
                            isActive
                              ? isDark
                                ? "text-teal-400"
                                : "text-teal-600"
                              : isDark
                              ? "text-slate-400 group-hover:text-slate-200"
                              : "text-gray-500"
                          }`}
                        />
                        <span className="text-[13px]">{item.title}</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <div className="px-2 pt-2">
          <Link href="/dashboard/invite">
            <div
              className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-white cursor-pointer hover:opacity-90 transition-all duration-200"
              style={{ background: "linear-gradient(135deg, #7c3aed 0%, #9333ea 100%)" }}
              data-testid="link-sidebar-invite-banner"
            >
              <div className="w-7 h-7 rounded-lg bg-white/15 flex items-center justify-center flex-shrink-0">
                <Users className="h-3.5 w-3.5" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-[11px] font-bold leading-tight">Invite & Earn ₹20</p>
                <p className="text-[9px] text-white/60 leading-tight">Share & earn rewards</p>
              </div>
              <ChevronRight className="h-3.5 w-3.5 text-white/50 flex-shrink-0" />
            </div>
          </Link>
        </div>
      </SidebarContent>

      <SidebarFooter
        className={`border-t px-3 py-3 ${
          isDark ? "border-white/[0.05]" : "border-gray-100"
        }`}
      >
        <Link href="/dashboard/services">
          <div
            className={`flex items-center gap-2.5 rounded-xl px-3 py-2.5 transition-all duration-200 cursor-pointer group ${
              isDark
                ? "hover:bg-white/[0.05] border border-white/[0.06]"
                : "hover:bg-gray-100 border border-gray-100"
            }`}
            data-testid="link-sidebar-cta"
          >
            <div className="rounded-lg p-1.5 bg-gradient-to-br from-teal-500 to-cyan-600 shadow-lg shadow-teal-500/25">
              <Sparkles className="h-3.5 w-3.5 text-white" />
            </div>
            <span
              className={`text-xs font-medium transition-colors flex-1 ${
                isDark
                  ? "text-slate-300 group-hover:text-white"
                  : "text-gray-600 group-hover:text-gray-900"
              }`}
            >
              Explore Services
            </span>
            <ArrowRight
              className={`h-3.5 w-3.5 group-hover:translate-x-0.5 transition-all flex-shrink-0 ${
                isDark
                  ? "text-slate-500 group-hover:text-teal-400"
                  : "text-gray-400 group-hover:text-teal-500"
              }`}
            />
          </div>
        </Link>
      </SidebarFooter>
    </Sidebar>
  );
}
