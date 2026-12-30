import { authClient } from "@/lib/auth-client";

import type { WishlistItem } from "@/features/wishlist/types/wishlist";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

async function getAuthToken() {
  const { data, error } = await authClient.token();

  if (error || !data?.token) {
    throw new Error("Unable to retrieve authentication token.");
  }

  return data.token;
}

export async function getWishlist(): Promise<WishlistItem[]> {
  const token = await getAuthToken();

  const response = await fetch(`${API_URL}/api/wishlists`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.message || "Failed to retrieve your wishlist.");
  }

  return result.data;
}

export async function addToWishlist(productId: string) {
  const token = await getAuthToken();

  const response = await fetch(`${API_URL}/api/wishlists/${productId}`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.message || "Failed to add product to wishlist.");
  }

  return result;
}

export async function removeFromWishlist(productId: string) {
  const token = await getAuthToken();

  const response = await fetch(`${API_URL}/api/wishlists/${productId}`, {
    method: "DELETE",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  const result = await response.json();

  if (!response.ok) {
    throw new Error(
      result.message || "Failed to remove product from wishlist.",
    );
  }

  return result;
}
