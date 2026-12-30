import type { PublicProduct } from "@/features/products/types/product";

export interface WishlistItem extends PublicProduct {
  addedAt?: string;
}
