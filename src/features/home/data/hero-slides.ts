export interface HeroSlide {
  id: number;
  eyebrow: string;
  title: string;
  description: string;
  buttonText: string;
  image: string;
}

export const heroSlides: HeroSlide[] = [
  {
    id: 1,
    eyebrow: "FRESHNESS YOU CAN TRUST",
    title: "Fresh Choices for a Healthier Lifestyle",
    description:
      "Discover farm-fresh fruits, crisp vegetables, and everyday essentials delivered straight to your doorstep.",
    buttonText: "Shop Fresh Products",
    image: "/images/hero/hero-1.jpg",
  },
  {
    id: 2,
    eyebrow: "GOOD FOOD, GREAT PRICES",
    title: "Everyday Essentials at Better Prices",
    description:
      "Stock your kitchen with quality groceries and enjoy great value on the products you love.",
    buttonText: "Explore Products",
    image: "/images/hero/hero-2.jpg",
  },
  {
    id: 3,
    eyebrow: "GROCERY SHOPPING MADE EASY",
    title: "Everything You Need, All in One Basket",
    description:
      "From fresh produce to daily necessities, find everything your home needs in one convenient place.",
    buttonText: "Start Shopping",
    image: "/images/hero/hero-3.jpg",
  },
];
