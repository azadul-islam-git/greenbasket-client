"use client";

import { useEffect, useState } from "react";
import {
  AlertCircle,
  Banknote,
  CheckCircle2,
  Clock,
  Package,
  RefreshCw,
  ShoppingBag,
  Store,
  UserRound,
  Users,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  ChartPanel,
  DonutChart,
  HorizontalBarChart,
  TrendChart,
} from "@/features/dashboard/components/analytics-charts";
import {
  getAdminDashboardStats,
  type AdminDashboardStats,
} from "@/features/dashboard/services/admin-api";
import {
  buildStatusSegmentsFromCounts,
  formatCurrency,
  formatTrendDate,
  type DonutSegment,
} from "@/features/dashboard/utils/analytics";

export default function AdminOverviewPageContent() {
  const [statistics, setStatistics] = useState<AdminDashboardStats | null>(
    null,
  );
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let isMounted = true;

    async function loadStatistics() {
      try {
        const data = await getAdminDashboardStats();

        if (!isMounted) return;

        setStatistics(data);
        setError("");
      } catch (error) {
        if (!isMounted) return;

        setError(
          error instanceof Error
            ? error.message
            : "Failed to load admin statistics.",
        );
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    loadStatistics();

    return () => {
      isMounted = false;
    };
  }, [reloadKey]);

  const handleRetry = () => {
    setIsLoading(true);
    setError("");
    setReloadKey((current) => current + 1);
  };

  if (isLoading) {
    return (
      <main className="space-y-8">
        <div className="space-y-3">
          <Skeleton className="h-4 w-32" />
          <Skeleton className="h-9 w-48" />
          <Skeleton className="h-4 w-72 max-w-full" />
        </div>

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 8 }).map((_, index) => (
            <div key={index} className="rounded-xl border bg-background p-5">
              <Skeleton className="h-4 w-28" />
              <Skeleton className="mt-3 h-8 w-20" />
            </div>
          ))}
        </div>

        <div className="grid gap-5 lg:grid-cols-3">
          <div className="rounded-2xl border bg-background p-5 lg:col-span-2">
            <Skeleton className="h-5 w-36" />
            <Skeleton className="mt-5 h-56 w-full rounded-xl" />
          </div>
          <div className="rounded-2xl border bg-background p-5">
            <Skeleton className="h-5 w-32" />
            <Skeleton className="mt-5 h-56 w-full rounded-xl" />
          </div>
        </div>
      </main>
    );
  }

  if (error || !statistics) {
    return (
      <main className="flex min-h-100 items-center justify-center">
        <div className="flex max-w-md flex-col items-center rounded-3xl border border-destructive/30 bg-destructive/5 px-6 py-12 text-center">
          <AlertCircle className="size-10 text-destructive" />

          <h2 className="mt-4 text-lg font-semibold text-foreground">
            Unable to load dashboard statistics
          </h2>

          <p className="mt-2 text-sm text-muted-foreground">
            {error || "Please try again in a moment."}
          </p>

          <Button
            type="button"
            onClick={handleRetry}
            className="mt-6 rounded-full"
          >
            <RefreshCw className="mr-2 size-4" />
            Try Again
          </Button>
        </div>
      </main>
    );
  }

  const statsCards = [
    {
      title: "Total Customers",
      value: statistics.totalCustomers.toLocaleString("en-BD"),
      description: "Registered customer accounts",
      icon: Users,
      iconStyle: "bg-blue-100 text-blue-700",
    },
    {
      title: "Store Managers",
      value: statistics.totalStoreManagers.toLocaleString("en-BD"),
      description: "Manager accounts",
      icon: UserRound,
      iconStyle: "bg-indigo-100 text-indigo-700",
    },
    {
      title: "Total Stores",
      value: statistics.totalStores.toLocaleString("en-BD"),
      description: "Stores on the platform",
      icon: Store,
      iconStyle: "bg-emerald-100 text-emerald-700",
    },
    {
      title: "Total Products",
      value: statistics.totalProducts.toLocaleString("en-BD"),
      description: "Products listed by stores",
      icon: Package,
      iconStyle: "bg-teal-100 text-teal-700",
    },
    {
      title: "Total Orders",
      value: statistics.totalOrders.toLocaleString("en-BD"),
      description: "All customer orders",
      icon: ShoppingBag,
      iconStyle: "bg-primary/10 text-primary",
    },
    {
      title: "Pending Orders",
      value: statistics.pendingOrders.toLocaleString("en-BD"),
      description: "Awaiting confirmation",
      icon: Clock,
      iconStyle: "bg-amber-100 text-amber-700",
    },
    {
      title: "Delivered Orders",
      value: statistics.deliveredOrders.toLocaleString("en-BD"),
      description: "Completed deliveries",
      icon: CheckCircle2,
      iconStyle: "bg-green-100 text-green-700",
    },
    {
      title: "Total Revenue",
      value: formatCurrency(statistics.totalRevenue),
      description: "From paid orders",
      icon: Banknote,
      iconStyle: "bg-primary/10 text-primary",
    },
  ];

  const revenueTrendData = statistics.revenueTrend.map((point) => ({
    date: point.date,
    label: formatTrendDate(point.date),
    value: point.revenue,
  }));

  const orderStatusSegments: DonutSegment[] =
    buildStatusSegmentsFromCounts(statistics.ordersByStatus);

  const topProductData = statistics.topSellingProducts.map((product) => ({
    label: product.name,
    value: product.quantity,
    secondary: formatCurrency(product.revenue),
  }));

  const topStoreData = statistics.topStores.map((store) => ({
    label: store.storeName,
    value: store.orders,
    secondary: formatCurrency(store.revenue),
  }));

  const paymentSegments: DonutSegment[] = statistics.paymentBreakdown
    .map((item) => ({
      label: item.method === "stripe" ? "Stripe" : "Cash on Delivery",
      value: item.orders,
      color: item.method === "stripe" ? "#6366F1" : "#12935C",
    }))
    .filter((segment) => segment.value > 0);

  return (
    <main className="space-y-8">
      <div>
        <p className="text-sm font-medium text-primary">Admin Dashboard</p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight">Overview</h1>
        <p className="mt-2 text-muted-foreground">
          Monitor your grocery marketplace at a glance.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {statsCards.map((card) => {
          const Icon = card.icon;

          return (
            <div
              key={card.title}
              className="rounded-xl border bg-background p-5 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md"
            >
              <div className="flex items-center justify-between gap-3">
                <p className="text-sm text-muted-foreground">{card.title}</p>

                <span
                  className={`flex size-10 shrink-0 items-center justify-center rounded-xl ${card.iconStyle}`}
                >
                  <Icon className="size-5" />
                </span>
              </div>

              <p className="mt-3 text-3xl font-bold">{card.value}</p>

              <p className="mt-1 text-xs text-muted-foreground">
                {card.description}
              </p>
            </div>
          );
        })}
      </div>

      <div className="grid gap-5 lg:grid-cols-3">
        <ChartPanel
          title="Revenue Trend"
          description="Paid revenue and paid order totals over the last 7 days"
          className="lg:col-span-2"
        >
          <TrendChart
            data={revenueTrendData}
            emptyMessage="No paid revenue recorded in the last 7 days."
          />
        </ChartPanel>

        <ChartPanel
          title="Orders by Status"
          description="Current distribution of all orders"
        >
          <DonutChart
            segments={orderStatusSegments}
            centerLabel="Orders"
            formatValue={(value) =>
              `${value} ${value === 1 ? "order" : "orders"}`
            }
            emptyMessage="No orders yet."
          />
        </ChartPanel>
      </div>

      <div className="grid gap-5 lg:grid-cols-3">
        <ChartPanel
          title="Top Selling Products"
          description="By units sold across non-cancelled orders"
        >
          <HorizontalBarChart
            data={topProductData}
            formatValue={(value) =>
              `${value} ${value === 1 ? "unit" : "units"}`
            }
            emptyMessage="No product sales yet."
          />
        </ChartPanel>

        <ChartPanel
          title="Top Stores"
          description="By order volume, with paid revenue"
        >
          <HorizontalBarChart
            data={topStoreData}
            formatValue={(value) =>
              `${value} ${value === 1 ? "order" : "orders"}`
            }
            color="#6366F1"
            emptyMessage="No store orders yet."
          />
        </ChartPanel>

        <ChartPanel
          title="Payment Methods"
          description="Order count split by payment method"
        >
          <DonutChart
            segments={paymentSegments}
            centerLabel="Orders"
            formatValue={(value) =>
              `${value} ${value === 1 ? "order" : "orders"}`
            }
            emptyMessage="No payment data yet."
          />
        </ChartPanel>
      </div>
    </main>
  );
}
