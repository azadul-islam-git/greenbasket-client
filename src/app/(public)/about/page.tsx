import type { Metadata } from "next";
import Link from "next/link";
import {
  Heart,
  Leaf,
  ShieldCheck,
  ShoppingBasket,
  Store,
  Truck,
  Users,
} from "lucide-react";

import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "About Us",
  description:
    "Learn how GreenBasket connects local grocery stores with customers for fresh, convenient shopping.",
};

const values = [
  {
    title: "Freshness first",
    description:
      "We work with local stores so every basket is packed with quality groceries and everyday essentials.",
    icon: Leaf,
  },
  {
    title: "Trusted local stores",
    description:
      "GreenBasket helps neighborhood grocery sellers reach more customers with a simple digital storefront.",
    icon: Store,
  },
  {
    title: "Secure shopping",
    description:
      "Protected accounts and safe Cash on Delivery or Stripe online payments keep every order simple.",
    icon: ShieldCheck,
  },
  {
    title: "Built for the community",
    description:
      "Customers, store managers, and our team work together to make grocery shopping easier for everyone.",
    icon: Users,
  },
];

const steps = [
  {
    title: "Browse and compare",
    description:
      "Explore products across categories, search for what you need, and check real reviews from customers.",
    icon: ShoppingBasket,
  },
  {
    title: "Order your way",
    description:
      "Choose Cash on Delivery or pay securely online with Stripe, then track your order from pending to delivery.",
    icon: Heart,
  },
  {
    title: "Get it delivered",
    description:
      "Local store managers prepare your order, and you receive fresh groceries at your doorstep.",
    icon: Truck,
  },
];

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-background">
      <section className="bg-linear-to-br from-[#E9FBD0] via-background to-[#CFF5DF]">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
          <div className="max-w-3xl">
            <p className="text-sm font-semibold uppercase tracking-wider text-primary">
              About GreenBasket
            </p>

            <h1 className="mt-3 font-heading text-4xl font-bold tracking-tight text-foreground sm:text-5xl">
              Fresh groceries, closer to your home.
            </h1>

            <p className="mt-5 text-base leading-8 text-muted-foreground sm:text-lg">
              GreenBasket is a grocery marketplace that connects customers with
              trusted local stores. Browse products, compare offers, pay
              securely, and get everyday essentials delivered with ease.
            </p>

            <div className="mt-8 flex flex-wrap gap-3">
              <Button
                className="h-11 rounded-full px-6"
                nativeButton={false}
                render={<Link href="/shop" />}
              >
                Start Shopping
              </Button>

              <Button
                variant="outline"
                className="h-11 rounded-full px-6"
                nativeButton={false}
                render={<Link href="/stores" />}
              >
                Browse Stores
              </Button>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="text-sm font-semibold uppercase tracking-wider text-primary">
            What we value
          </p>

          <h2 className="mt-2 font-heading text-3xl font-bold text-foreground">
            Built around fresh food and local sellers
          </h2>
        </div>

        <div className="mt-8 grid gap-5 sm:grid-cols-2">
          {values.map((value) => {
            const Icon = value.icon;

            return (
              <div
                key={value.title}
                className="rounded-3xl border border-border bg-card p-6"
              >
                <div className="flex size-11 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                  <Icon className="size-5" />
                </div>

                <h3 className="mt-4 text-lg font-semibold text-foreground">
                  {value.title}
                </h3>

                <p className="mt-2 text-sm leading-6 text-muted-foreground">
                  {value.description}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      <section className="border-t border-border bg-secondary/30">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-sm font-semibold uppercase tracking-wider text-primary">
              How it works
            </p>

            <h2 className="mt-2 font-heading text-3xl font-bold text-foreground">
              Groceries in three simple steps
            </h2>
          </div>

          <div className="mt-8 grid gap-5 md:grid-cols-3">
            {steps.map((step, index) => {
              const Icon = step.icon;

              return (
                <div
                  key={step.title}
                  className="rounded-3xl border border-border bg-background p-6"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex size-11 items-center justify-center rounded-2xl bg-primary text-primary-foreground">
                      <Icon className="size-5" />
                    </div>

                    <span className="text-sm font-bold text-muted-foreground">
                      0{index + 1}
                    </span>
                  </div>

                  <h3 className="mt-4 text-lg font-semibold text-foreground">
                    {step.title}
                  </h3>

                  <p className="mt-2 text-sm leading-6 text-muted-foreground">
                    {step.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
