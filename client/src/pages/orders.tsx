import { useQuery } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Link } from "wouter";
import { Package, ArrowRight, MessageCircle, Eye, LogIn } from "lucide-react";
import { useState } from "react";
import { useAuth } from "@/lib/auth-context";
import { Orders as OrdersService } from "@/lib/firestore";
import type { OrderData } from "@shared/schema";

const statusFilters = [
  { label: "All", value: "all" },
  { label: "Pending", value: "pending" },
  { label: "In Progress", value: "in_progress" },
  { label: "Accepted", value: "accepted" },
  { label: "Completed", value: "completed" },
  { label: "Cancelled", value: "cancelled" },
  { label: "Rejected", value: "rejected" },
];

const statusColors: Record<string, string> = {
  pending: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400",
  in_progress: "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400",
  accepted: "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400",
  completed: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400",
  cancelled: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400",
  rejected: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400",
};

function StatusBadge({ status }: { status: string }) {
  const colorClass = statusColors[status] || "bg-muted text-muted-foreground";
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${colorClass}`} data-testid={`badge-status-${status}`}>
      {status.replace("_", " ")}
    </span>
  );
}

export default function Orders() {
  const { user, isAuthenticated, isLoading: authLoading } = useAuth();
  const [statusFilter, setStatusFilter] = useState("all");

  const { data: orders, isLoading } = useQuery<OrderData[]>({
    queryKey: ["orders", user?.id],
    queryFn: () => OrdersService.getByUser(user!.id),
    enabled: !!user?.id,
  });

  if (authLoading) {
    return (
      <div className="space-y-6" data-testid="page-orders">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center px-4" data-testid="page-orders">
        <Card className="w-full max-w-md">
          <CardContent className="flex flex-col items-center py-12 text-center">
            <div className="mb-4 rounded-full bg-teal-600/10 p-4">
              <LogIn className="h-8 w-8 text-teal-600" />
            </div>
            <h2 className="text-xl font-bold">Login Required</h2>
            <p className="mt-2 text-sm text-muted-foreground">
              Please log in to view your orders
            </p>
            <Link href="/auth">
              <Button className="mt-6 bg-teal-600" data-testid="button-login-prompt">
                Login / Sign Up
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  const filtered = (orders ?? []).filter(
    (o) => statusFilter === "all" || o.status === statusFilter
  );

  return (
    <div className="space-y-6" data-testid="page-orders">
      <div>
        <h1 className="text-2xl font-bold tracking-tight" data-testid="text-orders-title">My Orders</h1>
        <p className="text-muted-foreground">Track your service requests</p>
      </div>

      <div className="flex flex-wrap gap-2">
        {statusFilters.map((sf) => (
          <Button
            key={sf.value}
            variant={statusFilter === sf.value ? "default" : "outline"}
            size="sm"
            className={statusFilter === sf.value ? "bg-teal-600" : ""}
            onClick={() => setStatusFilter(sf.value)}
            data-testid={`filter-${sf.value}`}
          >
            {sf.label}
          </Button>
        ))}
      </div>

      {isLoading ? (
        <div className="space-y-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <Card key={i}>
              <CardContent className="p-5">
                <Skeleton className="mb-3 h-5 w-3/4" />
                <Skeleton className="mb-2 h-4 w-1/2" />
                <Skeleton className="h-4 w-1/3" />
              </CardContent>
            </Card>
          ))}
        </div>
      ) : filtered.length > 0 ? (
        <div className="space-y-4">
          {filtered.map((order) => (
            <Card key={order.id} data-testid={`card-order-${order.id}`}>
              <CardContent className="p-5">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1">
                    <h3 className="font-semibold" data-testid={`text-order-service-${order.id}`}>{order.service_name}</h3>
                    <p className="text-sm text-muted-foreground">{order.plan}</p>
                  </div>
                  <StatusBadge status={order.status || "pending"} />
                </div>
                <div className="mt-3 flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
                  <span className="font-semibold text-foreground">
                    ₹{Number(order.price).toLocaleString("en-IN")}
                  </span>
                  <span>ID: {order.id.slice(0, 8)}...</span>
                  <span>
                    {order.created_at
                      ? new Date(order.created_at).toLocaleDateString("en-IN", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                        })
                      : "N/A"}
                  </span>
                </div>
                <div className="mt-4 flex flex-wrap gap-2">
                  <Link href={`/dashboard/order-detail?id=${order.id}`}>
                    <Button variant="outline" size="sm" data-testid={`button-view-order-${order.id}`}>
                      <Eye className="mr-1.5 h-3.5 w-3.5" />
                      View Details
                    </Button>
                  </Link>
                  <Link href={`/dashboard/chat?chatId=order-${order.id}`}>
                    <Button variant="outline" size="sm" data-testid={`button-help-order-${order.id}`}>
                      <MessageCircle className="mr-1.5 h-3.5 w-3.5" />
                      Get Help
                    </Button>
                  </Link>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <Card>
          <CardContent className="flex flex-col items-center py-16 text-center">
            <Package className="mb-3 h-12 w-12 text-muted-foreground/50" />
            <h3 className="text-lg font-semibold">No Orders Yet</h3>
            <p className="mt-1 text-sm text-muted-foreground">
              {statusFilter !== "all"
                ? "No orders with this status. Try a different filter."
                : "Start by exploring our services and placing your first order."}
            </p>
            <Link href="/services">
              <Button className="mt-6 bg-teal-600" data-testid="button-explore-services">
                Explore Services
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
