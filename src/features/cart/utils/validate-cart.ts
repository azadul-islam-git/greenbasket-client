import { shopProducts } from "@/features/products/data/shop-products";
import type { CartItem } from "@/features/cart/types/cart";

export function validateCart(items: CartItem[]): string[] {
  const errors: string[] = [];

  if (items.length === 0) {
    errors.push("Your cart is empty.");
    return errors;
  }

  items.forEach((item) => {
    const product = shopProducts.find((product) => product.id === item.id);

    if (!product) {
      errors.push(`${item.name} is no longer available.`);
      return;
    }

    if (!product.isAvailable || product.stock <= 0) {
      errors.push(`${item.name} is currently out of stock.`);
      return;
    }

    if (item.quantity < 1 || !Number.isInteger(item.quantity)) {
      errors.push(`${item.name} has an invalid quantity.`);
      return;
    }

    if (item.quantity > product.stock) {
      errors.push(`${item.name} has only ${product.stock} available.`);
    }
  });

  return errors;
}
