import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, ShoppingBasket } from "lucide-react";

import { Button } from "@/components/ui/button";
import type { FeaturedProduct } from "@/features/home/data/featured-products";

interface ProductCardProps {
  product: FeaturedProduct & {
    isAvailable?: boolean;
  };
  variant?: "featured" | "shop";
}

export default function ProductCard({
  product,
  variant = "featured",
}: ProductCardProps) {
  const hasDiscount = Boolean(product.originalPrice);
  const isShopCard = variant === "shop";
  const isAvailable = product.isAvailable !== false;

  return (
    <article className="group overflow-hidden rounded-2xl border border-border bg-card transition-all duration-300 hover:-translate-y-1 hover:border-primary/20 hover:shadow-lg">
      {/* Product Image */}
      <Link
        href={`/shop/${product.id}`}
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

      {/* Product Details */}
      <div className="p-4">
        <p className="text-xs font-medium text-muted-foreground">
          {product.category}
        </p>

        <Link href={`/shop/${product.id}`}>
          <h3 className="mt-2 line-clamp-1 text-sm font-bold text-foreground transition-colors hover:text-primary sm:text-base">
            {product.name}
          </h3>
        </Link>

        <div className="mt-2 flex items-center gap-2">
          <span className="text-base font-bold text-primary">
            ৳{product.price}
          </span>

          {product.originalPrice && (
            <span className="text-xs text-muted-foreground line-through">
              ৳{product.originalPrice}
            </span>
          )}

          <span className="ml-auto text-xs text-muted-foreground">
            / {product.unit}
          </span>
        </div>

        {isShopCard ? (
          <Button
            disabled={!isAvailable}
            className="mt-4 h-10 w-full rounded-full font-semibold transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md"
          >
            <Link href={`/shop/${product.id}`}>
              View Details
              <ArrowUpRight className="ml-2 size-4" />
            </Link>
          </Button>
        ) : (
          <Button
            disabled
            className="mt-4 h-10 w-full rounded-full font-semibold"
          >
            <ShoppingBasket className="mr-2 size-4" />
            Add to Cart
          </Button>
        )}
      </div>
    </article>
  );
}
