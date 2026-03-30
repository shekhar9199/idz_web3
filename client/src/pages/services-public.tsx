import { useState, useEffect } from "react";
import { Link } from "wouter";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Shield,
  CheckCircle2,
  ArrowRight,
  Megaphone,
  Tv,
  TrendingUp,
  Headphones,
  BadgeCheck,
  Zap,
  Star,
  Loader2,
} from "lucide-react";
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

const metaAdsFeatures = [
  "Facebook & Instagram Ad Campaigns",
  "Targeted Audience Setup",
  "Ad Creative Design",
  "Performance Tracking & Reporting",
  "Weekly Optimization",
  "Dedicated Campaign Manager",
];

const howItWorks = [
  { step: "1", title: "Choose Service", description: "Browse and select the service you need", icon: Zap, color: "from-teal-500 to-emerald-500" },
  { step: "2", title: "Place Order", description: "Fill in the details and place your order", icon: Shield, color: "from-cyan-500 to-blue-500" },
  { step: "3", title: "Team Connects", description: "Our expert team connects with you", icon: Headphones, color: "from-purple-500 to-indigo-500" },
  { step: "4", title: "Delivered", description: "Service delivered to your satisfaction", icon: CheckCircle2, color: "from-orange-500 to-pink-500" },
];

type Category = "popular" | "business" | "ott" | "offers";

