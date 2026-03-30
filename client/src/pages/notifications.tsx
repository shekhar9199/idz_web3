import { useState, useEffect, useCallback } from "react";
import { useLocation } from "wouter";
import {
  ArrowLeft, Bell, BellOff, CheckCheck, Trash2, ChevronRight,
  Receipt, Wallet, MessageCircle, Shield, Gift, CreditCard, X,
  Clock, CheckCircle, Star
} from "lucide-react";
import { useAuth } from "@/lib/auth-context";
import { Notifications as NotificationsService } from "@/lib/firestore";
import type { NotificationData } from "@/lib/firestore";
import { Button } from "@/components/ui/button";

function getNotifStyle(notif: NotificationData) {
  const t = (notif.title || "") + " " + (notif.message || "");
  if (/cancel/i.test(t) || /rejected/i.test(t) || /denied/i.test(t))
    return { icon: "error", color: "text-red-500", bg: "bg-red-100 dark:bg-red-900/20" };
  if (/verified/i.test(t))
    return { icon: "shield", color: "text-green-500", bg: "bg-green-100 dark:bg-green-900/20" };
  if (/welcome.*bonus|referral.*bonus/i.test(t))
    return { icon: "gift", color: "text-green-500", bg: "bg-green-100 dark:bg-green-900/20" };
  if (/spin|unlocked|reward/i.test(t))
    return { icon: "gift", color: "text-amber-500", bg: "bg-amber-100 dark:bg-amber-900/20" };
  if (/wallet.*approved|recharge.*approved/i.test(t))
    return { icon: "wallet", color: "text-green-500", bg: "bg-green-100 dark:bg-green-900/20" };
  if (/wallet.*rejected|recharge.*rejected/i.test(t))
    return { icon: "wallet", color: "text-red-500", bg: "bg-red-100 dark:bg-red-900/20" };
  if (/payout/i.test(t))
    return { icon: "wallet", color: "text-green-500", bg: "bg-green-100 dark:bg-green-900/20" };
  if (/order.*completed/i.test(t))
    return { icon: "check", color: "text-green-500", bg: "bg-green-100 dark:bg-green-900/20" };
  if (/order/i.test(t))
    return { icon: "receipt", color: "text-blue-500", bg: "bg-blue-100 dark:bg-blue-900/20" };
  if (/bank|pan|account.*detail|edit.*approved|edit.*denied/i.test(t))
    return { icon: "card", color: "text-purple-500", bg: "bg-purple-100 dark:bg-purple-900/20" };
  if (/completed|accepted|approved/i.test(t))
    return { icon: "check", color: "text-green-500", bg: "bg-green-100 dark:bg-green-900/20" };
  if (/in progress/i.test(t))
    return { icon: "clock", color: "text-blue-500", bg: "bg-blue-100 dark:bg-blue-900/20" };
  if (/message.*support|support.*message|chat|new message/i.test(t))
    return { icon: "chat", color: "text-purple-500", bg: "bg-purple-100 dark:bg-purple-900/20" };
  return { icon: "bell", color: "text-blue-500", bg: "bg-blue-100 dark:bg-blue-900/20" };
}

function getNotifRoute(notif: NotificationData): string | null {
  const t = (notif.title || "") + " " + (notif.message || "");
  if (/bank|pan|account.*detail|edit.*approved|edit.*denied/i.test(t)) return "/dashboard/bank-details";
  if (/order/i.test(t) && notif.order_id) return `/dashboard/order-detail?orderId=${notif.order_id}`;
  if (/welcome.*bonus|referral.*bonus/i.test(t)) return "/dashboard/wallet";
  if (/wallet|recharge/i.test(t)) return "/dashboard/wallet";
  if (/payout/i.test(t)) return "/dashboard/withdraw";
  if (/chat|message.*support|support.*message/i.test(t)) return "/dashboard/chat";
  if (/spin|reward/i.test(t)) return "/dashboard/edit-profile";
  if (/transaction/i.test(t)) return "/dashboard/transactions";
  return null;
}

function timeAgo(dateStr: string): string {
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "Just now";
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days === 1) return "Yesterday";
  if (days < 7) return `${days}d ago`;
  return new Date(dateStr).toLocaleDateString("en-IN", { day: "numeric", month: "short" });
}

function getDateGroup(dateStr: string): string {
  const now = new Date();
  const d = new Date(dateStr);
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const yesterday = new Date(today.getTime() - 86400000);
  const notifDay = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  if (notifDay.getTime() >= today.getTime()) return "Today";
  if (notifDay.getTime() >= yesterday.getTime()) return "Yesterday";
  return "Older";
}

const IconMap: Record<string, React.FC<{ className?: string }>> = {
  error: X,
  shield: Shield,
  gift: Gift,
  wallet: Wallet,
  receipt: Receipt,
  card: CreditCard,
  chat: MessageCircle,
  bell: Bell,
  check: CheckCircle,
  clock: Clock,
};

