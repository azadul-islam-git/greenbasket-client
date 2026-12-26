"use client";

import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState } from "react";
import { ChevronRight, Leaf, ShoppingBasket, ChevronLeft } from "lucide-react";
import { heroSlides } from "../data/hero-slides";

export default function HeroSection() {
  const [activeIndex, setActiveIndex] = useState(0);

  const activeSlide = heroSlides[activeIndex];

  const goToNext = () => {
    setActiveIndex((current) => (current + 1) % heroSlides.length);
  };

  const goToPrevious = () => {
    setActiveIndex(
      (current) => (current - 1 + heroSlides.length) % heroSlides.length,
    );
  };

  useEffect(() => {
    const interval = setInterval(goToNext, 6000);

    return () => clearInterval(interval);
  }, []);

  return (
    <section className="px-4 pt-6 sm:px-6 lg:px-8">
      <div className="relative mx-auto max-w-7xl overflow-hidden rounded-3xl bg-primary">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeSlide.id}
            initial={{ opacity: 0, scale: 1.03 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.7, ease: "easeInOut" }}
            className="relative min-h-120 md:min-h-135"
          >
            {/* Background Image */}
            <Image
              src={activeSlide.image}
              alt={activeSlide.title}
              fill
              priority={activeIndex === 0}
              sizes="(max-width: 768px) 100vw, 1280px"
              className="object-cover"
            />

            {/* Image Overlay */}
            <div className="absolute inset-0 bg-linear-to-r from-[#102F23]/90 via-[#102F23]/65 to-transparent" />

            {/* Slide Content */}
            <div className="relative z-10 flex min-h-120 items-center px-6 py-16 sm:px-12 md:min-h-135 md:px-16 lg:px-20">
              <div className="max-w-2xl">
                <motion.p
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2, duration: 0.5 }}
                  className="mb-5 text-xs font-bold tracking-[0.2em] text-[#F4BD61] sm:text-sm"
                >
                  {activeSlide.eyebrow}
                </motion.p>

                <motion.h1
                  initial={{ opacity: 0, y: 25 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3, duration: 0.6 }}
                  className="font-heading text-4xl font-bold leading-tight tracking-tight text-white sm:text-5xl lg:text-6xl"
                >
                  {activeSlide.title}
                </motion.h1>

                <motion.p
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.4, duration: 0.6 }}
                  className="mt-6 max-w-xl text-sm leading-7 text-white/80 sm:text-base sm:leading-8"
                >
                  {activeSlide.description}
                </motion.p>

                <motion.div
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.5, duration: 0.6 }}
                  className="mt-9"
                >
                  <Link
                    href="/shop"
                    className="group inline-flex h-14 items-center gap-5 rounded-full bg-[#E9A83A] pl-8 pr-1.5 text-base font-semibold text-[#26382D] shadow-lg shadow-black/25 transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#F4BD61] hover:shadow-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white active:translate-y-0 active:scale-[0.98] motion-reduce:transform-none motion-reduce:transition-none"
                  >
                    <span className="transition-[letter-spacing] duration-300 group-hover:tracking-wide">
                      {activeSlide.buttonText}
                    </span>

                    <span
                      aria-hidden="true"
                      className="relative grid size-11 place-items-center overflow-hidden rounded-full bg-[#102F23] text-[#F4BD61]"
                    >
                      <Leaf className="absolute -top-4 left-3 size-3 fill-current transition-all duration-500 ease-in group-hover:top-2 group-hover:rotate-45 group-focus-visible:top-2 motion-reduce:hidden" />
                      <Leaf className="absolute -top-4 right-3 size-3 fill-current transition-all delay-150 duration-500 ease-in group-hover:top-1.5 group-hover:-rotate-45 group-focus-visible:top-1.5 motion-reduce:hidden" />

                      <ShoppingBasket className="size-5 transition-transform delay-300 duration-300 group-hover:translate-y-1 group-hover:scale-110 group-focus-visible:translate-y-1 motion-reduce:transform-none" />
                    </span>
                  </Link>
                </motion.div>
              </div>
            </div>
          </motion.div>
        </AnimatePresence>

        {/* Slide Controls */}
        <div className="absolute bottom-6 right-6 z-20 flex items-center gap-3 sm:bottom-8 sm:right-10">
          <button
            type="button"
            onClick={goToPrevious}
            aria-label="Previous slide"
            className="flex size-10 items-center justify-center rounded-full border border-white/30 bg-white/10 text-white backdrop-blur-sm transition-all duration-200 hover:bg-white/25"
          >
            <ChevronLeft className="size-5" />
          </button>

          <div className="flex items-center gap-2">
            {heroSlides.map((slide, index) => (
              <button
                key={slide.id}
                type="button"
                onClick={() => setActiveIndex(index)}
                aria-label={`Go to slide ${index + 1}`}
                aria-current={activeIndex === index ? "true" : undefined}
                className={`h-2 rounded-full transition-all duration-300 ${
                  activeIndex === index
                    ? "w-7 bg-[#E9A83A]"
                    : "w-2 bg-white/60 hover:bg-white"
                }`}
              />
            ))}
          </div>

          <button
            type="button"
            onClick={goToNext}
            aria-label="Next slide"
            className="flex size-10 items-center justify-center rounded-full border border-white/30 bg-white/10 text-white backdrop-blur-sm transition-all duration-200 hover:bg-white/25"
          >
            <ChevronRight className="size-5" />
          </button>
        </div>
      </div>
    </section>
  );
}
