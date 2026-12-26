"use client";

import Link from "next/link";
import { motion } from "motion/react";
import { Search, ShoppingBasket, Truck, Leaf } from "lucide-react";

const steps = [
  {
    id: 1,
    icon: Search,
    title: "Browse Groceries",
    description:
      "Explore a wide range of fresh groceries and find everything your home needs.",
  },
  {
    id: 2,
    icon: ShoppingBasket,
    title: "Add to Your Basket",
    description:
      "Choose your favorite products, add them to your basket, and place your order.",
  },
  {
    id: 3,
    icon: Truck,
    title: "Enjoy Home Delivery",
    description:
      "Sit back and get your grocery essentials delivered right to your doorstep.",
  },
];

export default function HowItWorks() {
  return (
    <section className="px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
      <div className="mx-auto max-w-7xl">
        {/* Section Heading */}
        <div className="mx-auto mb-14 max-w-2xl text-center">
          <p className="text-xs font-bold tracking-[0.18em] text-primary">
            SIMPLE & CONVENIENT
          </p>

          <h2 className="mt-3 font-heading text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            How It Works
          </h2>

          <p className="mt-4 text-sm leading-7 text-muted-foreground sm:text-base">
            Getting your groceries has never been easier. Just follow three
            simple steps and let GreenBasket take care of the rest.
          </p>
        </div>

        {/* Steps */}
        <div className="relative grid gap-10 md:grid-cols-3 md:gap-8">
          {/* Connecting Line */}
          <div className="absolute left-[16.66%] right-[16.66%] top-10 hidden border-t-2 border-dashed border-primary/20 md:block" />

          {steps.map((step, index) => {
            const Icon = step.icon;

            return (
              <motion.div
                key={step.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.45, delay: index * 0.12 }}
                className="relative z-10 flex flex-col items-center text-center"
              >
                <div className="relative flex size-20 items-center justify-center rounded-full border-4 border-background bg-secondary text-primary shadow-sm transition-all duration-300 hover:scale-105 hover:bg-primary hover:text-white">
                  <Icon className="size-8" />

                  <span className="absolute -right-1 -top-1 flex size-7 items-center justify-center rounded-full bg-accent text-xs font-bold text-accent-foreground">
                    {step.id}
                  </span>
                </div>

                <h3 className="mt-6 font-heading text-lg font-bold text-foreground">
                  {step.title}
                </h3>

                <p className="mt-3 max-w-xs text-sm leading-7 text-muted-foreground">
                  {step.description}
                </p>
              </motion.div>
            );
          })}
        </div>

        {/* Call to Action */}
        <div className="mt-14 flex justify-center">
          <Link
            href="/shop"
            className="group inline-flex h-14 items-center gap-5 rounded-full bg-linear-to-br from-[#12935C] to-[#064A32] pl-8 pr-1.5 text-base font-semibold text-white shadow-lg shadow-[#064A32]/25 ring-1 ring-inset ring-white/15 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-xl hover:shadow-[#064A32]/35 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#16A362] active:translate-y-0 active:scale-[0.98] motion-reduce:transform-none motion-reduce:transition-none"
          >
            <span className="transition-[letter-spacing] duration-300 group-hover:tracking-wide">
              Start Shopping
            </span>

            <span
              aria-hidden="true"
              className="relative grid size-11 place-items-center overflow-hidden rounded-full bg-[#B9F238] text-[#064A32]"
            >
              {/* Falling leaves */}
              <Leaf className="absolute -top-4 left-3 size-3 fill-current transition-all duration-500 ease-in group-hover:top-2 group-hover:rotate-45 group-focus-visible:top-2 motion-reduce:hidden" />
              <Leaf className="absolute -top-4 right-3 size-3 fill-current transition-all delay-150 duration-500 ease-in group-hover:top-1.5 group-hover:-rotate-45 group-focus-visible:top-1.5 motion-reduce:hidden" />

              <ShoppingBasket className="size-5 transition-transform delay-300 duration-300 group-hover:translate-y-1 group-hover:scale-110 group-focus-visible:translate-y-1 motion-reduce:transform-none" />
            </span>
          </Link>
        </div>
      </div>
    </section>
  );
}