export default function NotificationsPage() {
  const [, navigate] = useLocation();
  const { user } = useAuth();

  const [notifications, setNotifications] = useState<NotificationData[]>([]);
  const [loading, setLoading] = useState(true);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const fetchNotifications = useCallback(async () => {
    if (!user?.id) { setNotifications([]); setLoading(false); return; }
    setLoading(true);
    try {
      const data = await NotificationsService.getByUser(user.id);
      setNotifications(data);
    } catch (err) {
      console.error("Failed to fetch notifications:", err);
    } finally {
      setLoading(false);
    }
  }, [user?.id]);

  useEffect(() => { fetchNotifications(); }, [fetchNotifications]);

  async function handleNotifPress(item: NotificationData) {
    if (!item.read) {
      setNotifications((prev) => prev.map((n) => n.id === item.id ? { ...n, read: true } : n));
      NotificationsService.markRead(item.id).catch(() => {});
    }
    const route = getNotifRoute(item);
    if (route) navigate(route);
    else setExpandedId((prev) => prev === item.id ? null : item.id);
  }

  async function handleMarkAllRead() {
    if (!user?.id) return;
    const unread = notifications.filter((n) => !n.read);
    if (unread.length === 0) return;
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    await NotificationsService.markAllRead(user.id).catch(() => {});
  }

  async function handleDeleteNotif(notifId: string) {
    setNotifications((p) => p.filter((n) => n.id !== notifId));
    await NotificationsService.delete(notifId).catch(() => {});
  }

  async function handleClearAll() {
    if (!user?.id || !notifications.length) return;
    if (!window.confirm("Clear all notifications?")) return;
    setNotifications([]);
    await NotificationsService.deleteAllByUser(user.id).catch(() => {});
  }

  const groups: Record<string, NotificationData[]> = {};
  notifications.forEach((n) => {
    const g = getDateGroup(n.created_at);
    if (!groups[g]) groups[g] = [];
    groups[g].push(n);
  });
  const sections = ["Today", "Yesterday", "Older"].filter((k) => groups[k]?.length).map((k) => ({ title: k, data: groups[k] }));
  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <div className="min-h-full" data-testid="notifications-page">
      <div className="px-4 md:px-6 pt-4 pb-3">
        <div className="flex items-center gap-3 flex-wrap">
          <Button variant="ghost" size="icon" onClick={() => navigate("/dashboard")} data-testid="button-back">
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <h1 className="text-xl font-bold">Notifications</h1>
          <div className="flex-1" />
          {unreadCount > 0 && (
            <button
              onClick={handleMarkAllRead}
              className="flex items-center gap-1 text-xs text-teal-600 font-semibold"
              data-testid="button-mark-all-read"
            >
              <CheckCheck className="w-3.5 h-3.5" /> Read All
            </button>
          )}
          {notifications.length > 0 && (
            <Button
              variant="outline"
              size="icon"
              onClick={handleClearAll}
              className="border-red-200 dark:border-red-800 bg-red-50 dark:bg-red-900/20"
              data-testid="button-clear-all"
            >
              <Trash2 className="w-3.5 h-3.5 text-red-500" />
            </Button>
          )}
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-20">
          <div className="animate-spin w-8 h-8 border-4 border-teal-500 border-t-transparent rounded-full" />
        </div>
      ) : notifications.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 px-10">
          <div className="w-24 h-24 rounded-full bg-blue-50 dark:bg-blue-900/20 flex items-center justify-center mb-5">
            <BellOff className="w-12 h-12 text-muted-foreground" />
          </div>
          <h2 className="text-lg font-bold mb-2" data-testid="text-empty-title">No Notifications</h2>
          <p className="text-sm text-muted-foreground text-center">You're all caught up! We'll notify you about important updates.</p>
        </div>
      ) : (
        <div className="px-4 md:px-6 pb-10">
          {sections.map((section) => (
            <div key={section.title}>
              <div className="px-1 pt-4 pb-2 sticky top-0 z-10 bg-background">
                <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">{section.title}</span>
              </div>
              <div className="space-y-2">
                {section.data.map((item) => {
                  const style = getNotifStyle(item);
                  const route = getNotifRoute(item);
                  const Icon = IconMap[style.icon] || Bell;
                  return (
                    <div
                      key={item.id}
                      className={`flex items-start gap-3 p-3.5 rounded-xl border cursor-pointer transition-colors ${
                        item.read
                          ? "bg-white dark:bg-gray-800/50 border-border"
                          : "bg-blue-50/80 dark:bg-blue-900/10 border-blue-200 dark:border-blue-800/40"
                      }`}
                      onClick={() => handleNotifPress(item)}
                      data-testid={`notification-item-${item.id}`}
                    >
                      <div className={`w-9 h-9 rounded-xl ${style.bg} flex items-center justify-center flex-shrink-0 mt-0.5`}>
                        <Icon className={`w-5 h-5 ${style.color}`} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className={`text-sm ${item.read ? "font-medium" : "font-semibold"} truncate`}>{item.title}</p>
                        <p className={`text-xs text-muted-foreground mt-0.5 ${expandedId === item.id ? "" : "line-clamp-2"}`}>{item.message}</p>
                        <div className="flex items-center justify-between gap-2 mt-1 flex-wrap">
                          <span className="text-[11px] text-muted-foreground">
                            {expandedId === item.id
                              ? new Date(item.created_at).toLocaleString("en-IN", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" })
                              : timeAgo(item.created_at)}
                          </span>
                          {route && <span className="flex items-center gap-0.5 text-[11px] text-teal-600 font-semibold">Open <ChevronRight className="w-3 h-3" /></span>}
                        </div>
                      </div>
                      <div className="flex items-center gap-1">
                        {!item.read && <div className="w-2 h-2 rounded-full bg-teal-500 mt-1" />}
                        <button
                          onClick={(e) => { e.stopPropagation(); handleDeleteNotif(item.id); }}
                          className="p-1 hover:bg-red-50 dark:hover:bg-red-900/20 rounded"
                          data-testid={`button-delete-notif-${item.id}`}
                        >
                          <Trash2 className="w-3.5 h-3.5 text-muted-foreground hover:text-red-500" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
