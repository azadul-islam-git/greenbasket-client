import { authClient } from "@/lib/auth-client";

import type {
  CreateOrderData,
  CustomerOrderStats,
  Order,
  OrderStatus,
} from "@/features/orders/types/order";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

// Place a new order.
export async function createOrder(data: CreateOrderData) {
  const { data: tokenData, error } = await authClient.token();

  if (error || !tokenData?.token) {
    throw new Error("Unable to retrieve authentication token.");
  }

  const response = await fetch(`${API_URL}/api/orders`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${tokenData.token}`,
    },
    body: JSON.stringify(data),
  });

  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.message || "Failed to place your order.");
  }

  return result;
}

// Create a Stripe Checkout Session.
export async function createStripeCheckoutSession(
  data: Pick<CreateOrderData, "items" | "deliveryAddress" | "phone">,
) {
  const { data: tokenData, error } = await authClient.token();

  if (error || !tokenData?.token) {
    throw new Error("Unable to retrieve authentication token.");
  }

  const response = await fetch(
    `${API_URL}/api/payments/stripe/checkout-session`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${tokenData.token}`,
      },
      body: JSON.stringify(data),
    },
  );

  const result = await response.json();

  if (!response.ok) {
    throw new Error(
      result.message || "Failed to create Stripe checkout session.",
    );
  }

  return result.data;
}

// Verify a Stripe Checkout Session.
export async function verifyStripeCheckoutSession(sessionId: string) {
  const { data: tokenData, error } = await authClient.token();

  if (error || !tokenData?.token) {
    throw new Error("Unable to retrieve authentication token.");
  }

  const response = await fetch(
    `${API_URL}/api/payments/stripe/verify-session/${encodeURIComponent(sessionId)}`,
    {
      method: "GET",
      headers: {
        Authorization: `Bearer ${tokenData.token}`,
      },
    },
  );

  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.message || "Failed to verify Stripe payment.");
  }

  return result.data;
}

// Cancel an open Stripe Checkout Session.
export async function cancelStripeCheckoutSession(sessionId: string) {
  const { data: tokenData, error } = await authClient.token();

  if (error || !tokenData?.token) {
    throw new Error("Unable to retrieve authentication token.");
  }

  const response = await fetch(
    `${API_URL}/api/payments/stripe/cancel-session/${encodeURIComponent(sessionId)}`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${tokenData.token}`,
      },
    },
  );

  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.message || "Failed to cancel Stripe payment.");
  }

  return result.data;
}

// Retrieve orders belonging to the logged-in customer.
export async function getMyOrders(): Promise<Order[]> {
  const { data, error } = await authClient.token();

  if (error || !data?.token) {
    throw new Error("Unable to retrieve authentication token.");
  }

  const response = await fetch(`${API_URL}/api/orders/my-orders`, {
    headers: {
      Authorization: `Bearer ${data.token}`,
    },
  });

  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.message || "Failed to retrieve your orders.");
  }

  return result.data;
}

// Retrieve aggregated order statistics for the logged-in customer.
export async function getMyOrderStats(): Promise<CustomerOrderStats> {
  const { data, error } = await authClient.token();

  if (error || !data?.token) {
    throw new Error("Unable to retrieve authentication token.");
  }

  const response = await fetch(`${API_URL}/api/orders/my-stats`, {
    headers: {
      Authorization: `Bearer ${data.token}`,
    },
  });

  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.message || "Failed to retrieve order statistics.");
  }

  return result.statistics;
}

// Retrieve orders belonging to the manager's assigned store.
export async function getManagerOrders(): Promise<Order[]> {
  const { data, error } = await authClient.token();

  if (error || !data?.token) {
    throw new Error("Unable to retrieve authentication token.");
  }

  const response = await fetch(`${API_URL}/api/orders/manager-orders`, {
    headers: {
      Authorization: `Bearer ${data.token}`,
    },
  });

  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.message || "Failed to retrieve store orders.");
  }

  return result.data;
}

// Update an order's status.
export async function updateOrderStatus(id: string, orderStatus: OrderStatus) {
  const { data, error } = await authClient.token();

  if (error || !data?.token) {
    throw new Error("Unable to retrieve authentication token.");
  }

  const response = await fetch(`${API_URL}/api/orders/${id}/status`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${data.token}`,
    },
    body: JSON.stringify({ orderStatus }),
  });

  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.message || "Failed to update order status.");
  }

  return result;
}

// Cancel a pending order belonging to the logged-in customer.
export async function cancelMyOrder(id: string) {
  const { data, error } = await authClient.token();

  if (error || !data?.token) {
    throw new Error("Unable to retrieve authentication token.");
  }

  const response = await fetch(`${API_URL}/api/orders/${id}/cancel`, {
    method: "PATCH",
    headers: {
      Authorization: `Bearer ${data.token}`,
    },
  });

  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.message || "Failed to cancel your order.");
  }

  return result;
}
