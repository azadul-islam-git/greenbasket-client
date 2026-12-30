"use client";

import { useEffect, useMemo, useState } from "react";
import { Search } from "lucide-react";

import { Input } from "@/components/ui/input";
import ProductCard from "@/features/products/components/product-card";
import { getPublicProducts } from "@/features/products/services/product-api";
import type { PublicProduct } from "@/features/products/types/product";
import { PRODUCT_CATEGORIES } from "@/features/products/constants/product-categories";

const categories = ["All Products", ...PRODUCT_CATEGORIES];

const PRODUCTS_PER_PAGE = 8;

type SortOption =
  | "default"
  | "price-low"
  | "price-high"
  | "name-asc"
  | "name-desc";

export default function ShopPageContent() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All Products");
  const [sortOption, setSortOption] = useState<SortOption>("default");
  const [currentPage, setCurrentPage] = useState(1);

  const [products, setProducts] = useState<PublicProduct[]>([]);
  const [totalProducts, setTotalProducts] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let isMounted = true;

    async function fetchProducts() {
      try {
        setIsLoading(true);
        setError("");

        const result = await getPublicProducts({
          page: currentPage,
          limit: PRODUCTS_PER_PAGE,
          search: searchQuery,
          category: selectedCategory === "All Products" ? "" : selectedCategory,
        });

        if (!isMounted) return;

        setProducts(result.products);
        setTotalProducts(result.pagination.totalProducts);
        setTotalPages(result.pagination.totalPages);
      } catch (error) {
        if (!isMounted) return;

        setProducts([]);
        setTotalProducts(0);
        setTotalPages(0);
        setError(
          error instanceof Error
            ? error.message
            : "Failed to retrieve products.",
        );
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    fetchProducts();

    return () => {
      isMounted = false;
    };
  }, [currentPage, searchQuery, selectedCategory]);

  const sortedProducts = useMemo(() => {
    const sorted = [...products];

    switch (sortOption) {
      case "price-low":
        sorted.sort(
          (a, b) =>
            (a.discountedPrice ?? a.price) - (b.discountedPrice ?? b.price),
        );
        break;

      case "price-high":
        sorted.sort(
          (a, b) =>
            (b.discountedPrice ?? b.price) - (a.discountedPrice ?? a.price),
        );
        break;

      case "name-asc":
        sorted.sort((a, b) => a.name.localeCompare(b.name));
        break;

      case "name-desc":
        sorted.sort((a, b) => b.name.localeCompare(a.name));
        break;
    }

    return sorted;
  }, [products, sortOption]);

  const handleSearch = (value: string) => {
    setSearchQuery(value);
    setCurrentPage(1);
  };

  const handleCategoryChange = (category: string) => {
    setSelectedCategory(category);
    setCurrentPage(1);
  };

  const handleSortChange = (value: SortOption) => {
    setSortOption(value);
  };

  return (
    <section className="min-h-screen bg-background">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        {/* Page Heading */}
        <div className="mb-10 text-center">
          <p className="mb-3 text-sm font-semibold uppercase tracking-[0.2em] text-primary">
            Freshness starts here
          </p>

          <h1 className="font-heading text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            Shop Fresh Groceries
          </h1>

          <p className="mx-auto mt-3 max-w-2xl text-sm leading-6 text-muted-foreground sm:text-base">
            Discover fresh produce, everyday essentials, and quality products
            delivered straight to your doorstep.
          </p>
        </div>

        {/* Search - Mobile */}
        <div className="relative mb-5 md:hidden">
          <Search className="absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={searchQuery}
            onChange={(event) => handleSearch(event.target.value)}
            placeholder="Search groceries..."
            className="h-11 rounded-full bg-card pl-11"
          />
        </div>

        {/* Mobile Categories */}
        <div className="mb-8 flex gap-2 overflow-x-auto pb-2 md:hidden">
          {categories.map((category) => (
            <button
              key={category}
              onClick={() => handleCategoryChange(category)}
              className={`shrink-0 rounded-full px-4 py-2 text-sm font-medium transition-colors ${
                selectedCategory === category
                  ? "bg-primary text-primary-foreground"
                  : "bg-secondary text-foreground hover:bg-secondary/70"
              }`}
            >
              {category}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 gap-8 md:grid-cols-[220px_1fr] lg:grid-cols-[250px_1fr]">
          {/* Sidebar */}
          <aside className="hidden md:block">
            <div className="sticky top-32 space-y-7 rounded-2xl border border-border bg-card p-5">
              {/* Search */}
              <div>
                <h2 className="mb-4 text-base font-bold text-foreground">
                  Search Products
                </h2>

                <div className="relative">
                  <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    value={searchQuery}
                    onChange={(event) => handleSearch(event.target.value)}
                    placeholder="Search..."
                    className="h-10 rounded-lg pl-9"
                  />
                </div>
              </div>

              <div className="border-t border-border" />

              {/* Categories */}
              <div>
                <h2 className="mb-4 text-base font-bold text-foreground">
                  Categories
                </h2>

                <div className="flex flex-col gap-2">
                  {categories.map((category) => (
                    <button
                      key={category}
                      onClick={() => handleCategoryChange(category)}
                      className={`rounded-lg px-3 py-2.5 text-left text-sm font-medium transition-colors ${
                        selectedCategory === category
                          ? "bg-primary text-primary-foreground"
                          : "text-muted-foreground hover:bg-secondary hover:text-foreground"
                      }`}
                    >
                      {category}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </aside>

          {/* Products */}
          <div>
            <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div>
                <h2 className="text-xl font-bold text-foreground">
                  {selectedCategory === "All Products"
                    ? "All Products"
                    : selectedCategory}
                </h2>

                <p className="mt-1 text-sm text-muted-foreground">
                  Showing {totalProducts} products
                </p>
              </div>

              {/* Sorting */}
              <select
                value={sortOption}
                onChange={(event) =>
                  handleSortChange(event.target.value as SortOption)
                }
                className="h-10 rounded-lg border border-border bg-card px-3 text-sm text-foreground outline-none focus:border-primary"
                aria-label="Sort products"
              >
                <option value="default">Default Sorting</option>
                <option value="price-low">Price: Low to High</option>
                <option value="price-high">Price: High to Low</option>
                <option value="name-asc">Name: A to Z</option>
                <option value="name-desc">Name: Z to A</option>
              </select>
            </div>

            {/* Loading State */}
            {isLoading ? (
              <div className="py-16 text-center">
                <p className="text-sm font-medium text-muted-foreground">
                  Loading products...
                </p>
              </div>
            ) : error ? (
              /* Error State */
              <div className="rounded-2xl border border-dashed border-border py-16 text-center">
                <h3 className="text-lg font-bold text-foreground">
                  Unable to load products
                </h3>
                <p className="mt-2 text-sm text-muted-foreground">{error}</p>
              </div>
            ) : sortedProducts.length > 0 ? (
              /* Product Grid */
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {sortedProducts.map((product) => (
                  <ProductCard
                    key={product._id}
                    product={product}
                    variant="shop"
                  />
                ))}
              </div>
            ) : (
              /* Empty State */
              <div className="rounded-2xl border border-dashed border-border py-16 text-center">
                <h3 className="text-lg font-bold text-foreground">
                  No products found
                </h3>
                <p className="mt-2 text-sm text-muted-foreground">
                  Try another search term or category.
                </p>
              </div>
            )}

            {/* Pagination */}
            {!isLoading && !error && totalPages > 1 && (
              <div className="mt-10 flex flex-wrap items-center justify-center gap-2">
                <button
                  onClick={() => setCurrentPage((page) => page - 1)}
                  disabled={currentPage === 1}
                  className="rounded-lg border border-border px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-secondary disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Previous
                </button>

                {Array.from(
                  { length: totalPages },
                  (_, index) => index + 1,
                ).map((page) => (
                  <button
                    key={page}
                    onClick={() => setCurrentPage(page)}
                    aria-current={currentPage === page ? "page" : undefined}
                    className={`size-10 rounded-lg text-sm font-semibold transition-colors ${
                      currentPage === page
                        ? "bg-primary text-primary-foreground"
                        : "border border-border text-foreground hover:bg-secondary"
                    }`}
                  >
                    {page}
                  </button>
                ))}

                <button
                  onClick={() => setCurrentPage((page) => page + 1)}
                  disabled={currentPage === totalPages}
                  className="rounded-lg border border-border px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-secondary disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Next
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
