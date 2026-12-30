"use client";
import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";

import {
  getManagerOrders,
  updateOrderStatus,
} from "@/features/orders/services/order-api";

import type { Order, OrderStatus } from "@/features/orders/types/order";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";

const nextStatusOptions: Record<OrderStatus, OrderStatus[]> = {
  pending: ["confirmed", "cancelled"],
  confirmed: ["processing", "cancelled"],
  processing: ["ready_for_delivery", "cancelled"],
  ready_for_delivery: ["out_for_delivery"],
  out_for_delivery: ["delivered"],
  delivered: [],
  cancelled: [],
};

export default function ManagerOrders() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedStatuses, setSelectedStatuses] = useState<
    Record<string, OrderStatus>
  >({});
  const [updatingOrderId, setUpdatingOrderId] = useState<string | null>(null);

  const fetchOrders = useCallback(async () => {
    try {
      setIsLoading(true);
      setError("");

      const data = await getManagerOrders();
      setOrders(data);
    } catch (error) {
      setError(
        error instanceof Error ? error.message : "Failed to retrieve orders.",
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    let isMounted = true;

    async function loadOrders() {
      try {
        const data = await getManagerOrders();

        if (isMounted) {
          setOrders(data);
        }
      } catch (error) {
        if (isMounted) {
          setError(
            error instanceof Error
              ? error.message
              : "Failed to retrieve orders.",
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

  function handleStatusChange(orderId: string, status: OrderStatus) {
    setSelectedStatuses((previous) => ({
      ...previous,
      [orderId]: status,
    }));
  }

  async function handleUpdateStatus(order: Order) {
    const newStatus = selectedStatuses[order._id];

    if (!newStatus || newStatus === order.orderStatus) return;

    try {
      setUpdatingOrderId(order._id);

      const result = await updateOrderStatus(order._id, newStatus);

      setOrders((previous) =>
        previous.map((item) =>
          item._id === order._id
            ? {
                ...item,
                orderStatus: newStatus,
                paymentStatus: result.data?.paymentStatus ?? item.paymentStatus,
              }
            : item,
        ),
      );

      setSelectedStatuses((previous) => {
        const updated = { ...previous };
        delete updated[order._id];
        return updated;
      });

      toast.success("Order status updated successfully.");
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Failed to update order status.",
      );
    } finally {
      setUpdatingOrderId(null);
    }
  }

  if (isLoading) {
    return (
      <div className="space-y-4">
        {Array.from({ length: 3 }).map((_, index) => (
          <Skeleton key={index} className="h-40 w-full rounded-xl" />
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-xl border border-destructive/30 bg-background p-8 text-center">
        <p className="text-sm text-destructive">{error}</p>
        <Button onClick={fetchOrders} className="mt-4">
          Try Again
        </Button>
      </div>
    );
  }

  if (orders.length === 0) {
    return (
      <div className="rounded-xl border border-border bg-background px-6 py-16 text-center">
        <h3 className="text-lg font-semibold">No orders yet</h3>
        <p className="mt-2 text-sm text-muted-foreground">
          Orders from your store will appear here.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {orders.map((order) => {
        const selectedStatus = selectedStatuses[order._id] ?? order.orderStatus;
        const availableStatuses = nextStatusOptions[order.orderStatus] ?? [];

        return (
          <div
            key={order._id}
            className="rounded-xl border border-border bg-background p-5 shadow-sm"
          >
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <h3 className="font-semibold">
                  Order #{order._id.slice(-8).toUpperCase()}
                </h3>

                <p className="mt-1 text-sm text-muted-foreground">
                  {new Date(order.createdAt).toLocaleDateString()}
                </p>
              </div>

              <Badge variant="secondary">{order.orderStatus}</Badge>
            </div>

            <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div>
                <p className="text-xs text-muted-foreground">Customer</p>
                <p className="mt-1 text-sm font-medium">{order.customerName}</p>
                <p className="mt-1 text-xs text-muted-foreground">
                  {order.customerEmail}
                </p>
              </div>

              <div>
                <p className="text-xs text-muted-foreground">Total Amount</p>
                <p className="mt-1 text-sm font-semibold">
                  ৳{order.total.toLocaleString()}
                </p>
              </div>

              <div>
                <p className="text-xs text-muted-foreground">Payment Method</p>
                <p className="mt-1 text-sm font-medium">
                  {order.paymentMethod === "cod"
                    ? "Cash on Delivery"
                    : "Stripe"}
                </p>
              </div>

              <div>
                <p className="text-xs text-muted-foreground">Payment Status</p>
                <p className="mt-1 text-sm font-medium capitalize">
                  {order.paymentStatus}
                </p>
              </div>
            </div>

            <div className="mt-5 border-t border-border pt-5">
              <p className="mb-3 text-sm font-semibold">Update Order Status</p>

              <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                <select
                  value={selectedStatus}
                  onChange={(event) =>
                    handleStatusChange(
                      order._id,
                      event.target.value as OrderStatus,
                    )
                  }
                  disabled={
                    availableStatuses.length === 0 ||
                    updatingOrderId === order._id
                  }
                  className="h-10 rounded-md border border-input bg-background px-3 text-sm"
                >
                  <option value={order.orderStatus}>
                    {order.orderStatus.replaceAll("_", " ")}
                  </option>

                  {availableStatuses.map((status) => (
                    <option key={status} value={status}>
                      {status.replaceAll("_", " ")}
                    </option>
                  ))}
                </select>

                <Button
                  onClick={() => handleUpdateStatus(order)}
                  disabled={
                    !selectedStatuses[order._id] ||
                    selectedStatuses[order._id] === order.orderStatus ||
                    updatingOrderId === order._id ||
                    availableStatuses.length === 0
                  }
                >
                  {updatingOrderId === order._id
                    ? "Updating..."
                    : "Update Status"}
                </Button>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
