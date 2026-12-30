import { authClient } from "@/lib/auth-client";

import type {
  ProductReviewSummary,
  PublicReview,
  ReviewEligibility,
  ReviewsPagination,
} from "@/features/reviews/types/review";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

async function getAuthToken() {
  const { data, error } = await authClient.token();

  if (error || !data?.token) {
    throw new Error("Unable to retrieve authentication token.");
  }

  return data.token;
}

export async function getProductReviews(
  productId: string,
): Promise<ProductReviewSummary> {
  const response = await fetch(`${API_URL}/api/products/${productId}/reviews`);

  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.message || "Failed to retrieve product reviews.");
  }

  return result.data;
}

export async function getReviewEligibility(
  productId: string,
): Promise<ReviewEligibility> {
  const token = await getAuthToken();

  const response = await fetch(
    `${API_URL}/api/products/${productId}/reviews/eligibility`,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    },
  );

  const result = await response.json();

  if (!response.ok) {
    throw new Error(
      result.message || "Failed to check review eligibility.",
    );
  }

  return result.data;
}

export async function createReview(
  productId: string,
  data: { rating: number; comment: string },
) {
  const token = await getAuthToken();

  const response = await fetch(`${API_URL}/api/products/${productId}/reviews`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(data),
  });

  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.message || "Failed to submit review.");
  }

  return result.data;
}

export async function updateReview(
  reviewId: string,
  data: { rating: number; comment: string },
) {
  const token = await getAuthToken();

  const response = await fetch(`${API_URL}/api/reviews/${reviewId}`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(data),
  });

  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.message || "Failed to update review.");
  }

  return result.data;
}

export async function deleteReview(reviewId: string) {
  const token = await getAuthToken();

  const response = await fetch(`${API_URL}/api/reviews/${reviewId}`, {
    method: "DELETE",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.message || "Failed to delete review.");
  }

  return result.data;
}

export async function getAllReviews({
  page = 1,
  limit = 12,
  productId = "",
}: {
  page?: number;
  limit?: number;
  productId?: string;
} = {}): Promise<{
  reviews: PublicReview[];
  pagination: ReviewsPagination;
}> {
  const params = new URLSearchParams({
    page: String(page),
    limit: String(limit),
  });

  if (productId) {
    params.set("productId", productId);
  }

  const response = await fetch(`${API_URL}/api/reviews?${params.toString()}`);

  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.message || "Failed to retrieve reviews.");
  }

  return {
    reviews: result.data,
    pagination: result.pagination,
  };
}
