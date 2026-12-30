"use client";

import Link from "next/link";
import {
  useCallback,
  useEffect,
  useState,
  type FormEvent,
} from "react";
import { toast } from "sonner";
import { AlertCircle, Pencil, Star, Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import StarRating from "@/features/reviews/components/star-rating";
import {
  createReview,
  deleteReview,
  getProductReviews,
  getReviewEligibility,
  updateReview,
} from "@/features/reviews/services/review-api";
import type {
  ProductReviewSummary,
  ReviewEligibility,
} from "@/features/reviews/types/review";
import { authClient } from "@/lib/auth-client";
import { cn } from "@/lib/utils";

interface ProductReviewsProps {
  productId: string;
}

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

export default function ProductReviews({ productId }: ProductReviewsProps) {
  const { data: session, isPending } = authClient.useSession();
  const user = session?.user;
  const isCustomer = user?.role === "normal_user";

  const [summary, setSummary] = useState<ProductReviewSummary | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  const [eligibility, setEligibility] = useState<ReviewEligibility | null>(
    null,
  );
  const [eligibilityLoading, setEligibilityLoading] = useState(false);

  const [rating, setRating] = useState(0);
  const [hoveredRating, setHoveredRating] = useState(0);
  const [comment, setComment] = useState("");
  const [isEditing, setIsEditing] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const loadReviews = useCallback(async () => {
    try {
      setIsLoading(true);
      setError("");

      const data = await getProductReviews(productId);

      setSummary(data);
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Failed to retrieve product reviews.",
      );
    } finally {
      setIsLoading(false);
    }
  }, [productId]);

  const loadEligibility = useCallback(async () => {
    if (!isCustomer) {
      setEligibility(null);
      return;
    }

    try {
      setEligibilityLoading(true);

      const data = await getReviewEligibility(productId);

      setEligibility(data);
    } catch {
      setEligibility(null);
    } finally {
      setEligibilityLoading(false);
    }
  }, [isCustomer, productId]);

  useEffect(() => {
    let isMounted = true;

    async function fetchReviews() {
      try {
        const data = await getProductReviews(productId);

        if (!isMounted) return;

        setSummary(data);
        setError("");
      } catch (error) {
        if (!isMounted) return;

        setError(
          error instanceof Error
            ? error.message
            : "Failed to retrieve product reviews.",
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
  }, [productId]);

  useEffect(() => {
    if (isPending) return;

    let isMounted = true;

    async function fetchEligibility() {
      setIsEditing(false);
      setRating(0);
      setComment("");

      if (!isCustomer) {
        setEligibility(null);
        return;
      }

      try {
        setEligibilityLoading(true);

        const data = await getReviewEligibility(productId);

        if (isMounted) {
          setEligibility(data);
        }
      } catch {
        if (isMounted) {
          setEligibility(null);
        }
      } finally {
        if (isMounted) {
          setEligibilityLoading(false);
        }
      }
    }

    fetchEligibility();

    return () => {
      isMounted = false;
    };
  }, [isPending, isCustomer, productId, user?.id]);

  const resetForm = () => {
    setRating(0);
    setHoveredRating(0);
    setComment("");
    setIsEditing(false);
  };

  const startEditing = () => {
    const existing = eligibility?.review;

    if (!existing) return;

    setRating(existing.rating);
    setComment(existing.comment);
    setIsEditing(true);
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();

    if (rating < 1 || rating > 5) {
      toast.error("Please select a rating from 1 to 5 stars.");
      return;
    }

    if (comment.trim().length < 2) {
      toast.error("Please write a short review comment.");
      return;
    }

    if (comment.trim().length > 500) {
      toast.error("Review comment cannot exceed 500 characters.");
      return;
    }

    try {
      setSubmitting(true);

      const existing = eligibility?.review;

      if (isEditing && existing) {
        await updateReview(existing._id, {
          rating,
          comment: comment.trim(),
        });
        toast.success("Review updated successfully.");
      } else {
        await createReview(productId, {
          rating,
          comment: comment.trim(),
        });
        toast.success("Review submitted successfully.");
      }

      resetForm();
      await Promise.all([loadReviews(), loadEligibility()]);
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Failed to submit review.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    const existing = eligibility?.review;

    if (!existing) return;

    const confirmed = window.confirm(
      "Are you sure you want to delete your review?",
    );

    if (!confirmed) return;

    try {
      await deleteReview(existing._id);
      toast.success("Review deleted successfully.");
      resetForm();
      await Promise.all([loadReviews(), loadEligibility()]);
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Failed to delete review.",
      );
    }
  };

  const reviews = summary?.reviews || [];
  const averageRating = summary?.averageRating || 0;
  const reviewCount = summary?.reviewCount || 0;

  const canShowForm =
    isCustomer &&
    eligibility?.hasPurchased &&
    (!eligibility.hasReviewed || isEditing);

  return (
    <section className="mt-16 border-t border-border pt-10">
      <div className="flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h2 className="font-heading text-2xl font-bold text-foreground">
            Customer Reviews
          </h2>

          <p className="mt-2 text-sm text-muted-foreground">
            Ratings and reviews from verified GreenBasket customers.
          </p>
        </div>

        {summary && reviewCount > 0 && (
          <div className="flex items-center gap-4 rounded-2xl border border-border bg-secondary/40 px-5 py-4">
            <div className="text-center">
              <p className="text-3xl font-bold text-foreground">
                {averageRating.toFixed(1)}
              </p>
              <p className="text-xs text-muted-foreground">out of 5</p>
            </div>

            <div>
              <StarRating rating={averageRating} size="md" />
              <p className="mt-1 text-xs text-muted-foreground">
                Based on {reviewCount}{" "}
                {reviewCount === 1 ? "review" : "reviews"}
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Review form area */}
      <div className="mt-6">
        {isPending ? (
          <Skeleton className="h-20 w-full rounded-2xl" />
        ) : !user ? (
          <div className="rounded-2xl border border-border bg-secondary/30 px-5 py-4 text-sm text-muted-foreground">
            <Link
              href={`/login?callbackURL=${encodeURIComponent(`/shop/${productId}`)}`}
              className="font-semibold text-primary hover:underline"
            >
              Sign in
            </Link>{" "}
            as a customer to review products you have purchased.
          </div>
        ) : !isCustomer ? (
          <div className="rounded-2xl border border-border bg-secondary/30 px-5 py-4 text-sm text-muted-foreground">
            Only customer accounts can write product reviews.
          </div>
        ) : eligibilityLoading ? (
          <Skeleton className="h-20 w-full rounded-2xl" />
        ) : eligibility?.hasPurchased ? (
          <>
            {eligibility.hasReviewed && !isEditing && (
              <div className="flex flex-col gap-3 rounded-2xl border border-primary/20 bg-primary/5 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-sm font-medium text-foreground">
                  You have reviewed this product.
                </p>

                <div className="flex items-center gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="rounded-full"
                    onClick={startEditing}
                  >
                    <Pencil className="size-3.5" />
                    Edit Review
                  </Button>

                  <Button
                    type="button"
                    variant="destructive"
                    size="sm"
                    className="rounded-full"
                    onClick={() => void handleDelete()}
                  >
                    <Trash2 className="size-3.5" />
                    Delete
                  </Button>
                </div>
              </div>
            )}

            {canShowForm && (
              <form
                onSubmit={handleSubmit}
                className="rounded-3xl border border-border bg-card p-5 sm:p-6"
              >
                <div className="flex items-center justify-between gap-3">
                  <h3 className="text-base font-semibold text-foreground">
                    {isEditing ? "Edit Your Review" : "Write a Review"}
                  </h3>

                  {isEditing && (
                    <button
                      type="button"
                      onClick={resetForm}
                      className="text-xs font-medium text-muted-foreground hover:text-foreground"
                    >
                      Cancel editing
                    </button>
                  )}
                </div>

                <div className="mt-4">
                  <p className="mb-2 text-sm font-medium text-foreground">
                    Your Rating
                  </p>

                  <div className="flex items-center gap-1">
                    {[1, 2, 3, 4, 5].map((value) => {
                      const active =
                        value <= (hoveredRating || rating);

                      return (
                        <button
                          key={value}
                          type="button"
                          aria-label={`Rate ${value} out of 5 stars`}
                          onClick={() => setRating(value)}
                          onMouseEnter={() => setHoveredRating(value)}
                          onMouseLeave={() => setHoveredRating(0)}
                          className="rounded p-0.5 transition-transform hover:scale-110"
                        >
                          <Star
                            className={cn(
                              "size-7",
                              active
                                ? "fill-amber-400 text-amber-400"
                                : "fill-transparent text-muted-foreground/40",
                            )}
                          />
                        </button>
                      );
                    })}

                    {rating > 0 && (
                      <span className="ml-2 text-sm font-medium text-muted-foreground">
                        {rating}/5
                      </span>
                    )}
                  </div>
                </div>

                <div className="mt-4">
                  <label
                    htmlFor={`review-comment-${productId}`}
                    className="mb-2 block text-sm font-medium text-foreground"
                  >
                    Your Review
                  </label>

                  <Textarea
                    id={`review-comment-${productId}`}
                    value={comment}
                    onChange={(event) => setComment(event.target.value)}
                    placeholder="Share your experience with this product..."
                    maxLength={500}
                    rows={4}
                    className="rounded-2xl"
                  />

                  <p className="mt-1 text-right text-xs text-muted-foreground">
                    {comment.length}/500
                  </p>
                </div>

                <Button
                  type="submit"
                  disabled={submitting}
                  className="mt-4 rounded-full px-6"
                >
                  {submitting
                    ? "Submitting..."
                    : isEditing
                      ? "Update Review"
                      : "Submit Review"}
                </Button>
              </form>
            )}
          </>
        ) : (
          <div className="rounded-2xl border border-border bg-secondary/30 px-5 py-4 text-sm text-muted-foreground">
            Only customers who have purchased this product can leave a review.
          </div>
        )}
      </div>

      {/* Reviews list */}
      <div className="mt-8">
        {isLoading ? (
          <div className="space-y-4">
            {Array.from({ length: 2 }).map((_, index) => (
              <div
                key={index}
                className="rounded-2xl border border-border p-5"
              >
                <div className="flex items-center gap-3">
                  <Skeleton className="size-10 rounded-full" />
                  <div className="space-y-1.5">
                    <Skeleton className="h-4 w-32" />
                    <Skeleton className="h-3 w-24" />
                  </div>
                </div>
                <Skeleton className="mt-4 h-4 w-full" />
                <Skeleton className="mt-2 h-4 w-2/3" />
              </div>
            ))}
          </div>
        ) : error ? (
          <div className="flex flex-col items-center rounded-2xl border border-destructive/30 bg-destructive/5 px-6 py-10 text-center">
            <AlertCircle className="size-8 text-destructive" />
            <p className="mt-3 text-sm text-muted-foreground">{error}</p>
            <Button
              type="button"
              variant="outline"
              className="mt-4 rounded-full"
              onClick={() => void loadReviews()}
            >
              Try Again
            </Button>
          </div>
        ) : reviews.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-border bg-secondary/20 px-6 py-10 text-center">
            <p className="text-sm font-medium text-foreground">
              No reviews yet
            </p>
            <p className="mt-1 text-sm text-muted-foreground">
              Be the first to share your experience with this product.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {reviews.map((review) => {
              const isOwnReview = user?.id === review.userId;

              return (
                <article
                  key={review._id}
                  className="rounded-2xl border border-border bg-card p-5"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <div className="flex size-10 items-center justify-center rounded-full bg-[#DDF3D5] text-xs font-semibold text-[#064A32]">
                        {getInitials(review.userName)}
                      </div>

                      <div>
                        <p className="text-sm font-semibold text-foreground">
                          {review.userName || "GreenBasket Customer"}
                          {isOwnReview && (
                            <span className="ml-2 rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-primary">
                              You
                            </span>
                          )}
                        </p>

                        <div className="mt-1 flex items-center gap-2">
                          <StarRating rating={review.rating} size="sm" />
                          <span className="text-xs text-muted-foreground">
                            {formatDate(review.createdAt)}
                          </span>
                        </div>
                      </div>
                    </div>

                    {isOwnReview && (
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={startEditing}
                          aria-label="Edit your review"
                          className="flex size-8 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
                        >
                          <Pencil className="size-3.5" />
                        </button>

                        <button
                          type="button"
                          onClick={() => void handleDelete()}
                          aria-label="Delete your review"
                          className="flex size-8 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-red-50 hover:text-red-600"
                        >
                          <Trash2 className="size-3.5" />
                        </button>
                      </div>
                    )}
                  </div>

                  <p className="mt-4 whitespace-pre-line text-sm leading-6 text-muted-foreground">
                    {review.comment}
                  </p>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
