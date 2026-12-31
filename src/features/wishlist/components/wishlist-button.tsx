"use client";

import { Heart } from "lucide-react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { authClient } from "@/lib/auth-client";
import { useWishlist } from "@/features/wishlist/context/wishlist-context";

interface WishlistButtonProps {
  productId: string;
  variant?: "icon" | "full";
  className?: string;
}

export default function WishlistButton({
  productId,
  variant = "icon",
  className,
}: WishlistButtonProps) {
  const { isWishlisted, toggleWishlist, pendingIds } = useWishlist();
  const { data: session, isPending: isSessionPending } = authClient.useSession();

  const wishlisted = isWishlisted(productId);
  const isPending = pendingIds.has(productId);

  if (
    !isSessionPending &&
    session?.user &&
    session.user.role !== "normal_user"
  ) {
    return null;
  }

  if (variant === "full") {
    return (
      <Button
        type="button"
        variant="outline"
        disabled={isPending}
        onClick={() => void toggleWishlist(productId)}
        aria-pressed={wishlisted}
        className={cn(
          "h-12 w-full rounded-full text-base font-semibold",
          wishlisted && "border-rose-300 text-rose-600 hover:text-rose-700",
          className,
        )}
      >
        <Heart
          className={cn("mr-2 size-5", wishlisted && "fill-current")}
        />
        {isPending
          ? "Please wait..."
          : wishlisted
            ? "Remove from Wishlist"
            : "Add to Wishlist"}
      </Button>
    );
  }

  return (
    <button
      type="button"
      disabled={isPending}
      onClick={(event) => {
        event.preventDefault();
        event.stopPropagation();
        void toggleWishlist(productId);
      }}
      aria-label={wishlisted ? "Remove from wishlist" : "Add to wishlist"}
      aria-pressed={wishlisted}
      className={cn(
        "flex size-9 items-center justify-center rounded-full bg-background/95 text-rose-500 shadow-md ring-1 ring-border transition-all duration-200 hover:scale-105 disabled:opacity-60",
        className,
      )}
    >
      <Heart className={cn("size-4", wishlisted && "fill-current")} />
    </button>
  );
}
