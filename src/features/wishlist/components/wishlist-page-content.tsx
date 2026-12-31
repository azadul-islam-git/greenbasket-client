"use client";

import Link from "next/link";
import { AlertCircle, Heart, RefreshCw, ShoppingBasket } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import ProductCard from "@/features/products/components/product-card";
import { useWishlist } from "@/features/wishlist/context/wishlist-context";
import { authClient } from "@/lib/auth-client";

export default function WishlistPageContent() {
  const { data: session, isPending } = authClient.useSession();
  const { items, isLoading, error, refreshWishlist } = useWishlist();

  const user = session?.user;

  if (isPending) {
    return <WishlistSkeleton />;
  }

  if (!user) {
    return (
      <section className="mx-auto max-w-3xl px-4 py-20 text-center">
        <div className="mx-auto flex size-16 items-center justify-center rounded-full bg-rose-50 text-rose-500">
          <Heart className="size-7" />
        </div>

        <h1 className="mt-6 font-heading text-3xl font-bold text-foreground">
          Your Wishlist
        </h1>

        <p className="mt-3 text-sm text-muted-foreground">
          Sign in as a customer to save products you love and find them again
          later.
        </p>

        <Button
          className="mt-7 rounded-full"
          nativeButton={false}
          render={
            <Link
              href={`/login?callbackURL=${encodeURIComponent("/wishlist")}`}
            />
          }
        >
          Sign in
        </Button>

        <div className="mt-4">
          <Link
            href="/shop"
            className="text-sm font-medium text-primary hover:underline"
          >
            Continue browsing the shop
          </Link>
        </div>
      </section>
    );
  }

  if (user.role !== "normal_user") {
    return (
      <section className="mx-auto max-w-3xl px-4 py-20 text-center">
        <div className="mx-auto flex size-16 items-center justify-center rounded-full bg-secondary text-primary">
          <Heart className="size-7" />
        </div>

        <h1 className="mt-6 font-heading text-3xl font-bold text-foreground">
          Your Wishlist
        </h1>

        <p className="mt-3 text-sm text-muted-foreground">
          Wishlists are available for customer accounts.
        </p>

        <Button
          className="mt-7 rounded-full"
          nativeButton={false}
          render={<Link href="/shop" />}
        >
          Browse Products
        </Button>
      </section>
    );
  }

  return (
    <section className="min-h-screen bg-background">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wider text-primary">
              Saved for later
            </p>

            <h1 className="mt-2 font-heading text-3xl font-bold text-foreground">
              My Wishlist
            </h1>

            <p className="mt-2 text-sm text-muted-foreground">
              {items.length > 0
                ? `${items.length} saved ${items.length === 1 ? "product" : "products"}`
                : "Save products you love and come back to them anytime."}
            </p>
          </div>

          <Button
            variant="outline"
            className="rounded-full"
            nativeButton={false}
            render={<Link href="/shop" />}
          >
            <ShoppingBasket className="mr-2 size-4" />
            Continue Shopping
          </Button>
        </div>

        {isLoading ? (
          <WishlistGridSkeleton />
        ) : error ? (
          <div className="mt-10 flex flex-col items-center rounded-3xl border border-destructive/30 bg-destructive/5 px-6 py-16 text-center">
            <AlertCircle className="size-9 text-destructive" />

            <h2 className="mt-4 text-lg font-semibold text-foreground">
              Unable to load your wishlist
            </h2>

            <p className="mt-2 max-w-md text-sm text-muted-foreground">
              {error}
            </p>

            <Button
              type="button"
              onClick={() => void refreshWishlist()}
              className="mt-6 rounded-full"
            >
              <RefreshCw className="mr-2 size-4" />
              Try Again
            </Button>
          </div>
        ) : items.length === 0 ? (
          <div className="mt-10 flex flex-col items-center rounded-3xl border border-dashed border-border bg-secondary/30 px-6 py-16 text-center">
            <div className="flex size-16 items-center justify-center rounded-full bg-rose-50 text-rose-500">
              <Heart className="size-7" />
            </div>

            <h2 className="mt-5 text-xl font-bold text-foreground">
              Your wishlist is empty
            </h2>

            <p className="mt-2 max-w-md text-sm text-muted-foreground">
              Tap the heart on any product to save it here for later.
            </p>

            <Button
              className="mt-6 rounded-full"
              nativeButton={false}
              render={<Link href="/shop" />}
            >
              Explore Shop
            </Button>
          </div>
        ) : (
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {items.map((item) => (
              <ProductCard key={item._id} product={item} variant="featured" />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

function WishlistGridSkeleton() {
  return (
    <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
      {Array.from({ length: 4 }).map((_, index) => (
        <div
          key={index}
          className="overflow-hidden rounded-2xl border border-border bg-card"
        >
          <Skeleton className="aspect-square w-full rounded-none" />

          <div className="space-y-3 p-4">
            <Skeleton className="h-3 w-16" />
            <Skeleton className="h-5 w-3/4" />
            <Skeleton className="h-5 w-24" />
            <Skeleton className="h-10 w-full rounded-full" />
          </div>
        </div>
      ))}
    </div>
  );
}

function WishlistSkeleton() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <Skeleton className="h-4 w-28" />
      <Skeleton className="mt-3 h-9 w-52" />
      <Skeleton className="mt-2 h-4 w-72" />
      <WishlistGridSkeleton />
    </section>
  );
}
