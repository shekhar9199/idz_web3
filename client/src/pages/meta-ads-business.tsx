import { useState, useEffect, useRef } from "react";
import { useLocation } from "wouter";
import { ArrowLeft, Upload, Video, X, CheckCircle, Diamond, Rocket, Zap, Eye, EyeOff, Loader2 } from "lucide-react";
import { useAuth } from "@/lib/auth-context";
import { Orders, Wallet, Settings } from "@/lib/firestore";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";

type PlanKey = "setup-manage" | "one-time";

export default function MetaAdsBusinessPage() {
  const [, navigate] = useLocation();
  const { user } = useAuth();
  const { toast } = useToast();

  const [selectedPlan, setSelectedPlan] = useState<PlanKey | null>(null);
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [videoError, setVideoError] = useState("");
  const [loading, setLoading] = useState(false);
  const [uploadStatus, setUploadStatus] = useState("");
  const [booked, setBooked] = useState(false);
  const [customerName, setCustomerName] = useState(user?.name || "");
  const [customerPhone, setCustomerPhone] = useState(user?.phone || "");
  const [igId, setIgId] = useState("");
  const [igPassword, setIgPassword] = useState("");
  const [showIgPass, setShowIgPass] = useState(false);
  const [fbId, setFbId] = useState("");
  const [fbPassword, setFbPassword] = useState("");
  const [showFbPass, setShowFbPass] = useState(false);
  const [planPrices, setPlanPrices] = useState<Record<PlanKey, number>>({ "setup-manage": 499, "one-time": 349 });
  const [stock, setStock] = useState({ boSetupManage: 0, boOneTime: 0 });
  const fileInputRef = useRef<HTMLInputElement>(null);

  const PLAN_DEFS: { key: PlanKey; title: string; description: string; icon: any; features: string[]; badge?: string }[] = [
    {
      key: "setup-manage",
      title: "Setup & Manage Ads",
      description: "Complete ad management with ongoing optimization",
      icon: Rocket,
      badge: "Most Popular",
      features: ["Complete ad setup", "Ongoing management", "Daily monitoring", "Performance optimization", "Weekly reports", "All exclusive benefits"],
    },
    {
      key: "one-time",
      title: "One-Time Setup",
      description: "Professional one-time campaign setup",
      icon: Zap,
      features: ["Complete ad setup", "Basic targeting setup", "Campaign launch", "Video editing included", "Ad copy writing"],
    },
  ];

  useEffect(() => {
    Settings.getBusinessOwnerPricing().then((p: any) => {
      setPlanPrices({ "setup-manage": p.setupManage || 499, "one-time": p.oneTime || 349 });
    }).catch(() => {});
    Settings.getMetaAdsStock().then((s: any) => setStock({ boSetupManage: s.boSetupManage || 0, boOneTime: s.boOneTime || 0 })).catch(() => {});
  }, []);

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 100 * 1024 * 1024) { setVideoError("File must be under 100MB"); setVideoFile(null); return; }
    setVideoFile(file);
    setVideoError("");
  }

  function getStockKey(key: PlanKey): string {
    return key === "setup-manage" ? "boSetupManage" : "boOneTime";
  }

  async function handleProceed() {
    if (!selectedPlan) { toast({ title: "Please select a plan", variant: "destructive" }); return; }
    if (!videoFile) { toast({ title: "Please upload a video", variant: "destructive" }); return; }
    if (!customerName.trim()) { toast({ title: "Please enter your name", variant: "destructive" }); return; }
    if (customerPhone.replace(/[^0-9]/g, "").length < 10) { toast({ title: "Please enter a valid phone number", variant: "destructive" }); return; }
    if (!user) { toast({ title: "Please login first", variant: "destructive" }); return; }

    const planDef = PLAN_DEFS.find((p) => p.key === selectedPlan)!;
    const priceRs = planPrices[selectedPlan];

    setLoading(true);
    setUploadStatus("Checking balance...");

    try {
      const balance = await Wallet.getRupeeBalance(user.id);
      if (balance < priceRs) {
        toast({ title: "Insufficient Balance", description: `Need ₹${priceRs}, have ₹${balance.toFixed(2)}. Add money to wallet first.`, variant: "destructive" });
        setLoading(false);
        return;
      }

      setUploadStatus("Uploading video...");
      let videoUrl = "";
      try {
        const formData = new FormData();
        formData.append("video", videoFile, videoFile.name);
        const uploadRes = await fetch("/api/upload-video", { method: "POST", body: formData });
        if (uploadRes.ok) {
          const uploadData = await uploadRes.json();
          videoUrl = uploadData.url;
        } else {
          videoUrl = `[upload-pending] ${videoFile.name}`;
        }
      } catch {
        videoUrl = `[upload-pending] ${videoFile.name}`;
      }

      setUploadStatus("Processing order...");

      const stockKey = getStockKey(selectedPlan);
      const remaining = await Settings.decrementMetaAdsStock(stockKey);
      if (remaining < 0) {
        toast({ title: "Out of Stock", description: "This plan just went out of stock", variant: "destructive" });
        setStock((prev) => ({ ...prev, [stockKey]: 0 }));
        setLoading(false);
        return;
      }
      setStock((prev) => ({ ...prev, [stockKey]: remaining }));

      const detailParts = [
        `FB Phone: ${customerPhone.trim()}`,
        fbId.trim() ? `FB ID: ${fbId.trim()}` : "",
        fbPassword.trim() ? `FB Pass: ${fbPassword.trim()}` : "",
        igId.trim() ? `IG ID: ${igId.trim()}` : "",
        igPassword.trim() ? `IG Pass: ${igPassword.trim()}` : "",
        `Video: ${videoFile.name}`,
        `Paid via Wallet (₹${priceRs})`,
      ].filter(Boolean).join(" | ");

      const order = await Orders.create({
        user_id: user.id, user_name: customerName.trim(), user_email: user.email || "",
        service_name: "Meta Ads Setup (Business Owner)", plan: planDef.title,
        price: String(priceRs), details: detailParts, video_url: videoUrl,
        customer_phone: customerPhone.trim(),
        ig_id: igId.trim() || undefined, ig_password: igPassword.trim() || undefined,
        fb_id: fbId.trim() || undefined, fb_password: fbPassword.trim() || undefined,
      });

      await Wallet.addRupees(user.id, -priceRs);
      await Wallet.addTransaction({
        userId: user.id, type: "deduction", coins: 0, amountRupees: -priceRs,
        description: `Payment for ${planDef.title}`, orderId: order.id,
        createdAt: new Date().toISOString(),
      });

      setBooked(true);
    } catch (err: any) {
      console.error("Business Owner order error:", err);
      toast({ title: "Error", description: "Failed to process your order. Please try again.", variant: "destructive" });
    } finally {
      setLoading(false);
      setUploadStatus("");
    }
  }

  if (booked) {
    return (
      <div className="min-h-full flex flex-col items-center justify-center p-6" data-testid="order-success">
        <div className="w-20 h-20 rounded-full bg-green-100 dark:bg-green-900/20 flex items-center justify-center mb-4">
          <CheckCircle className="w-12 h-12 text-green-500" />
        </div>
        <h1 className="text-xl font-bold mb-2" data-testid="text-order-placed">Order Placed!</h1>
        <p className="text-sm text-muted-foreground text-center mb-6">Your order has been placed successfully. Our team will start working on it shortly.</p>
        <Button onClick={() => navigate("/dashboard/orders")} className="bg-teal-600 hover:bg-teal-700 mb-3" data-testid="button-view-orders">View My Orders</Button>
        <Button onClick={() => navigate("/dashboard")} variant="outline" data-testid="button-go-home">Go to Home</Button>
      </div>
    );
  }

  const selectedPlanDef = PLAN_DEFS.find((p) => p.key === selectedPlan);
  const canProceed = selectedPlan && videoFile && customerName.trim() && customerPhone.replace(/[^0-9]/g, "").length >= 10;

  return (
    <div className="min-h-full pb-32" data-testid="meta-ads-business-page">
      <div className="flex items-center gap-3 px-5 py-4 border-b">
        <Button variant="ghost" size="icon" onClick={() => navigate("/dashboard/meta-ads")} data-testid="button-back">
          <ArrowLeft className="w-5 h-5" />
        </Button>
        <div className="flex items-center gap-1.5">
          <Diamond className="w-4 h-4 text-amber-500" />
          <h1 className="font-bold">Business Owner</h1>
        </div>
      </div>

      <div className="max-w-lg mx-auto p-5 space-y-5">
        <Card>
          <CardContent className="p-5">
            <div className="flex items-center gap-2 mb-3">
              <span className="w-6 h-6 rounded-full bg-teal-600 text-white text-xs flex items-center justify-center font-bold">1</span>
              <h2 className="font-bold text-sm">Upload Your Video</h2>
            </div>
            <p className="text-xs text-muted-foreground mb-4">Upload your business video (max 60 sec, 100MB)</p>

            {!videoFile ? (
              <button
                onClick={() => fileInputRef.current?.click()}
                className="w-full border-2 border-dashed border-muted-foreground/30 rounded-md p-8 flex flex-col items-center gap-2 hover:border-teal-500 transition-colors"
                data-testid="button-upload-video"
              >
                <div className="w-14 h-14 rounded-md bg-teal-50 dark:bg-teal-900/20 flex items-center justify-center">
                  <Video className="w-7 h-7 text-teal-600" />
                </div>
                <span className="text-sm font-medium">Tap to upload video</span>
                <span className="text-xs text-muted-foreground">MP4, MOV, AVI</span>
              </button>
            ) : (
              <div className="flex items-center gap-3 p-3 bg-green-50 dark:bg-green-900/20 rounded-md border border-green-200 dark:border-green-800/30">
                <div className="w-10 h-10 rounded-md bg-green-100 dark:bg-green-800/30 flex items-center justify-center"><Video className="w-5 h-5 text-green-600" /></div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate" data-testid="text-video-name">{videoFile.name}</p>
                  <p className="text-xs text-muted-foreground">{(videoFile.size / (1024 * 1024)).toFixed(1)} MB</p>
                </div>
                <Button variant="ghost" size="icon" onClick={() => { setVideoFile(null); setVideoError(""); }} data-testid="button-remove-video">
                  <X className="w-4 h-4 text-red-500" />
                </Button>
              </div>
            )}
            <input ref={fileInputRef} type="file" accept="video/*" className="hidden" onChange={handleFileChange} data-testid="input-video-file" />
            {videoError && <p className="text-xs text-red-500 mt-2" data-testid="text-video-error">{videoError}</p>}
          </CardContent>
        </Card>

        <div className="bg-amber-50 dark:bg-amber-900/10 border border-amber-200 dark:border-amber-800/30 rounded-md p-5">
          <div className="flex items-center gap-2 mb-3">
            <span className="px-2 py-0.5 bg-amber-500 text-white text-[10px] font-bold rounded-full flex items-center gap-1"><Diamond className="w-3 h-3" /> EXCLUSIVE</span>
          </div>
          <h3 className="font-bold text-amber-900 dark:text-amber-200 mb-1">Exclusive for Business Owners</h3>
          <p className="text-xs text-amber-700 dark:text-amber-300 mb-3">Premium perks included with every plan</p>
          {["Professional video editing", "Text & CTA overlays", "Background music", "Ad copy writing", "Strategy consultation call"].map((b) => (
            <div key={b} className="flex items-center gap-2 py-1"><CheckCircle className="w-3.5 h-3.5 text-amber-500 flex-shrink-0" /><span className="text-xs text-amber-800 dark:text-amber-200">{b}</span></div>
          ))}
        </div>

        <Card>
          <CardContent className="p-5">
            <div className="flex items-center gap-2 mb-3">
              <span className="w-6 h-6 rounded-full bg-teal-600 text-white text-xs flex items-center justify-center font-bold">2</span>
              <h2 className="font-bold text-sm">Select Ads Plan</h2>
            </div>
            <div className="space-y-3">
              {PLAN_DEFS.map((plan) => {
                const isSelected = selectedPlan === plan.key;
                const price = planPrices[plan.key];
                const stockKey = getStockKey(plan.key);
                const count = stock[stockKey as keyof typeof stock] || 0;
                return (
                  <button
                    key={plan.key}
                    onClick={() => { if (count <= 0) { toast({ title: "Out of Stock", variant: "destructive" }); return; } setSelectedPlan(plan.key === selectedPlan ? null : plan.key); }}
                    className={`w-full text-left p-4 rounded-md border-2 transition-all ${isSelected ? "border-teal-500 bg-teal-50/50 dark:bg-teal-900/10" : "border-muted"}`}
                    data-testid={`button-plan-${plan.key}`}
                  >
                    <div className="flex items-start gap-3">
                      <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center mt-0.5 ${isSelected ? "border-teal-500" : "border-muted-foreground/40"}`}>
                        {isSelected && <div className="w-3 h-3 rounded-full bg-teal-500" />}
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-bold text-sm">{plan.title}</span>
                          {plan.badge && <span className="text-[10px] bg-orange-500 text-white px-1.5 py-0.5 rounded-full font-bold">{plan.badge}</span>}
                          <span className={`text-[10px] px-1.5 py-0.5 rounded-full font-semibold ${count > 0 ? "bg-green-100 text-green-700 dark:bg-green-900/20 dark:text-green-400" : "bg-red-100 text-red-700 dark:bg-red-900/20 dark:text-red-400"}`}>
                            {count > 0 ? `${count} left` : "Out of stock"}
                          </span>
                        </div>
                        <p className="text-xs text-muted-foreground mt-0.5">{plan.description}</p>
                        {isSelected && (
                          <div className="mt-3 space-y-1.5">
                            {plan.features.map((f) => (
                              <div key={f} className="flex items-center gap-1.5"><CheckCircle className="w-3.5 h-3.5 text-green-500 flex-shrink-0" /><span className="text-xs text-muted-foreground">{f}</span></div>
                            ))}
                          </div>
                        )}
                      </div>
                      <span className="text-teal-600 font-bold text-sm">₹{price}</span>
                    </div>
                  </button>
                );
              })}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-5">
            <div className="flex items-center gap-2 mb-4">
              <span className="w-6 h-6 rounded-full bg-teal-600 text-white text-xs flex items-center justify-center font-bold">3</span>
              <h2 className="font-bold text-sm">Your Details</h2>
            </div>
            <div className="space-y-3">
              <Input placeholder="Your Name" value={customerName} onChange={(e) => setCustomerName(e.target.value)} data-testid="input-customer-name" />
              <Input placeholder="Phone Number" value={customerPhone} onChange={(e) => setCustomerPhone(e.target.value)} data-testid="input-customer-phone" />
              <Input placeholder="Instagram ID (optional)" value={igId} onChange={(e) => setIgId(e.target.value)} data-testid="input-ig-id" />
              <div className="relative">
                <Input
                  type={showIgPass ? "text" : "password"}
                  placeholder="Instagram Password (optional)"
                  value={igPassword}
                  onChange={(e) => setIgPassword(e.target.value)}
                  className="pr-10"
                  data-testid="input-ig-password"
                />
                <button
                  type="button"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                  onClick={() => setShowIgPass(!showIgPass)}
                  data-testid="button-toggle-ig-pass"
                >
                  {showIgPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              <Input placeholder="Facebook ID (optional)" value={fbId} onChange={(e) => setFbId(e.target.value)} data-testid="input-fb-id" />
              <div className="relative">
                <Input
                  type={showFbPass ? "text" : "password"}
                  placeholder="Facebook Password (optional)"
                  value={fbPassword}
                  onChange={(e) => setFbPassword(e.target.value)}
                  className="pr-10"
                  data-testid="input-fb-password"
                />
                <button
                  type="button"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                  onClick={() => setShowFbPass(!showFbPass)}
                  data-testid="button-toggle-fb-pass"
                >
                  {showFbPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="fixed bottom-0 left-0 right-0 bg-background border-t p-4 z-40">
        <div className="max-w-lg mx-auto flex items-center gap-4">
          {selectedPlanDef && (
            <div>
              <p className="text-xs text-muted-foreground">Total</p>
              <p className="text-lg font-bold text-teal-600" data-testid="text-total-price">₹{planPrices[selectedPlan!]}</p>
            </div>
          )}
          <Button
            onClick={handleProceed}
            disabled={!canProceed || loading}
            className="flex-1 bg-teal-600 hover:bg-teal-700"
            data-testid="button-proceed"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin mr-2" />
                {uploadStatus || "Processing..."}
              </>
            ) : "Proceed to Pay"}
          </Button>
        </div>
      </div>
    </div>
  );
}
