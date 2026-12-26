export interface FeaturedProduct {
  id: number;
  name: string;
  category: string;
  price: number;
  originalPrice?: number;
  unit: string;
  image: string;
}

export const featuredProducts: FeaturedProduct[] = [
  {
    id: 1,
    name: "Fresh Red Apples",
    category: "Fruits & Vegetables",
    price: 280,
    originalPrice: 320,
    unit: "1 kg",
    image: "/images/products/red-apples.jpg",
  },
  {
    id: 2,
    name: "Fresh Whole Milk",
    category: "Dairy & Eggs",
    price: 90,
    unit: "1 litre",
    image: "/images/products/whole-milk.jpg",
  },
  {
    id: 3,
    name: "Organic Carrots",
    category: "Fruits & Vegetables",
    price: 60,
    originalPrice: 75,
    unit: "1 kg",
    image: "/images/products/carrots.jpg",
  },
  {
    id: 4,
    name: "Farm Fresh Eggs",
    category: "Dairy & Eggs",
    price: 150,
    unit: "12 pieces",
    image: "/images/products/fresh-eggs.jpg",
  },
  {
    id: 5,
    name: "Fresh Orange Juice",
    category: "Beverages",
    price: 180,
    originalPrice: 210,
    unit: "1 litre",
    image: "/images/products/orange-juice.jpg",
  },
  {
    id: 6,
    name: "Whole Wheat Bread",
    category: "Bakery & Snacks",
    price: 85,
    unit: "1 loaf",
    image: "/images/products/wheat-bread.jpg",
  },
];
