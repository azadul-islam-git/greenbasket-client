import { authClient } from "@/lib/auth-client";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

export interface AvailableStoreManager {
  _id: string;
  name: string;
  email: string;
}

export interface PublicStore {
  _id: string;
  name: string;
  description: string;
  phone?: string;
  address?: {
    street?: string;
    city?: string;
    postalCode?: string;
  };
  image?: string;
  status: string;
  productCount: number;
  createdAt: string;
}

export interface CreateStoreData {
  name: string;
  description: string;
  managerId: string;
  phone: string;
  address: {
    street: string;
    city: string;
    postalCode: string;
  };
  image: string;
}

async function getAuthToken() {
  const { data, error } = await authClient.token();

  if (error || !data?.token) {
    throw new Error("Unable to retrieve authentication token.");
  }

  return data.token;
}

export async function getPublicStores(): Promise<PublicStore[]> {
  const response = await fetch(`${API_URL}/api/stores`);

  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.message || "Failed to retrieve stores.");
  }

  return result.data;
}

export async function getAvailableStoreManagers(): Promise<
  AvailableStoreManager[]
> {
  const token = await getAuthToken();

  const response = await fetch(`${API_URL}/api/stores/available-managers`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.message || "Failed to retrieve store managers.");
  }

  return result.data;
}

export async function createStore(data: CreateStoreData) {
  const token = await getAuthToken();

  const response = await fetch(`${API_URL}/api/stores`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(data),
  });

  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.message || "Failed to create store.");
  }

  return result;
}
