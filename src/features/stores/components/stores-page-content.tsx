"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import {
  AlertCircle,
  MapPin,
  Package,
  Phone,
  RefreshCw,
  Store,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  getPublicStores,
  type PublicStore,
} from "@/features/stores/services/store-api";

function formatAddress(address?: PublicStore["address"]) {
  if (!address) return "";

  return [address.street, address.city, address.postalCode]
    .filter(Boolean)
    .join(", ");
}

export default function StoresPageContent() {
  const [stores, setStores] = useState<PublicStore[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let isMounted = true;

    async function loadStores() {
      try {
        const data = await getPublicStores();

        if (!isMounted) return;

        setStores(data);
        setError("");
      } catch (error) {
        if (!isMounted) return;

        setError(
          error instanceof Error ? error.message : "Failed to retrieve stores.",
        );
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    loadStores();

    return () => {
      isMounted = false;
    };
  }, [reloadKey]);

  const handleRetry = () => {
    setIsLoading(true);
    setError("");
    setReloadKey((current) => current + 1);
  };

  return (
    <section className="min-h-screen bg-background">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="text-sm font-semibold uppercase tracking-wider text-primary">
            Local partners
          </p>

          <h1 className="mt-2 font-heading text-3xl font-bold text-foreground sm:text-4xl">
            Stores on GreenBasket
          </h1>

          <p className="mt-3 text-sm leading-7 text-muted-foreground">
            Discover the grocery stores and trusted local sellers that bring
            fresh products to your basket.
          </p>
        </div>

        {isLoading ? (
          <StoresSkeleton />
        ) : error ? (
          <div className="mt-10 flex flex-col items-center rounded-3xl border border-destructive/30 bg-destructive/5 px-6 py-16 text-center">
            <AlertCircle className="size-9 text-destructive" />

            <h2 className="mt-4 text-lg font-semibold text-foreground">
              Unable to load stores
            </h2>

            <p className="mt-2 max-w-md text-sm text-muted-foreground">
              {error}
            </p>

            <Button
              type="button"
              onClick={handleRetry}
              className="mt-6 rounded-full"
            >
              <RefreshCw className="mr-2 size-4" />
              Try Again
            </Button>
          </div>
        ) : stores.length === 0 ? (
          <div className="mt-10 flex flex-col items-center rounded-3xl border border-dashed border-border bg-secondary/30 px-6 py-16 text-center">
            <div className="flex size-16 items-center justify-center rounded-full bg-secondary text-primary">
              <Store className="size-7" />
            </div>

            <h2 className="mt-5 text-xl font-bold text-foreground">
              No stores available yet
            </h2>

            <p className="mt-2 max-w-md text-sm text-muted-foreground">
              Active stores will appear here as soon as they join GreenBasket.
            </p>

            <Button
              className="mt-6 rounded-full"
              nativeButton={false}
              render={<Link href="/shop" />}
            >
              Browse Products
            </Button>
          </div>
        ) : (
          <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {stores.map((store) => {
              const address = formatAddress(store.address);

              return (
                <article
                  key={store._id}
                  className="overflow-hidden rounded-3xl border border-border bg-card transition-all duration-300 hover:-translate-y-1 hover:shadow-lg"
                >
                  <div className="relative aspect-video bg-secondary">
                    {store.image ? (
                      <Image
                        src={store.image}
                        alt={store.name}
                        fill
                        sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
                        className="object-cover"
                      />
                    ) : (
                      <div className="flex size-full items-center justify-center bg-linear-to-br from-[#E9FBD0] to-[#CFF5DF] text-[#064A32]">
                        <Store className="size-12" />
                      </div>
                    )}

                    <span className="absolute left-4 top-4 inline-flex items-center gap-1.5 rounded-full bg-background/95 px-3 py-1 text-xs font-semibold text-primary shadow-sm">
                      <Package className="size-3.5" />
                      {store.productCount}{" "}
                      {store.productCount === 1 ? "product" : "products"}
                    </span>
                  </div>

                  <div className="space-y-3 p-5">
                    <h2 className="font-heading text-xl font-bold text-foreground">
                      {store.name}
                    </h2>

                    <p className="line-clamp-3 text-sm leading-6 text-muted-foreground">
                      {store.description ||
                        "Fresh groceries from a local store."}
                    </p>

                    <div className="space-y-2 pt-1 text-sm text-muted-foreground">
                      {address && (
                        <p className="flex items-start gap-2">
                          <MapPin className="mt-0.5 size-4 shrink-0 text-primary" />
                          <span>{address}</span>
                        </p>
                      )}

                      {store.phone && (
                        <p className="flex items-center gap-2">
                          <Phone className="size-4 shrink-0 text-primary" />
                          <span>{store.phone}</span>
                        </p>
                      )}
                    </div>

                    <Button
                      className="mt-2 w-full rounded-full"
                      nativeButton={false}
                      render={
                        <Link
                          href={`/shop?storeId=${encodeURIComponent(store._id)}&storeName=${encodeURIComponent(store.name)}`}
                        />
                      }
                    >
                      Browse Products
                    </Button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}

function StoresSkeleton() {
  return (
    <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: 6 }).map((_, index) => (
        <div
          key={index}
          className="overflow-hidden rounded-3xl border border-border bg-card"
        >
          <Skeleton className="aspect-video w-full rounded-none" />

          <div className="space-y-3 p-5">
            <Skeleton className="h-6 w-2/3" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-5/6" />
            <Skeleton className="h-4 w-1/2" />
          </div>
        </div>
      ))}
    </div>
  );
}