export default function ServicesPublic() {
  const [category, setCategory] = useState<Category>("popular");
  const servicesAnim = useScrollAnimation(0.1);
  const howAnim = useScrollAnimation(0.1);

  const [ottApps, setOttApps] = useState<OttApp[]>([]);
  const [ottLoading, setOttLoading] = useState(true);
  const [metaWeeklyPrice, setMetaWeeklyPrice] = useState<number>(499);
  const [metaLoading, setMetaLoading] = useState(true);

  useEffect(() => {
    OttApps.getAll()
      .then(setOttApps)
      .catch(() => {})
      .finally(() => setOttLoading(false));

    Settings.getMetaAdsPricing()
      .then((p) => setMetaWeeklyPrice(p.weekly))
      .catch(() => {})
      .finally(() => setMetaLoading(false));
  }, []);

  return (
    <div className="flex flex-col" data-testid="page-services-public">
      <section className="relative overflow-hidden px-4 py-20 md:py-28">
        <div className="absolute inset-0 bg-gradient-to-br from-teal-50 via-cyan-50/50 to-white dark:from-teal-950/30 dark:via-cyan-950/20 dark:to-background" />
        <div className="absolute top-10 left-20 w-72 h-72 bg-teal-400/20 rounded-full blur-3xl" />
        <div className="absolute bottom-10 right-10 w-96 h-96 bg-cyan-400/10 rounded-full blur-3xl" />
        <div className="relative mx-auto max-w-[1200px] text-center">
          <div className="inline-flex items-center gap-2 rounded-full bg-teal-500/10 px-4 py-1.5 text-sm font-medium text-teal-600 dark:text-teal-400 mb-6 border border-teal-500/20">
            <Star className="h-3.5 w-3.5" />
            Our Services
          </div>
          <h1 className="text-3xl font-bold tracking-tight md:text-4xl lg:text-5xl" data-testid="text-services-public-title">
            Grow Faster.{" "}
            <span className="gradient-text">Save More.</span>
          </h1>
          <p className="mt-4 text-lg text-muted-foreground max-w-lg mx-auto">
            Marketing, subscriptions, and digital services — all in one place.
          </p>
        </div>
      </section>

      <section className="border-b px-4 py-6 bg-card/30">
        <div className="mx-auto flex max-w-[1200px] flex-wrap items-center justify-center gap-8">
          {[
            { icon: Shield, text: "Secure Payments" },
            { icon: BadgeCheck, text: "Verified Services" },
            { icon: Headphones, text: "24/7 Support" },
          ].map((item) => (
            <div key={item.text} className="flex items-center gap-2.5 text-sm">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-teal-500 to-cyan-600">
                <item.icon className="h-4 w-4 text-white" />
              </div>
              <span className="font-medium">{item.text}</span>
            </div>
          ))}
        </div>
      </section>

      <section className="border-b bg-gradient-to-r from-teal-600 via-teal-700 to-cyan-700 px-4 py-10">
        <div className="mx-auto grid max-w-[1200px] grid-cols-3 gap-8">
          {[
            { value: "500+", label: "Campaigns" },
            { value: "98%", label: "Success Rate" },
            { value: "24/7", label: "Support" },
          ].map((stat) => (
            <div key={stat.label} className="text-center">
              <p className="text-3xl font-bold text-white">{stat.value}</p>
              <p className="text-sm text-teal-100 mt-1">{stat.label}</p>
            </div>
          ))}
        </div>
      </section>

      <section ref={servicesAnim.ref} className="px-4 py-12 md:py-16">
        <div className="mx-auto max-w-[1200px]">
          <Tabs value={category} onValueChange={(v) => setCategory(v as Category)}>
            <TabsList className="mb-8 grid w-full grid-cols-4 rounded-xl bg-muted/50 p-1">
              <TabsTrigger value="popular" className="rounded-lg" data-testid="tab-popular">Popular</TabsTrigger>
              <TabsTrigger value="business" className="rounded-lg" data-testid="tab-business">Business Growth</TabsTrigger>
              <TabsTrigger value="ott" className="rounded-lg" data-testid="tab-ott">OTT Subscriptions</TabsTrigger>
              <TabsTrigger value="offers" className="rounded-lg" data-testid="tab-offers">Offers</TabsTrigger>
            </TabsList>
          </Tabs>

          {(category === "popular" || category === "business") && (
            <div
              className={`glass-card rounded-2xl overflow-hidden mb-8 ${servicesAnim.isVisible ? "animate-fade-in-up" : "opacity-0"}`}
              data-testid="card-meta-ads"
            >
              <div className="bg-gradient-to-r from-teal-500 via-teal-600 to-cyan-600 p-8">
                <div className="flex flex-col md:flex-row md:items-center gap-4">
                  <div className="flex items-center gap-4">
                    <div className="rounded-2xl bg-white/20 p-4 shadow-lg">
                      <Megaphone className="h-8 w-8 text-white" />
                    </div>
                    <div>
                      <h3 className="text-xl font-bold text-white">Meta Ads Setup</h3>
                      <p className="text-teal-100">Facebook & Instagram Ad Campaigns</p>
                    </div>
                  </div>
                  <Badge className="md:ml-auto bg-white/20 text-white border-white/20 no-default-hover-elevate no-default-active-elevate w-fit">
                    <Star className="h-3 w-3 mr-1 fill-white" /> Featured
                  </Badge>
                </div>
              </div>
              <div className="p-8">
                <div className="mb-5 flex items-baseline gap-1">
                  {metaLoading ? (
                    <Loader2 className="h-6 w-6 animate-spin text-teal-500" />
                  ) : (
                    <>
                      <span className="text-4xl font-bold gradient-text" data-testid="text-meta-price">₹{metaWeeklyPrice}</span>
                      <span className="text-muted-foreground text-lg">/week</span>
                    </>
                  )}
                </div>
                <ul className="mb-6 grid gap-3 sm:grid-cols-2">
                  {metaAdsFeatures.map((f) => (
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
                    Order Now
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                </Link>
              </div>
            </div>
          )}

          {(category === "popular" || category === "ott") && (
            <div>
              <h3 className="mb-6 text-xl font-bold">OTT Subscriptions</h3>
              {ottLoading ? (
                <div className="flex items-center justify-center py-16 gap-3 text-muted-foreground">
                  <Loader2 className="h-6 w-6 animate-spin text-teal-500" />
                  <span>Loading plans…</span>
                </div>
              ) : ottApps.length === 0 ? (
                <div className="glass-card rounded-2xl flex flex-col items-center py-16 text-center">
                  <Tv className="h-10 w-10 text-muted-foreground/40 mb-3" />
                  <p className="font-medium text-muted-foreground">No subscription plans available right now</p>
                </div>
              ) : (
                <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
                  {ottApps.map((app, i) => (
                    <div
                      key={app.id}
                      className={`glass-card card-hover rounded-2xl p-6 ${servicesAnim.isVisible ? "animate-fade-in-up" : "opacity-0"}`}
                      style={{ animationDelay: `${i * 0.1}s` }}
                      data-testid={`card-ott-${app.id}`}
                    >
                      <div className={`mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br ${GRADIENT_COLORS[i % GRADIENT_COLORS.length]} shadow-lg`}>
                        <Tv className="h-5 w-5 text-white" />
                      </div>
                      <h4 className="font-semibold" data-testid={`text-ott-name-${app.id}`}>{app.name}</h4>
                      <div className="mt-2 flex items-baseline gap-1">
                        <span className="text-2xl font-bold" data-testid={`text-ott-price-${app.id}`}>₹{app.price}</span>
                        <span className="text-sm text-muted-foreground">/month</span>
                      </div>
                      {app.outOfStock && (
                        <p className="mt-1 text-xs text-red-500 font-medium">Out of stock</p>
                      )}
                      <Link href="/auth">
                        <Button
                          variant="outline"
                          className="mt-4 w-full rounded-xl border-2"
                          disabled={app.outOfStock}
                          data-testid={`button-subscribe-${app.id}`}
                        >
                          {app.outOfStock ? "Out of Stock" : "Subscribe"}
                        </Button>
                      </Link>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {category === "offers" && (
            <div className="glass-card rounded-2xl">
              <div className="flex flex-col items-center py-16 text-center">
                <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-muted mb-4">
                  <TrendingUp className="h-8 w-8 text-muted-foreground/50" />
                </div>
                <p className="font-medium text-muted-foreground">No active offers right now</p>
                <p className="mt-1 text-sm text-muted-foreground/70">
                  Check back soon for exciting deals and discounts!
                </p>
              </div>
            </div>
          )}
        </div>
      </section>

      <section ref={howAnim.ref} className="px-4 py-20 md:py-24 bg-gradient-to-b from-transparent via-teal-50/50 to-transparent dark:via-teal-950/10" data-testid="section-how-it-works">
        <div className="mx-auto max-w-[1200px]">
          <div className="text-center mb-14">
            <div className="inline-flex items-center gap-2 rounded-full bg-teal-500/10 px-4 py-1.5 text-sm font-medium text-teal-600 dark:text-teal-400 mb-4 border border-teal-500/20">
              How It Works
            </div>
            <h2 className="text-2xl font-bold tracking-tight md:text-3xl">
              Get Started in <span className="gradient-text">4 Easy Steps</span>
            </h2>
          </div>
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {howItWorks.map((item, i) => (
              <div
                key={item.step}
                className={`text-center ${howAnim.isVisible ? "animate-fade-in-up" : "opacity-0"}`}
                style={{ animationDelay: `${i * 0.15}s` }}
              >
                <div className={`mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br ${item.color} shadow-lg`}>
                  <item.icon className="h-7 w-7 text-white" />
                </div>
                <div className="text-xs font-bold text-teal-500 mb-2">STEP {item.step}</div>
                <h4 className="mb-2 font-semibold text-lg">{item.title}</h4>
                <p className="text-sm text-muted-foreground">{item.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
