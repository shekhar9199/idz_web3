import { Link, useLocation } from "wouter";
import { cn } from "@/lib/utils";
import logoIcon from "@assets/adaptive-icon_(1)_1774767200487.png";
import {
  Home,
  ShoppingCart,
  Wallet,
  Briefcase,
  User,
  Sun,
  Moon,
} from "lucide-react";
import { useTheme } from "@/lib/theme-context";

const tabs = [
  { label: "Home", href: "/", icon: Home },
  { label: "Orders", href: "/dashboard/orders", icon: ShoppingCart },
  { label: "Wallet", href: "/dashboard/wallet", icon: Wallet },
  { label: "Services", href: "/services", icon: Briefcase },
  { label: "Profile", href: "/dashboard/profile", icon: User },
];

export default function MobileLayout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();
  const { theme, toggleTheme } = useTheme();

  return (
    <div className="flex min-h-screen flex-col bg-background" data-testid="mobile-layout">
      <header className="sticky top-0 z-50 border-b bg-background px-4 py-3">
        <div className="flex items-center gap-2.5">
          <img src={logoIcon} alt="iDigitalZone" className="h-8 w-8 rounded-lg object-contain" />
          <span className="text-lg font-bold tracking-tight">iDigitalZone</span>
          <button
            onClick={toggleTheme}
            className="ml-auto p-2 rounded-lg hover:bg-accent transition-colors"
            data-testid="button-theme-toggle-mobile"
            aria-label="Toggle dark mode"
          >
            {theme === "dark" ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
          </button>
        </div>
      </header>

      <main className="flex-1 px-4 py-4" data-testid="mobile-content">
        {children}
      </main>

      <nav
        className="sticky bottom-0 z-50 border-t bg-background"
        data-testid="mobile-tab-bar"
      >
        <div className="flex items-center justify-around py-2">
          {tabs.map((tab) => {
            const isActive =
              tab.href === "/"
                ? location === "/"
                : location.startsWith(tab.href);
            return (
              <Link key={tab.href} href={tab.href}>
                <div
                  className={cn(
                    "flex flex-col items-center gap-1 px-3 py-1",
                    isActive ? "text-teal-600" : "text-muted-foreground"
                  )}
                  data-testid={`tab-${tab.label.toLowerCase()}`}
                >
                  <tab.icon className="h-5 w-5" />
                  <span className="text-xs font-medium">{tab.label}</span>
                </div>
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
