"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import {
  ArrowLeft,
  Minus,
  Plus,
  ShoppingBasket,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import useCart from "@/features/cart/hooks/use-cart";
import { getPublicProductById } from "@/features/products/services/product-api";
import type { PublicProduct } from "@/features/products/types/product";
import ProductReviews from "@/features/reviews/components/product-reviews";
import StarRating from "@/features/reviews/components/star-rating";
import WishlistButton from "@/features/wishlist/components/wishlist-button";

interface ProductDetailsProps {
  productId: string;
}

export default function ProductDetails({ productId }: ProductDetailsProps) {
  const { addItem } = useCart();
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();
  const isCustomer = session?.user?.role === "normal_user";

  useEffect(() => {
    if (isPending) return;

    if (!session?.user) {
      router.replace(
        `/login?callbackURL=${encodeURIComponent(`/shop/${productId}`)}`,
      );
    }
  }, [session, isPending, router, productId]);

  const [product, setProduct] = useState<PublicProduct | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    let isMounted = true;

    async function fetchProduct() {
      try {
        setIsLoading(true);
        setError("");

        const data = await getPublicProductById(productId);

        if (isMounted) {
          setProduct(data);
        }
      } catch (error) {
        if (isMounted) {
          setError(
            error instanceof Error
              ? error.message
              : "Failed to retrieve product.",
          );
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    fetchProduct();

    return () => {
      isMounted = false;
    };
  }, [productId]);

  if (isPending || !session?.user) {
    return null;
  }

  if (isLoading) {
    return (
      <section className="mx-auto max-w-6xl px-4 py-12">
        <Skeleton className="h-9 w-32" />

        <div className="mt-8 grid gap-10 lg:grid-cols-2">
          <Skeleton className="aspect-square w-full rounded-3xl" />

          <div className="space-y-4">
            <Skeleton className="h-4 w-28" />
            <Skeleton className="h-10 w-3/4" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-5/6" />
            <Skeleton className="h-10 w-40" />
            <Skeleton className="h-12 w-full" />
          </div>
        </div>
      </section>
    );
  }

  if (error || !product) {
    return (
      <section className="flex min-h-[60vh] items-center justify-center px-4">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-foreground">
            {error.includes("not found")
              ? "Product Not Found"
              : "Unable to Load Product"}
          </h1>

          <p className="mt-2 text-sm text-muted-foreground">
            {error || "The product you're looking for doesn't exist."}
          </p>

          <Button
            className="mt-6 rounded-full"
            nativeButton={false}
            render={<Link href="/shop" />}
          >
            Back to Shop
          </Button>
        </div>
      </section>
    );
  }

  const isAvailable = product.stock > 0;
  const sellingPrice =
    typeof product.discountedPrice === "number" &&
    product.discountedPrice < product.price
      ? product.discountedPrice
      : product.price;

  const hasDiscount = sellingPrice < product.price;
  const totalPrice = sellingPrice * quantity;

  const handleAddToCart = () => {
    if (!isAvailable || !isCustomer) return;

    addItem(
      {
        id: product._id,
        name: product.name,
        category: product.category,
        price: sellingPrice,
        originalPrice: hasDiscount ? product.price : undefined,
        unit: product.unit,
        image: product.image,
        stock: product.stock,
      },
      quantity,
    );
  };

  const increaseQuantity = () => {
    if (quantity < product.stock) {
      setQuantity((current) => current + 1);
    }
  };

  const decreaseQuantity = () => {
    setQuantity((current) => Math.max(1, current - 1));
  };

  return (
    <section className="min-h-screen bg-background">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <Link
          href="/shop"
          className="mb-8 inline-flex items-center gap-2 text-sm font-medium text-muted-foreground transition-colors hover:text-primary"
        >
          <ArrowLeft className="size-4" />
          Back to Shop
        </Link>

        <div className="grid gap-10 lg:grid-cols-2 lg:gap-16">
          <div className="relative aspect-square overflow-hidden rounded-3xl bg-secondary">
            <Image
              src={product.image}
              alt={product.name}
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 50vw"
              className={`object-cover ${!isAvailable ? "opacity-60" : ""}`}
            />

            {hasDiscount && (
              <span className="absolute left-5 top-5 rounded-full bg-accent px-4 py-2 text-sm font-bold text-accent-foreground">
                Special Offer
              </span>
            )}

            {!isAvailable && (
              <span className="absolute bottom-5 left-5 rounded-full bg-foreground px-4 py-2 text-sm font-semibold text-background">
                Out of Stock
              </span>
            )}
          </div>

          <div className="flex flex-col justify-center">
            <p className="text-sm font-semibold uppercase tracking-wider text-primary">
              {product.category}
            </p>

            <h1 className="mt-3 font-heading text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
              {product.name}
            </h1>

            {(product.reviewCount || 0) > 0 && (
              <div className="mt-3 flex items-center gap-2">
                <StarRating rating={product.averageRating || 0} size="md" />
                <span className="text-sm text-muted-foreground">
                  {product.averageRating?.toFixed(1)} ({product.reviewCount}{" "}
                  {product.reviewCount === 1 ? "review" : "reviews"})
                </span>
              </div>
            )}

            <p className="mt-4 text-sm leading-7 text-muted-foreground">
              {product.description}
            </p>

            <p className="mt-3 text-sm text-muted-foreground">
              Sold by: {product.storeName}
            </p>

            <div className="mt-6 flex items-center gap-3">
              <span className="text-3xl font-bold text-primary">
                ৳{sellingPrice}
              </span>

              {hasDiscount && (
                <span className="text-lg text-muted-foreground line-through">
                  ৳{product.price}
                </span>
              )}

              <span className="text-sm text-muted-foreground">
                / {product.unit}
              </span>
            </div>

            <div className="mt-6">
              {isAvailable ? (
                <div className="flex items-center gap-2 text-sm font-medium text-primary">
                  <CheckCircle2 className="size-4" />
                  In Stock ({product.stock} available)
                </div>
              ) : (
                <div className="flex items-center gap-2 text-sm font-medium text-destructive">
                  <AlertCircle className="size-4" />
                  Currently Out of Stock
                </div>
              )}
            </div>

            {isCustomer ? (
              <>
                <div className="mt-8">
                  <p className="mb-3 text-sm font-semibold text-foreground">
                    Quantity
                  </p>

                  <div className="flex items-center gap-4">
                    <div className="flex h-11 items-center overflow-hidden rounded-full border border-border">
                      <button
                        type="button"
                        onClick={decreaseQuantity}
                        disabled={!isAvailable || quantity <= 1}
                        aria-label="Decrease quantity"
                        className="flex size-11 items-center justify-center transition-colors hover:bg-secondary disabled:opacity-40"
                      >
                        <Minus className="size-4" />
                      </button>

                      <span className="w-10 text-center text-sm font-semibold">
                        {quantity}
                      </span>

                      <button
                        type="button"
                        onClick={increaseQuantity}
                        disabled={!isAvailable || quantity >= product.stock}
                        aria-label="Increase quantity"
                        className="flex size-11 items-center justify-center transition-colors hover:bg-secondary disabled:opacity-40"
                      >
                        <Plus className="size-4" />
                      </button>
                    </div>

                    <span className="text-sm text-muted-foreground">
                      {product.unit}
                    </span>
                  </div>
                </div>

                <div className="mt-8 border-t border-border pt-6">
                  <div className="mb-5 flex items-center justify-between">
                    <span className="text-sm font-medium text-muted-foreground">
                      Total Price
                    </span>

                    <span className="text-2xl font-bold text-foreground">
                      ৳{totalPrice}
                    </span>
                  </div>

                  <Button
                    disabled={!isAvailable}
                    onClick={handleAddToCart}
                    className="h-12 w-full rounded-full text-base font-semibold transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md"
                  >
                    <ShoppingBasket className="mr-2 size-5" />
                    {isAvailable ? "Add to Cart" : "Out of Stock"}
                  </Button>

                  <WishlistButton
                    productId={product._id}
                    variant="full"
                    className="mt-3"
                  />
                </div>
              </>
            ) : (
              <div className="mt-8 rounded-2xl border border-border bg-secondary/40 p-5">
                <p className="text-sm font-semibold text-foreground">
                  Customer purchasing only
                </p>

                <p className="mt-1 text-sm leading-6 text-muted-foreground">
                  Only customer accounts can add products to cart and place
                  orders.
                </p>
              </div>
            )}
          </div>
        </div>

        <ProductReviews productId={productId} />
      </div>
    </section>
  );
}
