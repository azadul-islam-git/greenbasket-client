"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import {
  ArrowLeft,
  Minus,
  Plus,
  ShoppingBasket,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { shopProducts } from "@/features/products/data/shop-products";
import useCart from "@/features/cart/hooks/use-cart";

interface ProductDetailsProps {
  productId: string;
}

export default function ProductDetails({ productId }: ProductDetailsProps) {
  const { addItem } = useCart();
  const product = shopProducts.find((item) => item.id.toString() === productId);

  const [quantity, setQuantity] = useState(1);

  if (!product) {
    return (
      <section className="flex min-h-[60vh] items-center justify-center px-4">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-foreground">
            Product Not Found
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            The product you&apos;re looking for doesn&apos;t exist.
          </p>
          <Button className="mt-6 rounded-full">
            <Link href="/shop">Back to Shop</Link>
          </Button>
        </div>
      </section>
    );
  }

  const isAvailable = product.isAvailable && product.stock > 0;
  const hasDiscount = Boolean(product.originalPrice);
  const totalPrice = product.price * quantity;

  const handleAddToCart = () => {
    console.log("Add to Cart clicked");

    if (!isAvailable) {
      console.log("Product is unavailable");
      return;
    }

    addItem(
      {
        id: product.id,
        name: product.name,
        category: product.category,
        price: product.price,
        originalPrice: product.originalPrice,
        unit: product.unit,
        image: product.image,
        stock: product.stock,
      },
      quantity,
    );

    console.log("Product sent to cart:", product.name);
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
        {/* Back to Shop */}
        <Link
          href="/shop"
          className="mb-8 inline-flex items-center gap-2 text-sm font-medium text-muted-foreground transition-colors hover:text-primary"
        >
          <ArrowLeft className="size-4" />
          Back to Shop
        </Link>

        <div className="grid gap-10 lg:grid-cols-2 lg:gap-16">
          {/* Product Image */}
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

          {/* Product Information */}
          <div className="flex flex-col justify-center">
            <p className="text-sm font-semibold uppercase tracking-wider text-primary">
              {product.category}
            </p>

            <h1 className="mt-3 font-heading text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
              {product.name}
            </h1>

            <p className="mt-4 text-sm leading-7 text-muted-foreground">
              {product.description}
            </p>

            {/* Price */}
            <div className="mt-6 flex items-center gap-3">
              <span className="text-3xl font-bold text-primary">
                ৳{product.price}
              </span>

              {product.originalPrice && (
                <span className="text-lg text-muted-foreground line-through">
                  ৳{product.originalPrice}
                </span>
              )}

              <span className="text-sm text-muted-foreground">
                / {product.unit}
              </span>
            </div>

            {/* Availability */}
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

            {/* Quantity Selector */}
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

            {/* Total and Add to Cart */}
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
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
