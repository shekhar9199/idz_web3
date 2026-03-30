import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { useAuth } from "@/lib/auth-context";
import { useToast } from "@/hooks/use-toast";
import { Loader2, Eye, EyeOff, Mail, Lock, User, Phone, Gift, Shield, Zap, Headphones, ChevronRight, Sparkles } from "lucide-react";

export default function AuthPage() {
  const { login, signup, isAuthenticated } = useAuth();
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  const [activeTab, setActiveTab] = useState<"login" | "signup">("login");

  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [loginLoading, setLoginLoading] = useState(false);
  const [showLoginPassword, setShowLoginPassword] = useState(false);

  const [signupName, setSignupName] = useState("");
  const [signupEmail, setSignupEmail] = useState("");
  const [signupPhone, setSignupPhone] = useState("");
  const [signupPassword, setSignupPassword] = useState("");
  const [signupReferral, setSignupReferral] = useState("");
  const [signupLoading, setSignupLoading] = useState(false);
  const [showSignupPassword, setShowSignupPassword] = useState(false);

  useEffect(() => {
    if (isAuthenticated) setLocation("/dashboard");
  }, [isAuthenticated, setLocation]);

  if (isAuthenticated) return null;

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginLoading(true);
    try {
      await login(loginEmail, loginPassword);
      toast({ title: "Welcome back!" });
      setLocation("/dashboard");
    } catch (err: any) {
      toast({ title: "Login failed", description: err.message, variant: "destructive" });
    } finally {
      setLoginLoading(false);
    }
  };

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setSignupLoading(true);
    try {
      await signup(signupName, signupEmail, signupPhone, signupPassword, signupReferral || undefined);
      toast({ title: "Account created successfully!" });
      setLocation("/dashboard");
    } catch (err: any) {
      toast({ title: "Signup failed", description: err.message, variant: "destructive" });
    } finally {
      setSignupLoading(false);
    }
  };

  const inputStyle: React.CSSProperties = {
    width: "100%",
    height: 48,
    borderRadius: 14,
    border: "1px solid rgba(255,255,255,0.06)",
    background: "rgba(255,255,255,0.03)",
    color: "#fff",
    fontSize: 14,
    outline: "none",
    paddingLeft: 44,
    paddingRight: 16,
    transition: "border-color 0.2s, box-shadow 0.2s",
  };

  const labelStyle: React.CSSProperties = {
    fontSize: 12,
    fontWeight: 600,
    color: "#94a3b8",
    marginBottom: 6,
    display: "block",
  };

  function StyledInput({ icon: Icon, type = "text", placeholder, value, onChange, required, id, testId, showToggle, showPassword, onToggle }: {
    icon: any; type?: string; placeholder: string; value: string; onChange: (v: string) => void; required?: boolean; id: string; testId: string;
    showToggle?: boolean; showPassword?: boolean; onToggle?: () => void;
  }) {
    return (
      <div className="relative">
        <Icon className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4" style={{ color: "#475569" }} />
        <input
          id={id}
          type={showToggle ? (showPassword ? "text" : "password") : type}
          placeholder={placeholder}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          required={required}
          style={inputStyle}
          onFocus={(e) => { e.currentTarget.style.borderColor = "rgba(20,184,166,0.4)"; e.currentTarget.style.boxShadow = "0 0 0 3px rgba(20,184,166,0.08)"; }}
          onBlur={(e) => { e.currentTarget.style.borderColor = "rgba(255,255,255,0.06)"; e.currentTarget.style.boxShadow = "none"; }}
          data-testid={testId}
        />
        {showToggle && (
          <button type="button" onClick={onToggle} className="absolute right-3.5 top-1/2 -translate-y-1/2 p-1">
            {showPassword ? <EyeOff className="w-4 h-4" style={{ color: "#475569" }} /> : <Eye className="w-4 h-4" style={{ color: "#475569" }} />}
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="min-h-[calc(100vh-64px)] flex items-center justify-center relative overflow-hidden" data-testid="page-auth">
      <div className="absolute inset-0" style={{ background: "radial-gradient(ellipse 80% 60% at 20% 50%, rgba(20,184,166,0.04) 0%, transparent 60%), radial-gradient(ellipse 60% 50% at 80% 30%, rgba(99,102,241,0.03) 0%, transparent 60%)" }} />

      <div className="relative z-10 w-full max-w-5xl mx-auto px-4 py-8 md:py-12">
        <div className="flex flex-col lg:flex-row items-stretch gap-0 lg:gap-0">

          {/* Left Branding Panel */}
          <div
            className="hidden lg:flex flex-col justify-center flex-1 rounded-l-[24px] p-10 relative overflow-hidden"
            style={{
              background: "linear-gradient(135deg, #0c1a2e 0%, #0f2136 50%, #122a40 100%)",
              border: "1px solid rgba(20,184,166,0.08)",
              borderRight: "none",
              minHeight: 560,
            }}
          >
            <div className="absolute top-0 right-0 w-72 h-72 rounded-full" style={{ background: "radial-gradient(circle, rgba(20,184,166,0.06) 0%, transparent 70%)" }} />
            <div className="absolute bottom-0 left-0 w-56 h-56 rounded-full" style={{ background: "radial-gradient(circle, rgba(99,102,241,0.04) 0%, transparent 70%)" }} />

            <div className="relative z-10 space-y-8">
              <div>
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-11 h-11 rounded-xl flex items-center justify-center" style={{ background: "linear-gradient(135deg, #0d9488, #14b8a6)" }}>
                    <span className="text-sm font-bold text-white">iD</span>
                  </div>
                  <span className="text-lg font-bold text-white">iDigitalZone</span>
                </div>
                <h2 className="text-3xl font-black text-white leading-tight">
                  Grow digitally with<br />
                  <span style={{ color: "#2dd4bf" }}>premium services</span>
                </h2>
                <p className="text-sm mt-4 leading-relaxed max-w-[320px]" style={{ color: "rgba(255,255,255,0.45)" }}>
                  Access premium subscriptions, Meta Ads management, and a powerful referral network — all from one secure dashboard.
                </p>
              </div>

              <div className="space-y-3">
                {[
                  { icon: Shield, text: "Secure & encrypted access", color: "#2dd4bf" },
                  { icon: Zap, text: "Instant onboarding & setup", color: "#60a5fa" },
                  { icon: Sparkles, text: "Premium digital services", color: "#a78bfa" },
                  { icon: Headphones, text: "Dedicated support team", color: "#fbbf24" },
                ].map((item) => (
                  <div key={item.text} className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0" style={{ background: `${item.color}10` }}>
                      <item.icon className="w-4 h-4" style={{ color: item.color }} />
                    </div>
                    <span className="text-sm" style={{ color: "rgba(255,255,255,0.55)" }}>{item.text}</span>
                  </div>
                ))}
              </div>

              <div className="flex items-center gap-2 pt-4">
                {[...Array(3)].map((_, i) => (
                  <div key={i} className="w-8 h-8 rounded-full flex items-center justify-center text-[10px] font-bold" style={{ background: "rgba(20,184,166,0.1)", color: "#2dd4bf", marginLeft: i > 0 ? -8 : 0, border: "2px solid #0c1a2e" }}>
                    {String.fromCharCode(65 + i)}
                  </div>
                ))}
                <span className="text-xs ml-2" style={{ color: "rgba(255,255,255,0.35)" }}>Trusted by 1000+ users</span>
              </div>
            </div>
          </div>

          {/* Right Auth Card */}
          <div
            className="w-full lg:max-w-[440px] rounded-[24px] lg:rounded-l-none lg:rounded-r-[24px] relative"
            style={{
              background: "#0a1628",
              border: "1px solid rgba(255,255,255,0.05)",
              boxShadow: "0 8px 40px rgba(0,0,0,0.4)",
            }}
          >
            {/* Mobile branding header */}
            <div className="lg:hidden text-center pt-8 pb-4 px-6">
              <div className="w-12 h-12 rounded-xl mx-auto mb-3 flex items-center justify-center" style={{ background: "linear-gradient(135deg, #0d9488, #14b8a6)" }}>
                <span className="text-base font-bold text-white">iD</span>
              </div>
              <h2 className="text-xl font-bold text-white">iDigitalZone</h2>
              <p className="text-xs mt-1" style={{ color: "#64748b" }}>Premium digital services marketplace</p>
            </div>

            <div className="p-6 md:p-8">
              {/* Card Header */}
              <div className="mb-6 hidden lg:block">
                <h3 className="text-xl font-bold text-white">
                  {activeTab === "login" ? "Welcome back" : "Create your account"}
                </h3>
                <p className="text-xs mt-1" style={{ color: "#64748b" }}>
                  {activeTab === "login" ? "Sign in to access your dashboard" : "Join iDigitalZone and start your digital journey"}
                </p>
              </div>

              {/* Tab Switcher */}
              <div className="flex rounded-[14px] p-1 mb-6" style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.04)" }}>
                {(["login", "signup"] as const).map((tab) => {
                  const isActive = activeTab === tab;
                  return (
                    <button
                      key={tab}
                      onClick={() => setActiveTab(tab)}
                      className="flex-1 py-2.5 rounded-xl text-sm font-semibold transition-all duration-200"
                      style={isActive ? {
                        background: "linear-gradient(135deg, #0d9488, #14b8a6)",
                        color: "#fff",
                        boxShadow: "0 2px 12px rgba(20,184,166,0.25)",
                      } : { color: "#64748b" }}
                      data-testid={`tab-${tab}`}
                    >
                      {tab === "login" ? "Login" : "Sign Up"}
                    </button>
                  );
                })}
              </div>

              {/* Login Form */}
              {activeTab === "login" && (
                <form onSubmit={handleLogin} className="space-y-4" data-testid="form-login">
                  <div>
                    <label htmlFor="login-email" style={labelStyle}>Email</label>
                    <StyledInput icon={Mail} type="email" placeholder="your@email.com" value={loginEmail} onChange={setLoginEmail} required id="login-email" testId="input-login-email" />
                  </div>
                  <div>
                    <div className="flex items-center justify-between" style={{ marginBottom: 6 }}>
                      <label htmlFor="login-password" style={{ ...labelStyle, marginBottom: 0 }}>Password</label>
                      <button type="button" className="text-[11px] font-semibold transition-colors" style={{ color: "#2dd4bf" }} onClick={() => toast({ title: "Reset Password", description: "Please contact support to reset your password." })} data-testid="link-forgot-password">
                        Forgot Password?
                      </button>
                    </div>
                    <StyledInput icon={Lock} placeholder="Enter your password" value={loginPassword} onChange={setLoginPassword} required id="login-password" testId="input-login-password" showToggle showPassword={showLoginPassword} onToggle={() => setShowLoginPassword(!showLoginPassword)} />
                  </div>

                  <button
                    type="submit"
                    disabled={loginLoading}
                    className="w-full flex items-center justify-center gap-2 text-sm font-semibold text-white transition-all duration-200 disabled:opacity-50"
                    style={{
                      height: 48,
                      borderRadius: 14,
                      background: "linear-gradient(135deg, #0d9488, #14b8a6)",
                      boxShadow: "0 4px 20px rgba(20,184,166,0.25)",
                    }}
                    onMouseEnter={(e) => { if (!loginLoading) e.currentTarget.style.boxShadow = "0 6px 28px rgba(20,184,166,0.35)"; }}
                    onMouseLeave={(e) => { e.currentTarget.style.boxShadow = "0 4px 20px rgba(20,184,166,0.25)"; }}
                    data-testid="button-login-submit"
                  >
                    {loginLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <>Login <ChevronRight className="w-4 h-4" /></>}
                  </button>

                  <p className="text-center text-xs" style={{ color: "#475569" }}>
                    Don't have an account?{" "}
                    <button type="button" onClick={() => setActiveTab("signup")} className="font-semibold" style={{ color: "#2dd4bf" }}>
                      Sign Up
                    </button>
                  </p>
                </form>
              )}

              {/* Signup Form */}
              {activeTab === "signup" && (
                <form onSubmit={handleSignup} className="space-y-3.5" data-testid="form-signup">
                  <div>
                    <label htmlFor="signup-name" style={labelStyle}>Full Name</label>
                    <StyledInput icon={User} placeholder="Your full name" value={signupName} onChange={setSignupName} required id="signup-name" testId="input-signup-name" />
                  </div>
                  <div>
                    <label htmlFor="signup-email" style={labelStyle}>Email</label>
                    <StyledInput icon={Mail} type="email" placeholder="your@email.com" value={signupEmail} onChange={setSignupEmail} required id="signup-email" testId="input-signup-email" />
                  </div>
                  <div>
                    <label htmlFor="signup-phone" style={labelStyle}>Phone Number</label>
                    <StyledInput icon={Phone} type="tel" placeholder="+91 9876543210" value={signupPhone} onChange={setSignupPhone} required id="signup-phone" testId="input-signup-phone" />
                  </div>
                  <div>
                    <label htmlFor="signup-password" style={labelStyle}>Password</label>
                    <StyledInput icon={Lock} placeholder="Create a password (min. 6 chars)" value={signupPassword} onChange={setSignupPassword} required id="signup-password" testId="input-signup-password" showToggle showPassword={showSignupPassword} onToggle={() => setShowSignupPassword(!showSignupPassword)} />
                  </div>
                  <div>
                    <label htmlFor="signup-referral" style={labelStyle}>Referral Code <span style={{ color: "#475569", fontWeight: 400 }}>(optional)</span></label>
                    <StyledInput icon={Gift} placeholder="Enter referral code" value={signupReferral} onChange={setSignupReferral} id="signup-referral" testId="input-signup-referral" />
                  </div>

                  <button
                    type="submit"
                    disabled={signupLoading}
                    className="w-full flex items-center justify-center gap-2 text-sm font-semibold text-white transition-all duration-200 disabled:opacity-50"
                    style={{
                      height: 48,
                      borderRadius: 14,
                      background: "linear-gradient(135deg, #0d9488, #14b8a6)",
                      boxShadow: "0 4px 20px rgba(20,184,166,0.25)",
                      marginTop: 8,
                    }}
                    onMouseEnter={(e) => { if (!signupLoading) e.currentTarget.style.boxShadow = "0 6px 28px rgba(20,184,166,0.35)"; }}
                    onMouseLeave={(e) => { e.currentTarget.style.boxShadow = "0 4px 20px rgba(20,184,166,0.25)"; }}
                    data-testid="button-signup-submit"
                  >
                    {signupLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <>Create Account <ChevronRight className="w-4 h-4" /></>}
                  </button>

                  <p className="text-center text-xs" style={{ color: "#475569" }}>
                    Already have an account?{" "}
                    <button type="button" onClick={() => setActiveTab("login")} className="font-semibold" style={{ color: "#2dd4bf" }}>
                      Login
                    </button>
                  </p>

                  <p className="text-center text-[10px] pt-1" style={{ color: "#334155" }}>
                    By creating an account, you agree to our Terms of Service and Privacy Policy
                  </p>
                </form>
              )}

              {/* Trust Badges */}
              <div className="flex items-center justify-center gap-4 mt-6 pt-5" style={{ borderTop: "1px solid rgba(255,255,255,0.04)" }}>
                {[
                  { icon: Shield, text: "Secure" },
                  { icon: Zap, text: "Fast" },
                  { icon: Lock, text: "Encrypted" },
                ].map((b) => (
                  <div key={b.text} className="flex items-center gap-1.5">
                    <b.icon className="w-3 h-3" style={{ color: "#334155" }} />
                    <span className="text-[10px] font-medium" style={{ color: "#334155" }}>{b.text}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
