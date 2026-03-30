import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { ArrowLeft, Mail, Send, Instagram, Facebook, Youtube } from "lucide-react";
import { SiWhatsapp } from "react-icons/si";
import { useAuth } from "@/lib/auth-context";
import { Settings as SettingsService } from "@/lib/firestore";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";

export default function ContactUsPage() {
  const [, navigate] = useLocation();
  const { user } = useAuth();
  const { toast } = useToast();

  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [supportEmail, setSupportEmail] = useState("support@idigitalzone.in");
  const [socialLinks, setSocialLinks] = useState({
    instagram: "https://instagram.com/idigitalzone.in",
    facebook: "https://facebook.com/idigitalzone",
    youtube: "https://youtube.com/@idigitalzone",
    whatsapp: "",
  });

  useEffect(() => {
    SettingsService.getSocialLinks().then((links: any) => {
      if (links.instagram || links.facebook || links.youtube || links.whatsapp) {
        setSocialLinks((prev) => ({
          instagram: links.instagram || prev.instagram,
          facebook: links.facebook || prev.facebook,
          youtube: links.youtube || prev.youtube,
          whatsapp: links.whatsapp || prev.whatsapp,
        }));
      }
    }).catch(() => {});
    SettingsService.getSupportEmail().then((email: any) => {
      if (email) setSupportEmail(email);
    }).catch(() => {});
  }, []);

  function handleSendEmail() {
    if (!subject.trim() || !message.trim()) {
      toast({ title: "Missing Fields", description: "Please fill in both subject and message", variant: "destructive" });
      return;
    }
    const body = `${message.trim()}\n\n---\nUser: ${user?.name || "N/A"}\nID: ${user?.uniqueId || "N/A"}\nEmail: ${user?.email || "N/A"}`;
    const mailtoUrl = `mailto:${supportEmail}?subject=${encodeURIComponent(subject.trim())}&body=${encodeURIComponent(body)}`;
    window.open(mailtoUrl, "_blank");
  }

  return (
    <div className="min-h-full" data-testid="contact-us-page">
      <div className="max-w-lg mx-auto p-5 space-y-5">
        <div className="flex items-center justify-between">
          <Button variant="ghost" size="icon" onClick={() => navigate("/dashboard")} data-testid="button-back">
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <h1 className="font-semibold">Contact Us</h1>
          <div className="w-9" />
        </div>

        <div className="bg-teal-50 dark:bg-teal-900/20 border border-teal-200 dark:border-teal-800/30 rounded-md p-6 text-center">
          <div className="w-12 h-12 mx-auto mb-3 rounded-md bg-teal-100 dark:bg-teal-800/30 flex items-center justify-center">
            <Mail className="w-6 h-6 text-teal-600" />
          </div>
          <h2 className="font-bold text-lg mb-1" data-testid="text-contact-heading">Send Us a Message</h2>
          <p className="text-sm text-muted-foreground">Describe your query and we'll get back to you as soon as possible.</p>
        </div>

        <Card>
          <CardContent className="p-5">
            <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1.5 block">Subject</label>
            <Input
              placeholder="e.g. Question about my order"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              className="mb-4"
              data-testid="input-subject"
            />

            <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1.5 block">Message</label>
            <Textarea
              placeholder="Describe your query in detail..."
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="min-h-[120px] resize-none"
              data-testid="input-message"
            />

            <Button
              onClick={handleSendEmail}
              className="w-full mt-5 bg-gradient-to-r from-teal-600 to-teal-500"
              data-testid="button-send-email"
            >
              <Send className="w-4 h-4 mr-2" /> Send Email
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-md bg-blue-50 dark:bg-blue-900/20 flex items-center justify-center">
                <Mail className="w-4 h-4 text-blue-600" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Email</p>
                <p className="text-sm font-semibold" data-testid="text-support-email">{supportEmail}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="text-center">
          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">Follow Us</p>
          <div className="flex justify-center gap-4">
            {socialLinks.instagram && (
              <a href={socialLinks.instagram} target="_blank" rel="noopener noreferrer" className="w-12 h-12 rounded-full bg-pink-50 dark:bg-pink-900/20 flex items-center justify-center" data-testid="link-instagram">
                <Instagram className="w-5 h-5 text-pink-600" />
              </a>
            )}
            {socialLinks.facebook && (
              <a href={socialLinks.facebook} target="_blank" rel="noopener noreferrer" className="w-12 h-12 rounded-full bg-blue-50 dark:bg-blue-900/20 flex items-center justify-center" data-testid="link-facebook">
                <Facebook className="w-5 h-5 text-blue-600" />
              </a>
            )}
            {socialLinks.youtube && (
              <a href={socialLinks.youtube} target="_blank" rel="noopener noreferrer" className="w-12 h-12 rounded-full bg-red-50 dark:bg-red-900/20 flex items-center justify-center" data-testid="link-youtube">
                <Youtube className="w-5 h-5 text-red-600" />
              </a>
            )}
            {socialLinks.whatsapp && (
              <a href={socialLinks.whatsapp} target="_blank" rel="noopener noreferrer" className="w-12 h-12 rounded-full bg-green-50 dark:bg-green-900/20 flex items-center justify-center" data-testid="link-whatsapp">
                <SiWhatsapp className="w-5 h-5 text-green-600" />
              </a>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
