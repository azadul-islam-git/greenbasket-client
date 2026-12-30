import { Suspense } from "react";

import OrderConfirmation from "@/features/checkout/components/order-confirmation";

export default function OrderSuccessPage() {
  return (
    <Suspense
      fallback={
        <section className="container mx-auto px-4 py-20 text-center">
          <div className="mx-auto size-10 animate-spin rounded-full border-4 border-primary/20 border-t-primary" />
          <p className="mt-4 text-muted-foreground">Loading your order...</p>
        </section>
      }
    >
      <OrderConfirmation />
    </Suspense>
  );
}
