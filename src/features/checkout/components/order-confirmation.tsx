"use client";

import { useMemo, useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, MapPin, Package } from "lucide-react";

import type { CartItem } from "@/features/cart/types/cart";
import type { CheckoutFormValues } from "@/features/checkout/schemas/checkout-schema";
import type { PaymentMethod } from "@/features/checkout/types/payment";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface PendingOrder {
  orderReference: string;
  createdAt: string;
  items: CartItem[];
  deliveryInfo: CheckoutFormValues;
  paymentMethod: PaymentMethod;
  subtotal: number;
  deliveryFee: number;
  total: number;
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

  const orderSnapshot = useSyncExternalStore(
    subscribe,
    getOrderSnapshot,
    getServerSnapshot,
  );

  const order = useMemo<PendingOrder | null>(() => {
    if (!orderSnapshot) return null;

    try {
      return JSON.parse(orderSnapshot) as PendingOrder;
    } catch {
      return null;
    }
  }, [orderSnapshot]);

  if (!order) {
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

  return (
    <section className="container mx-auto max-w-4xl px-4 py-12">
      {/* Success Message */}
      <div className="mb-10 text-center">
        <CheckCircle2 className="mx-auto size-16 text-primary" />

        <h1 className="mt-5 font-heading text-3xl font-bold text-foreground">
          Thank You for Your Order!
        </h1>

        <p className="mt-3 text-muted-foreground">
          Your order information has been prepared successfully.
        </p>

        <p className="mt-3 text-sm font-medium">
          Order Reference:{" "}
          <span className="text-primary">{order.orderReference}</span>
        </p>
      </div>

      <div className="space-y-6">
        {/* Order Details */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Package className="size-5 text-primary" />
              Order Details
            </CardTitle>
          </CardHeader>

          <CardContent className="space-y-4">
            {order.items.map((item) => (
              <div
                key={item.id}
                className="flex items-center justify-between gap-4 border-b border-border pb-4 last:border-0 last:pb-0"
              >
                <div>
                  <p className="font-medium">{item.name}</p>

                  <p className="mt-1 text-sm text-muted-foreground">
                    {item.quantity} × {formatPrice(item.price)}
                  </p>
                </div>

                <p className="shrink-0 font-semibold">
                  {formatPrice(item.price * item.quantity)}
                </p>
              </div>
            ))}

            <div className="space-y-3 border-t border-border pt-4">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Subtotal</span>
                <span>{formatPrice(order.subtotal)}</span>
              </div>

              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Delivery Fee</span>
                <span>{formatPrice(order.deliveryFee)}</span>
              </div>

              <div className="flex justify-between border-t border-border pt-4 font-bold">
                <span>Total</span>
                <span className="text-primary">{formatPrice(order.total)}</span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Delivery Information */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <MapPin className="size-5 text-primary" />
              Delivery Information
            </CardTitle>
          </CardHeader>

          <CardContent className="space-y-3 text-sm">
            <p className="font-medium">{order.deliveryInfo.fullName}</p>

            <p className="text-muted-foreground">{order.deliveryInfo.phone}</p>

            <p className="text-muted-foreground">{order.deliveryInfo.email}</p>

            <p className="text-muted-foreground">
              {order.deliveryInfo.address}
            </p>

            <p className="text-muted-foreground">
              {order.deliveryInfo.city}, {order.deliveryInfo.postalCode}
            </p>

            {order.deliveryInfo.notes && (
              <div className="border-t border-border pt-3">
                <p className="font-medium">Order Notes</p>
                <p className="mt-1 text-muted-foreground">
                  {order.deliveryInfo.notes}
                </p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Payment Information */}
        <Card>
          <CardHeader>
            <CardTitle>Payment Information</CardTitle>
          </CardHeader>

          <CardContent className="flex items-center justify-between gap-4">
            <div>
              <p className="font-medium">Payment Method</p>

              <p className="mt-1 text-sm text-muted-foreground">
                {order.paymentMethod === "cod"
                  ? "Cash on Delivery"
                  : "Online Payment"}
              </p>
            </div>

            <span className="rounded-full bg-secondary px-3 py-1 text-xs font-medium text-foreground">
              {order.paymentMethod === "cod" ? "Pay on Delivery" : "Online"}
            </span>
          </CardContent>
        </Card>
      </div>

      {/* Actions */}
      <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
        <Button onClick={() => router.push("/shop")}>Continue Shopping</Button>

        <Button variant="outline" onClick={() => router.push("/")}>
          Back to Home
        </Button>
      </div>
    </section>
  );
}
