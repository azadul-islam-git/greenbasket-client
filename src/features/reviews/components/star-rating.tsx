"use client";

import { Star } from "lucide-react";

import { cn } from "@/lib/utils";

interface StarRatingProps {
  rating: number;
  size?: "sm" | "md" | "lg";
  className?: string;
  showValue?: boolean;
}

const sizeClasses = {
  sm: "size-3.5",
  md: "size-4",
  lg: "size-5",
};

export default function StarRating({
  rating,
  size = "sm",
  className,
  showValue = false,
}: StarRatingProps) {
  const safeRating = Math.max(0, Math.min(5, rating || 0));
  const percentage = (safeRating / 5) * 100;
  const starClass = sizeClasses[size];

  return (
    <span
      className={cn("inline-flex items-center gap-1", className)}
      aria-label={`Rated ${safeRating.toFixed(1)} out of 5`}
    >
      <span className="relative inline-flex">
        <span className="flex items-center gap-0.5 text-muted-foreground/35">
          {Array.from({ length: 5 }).map((_, index) => (
            <Star key={index} className={cn(starClass, "fill-current")} />
          ))}
        </span>

        <span
          className="pointer-events-none absolute inset-y-0 left-0 flex items-center gap-0.5 overflow-hidden text-amber-400"
          style={{ width: `${percentage}%` }}
        >
          {Array.from({ length: 5 }).map((_, index) => (
            <Star
              key={index}
              className={cn(starClass, "shrink-0 fill-current")}
            />
          ))}
        </span>
      </span>

      {showValue && (
        <span className="text-xs font-medium text-muted-foreground">
          {safeRating.toFixed(1)}
        </span>
      )}
    </span>
  );
}
