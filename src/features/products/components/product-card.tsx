"use client";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ArrowUpRight, ShoppingBasket } from "lucide-react";
import { authClient } from "@/lib/auth-client";
import useCart from "@/features/cart/hooks/use-cart";
import WishlistButton from "@/features/wishlist/components/wishlist-button";

import { Button } from "@/components/ui/button";
import StarRating from "@/features/reviews/components/star-rating";
import type { PublicProduct } from "@/features/products/types/product";

interface ProductCardProps {
  product: PublicProduct;
  variant?: "featured" | "shop";
}

export default function ProductCard({
  product,
  variant = "featured",
}: ProductCardProps) {
  const { addItem } = useCart();
  const router = useRouter();
  const pathname = usePathname();
  const { data: session, isPending } = authClient.useSession();

  const isCustomer = session?.user?.role === "normal_user";
  const isSignedInNonCustomer =
    !isPending && Boolean(session?.user) && !isCustomer;

  const hasDiscount =
    product.discountedPrice !== undefined &&
    product.discountedPrice !== null &&
    product.discountedPrice > 0 &&
    product.discountedPrice < product.price;

  const displayPrice = hasDiscount ? product.discountedPrice! : product.price;
  const originalPrice = hasDiscount ? product.price : undefined;
  const isAvailable = product.stock > 0;

  const handleAddToCart = () => {
    if (!isAvailable || isPending || isSignedInNonCustomer) return;

    if (!session?.user) {
      router.push(`/login?callbackURL=${encodeURIComponent(pathname)}`);
      return;
    }

    addItem({
      id: product._id,
      name: product.name,
      category: product.category,
      price: displayPrice,
      originalPrice,
      unit: product.unit,
      image: product.image,
      stock: product.stock,
    });
  };

  const productId = product._id;
  const isShopCard = variant === "shop";

  return (
    <article className="group relative overflow-hidden rounded-2xl border border-border bg-card transition-all duration-300 hover:-translate-y-1 hover:border-primary/20 hover:shadow-lg">
      <WishlistButton
        productId={productId}
        className="absolute right-3 top-3 z-10"
      />

      <Link
        href={`/shop/${productId}`}
        className="relative block aspect-square overflow-hidden bg-secondary"
      >
        <Image
          src={product.image}
          alt={product.name}
          fill
          sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
          className={`object-cover transition-transform duration-500 group-hover:scale-105 ${
            !isAvailable ? "opacity-60" : ""
          }`}
        />

        {hasDiscount && (
          <span className="absolute left-3 top-3 rounded-full bg-accent px-3 py-1 text-xs font-bold text-accent-foreground">
            Sale
          </span>
        )}

        {isShopCard && !isAvailable && (
          <span className="absolute bottom-3 left-3 rounded-full bg-foreground px-3 py-1 text-xs font-semibold text-background">
            Out of Stock
          </span>
        )}

        <span className="absolute bottom-3 right-3 flex size-9 items-center justify-center rounded-full bg-background text-primary opacity-0 shadow-md transition-all duration-200 group-hover:opacity-100">
          <ArrowUpRight className="size-4" />
        </span>
      </Link>

      <div className="p-4">
        <p className="text-xs font-medium text-muted-foreground">
          {product.category}
        </p>

        <Link href={`/shop/${productId}`}>
          <h3 className="mt-2 line-clamp-1 text-sm font-bold text-foreground transition-colors hover:text-primary sm:text-base">
            {product.name}
          </h3>
        </Link>

        {(product.reviewCount || 0) > 0 && (
          <div className="mt-1.5 flex items-center gap-1.5">
            <StarRating rating={product.averageRating || 0} size="sm" />
            <span className="text-[11px] text-muted-foreground">
              {product.averageRating?.toFixed(1)} ({product.reviewCount})
            </span>
          </div>
        )}

        <div className="mt-2 flex items-center gap-2">
          <span className="text-base font-bold text-primary">
            ৳{displayPrice}
          </span>

          {originalPrice && (
            <span className="text-xs text-muted-foreground line-through">
              ৳{originalPrice}
            </span>
          )}

          <span className="ml-auto text-xs text-muted-foreground">
            / {product.unit}
          </span>
        </div>

        {isShopCard ? (
          <Button
            disabled={!isAvailable}
            nativeButton={false}
            render={<Link href={`/shop/${productId}`} />}
            className="mt-4 h-10 w-full rounded-full font-semibold transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md"
          >
            View Details
            <ArrowUpRight className="ml-2 size-4" />
          </Button>
        ) : isSignedInNonCustomer ? (
          <Button
            nativeButton={false}
            render={<Link href={`/shop/${productId}`} />}
            className="mt-4 h-10 w-full rounded-full font-semibold transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md"
          >
            View Details
            <ArrowUpRight className="ml-2 size-4" />
          </Button>
        ) : (
          <Button
            disabled={!isAvailable || isPending}
            onClick={handleAddToCart}
            className="mt-4 h-10 w-full rounded-full font-semibold transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md"
          >
            <ShoppingBasket className="mr-2 size-4" />
            {isAvailable ? "Add to Cart" : "Out of Stock"}
          </Button>
        )}
      </div>
    </article>
  );
}
