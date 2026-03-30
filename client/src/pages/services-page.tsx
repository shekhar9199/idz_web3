import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Link, useLocation } from "wouter";
import {
  Megaphone, ArrowRight, CheckCircle2, LogIn, Briefcase, User,
  ChevronRight, Sparkles, TrendingUp, Zap, Rocket, Video,
  Shield, Clock, Star, Loader2,
} from "lucide-react";
import { useAuth } from "@/lib/auth-context";
import { Orders as OrdersService, Settings, BusinessOwners } from "@/lib/firestore";
import type { OrderData } from "@shared/schema";

export default function ServicesPage() {
  const { user, isAuthenticated, isLoading: authLoading } = useAuth();
  const [, navigate] = useLocation();
  const [checkingForm, setCheckingForm] = useState(false);

  const [pricing, setPricing] = useState({
    oneTime: 349, weekly: 499, fifteenDays: 849, monthly: 1499,
    origOneTime: 500, origWeekly: 699, origFifteenDays: 1399, origMonthly: 2999,
  });
  const [boPricing, setBoPricing] = useState({ setupManage: 499, oneTime: 349 });
  const [stock, setStock] = useState({ oneTime: 0, weekly: 0, fifteenDays: 0, monthly: 0, boSetupManage: 0, boOneTime: 0 });

  useEffect(() => {
    Settings.getMetaAdsPricing().then(setPricing).catch(() => {});
    Settings.getBusinessOwnerPricing().then((p: any) => setBoPricing({ setupManage: p.setupManage || 499, oneTime: p.oneTime || 349 })).catch(() => {});
    Settings.getMetaAdsStock().then((s: any) => setStock(s)).catch(() => {});
  }, []);

  const { data: orders } = useQuery<OrderData[]>({
    queryKey: ["orders", user?.id],
    queryFn: () => OrdersService.getByUser(user!.id),
    enabled: !!user?.id,
  });

  if (authLoading) {
    return (
      <div className="space-y-6" data-testid="page-services">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-60 w-full rounded-2xl" />
        <div className="grid gap-4 sm:grid-cols-2"><Skeleton className="h-48 rounded-2xl" /><Skeleton className="h-48 rounded-2xl" /></div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center px-4" data-testid="page-services">
        <Card className="w-full max-w-md">
          <CardContent className="flex flex-col items-center py-12 text-center">
            <div className="mb-4 rounded-full bg-teal-600/10 p-4">
              <LogIn className="h-8 w-8 text-teal-600" />
            </div>
            <h2 className="text-xl font-bold">Login Required</h2>
            <p className="mt-2 text-sm text-muted-foreground">Please log in to manage services</p>
            <Link href="/auth">
              <Button className="mt-6 bg-teal-600" data-testid="button-login-prompt">Login / Sign Up</Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  const activeOrderCount = (orders ?? []).filter(
    (o) => o.status === "pending" || o.status === "in_progress" || o.status === "accepted"
  ).length;

  const fmtPrice = (n: number) => n.toLocaleString("en-IN");

  async function handleBusinessOwnerClick() {
    if (!user) { navigate("/auth"); return; }
    setCheckingForm(true);
    try {
      const existing = await BusinessOwners.getByUser(user.id);
      if (existing.length > 0) {
        navigate("/dashboard/meta-ads-business");
      } else {
        navigate("/dashboard/business-owner-form");
      }
    } catch {
      navigate("/dashboard/business-owner-form");
    } finally { setCheckingForm(false); }
  }

  const totalDsStock = stock.oneTime + stock.weekly + stock.fifteenDays + stock.monthly;
  const totalBoStock = stock.boSetupManage + stock.boOneTime;

  return (
    <div className="space-y-6" data-testid="page-services">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight" data-testid="text-services-title">Meta Ads Setup</h1>
          <p className="text-muted-foreground">Facebook & Instagram advertising services</p>
        </div>
        {activeOrderCount > 0 && (
          <Badge className="bg-teal-600 no-default-hover-elevate no-default-active-elevate" data-testid="badge-active-orders">
            {activeOrderCount} Active Order{activeOrderCount > 1 ? "s" : ""}
          </Badge>
        )}
      </div>

      <div
        className="relative rounded-[20px] overflow-hidden"
        style={{
          background: "linear-gradient(135deg, #0c1a2e 0%, #0f2136 40%, #122a40 100%)",
          border: "1px solid rgba(20,184,166,0.1)",
          boxShadow: "0 8px 40px rgba(0,0,0,0.3), inset 0 1px 0 rgba(255,255,255,0.03)",
        }}
      >
        <div className="absolute top-0 right-0 w-72 h-72 rounded-full" style={{ background: "radial-gradient(circle, rgba(20,184,166,0.08) 0%, transparent 70%)" }} />
        <div className="absolute bottom-0 left-0 w-56 h-56 rounded-full" style={{ background: "radial-gradient(circle, rgba(99,102,241,0.05) 0%, transparent 70%)" }} />

        <div className="relative z-10 p-6 md:p-8">
          <div className="flex items-center gap-3 mb-4">
            <div
              className="w-12 h-12 rounded-xl flex items-center justify-center"
              style={{ background: "rgba(20,184,166,0.12)", border: "1px solid rgba(20,184,166,0.15)" }}
            >
              <Megaphone className="w-6 h-6" style={{ color: "#2dd4bf" }} />
            </div>
            <div>
              <h2 className="text-xl md:text-2xl font-bold text-white">Meta Ads Setup</h2>
              <p className="text-xs" style={{ color: "rgba(255,255,255,0.45)" }}>Grow your business with Facebook & Instagram ads</p>
            </div>
          </div>

          <p className="text-sm leading-relaxed mb-5" style={{ color: "rgba(255,255,255,0.55)" }}>
            Professional ad campaigns configured to grow your business reach, drive engagement, and maximize ROI. 
            Choose your category below to get started.
          </p>

          <div className="flex flex-wrap items-center gap-5">
            {[
              { icon: Shield, label: "100% Guarantee" },
              { icon: Clock, label: "24hr Delivery" },
              { icon: Star, label: "Expert Setup" },
              { icon: TrendingUp, label: "Growth Focused" },
            ].map((h) => (
              <div key={h.label} className="flex items-center gap-1.5">
                <h.icon className="w-3.5 h-3.5" style={{ color: "#2dd4bf" }} />
                <span className="text-[11px] font-medium" style={{ color: "rgba(255,255,255,0.5)" }}>{h.label}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div>
        <p className="text-[11px] font-semibold uppercase tracking-widest mb-4" style={{ color: "#64748b" }}>Select Your Category</p>

        <div className="grid gap-4 sm:grid-cols-2">
          <button
            onClick={handleBusinessOwnerClick}
            disabled={checkingForm}
            className="group w-full text-left rounded-[18px] overflow-hidden transition-all duration-200"
            style={{
              background: "#0f1d2f",
              border: "1px solid rgba(255,255,255,0.04)",
            }}
            onMouseEnter={(e) => { e.currentTarget.style.borderColor = "rgba(59,130,246,0.3)"; e.currentTarget.style.boxShadow = "0 4px 24px rgba(59,130,246,0.1)"; }}
            onMouseLeave={(e) => { e.currentTarget.style.borderColor = "rgba(255,255,255,0.04)"; e.currentTarget.style.boxShadow = "none"; }}
            data-testid="button-business-owner"
          >
            <div className="p-5 space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl flex items-center justify-center" style={{ background: "linear-gradient(135deg, #3b82f6, #2563eb)" }}>
                  {checkingForm ? <Loader2 className="w-6 h-6 text-white animate-spin" /> : <Briefcase className="w-6 h-6 text-white" />}
                </div>
                <div className="flex-1">
                  <h3 className="text-base font-bold text-white">Business Owner</h3>
                  <p className="text-[11px]" style={{ color: "#64748b" }}>Upload your video & we create ads</p>
                </div>
                <ChevronRight className="w-5 h-5" style={{ color: "#334155" }} />
              </div>

              <div className="space-y-2">
                {["Video ad creation", "Professional setup", "Targeted campaigns"].map((f) => (
                  <div key={f} className="flex items-center gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 flex-shrink-0" style={{ color: "#34d399" }} />
                    <span className="text-xs" style={{ color: "rgba(255,255,255,0.55)" }}>{f}</span>
                  </div>
                ))}
              </div>

              <div className="flex items-center justify-between pt-1" style={{ borderTop: "1px solid rgba(255,255,255,0.04)" }}>
                <div className="flex items-center gap-3">
                  <div className="text-center">
                    <p className="text-[10px]" style={{ color: "#64748b" }}>Setup & Manage</p>
                    <p className="text-sm font-bold" style={{ color: "#2dd4bf" }}>₹{fmtPrice(boPricing.setupManage)}</p>
                  </div>
                  <div className="w-px h-6" style={{ background: "rgba(255,255,255,0.06)" }} />
                  <div className="text-center">
                    <p className="text-[10px]" style={{ color: "#64748b" }}>One-Time</p>
                    <p className="text-sm font-bold" style={{ color: "#2dd4bf" }}>₹{fmtPrice(boPricing.oneTime)}</p>
                  </div>
                </div>
                {totalBoStock > 0 && (
                  <span className="text-[10px] px-2 py-0.5 rounded-full font-semibold" style={{ background: "rgba(52,211,153,0.1)", color: "#34d399" }}>
                    {totalBoStock} slots left
                  </span>
                )}
              </div>
            </div>
          </button>

          <button
            onClick={() => navigate("/dashboard/service-detail")}
            className="group w-full text-left rounded-[18px] overflow-hidden transition-all duration-200"
            style={{
              background: "#0f1d2f",
              border: "1px solid rgba(255,255,255,0.04)",
            }}
            onMouseEnter={(e) => { e.currentTarget.style.borderColor = "rgba(168,85,247,0.3)"; e.currentTarget.style.boxShadow = "0 4px 24px rgba(168,85,247,0.1)"; }}
            onMouseLeave={(e) => { e.currentTarget.style.borderColor = "rgba(255,255,255,0.04)"; e.currentTarget.style.boxShadow = "none"; }}
            data-testid="button-direct-seller"
          >
            <div className="p-5 space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl flex items-center justify-center" style={{ background: "linear-gradient(135deg, #a855f7, #7c3aed)" }}>
                  <User className="w-6 h-6 text-white" />
                </div>
                <div className="flex-1">
                  <h3 className="text-base font-bold text-white">Direct Seller</h3>
                  <p className="text-[11px]" style={{ color: "#64748b" }}>We setup & manage ads on your account</p>
                </div>
                <ChevronRight className="w-5 h-5" style={{ color: "#334155" }} />
              </div>

              <div className="space-y-2">
                {["Full account setup", "Ads management", "Performance reports"].map((f) => (
                  <div key={f} className="flex items-center gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 flex-shrink-0" style={{ color: "#34d399" }} />
                    <span className="text-xs" style={{ color: "rgba(255,255,255,0.55)" }}>{f}</span>
                  </div>
                ))}
              </div>

              <div className="flex items-center justify-between pt-1" style={{ borderTop: "1px solid rgba(255,255,255,0.04)" }}>
                <div className="flex items-center gap-3">
                  {[
                    { label: "1 Week", price: pricing.weekly, orig: pricing.origWeekly },
                    { label: "15 Days", price: pricing.fifteenDays, orig: pricing.origFifteenDays },
                    { label: "1 Month", price: pricing.monthly, orig: pricing.origMonthly },
                  ].map((p, i) => (
                    <div key={p.label} className="flex items-center gap-3">
                      {i > 0 && <div className="w-px h-6" style={{ background: "rgba(255,255,255,0.06)" }} />}
                      <div className="text-center">
                        <p className="text-[10px]" style={{ color: "#64748b" }}>{p.label}</p>
                        <p className="text-sm font-bold" style={{ color: "#2dd4bf" }}>₹{fmtPrice(p.price)}</p>
                      </div>
                    </div>
                  ))}
                </div>
                {totalDsStock > 0 && (
                  <span className="text-[10px] px-2 py-0.5 rounded-full font-semibold" style={{ background: "rgba(52,211,153,0.1)", color: "#34d399" }}>
                    {totalDsStock} slots left
                  </span>
                )}
              </div>
            </div>
          </button>
        </div>
      </div>

      <div
        className="rounded-[18px] p-5"
        style={{ background: "rgba(20,184,166,0.04)", border: "1px solid rgba(20,184,166,0.08)" }}
      >
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {[
            { icon: Video, title: "Video Editing", desc: "Professional video ad creation" },
            { icon: Rocket, title: "Campaign Launch", desc: "Complete setup & launch" },
            { icon: Sparkles, title: "Ad Copy Writing", desc: "Engaging ad copy included" },
            { icon: Zap, title: "Quick Delivery", desc: "Fast turnaround time" },
          ].map((item) => (
            <div key={item.title} className="text-center space-y-2">
              <div className="w-10 h-10 rounded-xl mx-auto flex items-center justify-center" style={{ background: "rgba(20,184,166,0.1)" }}>
                <item.icon className="w-5 h-5" style={{ color: "#2dd4bf" }} />
              </div>
              <p className="text-xs font-semibold text-white">{item.title}</p>
              <p className="text-[10px]" style={{ color: "#64748b" }}>{item.desc}</p>
            </div>
          ))}
        </div>
      </div>

      <div
        className="rounded-[18px] p-5"
        style={{
          background: "#0f1d2f",
          border: "1px solid rgba(255,255,255,0.04)",
        }}
      >
        <div className="flex flex-col sm:flex-row items-center gap-4 text-center sm:text-left">
          <div
            className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
            style={{ background: "rgba(251,191,36,0.1)" }}
          >
            <Sparkles className="w-5 h-5" style={{ color: "#fbbf24" }} />
          </div>
          <div className="flex-1">
            <p className="text-sm font-semibold text-white">Looking for OTT & App Subscriptions?</p>
            <p className="text-xs" style={{ color: "#64748b" }}>YouTube Premium, Amazon Prime, Sony LIV and more available in Subscriptions.</p>
          </div>
          <Link href="/dashboard/subscriptions">
            <Button
              variant="outline"
              size="sm"
              className="rounded-xl gap-1.5 text-xs"
              style={{ borderColor: "rgba(251,191,36,0.2)", color: "#fbbf24" }}
              data-testid="button-go-subscriptions"
            >
              View Subscriptions <ArrowRight className="w-3.5 h-3.5" />
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
