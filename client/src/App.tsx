import { Switch, Route } from "wouter";
import { lazy, Suspense } from "react";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider } from "@/lib/auth-context";
import { AdminProvider } from "@/lib/admin-context";
import { ThemeProvider } from "@/lib/theme-context";
import { Platform } from "@/lib/platform";
import WebLayout from "@/components/WebLayout";
import MobileLayout from "@/components/MobileLayout";
import Home from "@/pages/home";
import NotFound from "@/pages/not-found";

const Dashboard = lazy(() => import("@/pages/dashboard"));
const Orders = lazy(() => import("@/pages/orders"));
const WalletPage = lazy(() => import("@/pages/wallet"));
const ServicesPage = lazy(() => import("@/pages/services-page"));
const ServicesPublic = lazy(() => import("@/pages/services-public"));
const Pricing = lazy(() => import("@/pages/pricing"));
const SettingsPage = lazy(() => import("@/pages/settings"));
const Profile = lazy(() => import("@/pages/profile"));
const AuthPage = lazy(() => import("@/pages/auth"));
const ChatPage = lazy(() => import("@/pages/chat"));
const InviteEarnPage = lazy(() => import("@/pages/invite-earn"));
const MetaAdsCategoryPage = lazy(() => import("@/pages/meta-ads-category"));
const ServiceDetailPage = lazy(() => import("@/pages/service-detail"));
const BusinessOwnerFormPage = lazy(() => import("@/pages/business-owner-form"));
const SubscriptionsPage = lazy(() => import("@/pages/subscriptions"));
const OrderDetailPage = lazy(() => import("@/pages/order-detail"));
const UpiPaymentPage = lazy(() => import("@/pages/upi-payment"));
const TransactionsPage = lazy(() => import("@/pages/transactions"));
const WithdrawPage = lazy(() => import("@/pages/withdraw"));
const AdminLoginPage = lazy(() => import("@/pages/admin-login"));
const AdminDashboard = lazy(() => import("@/pages/admin-dashboard"));
const AdminChatPage = lazy(() => import("@/pages/admin-chat"));
const EditProfilePage = lazy(() => import("@/pages/edit-profile"));
const LegalPage = lazy(() => import("@/pages/legal"));
const BankDetailsPage = lazy(() => import("@/pages/bank-details"));
const BookingPage = lazy(() => import("@/pages/booking"));
const BusinessBookPage = lazy(() => import("@/pages/business-book"));
const ContactUsPage = lazy(() => import("@/pages/contact-us"));
const MetaAdsBusinessPage = lazy(() => import("@/pages/meta-ads-business"));
const NotificationsPage = lazy(() => import("@/pages/notifications"));

function Lazy({ Component }: { Component: React.LazyExoticComponent<React.ComponentType<any>> }) {
  return (
    <Suspense fallback={<div className="flex items-center justify-center min-h-[60vh]"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-teal-600" /></div>}>
      <Component />
    </Suspense>
  );
}

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/services">{() => <Lazy Component={ServicesPublic} />}</Route>
      <Route path="/pricing">{() => <Lazy Component={Pricing} />}</Route>
      <Route path="/auth">{() => <Lazy Component={AuthPage} />}</Route>
      <Route path="/dashboard">{() => <Lazy Component={Dashboard} />}</Route>
      <Route path="/dashboard/orders">{() => <Lazy Component={Orders} />}</Route>
      <Route path="/dashboard/order-detail">{() => <Lazy Component={OrderDetailPage} />}</Route>
      <Route path="/dashboard/wallet">{() => <Lazy Component={WalletPage} />}</Route>
      <Route path="/dashboard/upi-payment">{() => <Lazy Component={UpiPaymentPage} />}</Route>
      <Route path="/dashboard/transactions">{() => <Lazy Component={TransactionsPage} />}</Route>
      <Route path="/dashboard/withdraw">{() => <Lazy Component={WithdrawPage} />}</Route>
      <Route path="/dashboard/services">{() => <Lazy Component={ServicesPage} />}</Route>
      <Route path="/dashboard/settings">{() => <Lazy Component={SettingsPage} />}</Route>
      <Route path="/dashboard/profile">{() => <Lazy Component={Profile} />}</Route>
      <Route path="/dashboard/edit-profile">{() => <Lazy Component={EditProfilePage} />}</Route>
      <Route path="/dashboard/legal">{() => <Lazy Component={LegalPage} />}</Route>
      <Route path="/dashboard/chat">{() => <Lazy Component={ChatPage} />}</Route>
      <Route path="/dashboard/invite">{() => <Lazy Component={InviteEarnPage} />}</Route>
      <Route path="/dashboard/meta-ads">{() => <Lazy Component={MetaAdsCategoryPage} />}</Route>
      <Route path="/dashboard/meta-ads-business">{() => <Lazy Component={MetaAdsBusinessPage} />}</Route>
      <Route path="/dashboard/service-detail">{() => <Lazy Component={ServiceDetailPage} />}</Route>
      <Route path="/dashboard/business-owner-form">{() => <Lazy Component={BusinessOwnerFormPage} />}</Route>
      <Route path="/dashboard/subscriptions">{() => <Lazy Component={SubscriptionsPage} />}</Route>
      <Route path="/dashboard/bank-details">{() => <Lazy Component={BankDetailsPage} />}</Route>
      <Route path="/dashboard/booking">{() => <Lazy Component={BookingPage} />}</Route>
      <Route path="/dashboard/contact-us">{() => <Lazy Component={ContactUsPage} />}</Route>
      <Route path="/dashboard/notifications">{() => <Lazy Component={NotificationsPage} />}</Route>
      <Route path="/admin/login">{() => <Lazy Component={AdminLoginPage} />}</Route>
      <Route path="/admin">{() => <Lazy Component={AdminDashboard} />}</Route>
      <Route path="/admin/chat">{() => <Lazy Component={AdminChatPage} />}</Route>
      <Route path="/admin/business-book">{() => <Lazy Component={BusinessBookPage} />}</Route>
      <Route component={NotFound} />
    </Switch>
  );
}

function AppLayout({ children }: { children: React.ReactNode }) {
  if (Platform.OS === "web") {
    return <WebLayout>{children}</WebLayout>;
  }
  return <MobileLayout>{children}</MobileLayout>;
}

function App() {
  return (
    <ThemeProvider>
      <QueryClientProvider client={queryClient}>
        <TooltipProvider>
          <AuthProvider>
            <AdminProvider>
              <AppLayout>
                <Router />
              </AppLayout>
              <Toaster />
            </AdminProvider>
          </AuthProvider>
        </TooltipProvider>
      </QueryClientProvider>
    </ThemeProvider>
  );
}

export default App;
