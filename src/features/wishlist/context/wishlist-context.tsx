"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { toast } from "sonner";

import { authClient } from "@/lib/auth-client";
import {
  addToWishlist as addWishlistItem,
  getWishlist,
  removeFromWishlist as removeWishlistItem,
} from "@/features/wishlist/services/wishlist-api";
import type { WishlistItem } from "@/features/wishlist/types/wishlist";

interface WishlistContextValue {
  items: WishlistItem[];
  wishlistCount: number;
  isLoading: boolean;
  error: string;
  pendingIds: Set<string>;
  isWishlisted: (productId: string) => boolean;
  toggleWishlist: (productId: string) => Promise<void>;
  removeFromWishlist: (productId: string) => Promise<void>;
  refreshWishlist: () => Promise<void>;
}

const WishlistContext = createContext<WishlistContextValue | undefined>(
  undefined,
);

export function WishlistProvider({ children }: { children: ReactNode }) {
  const { data: session, isPending } = authClient.useSession();

  const user = session?.user;
  const userId = user?.id;
  const isCustomer = user?.role === "normal_user";

  const [items, setItems] = useState<WishlistItem[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [pendingIds, setPendingIds] = useState<Set<string>>(new Set());

  const refreshWishlist = useCallback(async () => {
    if (!isCustomer) {
      setItems([]);
      setError("");
      return;
    }

    try {
      setIsLoading(true);
      setError("");

      const data = await getWishlist();

      setItems(data);
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Failed to retrieve your wishlist.",
      );
    } finally {
      setIsLoading(false);
    }
  }, [isCustomer]);

  useEffect(() => {
    if (isPending) return;

    let isMounted = true;

    async function loadWishlist() {
      if (!isCustomer) {
        if (isMounted) {
          setItems([]);
          setError("");
        }
        return;
      }

      try {
        if (isMounted) {
          setIsLoading(true);
          setError("");
        }

        const data = await getWishlist();

        if (isMounted) {
          setItems(data);
        }
      } catch (error) {
        if (isMounted) {
          setError(
            error instanceof Error
              ? error.message
              : "Failed to retrieve your wishlist.",
          );
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    loadWishlist();

    return () => {
      isMounted = false;
    };
  }, [isPending, userId, isCustomer]);

  const wishlistIds = useMemo(
    () => new Set(items.map((item) => item._id)),
    [items],
  );

  const isWishlisted = useCallback(
    (productId: string) => wishlistIds.has(productId),
    [wishlistIds],
  );

  const markPending = useCallback((productId: string, pending: boolean) => {
    setPendingIds((current) => {
      const next = new Set(current);

      if (pending) {
        next.add(productId);
      } else {
        next.delete(productId);
      }

      return next;
    });
  }, []);

  const removeFromWishlist = useCallback(
    async (productId: string) => {
      if (!isCustomer) {
        toast.error("Sign in as a customer to manage your wishlist.");
        return;
      }

      if (pendingIds.has(productId)) return;

      markPending(productId, true);

      try {
        await removeWishlistItem(productId);
        setItems((current) =>
          current.filter((item) => item._id !== productId),
        );
        toast.success("Removed from wishlist.");
      } catch (error) {
        toast.error(
          error instanceof Error
            ? error.message
            : "Failed to remove product from wishlist.",
        );
      } finally {
        markPending(productId, false);
      }
    },
    [isCustomer, markPending, pendingIds],
  );

  const toggleWishlist = useCallback(
    async (productId: string) => {
      if (!isCustomer) {
        toast.error("Sign in as a customer to use your wishlist.");
        return;
      }

      if (pendingIds.has(productId)) return;

      const currentlyWishlisted = wishlistIds.has(productId);

      if (currentlyWishlisted) {
        await removeFromWishlist(productId);
        return;
      }

      markPending(productId, true);

      try {
        await addWishlistItem(productId);
        await refreshWishlist();
        toast.success("Added to wishlist.");
      } catch (error) {
        toast.error(
          error instanceof Error
            ? error.message
            : "Failed to add product to wishlist.",
        );
      } finally {
        markPending(productId, false);
      }
    },
    [
      isCustomer,
      markPending,
      pendingIds,
      refreshWishlist,
      removeFromWishlist,
      wishlistIds,
    ],
  );

  const value = useMemo<WishlistContextValue>(
    () => ({
      items,
      wishlistCount: items.length,
      isLoading,
      error,
      pendingIds,
      isWishlisted,
      toggleWishlist,
      removeFromWishlist,
      refreshWishlist,
    }),
    [
      error,
      isLoading,
      isWishlisted,
      items,
      pendingIds,
      refreshWishlist,
      removeFromWishlist,
      toggleWishlist,
    ],
  );

  return (
    <WishlistContext.Provider value={value}>{children}</WishlistContext.Provider>
  );
}

export function useWishlist() {
  const context = useContext(WishlistContext);

  if (!context) {
    throw new Error("useWishlist must be used inside WishlistProvider");
  }

  return context;
}
