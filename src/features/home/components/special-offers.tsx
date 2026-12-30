"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, Tag } from "lucide-react";
import { motion } from "motion/react";

import { Skeleton } from "@/components/ui/skeleton";
import ProductCard from "@/features/products/components/product-card";
import { getPublicProducts } from "@/features/products/services/product-api";
import type { PublicProduct } from "@/features/products/types/product";

export default function SpecialOffers() {
  const [products, setProducts] = useState<PublicProduct[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let isMounted = true;

    async function loadOffers() {
      try {
        const result = await getPublicProducts({
          page: 1,
          limit: 3,
          offers: true,
          sort: "discount",
        });

        if (isMounted) {
          setProducts(result.products);
        }
      } catch (error) {
        if (isMounted) {
          setError(
            error instanceof Error
              ? error.message
              : "Failed to retrieve special offers.",
          );
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    loadOffers();

    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <section className="px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
      <div className="mx-auto max-w-7xl">
        {/* Section Heading */}
        <div className="mb-10 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-accent/15 px-3 py-1.5 text-xs font-bold text-foreground">
              <Tag className="size-3.5 text-accent" />
              LIMITED-TIME DEALS
            </div>

            <h2 className="font-heading text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
              Special Offers
            </h2>

            <p className="mt-3 max-w-xl text-sm leading-7 text-muted-foreground sm:text-base">
              Enjoy great savings on selected grocery essentials. Fresh quality
              and better value, all in one basket.
            </p>
          </div>

          <Link
            href="/shop?offers=true"
            className="group inline-flex w-fit items-center gap-2.5 text-sm font-semibold text-primary"
          >
            View All Offers
            <span className="grid size-8 place-items-center rounded-full bg-primary text-primary-foreground transition-colors duration-200 group-hover:bg-accent group-hover:text-accent-foreground">
              <ArrowUpRight className="size-4 transition-transform duration-200 group-hover:rotate-45" />
            </span>
          </Link>
        </div>

        {/* Offers Banner */}
        <div className="mb-8 overflow-hidden rounded-2xl bg-primary px-6 py-7 text-white sm:px-10 sm:py-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-xs font-bold tracking-[0.16em] text-[#F4BD61]">
                GOOD FOOD. GREAT SAVINGS.
              </p>

              <h3 className="mt-2 font-heading text-2xl font-bold sm:text-3xl">
                More Freshness, Less Spending
              </h3>

              <p className="mt-2 text-sm leading-6 text-white/75">
                Explore selected products at special prices.
              </p>
            </div>

            <Link
              href="/shop?offers=true"
              className="inline-flex w-fit shrink-0 items-center gap-2 rounded-full bg-[#E9A83A] px-6 py-3 text-sm font-bold text-[#26382D] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#F4BD61] hover:shadow-lg"
            >
              Shop Deals
              <ArrowRight className="size-4" />
            </Link>
          </div>
        </div>

        {/* Offer Products */}
        {isLoading ? (
          <div className="grid grid-cols-2 gap-4 sm:gap-5 lg:grid-cols-3">
            {Array.from({ length: 3 }).map((_, index) => (
              <div
                key={index}
                className="overflow-hidden rounded-2xl border border-border bg-card"
              >
                <Skeleton className="aspect-square w-full rounded-none" />
                <div className="space-y-3 p-4">
                  <Skeleton className="h-4 w-3/4" />
                  <Skeleton className="h-3 w-1/2" />
                  <Skeleton className="h-8 w-full" />
                </div>
              </div>
            ))}
          </div>
        ) : error ? (
          <div className="rounded-2xl border border-dashed border-border py-10 text-center">
            <p className="text-sm text-destructive">{error}</p>
          </div>
        ) : products.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-border py-10 text-center">
            <p className="text-sm text-muted-foreground">
              No special offers available right now.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-4 sm:gap-5 lg:grid-cols-3">
            {products.map((product, index) => (
              <motion.div
                key={product._id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.45, delay: index * 0.08 }}
              >
                <ProductCard product={product} />
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
