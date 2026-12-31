"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import {
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  MessageSquare,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import StarRating from "@/features/reviews/components/star-rating";
import { getAllReviews } from "@/features/reviews/services/review-api";
import type {
  PublicReview,
  ReviewsPagination,
} from "@/features/reviews/types/review";

const PAGE_LIMIT = 9;

function formatDate(value: string) {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "";

  return date.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

function getInitials(name?: string) {
  const value = name?.trim() || "Customer";

  return value
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");
}

export default function ReviewsPageContent() {
  const [reviews, setReviews] = useState<PublicReview[]>([]);
  const [pagination, setPagination] = useState<ReviewsPagination | null>(null);
  const [page, setPage] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  const loadReviews = useCallback(async (targetPage: number) => {
    try {
      setIsLoading(true);
      setError("");

      const data = await getAllReviews({
        page: targetPage,
        limit: PAGE_LIMIT,
      });

      setReviews(data.reviews);
      setPagination(data.pagination);
    } catch (error) {
      setError(
        error instanceof Error ? error.message : "Failed to retrieve reviews.",
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    let isMounted = true;

    async function fetchReviews() {
      try {
        setIsLoading(true);
        setError("");

        const data = await getAllReviews({
          page,
          limit: PAGE_LIMIT,
        });

        if (!isMounted) return;

        setReviews(data.reviews);
        setPagination(data.pagination);
      } catch (error) {
        if (!isMounted) return;

        setError(
          error instanceof Error
            ? error.message
            : "Failed to retrieve reviews.",
        );
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    fetchReviews();

    return () => {
      isMounted = false;
    };
  }, [page]);

  const totalPages = pagination?.totalPages || 0;
  const totalReviews = pagination?.totalReviews || 0;

  return (
    <section className="min-h-screen bg-background">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="text-sm font-semibold uppercase tracking-wider text-primary">
            Verified feedback
          </p>

          <h1 className="mt-2 font-heading text-3xl font-bold text-foreground sm:text-4xl">
            Product Reviews
          </h1>

          <p className="mt-3 text-sm leading-7 text-muted-foreground">
            See what customers are saying about products from GreenBasket
            stores. Only customers who have purchased a product can leave a
            review.
          </p>
        </div>

        {isLoading ? (
          <ReviewsSkeleton />
        ) : error ? (
          <div className="mt-10 flex flex-col items-center rounded-3xl border border-destructive/30 bg-destructive/5 px-6 py-16 text-center">
            <AlertCircle className="size-9 text-destructive" />

            <h2 className="mt-4 text-lg font-semibold text-foreground">
              Unable to load reviews
            </h2>

            <p className="mt-2 max-w-md text-sm text-muted-foreground">
              {error}
            </p>

            <Button
              type="button"
              onClick={() => void loadReviews(page)}
              className="mt-6 rounded-full"
            >
              Try Again
            </Button>
          </div>
        ) : reviews.length === 0 ? (
          <div className="mt-10 flex flex-col items-center rounded-3xl border border-dashed border-border bg-secondary/30 px-6 py-16 text-center">
            <div className="flex size-16 items-center justify-center rounded-full bg-secondary text-primary">
              <MessageSquare className="size-7" />
            </div>

            <h2 className="mt-5 text-xl font-bold text-foreground">
              No reviews yet
            </h2>

            <p className="mt-2 max-w-md text-sm text-muted-foreground">
              Reviews will appear here once customers rate products they have
              purchased.
            </p>

            <Button
              className="mt-6 rounded-full"
              nativeButton={false}
              render={<Link href="/shop" />}
            >
              Explore Shop
            </Button>
          </div>
        ) : (
          <>
            <p className="mt-6 text-sm text-muted-foreground">
              Showing {reviews.length} of {totalReviews}{" "}
              {totalReviews === 1 ? "review" : "reviews"}
            </p>

            <div className="mt-5 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {reviews.map((review) => (
                <article
                  key={review._id}
                  className="flex flex-col rounded-2xl border border-border bg-card p-5"
                >
                  <Link
                    href={`/shop/${review.productId}`}
                    className="flex items-center gap-3 rounded-xl transition-colors hover:bg-secondary/50"
                  >
                    <div className="relative size-14 shrink-0 overflow-hidden rounded-xl bg-secondary">
                      {review.productImage ? (
                        <Image
                          src={review.productImage}
                          alt={review.productName}
                          fill
                          sizes="56px"
                          className="object-cover"
                        />
                      ) : null}
                    </div>

                    <div className="min-w-0">
                      <p className="line-clamp-1 text-sm font-semibold text-foreground">
                        {review.productName}
                      </p>
                      <p className="mt-0.5 text-xs text-muted-foreground">
                        {review.productCategory}
                      </p>
                    </div>
                  </Link>

                  <div className="mt-4 flex items-center gap-2">
                    <StarRating rating={review.rating} size="sm" />
                    <span className="text-xs text-muted-foreground">
                      {formatDate(review.createdAt)}
                    </span>
                  </div>

                  <p className="mt-3 flex-1 whitespace-pre-line text-sm leading-6 text-muted-foreground">
                    {review.comment}
                  </p>

                  <div className="mt-4 flex items-center gap-2 border-t border-border pt-4">
                    <div className="flex size-8 items-center justify-center rounded-full bg-[#DDF3D5] text-[10px] font-semibold text-[#064A32]">
                      {getInitials(review.userName)}
                    </div>

                    <span className="text-xs font-medium text-foreground">
                      {review.userName || "GreenBasket Customer"}
                    </span>
                  </div>
                </article>
              ))}
            </div>

            {totalPages > 1 && (
              <div className="mt-10 flex items-center justify-center gap-3">
                <Button
                  type="button"
                  variant="outline"
                  className="rounded-full"
                  disabled={page <= 1}
                  onClick={() => setPage((current) => Math.max(1, current - 1))}
                >
                  <ChevronLeft className="size-4" />
                  Previous
                </Button>

                <span className="text-sm font-medium text-muted-foreground">
                  Page {page} of {totalPages}
                </span>

                <Button
                  type="button"
                  variant="outline"
                  className="rounded-full"
                  disabled={page >= totalPages}
                  onClick={() =>
                    setPage((current) => Math.min(totalPages, current + 1))
                  }
                >
                  Next
                  <ChevronRight className="size-4" />
                </Button>
              </div>
            )}
          </>
        )}
      </div>
    </section>
  );
}

function ReviewsSkeleton() {
  return (
    <div className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: 6 }).map((_, index) => (
        <div
          key={index}
          className="rounded-2xl border border-border bg-card p-5"
        >
          <div className="flex items-center gap-3">
            <Skeleton className="size-14 rounded-xl" />
            <div className="flex-1 space-y-2">
              <Skeleton className="h-4 w-3/4" />
              <Skeleton className="h-3 w-1/3" />
            </div>
          </div>

          <Skeleton className="mt-4 h-4 w-24" />
          <Skeleton className="mt-3 h-4 w-full" />
          <Skeleton className="mt-2 h-4 w-5/6" />
          <Skeleton className="mt-4 h-8 w-32" />
        </div>
      ))}
    </div>
  );
}
