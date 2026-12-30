"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  Package,
  ShoppingBag,
  XCircle,
} from "lucide-react";

import { getMyOrders } from "@/features/orders/services/order-api";
import type { Order, OrderStatus } from "@/features/orders/types/order";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const statusStyles: Record<OrderStatus, string> = {
  pending: "bg-amber-100 text-amber-800 border-amber-200",
  confirmed: "bg-blue-100 text-blue-800 border-blue-200",
  processing: "bg-sky-100 text-sky-800 border-sky-200",
  cancelled: "bg-red-100 text-red-800 border-red-200",
  ready_for_delivery: "bg-indigo-100 text-indigo-800 border-indigo-200",
  out_for_delivery: "bg-purple-100 text-purple-800 border-purple-200",
  delivered: "bg-emerald-100 text-emerald-800 border-emerald-200",
};

function formatDate(date: string) {
  return new Date(date).toLocaleDateString("en-BD", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function formatCurrency(amount: number) {
  return `৳${amount.toLocaleString("en-BD")}`;
}

export default function CustomerOverviewPageContent() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchOrders = useCallback(async () => {
    try {
      setError("");
      const data = await getMyOrders();
      setOrders(data);
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Failed to retrieve your orders.",
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    let isMounted = true;

    async function loadOrders() {
      try {
        const data = await getMyOrders();

        if (isMounted) {
          setOrders(data);
          setError("");
        }
      } catch (error) {
        if (isMounted) {
          setError(
            error instanceof Error
              ? error.message
              : "Failed to retrieve your orders.",
          );
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    loadOrders();

    return () => {
      isMounted = false;
    };
  }, []);

  const totalOrders = orders.length;
  const pendingOrders = orders.filter(
    (order) => order.orderStatus === "pending",
  ).length;
  const completedOrders = orders.filter(
    (order) => order.orderStatus === "delivered",
  ).length;
  const cancelledOrders = orders.filter(
    (order) => order.orderStatus === "cancelled",
  ).length;

  const statistics = [
    {
      title: "Total Orders",
      value: totalOrders,
      description: "All your orders",
      icon: ShoppingBag,
      iconStyle: "bg-primary/10 text-primary",
    },
    {
      title: "Pending Orders",
      value: pendingOrders,
      description: "Waiting for processing",
      icon: Clock,
      iconStyle: "bg-amber-100 text-amber-700",
    },
    {
      title: "Completed Orders",
      value: completedOrders,
      description: "Successfully delivered",
      icon: CheckCircle2,
      iconStyle: "bg-emerald-100 text-emerald-700",
    },
    {
      title: "Cancelled Orders",
      value: cancelledOrders,
      description: "Orders cancelled",
      icon: XCircle,
      iconStyle: "bg-red-100 text-red-700",
    },
  ];

  const recentOrders = orders.slice(0, 5);

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="space-y-2">
          <div className="h-8 w-56 animate-pulse rounded-md bg-muted" />
          <div className="h-4 w-72 animate-pulse rounded-md bg-muted" />
        </div>

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[1, 2, 3, 4].map((item) => (
            <div
              key={item}
              className="h-32 animate-pulse rounded-xl border bg-muted/40"
            />
          ))}
        </div>

        <div className="h-72 animate-pulse rounded-xl border bg-muted/40" />
      </div>
    );
  }

  if (error) {
    return (
      <Card>
        <CardContent className="flex flex-col items-center gap-4 py-12 text-center">
          <Package className="size-10 text-destructive" />

          <div className="space-y-1">
            <h3 className="font-semibold">Unable to load your overview</h3>
            <p className="text-sm text-muted-foreground">{error}</p>
          </div>

          <Button variant="outline" onClick={fetchOrders}>
            Try Again
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Customer Overview</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Welcome back! Here&apos;s an overview of your grocery orders.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {statistics.map((statistic) => {
          const Icon = statistic.icon;

          return (
            <Card key={statistic.title}>
              <CardContent className="flex items-start justify-between gap-3 p-5">
                <div className="space-y-2">
                  <p className="text-sm font-medium text-muted-foreground">
                    {statistic.title}
                  </p>

                  <p className="text-3xl font-bold tracking-tight">
                    {statistic.value}
                  </p>

                  <p className="text-xs text-muted-foreground">
                    {statistic.description}
                  </p>
                </div>

                <div
                  className={`flex size-11 shrink-0 items-center justify-center rounded-xl ${statistic.iconStyle}`}
                >
                  <Icon className="size-5" />
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between gap-3">
          <div>
            <CardTitle>Recent Orders</CardTitle>
            <p className="mt-1 text-sm text-muted-foreground">
              A summary of your latest grocery orders.
            </p>
          </div>

          <Button variant="outline" size="sm">
            <Link href="/dashboard/customer/orders">
              View All
              <ArrowRight className="ml-2 size-4" />
            </Link>
          </Button>
        </CardHeader>

        <CardContent>
          {recentOrders.length === 0 ? (
            <div className="flex flex-col items-center py-10 text-center">
              <div className="mb-3 flex size-14 items-center justify-center rounded-full bg-muted">
                <ShoppingBag className="size-7 text-muted-foreground" />
              </div>

              <h3 className="font-semibold">No orders yet</h3>

              <p className="mt-1 max-w-sm text-sm text-muted-foreground">
                Your recent orders will appear here after you place an order.
              </p>

              <Button className="mt-4">
                <Link href="/shop">Explore Products</Link>
              </Button>
            </div>
          ) : (
            <div className="divide-y">
              {recentOrders.map((order) => (
                <div
                  key={order._id}
                  className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0 space-y-1">
                    <p className="font-semibold">
                      Order #{order._id.slice(-8).toUpperCase()}
                    </p>

                    <p className="text-sm text-muted-foreground">
                      {order.storeName}
                    </p>

                    <p className="text-xs text-muted-foreground">
                      {formatDate(order.createdAt)}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-3 sm:justify-end">
                    <span className="text-sm font-semibold">
                      {formatCurrency(order.total)}
                    </span>

                    <Badge
                      variant="outline"
                      className={statusStyles[order.orderStatus]}
                    >
                      {order.orderStatus.charAt(0).toUpperCase() +
                        order.orderStatus.slice(1)}
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
