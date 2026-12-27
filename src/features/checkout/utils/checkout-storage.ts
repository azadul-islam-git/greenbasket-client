import type { CheckoutFormValues } from "@/features/checkout/schemas/checkout-schema";

const CHECKOUT_STORAGE_KEY = "greenbasket-checkout";

export function saveCheckoutData(data: CheckoutFormValues) {
  sessionStorage.setItem(CHECKOUT_STORAGE_KEY, JSON.stringify(data));
}

export function getCheckoutData(): CheckoutFormValues | null {
  try {
    const savedData = sessionStorage.getItem(CHECKOUT_STORAGE_KEY);

    if (!savedData) return null;

    return JSON.parse(savedData) as CheckoutFormValues;
  } catch {
    return null;
  }
}

export function clearCheckoutData() {
  sessionStorage.removeItem(CHECKOUT_STORAGE_KEY);
}
