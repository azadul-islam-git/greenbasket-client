"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Search, Tag, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import ProductCard from "@/features/products/components/product-card";
import {
  getPublicProducts,
  getProductFilterMeta,
  type ProductFilterMeta,
  type ProductSortOption,
} from "@/features/products/services/product-api";
import type { PublicProduct } from "@/features/products/types/product";
import { PRODUCT_CATEGORIES } from "@/features/products/constants/product-categories";

const categories = ["All Products", ...PRODUCT_CATEGORIES];

const PRODUCTS_PER_PAGE = 8;

const SORT_OPTIONS: Array<{ value: ProductSortOption; label: string }> = [
  { value: "newest", label: "Newest First" },
  { value: "price_asc", label: "Price: Low to High" },
  { value: "price_desc", label: "Price: High to Low" },
  { value: "name_asc", label: "Name: A to Z" },
  { value: "name_desc", label: "Name: Z to A" },
  { value: "discount", label: "Biggest Discount" },
];

const SORT_VALUES = new Set<ProductSortOption>(
  SORT_OPTIONS.map((option) => option.value),
);

function slugifyCategory(value: string) {
  return value
    .toLowerCase()
    .replace(/&/g, " ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function resolveCategory(raw: string | null): string {
  if (!raw) return "All Products";

  const normalized = raw.trim().toLowerCase();

  const exactMatch = PRODUCT_CATEGORIES.find(
    (category) => category.toLowerCase() === normalized,
  );

  if (exactMatch) return exactMatch;

  const slugMatch = PRODUCT_CATEGORIES.find(
    (category) => slugifyCategory(category) === normalized,
  );

  return slugMatch ?? "All Products";
}

function resolvePriceInput(raw: string | null) {
  if (!raw) return "";

  const parsed = Number(raw);

  if (!Number.isFinite(parsed) || parsed < 0) return "";

  return String(parsed);
}

function resolveSort(raw: string | null): ProductSortOption {
  if (!raw) return "newest";

  const normalized = raw.trim().toLowerCase();

  if (SORT_VALUES.has(normalized as ProductSortOption)) {
    return normalized as ProductSortOption;
  }

  // Backwards-compatible aliases.
  switch (normalized) {
    case "price-low":
      return "price_asc";
    case "price-high":
      return "price_desc";
    case "name-asc":
      return "name_asc";
    case "name-desc":
      return "name_desc";
    default:
      return "newest";
  }
}

export default function ShopPageContent() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const [searchQuery, setSearchQuery] = useState(
    () => searchParams.get("q") ?? "",
  );
  const [selectedCategory, setSelectedCategory] = useState(() =>
    resolveCategory(searchParams.get("category")),
  );
  const [sortOption, setSortOption] = useState<ProductSortOption>(() =>
    resolveSort(searchParams.get("sort")),
  );
  const [offersOnly, setOffersOnly] = useState(
    () => searchParams.get("offers") === "true",
  );
  const [minPrice, setMinPrice] = useState(() =>
    resolvePriceInput(searchParams.get("minPrice")),
  );
  const [maxPrice, setMaxPrice] = useState(() =>
    resolvePriceInput(searchParams.get("maxPrice")),
  );
  const [inStockOnly, setInStockOnly] = useState(
    () => searchParams.get("inStock") === "true",
  );
  const [storeId, setStoreId] = useState(
    () => searchParams.get("storeId") ?? "",
  );
  const [storeName, setStoreName] = useState(
    () => searchParams.get("storeName") ?? "",
  );
  const [currentPage, setCurrentPage] = useState(() =>
    Math.max(1, Number(searchParams.get("page")) || 1),
  );

  const [products, setProducts] = useState<PublicProduct[]>([]);
  const [totalProducts, setTotalProducts] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);
  const [filterMeta, setFilterMeta] = useState<ProductFilterMeta | null>(null);

  const lastPushedQueryRef = useRef<string | null>(null);

  // Sync external URL changes (for example navbar search) into local filters.
  useEffect(() => {
    const queryString = searchParams.toString();

    if (queryString === lastPushedQueryRef.current) {
      return;
    }

    lastPushedQueryRef.current = queryString;

    setSearchQuery(searchParams.get("q") ?? "");
    setSelectedCategory(resolveCategory(searchParams.get("category")));
    setSortOption(resolveSort(searchParams.get("sort")));
    setOffersOnly(searchParams.get("offers") === "true");
    setMinPrice(resolvePriceInput(searchParams.get("minPrice")));
    setMaxPrice(resolvePriceInput(searchParams.get("maxPrice")));
    setInStockOnly(searchParams.get("inStock") === "true");
    setStoreId(searchParams.get("storeId") ?? "");
    setStoreName(searchParams.get("storeName") ?? "");
    setCurrentPage(Math.max(1, Number(searchParams.get("page")) || 1));
  }, [searchParams]);

  useEffect(() => {
    let isMounted = true;

    async function loadFilterMeta() {
      try {
        const meta = await getProductFilterMeta();

        if (isMounted) {
          setFilterMeta(meta);
        }
      } catch {
        // Filter metadata is optional; the shop still works without bounds.
      }
    }

    loadFilterMeta();

    return () => {
      isMounted = false;
    };
  }, []);

  const syncUrl = useCallback(
    (next: {
      q: string;
      category: string;
      sort: ProductSortOption;
      offers: boolean;
      minPrice: string;
      maxPrice: string;
      inStock: boolean;
      storeId: string;
      storeName: string;
      page: number;
    }) => {
      const params = new URLSearchParams();
      const trimmedQuery = next.q.trim();
      const trimmedMinPrice = next.minPrice.trim();
      const trimmedMaxPrice = next.maxPrice.trim();

      if (trimmedQuery) params.set("q", trimmedQuery);
      if (next.category !== "All Products") {
        params.set("category", next.category);
      }
      if (next.sort !== "newest") params.set("sort", next.sort);
      if (next.offers) params.set("offers", "true");
      if (trimmedMinPrice) params.set("minPrice", trimmedMinPrice);
      if (trimmedMaxPrice) params.set("maxPrice", trimmedMaxPrice);
      if (next.inStock) params.set("inStock", "true");
      if (next.storeId) {
        params.set("storeId", next.storeId);
        if (next.storeName.trim()) {
          params.set("storeName", next.storeName.trim());
        }
      }
      if (next.page > 1) params.set("page", String(next.page));

      const queryString = params.toString();
      lastPushedQueryRef.current = queryString;

      router.replace(queryString ? `${pathname}?${queryString}` : pathname, {
        scroll: false,
      });
    },
    [pathname, router],
  );

  useEffect(() => {
    let isMounted = true;

    async function fetchProducts() {
      try {
        setIsLoading(true);
        setError("");

        const parsedMinPrice =
          minPrice.trim() === "" ? undefined : Number(minPrice);
        const parsedMaxPrice =
          maxPrice.trim() === "" ? undefined : Number(maxPrice);

        const result = await getPublicProducts({
          page: currentPage,
          limit: PRODUCTS_PER_PAGE,
          search: searchQuery,
          category: selectedCategory === "All Products" ? "" : selectedCategory,
          offers: offersOnly,
          minPrice:
            parsedMinPrice !== undefined && Number.isFinite(parsedMinPrice)
              ? parsedMinPrice
              : undefined,
          maxPrice:
            parsedMaxPrice !== undefined && Number.isFinite(parsedMaxPrice)
              ? parsedMaxPrice
              : undefined,
          inStock: inStockOnly,
          storeId,
          sort: sortOption,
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
  }, [
    currentPage,
    searchQuery,
    selectedCategory,
    sortOption,
    offersOnly,
    minPrice,
    maxPrice,
    inStockOnly,
    storeId,
    reloadKey,
  ]);

  const syncCurrentFilters = useCallback(
    (overrides: Partial<{
      q: string;
      category: string;
      sort: ProductSortOption;
      offers: boolean;
      minPrice: string;
      maxPrice: string;
      inStock: boolean;
      storeId: string;
      storeName: string;
      page: number;
    }> = {}) => {
      syncUrl({
        q: searchQuery,
        category: selectedCategory,
        sort: sortOption,
        offers: offersOnly,
        minPrice,
        maxPrice,
        inStock: inStockOnly,
        storeId,
        storeName,
        page: currentPage,
        ...overrides,
      });
    },
    [
      currentPage,
      maxPrice,
      minPrice,
      offersOnly,
      searchQuery,
      selectedCategory,
      sortOption,
      storeId,
      storeName,
      inStockOnly,
      syncUrl,
    ],
  );

  const handleSearch = (value: string) => {
    setSearchQuery(value);
    setCurrentPage(1);
    syncCurrentFilters({ q: value, page: 1 });
  };

  const handleCategoryChange = (category: string) => {
    setSelectedCategory(category);
    setCurrentPage(1);
    syncCurrentFilters({ category, page: 1 });
  };

  const handleSortChange = (value: ProductSortOption) => {
    setSortOption(value);
    setCurrentPage(1);
    syncCurrentFilters({ sort: value, page: 1 });
  };

  const handleOffersToggle = () => {
    const nextOffers = !offersOnly;

    setOffersOnly(nextOffers);
    setCurrentPage(1);
    syncCurrentFilters({ offers: nextOffers, page: 1 });
  };

  const handlePriceChange = (
    type: "min" | "max",
    value: string,
  ) => {
    if (value !== "" && !/^\d*\.?\d*$/.test(value)) {
      return;
    }

    if (type === "min") {
      setMinPrice(value);
      setCurrentPage(1);
      syncCurrentFilters({ minPrice: value, page: 1 });
      return;
    }

    setMaxPrice(value);
    setCurrentPage(1);
    syncCurrentFilters({ maxPrice: value, page: 1 });
  };

  const handleInStockToggle = () => {
    const nextInStock = !inStockOnly;

    setInStockOnly(nextInStock);
    setCurrentPage(1);
    syncCurrentFilters({ inStock: nextInStock, page: 1 });
  };

  const handleClearStore = () => {
    setStoreId("");
    setStoreName("");
    setCurrentPage(1);
    syncCurrentFilters({ storeId: "", storeName: "", page: 1 });
  };

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
    syncCurrentFilters({ page });
  };

  const handleClearFilters = () => {
    setSearchQuery("");
    setSelectedCategory("All Products");
    setSortOption("newest");
    setOffersOnly(false);
    setMinPrice("");
    setMaxPrice("");
    setInStockOnly(false);
    setStoreId("");
    setStoreName("");
    setCurrentPage(1);
    syncCurrentFilters({
      q: "",
      category: "All Products",
      sort: "newest",
      offers: false,
      minPrice: "",
      maxPrice: "",
      inStock: false,
      storeId: "",
      storeName: "",
      page: 1,
    });
  };

  const hasActiveFilters =
    searchQuery.trim() !== "" ||
    selectedCategory !== "All Products" ||
    offersOnly ||
    minPrice.trim() !== "" ||
    maxPrice.trim() !== "" ||
    inStockOnly ||
    storeId !== "" ||
    sortOption !== "newest";

  const heading = storeId
    ? storeName || "Store Products"
    : offersOnly
      ? "Special Offers"
      : selectedCategory === "All Products"
        ? "All Products"
        : selectedCategory;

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
        <div className="mb-4 flex gap-2 overflow-x-auto pb-2 md:hidden">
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

          <button
            onClick={handleOffersToggle}
            className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-4 py-2 text-sm font-medium transition-colors ${
              offersOnly
                ? "bg-accent text-accent-foreground"
                : "bg-secondary text-foreground hover:bg-secondary/70"
            }`}
          >
            <Tag className="size-3.5" />
            On Offer
          </button>
        </div>

        {/* Mobile Price & Availability Filters */}
        <div className="mb-8 flex flex-wrap items-center gap-3 rounded-2xl border border-border bg-card p-3 md:hidden">
          <Input
            type="number"
            inputMode="decimal"
            min="0"
            step="0.01"
            value={minPrice}
            onChange={(event) => handlePriceChange("min", event.target.value)}
            placeholder={
              filterMeta ? `Min ৳${filterMeta.priceRange.min}` : "Min price"
            }
            aria-label="Minimum price"
            className="h-10 min-w-24 flex-1 rounded-lg"
          />

          <span className="text-sm text-muted-foreground">to</span>

          <Input
            type="number"
            inputMode="decimal"
            min="0"
            step="0.01"
            value={maxPrice}
            onChange={(event) => handlePriceChange("max", event.target.value)}
            placeholder={
              filterMeta ? `Max ৳${filterMeta.priceRange.max}` : "Max price"
            }
            aria-label="Maximum price"
            className="h-10 min-w-24 flex-1 rounded-lg"
          />

          <label className="flex cursor-pointer items-center gap-2 text-sm font-medium text-muted-foreground">
            <input
              type="checkbox"
              checked={inStockOnly}
              onChange={handleInStockToggle}
              className="size-4 accent-primary"
            />
            In stock
          </label>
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

              <div className="border-t border-border" />

              {/* Price Range */}
              <div>
                <h2 className="mb-4 text-base font-bold text-foreground">
                  Price Range
                </h2>

                <div className="flex items-center gap-2">
                  <Input
                    type="number"
                    inputMode="decimal"
                    min="0"
                    step="0.01"
                    value={minPrice}
                    onChange={(event) =>
                      handlePriceChange("min", event.target.value)
                    }
                    placeholder={
                      filterMeta
                        ? `৳${filterMeta.priceRange.min}`
                        : "Min"
                    }
                    aria-label="Minimum price"
                    className="h-10 rounded-lg"
                  />

                  <span className="text-sm text-muted-foreground">–</span>

                  <Input
                    type="number"
                    inputMode="decimal"
                    min="0"
                    step="0.01"
                    value={maxPrice}
                    onChange={(event) =>
                      handlePriceChange("max", event.target.value)
                    }
                    placeholder={
                      filterMeta
                        ? `৳${filterMeta.priceRange.max}`
                        : "Max"
                    }
                    aria-label="Maximum price"
                    className="h-10 rounded-lg"
                  />
                </div>

                {filterMeta && filterMeta.priceRange.max > 0 && (
                  <p className="mt-2 text-xs text-muted-foreground">
                    Available range: ৳{filterMeta.priceRange.min} – ৳
                    {filterMeta.priceRange.max}
                  </p>
                )}
              </div>

              <div className="border-t border-border" />

              {/* Offers & Availability Filters */}
              <div>
                <h2 className="mb-4 text-base font-bold text-foreground">
                  Deals & Availability
                </h2>

                <div className="space-y-1">
                  <label className="flex cursor-pointer items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground">
                    <input
                      type="checkbox"
                      checked={offersOnly}
                      onChange={handleOffersToggle}
                      className="size-4 accent-primary"
                    />
                    Discounted products only
                  </label>

                  <label className="flex cursor-pointer items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground">
                    <input
                      type="checkbox"
                      checked={inStockOnly}
                      onChange={handleInStockToggle}
                      className="size-4 accent-primary"
                    />
                    In stock only
                  </label>
                </div>
              </div>

              {hasActiveFilters && (
                <>
                  <div className="border-t border-border" />
                  <Button
                    variant="outline"
                    size="sm"
                    className="w-full"
                    onClick={handleClearFilters}
                  >
                    <X className="mr-1.5 size-3.5" />
                    Clear Filters
                  </Button>
                </>
              )}
            </div>
          </aside>

          {/* Products */}
          <div>
            <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div>
                <h2 className="text-xl font-bold text-foreground">
                  {heading}
                </h2>

                <p className="mt-1 text-sm text-muted-foreground">
                  {isLoading
                    ? "Loading products..."
                    : `Showing ${totalProducts} ${
                        totalProducts === 1 ? "product" : "products"
                      }`}
                </p>

                {storeId && (
                  <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                    <span>
                      Filtered by store:
                      <span className="ml-1 font-semibold text-foreground">
                        {storeName || "Selected store"}
                      </span>
                    </span>

                    <button
                      type="button"
                      onClick={handleClearStore}
                      className="font-semibold text-primary hover:underline"
                    >
                      Clear store
                    </button>
                  </div>
                )}
              </div>

              {/* Sorting */}
              <select
                value={sortOption}
                onChange={(event) =>
                  handleSortChange(event.target.value as ProductSortOption)
                }
                className="h-10 rounded-lg border border-border bg-card px-3 text-sm text-foreground outline-none focus:border-primary"
                aria-label="Sort products"
              >
                {SORT_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Loading State */}
            {isLoading ? (
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {Array.from({ length: PRODUCTS_PER_PAGE }).map((_, index) => (
                  <div
                    key={index}
                    className="overflow-hidden rounded-2xl border border-border bg-card"
                  >
                    <Skeleton className="aspect-square w-full rounded-none" />
                    <div className="space-y-3 p-4">
                      <Skeleton className="h-4 w-3/4" />
                      <Skeleton className="h-3 w-1/2" />
                      <Skeleton className="h-8 w-full" />
                    </div>
                  </div>
                ))}
              </div>
            ) : error ? (
              /* Error State */
              <div className="rounded-2xl border border-dashed border-border py-16 text-center">
                <h3 className="text-lg font-bold text-foreground">
                  Unable to load products
                </h3>
                <p className="mt-2 text-sm text-muted-foreground">{error}</p>
                <Button
                  variant="outline"
                  className="mt-4"
                  onClick={() => setReloadKey((key) => key + 1)}
                >
                  Try Again
                </Button>
              </div>
            ) : products.length > 0 ? (
              /* Product Grid */
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {products.map((product) => (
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
                {hasActiveFilters && (
                  <Button
                    variant="outline"
                    className="mt-4"
                    onClick={handleClearFilters}
                  >
                    Clear Filters
                  </Button>
                )}
              </div>
            )}

            {/* Pagination */}
            {!isLoading && !error && totalPages > 1 && (
              <div className="mt-10 flex flex-wrap items-center justify-center gap-2">
                <button
                  onClick={() => handlePageChange(currentPage - 1)}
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
                    onClick={() => handlePageChange(page)}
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
                  onClick={() => handlePageChange(currentPage + 1)}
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
