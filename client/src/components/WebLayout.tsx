import { useState, useEffect } from "react";
import { useLocation, Link } from "wouter";
import { SidebarProvider } from "@/components/ui/sidebar";
import { AppSidebar } from "./app-sidebar";
import WebNavbar from "./WebNavbar";
import { X, Gift } from "lucide-react";

function AnnouncementBanner() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const dismissed = localStorage.getItem("idz_banner_v2_dismissed");
    if (!dismissed) setVisible(true);
  }, []);

  const dismiss = () => {
    localStorage.setItem("idz_banner_v2_dismissed", "1");
    setVisible(false);
  };

  if (!visible) return null;

  return (
    <div
      className="relative flex items-center justify-center gap-2 px-4 py-2 text-[13px] font-medium"
      style={{
        background: "linear-gradient(90deg, #0d9488 0%, #0891b2 50%, #0d9488 100%)",
        backgroundSize: "200% 100%",
      }}
    >
      <Gift className="h-3.5 w-3.5 text-white/90 flex-shrink-0" />
      <span className="text-white/95">
        Invite friends &amp; earn rewards —{" "}
        <Link href="/dashboard/invite" className="underline underline-offset-2 font-semibold text-white hover:text-white/80 transition-colors">
          Get ₹20 for every referral
        </Link>
      </span>
      <button
        onClick={dismiss}
        className="absolute right-3 top-1/2 -translate-y-1/2 flex h-5 w-5 items-center justify-center rounded-full text-white/70 hover:text-white hover:bg-white/15 transition-all"
        aria-label="Dismiss"
        data-testid="button-dismiss-banner"
      >
        <X className="h-3 w-3" />
      </button>
    </div>
  );
}

export default function WebLayout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();
  const isDashboard = location.startsWith("/dashboard");
  const isAdmin = location.startsWith("/admin");

  if (isAdmin) {
    return <>{children}</>;
  }

  if (!isDashboard) {
    return (
      <div className="flex min-h-screen flex-col bg-background" data-testid="web-layout">
        <WebNavbar showSidebarTrigger={false} />
        <AnnouncementBanner />
        <main className="flex-1">{children}</main>
      </div>
    );
  }

  const sidebarStyle = {
    "--sidebar-width": "16rem",
    "--sidebar-width-icon": "3rem",
  };

  return (
    <SidebarProvider style={sidebarStyle as React.CSSProperties}>
      <div className="flex min-h-screen w-full flex-col bg-background" data-testid="web-layout">
        <WebNavbar showSidebarTrigger={true} />
        <div className="flex flex-1">
          <AppSidebar />
          <main className="flex-1">
            <div className="mx-auto w-full max-w-[1200px] px-4 py-8 md:px-6 lg:px-8">
              {children}
            </div>
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
}
