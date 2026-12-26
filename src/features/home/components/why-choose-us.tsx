"use client";

import {
  Leaf,
  Truck,
  ShieldCheck,
  Headset,
  Wallet,
  ShoppingBasket,
} from "lucide-react";
import { motion } from "motion/react";

const benefits = [
  {
    id: 1,
    icon: Leaf,
    title: "Fresh & Quality Products",
    description:
      "We bring you carefully selected groceries to help keep your kitchen fresh and your family happy.",
  },
  {
    id: 2,
    icon: Truck,
    title: "Convenient Home Delivery",
    description:
      "Get your grocery essentials delivered straight to your doorstep without the hassle.",
  },
  {
    id: 3,
    icon: ShieldCheck,
    title: "Trusted Store Managers",
    description:
      "Shop confidently with products managed by dedicated store managers.",
  },
  {
    id: 4,
    icon: Wallet,
    title: "Great Value for Money",
    description:
      "Enjoy competitive prices and special offers on everyday grocery essentials.",
  },
  {
    id: 5,
    icon: ShoppingBasket,
    title: "Easy Shopping Experience",
    description:
      "Browse products, manage your basket, and place orders through a simple shopping experience.",
  },
  {
    id: 6,
    icon: Headset,
    title: "Helpful Customer Support",
    description:
      "We're here to make your grocery shopping experience smooth and convenient.",
  },
];

export default function WhyChooseUs() {
  return (
    <section className="bg-secondary/30 px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
      <div className="mx-auto max-w-7xl">
        {/* Section Heading */}
        <div className="mx-auto mb-12 max-w-2xl text-center">
          <p className="text-xs font-bold tracking-[0.18em] text-primary">
            THE GREENBASKET DIFFERENCE
          </p>

          <h2 className="mt-3 font-heading text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            Why Choose GreenBasket?
          </h2>

          <p className="mt-4 text-sm leading-7 text-muted-foreground sm:text-base">
            We make grocery shopping simpler with quality products, convenient
            delivery, and a shopping experience you can rely on.
          </p>
        </div>

        {/* Benefits Grid */}
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {benefits.map((benefit, index) => {
            const Icon = benefit.icon;

            return (
              <motion.div
                key={benefit.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.45, delay: index * 0.08 }}
                className="group rounded-2xl border border-border bg-background p-6 transition-all duration-300 hover:-translate-y-1 hover:border-primary/20 hover:shadow-lg sm:p-7"
              >
                <div className="flex size-12 items-center justify-center rounded-xl bg-secondary text-primary transition-colors duration-300 group-hover:bg-primary group-hover:text-white">
                  <Icon className="size-6" />
                </div>

                <h3 className="mt-5 font-heading text-lg font-bold text-foreground">
                  {benefit.title}
                </h3>

                <p className="mt-3 text-sm leading-7 text-muted-foreground">
                  {benefit.description}
                </p>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
