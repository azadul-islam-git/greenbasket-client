"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import {
  AlertCircle,
  Banknote,
  CheckCircle2,
  CreditCard,
  Info,
  LoaderCircle,
  Mail,
  MapPin,
  Phone,
  UserRound,
} from "lucide-react";

import { Skeleton } from "@/components/ui/skeleton";

import useCart from "@/features/cart/hooks/use-cart";
import {
  cancelStripeCheckoutSession,
  createOrder,
  createStripeCheckoutSession,
} from "@/features/orders/services/order-api";
import type { CheckoutFormValues } from "@/features/checkout/schemas/checkout-schema";
import type { PaymentMethod } from "@/features/checkout/types/payment";
import {
  getCheckoutData,
  saveCheckoutData,
} from "@/features/checkout/utils/checkout-storage";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const CHECKOUT_CHANGE_EVENT = "greenbasket-checkout-change";
const DELIVERY_FEE = 60;

function subscribe(callback: () => void) {
  window.addEventListener(CHECKOUT_CHANGE_EVENT, callback);

  return () => {
    window.removeEventListener(CHECKOUT_CHANGE_EVENT, callback);
  };
}

function getDeliverySnapshot() {
  const data = getCheckoutData();
  return data ? JSON.stringify(data) : null;
}

function getServerSnapshot() {
  return null;
}

const formatPrice = (price: number) =>
  new Intl.NumberFormat("en-BD", {
    style: "currency",
    currency: "BDT",
    maximumFractionDigits: 0,
  }).format(price);

