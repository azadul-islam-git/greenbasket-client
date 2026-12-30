import type { Metadata } from "next";

import ReviewsPageContent from "@/features/reviews/components/reviews-page-content";

export const metadata: Metadata = {
  title: "Product Reviews",
  description:
    "Read verified customer reviews and ratings for GreenBasket products.",
};

export default function ReviewsPage() {
  return <ReviewsPageContent />;
}
