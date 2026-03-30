import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Link } from "wouter";
import {
  Wallet,
  Plus,
  ArrowDownLeft,
  ArrowUpRight,
  History,
  LogIn,
} from "lucide-react";
import { useAuth } from "@/lib/auth-context";
import { getWalletTransactions } from "@/lib/firestore";
import type { WalletTransaction } from "@shared/schema";

export default function WalletPage() {
  const { user, isAuthenticated, isLoading: authLoading } = useAuth();

  const { data: transactions, isLoading } = useQuery<WalletTransaction[]>({
    queryKey: ["walletTransactions", user?.id],
    queryFn: () => getWalletTransactions(user!.id),
    enabled: !!user?.id,
  });

  if (authLoading) {
    return (
      <div className="space-y-6" data-testid="page-wallet">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-40 w-full" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center px-4" data-testid="page-wallet">
        <Card className="w-full max-w-md">
          <CardContent className="flex flex-col items-center py-12 text-center">
            <div className="mb-4 rounded-full bg-teal-600/10 p-4">
              <LogIn className="h-8 w-8 text-teal-600" />
            </div>
            <h2 className="text-xl font-bold">Login Required</h2>
            <p className="mt-2 text-sm text-muted-foreground">Please log in to access your wallet</p>
            <Link href="/auth">
              <Button className="mt-6 bg-teal-600" data-testid="button-login-prompt">Login / Sign Up</Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  const balance = (user as any)?.walletBalance ?? 0;
  const coins = (user as any)?.walletCoins ?? 0;

  return (
    <div className="space-y-6" data-testid="page-wallet">
      <div>
        <h1 className="text-2xl font-bold tracking-tight" data-testid="text-wallet-title">Wallet</h1>
        <p className="text-muted-foreground">Manage your wallet balance and transactions</p>
      </div>

      <Card className="overflow-visible bg-gradient-to-r from-teal-500 to-teal-700 text-white">
        <CardContent className="p-6">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-white/20 p-3">
              <Wallet className="h-6 w-6 text-white" />
            </div>
            <div>
              <p className="text-sm text-teal-100">Wallet Balance</p>
              <p className="text-3xl font-bold" data-testid="text-wallet-balance">
                ₹{balance.toLocaleString("en-IN", { minimumFractionDigits: 2 })}
              </p>
            </div>
          </div>
          <div className="mt-4 flex items-center gap-2 text-sm text-teal-100">
            <span>Coins: {coins}</span>
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-3 sm:grid-cols-3">
        <Button variant="outline" className="justify-start" data-testid="button-add-money">
          <Plus className="mr-2 h-4 w-4 text-green-600" />
          Add Money
        </Button>
        <Button variant="outline" className="justify-start" data-testid="button-withdraw">
          <ArrowUpRight className="mr-2 h-4 w-4 text-blue-600" />
          Withdraw
        </Button>
        <Button variant="outline" className="justify-start" data-testid="button-transaction-history">
          <History className="mr-2 h-4 w-4 text-purple-600" />
          Transaction History
        </Button>
      </div>

      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base font-semibold">Recent Transactions</CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="space-y-3">
              {Array.from({ length: 4 }).map((_, i) => (
                <Skeleton key={i} className="h-14 w-full" />
              ))}
            </div>
          ) : transactions && transactions.length > 0 ? (
            <div className="space-y-3">
              {transactions.map((tx) => {
                const isCredit = tx.type === "referral_reward" || tx.type === "bonus" || tx.type === "referral_bonus" || tx.type === "welcome_bonus" || tx.type === "admin_credit";
                return (
                  <div
                    key={tx.id}
                    className="flex items-center justify-between gap-2 rounded-md border p-3"
                    data-testid={`row-transaction-${tx.id}`}
                  >
                    <div className="flex items-center gap-3">
                      <div className={`rounded-md p-2 ${isCredit ? "bg-green-100 dark:bg-green-900/30" : "bg-red-100 dark:bg-red-900/30"}`}>
                        {isCredit ? (
                          <ArrowDownLeft className={`h-4 w-4 ${isCredit ? "text-green-600" : "text-red-600"}`} />
                        ) : (
                          <ArrowUpRight className="h-4 w-4 text-red-600" />
                        )}
                      </div>
                      <div>
                        <p className="text-sm font-medium">
                          {tx.description || (isCredit ? "Credit" : "Debit")}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {tx.createdAt
                            ? new Date(tx.createdAt).toLocaleDateString("en-IN", {
                                day: "numeric",
                                month: "short",
                                year: "numeric",
                              })
                            : "N/A"}
                        </p>
                      </div>
                    </div>
                    <span className={`text-sm font-semibold ${isCredit ? "text-green-600" : "text-red-600"}`}>
                      {isCredit ? "+" : "-"}₹{Math.abs(Number(tx.amountRupees ?? tx.coins)).toLocaleString("en-IN")}
                    </span>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="flex flex-col items-center py-12 text-center">
              <Wallet className="mb-3 h-10 w-10 text-muted-foreground/50" />
              <p className="text-sm font-medium text-muted-foreground">No transactions yet</p>
              <p className="mt-1 text-xs text-muted-foreground/70">
                Your wallet transactions will appear here.
              </p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
