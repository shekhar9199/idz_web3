import { useState, useEffect, useRef } from "react";
import { useLocation } from "wouter";
import {
  ArrowLeft, CreditCard, Shield, Clock, AlertCircle, Edit, Lock, Plus, FileText, Building
} from "lucide-react";
import { useAuth } from "@/lib/auth-context";
import { Users } from "@/lib/firestore";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";

function InputField({ label, value, onChange, placeholder, disabled, testId, error, onBlur }: {
  label: string; value: string; onChange: (v: string) => void;
  placeholder: string; disabled?: boolean; testId?: string;
  error?: string; onBlur?: () => void;
}) {
  return (
    <div className="mb-4">
      <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1.5 block">{label}</label>
      <Input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onBlur={onBlur}
        placeholder={placeholder}
        disabled={disabled}
        className={`rounded-xl transition-colors ${error ? "border-red-500 focus-visible:ring-red-400" : ""}`}
        data-testid={testId}
      />
      {error && <p className="text-xs text-red-500 mt-1 flex items-center gap-1">{error}</p>}
    </div>
  );
}

function cardGradient(bankName: string): string {
  const palettes = [
    "from-indigo-700 to-blue-600",
    "from-violet-700 to-indigo-600",
    "from-blue-800 to-cyan-600",
    "from-slate-700 to-indigo-700",
    "from-teal-700 to-cyan-600",
    "from-blue-900 to-blue-600",
  ];
  let hash = 0;
  for (let i = 0; i < bankName.length; i++) hash = bankName.charCodeAt(i) + ((hash << 5) - hash);
  return palettes[Math.abs(hash) % palettes.length];
}

