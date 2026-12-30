"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";

import { Filter } from "lucide-react";

import { Loader2, ReceiptText } from "lucide-react";
import { Badge } from "@/components/ui/badge";

import type { Transaction } from "@/features/dashboard/types/transaction";
import { getAllTransactions } from "@/features/dashboard/services/admin-api";

export default function ManageTransactions() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [paymentStatus, setPaymentStatus] = useState("");

  useEffect(() => {
    async function fetchTransactions() {
      try {
        setIsLoading(true);

        const data = await getAllTransactions(paymentStatus);
        setTransactions(data);
      } catch (error) {
        toast.error(
          error instanceof Error
            ? error.message
            : "Failed to load transactions.",
        );
      } finally {
        setIsLoading(false);
      }
    }

    fetchTransactions();
  }, [paymentStatus]);

  return (
    <section className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">
          Manage Transactions
        </h1>
        <p className="text-sm text-muted-foreground">
          View and monitor customer payment transactions.
        </p>
      </div>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2">
          <Filter className="size-4 text-muted-foreground" />

          <span className="text-sm font-medium">Payment Status:</span>

          <select
            value={paymentStatus}
            onChange={(event) => setPaymentStatus(event.target.value)}
            className="h-9 rounded-md border border-input bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-ring"
          >
            <option value="">All Transactions</option>
            <option value="unpaid">Unpaid</option>
            <option value="pending">Pending</option>
            <option value="paid">Paid</option>
            <option value="failed">Failed</option>
          </select>
        </div>
      </div>
      {isLoading ? (
        <div className="flex min-h-48 items-center justify-center">
          <Loader2 className="size-6 animate-spin text-primary" />
        </div>
      ) : transactions.length === 0 ? (
        <div className="flex min-h-48 flex-col items-center justify-center gap-3 rounded-xl border border-dashed bg-background text-center">
          <ReceiptText className="size-10 text-muted-foreground" />
          <div>
            <h3 className="font-semibold">No transactions found</h3>
            <p className="text-sm text-muted-foreground">
              There are no transactions matching this payment status.
            </p>
          </div>
        </div>
      ) : (
        <div className="overflow-hidden rounded-xl border bg-background">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="border-b bg-muted/50">
                <tr>
                  <th className="px-4 py-3 text-left font-semibold">
                    Order Number
                  </th>
                  <th className="px-4 py-3 text-left font-semibold">
                    Transaction ID
                  </th>
                  <th className="px-4 py-3 text-left font-semibold">
                    Customer
                  </th>
                  <th className="px-4 py-3 text-left font-semibold">Amount</th>
                  <th className="px-4 py-3 text-left font-semibold">
                    Payment Method
                  </th>
                  <th className="px-4 py-3 text-left font-semibold">
                    Payment Status
                  </th>
                  <th className="px-4 py-3 text-left font-semibold">Date</th>
                </tr>
              </thead>

              <tbody className="divide-y">
                {transactions.map((transaction) => (
                  <tr
                    key={transaction.orderNumber}
                    className="hover:bg-muted/30"
                  >
                    <td className="whitespace-nowrap px-4 py-4 font-medium">
                      #{transaction.orderNumber.slice(-8).toUpperCase()}
                    </td>
                    <td className="whitespace-nowrap px-4 py-4 font-mono text-xs">
                      {transaction.transactionId}
                    </td>

                    <td className="px-4 py-4">
                      <p className="font-medium">{transaction.customerName}</p>
                      <p className="text-xs text-muted-foreground">
                        {transaction.customerEmail}
                      </p>
                    </td>

                    <td className="whitespace-nowrap px-4 py-4 font-medium">
                      ৳{transaction.amount.toLocaleString("en-BD")}
                    </td>

                    <td className="whitespace-nowrap px-4 py-4 capitalize">
                      {transaction.paymentMethod}
                    </td>

                    <td className="whitespace-nowrap px-4 py-4">
                      <Badge
                        variant={
                          transaction.paymentStatus === "paid"
                            ? "default"
                            : transaction.paymentStatus === "pending"
                              ? "secondary"
                              : "outline"
                        }
                      >
                        {transaction.paymentStatus}
                      </Badge>
                    </td>

                    <td className="whitespace-nowrap px-4 py-4 text-muted-foreground">
                      {new Date(transaction.createdAt).toLocaleDateString(
                        "en-GB",
                        {
                          day: "2-digit",
                          month: "short",
                          year: "numeric",
                        },
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </section>
  );
}
