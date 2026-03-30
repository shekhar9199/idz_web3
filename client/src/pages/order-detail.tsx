import { useState, useEffect } from "react";
import { useLocation, useSearch } from "wouter";
import { useAuth } from "@/lib/auth-context";
import { Orders as OrdersService } from "@/lib/firestore";
import type { OrderData } from "@shared/schema";
import { ArrowLeft, Copy, Clock, CheckCircle, XCircle, AlertCircle, Loader2, MessageCircle, Calendar, Wallet, Layers, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";

const STATUS_CONFIG: Record<string, { label: string; color: string; bgClass: string; icon: any; desc: string }> = {
  pending: { label: "Pending", color: "text-amber-600", bgClass: "bg-gradient-to-r from-amber-500 to-amber-600", icon: Clock, desc: "Your order is being reviewed" },
  accepted: { label: "Accepted", color: "text-blue-600", bgClass: "bg-gradient-to-r from-blue-500 to-blue-600", icon: CheckCircle, desc: "Your order has been accepted" },
  in_progress: { label: "In Progress", color: "text-blue-600", bgClass: "bg-gradient-to-r from-blue-500 to-blue-600", icon: Loader2, desc: "Your order is being processed" },
  completed: { label: "Completed", color: "text-green-600", bgClass: "bg-gradient-to-r from-green-500 to-green-600", icon: CheckCircle, desc: "Your order has been completed" },
  rejected: { label: "Rejected", color: "text-red-600", bgClass: "bg-gradient-to-r from-red-500 to-red-600", icon: XCircle, desc: "This order has been rejected" },
  cancelled: { label: "Cancelled", color: "text-red-600", bgClass: "bg-gradient-to-r from-red-500 to-red-600", icon: XCircle, desc: "This order has been cancelled" },
};

export default function OrderDetailPage() {
  const { user } = useAuth();
  const [, navigate] = useLocation();
  const search = useSearch();
  const params = new URLSearchParams(search);
  const orderId = params.get("orderId") || params.get("id");
  const { toast } = useToast();

  const [order, setOrder] = useState<OrderData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!orderId || !user) { setLoading(false); return; }
    OrdersService.getById(orderId).then(setOrder).catch(() => {}).finally(() => setLoading(false));
  }, [orderId, user]);

  function copyOrderId() {
    if (!order) return;
    navigator.clipboard.writeText(order.id);
    toast({ title: "Copied", description: "Order ID copied to clipboard" });
  }

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <Loader2 className="w-8 h-8 animate-spin text-teal-600" />
      </div>
    );
  }

  if (!order) {
    return (
      <div className="p-4 md:p-6 max-w-2xl mx-auto text-center py-20">
        <AlertCircle className="w-10 h-10 mx-auto mb-3 text-muted-foreground" />
        <p className="text-muted-foreground font-medium">Order not found</p>
        <Button onClick={() => navigate("/dashboard/orders")} variant="outline" className="mt-4" data-testid="button-back-orders">Back to Orders</Button>
      </div>
    );
  }

  const statusInfo = STATUS_CONFIG[order.status] || STATUS_CONFIG.pending;
  const StatusIcon = statusInfo.icon;
  const date = new Date(order.created_at || "");
  const formattedDate = date.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
  const formattedTime = date.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit", hour12: true });

  const detailParts: { label: string; value: string }[] = [];
  if (order.details) {
    order.details.split(" | ").forEach((part) => {
      const idx = part.indexOf(": ");
      if (idx > -1) detailParts.push({ label: part.slice(0, idx).trim(), value: part.slice(idx + 2).trim() });
      else detailParts.push({ label: "Info", value: part.trim() });
    });
  }

  return (
    <div className="p-4 md:p-6 max-w-2xl mx-auto space-y-4" data-testid="order-detail-page">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="icon" onClick={() => navigate("/dashboard/orders")} data-testid="button-back">
          <ArrowLeft className="w-5 h-5" />
        </Button>
        <h1 className="text-lg font-bold">Order Details</h1>
      </div>

      <div className={`${statusInfo.bgClass} rounded-md p-5 text-white flex items-center gap-4`}>
        <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center">
          <StatusIcon className="w-5 h-5" />
        </div>
        <div>
          <p className="text-lg font-bold" data-testid="text-status-label">{statusInfo.label}</p>
          <p className="text-sm text-white/80">{statusInfo.desc}</p>
        </div>
      </div>

      {order.cancellationReason && (order.status === "cancelled" || order.status === "rejected") && (
        <div className="bg-red-50 dark:bg-red-900/10 border border-red-200 dark:border-red-800 rounded-md p-4">
          <div className="flex items-center gap-2 mb-2">
            <AlertCircle className="w-4 h-4 text-red-500" />
            <span className="text-sm font-bold text-red-500">Reason</span>
          </div>
          <p className="text-sm" data-testid="text-cancel-reason">{order.cancellationReason}</p>
        </div>
      )}

      <Card>
        <CardContent className="p-5">
          <h3 className="text-xl font-bold mb-3" data-testid="text-service-name">{order.service_name}</h3>
          <div className="flex items-center justify-between flex-wrap gap-2">
            <div className="flex items-center gap-1.5 bg-teal-50 dark:bg-teal-900/20 px-3 py-1.5 rounded-md">
              <Layers className="w-3 h-3 text-teal-600" />
              <span className="text-sm font-semibold text-teal-600" data-testid="text-plan">{order.plan}</span>
            </div>
            <span className="text-xl font-bold text-teal-600" data-testid="text-price">Rs. {order.price}</span>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-5">
          <h4 className="text-sm font-bold mb-3">Order Summary</h4>
          <div className="grid grid-cols-2 gap-3">
            <button onClick={copyOrderId} className="p-3 rounded-md bg-muted text-left" data-testid="button-copy-order-id">
              <div className="flex items-center gap-1.5 mb-1">
                <Copy className="w-3 h-3 text-indigo-500" />
                <span className="text-[11px] text-muted-foreground">Order ID</span>
              </div>
              <p className="text-xs font-semibold truncate">#{order.id?.slice(-8)}</p>
            </button>
            <div className="p-3 rounded-md bg-muted">
              <div className="flex items-center gap-1.5 mb-1">
                <Calendar className="w-3 h-3 text-amber-500" />
                <span className="text-[11px] text-muted-foreground">Date</span>
              </div>
              <p className="text-xs font-semibold" data-testid="text-order-date">{formattedDate}</p>
            </div>
            <div className="p-3 rounded-md bg-muted">
              <div className="flex items-center gap-1.5 mb-1">
                <Clock className="w-3 h-3 text-blue-500" />
                <span className="text-[11px] text-muted-foreground">Time</span>
              </div>
              <p className="text-xs font-semibold">{formattedTime}</p>
            </div>
            <div className="p-3 rounded-md bg-muted">
              <div className="flex items-center gap-1.5 mb-1">
                <Wallet className="w-3 h-3 text-green-500" />
                <span className="text-[11px] text-muted-foreground">Payment</span>
              </div>
              <p className="text-xs font-semibold">Wallet</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {detailParts.length > 0 && (
        <Card>
          <CardContent className="p-5">
            <h4 className="text-sm font-bold mb-3">Plan Details</h4>
            <div className="space-y-2">
              {detailParts.map((d, i) => (
                <div key={i} className="flex justify-between py-2 border-b last:border-0">
                  <span className="text-xs text-muted-foreground">{d.label}</span>
                  <span className="text-xs font-medium text-right max-w-[60%]" data-testid={`text-detail-${i}`}>{d.value}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardContent className="p-5">
          <h4 className="text-sm font-bold mb-3">Customer</h4>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-indigo-50 dark:bg-indigo-900/20 flex items-center justify-center">
              <User className="w-4 h-4 text-indigo-500" />
            </div>
            <div>
              <p className="text-sm font-semibold" data-testid="text-customer-name">{order.user_name}</p>
              <p className="text-xs text-muted-foreground" data-testid="text-customer-email">{order.user_email}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      <button
        onClick={() => navigate(`/dashboard/chat?chatId=order-${order.id}`)}
        className="w-full bg-gradient-to-r from-teal-600 to-emerald-700 rounded-md p-4 text-white flex items-center gap-3"
        data-testid="button-track-order"
      >
        <MessageCircle className="w-5 h-5" />
        <div className="text-left">
          <p className="font-semibold text-sm">Track your Service Request</p>
          <p className="text-xs text-teal-200">Chat with us for help</p>
        </div>
      </button>
    </div>
  );
}
