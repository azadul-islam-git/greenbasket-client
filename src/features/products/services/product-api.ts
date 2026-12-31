import type {
  ManagerProduct,
  PublicProduct,
} from "@/features/products/types/product";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

export async function getPublicProductById(id: string): Promise<PublicProduct> {
  const response = await fetch(`${API_URL}/api/products/${id}`);

  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.message || "Failed to retrieve product.");
  }

  return result.data;
}

export type ProductSortOption =
  | "newest"
  | "price_asc"
  | "price_desc"
  | "name_asc"
  | "name_desc"
  | "discount";

interface GetPublicProductsParams {
  page?: number;
  limit?: number;
  search?: string;
  category?: string;
  offers?: boolean;
  minPrice?: number;
  maxPrice?: number;
  inStock?: boolean;
  storeId?: string;
  sort?: ProductSortOption;
}

interface PublicProductsResponse {
  products: PublicProduct[];
  pagination: {
    currentPage: number;
    totalPages: number;
    totalProducts: number;
    limit: number;
  };
}

export interface ProductFilterMeta {
  categories: string[];
  priceRange: {
    min: number;
    max: number;
  };
  productCount: number;
}

export async function getProductFilterMeta(): Promise<ProductFilterMeta> {
  const response = await fetch(`${API_URL}/api/products/meta`);

  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.message || "Failed to retrieve filter options.");
  }

  return result.data;
}

export async function getPublicProducts({
  page = 1,
  limit = 8,
  search = "",
  category = "",
  offers = false,
  minPrice,
  maxPrice,
  inStock = false,
  storeId = "",
  sort = "newest",
}: GetPublicProductsParams = {}): Promise<PublicProductsResponse> {
  const params = new URLSearchParams({
    page: String(page),
    limit: String(limit),
    search,
    category,
    sort,
  });

  if (offers) {
    params.set("offers", "true");
  }

  if (minPrice !== undefined && Number.isFinite(minPrice)) {
    params.set("minPrice", String(minPrice));
  }

  if (maxPrice !== undefined && Number.isFinite(maxPrice)) {
    params.set("maxPrice", String(maxPrice));
  }

  if (inStock) {
    params.set("inStock", "true");
  }

  if (storeId) {
    params.set("storeId", storeId);
  }

  const response = await fetch(`${API_URL}/api/products?${params.toString()}`);

  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.message || "Failed to retrieve products.");
  }

  return {
    products: result.data,
    pagination: result.pagination,
  };
}

import { authClient } from "@/lib/auth-client";

export interface CreateProductData {
  name: string;
  description: string;
  category: string;
  image: string;
  price: number;
  discountedPrice?: number;
  unit: string;
  stock: number;
}

export async function createProduct(data: CreateProductData) {
  const { data: tokenData, error } = await authClient.token();

  if (error || !tokenData?.token) {
    throw new Error("Unable to retrieve authentication token.");
  }

  const response = await fetch(`${API_URL}/api/products`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${tokenData.token}`,
    },
    body: JSON.stringify(data),
  });

  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.message || "Failed to create product.");
  }

  return result;
}

export async function getMyProducts(): Promise<ManagerProduct[]> {
  const { data, error } = await authClient.token();

  if (error || !data?.token) {
    throw new Error("Unable to retrieve authentication token.");
  }

  const response = await fetch(`${API_URL}/api/products/my-products`, {
    headers: {
      Authorization: `Bearer ${data.token}`,
    },
  });

  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.message || "Failed to retrieve your products.");
  }

  return result.data;
}

export async function updateProduct(id: string, data: CreateProductData) {
  const { data: tokenData, error } = await authClient.token();

  if (error || !tokenData?.token) {
    throw new Error("Unable to retrieve authentication token.");
  }

  const response = await fetch(`${API_URL}/api/products/${id}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${tokenData.token}`,
    },
    body: JSON.stringify(data),
  });

  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.message || "Failed to update product.");
  }

  return result;
}

export async function deleteProduct(id: string) {
  const { data, error } = await authClient.token();

  if (error || !data?.token) {
    throw new Error("Unable to retrieve authentication token.");
  }

  const response = await fetch(`${API_URL}/api/products/${id}`, {
    method: "DELETE",
    headers: {
      Authorization: `Bearer ${data.token}`,
    },
  });

  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.message || "Failed to delete product.");
  }

  return result;
}
