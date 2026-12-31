import { authClient } from "@/lib/auth-client";
import type { Transaction } from "@/features/dashboard/types/transaction";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

export interface AdminDashboardStats {
  totalCustomers: number;
  totalStoreManagers: number;
  totalStores: number;
  totalProducts: number;
  totalOrders: number;
  pendingOrders: number;
  deliveredOrders: number;
  totalRevenue: number;
  ordersByStatus: Array<{ status: string; count: number }>;
  revenueTrend: Array<{ date: string; orders: number; revenue: number }>;
  topSellingProducts: Array<{
    name: string;
    quantity: number;
    revenue: number;
  }>;
  topStores: Array<{ storeName: string; orders: number; revenue: number }>;
  paymentBreakdown: Array<{
    method: string;
    orders: number;
    revenue: number;
  }>;
}

export async function getAdminDashboardStats(): Promise<AdminDashboardStats> {
  const { data, error } = await authClient.token();

  if (error || !data?.token) {
    throw new Error("Unable to retrieve authentication token.");
  }

  const response = await fetch(`${API_URL}/api/admin/dashboard-stats`, {
    headers: {
      Authorization: `Bearer ${data.token}`,
    },
  });

  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.message || "Failed to retrieve admin statistics.");
  }

  return result.statistics;
}

export interface StoreManager {
  _id: string;
  name: string;
  email: string;
  image: string;
  isActive: boolean;
  createdAt: string;
  storeId?: string | null;
  storeName?: string | null;
}

export async function getAllStoreManagers(): Promise<StoreManager[]> {
  const { data, error } = await authClient.token();

  if (error || !data?.token) {
    throw new Error("Unable to retrieve authentication token.");
  }

  const response = await fetch(`${API_URL}/api/admin/store-managers`, {
    headers: {
      Authorization: `Bearer ${data.token}`,
    },
  });

  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.message || "Failed to retrieve store managers.");
  }

  return result.data;
}

export interface CreateStoreManagerData {
  name: string;
  email: string;
  password: string;
}

export async function createStoreManager(
  data: CreateStoreManagerData,
): Promise<StoreManager> {
  const { data: tokenData, error } = await authClient.token();

  if (error || !tokenData?.token) {
    throw new Error("Unable to retrieve authentication token.");
  }

  const response = await fetch(`${API_URL}/api/admin/store-managers`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${tokenData.token}`,
    },
    body: JSON.stringify(data),
  });

  const result = await response.json().catch(() => ({}));

  if (!response.ok || !result.success) {
    throw new Error(result.message || "Failed to create store manager.");
  }

  return result.data;
}

export async function updateStoreManagerStatus(
  managerId: string,
  isActive: boolean,
) {
  const { data, error } = await authClient.token();

  if (error || !data?.token) {
    throw new Error("Unable to retrieve authentication token.");
  }

  const response = await fetch(
    `${API_URL}/api/admin/store-managers/${managerId}/status`,
    {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${data.token}`,
      },
      body: JSON.stringify({ isActive }),
    },
  );

  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.message || "Failed to update manager status.");
  }

  return result;
}

export async function getAllTransactions(
  paymentStatus = "",
): Promise<Transaction[]> {
  const { data, error } = await authClient.token();

  if (error || !data?.token) {
    throw new Error("Unable to retrieve authentication token.");
  }

  const query = paymentStatus ? `?paymentStatus=${paymentStatus}` : "";

  const response = await fetch(`${API_URL}/api/admin/transactions${query}`, {
    headers: {
      Authorization: `Bearer ${data.token}`,
    },
  });

  const result = await response.json();

  if (!response.ok || !result.success) {
    throw new Error(result.message || "Failed to retrieve transactions.");
  }

  return result.data;
}
