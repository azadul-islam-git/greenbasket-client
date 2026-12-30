"use client";

import {
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { CheckCircle2, MapPin, Package } from "lucide-react";

import { verifyStripeCheckoutSession } from "@/features/orders/services/order-api";

import type { CheckoutFormValues } from "@/features/checkout/schemas/checkout-schema";
import type { PaymentMethod } from "@/features/checkout/types/payment";
import useCart from "@/features/cart/hooks/use-cart";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getCheckoutData } from "@/features/checkout/utils/checkout-storage";

interface ConfirmedOrderItem {
  productId: string;
  name: string;
  image: string;
  unit: string;
  price: number;
  quantity: number;
  total: number;
}

interface ConfirmedOrder {
  _id: string;
  items: ConfirmedOrderItem[];
  paymentMethod: PaymentMethod;
  paymentStatus: string;
  transactionId?: string;
  orderStatus: string;
  subtotal: number;
  deliveryFee: number;
  total: number;
  createdAt: string;
}

interface PendingOrderConfirmation {
  orders: ConfirmedOrder[];
  deliveryInfo: CheckoutFormValues;
}

function subscribe(callback: () => void) {
  window.addEventListener("storage", callback);

  return () => {
    window.removeEventListener("storage", callback);
  };
}

function getOrderSnapshot() {
  return sessionStorage.getItem("greenbasket-pending-order");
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

export default function OrderConfirmation() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { clearCart } = useCart();
  const clearCartRef = useRef(clearCart);

  useEffect(() => {
    clearCartRef.current = clearCart;
  }, [clearCart]);

  const stripeSessionId = searchParams.get("session_id");

  const [stripeConfirmation, setStripeConfirmation] =
    useState<PendingOrderConfirmation | null>(null);

  const [isVerifying, setIsVerifying] = useState(Boolean(stripeSessionId));

  const [verificationError, setVerificationError] = useState<string | null>(
    null,
  );

  const orderSnapshot = useSyncExternalStore(
    subscribe,
    getOrderSnapshot,
    getServerSnapshot,
  );

  // Read the existing COD confirmation.
  const codConfirmation = useMemo<PendingOrderConfirmation | null>(() => {
    if (!orderSnapshot) return null;

    try {
      const parsed = JSON.parse(orderSnapshot) as PendingOrderConfirmation;

      if (!Array.isArray(parsed.orders) || parsed.orders.length === 0) {
        return null;
      }

      return parsed;
    } catch {
      return null;
    }
  }, [orderSnapshot]);

  // Verify Stripe payment when Stripe redirects the customer back.
  useEffect(() => {
    if (!stripeSessionId) return;

    let isActive = true;

    async function verifyPayment() {
      try {
        const result = await verifyStripeCheckoutSession(stripeSessionId!);

        if (!result.paid || !Array.isArray(result.orders)) {
          throw new Error("Your payment has not been completed.");
        }

        const deliveryInfo = getCheckoutData();

        if (!deliveryInfo) {
          throw new Error("Delivery information could not be found.");
        }

        if (isActive) {
          clearCartRef.current();

          setStripeConfirmation({
            orders: result.orders,
            deliveryInfo,
          });

          sessionStorage.removeItem("greenbasket-pending-order");
        }
      } catch (error) {
        if (isActive) {
          setVerificationError(
            error instanceof Error
              ? error.message
              : "Unable to verify your payment.",
          );
        }
      } finally {
        if (isActive) {
          setIsVerifying(false);
        }
      }
    }

    verifyPayment();

    return () => {
      isActive = false;
    };
  }, [stripeSessionId]);

  const confirmation = stripeSessionId ? stripeConfirmation : codConfirmation;

  // Show verification loading state.
  if (isVerifying) {
    return (
      <section className="container mx-auto px-4 py-20 text-center">
        <div className="mx-auto size-10 animate-spin rounded-full border-4 border-primary/20 border-t-primary" />

        <h1 className="mt-6 font-heading text-2xl font-bold">
          Verifying Your Payment
        </h1>

        <p className="mt-3 text-muted-foreground">
          Please wait while we confirm your payment with Stripe.
        </p>
      </section>
    );
  }

  // Show payment verification errors.
  if (verificationError) {
    return (
      <section className="container mx-auto px-4 py-20 text-center">
        <h1 className="font-heading text-2xl font-bold">
          Payment Verification Failed
        </h1>

        <p className="mt-3 text-muted-foreground">{verificationError}</p>

        <Button className="mt-6" onClick={() => router.push("/shop")}>
          Continue Shopping
        </Button>
      </section>
    );
  }

  // No confirmed order information.
  if (!confirmation) {
    return (
      <section className="container mx-auto px-4 py-20 text-center">
        <h1 className="font-heading text-2xl font-bold">
          Order information not found
        </h1>

        <p className="mt-3 text-muted-foreground">
          Please complete checkout before viewing your order confirmation.
        </p>

        <Button className="mt-6" onClick={() => router.push("/shop")}>
          Continue Shopping
        </Button>
      </section>
    );
  }

  const { orders, deliveryInfo } = confirmation;

  const subtotal = orders.reduce((total, order) => total + order.subtotal, 0);

  const deliveryFee = orders.reduce(
    (total, order) => total + order.deliveryFee,
    0,
  );

  const total = orders.reduce((amount, order) => amount + order.total, 0);

  return (
    <section className="container mx-auto max-w-4xl px-4 py-12">
      <div className="mb-10 text-center">
        <CheckCircle2 className="mx-auto size-16 text-primary" />

        <h1 className="mt-5 font-heading text-3xl font-bold text-foreground">
          Thank You for Your Order!
        </h1>

        <p className="mt-3 text-muted-foreground">
          Your order has been placed successfully.
        </p>

        <p className="mt-3 text-sm text-muted-foreground">
          {orders.length} {orders.length === 1 ? "order" : "orders"} created
          successfully.
        </p>
      </div>

      <div className="space-y-6">
        {orders.map((order, index) => (
          <Card key={order._id}>
            <CardHeader>
              <CardTitle className="flex flex-wrap items-center justify-between gap-3">
                <span className="flex items-center gap-2">
                  <Package className="size-5 text-primary" />
                  Order {index + 1}
                </span>

                <span className="text-xs font-medium text-muted-foreground">
                  #{order._id}
                </span>
              </CardTitle>
            </CardHeader>

            <CardContent className="space-y-4">
              {order.items.map((item) => (
                <div
                  key={item.productId}
                  className="flex items-center justify-between gap-4 border-b border-border pb-4 last:border-0 last:pb-0"
                >
                  <div>
                    <p className="font-medium">{item.name}</p>

                    <p className="mt-1 text-sm text-muted-foreground">
                      {item.quantity} × {formatPrice(item.price)}
                    </p>
                  </div>

                  <p className="shrink-0 font-semibold">
                    {formatPrice(item.total)}
                  </p>
                </div>
              ))}

              <div className="flex flex-wrap justify-between gap-2 border-t border-border pt-4 text-sm">
                <span className="text-muted-foreground">Order Status</span>

                <span className="font-medium capitalize">
                  {order.orderStatus.replace(/_/g, " ")}
                </span>
              </div>

              <div className="flex flex-wrap justify-between gap-2 text-sm">
                <span className="text-muted-foreground">Payment Status</span>

                <span className="font-medium capitalize">
                  {order.paymentStatus}
                </span>
              </div>
            </CardContent>
          </Card>
        ))}

        <Card>
          <CardHeader>
            <CardTitle>Order Summary</CardTitle>
          </CardHeader>

          <CardContent className="space-y-3">
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Subtotal</span>
              <span>{formatPrice(subtotal)}</span>
            </div>

            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Delivery Fee</span>
              <span>{formatPrice(deliveryFee)}</span>
            </div>

            <div className="flex justify-between border-t border-border pt-4 font-bold">
              <span>Total</span>
              <span className="text-primary">{formatPrice(total)}</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <MapPin className="size-5 text-primary" />
              Delivery Information
            </CardTitle>
          </CardHeader>

          <CardContent className="space-y-3 text-sm">
            <p className="font-medium">{deliveryInfo.fullName}</p>
            <p className="text-muted-foreground">{deliveryInfo.phone}</p>
            <p className="text-muted-foreground">{deliveryInfo.email}</p>
            <p className="text-muted-foreground">{deliveryInfo.address}</p>

            <p className="text-muted-foreground">
              {deliveryInfo.city}, {deliveryInfo.postalCode}
            </p>

            {deliveryInfo.notes && (
              <div className="border-t border-border pt-3">
                <p className="font-medium">Order Notes</p>

                <p className="mt-1 text-muted-foreground">
                  {deliveryInfo.notes}
                </p>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Payment Information</CardTitle>
          </CardHeader>

          <CardContent className="space-y-4">
            {orders.map((order, index) => (
              <div
                key={order._id}
                className="flex flex-wrap items-start justify-between gap-3 border-b border-border pb-4 last:border-0 last:pb-0"
              >
                <div>
                  <p className="font-medium">
                    Order {index + 1} ·{" "}
                    {order.paymentMethod === "cod"
                      ? "Cash on Delivery"
                      : "Online Payment (Stripe)"}
                  </p>

                  {order.transactionId && (
                    <p className="mt-1 break-all text-xs text-muted-foreground">
                      Transaction ID:{" "}
                      <span className="font-mono">{order.transactionId}</span>
                    </p>
                  )}

                  {order.paymentMethod === "cod" && (
                    <p className="mt-1 text-xs text-muted-foreground">
                      Pay in cash when your order is delivered.
                    </p>
                  )}
                </div>

                <span className="rounded-full bg-secondary px-3 py-1 text-xs font-medium capitalize text-foreground">
                  {order.paymentStatus}
                </span>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
        <Button onClick={() => router.push("/shop")}>Continue Shopping</Button>

        <Button
          variant="outline"
          onClick={() => router.push("/dashboard/customer/orders")}
        >
          View My Orders
        </Button>
      </div>
    </section>
  );
}
