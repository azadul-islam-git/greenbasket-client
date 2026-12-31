"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Minus, Plus, ShoppingBasket, Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import useCart from "@/features/cart/hooks/use-cart";
import { useEffect, useState } from "react";
import { AlertCircle } from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { validateCart } from "@/features/cart/utils/validate-cart";

export default function CartPageContent() {
  const { data: session, isPending } = authClient.useSession();
  const router = useRouter();
  const { items, cartCount, subtotal, updateQuantity, removeItem, clearCart } =
    useCart();

  const [validationErrors, setValidationErrors] = useState<string[]>([]);

  useEffect(() => {
    if (isPending) return;

    if (!session?.user) {
      router.replace("/login");
      return;
    }

    if (session.user.role !== "normal_user") {
      router.replace("/");
    }
  }, [session, isPending, router]);

  const handleProceedToCheckout = () => {
    const errors = validateCart(items);

    setValidationErrors(errors);

    if (errors.length > 0) return;

    router.push("/dashboard/customer/checkout");
  };

  if (isPending || !session?.user || session.user.role !== "normal_user") {
    return null;
  }

  return (
    <section className="min-h-screen bg-background">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        {/* Page Heading */}
        <div className="mb-10">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-primary">
            Your shopping basket
          </p>

          <h1 className="mt-3 font-heading text-3xl font-bold text-foreground sm:text-4xl">
            Shopping Cart
          </h1>

          <p className="mt-2 text-sm text-muted-foreground">
            Review your selected groceries before checkout.
          </p>
        </div>

        {items.length === 0 ? (
          /* Empty Cart */
          <div className="rounded-3xl border border-dashed border-border bg-card px-6 py-16 text-center">
            <div className="mx-auto flex size-16 items-center justify-center rounded-full bg-secondary text-primary">
              <ShoppingBasket className="size-8" />
            </div>

            <h2 className="mt-6 text-xl font-bold text-foreground">
              Your cart is empty
            </h2>

            <p className="mt-2 text-sm text-muted-foreground">
              Looks like you haven&apos;t added any groceries yet.
            </p>

            <Button
              className="mt-6 rounded-full px-6"
              nativeButton={false}
              render={<Link href="/shop" />}
            >
              Start Shopping
            </Button>
          </div>
        ) : (
          <div className="grid gap-8 lg:grid-cols-[1fr_340px]">
            {/* Cart Items */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-bold text-foreground">
                  Cart Items ({cartCount})
                </h2>

                <button
                  type="button"
                  onClick={clearCart}
                  className="inline-flex h-9 items-center gap-2 rounded-full border border-destructive/30 px-4 text-sm font-semibold text-destructive transition-colors duration-200 hover:border-destructive hover:bg-destructive hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-destructive active:scale-[0.98]"
                >
                  <Trash2 className="size-4" />
                  Clear Cart
                </button>
              </div>

              {items.map((item) => (
                <article
                  key={item.id}
                  className="flex flex-col gap-4 rounded-2xl border border-border bg-card p-4 sm:flex-row sm:items-center"
                >
                  {/* Product Image */}
                  <Link
                    href={`/shop/${item.id}`}
                    className="relative aspect-square w-full shrink-0 overflow-hidden rounded-xl bg-secondary sm:size-28"
                  >
                    <Image
                      src={item.image}
                      alt={item.name}
                      fill
                      sizes="112px"
                      className="object-cover"
                    />
                  </Link>

                  {/* Product Information */}
                  <div className="min-w-0 flex-1">
                    <p className="text-xs text-muted-foreground">
                      {item.category}
                    </p>

                    <Link href={`/shop/${item.id}`}>
                      <h3 className="mt-1 font-bold text-foreground transition-colors hover:text-primary">
                        {item.name}
                      </h3>
                    </Link>

                    <p className="mt-2 text-sm font-semibold text-primary">
                      ৳{item.price}{" "}
                      <span className="font-normal text-muted-foreground">
                        / {item.unit}
                      </span>
                    </p>
                  </div>

                  {/* Quantity and Remove */}
                  <div className="flex items-center justify-between gap-4 sm:flex-col sm:items-end">
                    <div className="flex h-10 items-center overflow-hidden rounded-full border border-border">
                      <button
                        type="button"
                        onClick={() =>
                          updateQuantity(item.id, item.quantity - 1)
                        }
                        disabled={item.quantity <= 1}
                        aria-label={`Decrease ${item.name} quantity`}
                        className="flex size-9 items-center justify-center transition-colors hover:bg-secondary disabled:opacity-40"
                      >
                        <Minus className="size-3.5" />
                      </button>

                      <span className="w-8 text-center text-sm font-semibold">
                        {item.quantity}
                      </span>

                      <button
                        type="button"
                        onClick={() =>
                          updateQuantity(item.id, item.quantity + 1)
                        }
                        disabled={item.quantity >= item.stock}
                        aria-label={`Increase ${item.name} quantity`}
                        className="flex size-9 items-center justify-center transition-colors hover:bg-secondary disabled:opacity-40"
                      >
                        <Plus className="size-3.5" />
                      </button>
                    </div>

                    <div className="flex items-center gap-4">
                      <span className="font-bold text-foreground">
                        ৳{item.price * item.quantity}
                      </span>

                      <button
                        type="button"
                        onClick={() => removeItem(item.id)}
                        aria-label={`Remove ${item.name} from cart`}
                        className="flex size-9 items-center justify-center rounded-full text-destructive transition-colors hover:bg-destructive/10"
                      >
                        <Trash2 className="size-4" />
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>

            {/* Order Summary */}
            <aside>
              <div className="sticky top-32 rounded-2xl border border-border bg-card p-6">
                <h2 className="text-lg font-bold text-foreground">
                  Order Summary
                </h2>

                <div className="mt-6 flex justify-between text-sm">
                  <span className="text-muted-foreground">
                    Subtotal ({cartCount} items)
                  </span>
                  <span className="font-semibold text-foreground">
                    ৳{subtotal}
                  </span>
                </div>

                <div className="mt-4 flex justify-between text-sm">
                  <span className="text-muted-foreground">Delivery Fee</span>
                  <span className="text-sm text-muted-foreground">
                    Calculated at checkout
                  </span>
                </div>

                <div className="my-6 border-t border-border" />

                <div className="flex items-center justify-between">
                  <span className="font-bold text-foreground">Subtotal</span>
                  <span className="text-xl font-bold text-primary">
                    ৳{subtotal}
                  </span>
                </div>

                {validationErrors.length > 0 && (
                  <div className="mt-4 space-y-2 rounded-xl bg-destructive/10 p-4">
                    {validationErrors.map((error, index) => (
                      <p
                        key={index}
                        className="flex items-start gap-2 text-sm text-destructive"
                      >
                        <AlertCircle className="mt-0.5 size-4 shrink-0" />
                        {error}
                      </p>
                    ))}
                  </div>
                )}

                <Button
                  onClick={handleProceedToCheckout}
                  className="mt-6 h-12 w-full rounded-full font-semibold transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md"
                >
                  Proceed to Checkout
                </Button>

                <Link
                  href="/shop"
                  className="mt-4 flex items-center justify-center gap-2 text-sm font-medium text-muted-foreground transition-colors hover:text-primary"
                >
                  <ArrowLeft className="size-4" />
                  Continue Shopping
                </Link>
              </div>
            </aside>
          </div>
        )}
      </div>
    </section>
  );
}
