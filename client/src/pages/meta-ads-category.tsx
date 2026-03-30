import { useState } from "react";
import { useLocation } from "wouter";
import { useAuth } from "@/lib/auth-context";
import { BusinessOwners } from "@/lib/firestore";
import { ArrowLeft, Briefcase, User, ChevronRight, CheckCircle, Loader2 } from "lucide-react";

export default function MetaAdsCategoryPage() {
  const { user } = useAuth();
  const [, navigate] = useLocation();
  const [checkingForm, setCheckingForm] = useState(false);

  async function handleBusinessOwnerPress() {
    if (!user) { navigate("/auth"); return; }
    setCheckingForm(true);
    try {
      const existing = await BusinessOwners.getByUser(user.id);
      if (existing.length > 0) {
        navigate("/dashboard/business-owner-form?status=submitted");
      } else {
        navigate("/dashboard/business-owner-form");
      }
    } catch {
      navigate("/dashboard/business-owner-form");
    } finally { setCheckingForm(false); }
  }

  return (
    <div className="p-4 md:p-6 max-w-2xl mx-auto" data-testid="meta-ads-category-page">
      <div className="flex items-center gap-3 mb-6">
        <button onClick={() => navigate("/services")} className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg">
          <ArrowLeft className="w-5 h-5" />
        </button>
        <h1 className="text-xl font-bold">Meta Ads Setup</h1>
      </div>

      <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-4">SELECT YOUR CATEGORY</p>

      <button
        onClick={handleBusinessOwnerPress}
        disabled={checkingForm}
        className="w-full flex items-center gap-4 p-5 bg-white dark:bg-slate-800 rounded-2xl border hover:border-blue-200 transition-all mb-4 text-left group"
        data-testid="button-business-owner"
      >
        <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center flex-shrink-0">
          {checkingForm ? <Loader2 className="w-7 h-7 text-white animate-spin" /> : <Briefcase className="w-7 h-7 text-white" />}
        </div>
        <div className="flex-1">
          <h3 className="font-bold text-base mb-1">Business Owner</h3>
          <p className="text-xs text-slate-500 mb-2">Upload your video clip and we'll create professional ad campaigns for your business</p>
          <div className="space-y-1">
            {["Video ad creation", "Professional setup", "Targeted campaigns"].map((f) => (
              <div key={f} className="flex items-center gap-1.5">
                <CheckCircle className="w-3.5 h-3.5 text-green-500" />
                <span className="text-[11px] text-slate-500">{f}</span>
              </div>
            ))}
          </div>
        </div>
        <ChevronRight className="w-5 h-5 text-slate-400 group-hover:text-blue-500 transition-colors" />
      </button>

      <button
        onClick={() => navigate("/dashboard/service-detail")}
        className="w-full flex items-center gap-4 p-5 bg-white dark:bg-slate-800 rounded-2xl border hover:border-purple-200 transition-all text-left group"
        data-testid="button-direct-seller"
      >
        <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-purple-500 to-purple-600 flex items-center justify-center flex-shrink-0">
          <User className="w-7 h-7 text-white" />
        </div>
        <div className="flex-1">
          <h3 className="font-bold text-base mb-1">Direct Seller</h3>
          <p className="text-xs text-slate-500 mb-2">Provide your credentials and we'll set up & manage ads directly on your accounts</p>
          <div className="space-y-1">
            {["Full account setup", "Ads management", "Performance reports"].map((f) => (
              <div key={f} className="flex items-center gap-1.5">
                <CheckCircle className="w-3.5 h-3.5 text-green-500" />
                <span className="text-[11px] text-slate-500">{f}</span>
              </div>
            ))}
          </div>
        </div>
        <ChevronRight className="w-5 h-5 text-slate-400 group-hover:text-purple-500 transition-colors" />
      </button>
    </div>
  );
}