function PaymentPageSkeleton() {
  return (
    <section className="container mx-auto px-4 py-12">
      <div className="mb-8 space-y-3">
        <Skeleton className="h-9 w-48" />
        <Skeleton className="h-4 w-80 max-w-full" />
      </div>

      <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <div className="rounded-xl border border-border bg-card p-6">
            <Skeleton className="mb-5 h-6 w-44" />
            <div className="space-y-4">
              {Array.from({ length: 4 }).map((_, index) => (
                <div key={index} className="flex items-center gap-3">
                  <Skeleton className="size-5 rounded-full" />
                  <Skeleton className="h-4 w-2/3" />
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-xl border border-border bg-card p-6">
            <Skeleton className="mb-5 h-6 w-52" />
            <div className="space-y-4">
              <Skeleton className="h-20 w-full rounded-lg" />
              <Skeleton className="h-20 w-full rounded-lg" />
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-border bg-card p-6">
          <Skeleton className="mb-5 h-6 w-36" />
          <div className="space-y-4">
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-3/4" />
            <Skeleton className="h-6 w-full" />
          </div>
        </div>
      </div>
    </section>
  );
}

export default function PaymentPageContent() {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();

  const { items, subtotal, cartCount, hasHydrated, clearCart } = useCart();

  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("cod");

  const [submissionMessage, setSubmissionMessage] = useState<string | null>(
    null,
  );

  const [messageTone, setMessageTone] = useState<"error" | "info">("error");

  const [isSubmitting, setIsSubmitting] = useState(false);

  // Handle the customer returning from Stripe after cancelling payment.
  useEffect(() => {
    if (!session?.user) return;

    const params = new URLSearchParams(window.location.search);

    if (params.get("canceled") !== "1") return;

    const stripeSessionId = params.get("session_id");
    let isActive = true;

    async function handleCancelledPayment() {
      // Let the effect finish before updating state.
      await Promise.resolve();

      if (stripeSessionId) {
        try {
          await cancelStripeCheckoutSession(stripeSessionId);
        } catch (error) {
          console.error("Failed to cancel Stripe checkout session:", error);
        }
      }

      if (!isActive) return;

      window.history.replaceState({}, "", window.location.pathname);
      setMessageTone("info");
      setSubmissionMessage(
        "Your payment was cancelled. Your cart is still saved, so you can try again whenever you are ready.",
      );
    }

    void handleCancelledPayment();

    return () => {
      isActive = false;
    };
  }, [session?.user]);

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

  const deliverySnapshot = useSyncExternalStore(
    subscribe,
    getDeliverySnapshot,
    getServerSnapshot,
  );

  const deliveryInfo: CheckoutFormValues | null = deliverySnapshot
    ? JSON.parse(deliverySnapshot)
    : null;

  const deliveryFee = DELIVERY_FEE;
  const total = subtotal + deliveryFee;

  const handlePlaceOrder = async () => {
    if (isSubmitting) return;

    setSubmissionMessage(null);

    if (!deliveryInfo || items.length === 0) {
      setMessageTone("error");
      setSubmissionMessage(
        "Your delivery information or cart items are missing. Please return to checkout and try again.",
      );
      return;
    }

    try {
      setIsSubmitting(true);

      const deliveryAddress = [
        deliveryInfo.address,
        deliveryInfo.city,
        deliveryInfo.postalCode
          ? `Postal code: ${deliveryInfo.postalCode}`
          : "",
        deliveryInfo.notes ? `Delivery notes: ${deliveryInfo.notes}` : "",
      ]
        .filter(Boolean)
        .join(", ");

      const orderData = {
        items: items.map((item) => ({
          productId: String(item.id),
          quantity: item.quantity,
        })),
        deliveryAddress,
        phone: deliveryInfo.phone,
      };

      // Stripe payment
      if (paymentMethod === "stripe") {
        // Save delivery information before starting Stripe checkout.
        saveCheckoutData(deliveryInfo);

        const stripeSession = await createStripeCheckoutSession(orderData);

        if (!stripeSession?.checkoutUrl) {
          throw new Error("Unable to start Stripe checkout.");
        }

        window.location.assign(stripeSession.checkoutUrl);
        return;
      }

      // Cash on Delivery
      const result = await createOrder({
        ...orderData,
        paymentMethod: "cod",
      });

      if (!Array.isArray(result.data) || result.data.length === 0) {
        throw new Error("Order creation failed. Please try again.");
      }

      sessionStorage.setItem(
        "greenbasket-pending-order",
        JSON.stringify({
          orders: result.data,
          deliveryInfo,
        }),
      );

      clearCart();

      router.push("/dashboard/customer/checkout/success");
    } catch (error) {
      console.error("Failed to place order:", error);

      setMessageTone("error");
      setSubmissionMessage(
        error instanceof Error
          ? error.message
          : "Something went wrong while placing your order. Please try again.",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isPending || !session?.user) {
    return <PaymentPageSkeleton />;
  }

  if (session.user.role !== "normal_user") {
    return null;
  }

  if (!hasHydrated) {
    return <PaymentPageSkeleton />;
  }

  if (items.length === 0) {
    return (
      <section className="container mx-auto px-4 py-20 text-center">
        <h1 className="font-heading text-2xl font-bold">Your cart is empty</h1>

        <p className="mt-3 text-muted-foreground">
          Add products before proceeding to payment.
        </p>

        <Button className="mt-6" onClick={() => router.push("/shop")}>
          Continue Shopping
        </Button>
      </section>
    );
  }

  if (!deliveryInfo) {
    return (
      <section className="container mx-auto px-4 py-20 text-center">
        <h1 className="font-heading text-2xl font-bold">
          Delivery information not found
        </h1>

        <p className="mt-3 text-muted-foreground">
          Please provide your delivery information first.
        </p>

        <Button
          className="mt-6"
          onClick={() => router.push("/dashboard/customer/checkout")}
        >
          Back to Checkout
        </Button>
      </section>
    );
  }

  return (
    <section className="container mx-auto px-4 py-12">
      <div className="mb-8">
        <h1 className="font-heading text-3xl font-bold text-foreground">
          Payment
        </h1>

        <p className="mt-2 text-muted-foreground">
          Review your delivery information and order before payment.
        </p>
      </div>

      <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          {/* Delivery Information */}
          <Card>
            <CardHeader>
              <CardTitle>Delivery Information</CardTitle>
            </CardHeader>

            <CardContent className="space-y-4">
              <div className="flex items-start gap-3">
                <UserRound className="mt-0.5 size-5 text-primary" />
                <p className="text-sm font-medium">{deliveryInfo.fullName}</p>
              </div>

              <div className="flex items-start gap-3">
                <Mail className="mt-0.5 size-5 text-primary" />
                <p className="text-sm text-muted-foreground">
                  {deliveryInfo.email}
                </p>
              </div>

              <div className="flex items-start gap-3">
                <Phone className="mt-0.5 size-5 text-primary" />
                <p className="text-sm text-muted-foreground">
                  {deliveryInfo.phone}
                </p>
              </div>

              <div className="flex items-start gap-3">
                <MapPin className="mt-0.5 size-5 text-primary" />

                <div>
                  <p className="text-sm">{deliveryInfo.address}</p>

                  <p className="text-sm text-muted-foreground">
                    {deliveryInfo.city}, {deliveryInfo.postalCode}
                  </p>
                </div>
              </div>

              {deliveryInfo.notes && (
                <div className="border-t border-border pt-4">
                  <p className="text-sm font-medium">Order Notes</p>

                  <p className="mt-1 text-sm text-muted-foreground">
                    {deliveryInfo.notes}
                  </p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Payment Method */}
          <Card>
            <CardHeader>
              <CardTitle>Choose Payment Method</CardTitle>
            </CardHeader>

            <CardContent className="space-y-4">
              <button
                type="button"
                onClick={() => {
                  setPaymentMethod("cod");
                  setSubmissionMessage(null);
                }}
                className={`flex w-full items-center gap-4 rounded-lg border p-4 text-left transition-all ${
                  paymentMethod === "cod"
                    ? "border-primary bg-primary/5"
                    : "border-border hover:border-primary/50"
                }`}
              >
                <Banknote className="size-6 shrink-0 text-primary" />

                <div className="flex-1">
                  <p className="font-semibold">Cash on Delivery</p>

                  <p className="mt-1 text-sm text-muted-foreground">
                    Pay when your groceries arrive.
                  </p>
                </div>

                {paymentMethod === "cod" && (
                  <CheckCircle2 className="size-5 text-primary" />
                )}
              </button>

              {/* Stripe Payment */}
              <button
                type="button"
                onClick={() => {
                  setPaymentMethod("stripe");
                  setSubmissionMessage(null);
                }}
                className={`flex w-full items-center gap-4 rounded-lg border p-4 text-left transition-all ${
                  paymentMethod === "stripe"
                    ? "border-primary bg-primary/5"
                    : "border-border hover:border-primary/50"
                }`}
              >
                <CreditCard className="size-6 shrink-0 text-primary" />

                <div className="flex-1">
                  <p className="font-semibold">Online Payment (Stripe)</p>

                  <p className="mt-1 text-sm text-muted-foreground">
                    Pay securely using your card through Stripe.
                  </p>
                </div>

                {paymentMethod === "stripe" && (
                  <CheckCircle2 className="size-5 text-primary" />
                )}
              </button>
            </CardContent>
          </Card>

          {/* Submission Message */}
          {submissionMessage && (
            <div
              role={messageTone === "error" ? "alert" : "status"}
              className={`flex items-start gap-3 rounded-lg border p-4 text-sm ${
                messageTone === "error"
                  ? "border-destructive/30 bg-destructive/10 text-destructive"
                  : "border-primary/30 bg-primary/5 text-foreground"
              }`}
            >
              {messageTone === "error" ? (
                <AlertCircle className="mt-0.5 size-4 shrink-0" />
              ) : (
                <Info className="mt-0.5 size-4 shrink-0 text-primary" />
              )}
              <p>{submissionMessage}</p>
            </div>
          )}

          {/* Place Order */}
          <Button
            className="w-full"
            onClick={handlePlaceOrder}
            disabled={isSubmitting}
          >
            {isSubmitting && (
              <LoaderCircle className="mr-2 size-4 animate-spin" />
            )}
            {isSubmitting
              ? paymentMethod === "stripe"
                ? "Redirecting to Stripe..."
                : "Placing Order..."
              : paymentMethod === "stripe"
                ? "Proceed to Payment"
                : "Place Order"}
          </Button>

          <Button
            variant="outline"
            disabled={isSubmitting}
            onClick={() => router.push("/dashboard/customer/checkout")}
          >
            Back to Checkout
          </Button>
        </div>

        {/* Order Summary */}
        <Card className="lg:sticky lg:top-28">
          <CardHeader>
            <CardTitle>Order Summary</CardTitle>
          </CardHeader>

          <CardContent className="space-y-5">
            <div className="space-y-4">
              {items.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">{item.name}</p>

                    <p className="text-sm text-muted-foreground">
                      {item.quantity} × {formatPrice(item.price)}
                    </p>
                  </div>

                  <p className="shrink-0 text-sm font-semibold">
                    {formatPrice(item.price * item.quantity)}
                  </p>
                </div>
              ))}
            </div>

            <div className="border-t border-border pt-4">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Total Items</span>
                <span>{cartCount}</span>
              </div>

              <div className="mt-3 flex justify-between text-sm">
                <span className="text-muted-foreground">Subtotal</span>
                <span>{formatPrice(subtotal)}</span>
              </div>

              <div className="mt-3 flex justify-between text-sm">
                <span className="text-muted-foreground">Delivery Fee</span>
                <span>{formatPrice(deliveryFee)}</span>
              </div>

              <div className="mt-4 flex justify-between border-t border-border pt-4 font-bold">
                <span>Total</span>
                <span className="text-primary">{formatPrice(total)}</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </section>
  );
}
