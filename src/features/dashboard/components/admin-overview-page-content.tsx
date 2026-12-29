"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";

import {
  getAdminDashboardStats,
  type AdminDashboardStats,
} from "@/features/dashboard/services/admin-api";

export default function AdminOverviewPageContent() {
  const [statistics, setStatistics] = useState<AdminDashboardStats | null>(
    null,
  );
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function loadStatistics() {
      try {
        const data = await getAdminDashboardStats();
        setStatistics(data);
      } catch (error) {
        toast.error(
          error instanceof Error
            ? error.message
            : "Failed to load admin statistics.",
        );
      } finally {
        setIsLoading(false);
      }
    }

    loadStatistics();
  }, []);

  if (isLoading) {
    return (
      <div className="flex min-h-100 items-center justify-center">
        <p className="text-sm text-muted-foreground">
          Loading admin dashboard...
        </p>
      </div>
    );
  }

  if (!statistics) {
    return (
      <div className="flex min-h-100 items-center justify-center">
        <p className="text-sm text-muted-foreground">
          Unable to load dashboard statistics.
        </p>
      </div>
    );
  }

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
        <div className="rounded-xl border bg-background p-5">
          <p className="text-sm text-muted-foreground">Total Customers</p>
          <p className="mt-2 text-3xl font-bold">{statistics.totalCustomers}</p>
        </div>

        <div className="rounded-xl border bg-background p-5">
          <p className="text-sm text-muted-foreground">Store Managers</p>
          <p className="mt-2 text-3xl font-bold">
            {statistics.totalStoreManagers}
          </p>
        </div>

        <div className="rounded-xl border bg-background p-5">
          <p className="text-sm text-muted-foreground">Total Stores</p>
          <p className="mt-2 text-3xl font-bold">{statistics.totalStores}</p>
        </div>

        <div className="rounded-xl border bg-background p-5">
          <p className="text-sm text-muted-foreground">Total Products</p>
          <p className="mt-2 text-3xl font-bold">{statistics.totalProducts}</p>
        </div>

        <div className="rounded-xl border bg-background p-5">
          <p className="text-sm text-muted-foreground">Total Orders</p>
          <p className="mt-2 text-3xl font-bold">{statistics.totalOrders}</p>
        </div>

        <div className="rounded-xl border bg-background p-5">
          <p className="text-sm text-muted-foreground">Pending Orders</p>
          <p className="mt-2 text-3xl font-bold">{statistics.pendingOrders}</p>
        </div>

        <div className="rounded-xl border bg-background p-5">
          <p className="text-sm text-muted-foreground">Delivered Orders</p>
          <p className="mt-2 text-3xl font-bold">
            {statistics.deliveredOrders}
          </p>
        </div>

        <div className="rounded-xl border bg-background p-5">
          <p className="text-sm text-muted-foreground">Total Revenue</p>
          <p className="mt-2 text-3xl font-bold">
            ৳{statistics.totalRevenue.toLocaleString("en-BD")}
          </p>
        </div>
      </div>
    </main>
  );
}
