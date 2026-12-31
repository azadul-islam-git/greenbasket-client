"use client";

import {
  createContext,
  useMemo,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import { toast } from "sonner";

import { authClient } from "@/lib/auth-client";
import type { CartItem } from "@/features/cart/types/cart";

const CART_STORAGE_KEY = "greenbasket-cart";
const CART_CHANGE_EVENT = "greenbasket-cart-change";

interface CartContextType {
  items: CartItem[];
  cartCount: number;
  subtotal: number;
  hasHydrated: boolean;
  addItem: (product: Omit<CartItem, "quantity">, quantity?: number) => void;
  updateQuantity: (id: string | number, quantity: number) => void;
  removeItem: (id: string | number) => void;
  clearCart: () => void;
}

export const CartContext = createContext<CartContextType | undefined>(
  undefined,
);

// Read the cart from localStorage.
function getCartSnapshot() {
  return localStorage.getItem(CART_STORAGE_KEY);
}

// Server-side snapshot for Next.js.
function getServerSnapshot() {
  return null;
}
function subscribeHydration() {
  return () => {};
}

function getHydrationSnapshot() {
  return true;
}

function getHydrationServerSnapshot() {
  return false;
}

// Subscribe to cart changes.
function subscribe(callback: () => void) {
  window.addEventListener(CART_CHANGE_EVENT, callback);
  window.addEventListener("storage", callback);

  return () => {
    window.removeEventListener(CART_CHANGE_EVENT, callback);
    window.removeEventListener("storage", callback);
  };
}

// Save cart changes and notify subscribers.
function saveCart(items: CartItem[]) {
  try {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
    window.dispatchEvent(new Event(CART_CHANGE_EVENT));
  } catch (error) {
    console.error("Failed to save cart:", error);
  }
}

// Read and parse the current cart.
function readCart(): CartItem[] {
  try {
    const savedCart = localStorage.getItem(CART_STORAGE_KEY);

    if (!savedCart) return [];

    const parsedCart: unknown = JSON.parse(savedCart);

    return Array.isArray(parsedCart) ? (parsedCart as CartItem[]) : [];
  } catch (error) {
    console.error("Failed to read cart:", error);
    return [];
  }
}

export function CartProvider({ children }: { children: ReactNode }) {
  const { data: session, isPending } = authClient.useSession();
  const userRole = session?.user?.role;
  const canModifyCart = !isPending && userRole === "normal_user";

  const cartSnapshot = useSyncExternalStore(
    subscribe,
    getCartSnapshot,
    getServerSnapshot,
  );

  const hasHydrated = useSyncExternalStore(
    subscribeHydration,
    getHydrationSnapshot,
    getHydrationServerSnapshot,
  );

  const items = useMemo(() => {
    if (!cartSnapshot) return [];

    try {
      const parsedCart: unknown = JSON.parse(cartSnapshot);

      return Array.isArray(parsedCart) ? (parsedCart as CartItem[]) : [];
    } catch {
      return [];
    }
  }, [cartSnapshot]);

  const addItem = (product: Omit<CartItem, "quantity">, quantity = 1) => {
    if (!canModifyCart) {
      if (!isPending) {
        toast.error(
          userRole
            ? "Only customer accounts can add products to cart."
            : "Please sign in as a customer to add products to your cart.",
        );
      }
      return;
    }

    if (product.stock <= 0) {
      toast.error(`${product.name} is currently out of stock.`);
      return;
    }

    const currentItems = readCart();
    const existingItem = currentItems.find((item) => item.id === product.id);

    if (existingItem) {
      if (existingItem.quantity >= product.stock) {
        toast.error(`You've reached the available stock for ${product.name}.`);
        return;
      }

      const updatedItems = currentItems.map((item) =>
        item.id === product.id
          ? {
              ...item,
              ...product,
              quantity: Math.min(item.quantity + quantity, product.stock),
            }
          : item,
      );

      saveCart(updatedItems);
      toast.success(`${product.name} quantity updated in your cart.`);
      return;
    }

    saveCart([
      ...currentItems,
      {
        ...product,
        quantity: Math.min(Math.max(quantity, 1), product.stock),
      },
    ]);

    toast.success(`${product.name} added to your cart.`);
  };

  const updateQuantity = (id: string | number, quantity: number) => {
    if (!canModifyCart) return;

    const updatedItems = readCart().map((item) =>
      item.id === id
        ? {
            ...item,
            quantity: Math.min(Math.max(quantity, 1), item.stock),
          }
        : item,
    );

    saveCart(updatedItems);
  };

  const removeItem = (id: string | number) => {
    if (!canModifyCart) return;

    const updatedItems = readCart().filter((item) => item.id !== id);
    saveCart(updatedItems);
  };

  const clearCart = () => {
    saveCart([]);
  };

  const cartCount = useMemo(
    () => items.reduce((total, item) => total + item.quantity, 0),
    [items],
  );

  const subtotal = useMemo(
    () => items.reduce((total, item) => total + item.price * item.quantity, 0),
    [items],
  );

  return (
    <CartContext.Provider
      value={{
        items,
        cartCount,
        subtotal,
        hasHydrated,
        addItem,
        updateQuantity,
        removeItem,
        clearCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}
