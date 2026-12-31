"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Package,
  PackageCheck,
  AlertTriangle,
  PackageX,
  ArrowRight,
  ShoppingBag,
  Clock,
  CheckCircle2,
  Banknote,
  AlertCircle,
  RefreshCw,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  ChartPanel,
  DonutChart,
  HorizontalBarChart,
  TrendChart,
} from "@/features/dashboard/components/analytics-charts";
import {
  buildLastSevenDaysSeries,
  buildStatusSegmentsFromCounts,
  formatCurrency,
  type DonutSegment,
} from "@/features/dashboard/utils/analytics";
import {
  getManagerDashboardStats,
  type ManagerDashboardStats,
} from "@/features/dashboard/services/manager-api";
import { getMyProducts } from "@/features/products/services/product-api";
import type { ManagerProduct } from "@/features/products/types/product";

const LOW_STOCK_THRESHOLD = 5;

export default function ManagerOverviewPage() {
  const [productData, setProductData] = useState<ManagerProduct[]>([]);
  const [stats, setStats] = useState<ManagerDashboardStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let isMounted = true;

    async function loadDashboardData() {
      try {
        const [productList, statistics] = await Promise.all([
          getMyProducts(),
          getManagerDashboardStats(),
        ]);

        if (!isMounted) return;

        setProductData(productList);
        setStats(statistics);
        setError("");
      } catch (error) {
        if (!isMounted) return;

        setError(
          error instanceof Error
            ? error.message
            : "Failed to load dashboard information.",
        );
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    loadDashboardData();

    return () => {
      isMounted = false;
    };
  }, [reloadKey]);

  const handleRetry = () => {
    setIsLoading(true);
    setError("");
    setReloadKey((current) => current + 1);
  };

  const recentProducts = [...productData]
    .sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
    )
    .slice(0, 5);

  const totalProducts = stats?.totalProducts ?? 0;
  const availableProducts = stats?.availableProducts ?? 0;
  const lowStockProducts = stats?.lowStockProducts ?? 0;
  const outOfStockProducts = stats?.outOfStockProducts ?? 0;
  const totalOrders = stats?.totalOrders ?? 0;
  const pendingOrders = stats?.pendingOrders ?? 0;
  const completedOrders = stats?.completedOrders ?? 0;
  const totalSales = stats?.totalSales ?? 0;

  const salesTrend = buildLastSevenDaysSeries(
    (stats?.salesTrend ?? []).map((item) => ({
      date: item.date,
      value: item.revenue,
    })),
  );

  const orderStatusSegments: DonutSegment[] = buildStatusSegmentsFromCounts(
    stats?.ordersByStatus ?? [],
  );

  const inventorySegments: DonutSegment[] = [
    {
      label: "In Stock",
      value: Math.max(
        totalProducts - lowStockProducts - outOfStockProducts,
        0,
      ),
      color: "#10B981",
    },
    {
      label: "Low Stock",
      value: lowStockProducts,
      color: "#F59E0B",
    },
    {
      label: "Out of Stock",
      value: outOfStockProducts,
      color: "#EF4444",
    },
  ].filter((segment) => segment.value > 0);

  const topSellingProducts = (stats?.topSellingProducts ?? []).map(
    (product) => ({
      label: product.name,
      value: product.quantity,
      secondary: formatCurrency(product.revenue),
    }),
  );

  const statistics = [
    {
      title: "Total Products",
      value: totalProducts,
      description: "Products in your store",
      icon: Package,
      iconStyle: "bg-primary/10 text-primary",
    },
    {
      title: "Available Products",
      value: availableProducts,
      description: "Products currently in stock",
      icon: PackageCheck,
      iconStyle: "bg-green-100 text-green-700",
    },
    {
      title: "Low Stock Products",
      value: lowStockProducts,
      description: "Products with 5 or fewer units",
      icon: AlertTriangle,
      iconStyle: "bg-amber-100 text-amber-700",
    },
    {
      title: "Out of Stock",
      value: outOfStockProducts,
      description: "Products that need restocking",
      icon: PackageX,
      iconStyle: "bg-red-100 text-red-700",
    },
    {
      title: "Total Orders",
      value: totalOrders,
      description: "Orders received by your store",
      icon: ShoppingBag,
      iconStyle: "bg-blue-100 text-blue-700",
    },
    {
      title: "Pending Orders",
      value: pendingOrders,
      description: "Orders awaiting processing",
      icon: Clock,
      iconStyle: "bg-amber-100 text-amber-700",
    },
    {
      title: "Completed Orders",
      value: completedOrders,
      description: "Successfully delivered orders",
      icon: CheckCircle2,
      iconStyle: "bg-green-100 text-green-700",
    },
    {
      title: "Total Sales",
      value: formatCurrency(totalSales),
      description: "Sales from delivered orders",
      icon: Banknote,
      iconStyle: "bg-primary/10 text-primary",
    },
  ];

  const getStockStatus = (stock: number) => {
    if (stock === 0) {
      return {
        label: "Out of Stock",
        style: "bg-red-100 text-red-700",
      };
    }

    if (stock <= LOW_STOCK_THRESHOLD) {
      return {
        label: "Low Stock",
        style: "bg-amber-100 text-amber-700",
      };
    }

    return {
      label: "In Stock",
      style: "bg-green-100 text-green-700",
    };
  };

  if (error) {
    return (
      <div className="flex min-h-100 items-center justify-center">
        <div className="flex max-w-md flex-col items-center rounded-3xl border border-destructive/30 bg-destructive/5 px-6 py-12 text-center">
          <AlertCircle className="size-10 text-destructive" />

          <h2 className="mt-4 text-lg font-semibold text-foreground">
            Unable to load dashboard information
          </h2>

          <p className="mt-2 text-sm text-muted-foreground">{error}</p>

          <Button
            type="button"
            onClick={handleRetry}
            className="mt-6 rounded-full"
          >
            <RefreshCw className="mr-2 size-4" />
            Try Again
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Page heading */}
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          Store Manager Overview
        </h2>

        <p className="mt-2 text-sm text-muted-foreground">
          Monitor {stats?.storeName ? `${stats.storeName}'s` : "your store's"}{" "}
          performance, products, and inventory.
        </p>
      </div>

      {/* Product statistics */}
      <section className="space-y-4">
        <div>
          <h3 className="text-lg font-semibold text-foreground">
            Product Overview
          </h3>

          <p className="text-sm text-muted-foreground">
            A summary of your store&apos;s product inventory.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {isLoading
            ? Array.from({ length: 8 }).map((_, index) => (
                <div
                  key={index}
                  className="h-36 animate-pulse rounded-2xl border border-border bg-background"
                />
              ))
            : statistics.map((statistic) => {
                const Icon = statistic.icon;

                return (
                  <div
                    key={statistic.title}
                    className="rounded-2xl border border-border bg-background p-5 transition-all duration-200 hover:-translate-y-1 hover:shadow-md"
                  >
                    <div className="flex items-center justify-between">
                      <p className="text-sm font-medium text-muted-foreground">
                        {statistic.title}
                      </p>

                      <div
                        className={`flex h-10 w-10 items-center justify-center rounded-xl ${statistic.iconStyle}`}
                      >
                        <Icon className="h-5 w-5" />
                      </div>
                    </div>

                    <p className="mt-5 text-3xl font-bold tracking-tight text-foreground">
                      {statistic.value}
                    </p>

                    <p className="mt-1 text-xs text-muted-foreground">
                      {statistic.description}
                    </p>
                  </div>
                );
              })}
        </div>
      </section>

      {/* Store analytics */}
      <section className="space-y-4">
        <div>
          <h3 className="text-lg font-semibold text-foreground">
            Store Analytics
          </h3>

          <p className="text-sm text-muted-foreground">
            Sales, orders, and inventory trends for your store.
          </p>
        </div>

        {isLoading ? (
          <div className="grid gap-5 lg:grid-cols-3">
            <div className="h-72 animate-pulse rounded-2xl border border-border bg-background lg:col-span-2" />
            <div className="h-72 animate-pulse rounded-2xl border border-border bg-background" />
          </div>
        ) : (
          <>
            <div className="grid gap-5 lg:grid-cols-3">
              <ChartPanel
                title="Paid Revenue Trend"
                description="Paid sales over the last 7 days"
                className="lg:col-span-2"
              >
                <TrendChart
                  data={salesTrend}
                  emptyMessage="No paid sales recorded in the last 7 days."
                />
              </ChartPanel>

              <ChartPanel
                title="Order Status"
                description="Orders by current status"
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

            <div className="grid gap-5 lg:grid-cols-2">
              <ChartPanel
                title="Inventory Status"
                description="Current stock health for your products"
              >
                <DonutChart
                  segments={inventorySegments}
                  centerLabel="Products"
                  formatValue={(value) =>
                    `${value} ${value === 1 ? "product" : "products"}`
                  }
                  emptyMessage="No products yet."
                />
              </ChartPanel>

              <ChartPanel
                title="Top Selling Products"
                description="By units sold across non-cancelled orders"
              >
                <HorizontalBarChart
                  data={topSellingProducts}
                  formatValue={(value) =>
                    `${value} ${value === 1 ? "unit" : "units"}`
                  }
                  emptyMessage="No product sales yet."
                />
              </ChartPanel>
            </div>
          </>
        )}
      </section>

      {/* Recent products */}
      <section className="space-y-4">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h3 className="text-lg font-semibold text-foreground">
              Recent Products
            </h3>

            <p className="text-sm text-muted-foreground">
              Your latest added products.
            </p>
          </div>

          <Link
            href="/dashboard/manager/products"
            className="inline-flex shrink-0 items-center gap-2 text-sm font-medium text-primary transition-colors hover:text-primary/80"
          >
            View All
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="overflow-hidden rounded-2xl border border-border bg-background">
          {isLoading ? (
            <div className="space-y-4 p-5">
              {Array.from({ length: 3 }).map((_, index) => (
                <div
                  key={index}
                  className="h-16 animate-pulse rounded-lg bg-muted"
                />
              ))}
            </div>
          ) : recentProducts.length === 0 ? (
            <div className="flex flex-col items-center justify-center px-5 py-12 text-center">
              <Package className="mb-3 h-10 w-10 text-muted-foreground" />

              <h4 className="font-semibold text-foreground">No products yet</h4>

              <p className="mt-1 text-sm text-muted-foreground">
                Add your first product to see it here.
              </p>

              <Link
                href="/dashboard/manager/add-product"
                className="mt-4 text-sm font-medium text-primary hover:underline"
              >
                Add Product
              </Link>
            </div>
          ) : (
            <div className="divide-y divide-border">
              {recentProducts.map((product) => {
                const stockStatus = getStockStatus(product.stock);

                return (
                  <div
                    key={product._id}
                    className="flex flex-col gap-4 p-4 transition-colors hover:bg-secondary/30 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="flex min-w-0 items-center gap-4">
                      <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-xl bg-secondary">
                        <Image
                          src={product.image}
                          alt={product.name}
                          fill
                          sizes="56px"
                          className="object-cover"
                        />
                      </div>

                      <div className="min-w-0">
                        <h4 className="truncate text-sm font-semibold text-foreground">
                          {product.name}
                        </h4>

                        <p className="mt-1 text-xs text-muted-foreground">
                          {product.category}
                        </p>

                        <p className="mt-1 text-sm font-medium text-foreground">
                          {formatCurrency(product.discountedPrice ?? product.price)}{" "}
                          <span className="font-normal text-muted-foreground">
                            / {product.unit}
                          </span>
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-4 sm:justify-end">
                      <div className="text-left sm:text-right">
                        <p className="text-sm font-medium text-foreground">
                          {product.stock} units
                        </p>

                        <span
                          className={`mt-1 inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${stockStatus.style}`}
                        >
                          {stockStatus.label}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
