import { useState, useEffect, useMemo } from "react";
import { useLocation } from "wouter";
import { useAuth } from "@/lib/auth-context";
import { OttApps, Orders, Wallet, SubRequests } from "@/lib/firestore";
import type { OttApp } from "@shared/schema";
import {
  ArrowLeft, Loader2, Ban, Check, ArrowRight, Clock,
  Zap, Shield, Headphones, BadgeCheck, Tv, ChevronDown, ChevronUp,
  Sparkles, Crown,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";

const FILTER_TABS = ["All", "OTT", "Music", "Productivity", "Popular"] as const;
type FilterKey = (typeof FILTER_TABS)[number];

function getAppCategory(app: OttApp): string {
  const n = (app.name || "").toLowerCase();
  if (["youtube", "spotify", "gaana", "jiosaavn", "wynk", "hungama music"].some((k) => n.includes(k))) return "Music";
  if (["canva", "chatgpt", "grammarly", "notion", "linkedin"].some((k) => n.includes(k))) return "Productivity";
  return "OTT";
}

export default function SubscriptionsPage() {
  const { user } = useAuth();
  const [, navigate] = useLocation();
  const { toast } = useToast();

  const [apps, setApps] = useState<OttApp[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [loadingApp, setLoadingApp] = useState<string | null>(null);
  const [requestedApps, setRequestedApps] = useState<Set<string>>(new Set());
  const [pendingOrderAppNames, setPendingOrderAppNames] = useState<Set<string>>(new Set());
  const [expandedDescs, setExpandedDescs] = useState<Set<string>>(new Set());
  const [activeFilter, setActiveFilter] = useState<FilterKey>("All");

  useEffect(() => {
    setLoading(true);
    setError(null);
    OttApps.getAll()
      .then((data) => setApps(data))
      .catch(() => setError("Failed to load subscriptions. Please try again."))
      .finally(() => setLoading(false));

    if (user) {
      Orders.getByUser(user.id).then((orders) => {
        const pending = new Set<string>();
        orders.forEach((o) => {
          if (o.service_name === "Premium Subscription" && o.status === "pending") {
            if (o.plan) pending.add(o.plan);
          }
        });
        setPendingOrderAppNames(pending);
      }).catch(() => {});
    }
  }, [user]);

  const filteredApps = useMemo(() => {
    if (activeFilter === "All") return apps;
    if (activeFilter === "Popular") return apps.filter((a) => {
      const sc = typeof a.stockCount === "number" ? a.stockCount : parseInt(String(a.stockCount ?? "0"), 10) || 0;
      return sc > 0 && sc <= 10;
    });
    return apps.filter((a) => getAppCategory(a) === activeFilter);
  }, [apps, activeFilter]);

  async function handleRequest(app: OttApp) {
    if (!user) { navigate("/auth"); return; }
    if (pendingOrderAppNames.has(app.name)) {
      toast({ title: "Order Pending", description: `You already have a pending order for ${app.name}`, variant: "destructive" });
      return;
    }
    const stock = typeof app.stockCount === "number" ? app.stockCount : parseInt(String(app.stockCount ?? "0"), 10) || 0;
    if (stock <= 0) {
      toast({ title: "Unavailable", description: "This app is currently out of stock.", variant: "destructive" });
      return;
    }
    setLoadingApp(app.id);
    const priceRs = parseInt(app.price.replace(/,/g, ""), 10) || 0;
    try {
      const balance = await Wallet.getRupeeBalance(user.id);
      if (balance < priceRs) {
        toast({
          title: "Insufficient Balance",
          description: `You need ₹${priceRs.toLocaleString("en-IN")} but have ₹${balance.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}. Please add money first.`,
          variant: "destructive",
        });
        setLoadingApp(null);
        return;
      }
      let newStock: number;
      try { newStock = await OttApps.decrementStock(app.id); } catch {
        toast({ title: "Unavailable", description: "This app just went out of stock.", variant: "destructive" });
        setLoadingApp(null);
        return;
      }
      setApps((prev) => prev.map((a) => a.id === app.id ? { ...a, stockCount: newStock, outOfStock: newStock <= 0 } : a));
      await SubRequests.save({ appId: app.id, appName: app.name, userName: user.name, userEmail: user.email });
      const order = await Orders.create({
        user_id: user.id, user_name: user.name, user_email: user.email,
        service_name: "Premium Subscription", plan: app.name, price: app.price,
        details: `Duration: ${app.durationMonths ? app.durationMonths + " Month(s)" : app.durationYear ? app.durationYear + " Year(s)" : "N/A"} | Paid via Wallet (₹${priceRs})`,
      });
      await Wallet.addRupees(user.id, -priceRs);
      await Wallet.addTransaction({
        userId: user.id, type: "deduction", coins: 0, amountRupees: -priceRs,
        description: `Subscription: ${app.name}`, orderId: order.id, createdAt: new Date().toISOString(),
      });
      setRequestedApps((prev) => new Set(prev).add(app.id));
      setPendingOrderAppNames((prev) => new Set(prev).add(app.name));
      toast({ title: "Subscribed!", description: `Your ${app.name} subscription has been purchased for ₹${priceRs}.` });
    } catch {
      toast({ title: "Error", description: "Failed to process. Please try again.", variant: "destructive" });
    } finally { setLoadingApp(null); }
  }

  return (
    <div className="min-h-full" data-testid="subscriptions-page">
      <div className="max-w-4xl mx-auto p-4 md:p-6 lg:p-8 space-y-6">

        {/* Header */}
        <div className="flex items-center gap-3 flex-wrap">
          <Button variant="ghost" size="icon" onClick={() => navigate("/services")} data-testid="button-back" className="flex-shrink-0">
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <div className="flex-1 min-w-0">
            <h1 className="text-xl font-bold leading-tight">Premium Apps</h1>
            <p className="text-xs" style={{ color: "#64748b" }}>Get premium app subscriptions at the best prices</p>
          </div>
          {apps.length > 0 && (
            <span
              className="text-[11px] font-semibold px-3 py-1 rounded-full"
              style={{ background: "rgba(20,184,166,0.1)", color: "#2dd4bf" }}
            >
              {apps.length}+ Apps Available
            </span>
          )}
        </div>

        {/* Hero Card */}
        <div
          className="relative rounded-[20px] overflow-hidden"
          style={{
            background: "linear-gradient(135deg, #0c1a2e 0%, #0f2136 40%, #122a40 100%)",
            border: "1px solid rgba(20,184,166,0.08)",
            boxShadow: "0 8px 40px rgba(0,0,0,0.3), inset 0 1px 0 rgba(255,255,255,0.03)",
          }}
        >
          <div className="absolute top-0 right-0 w-64 h-64 rounded-full" style={{ background: "radial-gradient(circle, rgba(20,184,166,0.06) 0%, transparent 70%)" }} />
          <div className="absolute bottom-0 left-0 w-48 h-48 rounded-full" style={{ background: "radial-gradient(circle, rgba(168,85,247,0.04) 0%, transparent 70%)" }} />

          <div className="relative z-10 p-6 md:p-8">
            <div className="flex flex-col sm:flex-row sm:items-center gap-4">
              <div className="flex-1 space-y-3">
                <div className="flex items-center gap-2">
                  <Crown className="w-5 h-5" style={{ color: "#fbbf24" }} />
                  <h2 className="text-lg md:text-xl font-bold text-white">Get Premium Access</h2>
                </div>
                <p className="text-sm leading-relaxed" style={{ color: "rgba(255,255,255,0.55)" }}>
                  Access premium apps and streaming services at unbeatable prices. Instant delivery, genuine subscriptions, full warranty.
                </p>
                <div className="flex flex-wrap items-center gap-3 pt-1">
                  {[
                    { icon: Zap, label: "Instant Delivery" },
                    { icon: Shield, label: "Best Price" },
                    { icon: Headphones, label: "24/7 Support" },
                  ].map((h) => (
                    <span
                      key={h.label}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] font-semibold"
                      style={{ background: "rgba(20,184,166,0.08)", color: "#2dd4bf", border: "1px solid rgba(20,184,166,0.12)" }}
                    >
                      <h.icon className="w-3 h-3" /> {h.label}
                    </span>
                  ))}
                </div>
              </div>
              <div className="hidden sm:flex items-center justify-center w-28 h-28 rounded-2xl flex-shrink-0" style={{ background: "rgba(20,184,166,0.06)" }}>
                <Sparkles className="w-12 h-12" style={{ color: "rgba(20,184,166,0.3)" }} />
              </div>
            </div>
          </div>
        </div>

        {/* Filter Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
          {FILTER_TABS.map((tab) => {
            const isActive = activeFilter === tab;
            return (
              <button
                key={tab}
                onClick={() => setActiveFilter(tab)}
                className="px-4 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all duration-200"
                style={{
                  background: isActive ? "rgba(20,184,166,0.15)" : "rgba(255,255,255,0.03)",
                  color: isActive ? "#2dd4bf" : "#64748b",
                  border: isActive ? "1px solid rgba(20,184,166,0.2)" : "1px solid rgba(255,255,255,0.04)",
                }}
                data-testid={`filter-${tab.toLowerCase()}`}
              >
                {tab}
              </button>
            );
          })}
        </div>

        {/* Content */}
        {loading ? (
          <div className="flex flex-col items-center justify-center py-16 gap-3">
            <Loader2 className="w-8 h-8 animate-spin" style={{ color: "#2dd4bf" }} />
            <p className="text-xs" style={{ color: "#64748b" }}>Loading subscriptions...</p>
          </div>
        ) : error ? (
          <div className="text-center py-16" data-testid="subscriptions-error">
            <Tv className="w-12 h-12 mx-auto mb-3" style={{ color: "#475569" }} />
            <p className="text-sm font-semibold text-red-400">{error}</p>
            <Button
              variant="outline"
              className="mt-4 rounded-xl"
              onClick={() => {
                setLoading(true); setError(null);
                OttApps.getAll().then(setApps).catch(() => setError("Failed to load subscriptions.")).finally(() => setLoading(false));
              }}
              data-testid="button-retry-subscriptions"
            >
              Retry
            </Button>
          </div>
        ) : filteredApps.length === 0 ? (
          <div className="text-center py-16">
            <div
              className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-3"
              style={{ background: "rgba(255,255,255,0.03)" }}
            >
              <Tv className="w-8 h-8" style={{ color: "#334155" }} />
            </div>
            <p className="text-sm font-semibold text-white">No apps in this category</p>
            <p className="text-xs mt-1" style={{ color: "#64748b" }}>Try a different filter or check back later</p>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2">
            {filteredApps.map((app) => {
              const isRequested = requestedApps.has(app.id);
              const hasPendingOrder = pendingOrderAppNames.has(app.name);
              const isLoading = loadingApp === app.id;
              const sc = typeof app.stockCount === "number" ? app.stockCount : parseInt(String(app.stockCount ?? "0"), 10) || 0;
              const isOutOfStock = sc <= 0;
              const priceRs = parseInt(app.price.replace(/,/g, ""), 10) || 0;
              const duration = app.durationYear && parseInt(app.durationYear) > 0 ? "Yearly" : app.durationMonths && parseInt(app.durationMonths) > 1 ? `${app.durationMonths} Months` : "Monthly";
              const durationSuffix = app.durationYear && parseInt(app.durationYear) > 0 ? "/yr" : app.durationMonths && parseInt(app.durationMonths) > 1 ? `/${app.durationMonths}mo` : "/mo";
              const hasLongDesc = (app.description || "").length > 80;
              const isExpanded = expandedDescs.has(app.id);
              const appColor = app.color || "#2dd4bf";

              const stockBadge = sc <= 0
                ? { bg: "rgba(239,68,68,0.1)", color: "#f87171", border: "rgba(239,68,68,0.15)", text: "Out of Stock" }
                : sc <= 5
                ? { bg: "rgba(251,191,36,0.1)", color: "#fbbf24", border: "rgba(251,191,36,0.15)", text: `Only ${sc} left` }
                : { bg: "rgba(52,211,153,0.1)", color: "#34d399", border: "rgba(52,211,153,0.15)", text: `${sc} in stock` };

              return (
                <div
                  key={app.id}
                  className={`rounded-[18px] overflow-hidden transition-all duration-200 ${isOutOfStock ? "opacity-60" : ""}`}
                  style={{
                    background: "#0f1d2f",
                    border: "1px solid rgba(255,255,255,0.04)",
                  }}
                  onMouseEnter={(e) => { if (!isOutOfStock) { e.currentTarget.style.borderColor = `${appColor}30`; e.currentTarget.style.boxShadow = `0 4px 24px ${appColor}10`; } }}
                  onMouseLeave={(e) => { e.currentTarget.style.borderColor = "rgba(255,255,255,0.04)"; e.currentTarget.style.boxShadow = "none"; }}
                  data-testid={`app-card-${app.id}`}
                >
                  <div className="p-5 space-y-3">
                    {/* Top: Icon + Name + Stock Badge */}
                    <div className="flex items-center gap-3">
                      <div
                        className="w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0"
                        style={{ background: `${appColor}15`, border: `1px solid ${appColor}20` }}
                      >
                        <Tv className="w-5 h-5" style={{ color: appColor }} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h3 className="text-sm font-bold text-white truncate">{app.name}</h3>
                        <span className="text-[10px] font-medium" style={{ color: "#64748b" }}>{getAppCategory(app)}</span>
                      </div>
                      <span
                        className="text-[10px] font-semibold px-2 py-0.5 rounded-full flex-shrink-0"
                        style={{ background: stockBadge.bg, color: stockBadge.color, border: `1px solid ${stockBadge.border}` }}
                      >
                        {stockBadge.text}
                      </span>
                    </div>

                    {/* Description */}
                    {app.description ? (
                      <div>
                        <p className={`text-xs leading-relaxed ${isExpanded ? "" : "line-clamp-2"}`} style={{ color: "rgba(255,255,255,0.45)" }}>
                          {app.description}
                        </p>
                        {hasLongDesc && (
                          <button
                            onClick={() => setExpandedDescs((prev) => {
                              const next = new Set(prev);
                              if (next.has(app.id)) next.delete(app.id); else next.add(app.id);
                              return next;
                            })}
                            className="flex items-center gap-1 text-[11px] font-semibold mt-1 transition-colors"
                            style={{ color: "#2dd4bf" }}
                            data-testid={`button-toggle-desc-${app.id}`}
                          >
                            {isExpanded ? <><ChevronUp className="w-3 h-3" />Show less</> : <><ChevronDown className="w-3 h-3" />Read more</>}
                          </button>
                        )}
                      </div>
                    ) : (
                      <p className="text-xs" style={{ color: "rgba(255,255,255,0.3)" }}>Details will be added soon.</p>
                    )}

                    {/* Quick highlights */}
                    <div className="flex flex-wrap items-center gap-2">
                      {[
                        { icon: Zap, text: "Instant" },
                        { icon: BadgeCheck, text: "Genuine" },
                        { icon: Shield, text: "Warranty" },
                      ].map((h) => (
                        <span key={h.text} className="inline-flex items-center gap-1 text-[10px] font-medium" style={{ color: "#475569" }}>
                          <h.icon className="w-3 h-3" /> {h.text}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Bottom: Price + CTA */}
                  <div className="flex items-center justify-between gap-3 px-5 py-4" style={{ borderTop: "1px solid rgba(255,255,255,0.04)" }}>
                    <div>
                      <p className="text-[10px] uppercase tracking-wide font-semibold" style={{ color: "#64748b" }}>{duration}</p>
                      <div className="flex items-baseline gap-0.5">
                        <span className="text-lg font-bold" style={{ color: "#2dd4bf" }}>₹{priceRs.toLocaleString("en-IN")}</span>
                        <span className="text-xs" style={{ color: "#475569" }}>{durationSuffix}</span>
                      </div>
                    </div>

                    {isOutOfStock ? (
                      <div className="flex items-center gap-2 px-4 py-2 rounded-xl" style={{ background: "rgba(255,255,255,0.03)" }}>
                        <Ban className="w-4 h-4" style={{ color: "#475569" }} />
                        <span className="text-xs font-semibold" style={{ color: "#475569" }}>Unavailable</span>
                      </div>
                    ) : hasPendingOrder ? (
                      <div className="flex items-center gap-2 px-4 py-2 rounded-xl" style={{ background: "rgba(251,191,36,0.08)" }}>
                        <Clock className="w-4 h-4" style={{ color: "#fbbf24" }} />
                        <span className="text-xs font-bold" style={{ color: "#fbbf24" }}>Pending</span>
                      </div>
                    ) : (
                      <Button
                        onClick={() => handleRequest(app)}
                        disabled={isRequested || isLoading || !!loadingApp}
                        className="rounded-xl gap-2 text-xs font-semibold shadow-lg"
                        style={
                          isRequested
                            ? { background: "rgba(52,211,153,0.1)", color: "#34d399" }
                            : { background: "linear-gradient(135deg, #0d9488, #14b8a6)", boxShadow: "0 4px 20px rgba(20,184,166,0.25)" }
                        }
                        data-testid={`button-buy-${app.id}`}
                      >
                        {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : isRequested ? <><Check className="w-3.5 h-3.5" />Done</> : <>Buy Now <ArrowRight className="w-3.5 h-3.5" /></>}
                      </Button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Trust Section */}
        <div
          className="rounded-[18px] p-5"
          style={{ background: "rgba(20,184,166,0.03)", border: "1px solid rgba(20,184,166,0.06)" }}
        >
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {[
              { icon: Zap, title: "Instant Delivery", desc: "Delivered within minutes" },
              { icon: Shield, title: "Secure Payments", desc: "100% safe transactions" },
              { icon: BadgeCheck, title: "Genuine Access", desc: "Authorized subscriptions" },
              { icon: Headphones, title: "Customer Support", desc: "Help when you need it" },
            ].map((item) => (
              <div key={item.title} className="text-center space-y-1.5">
                <div className="w-9 h-9 rounded-lg mx-auto flex items-center justify-center" style={{ background: "rgba(20,184,166,0.08)" }}>
                  <item.icon className="w-4 h-4" style={{ color: "#2dd4bf" }} />
                </div>
                <p className="text-[11px] font-semibold text-white">{item.title}</p>
                <p className="text-[10px]" style={{ color: "#64748b" }}>{item.desc}</p>
              </div>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
}
