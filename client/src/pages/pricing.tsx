import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { CheckCircle2, Tv, Megaphone, ArrowRight, Star, Zap, Loader2 } from "lucide-react";
import { Link } from "wouter";
import { useScrollAnimation } from "@/hooks/use-scroll-animation";
import { OttApps, Settings } from "@/lib/firestore";
import type { OttApp } from "@shared/schema";

const GRADIENT_COLORS = [
  "from-red-500 to-red-600",
  "from-blue-500 to-blue-700",
  "from-indigo-500 to-indigo-700",
  "from-purple-500 to-purple-700",
  "from-green-500 to-green-700",
  "from-orange-500 to-orange-700",
  "from-pink-500 to-pink-700",
  "from-cyan-500 to-cyan-700",
];

export default function Pricing() {
  const plansAnim = useScrollAnimation(0.1);
  const metaAnim = useScrollAnimation(0.1);

  const [ottApps, setOttApps] = useState<OttApp[]>([]);
  const [loading, setLoading] = useState(true);
  const [metaWeeklyPrice, setMetaWeeklyPrice] = useState<number>(499);

  useEffect(() => {
    OttApps.getAll()
      .then(setOttApps)
      .catch(() => {})
      .finally(() => setLoading(false));

    Settings.getMetaAdsPricing()
      .then((p) => setMetaWeeklyPrice(p.weekly))
      .catch(() => {});
  }, []);

  return (
    <div className="flex flex-col" data-testid="page-pricing">
      <section className="relative overflow-hidden px-4 py-20 md:py-28">
        <div className="absolute inset-0 bg-gradient-to-br from-teal-50 via-cyan-50/50 to-white dark:from-teal-950/30 dark:via-cyan-950/20 dark:to-background" />
        <div className="absolute top-20 right-20 w-72 h-72 bg-teal-400/20 rounded-full blur-3xl" />
        <div className="absolute bottom-10 left-10 w-96 h-96 bg-cyan-400/10 rounded-full blur-3xl" />
        <div className="relative mx-auto max-w-[1200px] text-center">
          <div className="inline-flex items-center gap-2 rounded-full bg-teal-500/10 px-4 py-1.5 text-sm font-medium text-teal-600 dark:text-teal-400 mb-6 border border-teal-500/20">
            <Zap className="h-3.5 w-3.5" />
            Pricing
          </div>
          <h1 className="text-3xl font-bold tracking-tight md:text-4xl lg:text-5xl" data-testid="text-pricing-title">
            Simple, Transparent{" "}
            <span className="gradient-text">Pricing</span>
          </h1>
          <p className="mt-4 text-lg text-muted-foreground max-w-lg mx-auto">
            Get premium OTT subscriptions and digital marketing services at the best prices in India
          </p>
        </div>
      </section>

      <section ref={metaAnim.ref} className="px-4 py-8">
        <div className="mx-auto max-w-[1200px]">
          <div
            className={`glass-card rounded-2xl overflow-hidden mb-8 ${metaAnim.isVisible ? "animate-fade-in-up" : "opacity-0"}`}
            data-testid="card-meta-ads-pricing"
          >
            <div className="bg-gradient-to-r from-teal-500 via-teal-600 to-cyan-600 p-8">
              <div className="flex flex-col md:flex-row md:items-center gap-6">
                <div className="flex items-center gap-4">
                  <div className="rounded-2xl bg-white/20 p-4 shadow-lg">
                    <Megaphone className="h-8 w-8 text-white" />
                  </div>
                  <div>
                    <h3 className="text-2xl font-bold text-white">Meta Ads Setup</h3>
                    <p className="text-teal-100">Professional Ad Campaign Management</p>
                  </div>
                </div>
                <div className="md:ml-auto">
                  <Badge className="bg-white/20 text-white border-white/20 no-default-hover-elevate no-default-active-elevate text-sm px-3 py-1">
                    <Star className="h-3 w-3 mr-1 fill-white" /> Featured
                  </Badge>
                </div>
              </div>
            </div>
            <div className="p-8">
              <div className="mb-6 flex items-baseline gap-1">
                <span className="text-4xl font-bold gradient-text" data-testid="text-meta-price">₹{metaWeeklyPrice}</span>
                <span className="text-muted-foreground text-lg">/week</span>
              </div>
              <ul className="mb-8 grid gap-3 sm:grid-cols-2">
                {["Facebook & Instagram Campaigns", "Audience Targeting", "Ad Creative Design", "Weekly Reports", "Dedicated Manager", "Performance Optimization"].map((f) => (
                  <li key={f} className="flex items-center gap-2.5 text-sm">
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-teal-500" />
                    <span>{f}</span>
                  </li>
                ))}
              </ul>
              <Link href="/auth">
                <Button
                  size="lg"
                  className="bg-gradient-to-r from-teal-500 to-cyan-600 hover:from-teal-600 hover:to-cyan-700 text-white shadow-lg shadow-teal-500/25 border-0 rounded-xl px-8"
                  data-testid="button-order-meta-ads"
                >
                  Get Started
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section ref={plansAnim.ref} className="px-4 py-12 md:py-16">
        <div className="mx-auto max-w-[1200px]">
          <div className="text-center mb-10">
            <h2 className="text-2xl font-bold md:text-3xl">OTT Subscriptions</h2>
            <p className="mt-2 text-muted-foreground">Premium entertainment at budget-friendly prices</p>
          </div>

          {loading ? (
            <div className="flex items-center justify-center py-20 gap-3 text-muted-foreground">
              <Loader2 className="h-6 w-6 animate-spin text-teal-500" />
              <span>Loading plans…</span>
            </div>
          ) : ottApps.length === 0 ? (
            <div className="text-center py-16 text-muted-foreground">
              No subscription plans available right now. Check back soon.
            </div>
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {ottApps.map((app, i) => {
                const isFirst = i === 0;
                const gradient = GRADIENT_COLORS[i % GRADIENT_COLORS.length];
                return (
                  <div
                    key={app.id}
                    className={`relative glass-card card-hover rounded-2xl overflow-hidden ${isFirst ? "ring-2 ring-teal-500 shadow-xl shadow-teal-500/10" : ""} ${plansAnim.isVisible ? "animate-fade-in-up" : "opacity-0"}`}
                    style={{ animationDelay: `${i * 0.1}s` }}
                    data-testid={`card-plan-${app.id}`}
                  >
                    {isFirst && (
                      <div className="absolute -top-0 left-0 right-0">
                        <div className="flex justify-center">
                          <Badge className="bg-gradient-to-r from-teal-500 to-cyan-600 text-white border-0 rounded-b-lg rounded-t-none px-4 py-1 shadow-lg">
                            Most Popular
                          </Badge>
                        </div>
                      </div>
                    )}
                    <div className="p-6 pt-8">
                      <div className={`mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br ${gradient} shadow-lg`}>
                        <Tv className="h-5 w-5 text-white" />
                      </div>
                      <h3 className="text-lg font-semibold" data-testid={`text-plan-name-${app.id}`}>{app.name}</h3>
                      <div className="mt-3 flex items-baseline gap-1">
                        <span className="text-3xl font-bold tracking-tight" data-testid={`text-plan-price-${app.id}`}>₹{app.price}</span>
                        <span className="text-sm text-muted-foreground">/month</span>
                      </div>
                      {app.description && (
                        <p className="mt-2 text-xs text-muted-foreground line-clamp-2">{app.description}</p>
                      )}
                      <Link href="/auth">
                        <Button
                          className={`mt-5 w-full rounded-xl ${isFirst ? "bg-gradient-to-r from-teal-500 to-cyan-600 hover:from-teal-600 hover:to-cyan-700 text-white border-0 shadow-lg shadow-teal-500/20" : ""}`}
                          variant={isFirst ? "default" : "outline"}
                          data-testid={`button-plan-${app.id}`}
                        >
                          Subscribe Now
                        </Button>
                      </Link>
                      <div className="mt-4 space-y-1.5">
                        {app.outOfStock ? (
                          <p className="text-xs text-red-500 font-medium">Out of stock</p>
                        ) : (
                          <p className="text-xs text-teal-500 font-medium flex items-center gap-1">
                            <CheckCircle2 className="h-3.5 w-3.5" /> In stock
                          </p>
                        )}
                        {app.durationMonths && (
                          <p className="text-xs text-muted-foreground">Duration: {app.durationMonths} month{app.durationMonths !== "1" ? "s" : ""}</p>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
