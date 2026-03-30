import { useState, useEffect, useCallback } from "react";
import { useLocation } from "wouter";
import { useAuth } from "@/lib/auth-context";
import { Wallet, WalletOrders } from "@/lib/firestore";
import type { WalletTransaction, WalletOrder } from "@shared/schema";
import { ArrowLeft, ArrowDown, ArrowUp, Loader2, Receipt, Clock, Hourglass, XCircle, Trash2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function TransactionsPage() {
  const { user, isLoading: authLoading } = useAuth();
  const [, navigate] = useLocation();
  const { toast } = useToast();

  const [transactions, setTransactions] = useState<WalletTransaction[]>([]);
  const [pendingOrders, setPendingOrders] = useState<WalletOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAll, setShowAll] = useState(false);

  const loadData = useCallback(async () => {
    if (!user) return;
    try {
      const [txns, wOrders] = await Promise.all([
        Wallet.getTransactions(user.id),
        WalletOrders.getByUser(user.id),
      ]);
      setTransactions(txns);
      setPendingOrders(wOrders.filter((o) => o.status !== "paid"));
    } catch {} finally { setLoading(false); }
  }, [user]);

  useEffect(() => { loadData(); }, [loadData]);

  useEffect(() => {
    if (!authLoading && !user) navigate("/auth");
  }, [user, authLoading, navigate]);

  if (!user) return null;

  async function handleCancelOrder(order: WalletOrder) {
    if (!confirm(`Cancel this ₹${order.amount} add money request?`)) return;
    try {
      await WalletOrders.delete(order.id);
      toast({ title: "Cancelled", description: "Request has been cancelled" });
      await loadData();
    } catch {
      toast({ title: "Error", description: "Failed to cancel", variant: "destructive" });
    }
  }

  function formatDate(iso: string) {
    const d = new Date(iso);
    const now = new Date();
    const diff = now.getTime() - d.getTime();
    if (diff < 60000) return "Just now";
    if (diff < 3600000) return `${Math.floor(diff / 60000)}m ago`;
    if (diff < 86400000) return `${Math.floor(diff / 3600000)}h ago`;
    return d.toLocaleDateString("en-IN", { day: "numeric", month: "short" });
  }

  const displayTxns = showAll ? transactions : transactions.slice(0, 10);

  return (
    <div className="p-4 md:p-6 max-w-2xl mx-auto space-y-6" data-testid="transactions-page">
      <div className="flex items-center gap-3">
        <button onClick={() => navigate("/dashboard/wallet")} className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg">
          <ArrowLeft className="w-5 h-5" />
        </button>
        <h1 className="text-xl font-bold">All Transactions</h1>
      </div>

      {loading ? (
        <div className="flex justify-center py-12"><Loader2 className="w-8 h-8 animate-spin text-teal-600" /></div>
      ) : pendingOrders.length === 0 && transactions.length === 0 ? (
        <div className="text-center py-16">
          <div className="w-20 h-20 bg-slate-100 dark:bg-slate-800 rounded-full flex items-center justify-center mx-auto mb-4">
            <Receipt className="w-10 h-10 text-slate-400" />
          </div>
          <p className="font-semibold text-slate-500">No transactions yet</p>
          <p className="text-sm text-slate-400 mt-1">Your transaction history will appear here</p>
        </div>
      ) : (
        <>
          {pendingOrders.length > 0 && (
            <div>
              <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">PENDING</p>
              <div className="bg-white dark:bg-slate-800 rounded-2xl border overflow-hidden">
                {pendingOrders.map((order, i) => {
                  const statusMap: Record<string, { label: string; color: string; icon: any }> = {
                    pending: { label: "Pending", color: "text-slate-500", icon: Clock },
                    verification_pending: { label: "Verifying", color: "text-amber-500", icon: Hourglass },
                    rejected: { label: "Rejected", color: "text-red-500", icon: XCircle },
                  };
                  const st = statusMap[order.status] || statusMap.pending;
                  const StIcon = st.icon;
                  const isClickable = order.status === "pending" || order.status === "verification_pending";

                  return (
                    <div key={order.id}>
                      {i > 0 && <div className="h-px bg-slate-100 dark:bg-slate-700 ml-16" />}
                      <button
                        onClick={() => {
                          if (order.status === "pending") navigate(`/dashboard/upi-payment?amount=${order.amount}&orderId=${order.id}`);
                          else if (order.status === "verification_pending") navigate(`/dashboard/upi-payment?amount=${order.amount}&orderId=${order.id}&mode=waiting`);
                        }}
                        className={`w-full flex items-center gap-3 p-4 text-left ${isClickable ? "hover:bg-slate-50 dark:hover:bg-slate-750" : ""}`}
                      >
                        <div className={`w-9 h-9 rounded-full flex items-center justify-center bg-slate-100 dark:bg-slate-700`}>
                          <StIcon className={`w-4 h-4 ${st.color}`} />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium">Add Money Request</p>
                          <p className="text-xs text-slate-400">
                            {formatDate(order.createdAt)}
                            {order.status === "pending" ? " • Tap to submit UTR" : ""}
                            {order.status === "verification_pending" ? " • Tap to view status" : ""}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className={`text-sm font-bold ${st.color}`}>₹{order.amount}</p>
                          <span className={`text-[10px] font-semibold ${st.color} bg-slate-100 dark:bg-slate-700 px-2 py-0.5 rounded-md`}>{st.label}</span>
                        </div>
                      </button>
                      {order.status === "pending" && (
                        <button onClick={() => handleCancelOrder(order)} className="flex items-center justify-center gap-1.5 w-[calc(100%-2rem)] mx-4 mb-3 py-2 rounded-lg bg-red-50 dark:bg-red-900/10 text-red-500 text-xs font-semibold">
                          <Trash2 className="w-3 h-3" /> Cancel Request
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {transactions.length > 0 && (
            <div>
              <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">COMPLETED</p>
              <div className="bg-white dark:bg-slate-800 rounded-2xl border overflow-hidden">
                {displayTxns.map((txn, i) => {
                  const isPositive = (txn.amountRupees || 0) > 0;
                  return (
                    <div key={txn.id}>
                      {i > 0 && <div className="h-px bg-slate-100 dark:bg-slate-700 ml-16" />}
                      <div className="flex items-center gap-3 p-4">
                        <div className={`w-9 h-9 rounded-full flex items-center justify-center ${isPositive ? "bg-green-100 dark:bg-green-900/20" : "bg-red-100 dark:bg-red-900/20"}`}>
                          {isPositive ? <ArrowDown className="w-4 h-4 text-green-600" /> : <ArrowUp className="w-4 h-4 text-red-600" />}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium truncate">{txn.description}</p>
                          <p className="text-xs text-slate-400">{formatDate(txn.createdAt)}</p>
                        </div>
                        <span className={`text-sm font-bold ${isPositive ? "text-green-600" : "text-red-600"}`}>
                          {isPositive ? "+" : "-"}₹{Math.abs(txn.amountRupees || 0).toLocaleString("en-IN")}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>

              {transactions.length > 10 && !showAll && (
                <button onClick={() => setShowAll(true)} className="w-full mt-3 py-3 bg-slate-50 dark:bg-slate-800 border rounded-xl text-sm text-teal-600 font-semibold">
                  Show {transactions.length - 10} more transactions
                </button>
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
}
