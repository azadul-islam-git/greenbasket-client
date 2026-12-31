import type { Order, OrderStatus } from "@/features/orders/types/order";

export interface TrendPoint {
  label: string;
  value: number;
  date?: string;
}

export interface DonutSegment {
  label: string;
  value: number;
  color: string;
}

export interface BarDatum {
  label: string;
  value: number;
  secondary?: string;
}

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  pending: "Pending",
  confirmed: "Confirmed",
  processing: "Processing",
  ready_for_delivery: "Ready for Delivery",
  out_for_delivery: "Out for Delivery",
  delivered: "Delivered",
  cancelled: "Cancelled",
};

export const ORDER_STATUS_COLORS: Record<OrderStatus, string> = {
  pending: "#F59E0B",
  confirmed: "#3B82F6",
  processing: "#0EA5E9",
  ready_for_delivery: "#6366F1",
  out_for_delivery: "#8B5CF6",
  delivered: "#10B981",
  cancelled: "#EF4444",
};

export const ALL_ORDER_STATUSES: OrderStatus[] = [
  "pending",
  "confirmed",
  "processing",
  "ready_for_delivery",
  "out_for_delivery",
  "delivered",
  "cancelled",
];

export const PAYMENT_METHOD_LABELS: Record<string, string> = {
  cod: "Cash on Delivery",
  stripe: "Stripe",
};

export function formatCurrency(amount: number) {
  return `৳${Number(amount || 0).toLocaleString("en-BD")}`;
}

export function formatTrendDate(date: string) {
  const parsed = new Date(`${date}T00:00:00Z`);

  if (Number.isNaN(parsed.getTime())) return date;

  return parsed.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  });
}

export function buildStatusSegmentsFromCounts(
  statusCounts: Array<{ status: string; count: number }>,
): DonutSegment[] {
  return statusCounts
    .map((item) => {
      const status = item.status as OrderStatus;

      return {
        label: ORDER_STATUS_LABELS[status] || item.status,
        value: item.count,
        color: ORDER_STATUS_COLORS[status] || "#94A3B8",
      };
    })
    .filter((segment) => segment.value > 0);
}

export function formatCompactNumber(value: number) {
  const absoluteValue = Math.abs(value);

  if (absoluteValue >= 1_000_000) {
    return `${(value / 1_000_000).toFixed(1)}M`;
  }

  if (absoluteValue >= 1_000) {
    return `${(value / 1_000).toFixed(absoluteValue % 1_000 === 0 ? 0 : 1)}k`;
  }

  return String(Math.round(value));
}

export function getUtcDateKey(value: string | Date) {
  const date = value instanceof Date ? value : new Date(value);

  if (Number.isNaN(date.getTime())) return "";

  return date.toISOString().slice(0, 10);
}

export function buildLastSevenDaysSeries(
  entries: Array<{ date: string; value: number }>,
): TrendPoint[] {
  const now = new Date();
  const todayUtc = Date.UTC(
    now.getUTCFullYear(),
    now.getUTCMonth(),
    now.getUTCDate(),
  );

  const valueByDate = new Map<string, number>();

  for (const entry of entries) {
    valueByDate.set(entry.date, (valueByDate.get(entry.date) || 0) + entry.value);
  }

  return Array.from({ length: 7 }).map((_, index) => {
    const date = new Date(todayUtc - (6 - index) * 86_400_000);
    const key = date.toISOString().slice(0, 10);

    return {
      date: key,
      label: date.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        timeZone: "UTC",
      }),
      value: valueByDate.get(key) || 0,
    };
  });
}

export function buildStatusSegmentsFromOrders(orders: Order[]): DonutSegment[] {
  const counts = new Map<OrderStatus, number>();

  for (const order of orders) {
    counts.set(order.orderStatus, (counts.get(order.orderStatus) || 0) + 1);
  }

  return ALL_ORDER_STATUSES.map((status) => ({
    label: ORDER_STATUS_LABELS[status],
    value: counts.get(status) || 0,
    color: ORDER_STATUS_COLORS[status],
  })).filter((segment) => segment.value > 0);
}

export function buildOrderSpendTrend(
  orders: Order[],
  mode: "paid" | "all" = "all",
): TrendPoint[] {
  const entries = orders
    .filter((order) => order.orderStatus !== "cancelled")
    .filter((order) => (mode === "paid" ? order.paymentStatus === "paid" : true))
    .map((order) => ({
      date: getUtcDateKey(order.createdAt),
      value: order.total,
    }))
    .filter((entry) => entry.date);

  return buildLastSevenDaysSeries(entries);
}

export function buildOrderCountTrend(orders: Order[]): TrendPoint[] {
  const entries = orders
    .filter((order) => order.orderStatus !== "cancelled")
    .map((order) => ({
      date: getUtcDateKey(order.createdAt),
      value: 1,
    }))
    .filter((entry) => entry.date);

  return buildLastSevenDaysSeries(entries);
}
