import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { useLocation, Link } from "wouter";
import {
  ArrowLeft,
  Shield,
  FileText,
  RotateCcw,
  Banknote,
  Users,
  ChevronRight,
  ChevronDown,
  ChevronUp,
} from "lucide-react";

const COMPANY = "iDigitalZone";
const ADDRESS = "India";
const EMAIL = "support@idigitalzone.com";
const GST = "N/A";
const APP_NAME = "iDigitalZone";

interface LegalSection {
  title: string;
  content: string;
}

interface LegalPage {
  key: string;
  title: string;
  icon: typeof Shield;
  color: string;
  lastUpdated: string;
  sections: LegalSection[];
}

const legalPages: LegalPage[] = [
  {
    key: "privacy",
    title: "Privacy Policy",
    icon: Shield,
    color: "#6366F1",
    lastUpdated: "14 February 2026",
    sections: [
      { title: "1. Introduction", content: `This Privacy Policy explains how ${COMPANY}, operating the application "${APP_NAME}" ("App", "we", "us", "our"), collects, uses, stores, shares, and protects the personal information of its users ("you", "your", "User"). By accessing or using our App, you consent to the practices described herein.\n\nThis policy is published in compliance with the Information Technology Act, 2000, the Information Technology (Reasonable Security Practices and Procedures and Sensitive Personal Data or Information) Rules, 2011, and other applicable laws of India.\n\nRegistered Address: ${ADDRESS}\nContact Email: ${EMAIL}\nGST Number: ${GST}` },
      { title: "2. Information We Collect", content: `We collect the following categories of information:\n\na) Personal Information Provided by You:\n- Full name, email address, and phone number during registration.\n- UPI ID when you initiate a withdrawal request.\n- Referral codes used or shared by you.\n\nb) Transaction & Financial Data:\n- Purchase history, wallet balance, coin balance, and transaction records.\n- Withdrawal request details including amount, tax deduction, and UPI information.\n- Payment information processed through secure third-party payment gateways.\n\nc) Device & Technical Data:\n- Device type, operating system, unique device identifiers.\n- IP address, browser type, and usage analytics.\n\nd) Usage Data:\n- Pages visited, features used, time spent on the App.\n- Chat and support interactions for service improvement.` },
      { title: "3. Purpose of Data Collection", content: `We use the collected information for the following purposes:\n- To create and manage your account and authenticate your identity.\n- To process purchases, subscriptions, and service bookings.\n- To manage your wallet balance (rupees and coins), process withdrawals, and apply applicable taxes.\n- To administer the referral and reward programme.\n- To send notifications regarding order updates, chat messages, and promotional offers.\n- To provide customer support and resolve disputes.\n- To detect, prevent, and address fraud, abuse, and security incidents.\n- To comply with applicable laws, regulations, and legal obligations.` },
      { title: "4. Data Storage & Security", content: `Your data is stored securely using Firebase (Google Cloud Platform) with industry-standard encryption and access controls. We implement reasonable security practices as required under Indian law, including:\n- Encrypted data transmission using TLS/SSL.\n- Secure authentication using Firebase Authentication.\n- Access controls limiting data access to authorised personnel only.\n- Regular security audits and monitoring.\n\nWhile we take all reasonable measures to protect your data, no system is entirely secure. We cannot guarantee absolute security of your information transmitted over the internet.` },
      { title: "5. Data Sharing & Disclosure", content: `We do not sell, rent, or trade your personal information to third parties. We may share your data in the following circumstances:\n- With payment processors to facilitate transactions.\n- With cloud infrastructure providers (e.g., Google/Firebase) for data storage and processing.\n- When required by law, regulation, legal process, or governmental request.\n- To enforce our Terms & Conditions or protect the rights, property, or safety of ${COMPANY}, our users, or the public.` },
      { title: "6. Data Retention", content: `We retain your personal information for as long as your account is active or as necessary to provide services to you. Upon account deletion, we will delete your personal data within a reasonable period, except where retention is required for legal, regulatory, or legitimate business purposes.` },
      { title: "7. Your Rights", content: `Subject to applicable Indian law, you have the right to:\n- Access the personal information we hold about you.\n- Request correction of inaccurate or incomplete personal data.\n- Request deletion of your account and associated data.\n- Withdraw consent for data processing.\n- Lodge a complaint with the relevant data protection authority.\n\nTo exercise any of these rights, please contact us at ${EMAIL}.` },
      { title: "8. Cookies & Tracking", content: `The App may use cookies, local storage, and similar tracking technologies to enhance user experience and analyse usage patterns. You may manage your preferences through your browser settings.` },
      { title: "9. Children's Privacy", content: `Our App is not intended for use by individuals under the age of 18. We do not knowingly collect personal information from minors.` },
      { title: "10. Changes to This Policy", content: `We reserve the right to modify this Privacy Policy at any time. Any changes will be communicated through the App or via email notification.` },
      { title: "11. Grievance Officer", content: `In accordance with the Information Technology Act, 2000:\n\nName: ${COMPANY}\nAddress: ${ADDRESS}\nEmail: ${EMAIL}\n\nThe Grievance Officer shall address your concerns within 30 days of receipt of a written complaint.` },
      { title: "12. Governing Law", content: `This Privacy Policy shall be governed by and construed in accordance with the laws of India.` },
    ],
  },
  {
    key: "terms",
    title: "Terms & Conditions",
    icon: FileText,
    color: "#3B82F6",
    lastUpdated: "14 February 2026",
    sections: [
      { title: "1. Acceptance of Terms", content: `These Terms & Conditions ("Terms") govern your use of the ${APP_NAME} application ("App") operated by ${COMPANY}. By using the App, you agree to be bound by these Terms.\n\nRegistered Address: ${ADDRESS}\nContact Email: ${EMAIL}` },
      { title: "2. Eligibility", content: `You must be at least 18 years of age and a resident of India to use this App.` },
      { title: "3. Account Registration", content: `To access certain features, you must create an account by providing accurate information. You are responsible for maintaining the confidentiality of your account credentials.` },
      { title: "4. Services Offered", content: `The App provides:\n- Digital marketing services (Meta Ads management).\n- Premium OTT application subscriptions.\n- In-app wallet system with rupee balance and coin rewards.\n- Referral and reward programme.\n- Withdrawal facility for wallet balance via UPI.\n- Customer support via in-app chat and WhatsApp.` },
      { title: "5. Wallet System", content: `The App features a dual-currency wallet system:\n\na) Rupee Balance: Funds added by the user or credited through coin redemption.\n\nb) Coins: Earned through the referral programme. Coins can be redeemed at the rate of 100 coins = \u20B910. Coins have no cash value outside the App.` },
      { title: "6. Purchases & Payments", content: `All purchases are made using the wallet rupee balance. Prices are displayed in Indian Rupees (\u20B9). By making a purchase, you agree that the transaction is final, subject to the Refund & Cancellation Policy.` },
      { title: "7. Withdrawals", content: `Users may withdraw their wallet balance subject to:\n- Minimum withdrawal amount: \u20B9200.\n- Only one pending withdrawal at a time.\n- Tax deduction as applicable (currently 18%).\n- Administrative approval required.\n- Processed to your UPI ID.` },
      { title: "8. Prohibited Conduct", content: `You agree not to:\n- Use the App for unlawful purposes.\n- Create multiple accounts to exploit referral systems.\n- Provide false information.\n- Attempt to manipulate wallet balances or referral systems.\n- Use automated scripts or bots.\n- Harass other users or personnel.` },
      { title: "9. Intellectual Property", content: `All content, design, and software associated with the App are the exclusive property of ${COMPANY}.` },
      { title: "10. Limitation of Liability", content: `The App is provided "as is" without warranties. ${COMPANY} shall not be liable for indirect, incidental, or consequential damages.` },
      { title: "11. Account Termination", content: `We reserve the right to suspend or terminate accounts for violation of these Terms, fraudulent activity, or abuse of the wallet/referral system.` },
      { title: "12. Governing Law", content: `These Terms shall be governed by the laws of India.` },
    ],
  },
  {
    key: "refund",
    title: "Refund & Cancellation",
    icon: RotateCcw,
    color: "#EF4444",
    lastUpdated: "14 February 2026",
    sections: [
      { title: "1. Overview", content: `This policy outlines the terms governing refunds and cancellations for all transactions made through ${APP_NAME}.\n\nContact: ${EMAIL}` },
      { title: "2. Wallet Top-Up Refunds", content: `Wallet top-ups are generally non-refundable once credited. Refunds may be considered for:\n- Duplicate transactions caused by payment errors.\n- Unauthorised transactions reported within 48 hours.\n- Technical errors where funds are not reflected.\n\nRefund requests must be submitted within 7 days.` },
      { title: "3. Service Cancellation", content: `a) Meta Ads Services:\n- Cancellation allowed before work commences.\n- No refund once service delivery begins.\n\nb) OTT Subscriptions:\n- Non-refundable once confirmed.\n- Full refund if service is unavailable.` },
      { title: "4. Withdrawal Refunds", content: `Failed or rejected withdrawals:\n- Full amount (before tax) refunded to wallet.\n- Tax deductions reversed.\n- Processed immediately.` },
      { title: "5. Non-Refundable Items", content: `- Coins earned through referrals.\n- Wallet balance used for completed purchases.\n- Fully delivered services.\n- Administrative fees.` },
      { title: "6. How to Request a Refund", content: `1. Use in-app chat support.\n2. Provide transaction details and reason.\n3. Or email ${EMAIL} with subject "Refund Request - [Order ID]".\n\nReviewed within 3-5 business days.` },
    ],
  },
  {
    key: "withdrawal",
    title: "Withdrawal Policy",
    icon: Banknote,
    color: "#10B981",
    lastUpdated: "14 February 2026",
    sections: [
      { title: "1. Eligibility", content: `To withdraw, you must:\n- Have a verified account.\n- Maintain minimum \u20B9200 wallet balance.\n- Provide a valid UPI ID.\n- Have no pending withdrawal requests.` },
      { title: "2. Process", content: `a) Navigate to Wallet > Withdraw Money.\nb) Enter amount (\u20B9200 minimum).\nc) Provide UPI ID.\nd) Review tax breakdown.\ne) Confirm request.\n\nThe full amount is deducted from wallet immediately upon submission.` },
      { title: "3. Tax Deduction", content: `Current tax rate: 18% (inclusive of GST).\nThe rate is configurable and may change.\n\nExample: \u20B91,000 withdrawal\n- Tax: \u20B9180\n- You receive: \u20B9820` },
      { title: "4. Processing", content: `Statuses:\n- Pending: Awaiting admin review (1-3 business days).\n- Approved: Funds transferred to UPI (1-5 business days).\n- Failed: Amount refunded to wallet.` },
      { title: "5. Restrictions", content: `- One pending withdrawal at a time.\n- Minimum \u20B9200.\n- Coins cannot be directly withdrawn (redeem first).\n- Not available for accounts under investigation.` },
    ],
  },
  {
    key: "referral",
    title: "Referral & Reward",
    icon: Users,
    color: "#8B5CF6",
    lastUpdated: "14 February 2026",
    sections: [
      { title: "1. How It Works", content: `a) Each user gets a unique referral code.\nb) Share with friends via the Invite & Earn section.\nc) New users enter the code during sign-up.\nd) Referrer earns coins when the referred user makes their first purchase.` },
      { title: "2. Coin Rewards", content: `- Reward amount: Configurable (default 500 coins).\n- Redemption rate: 100 coins = \u20B910.\n- Minimum redemption: 100 coins.\n- Must be in multiples of 100.\n- Redeemed to wallet rupee balance.` },
      { title: "3. Rules", content: `- One referral code per new user.\n- Self-referrals prohibited.\n- Referral rewards cannot be reversed.\n- Coins have no cash value outside the App.\n- ${COMPANY} may modify rewards at any time.` },
      { title: "4. Anti-Fraud", content: `We monitor for:\n- Fake account creation.\n- Multiple accounts by the same person.\n- Coordinated referral manipulation.\n\nViolators face account suspension and coin forfeiture.` },
    ],
  },
];

