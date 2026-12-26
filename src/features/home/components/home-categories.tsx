"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { motion } from "motion/react";

import { homeCategories } from "../data/categories";

export default function HomeCategories() {
  return (
    <section className="px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
      <div className="mx-auto max-w-7xl">
        {/* Section Heading */}
        <div className="mb-10 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-bold tracking-[0.18em] text-primary">
              EXPLORE OUR COLLECTION
            </p>
            <h2 className="mt-3 font-heading text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
              Shop by Category
            </h2>
            <p className="mt-3 max-w-xl text-sm leading-7 text-muted-foreground sm:text-base">
              Find everything you need for your kitchen, all in one place.
            </p>
          </div>

          <Link
            href="/shop"
            className="group inline-flex w-fit items-center gap-2.5 text-sm font-semibold text-primary"
          >
            View All Products
            <span className="grid size-8 place-items-center rounded-full bg-primary text-primary-foreground transition-colors duration-200 group-hover:bg-accent group-hover:text-accent-foreground">
              <ArrowUpRight className="size-4 transition-transform duration-200 group-hover:rotate-45" />
            </span>
          </Link>
        </div>

        {/* Category Grid */}
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
          {homeCategories.map((category, index) => (
            <motion.div
              key={category.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.45, delay: index * 0.08 }}
            >
              <Link
                href={category.href}
                className="group block h-full rounded-2xl border border-border bg-card p-3 transition-all duration-300 hover:-translate-y-1 hover:border-primary/20 hover:shadow-lg sm:p-4"
              >
                <div className="relative aspect-square overflow-hidden rounded-xl bg-secondary">
                  <Image
                    src={category.image}
                    alt={category.name}
                    fill
                    sizes="(max-width: 640px) 45vw, (max-width: 1024px) 28vw, 16vw"
                    className="object-cover transition-transform duration-500 group-hover:scale-110"
                  />
                </div>

                <div className="mt-4">
                  <h3 className="text-sm font-bold leading-snug text-foreground transition-colors group-hover:text-primary sm:text-base">
                    {category.name}
                  </h3>
                  <p className="mt-1.5 text-xs leading-5 text-muted-foreground">
                    {category.description}
                  </p>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
