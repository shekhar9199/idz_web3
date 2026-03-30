import { useState, useEffect } from "react";
import { useLocation, useSearch } from "wouter";
import { useAuth } from "@/lib/auth-context";
import { BusinessOwners } from "@/lib/firestore";
import type { BusinessOwnerData } from "@/lib/firestore";
import { ArrowLeft, Briefcase, Check, Loader2, Clock, Layers, Users, Megaphone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { useToast } from "@/hooks/use-toast";

const BUSINESS_TYPES = ["Product", "Service", "Both"];
const SELL_MODES = ["Online", "Offline", "Both"];
const GENDERS = ["Male", "Female", "Both"];
const AUDIENCE_TYPES = ["Local", "National", "International"];
const AD_GOALS = ["Sales", "Leads", "Brand Awareness", "App Installs", "Website Traffic"];
const AD_PLATFORMS = ["Facebook", "Instagram", "Google"];

function ChipSelect({ label, options, value, onChange }: {
  label: string; options: string[]; value: string; onChange: (v: string) => void;
}) {
  return (
    <div className="space-y-1.5">
      <label className="text-xs text-muted-foreground font-medium">{label}</label>
      <div className="flex flex-wrap gap-2">
        {options.map((opt) => (
          <button
            key={opt}
            type="button"
            onClick={() => onChange(opt)}
            className={`px-4 py-2 rounded-md text-sm font-medium border transition-colors ${
              value === opt
                ? "bg-teal-600 text-white border-teal-600"
                : "bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700"
            }`}
            data-testid={`chip-${label.toLowerCase().replace(/\s+/g, "-")}-${opt.toLowerCase()}`}
          >
            {opt}
          </button>
        ))}
      </div>
    </div>
  );
}

function CheckboxGroup({ label, options, values, onChange }: {
  label: string; options: string[]; values: string[]; onChange: (v: string[]) => void;
}) {
  const toggle = (opt: string) => {
    if (values.includes(opt)) onChange(values.filter((v) => v !== opt));
    else onChange([...values, opt]);
  };
  return (
    <div className="space-y-1.5">
      <label className="text-xs text-muted-foreground font-medium">{label}</label>
      <div className="flex flex-wrap gap-2">
        {options.map((opt) => (
          <button
            key={opt}
            type="button"
            onClick={() => toggle(opt)}
            className={`px-4 py-2 rounded-md text-sm font-medium border transition-colors ${
              values.includes(opt)
                ? "bg-teal-600 text-white border-teal-600"
                : "bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700"
            }`}
            data-testid={`chip-platform-${opt.toLowerCase()}`}
          >
            {opt}
          </button>
        ))}
      </div>
    </div>
  );
}

function SectionHeader({ icon: Icon, title, gradientClass }: {
  icon: any; title: string; gradientClass: string;
}) {
  return (
    <div className="flex items-center gap-2.5 mb-1">
      <div className={`w-8 h-8 rounded-md flex items-center justify-center ${gradientClass}`}>
        <Icon className="w-4 h-4 text-white" />
      </div>
      <h3 className="font-bold">{title}</h3>
    </div>
  );
}

export default function BusinessOwnerFormPage() {
  const { user } = useAuth();
  const [, navigate] = useLocation();
  const search = useSearch();
  const params = new URLSearchParams(search);
  const isStatusMode = params.get("status") === "submitted";
  const { toast } = useToast();

  const [existingBO, setExistingBO] = useState<BusinessOwnerData | null>(null);
  const [checkingExisting, setCheckingExisting] = useState(isStatusMode);

  useEffect(() => {
    if (isStatusMode && user) {
      BusinessOwners.getByUser(user.id).then((bos) => {
        if (bos.length > 0) setExistingBO(bos[0] as any);
      }).catch(() => {}).finally(() => setCheckingExisting(false));
    }
  }, [isStatusMode, user]);

  const [submitting, setSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [businessName, setBusinessName] = useState("");
  const [ownerName, setOwnerName] = useState(user?.name || "");
  const [contactNumber, setContactNumber] = useState(user?.phone || "");
  const [email, setEmail] = useState(user?.email || "");
  const [location, setLocation] = useState("");
  const [website, setWebsite] = useState("");
  const [socialLinks, setSocialLinks] = useState("");
  const [businessType, setBusinessType] = useState("");
  const [industry, setIndustry] = useState("");
  const [yearsInBusiness, setYearsInBusiness] = useState("");
  const [sellMode, setSellMode] = useState("");
  const [usp, setUsp] = useState("");
  const [targetAgeRange, setTargetAgeRange] = useState("");
  const [targetGender, setTargetGender] = useState("");
  const [targetLocation, setTargetLocation] = useState("");
  const [audienceType, setAudienceType] = useState("");
  const [problemSolved, setProblemSolved] = useState("");
  const [ranAdsBefore, setRanAdsBefore] = useState(false);
  const [platformsUsed, setPlatformsUsed] = useState<string[]>([]);
  const [monthlyAdBudget, setMonthlyAdBudget] = useState("");
  const [adGoal, setAdGoal] = useState("");
  const [creativesReady, setCreativesReady] = useState(false);

  async function handleSubmit() {
    if (!businessName.trim()) { toast({ title: "Required", description: "Please enter business name", variant: "destructive" }); return; }
    if (!ownerName.trim()) { toast({ title: "Required", description: "Please enter owner name", variant: "destructive" }); return; }
    if (!contactNumber.trim()) { toast({ title: "Required", description: "Please enter contact number", variant: "destructive" }); return; }
    if (!email.trim()) { toast({ title: "Required", description: "Please enter email", variant: "destructive" }); return; }
    if (!businessType) { toast({ title: "Required", description: "Please select business type", variant: "destructive" }); return; }
    if (!sellMode) { toast({ title: "Required", description: "Please select sell mode", variant: "destructive" }); return; }
    if (!targetGender) { toast({ title: "Required", description: "Please select target gender", variant: "destructive" }); return; }
    if (!adGoal) { toast({ title: "Required", description: "Please select ad goal", variant: "destructive" }); return; }
    if (!user) { toast({ title: "Error", description: "Please login first", variant: "destructive" }); return; }

    setSubmitting(true);
    try {
      await BusinessOwners.create({
        userId: user.id,
        businessName: businessName.trim(),
        ownerName: ownerName.trim(),
        contactNumber: contactNumber.trim(),
        email: email.trim(),
        location: location.trim(),
        website: website.trim(),
        socialLinks: socialLinks.trim(),
        businessType,
        industry: industry.trim(),
        yearsInBusiness: yearsInBusiness.trim(),
        sellMode,
        usp: usp.trim(),
        targetAgeRange: targetAgeRange.trim(),
        targetGender,
        targetLocation: targetLocation.trim(),
        audienceType,
        problemSolved: problemSolved.trim(),
        ranAdsBefore,
        platformsUsed,
        monthlyAdBudget: monthlyAdBudget.trim(),
        adGoal,
        creativesReady,
        averagePrice: "",
        profitMargin: "",
        currentMonthlySales: "",
        paymentGatewaySetup: false,
      });

      setSubmitSuccess(true);
      toast({ title: "Submitted!", description: "Your business profile has been submitted for review." });
      setTimeout(() => {
        navigate("/dashboard/meta-ads-business");
      }, 1500);
    } catch {
      toast({ title: "Error", description: "Failed to submit. Please try again.", variant: "destructive" });
    } finally {
      setSubmitting(false);
    }
  }

  if (checkingExisting) {
    return <div className="flex justify-center py-20"><Loader2 className="w-8 h-8 animate-spin text-teal-600" /></div>;
  }

  if (existingBO) {
    const isApproved = (existingBO as any).status === "approved";
    const StatusIcon = isApproved ? Check : Clock;
    return (
      <div className="p-4 md:p-6 max-w-2xl mx-auto text-center py-12" data-testid="bo-status-page">
        <div className={`w-20 h-20 ${isApproved ? "bg-green-100 dark:bg-green-900/20" : "bg-amber-100 dark:bg-amber-900/20"} rounded-full flex items-center justify-center mx-auto mb-4`}>
          <StatusIcon className={`w-10 h-10 ${isApproved ? "text-green-600" : "text-amber-600"}`} />
        </div>
        <h2 className="text-2xl font-bold mb-2" data-testid="text-bo-status-title">{isApproved ? "Profile Approved" : "Under Review"}</h2>
        <p className="text-muted-foreground mb-2" data-testid="text-bo-business-name">{existingBO.businessName}</p>
        <p className="text-sm text-muted-foreground mb-6">
          {isApproved ? "Your business profile has been approved. Our team will reach out." : "Your profile is being reviewed. We'll update you shortly."}
        </p>
        <Button onClick={() => navigate("/dashboard")} className="bg-teal-600 hover:bg-teal-700" data-testid="button-go-dashboard">Go to Dashboard</Button>
      </div>
    );
  }

  if (submitSuccess) {
    return (
      <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50" data-testid="bo-success-overlay">
        <div className="bg-white dark:bg-slate-800 rounded-md p-8 text-center w-64">
          <Check className="w-12 h-12 text-green-500 mx-auto mb-3" />
          <h3 className="text-lg font-bold mb-1" data-testid="text-bo-submitted">Submitted!</h3>
          <p className="text-sm text-muted-foreground">Redirecting...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 md:p-6 max-w-2xl mx-auto pb-24" data-testid="business-owner-form-page">
      <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-md p-6 text-white mb-5 text-center">
        <Briefcase className="w-8 h-8 mx-auto mb-2 opacity-90" />
        <h2 className="text-lg font-bold">Tell Us About Your Business</h2>
        <p className="text-sm text-blue-100 mt-1">Fill in the details so we can create the perfect ad campaign for you</p>
      </div>

      <Card className="mb-4">
        <CardContent className="p-5 space-y-4">
          <SectionHeader icon={Briefcase} title="Basic Information" gradientClass="bg-gradient-to-br from-blue-500 to-blue-600" />
          <div className="space-y-1.5">
            <label className="text-xs text-muted-foreground font-medium">Business Name <span className="text-red-500">*</span></label>
            <Input value={businessName} onChange={(e) => setBusinessName(e.target.value)} placeholder="e.g. ABC Digital Solutions" data-testid="input-business-name" />
          </div>
          <div className="space-y-1.5">
            <label className="text-xs text-muted-foreground font-medium">Owner Name <span className="text-red-500">*</span></label>
            <Input value={ownerName} onChange={(e) => setOwnerName(e.target.value)} placeholder="Full name" data-testid="input-owner-name" />
          </div>
          <div className="space-y-1.5">
            <label className="text-xs text-muted-foreground font-medium">Contact Number <span className="text-red-500">*</span></label>
            <Input value={contactNumber} onChange={(e) => setContactNumber(e.target.value)} placeholder="+91 XXXXX XXXXX" type="tel" data-testid="input-contact-number" />
          </div>
          <div className="space-y-1.5">
            <label className="text-xs text-muted-foreground font-medium">Email Address <span className="text-red-500">*</span></label>
            <Input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" type="email" data-testid="input-bo-email" />
          </div>
          <div className="space-y-1.5">
            <label className="text-xs text-muted-foreground font-medium">Location</label>
            <Input value={location} onChange={(e) => setLocation(e.target.value)} placeholder="e.g. Mumbai, Maharashtra" data-testid="input-location" />
          </div>
          <div className="space-y-1.5">
            <label className="text-xs text-muted-foreground font-medium">Website</label>
            <Input value={website} onChange={(e) => setWebsite(e.target.value)} placeholder="https://yourwebsite.com" data-testid="input-website" />
          </div>
          <div className="space-y-1.5">
            <label className="text-xs text-muted-foreground font-medium">Social Media Links</label>
            <Input value={socialLinks} onChange={(e) => setSocialLinks(e.target.value)} placeholder="Instagram, Facebook URLs" data-testid="input-social-links" />
          </div>
        </CardContent>
      </Card>

      <Card className="mb-4">
        <CardContent className="p-5 space-y-4">
          <SectionHeader icon={Layers} title="Business Details" gradientClass="bg-gradient-to-br from-emerald-500 to-emerald-600" />
          <ChipSelect label="Business Type *" options={BUSINESS_TYPES} value={businessType} onChange={setBusinessType} />
          <div className="space-y-1.5">
            <label className="text-xs text-muted-foreground font-medium">Industry / Niche</label>
            <Input value={industry} onChange={(e) => setIndustry(e.target.value)} placeholder="e.g. Fashion, Food, Tech" data-testid="input-industry" />
          </div>
          <div className="space-y-1.5">
            <label className="text-xs text-muted-foreground font-medium">Years in Business</label>
            <Input value={yearsInBusiness} onChange={(e) => setYearsInBusiness(e.target.value)} placeholder="e.g. 3" type="number" data-testid="input-years" />
          </div>
          <ChipSelect label="How do you sell? *" options={SELL_MODES} value={sellMode} onChange={setSellMode} />
          <div className="space-y-1.5">
            <label className="text-xs text-muted-foreground font-medium">What makes your business unique? (USP)</label>
            <textarea
              value={usp}
              onChange={(e) => setUsp(e.target.value)}
              placeholder="What makes your business unique?"
              rows={3}
              className="w-full px-3 py-2 rounded-md border bg-transparent text-sm resize-none focus:outline-none focus:ring-2 focus:ring-teal-500"
              data-testid="input-usp"
            />
          </div>
        </CardContent>
      </Card>

      <Card className="mb-4">
        <CardContent className="p-5 space-y-4">
          <SectionHeader icon={Users} title="Target Audience" gradientClass="bg-gradient-to-br from-violet-500 to-violet-600" />
          <div className="space-y-1.5">
            <label className="text-xs text-muted-foreground font-medium">Target Age Range</label>
            <Input value={targetAgeRange} onChange={(e) => setTargetAgeRange(e.target.value)} placeholder="e.g. 18-35" data-testid="input-age-range" />
          </div>
          <ChipSelect label="Target Gender *" options={GENDERS} value={targetGender} onChange={setTargetGender} />
          <div className="space-y-1.5">
            <label className="text-xs text-muted-foreground font-medium">Target Location</label>
            <Input value={targetLocation} onChange={(e) => setTargetLocation(e.target.value)} placeholder="e.g. Pan India, Delhi NCR" data-testid="input-target-location" />
          </div>
          <ChipSelect label="Audience Type" options={AUDIENCE_TYPES} value={audienceType} onChange={setAudienceType} />
          <div className="space-y-1.5">
            <label className="text-xs text-muted-foreground font-medium">What problem do you solve?</label>
            <textarea
              value={problemSolved}
              onChange={(e) => setProblemSolved(e.target.value)}
              placeholder="Describe the problem you solve for customers"
              rows={3}
              className="w-full px-3 py-2 rounded-md border bg-transparent text-sm resize-none focus:outline-none focus:ring-2 focus:ring-teal-500"
              data-testid="input-problem-solved"
            />
          </div>
        </CardContent>
      </Card>

      <Card className="mb-4">
        <CardContent className="p-5 space-y-4">
          <SectionHeader icon={Megaphone} title="Marketing & Ads" gradientClass="bg-gradient-to-br from-amber-500 to-amber-600" />
          <div className="flex items-center justify-between py-1">
            <span className="text-sm font-medium">Have you run ads before?</span>
            <Switch checked={ranAdsBefore} onCheckedChange={setRanAdsBefore} data-testid="switch-ran-ads" />
          </div>
          {ranAdsBefore && (
            <CheckboxGroup label="Platforms Used" options={AD_PLATFORMS} values={platformsUsed} onChange={setPlatformsUsed} />
          )}
          <div className="space-y-1.5">
            <label className="text-xs text-muted-foreground font-medium">Monthly Ad Budget (INR)</label>
            <Input value={monthlyAdBudget} onChange={(e) => setMonthlyAdBudget(e.target.value)} placeholder="e.g. 10,000" type="number" data-testid="input-ad-budget" />
          </div>
          <ChipSelect label="Ad Goal *" options={AD_GOALS} value={adGoal} onChange={setAdGoal} />
          <div className="flex items-center justify-between py-1">
            <span className="text-sm font-medium">Do you have creatives ready?</span>
            <Switch checked={creativesReady} onCheckedChange={setCreativesReady} data-testid="switch-creatives" />
          </div>
        </CardContent>
      </Card>

      <Button
        onClick={handleSubmit}
        disabled={submitting}
        className="w-full bg-teal-600 hover:bg-teal-700"
        data-testid="button-submit-bo"
      >
        {submitting ? <Loader2 className="w-5 h-5 animate-spin mr-2" /> : <Check className="w-5 h-5 mr-2" />}
        Submit Business Details
      </Button>
    </div>
  );
}
