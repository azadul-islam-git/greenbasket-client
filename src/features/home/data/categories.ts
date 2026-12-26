export interface HomeCategory {
  id: number;
  name: string;
  description: string;
  image: string;
  href: string;
}

export const homeCategories: HomeCategory[] = [
  {
    id: 1,
    name: "Fruits & Vegetables",
    description: "Fresh picks for every day",
    image: "/images/categories/fruits-vegetables.jpg",
    href: "/shop?category=fruits-vegetables",
  },
  {
    id: 2,
    name: "Dairy & Eggs",
    description: "Fresh and nutritious essentials",
    image: "/images/categories/dairy-eggs.jpg",
    href: "/shop?category=dairy-eggs",
  },
  {
    id: 3,
    name: "Meat & Seafood",
    description: "Quality cuts and fresh catches",
    image: "/images/categories/meat-seafood.jpg",
    href: "/shop?category=meat-seafood",
  },
  {
    id: 4,
    name: "Bakery & Snacks",
    description: "Something delicious for everyone",
    image: "/images/categories/bakery-snacks.jpg",
    href: "/shop?category=bakery-snacks",
  },
  {
    id: 5,
    name: "Beverages",
    description: "Refreshments for every moment",
    image: "/images/categories/beverages.jpg",
    href: "/shop?category=beverages",
  },
  {
    id: 6,
    name: "Pantry Staples",
    description: "Everyday kitchen essentials",
    image: "/images/categories/pantry-staples.jpg",
    href: "/shop?category=pantry-staples",
  },
];