export default function LegalPage() {
  const [, navigate] = useLocation();
  const [expandedPage, setExpandedPage] = useState<string | null>(null);

  return (
    <div className="mx-auto max-w-2xl space-y-6" data-testid="page-legal">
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
        <div>
          <h1 className="text-xl font-bold">Legal & Policies</h1>
          <p className="text-sm text-muted-foreground">Review our terms, policies, and guidelines</p>
        </div>
      </div>

      <div className="space-y-3">
        {legalPages.map((page) => {
          const isExpanded = expandedPage === page.key;
          const Icon = page.icon;

          return (
            <Card key={page.key} className="overflow-hidden">
              <button
                className="flex w-full items-center gap-4 p-5 text-left transition-colors hover:bg-muted/50"
                onClick={() => setExpandedPage(isExpanded ? null : page.key)}
                data-testid={`button-legal-${page.key}`}
              >
                <div
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl"
                  style={{ backgroundColor: page.color + "15" }}
                >
                  <Icon className="h-5 w-5" style={{ color: page.color }} />
                </div>
                <div className="flex-1">
                  <p className="font-semibold">{page.title}</p>
                  <p className="text-xs text-muted-foreground">Last updated: {page.lastUpdated}</p>
                </div>
                {isExpanded ? (
                  <ChevronUp className="h-5 w-5 text-muted-foreground" />
                ) : (
                  <ChevronDown className="h-5 w-5 text-muted-foreground" />
                )}
              </button>

              {isExpanded && (
                <CardContent className="border-t px-5 pb-6 pt-4">
                  <div className="space-y-5">
                    {page.sections.map((section, i) => (
                      <div key={i}>
                        <h3 className="mb-2 text-sm font-semibold text-teal-700 dark:text-teal-400">{section.title}</h3>
                        <p className="whitespace-pre-line text-sm leading-relaxed text-muted-foreground">
                          {section.content}
                        </p>
                        {i < page.sections.length - 1 && <Separator className="mt-5" />}
                      </div>
                    ))}
                  </div>
                </CardContent>
              )}
            </Card>
          );
        })}
      </div>
    </div>
  );
}
