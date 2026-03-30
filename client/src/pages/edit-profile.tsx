import { useState, useEffect } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import { useAuth } from "@/lib/auth-context";
import { useToast } from "@/hooks/use-toast";
import { useLocation } from "wouter";
import {
  ArrowLeft,
  User,
  Mail,
  Phone,
  Lock,
  KeyRound,
  CheckCircle2,
  Eye,
  EyeOff,
  Loader2,
  LogIn,
} from "lucide-react";
import { Link } from "wouter";

export default function EditProfile() {
  const { user, isAuthenticated, isLoading: authLoading, updateProfile } = useAuth();
  const { toast } = useToast();
  const [, navigate] = useLocation();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");

  useEffect(() => {
    if (user) {
      setName(user.name || "");
      setEmail(user.email || "");
      setPhone(user.phone || "");
    }
  }, [user?.id]);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [saving, setSaving] = useState(false);

  if (authLoading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center" data-testid="page-edit-profile">
        <Loader2 className="h-8 w-8 animate-spin text-teal-600" />
      </div>
    );
  }

  if (!isAuthenticated || !user) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center px-4" data-testid="page-edit-profile">
        <Card className="w-full max-w-md">
          <CardContent className="flex flex-col items-center py-12 text-center">
            <div className="mb-4 rounded-full bg-teal-600/10 p-4">
              <LogIn className="h-8 w-8 text-teal-600" />
            </div>
            <h2 className="text-xl font-bold">Login Required</h2>
            <p className="mt-2 text-sm text-muted-foreground">Please log in to edit your profile</p>
            <Link href="/auth">
              <Button className="mt-6 bg-teal-600" data-testid="button-login-prompt">Login / Sign Up</Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  const hasBasicChanges = name !== user.name || email !== user.email || phone !== (user.phone || "");
  const hasPasswordChange = newPassword.length > 0;
  const hasChanges = hasBasicChanges || hasPasswordChange;

  const initials = (name || "U")
    .split(" ")
    .map((w) => w[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  async function handleSave() {
    if (!hasChanges) return;

    if (!name.trim()) {
      toast({ title: "Name cannot be empty", variant: "destructive" });
      return;
    }
    if (!email.trim() || !email.includes("@")) {
      toast({ title: "Please enter a valid email address", variant: "destructive" });
      return;
    }
    if (!currentPassword) {
      toast({ title: "Please enter your current password to save changes", variant: "destructive" });
      return;
    }
    if (hasPasswordChange) {
      if (newPassword.length < 6) {
        toast({ title: "New password must be at least 6 characters", variant: "destructive" });
        return;
      }
      if (newPassword !== confirmPassword) {
        toast({ title: "New passwords don't match", variant: "destructive" });
        return;
      }
    }

    setSaving(true);
    try {
      const data: any = { currentPassword };
      if (name !== user!.name) data.name = name.trim();
      if (email !== user!.email) data.email = email.trim().toLowerCase();
      if (phone !== (user!.phone || "")) data.phone = phone.trim();
      if (hasPasswordChange) data.newPassword = newPassword;

      await updateProfile(data);
      toast({ title: "Your profile has been updated" });
      navigate("/dashboard/profile");
    } catch (err: any) {
      const msg = err?.code === "auth/wrong-password" || err?.code === "auth/invalid-credential"
        ? "Incorrect current password"
        : err?.message || "Failed to update profile";
      toast({ title: msg, variant: "destructive" });
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="mx-auto max-w-lg space-y-6" data-testid="page-edit-profile">
      <div className="flex items-center gap-3">
        <Button
          variant="ghost"
          size="icon"
          className="rounded-xl"
          onClick={() => navigate("/dashboard/profile")}
          data-testid="button-back"
        >
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <h1 className="text-xl font-bold">Edit Profile</h1>
      </div>

      <div className="flex flex-col items-center">
        <Avatar className="h-20 w-20">
          <AvatarFallback className="bg-teal-600 text-2xl font-bold text-white" data-testid="text-edit-avatar">
            {initials}
          </AvatarFallback>
        </Avatar>
        <p className="mt-2 text-xs text-muted-foreground">Your initials are shown as your avatar</p>
      </div>

      <div>
        <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Personal Info</p>
        <Card>
          <CardContent className="space-y-4 p-5">
            <div className="space-y-2">
              <Label htmlFor="edit-name" className="text-xs text-muted-foreground">Full Name</Label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  id="edit-name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Enter your name"
                  className="pl-10"
                  data-testid="input-edit-name"
                />
              </div>
            </div>

            <Separator />

            <div className="space-y-2">
              <Label htmlFor="edit-email" className="text-xs text-muted-foreground">Email</Label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  id="edit-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email"
                  className="pl-10"
                  data-testid="input-edit-email"
                />
              </div>
            </div>

            <Separator />

            <div className="space-y-2">
              <Label htmlFor="edit-phone" className="text-xs text-muted-foreground">Phone Number</Label>
              <div className="relative">
                <Phone className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  id="edit-phone"
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="Enter phone number"
                  className="pl-10"
                  data-testid="input-edit-phone"
                />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div>
        <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Change Password</p>
        <Card>
          <CardContent className="space-y-4 p-5">
            <div className="space-y-2">
              <Label htmlFor="edit-current-pw" className="text-xs text-muted-foreground">Current Password</Label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  id="edit-current-pw"
                  type={showCurrentPassword ? "text" : "password"}
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  placeholder="Enter current password"
                  className="pl-10 pr-10"
                  data-testid="input-current-password"
                />
                <button
                  type="button"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                  onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                  data-testid="button-toggle-current-pw"
                >
                  {showCurrentPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <Separator />

            <div className="space-y-2">
              <Label htmlFor="edit-new-pw" className="text-xs text-muted-foreground">New Password</Label>
              <div className="relative">
                <KeyRound className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  id="edit-new-pw"
                  type={showNewPassword ? "text" : "password"}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Enter new password"
                  className="pl-10 pr-10"
                  data-testid="input-new-password"
                />
                <button
                  type="button"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                  onClick={() => setShowNewPassword(!showNewPassword)}
                  data-testid="button-toggle-new-pw"
                >
                  {showNewPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <Separator />

            <div className="space-y-2">
              <Label htmlFor="edit-confirm-pw" className="text-xs text-muted-foreground">Confirm New Password</Label>
              <div className="relative">
                <CheckCircle2 className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  id="edit-confirm-pw"
                  type={showNewPassword ? "text" : "password"}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Confirm new password"
                  className="pl-10"
                  data-testid="input-confirm-password"
                />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <p className="text-center text-xs text-muted-foreground">
        Current password is required to save any changes.
        <br />
        Leave new password fields empty if you only want to update your info.
      </p>

      <Button
        className="w-full bg-teal-600 hover:bg-teal-700"
        disabled={!hasChanges || saving}
        onClick={handleSave}
        data-testid="button-save-profile"
      >
        {saving ? (
          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
        ) : (
          <CheckCircle2 className="mr-2 h-4 w-4" />
        )}
        Save Changes
      </Button>
    </div>
  );
}
