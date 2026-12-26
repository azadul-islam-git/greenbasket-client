import FeaturedProducts from "@/features/home/components/featured-products";
import HeroSection from "@/features/home/components/hero-section";
import HomeCategories from "@/features/home/components/home-categories";
import HowItWorks from "@/features/home/components/how-it-works";
import SpecialOffers from "@/features/home/components/special-offers";
import WhyChooseUs from "@/features/home/components/why-choose-us";

export default function Home() {
  return (
    <div>
      <HeroSection />
      <HomeCategories />
      <FeaturedProducts />
      <SpecialOffers />
      <WhyChooseUs />
      <HowItWorks />
    </div>
  );
}
