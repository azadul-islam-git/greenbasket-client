"use client";

import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import {
  CalendarDays,
  ChevronDown,
  ChevronUp,
  Clock,
  MapPin,
  Package,
  RefreshCw,
  ShoppingBag,
  XCircle,
} from "lucide-react";

import {
  cancelMyOrder,
  getMyOrders,
} from "@/features/orders/services/order-api";

import type {
  Order,
  OrderStatus,
  PaymentStatus,
} from "@/features/orders/types/order";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import Link from "next/link";

const orderStatusStyles: Record<OrderStatus, string> = {
  pending: "bg-amber-100 text-amber-800 border-amber-200",
  confirmed: "bg-blue-100 text-blue-800 border-blue-200",
  processing: "bg-sky-100 text-sky-800 border-sky-200",
  cancelled: "bg-red-100 text-red-800 border-red-200",
  ready_for_delivery: "bg-indigo-100 text-indigo-800 border-indigo-200",
  out_for_delivery: "bg-purple-100 text-purple-800 border-purple-200",
  delivered: "bg-emerald-100 text-emerald-800 border-emerald-200",
};

const paymentStatusStyles: Record<PaymentStatus, string> = {
  unpaid: "bg-amber-100 text-amber-800 border-amber-200",
  pending: "bg-blue-100 text-blue-800 border-blue-200",
  paid: "bg-emerald-100 text-emerald-800 border-emerald-200",
  failed: "bg-red-100 text-red-800 border-red-200",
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

export default function MyOrdersPageContent() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [cancellingOrderId, setCancellingOrderId] = useState<string | null>(
    null,
  );
  const [expandedOrderId, setExpandedOrderId] = useState<string | null>(null);

  const fetchOrders = useCallback(async () => {
    try {
      setError("");
      const data = await getMyOrders();
      setOrders(data);
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Failed to retrieve your orders.";

      setError(message);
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

  const handleCancelOrder = async (orderId: string) => {
    try {
      setCancellingOrderId(orderId);

      await cancelMyOrder(orderId);

      setOrders((currentOrders) =>
        currentOrders.map((order) =>
          order._id === orderId
            ? { ...order, orderStatus: "cancelled" }
            : order,
        ),
      );

      toast.success("Your order has been cancelled.");
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Failed to cancel your order.",
      );
    } finally {
      setCancellingOrderId(null);
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="space-y-2">
          <div className="h-8 w-48 animate-pulse rounded-md bg-muted" />
          <div className="h-4 w-72 animate-pulse rounded-md bg-muted" />
        </div>

        {[1, 2, 3].map((item) => (
          <div
            key={item}
            className="h-48 animate-pulse rounded-xl border bg-muted/40"
          />
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <Card>
        <CardContent className="flex flex-col items-center gap-4 py-12 text-center">
          <XCircle className="size-10 text-destructive" />

          <div className="space-y-1">
            <h3 className="font-semibold">Unable to load your orders</h3>
            <p className="text-sm text-muted-foreground">{error}</p>
          </div>

          <Button onClick={fetchOrders} variant="outline">
            <RefreshCw className="mr-2 size-4" />
            Try Again
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">My Orders</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            View and manage your grocery orders.
          </p>
        </div>

        <Badge variant="secondary" className="w-fit px-3 py-1">
          {orders.length} {orders.length === 1 ? "Order" : "Orders"}
        </Badge>
      </div>

      {orders.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center gap-4 py-14 text-center">
            <div className="flex size-16 items-center justify-center rounded-full bg-muted">
              <ShoppingBag className="size-8 text-muted-foreground" />
            </div>

            <div className="space-y-1">
              <h3 className="text-lg font-semibold">No orders yet</h3>
              <p className="max-w-sm text-sm text-muted-foreground">
                You haven&apos;t placed any orders. Browse our grocery products
                and place your first order.
              </p>
            </div>

            <Button nativeButton={false} render={<Link href="/shop" />}>
              Explore Products
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-5">
          {orders.map((order) => {
            const isExpanded = expandedOrderId === order._id;
            const isCancelling = cancellingOrderId === order._id;

            return (
              <Card key={order._id} className="overflow-hidden">
                <CardHeader className="gap-4 border-b bg-muted/20">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                    <div className="space-y-1">
                      <CardTitle className="flex items-center gap-2 text-base">
                        <Package className="size-5 text-primary" />
                        Order #{order._id.slice(-8).toUpperCase()}
                      </CardTitle>

                      <p className="text-sm text-muted-foreground">
                        {order.storeName}
                      </p>
                    </div>

                    <Badge
                      variant="outline"
                      className={orderStatusStyles[order.orderStatus]}
                    >
                      {order.orderStatus.charAt(0).toUpperCase() +
                        order.orderStatus.slice(1)}
                    </Badge>
                  </div>

                  <div className="grid gap-3 text-sm sm:grid-cols-3">
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <CalendarDays className="size-4 shrink-0" />
                      <span>{formatDate(order.createdAt)}</span>
                    </div>

                    <div className="flex items-center gap-2 text-muted-foreground">
                      <Clock className="size-4 shrink-0" />
                      <span>
                        {order.paymentMethod === "cod"
                          ? "Cash on Delivery"
                          : "Stripe"}
                      </span>
                    </div>

                    <div className="flex items-center gap-2 font-semibold">
                      <span>Total:</span>
                      <span>{formatCurrency(order.total)}</span>
                    </div>
                  </div>
                </CardHeader>

                <CardContent className="space-y-4 pt-5">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm text-muted-foreground">
                        Payment:
                      </span>

                      <Badge
                        variant="outline"
                        className={paymentStatusStyles[order.paymentStatus]}
                      >
                        {order.paymentStatus.charAt(0).toUpperCase() +
                          order.paymentStatus.slice(1)}
                      </Badge>
                    </div>

                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() =>
                        setExpandedOrderId(isExpanded ? null : order._id)
                      }
                    >
                      {isExpanded ? (
                        <>
                          Hide Details
                          <ChevronUp className="ml-2 size-4" />
                        </>
                      ) : (
                        <>
                          View Details
                          <ChevronDown className="ml-2 size-4" />
                        </>
                      )}
                    </Button>
                  </div>

                  {isExpanded && (
                    <div className="space-y-4 rounded-lg border bg-muted/10 p-4">
                      <div className="space-y-3">
                        <h3 className="font-semibold">Ordered Products</h3>

                        {order.items.map((item) => (
                          <div
                            key={item.productId}
                            className="flex items-center justify-between gap-3 text-sm"
                          >
                            <div className="min-w-0">
                              <p className="truncate font-medium">
                                {item.name}
                              </p>
                              <p className="text-muted-foreground">
                                {item.quantity} × {formatCurrency(item.price)}
                              </p>
                            </div>

                            <span className="shrink-0 font-medium">
                              {formatCurrency(item.total)}
                            </span>
                          </div>
                        ))}
                      </div>

                      <div className="border-t pt-3">
                        <div className="flex items-start gap-2 text-sm">
                          <MapPin className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
                          <div>
                            <p className="font-medium">Delivery Address</p>
                            <p className="text-muted-foreground">
                              {order.deliveryAddress}
                            </p>
                            <p className="mt-1 text-muted-foreground">
                              Phone: {order.phone}
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {order.orderStatus === "pending" &&
                    order.paymentMethod === "cod" &&
                    order.paymentStatus === "unpaid" && (
                      <div className="flex justify-end border-t pt-4">
                        <AlertDialog>
                          <AlertDialogTrigger
                            render={
                              <Button
                                variant="destructive"
                                size="sm"
                                disabled={isCancelling}
                              >
                                <XCircle className="mr-2 size-4" />
                                Cancel Order
                              </Button>
                            }
                          />

                          <AlertDialogContent>
                            <AlertDialogHeader>
                              <AlertDialogTitle>
                                Cancel this order?
                              </AlertDialogTitle>

                              <AlertDialogDescription>
                                Are you sure you want to cancel this order? This
                                action cannot be undone.
                              </AlertDialogDescription>
                            </AlertDialogHeader>

                            <AlertDialogFooter>
                              <AlertDialogCancel>Keep Order</AlertDialogCancel>

                              <AlertDialogAction
                                onClick={() => handleCancelOrder(order._id)}
                                className="bg-destructive text-white hover:bg-destructive/90"
                              >
                                Yes, Cancel Order
                              </AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
                      </div>
                    )}
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
