import { authClient } from "@/lib/auth-client";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

export interface ManagerDashboardStats {
  storeName: string;
  totalProducts: number;
  availableProducts: number;
  lowStockProducts: number;
  outOfStockProducts: number;
  inventoryValue: number;
  totalOrders: number;
  pendingOrders: number;
  completedOrders: number;
  totalSales: number;
  paidRevenue: number;
  ordersByStatus: Array<{ status: string; count: number }>;
  salesTrend: Array<{ date: string; orders: number; revenue: number }>;
  topSellingProducts: Array<{
    name: string;
    quantity: number;
    revenue: number;
  }>;
}

export async function getManagerDashboardStats(): Promise<ManagerDashboardStats> {
  const { data, error } = await authClient.token();

  if (error || !data?.token) {
    throw new Error("Unable to retrieve authentication token.");
  }

  const response = await fetch(`${API_URL}/api/manager/dashboard-stats`, {
    headers: {
      Authorization: `Bearer ${data.token}`,
    },
  });

  const result = await response.json();

  if (!response.ok) {
    throw new Error(
      result.message || "Failed to retrieve manager statistics.",
    );
  }

  return result.statistics;
}
