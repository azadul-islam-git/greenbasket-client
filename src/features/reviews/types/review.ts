export interface Review {
  _id: string;
  productId: string;
  userId: string;
  orderId?: string;
  rating: number;
  comment: string;
  createdAt: string;
  updatedAt?: string;
  userName?: string;
  userImage?: string;
}

export interface ProductReviewSummary {
  reviews: Review[];
  averageRating: number;
  reviewCount: number;
}

export interface ReviewEligibility {
  hasPurchased: boolean;
  hasReviewed: boolean;
  review: Review | null;
}

export interface PublicReview extends Review {
  productName: string;
  productImage: string;
  productCategory: string;
}

export interface ReviewsPagination {
  currentPage: number;
  totalPages: number;
  totalReviews: number;
  limit: number;
}