export default function BankDetailsPage() {
  const [, navigate] = useLocation();
  const { user } = useAuth();
  const { toast } = useToast();

  const [accountName, setAccountName] = useState("");
  const [bankName, setBankName] = useState("");
  const [accountNumber, setAccountNumber] = useState("");
  const [confirmAccountNumber, setConfirmAccountNumber] = useState("");
  const [ifsc, setIfsc] = useState("");
  const [pan, setPan] = useState("");
  const [dob, setDob] = useState("");
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);
  const [verified, setVerified] = useState(false);
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const touch = (field: string) => setTouched((t) => ({ ...t, [field]: true }));
  const touchAll = () => setTouched({ accountName: true, bankName: true, accountNumber: true, confirmAccountNumber: true, ifsc: true, pan: true, dob: true });

  const errors = {
    accountName: !accountName.trim() ? "Account holder name is required" : "",
    bankName: !bankName.trim() ? "Bank name is required" : "",
    accountNumber: !accountNumber.trim() ? "Account number is required" : !/^\d+$/.test(accountNumber.trim()) ? "Account number must contain only digits" : "",
    confirmAccountNumber: !confirmAccountNumber.trim() ? "Please confirm account number" : confirmAccountNumber.trim() !== accountNumber.trim() ? "Account numbers do not match" : "",
    ifsc: !ifsc.trim() ? "IFSC code is required" : ifsc.trim().length !== 11 ? "IFSC must be exactly 11 characters" : !/^[A-Z]{4}0[A-Z0-9]{6}$/.test(ifsc.trim()) ? "Invalid IFSC format (e.g. SBIN0001234)" : "",
    pan: pan.trim() && !/^[A-Z]{5}[0-9]{4}[A-Z]$/.test(pan.trim()) ? "Invalid PAN format (e.g. ABCDE1234F)" : "",
    dob: "",
  };
  const [editing, setEditing] = useState<false | "bank" | "pan">(false);
  const savedSnapshot = useRef({ accountName: "", bankName: "", accountNumber: "", ifsc: "", pan: "", dob: "" });
  const [hasSavedDetails, setHasSavedDetails] = useState(false);
  const [editAllowed, setEditAllowed] = useState(false);
  const [panEditAllowed, setPanEditAllowed] = useState(false);
  const [bankRejected, setBankRejected] = useState(false);
  const [bankRejectedMessage, setBankRejectedMessage] = useState("");
  const [panVerified, setPanVerified] = useState(false);
  const [panRejected, setPanRejected] = useState(false);
  const [panRejectedMessage, setPanRejectedMessage] = useState("");

  useEffect(() => {
    if (!user?.id) return;
    Users.getById(user.id).then((profile) => {
      if (profile) {
        setAccountName(profile.bankAccountName || "");
        setBankName(profile.bankName || "");
        setAccountNumber(profile.bankAccountNumber || "");
        setConfirmAccountNumber(profile.bankAccountNumber || "");
        setIfsc(profile.bankIfsc || "");
        setPan(profile.bankPan || "");
        setDob(profile.bankDob || "");
        setVerified(profile.bankVerified || false);
        setEditAllowed(profile.bankEditAllowed || false);
        setPanEditAllowed(profile.panEditAllowed || false);
        setBankRejected(profile.bankRejected || false);
        setBankRejectedMessage(profile.bankRejectedMessage || "");
        setPanVerified(profile.panVerified || false);
        setPanRejected(profile.panRejected || false);
        setPanRejectedMessage(profile.panRejectedMessage || "");
        savedSnapshot.current = {
          accountName: profile.bankAccountName || "",
          bankName: profile.bankName || "",
          accountNumber: profile.bankAccountNumber || "",
          ifsc: profile.bankIfsc || "",
          pan: profile.bankPan || "",
          dob: profile.bankDob || "",
        };
        if (profile.bankAccountName && profile.bankAccountNumber) {
          setHasSavedDetails(true);
        }
      }
      setLoading(false);
    }).catch(() => setLoading(false));
  }, [user?.id]);

  function restoreSnapshot() {
    const s = savedSnapshot.current;
    setAccountName(s.accountName);
    setBankName(s.bankName);
    setAccountNumber(s.accountNumber);
    setConfirmAccountNumber(s.accountNumber);
    setIfsc(s.ifsc);
    setPan(s.pan);
    setDob(s.dob);
  }

  function handleEditBankPress() {
    if (editAllowed || bankRejected) {
      setConfirmAccountNumber(accountNumber);
      setEditing("bank");
      return;
    }
    if (!verified) {
      toast({ title: "Not Verified", description: "Bank details are pending verification" });
      return;
    }
    toast({ title: "Editing Locked", description: "Contact admin to edit bank details" });
  }

  function handleEditPanPress() {
    if (panEditAllowed || panRejected) {
      setEditing("pan");
      return;
    }
    if (!panVerified && pan) {
      toast({ title: "Not Verified", description: "PAN is pending verification" });
      return;
    }
    toast({ title: "Editing Locked", description: "Contact admin to edit PAN details" });
  }

  async function handleSave() {
    touchAll();
    const hasErrors = errors.accountName || errors.bankName || errors.accountNumber || errors.confirmAccountNumber || errors.ifsc || errors.pan;
    if (hasErrors) { toast({ title: "Fix errors", description: "Please correct the highlighted fields", variant: "destructive" }); return; }

    setSaving(true);
    try {
      const existingBank = await Users.getByBankAccount(accountNumber.trim(), user!.id);
      if (existingBank) { toast({ title: "Already Registered", description: "This bank account is already linked to another user", variant: "destructive" }); setSaving(false); return; }
      if (pan.trim()) {
        const existingPan = await Users.getByPan(pan.trim().toUpperCase(), user!.id);
        if (existingPan) { toast({ title: "Already Registered", description: "This PAN is already linked to another user", variant: "destructive" }); setSaving(false); return; }
      }
      await Users.update(user!.id, {
        bankAccountName: accountName.trim(), bankName: bankName.trim(),
        bankAccountNumber: accountNumber.trim(), bankIfsc: ifsc.trim().toUpperCase(),
        bankPan: pan.trim().toUpperCase(), bankDob: dob.trim(),
        bankVerified: false, bankEditAllowed: false, bankRejected: false, bankRejectedMessage: "",
        panVerified: false, panRejected: false, panRejectedMessage: "", panEditAllowed: false,
      });
      toast({ title: "Submitted", description: "Account details submitted for verification" });
      navigate("/dashboard/settings");
    } catch {
      toast({ title: "Error", description: "Failed to save account details", variant: "destructive" });
    } finally {
      setSaving(false);
    }
  }

  async function handleSaveBank() {
    touchAll();
    const hasErrors = errors.accountName || errors.bankName || errors.accountNumber || errors.confirmAccountNumber || errors.ifsc;
    if (hasErrors) { toast({ title: "Fix errors", description: "Please correct the highlighted fields", variant: "destructive" }); return; }

    setSaving(true);
    try {
      const existingBank = await Users.getByBankAccount(accountNumber.trim(), user!.id);
      if (existingBank) { toast({ title: "Already Registered", description: "This bank account is already linked to another user", variant: "destructive" }); setSaving(false); return; }
      await Users.update(user!.id, {
        bankAccountName: accountName.trim(), bankName: bankName.trim(),
        bankAccountNumber: accountNumber.trim(), bankIfsc: ifsc.trim().toUpperCase(),
        bankVerified: false, bankEditAllowed: false, bankRejected: false, bankRejectedMessage: "",
      });
      toast({ title: "Submitted", description: "Bank details submitted for verification" });
      navigate("/dashboard/settings");
    } catch {
      toast({ title: "Error", description: "Failed to save bank details", variant: "destructive" });
    } finally {
      setSaving(false);
    }
  }

  async function handleSavePan() {
    touch("pan");
    if (!pan.trim()) { toast({ title: "Required", description: "Please enter PAN number", variant: "destructive" }); return; }
    if (errors.pan) { toast({ title: "Invalid", description: errors.pan, variant: "destructive" }); return; }

    setSaving(true);
    try {
      const existingPan = await Users.getByPan(pan.trim().toUpperCase(), user!.id);
      if (existingPan) { toast({ title: "Already Registered", description: "This PAN is already linked to another user", variant: "destructive" }); setSaving(false); return; }
      await Users.update(user!.id, {
        bankPan: pan.trim().toUpperCase(), bankDob: dob.trim(),
        panVerified: false, panRejected: false, panRejectedMessage: "", panEditAllowed: false,
      });
      toast({ title: "Submitted", description: "PAN details submitted for verification" });
      navigate("/dashboard/settings");
    } catch {
      toast({ title: "Error", description: "Failed to save PAN details", variant: "destructive" });
    } finally {
      setSaving(false);
    }
  }

  const showCard = hasSavedDetails && !editing;

  const StatusBadge = ({ verified: v, rejected: r }: { verified: boolean; rejected: boolean }) => (
    <span className={`inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-full font-medium ${
      v ? "bg-green-400/20 text-green-300" : r ? "bg-red-400/20 text-red-300" : "bg-yellow-400/20 text-yellow-300"
    }`}>
      {v ? <><Shield className="w-3 h-3" /> Verified</> : r ? <><AlertCircle className="w-3 h-3" /> Rejected</> : <><Clock className="w-3 h-3" /> Pending</>}
    </span>
  );


  if (loading) {
    return <div className="flex items-center justify-center h-full py-20"><div className="animate-spin w-8 h-8 border-4 border-teal-500 border-t-transparent rounded-full" /></div>;
  }

  return (
    <div className="min-h-full" data-testid="bank-details-page">
      <div className="flex items-center gap-3 px-4 md:px-6 py-4 border-b">
        <Button variant="ghost" size="icon" onClick={() => { if (editing) { restoreSnapshot(); setEditing(false); } else window.history.back(); }} data-testid="button-back">
          <ArrowLeft className="w-5 h-5" />
        </Button>
        <h1 className="font-bold">{editing === "bank" ? "Edit Bank Details" : editing === "pan" ? "Edit PAN Details" : "Account Details"}</h1>
      </div>

      <div className="max-w-lg mx-auto p-4 md:p-6 space-y-5">
        {showCard ? (
          <>
            <div className="flex items-center justify-between mb-2 flex-wrap gap-2">
              <span className="text-xs font-semibold text-muted-foreground uppercase">Bank Account</span>
              <button
                onClick={handleEditBankPress}
                className="flex items-center gap-1 text-xs text-indigo-600 dark:text-indigo-400 font-medium"
                data-testid="button-edit-bank"
              >
                {(editAllowed || bankRejected) ? <><Edit className="w-3 h-3" /> Edit</> : <><Lock className="w-3 h-3" /> Locked</>}
              </button>
            </div>
            <div className={`bg-gradient-to-br ${cardGradient(bankName)} rounded-2xl p-5 text-white relative overflow-hidden`}>
              <div className="absolute -top-10 -right-10 w-28 h-28 rounded-full bg-white/5" />
              <div className="absolute -bottom-8 -left-8 w-24 h-24 rounded-full bg-white/[0.04]" />
              <div className="absolute top-3 left-10 w-12 h-12 rounded-full bg-white/[0.03]" />

              <div className="relative z-10">
                <div className="flex justify-between items-start mb-4 flex-wrap gap-2">
                  <span className="text-sm font-bold opacity-90">Bank Account</span>
                  <StatusBadge verified={verified} rejected={bankRejected} />
                </div>

                <div className="flex items-center gap-2.5 mb-4">
                  <div className="w-10 h-7 rounded-md bg-amber-400/80 border border-amber-500 relative overflow-hidden">
                    <div className="absolute w-full h-px bg-amber-600/40" style={{ top: "30%" }} />
                    <div className="absolute w-full h-px bg-amber-600/40" style={{ top: "60%" }} />
                    <div className="absolute w-px h-full bg-amber-600/40" style={{ left: "50%" }} />
                  </div>
                  <div className="opacity-35 rotate-90">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M5 12.55a11 11 0 0 1 14.08 0" /><path d="M1.42 9a16 16 0 0 1 21.16 0" /><path d="M8.53 16.11a6 6 0 0 1 6.95 0" /><circle cx="12" cy="20" r="1" />
                    </svg>
                  </div>
                </div>

                <div className="mb-4">
                  <span className="text-[10px] opacity-50 uppercase tracking-widest">Account Number</span>
                  <p className="text-lg font-bold tracking-wider" data-testid="text-account-number">{accountNumber}</p>
                </div>
                <div className="flex justify-between flex-wrap gap-2">
                  <div>
                    <span className="text-[10px] opacity-50 uppercase">Holder</span>
                    <p className="text-xs font-semibold">{accountName.toUpperCase()}</p>
                  </div>
                  <div className="text-right">
                    <span className="text-[10px] opacity-50 uppercase">IFSC</span>
                    <p className="text-xs font-semibold">{ifsc}</p>
                  </div>
                </div>
                <div className="mt-3 pt-3 border-t border-white/10 flex items-center gap-2">
                  <Building className="w-3.5 h-3.5 opacity-50" />
                  <span className="text-xs opacity-60">{bankName.toUpperCase()}</span>
                  <div className="flex-1" />
                  <span className="text-[10px] opacity-25 tracking-wider">SAVINGS</span>
                </div>
              </div>
            </div>

            {pan && (
              <>
                <div className="flex items-center justify-between mt-6 mb-2 flex-wrap gap-2">
                  <span className="text-xs font-semibold text-muted-foreground uppercase">PAN Card</span>
                  <button
                    onClick={handleEditPanPress}
                    className="flex items-center gap-1 text-xs text-purple-600 dark:text-purple-400 font-medium"
                    data-testid="button-edit-pan"
                  >
                    {(panEditAllowed || panRejected) ? <><Edit className="w-3 h-3" /> Edit</> : <><Lock className="w-3 h-3" /> Locked</>}
                  </button>
                </div>
                <div className="bg-gradient-to-br from-purple-700 to-purple-500 dark:from-purple-950 dark:to-purple-800 rounded-2xl p-5 text-white relative overflow-hidden">
                  <div className="absolute -top-10 -right-10 w-28 h-28 rounded-full bg-purple-400/10" />
                  <div className="absolute -bottom-8 -left-8 w-24 h-24 rounded-full bg-purple-400/5" />

                  <div className="relative z-10">
                    <div className="flex justify-between items-start mb-4 flex-wrap gap-2">
                      <div className="flex items-center gap-2">
                        <div className="w-7 h-7 rounded-lg bg-white/10 flex items-center justify-center">
                          <FileText className="w-4 h-4 opacity-70" />
                        </div>
                        <span className="text-sm font-bold">PAN Card</span>
                      </div>
                      <StatusBadge verified={panVerified} rejected={panRejected} />
                    </div>
                    <span className="text-[10px] opacity-40 uppercase tracking-widest">PAN Number</span>
                    <p className="text-xl font-bold tracking-[3px] mb-4" data-testid="text-pan-number">{pan}</p>

                    <div className="h-px bg-purple-400/25 mb-3" />

                    <div className="flex justify-between flex-wrap gap-2">
                      <div>
                        <span className="text-[10px] opacity-40 uppercase">Name</span>
                        <p className="text-xs font-semibold opacity-85">{accountName.toUpperCase()}</p>
                      </div>
                      {dob && (
                        <div className="text-right">
                          <span className="text-[10px] opacity-40 uppercase">DOB</span>
                          <p className="text-xs font-semibold opacity-85">{dob}</p>
                        </div>
                      )}
                    </div>
                    <div className="text-right mt-2">
                      <span className="text-[10px] opacity-20 tracking-wider">INCOME TAX DEPT.</span>
                    </div>
                  </div>
                </div>
              </>
            )}

            {!pan && (
              <Button
                onClick={() => setEditing("pan")}
                className="w-full mt-4 bg-purple-600 hover:bg-purple-700 rounded-xl gap-2"
                data-testid="button-add-pan"
              >
                <Plus className="w-4 h-4" /> Add PAN Details
              </Button>
            )}
          </>
        ) : editing === "bank" ? (
          <div className="bg-white dark:bg-gray-800 rounded-2xl border p-5">
            <div className="flex items-center gap-2 mb-5">
              <div className="w-8 h-8 rounded-lg bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center">
                <CreditCard className="w-4 h-4 text-blue-600" />
              </div>
              <span className="font-bold text-sm">Edit Bank Account</span>
            </div>
            {bankRejected && bankRejectedMessage && (
              <div className="mb-4 p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800/30 rounded-xl text-xs text-red-700 dark:text-red-400">
                <strong>Rejected:</strong> {bankRejectedMessage}
              </div>
            )}
            <InputField label="Account Holder Name" value={accountName} onChange={setAccountName} onBlur={() => touch("accountName")} error={touched.accountName ? errors.accountName : ""} placeholder="Enter name" testId="input-account-name" />
            <InputField label="Bank Name" value={bankName} onChange={setBankName} onBlur={() => touch("bankName")} error={touched.bankName ? errors.bankName : ""} placeholder="Enter bank name" testId="input-bank-name" />
            <InputField label="Account Number" value={accountNumber} onChange={setAccountNumber} onBlur={() => touch("accountNumber")} error={touched.accountNumber ? errors.accountNumber : ""} placeholder="Enter account number" testId="input-account-number" />
            <InputField label="Confirm Account Number" value={confirmAccountNumber} onChange={setConfirmAccountNumber} onBlur={() => touch("confirmAccountNumber")} error={touched.confirmAccountNumber ? errors.confirmAccountNumber : ""} placeholder="Re-enter account number" testId="input-confirm-account" />
            <InputField label="IFSC Code" value={ifsc} onChange={(v) => setIfsc(v.toUpperCase())} onBlur={() => touch("ifsc")} error={touched.ifsc ? errors.ifsc : ""} placeholder="Enter 11-character IFSC" testId="input-ifsc" />
            <Button onClick={handleSaveBank} disabled={saving} className="w-full bg-teal-600 hover:bg-teal-700 rounded-xl mt-2" data-testid="button-submit-bank">
              {saving ? "Saving..." : "Submit Bank Details"}
            </Button>
          </div>
        ) : editing === "pan" ? (
          <div className="bg-white dark:bg-gray-800 rounded-2xl border p-5">
            <div className="flex items-center gap-2 mb-5">
              <div className="w-8 h-8 rounded-lg bg-purple-100 dark:bg-purple-900/30 flex items-center justify-center">
                <FileText className="w-4 h-4 text-purple-600" />
              </div>
              <span className="font-bold text-sm">Edit PAN Details</span>
            </div>
            {panRejected && panRejectedMessage && (
              <div className="mb-4 p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800/30 rounded-xl text-xs text-red-700 dark:text-red-400">
                <strong>Rejected:</strong> {panRejectedMessage}
              </div>
            )}
            <InputField label="PAN Number" value={pan} onChange={(v) => setPan(v.toUpperCase())} onBlur={() => touch("pan")} error={touched.pan ? errors.pan : ""} placeholder="ABCDE1234F" testId="input-pan" />
            <InputField label="Date of Birth" value={dob} onChange={setDob} placeholder="DD/MM/YYYY" testId="input-dob" />
            <Button onClick={handleSavePan} disabled={saving} className="w-full bg-purple-600 hover:bg-purple-700 rounded-xl mt-2" data-testid="button-submit-pan">
              {saving ? "Saving..." : "Submit PAN Details"}
            </Button>
          </div>
        ) : (
          <div className="bg-white dark:bg-gray-800 rounded-2xl border p-5">
            <h2 className="font-bold mb-4">Add Account Details</h2>
            <InputField label="Account Holder Name" value={accountName} onChange={setAccountName} onBlur={() => touch("accountName")} error={touched.accountName ? errors.accountName : ""} placeholder="Enter name" testId="input-account-name" />
            <InputField label="Bank Name" value={bankName} onChange={setBankName} onBlur={() => touch("bankName")} error={touched.bankName ? errors.bankName : ""} placeholder="Enter bank name" testId="input-bank-name" />
            <InputField label="Account Number" value={accountNumber} onChange={setAccountNumber} onBlur={() => touch("accountNumber")} error={touched.accountNumber ? errors.accountNumber : ""} placeholder="Enter account number" testId="input-account-number" />
            <InputField label="Confirm Account Number" value={confirmAccountNumber} onChange={setConfirmAccountNumber} onBlur={() => touch("confirmAccountNumber")} error={touched.confirmAccountNumber ? errors.confirmAccountNumber : ""} placeholder="Re-enter account number" testId="input-confirm-account" />
            <InputField label="IFSC Code" value={ifsc} onChange={(v) => setIfsc(v.toUpperCase())} onBlur={() => touch("ifsc")} error={touched.ifsc ? errors.ifsc : ""} placeholder="Enter 11-character IFSC" testId="input-ifsc" />
            <InputField label="PAN Number (optional)" value={pan} onChange={(v) => setPan(v.toUpperCase())} onBlur={() => touch("pan")} error={touched.pan ? errors.pan : ""} placeholder="ABCDE1234F" testId="input-pan" />
            <InputField label="Date of Birth (optional)" value={dob} onChange={setDob} placeholder="DD/MM/YYYY" testId="input-dob" />
            <Button onClick={handleSave} disabled={saving} className="w-full bg-teal-600 hover:bg-teal-700 rounded-xl mt-2" data-testid="button-submit-details">
              {saving ? "Saving..." : "Submit Details"}
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
