export interface ShopProduct {
  id: number;
  name: string;
  category: string;
  description: string;
  price: number;
  originalPrice?: number;
  unit: string;
  image: string;
  stock: number;
  isAvailable: boolean;
}

export const shopProducts: ShopProduct[] = [
  {
    id: 1,
    name: "Fresh Red Apples",
    category: "Fruits & Vegetables",
    description: "Crisp and juicy red apples, perfect for everyday snacking.",
    price: 280,
    originalPrice: 320,
    unit: "1 kg",
    image: "/images/products/red-apples.jpg",
    stock: 25,
    isAvailable: true,
  },
  {
    id: 2,
    name: "Fresh Whole Milk",
    category: "Dairy & Eggs",
    description: "Fresh whole milk for your daily nutrition and cooking needs.",
    price: 90,
    unit: "1 litre",
    image: "/images/products/whole-milk.jpg",
    stock: 40,
    isAvailable: true,
  },
  {
    id: 3,
    name: "Organic Carrots",
    category: "Fruits & Vegetables",
    description: "Fresh, crunchy carrots, great for salads and everyday meals.",
    price: 60,
    originalPrice: 75,
    unit: "1 kg",
    image: "/images/products/carrots.jpg",
    stock: 0,
    isAvailable: false,
  },
  {
    id: 4,
    name: "Farm Fresh Eggs",
    category: "Dairy & Eggs",
    description: "Farm fresh eggs for a nutritious breakfast and daily meals.",
    price: 150,
    unit: "12 pieces",
    image: "/images/products/fresh-eggs.jpg",
    stock: 30,
    isAvailable: true,
  },
  {
    id: 5,
    name: "Fresh Orange Juice",
    category: "Beverages",
    description: "Refreshing orange juice with a naturally sweet citrus taste.",
    price: 180,
    originalPrice: 210,
    unit: "1 litre",
    image: "/images/products/orange-juice.jpg",
    stock: 18,
    isAvailable: true,
  },
  {
    id: 6,
    name: "Whole Wheat Bread",
    category: "Bakery & Snacks",
    description:
      "Soft whole wheat bread, perfect for breakfast and sandwiches.",
    price: 85,
    unit: "1 loaf",
    image: "/images/products/wheat-bread.jpg",
    stock: 15,
    isAvailable: true,
  },
  {
    id: 7,
    name: "Premium Red Grapes",
    category: "Fruits & Vegetables",
    description:
      "Sweet and delicious red grapes, carefully selected for freshness.",
    price: 220,
    originalPrice: 280,
    unit: "1 kg",
    image: "/images/products/red-grapes.jpg",
    stock: 20,
    isAvailable: true,
  },
  {
    id: 8,
    name: "Fresh Farm Butter",
    category: "Dairy & Eggs",
    description: "Rich and creamy butter for cooking, baking, and spreading.",
    price: 180,
    originalPrice: 220,
    unit: "200 g",
    image: "/images/products/farm-butter.jpg",
    stock: 12,
    isAvailable: true,
  },
  {
    id: 9,
    name: "Natural Honey",
    category: "Pantry Staples",
    description: "Natural honey with a rich taste for your everyday pantry.",
    price: 250,
    originalPrice: 320,
    unit: "500 g",
    image: "/images/products/natural-honey.jpg",
    stock: 0,
    isAvailable: false,
  },
];
