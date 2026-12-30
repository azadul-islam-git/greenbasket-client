export interface PublicProduct {
  _id: string;
  name: string;
  description: string;
  category: string;
  image: string;
  price: number;
  discountedPrice?: number;
  unit: string;
  stock: number;
  storeId: string;
  storeName: string;
  averageRating?: number;
  reviewCount?: number;
  createdAt: string;
}

export interface ManagerProduct {
  _id: string;
  name: string;
  description: string;
  category: string;
  image: string;
  price: number;
  discountedPrice?: number;
  unit: string;
  stock: number;
  storeId: string;
  createdAt: string;
  updatedAt: string;
}
