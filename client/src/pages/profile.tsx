import { useState, useEffect, useCallback } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import { Link, useLocation } from "wouter";
import {
  Wallet,
  Gift,
  ShoppingCart,
  Tv,
  MessageCircle,
  FileText,
  Info,
  User,
  LogOut,
  ChevronRight,
  LogIn,
  Eye,
  EyeOff,
  Plus,
  Copy,
  Check,
  Settings,
  Scale,
  ArrowRight,
  RefreshCw,
} from "lucide-react";
import { SiWhatsapp } from "react-icons/si";
import { useAuth } from "@/lib/auth-context";
import { useToast } from "@/hooks/use-toast";
import { Skeleton } from "@/components/ui/skeleton";
import { Users as UsersLib, Settings as SettingsLib } from "@/lib/firestore";

export default function Profile() {
  const { user, isAuthenticated, isLoading: authLoading, logout } = useAuth();
  const { toast } = useToast();
  const [, navigate] = useLocation();
  const [balanceVisible, setBalanceVisible] = useState(false);
  const [idCopied, setIdCopied] = useState(false);
  const [whatsappNumber, setWhatsappNumber] = useState("");
  const [walletBalance, setWalletBalance] = useState(0);
  const [walletLoading, setWalletLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadData = useCallback(async () => {
    if (!user) return;
    try {
      const [wp, profile] = await Promise.all([
        SettingsLib.getWhatsAppNumber(),
        UsersLib.getById(user.id),
      ]);
      setWhatsappNumber(wp);
      setWalletBalance(profile?.walletBalance || 0);
    } catch {
    } finally {
      setWalletLoading(false);
    }
  }, [user]);

  useEffect(() => { loadData(); }, [loadData]);

  const handleRefresh = async () => {
    setRefreshing(true);
    setWalletLoading(true);
    try {
      await loadData();
    } catch {
      toast({ title: "Failed to refresh profile", variant: "destructive" });
    } finally {
      setRefreshing(false);
    }
  };

  if (authLoading) {
    return (
      <div className="space-y-6" data-testid="page-profile">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-40 w-full" />
      </div>
    );
  }

  if (!isAuthenticated || !user) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center px-4" data-testid="page-profile">
        <Card className="w-full max-w-md">
          <CardContent className="flex flex-col items-center py-12 text-center">
            <div className="mb-4 rounded-full bg-teal-600/10 p-4">
              <LogIn className="h-8 w-8 text-teal-600" />
            </div>
            <h2 className="text-xl font-bold">Login Required</h2>
            <p className="mt-2 text-sm text-muted-foreground">Please log in to view your profile</p>
            <Link href="/auth">
              <Button className="mt-6 bg-teal-600" data-testid="button-login-prompt">Login / Sign Up</Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  const initials = (user.name || "U")
    .split(" ")
    .map((w) => w[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  const rupeeBalance = walletBalance.toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

  const handleLogout = async () => {
    try {
      await logout();
      toast({ title: "Signed out successfully" });
    } catch {
      toast({ title: "Failed to sign out", variant: "destructive" });
    }
  };

  const handleCopyId = async () => {
    if (!user.uniqueId) return;
    await navigator.clipboard.writeText(user.uniqueId);
    setIdCopied(true);
    toast({ title: "DE ID copied!" });
    setTimeout(() => setIdCopied(false), 2000);
  };

  const handleWhatsApp = () => {
    if (!whatsappNumber) {
      toast({ title: "WhatsApp contact is not set up yet", variant: "destructive" });
      return;
    }
    const cleaned = whatsappNumber.replace(/[^0-9]/g, "");
    window.open(`https://wa.me/${cleaned}`, "_blank");
  };

  const menuItems = [
    { label: "Wallet", icon: Wallet, color: "#3B82F6", href: "/dashboard/wallet", showBalance: true },
    { label: "My Orders", icon: ShoppingCart, color: "#3B82F6", href: "/dashboard/orders" },
    { label: "Subscriptions", icon: Tv, color: "#8B5CF6", href: "/dashboard/subscriptions" },
    { label: "WhatsApp Support", icon: SiWhatsapp, color: "#25D366", onClick: handleWhatsApp },
    { label: "Legal & Policies", icon: Scale, color: "#6366F1", href: "/dashboard/legal" },
    { label: "About App", icon: Info, color: "#64748B", value: "v1.0.0" },
  ];

  return (
    <div className="mx-auto max-w-lg space-y-5" data-testid="page-profile">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Avatar className="h-12 w-12">
            <AvatarFallback className="bg-teal-600 text-lg font-bold text-white" data-testid="text-profile-initials">
              {initials}
            </AvatarFallback>
          </Avatar>
          <div>
            <h2 className="text-lg font-bold leading-tight" data-testid="text-profile-name">{user.name}</h2>
            <p className="text-sm text-muted-foreground" data-testid="text-profile-email">{user.email}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="icon"
            className="rounded-full"
            onClick={handleRefresh}
            disabled={refreshing}
            data-testid="button-refresh-profile"
          >
            <RefreshCw className={`h-4 w-4 ${refreshing ? "animate-spin" : ""}`} />
          </Button>
          <Link href="/dashboard/edit-profile">
            <Button variant="ghost" size="icon" className="rounded-full" data-testid="button-settings">
              <Settings className="h-5 w-5 text-muted-foreground" />
            </Button>
          </Link>
        </div>
      </div>

      <div
        className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-purple-950 via-purple-800 to-violet-600 p-5 text-white shadow-lg shadow-purple-900/30 cursor-pointer transition-transform hover:scale-[1.01]"
        onClick={() => navigate("/dashboard/invite")}
        data-testid="card-my-profile"
      >
        <div className="absolute -right-10 -top-10 h-36 w-36 rounded-full bg-purple-700/30" />
        <div className="absolute left-0 right-0 top-0 h-[2px] rounded-t-2xl bg-white/20" />

        <div className="relative flex items-center justify-between mb-4">
          <span className="text-xs font-bold uppercase tracking-[0.15em] text-white/80">MY PROFILE</span>
          {user.uniqueId && (
            <button
              className="flex items-center gap-1.5 group"
              onClick={(e) => { e.stopPropagation(); handleCopyId(); }}
              data-testid="button-copy-de-id"
            >
              <span className="rounded-full bg-white/15 px-3 py-1 text-[11px] font-semibold tracking-wide">
                DE ID : {user.uniqueId}
              </span>
              {idCopied ? (
                <Check className="h-3.5 w-3.5 text-green-300" />
              ) : (
                <Copy className="h-3.5 w-3.5 text-white/50 group-hover:text-white/80" />
              )}
              {idCopied && <span className="text-[10px] text-green-300">Copied!</span>}
            </button>
          )}
        </div>

        <div className="relative">
          <div className="flex items-center">
            <span className="text-sm text-white/90">The Platform we build</span>
            <span className="mx-2 text-white/40">·</span>
            <span className="text-sm font-semibold text-white/95">Your Trust</span>
          </div>
          <div className="mt-3 flex items-center justify-between border-t border-white/15 pt-3">
            <span className="text-sm text-white/80">Grow & Earn with us</span>
            <ArrowRight className="h-4 w-4 text-white/60" />
          </div>
        </div>
      </div>

      <Card className="overflow-hidden">
        <CardContent className="p-0">
          {menuItems.map((item, i) => {
            const Icon = item.icon;
            const content = (
              <div
                className="flex items-center gap-3 px-4 py-3.5 transition-colors hover:bg-muted/50 cursor-pointer"
                onClick={item.onClick}
                data-testid={`menu-${item.label.toLowerCase().replace(/\s+/g, '-')}`}
              >
                <div
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl"
                  style={{ backgroundColor: item.color + "12" }}
                >
                  <Icon className="h-[18px] w-[18px]" style={{ color: item.color }} />
                </div>
                <span className="flex-1 text-sm font-medium">{item.label}</span>

                {item.showBalance && (
                  <>
                    {walletLoading ? (
                      <Skeleton className="h-4 w-16" />
                    ) : (
                      <span className="text-sm font-bold" data-testid="text-profile-wallet-balance">
                        {balanceVisible ? `\u20B9${rupeeBalance}` : "\u20B9\u2022\u2022\u2022\u2022"}
                      </span>
                    )}
                    <button
                      className="ml-1 rounded-full p-1.5 hover:bg-muted"
                      onClick={(e) => { e.preventDefault(); e.stopPropagation(); setBalanceVisible(!balanceVisible); }}
                      data-testid="button-toggle-balance"
                    >
                      {balanceVisible ? (
                        <Eye className="h-4 w-4 text-muted-foreground" />
                      ) : (
                        <EyeOff className="h-4 w-4 text-muted-foreground" />
                      )}
                    </button>
                    <button
                      className="ml-1 flex h-8 w-8 items-center justify-center rounded-full bg-blue-500/10 hover:bg-blue-500/20"
                      onClick={(e) => { e.preventDefault(); e.stopPropagation(); navigate("/dashboard/wallet"); }}
                      data-testid="button-add-wallet"
                    >
                      <Plus className="h-4 w-4 text-blue-500" />
                    </button>
                  </>
                )}

                {item.value && (
                  <span className="text-xs text-muted-foreground">{item.value}</span>
                )}

                {!item.showBalance && !item.value && (
                  <ChevronRight className="h-4 w-4 text-muted-foreground/50" />
                )}
              </div>
            );

            return (
              <div key={item.label}>
                {item.href && !item.onClick ? (
                  <Link href={item.href}>{content}</Link>
                ) : (
                  content
                )}
                {i < menuItems.length - 1 && <Separator />}
              </div>
            );
          })}
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-0">
          <Link href="/dashboard/edit-profile">
            <div className="flex items-center gap-3 px-4 py-3.5 hover:bg-muted/50" data-testid="menu-edit-profile">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-500/10">
                <User className="h-[18px] w-[18px] text-blue-500" />
              </div>
              <span className="flex-1 text-sm font-medium">Edit Profile</span>
              <ChevronRight className="h-4 w-4 text-muted-foreground/50" />
            </div>
          </Link>
          <Separator />
          <div
            className="flex items-center gap-3 px-4 py-3.5 cursor-pointer hover:bg-muted/50"
            onClick={handleLogout}
            data-testid="button-sign-out"
          >
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-red-500/10">
              <LogOut className="h-[18px] w-[18px] text-red-500" />
            </div>
            <span className="flex-1 text-sm font-medium text-red-600">Sign Out</span>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
