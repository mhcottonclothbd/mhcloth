"use client";

import AddedToBagModal from "@/components/AddedToBagModal";
import { CategoryItem } from "@/data/categories";
import { useCart } from "@/lib/cart-context";
import { cn, formatPrice } from "@/lib/utils";
import { Product } from "@/types";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";

interface ProductGridWithDropdownProps {
  searchParams: {
    search?: string;
    sort?: string;
    filter?: string;
    category?: string;
  };
  categories: CategoryItem[];
  category: string;
  title: string;
}

/**
 * Modern product grid component with horizontal scrollable category filter
 * Features responsive design, smooth animations, and category-based product sections
 */
export default function ProductGridWithDropdown({
  searchParams,
  categories,
  category,
  title,
}: ProductGridWithDropdownProps) {
  const [selectedCategory, setSelectedCategory] = useState(
    searchParams.category || "all"
  );
  const [isLoading, setIsLoading] = useState(false);
  const [products, setProducts] = useState<Product[]>([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [lastAddedName, setLastAddedName] = useState<string | undefined>();

  // Only include the requested Women's categories and skip missing icons
  const allowedWomensSlugs = useMemo(
    () =>
      new Set([
        "tops",
        "hoodies-sweatshirts",
        "hoodies-and-sweatshirts",
        "sweaters-cardigans",
        "sweaters-and-cardigans",
        "tunics-kurtis",
        "tunics-and-kurtis",
        "t-shirts",
        "dresses",
        "jeans",
        "shorts",
        "bras",
        "panties",
        "jackets-coats",
        "jackets",
        "coats",
        "leggings",
      ]),
    []
  );

  const displayCategories = useMemo(() => {
    return (categories || []).filter((cat) => {
      const slug = ((cat as any).slug || cat.id || "").toString().toLowerCase();
      const hasIcon = !!cat.icon && !cat.icon.includes("placeholder-image");
      return allowedWomensSlugs.has(slug) && hasIcon;
    });
  }, [categories, allowedWomensSlugs]);

  const categoryMatchesProduct = (
    product: Product,
    cat: CategoryItem
  ): boolean => {
    const productCategoryId =
      (product as any).category_id || product.category_id;
    const productCategory = (product as any).category || product.category;
    const catId = cat.id;
    const catSlug = (cat as any).slug || cat.id;
    const catName = cat.name?.toLowerCase();
    const productCategoryName =
      typeof productCategory === "string" ? productCategory.toLowerCase() : "";
    return (
      productCategoryId === catId ||
      productCategoryId === catSlug ||
      productCategoryName === catId ||
      productCategoryName === catSlug ||
      productCategoryName === (catSlug as string) ||
      productCategoryName === (catName || "")
    );
  };

  // Fetch products from API
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const params = new URLSearchParams({
          gender: "womens",
          ...(searchParams.search && { search: searchParams.search }),
          ...(selectedCategory !== "all" && {
            category_slug: selectedCategory,
          }),
          ...(searchParams.filter === "featured" && { is_featured: "true" }),
        });

        const response = await fetch(`/api/products?${params}`);
        if (!response.ok) {
          throw new Error("Failed to fetch products");
        }

        const data = await response.json();
        const items = Array.isArray(data?.data)
          ? data.data
          : Array.isArray(data)
          ? data
          : [];
        // Normalize image_url for display: prefer first image_urls entry
        const normalized = items.map((p: any) => ({
          ...p,
          image_url:
            p?.image_url ||
            (Array.isArray(p?.image_urls) ? p.image_urls[0] : undefined),
        }));
        setProducts(normalized);
      } catch (error) {
        console.error("Error fetching products:", error);
      } finally {
        setIsLoading(false);
      }
    };

    // Only fetch if we have a selected category
    if (selectedCategory) {
      fetchProducts();
    }
  }, [searchParams.search, searchParams.filter, selectedCategory]);

  // Filter products by category
  const filteredProducts = useMemo(() => {
    if (selectedCategory === "all") return products;
    return products; // already filtered by API when category_slug provided
  }, [selectedCategory, products]);

  // Group products by category for section display
  const productsByCategory = useMemo(() => {
    const grouped: { [key: string]: Product[] } = {};
    categories.forEach((cat) => {
      grouped[cat.id] = products.filter((product) =>
        categoryMatchesProduct(product, cat)
      );
    });
    return grouped;
  }, [categories, products]);

  const handleCategoryChange = useCallback((categoryId: string) => {
    setSelectedCategory(categoryId);
    setIsLoading(true);
    // Immediately clear products to prevent showing stale data
    setProducts([]);
  }, []);

  const { addItem } = useCart();

  /**
   * Handles adding product to cart with proper cart context integration
   */
  const handleAddToCart = (e: React.MouseEvent, productId: string) => {
    e.preventDefault();
    e.stopPropagation();

    // Find the product by ID
    const product = products.find((p: Product) => p.id === productId);
    if (product && (product.stock_quantity || 0) > 0) {
      addItem({
        product: {
          ...product,
          image_url:
            (product.image_urls && product.image_urls[0]) || product.image_url,
        } as any,
        quantity: 1,
        selectedSize: undefined,
        selectedColor: undefined,
      });
      setLastAddedName(product.name);
      setModalOpen(true);
    }
  };

  return (
    <div className="space-y-8">
      {/* Shop by Category - simple, single-line scroller */}
      <div className="w-full">
        {/* Section Header */}
        <div className="text-center mb-4 md:mb-6">
          <h2 className="text-xl md:text-2xl lg:text-3xl font-semibold text-gray-900 mb-1">
            Shop by Category
          </h2>
          <p className="text-gray-600 text-sm md:text-base max-w-2xl mx-auto">
            Discover our curated collection across different categories
          </p>
        </div>

        {/* Horizontal scroller */}
        <div className="relative">
          <div
            className="flex items-stretch gap-3 md:gap-4 overflow-x-auto scrollbar-hide snap-x snap-mandatory scroll-smooth -mx-1 px-1 pb-2"
            role="tablist"
            aria-label="Womens categories"
          >
            {/* All */}
            <motion.button
              whileHover={{ scale: 1.01 }}
              whileTap={{ scale: 0.99 }}
              onClick={() => handleCategoryChange("all")}
              disabled={isLoading}
              role="tab"
              aria-selected={selectedCategory === "all"}
              className={cn(
                "group relative flex-none w-[150px] sm:w-[170px] md:w-[190px] rounded-xl border bg-white text-left",
                "px-4 py-3 transition-all duration-200 hover:bg-gray-50 hover:shadow-md",
                selectedCategory === "all"
                  ? "border-gray-700 ring-2 ring-gray-700/40 shadow"
                  : "border-gray-200",
                isLoading && "opacity-50 cursor-not-allowed"
              )}
            >
              <div className="flex items-center gap-3">
                <div
                  className={cn(
                    "h-14 w-14 rounded-lg overflow-hidden flex items-center justify-center transition-transform bg-gray-50",
                    "group-hover:-translate-y-0.5"
                  )}
                >
                  <Image
                    src="/assets/icon/womens.jpg"
                    alt="All Products"
                    width={56}
                    height={56}
                    className="h-full w-full object-cover"
                    loading="lazy"
                  />
                </div>
                <div className="min-w-0">
                  <div className="text-sm font-medium text-gray-900 truncate">
                    All Products
                  </div>
                </div>
              </div>
              {selectedCategory === "all" && (
                <span className="pointer-events-none absolute left-3 right-3 -bottom-[2px] h-0.5 bg-gray-800 rounded-full" />
              )}
            </motion.button>

            {/* Category Items */}
            {displayCategories.map((cat) => (
              <motion.button
                key={cat.id}
                whileHover={{ scale: 1.01 }}
                whileTap={{ scale: 0.99 }}
                onClick={() => handleCategoryChange(cat.id)}
                disabled={isLoading}
                role="tab"
                aria-selected={selectedCategory === cat.id}
                className={cn(
                  "group relative flex-none w-[150px] sm:w-[170px] md:w-[190px] rounded-xl border bg-white text-left",
                  "px-4 py-3 transition-all duration-200 hover:bg-gray-50 hover:shadow-md",
                  selectedCategory === cat.id
                    ? "border-gray-700 ring-2 ring-gray-700/40 shadow"
                    : "border-gray-200",
                  isLoading && "opacity-50 cursor-not-allowed"
                )}
              >
                <div className="flex items-center gap-3">
                  <div
                    className={cn(
                      "h-14 w-14 rounded-lg overflow-hidden flex items-center justify-center bg-gray-50 transition-transform",
                      "group-hover:-translate-y-0.5"
                    )}
                  >
                    <Image
                      src={cat.icon}
                      alt={cat.name}
                      width={56}
                      height={56}
                      className="h-full w-full object-cover"
                      loading="lazy"
                    />
                  </div>
                  <div className="min-w-0">
                    <div className="text-sm font-medium text-gray-900 truncate">
                      {cat.name}
                    </div>
                  </div>
                </div>
                {selectedCategory === cat.id && (
                  <span className="pointer-events-none absolute left-3 right-3 -bottom-[2px] h-0.5 bg-gray-800 rounded-full" />
                )}
              </motion.button>
            ))}
          </div>
        </div>
      </div>

      {/* Results Count */}
      <div className="flex items-center justify-between">
        <div className="text-gray-600">
          {isLoading ? (
            <span className="flex items-center gap-2">
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-pink-500"></div>
              Loading products...
            </span>
          ) : (
            <>
              Showing {filteredProducts.length}{" "}
              {filteredProducts.length === 1 ? "product" : "products"}
              {selectedCategory !== "all" && (
                <span className="ml-1">
                  in{" "}
                  {categories.find((cat) => cat.id === selectedCategory)
                    ?.name || "category"}
                </span>
              )}
            </>
          )}
        </div>
      </div>

      {/* Loading State */}
      {isLoading && (
        <div className="grid gap-6 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="animate-pulse">
              <div className="bg-gray-200 aspect-square rounded-2xl mb-4"></div>
              <div className="h-4 bg-gray-200 rounded mb-2"></div>
              <div className="h-3 bg-gray-200 rounded w-2/3"></div>
            </div>
          ))}
        </div>
      )}

      {/* Category Sections or Filtered Products */}
      {!isLoading && (
        <AnimatePresence mode="wait">
          <motion.div
            key={
              selectedCategory === "all" ? "all-products" : "filtered-products"
            }
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.3 }}
            className="grid gap-6 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
          >
            {(selectedCategory === "all" ? products : filteredProducts).map(
              (product) => (
                <ProductCard
                  key={product.id}
                  product={{
                    ...product,
                    id: product.id.toString(),
                  }}
                  viewMode="grid"
                  onAddToCart={handleAddToCart}
                />
              )
            )}
          </motion.div>
        </AnimatePresence>
      )}

      {/* No Results */}
      {!isLoading &&
        filteredProducts.length === 0 &&
        selectedCategory !== "all" && (
          <div className="text-center py-12">
            <div className="text-gray-400 text-6xl mb-4">🔍</div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">
              No products found
            </h3>
            <p className="text-gray-600 mb-4">
              Try adjusting your search or filter criteria
            </p>
            <button
              onClick={() => setSelectedCategory("all")}
              className="px-6 py-3 bg-pink-500 text-white rounded-xl hover:bg-pink-600 transition-colors duration-200"
            >
              Show All Categories
            </button>
          </div>
        )}
      <AddedToBagModal
        open={modalOpen}
        productName={lastAddedName}
        onClose={() => setModalOpen(false)}
        onCheckout={() => {
          window.location.href = "/checkout";
        }}
      />
    </div>
  );
}

/**
 * Enhanced category section component with beautiful container design
 */
interface CategorySectionProps {
  category: CategoryItem;
  products: Product[];
  onAddToCart: (e: React.MouseEvent, productId: string) => void;
}

function CategorySection({
  category,
  products,
  onAddToCart,
}: CategorySectionProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="relative bg-gradient-to-br from-white via-rose-50/30 to-purple-50/30 rounded-3xl p-6 md:p-8 shadow-sm border border-white/40 backdrop-blur-sm overflow-hidden"
    >
      {/* Background Decorative Elements */}
      <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-pink-100/40 to-purple-100/40 rounded-full blur-3xl -translate-y-16 translate-x-16" />
      <div className="absolute bottom-0 left-0 w-24 h-24 bg-gradient-to-tr from-rose-100/40 to-pink-100/40 rounded-full blur-2xl translate-y-12 -translate-x-12" />

      <div className="relative z-10 space-y-6">
        {/* Enhanced Category Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4 md:gap-6">
            <div className="relative">
              <div className="w-16 h-16 md:w-20 md:h-20 rounded-2xl overflow-hidden border-3 border-white shadow-lg bg-white">
                <Image
                  src={category.icon}
                  alt={category.name}
                  width={80}
                  height={80}
                  className="w-full h-full object-cover"
                />
              </div>
              {/* Icon decoration */}
              <div className="absolute -top-2 -right-2 w-6 h-6 bg-gradient-to-br from-pink-400 to-purple-500 rounded-full flex items-center justify-center">
                <div className="w-2 h-2 bg-white rounded-full" />
              </div>
            </div>
            <div>
              <h3 className="text-2xl md:text-3xl font-bold bg-gradient-to-r from-gray-900 via-rose-800 to-purple-900 bg-clip-text text-transparent">
                {category.name}
              </h3>
              <p className="text-gray-600 text-sm md:text-base mt-1">
                {category.description}
              </p>
              <div className="flex items-center gap-2 mt-2">
                <span className="text-xs font-medium text-pink-600 bg-pink-100 px-3 py-1 rounded-full">
                  {products.length} Products
                </span>
                <span className="text-xs text-gray-500">•</span>
                <span className="text-xs text-gray-500">
                  Curated Collection
                </span>
              </div>
            </div>
          </div>
          <Link
            href={`/womens/${category.id}`}
            className="group flex items-center gap-2 px-4 md:px-6 py-2 md:py-3 bg-gradient-to-r from-pink-500 to-purple-600 text-white rounded-xl hover:from-pink-600 hover:to-purple-700 transition-all duration-200 shadow-md hover:shadow-lg font-medium text-sm md:text-base"
          >
            <span>View All</span>
            <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform duration-200" />
          </Link>
        </div>

        {/* Enhanced Product Grid Container */}
        <div className="relative">
          {/* Gradient overlays for scroll indication */}
          <div className="absolute left-0 top-0 bottom-0 w-8 bg-gradient-to-r from-white via-rose-50/30 to-transparent z-10 pointer-events-none rounded-l-2xl" />
          <div className="absolute right-0 top-0 bottom-0 w-8 bg-gradient-to-l from-purple-50/30 via-rose-50/30 to-transparent z-10 pointer-events-none rounded-r-2xl" />

          <div className="bg-white/60 backdrop-blur-sm rounded-2xl p-4 md:p-6 border border-white/50">
            <div className="flex gap-4 md:gap-6 overflow-x-auto scrollbar-hide pb-2 scroll-smooth">
              {products.slice(0, 8).map((product, index) => (
                <motion.div
                  key={product.id}
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.3, delay: index * 0.1 }}
                  className="flex-shrink-0 w-64 md:w-72"
                >
                  <ProductCard
                    product={{
                      ...product,
                      id: product.id.toString(),
                    }}
                    viewMode="grid"
                    onAddToCart={onAddToCart}
                  />
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

/**
 * Enhanced product card component
 */
interface ProductCardProps {
  product: Product;
  viewMode: "grid" | "list";
  onAddToCart: (e: React.MouseEvent, productId: string) => void;
}

function ProductCard({ product, viewMode, onAddToCart }: ProductCardProps) {
  const discount = product.original_price
    ? Math.round(
        ((product.original_price - product.price) / product.original_price) *
          100
      )
    : 0;

  if (viewMode === "list") {
    return (
      <Link href={`/products/${(product as any).slug || product.id}`}>
        <motion.div
          whileHover={{ y: -2 }}
          className="group bg-white rounded-2xl shadow-sm hover:shadow-lg transition-all duration-300 p-6 border border-gray-100"
        >
          <div className="flex gap-6">
            {/* Product Image */}
            <div className="relative w-32 h-32 flex-shrink-0">
              <Image
                src={
                  (product.image_urls && product.image_urls[0]) ||
                  product.image_url ||
                  "/placeholder-image.svg"
                }
                alt={product.name}
                fill
                className="object-cover rounded-xl"
              />
              {(product.is_featured || product.featured) && (
                <span className="absolute -top-2 -left-2 bg-pink-500 text-white text-xs px-3 py-1 rounded-full font-medium">
                  Featured
                </span>
              )}
              {(!product.stock_quantity || product.stock_quantity === 0) && (
                <div className="absolute inset-0 bg-black bg-opacity-50 rounded-xl flex items-center justify-center">
                  <span className="text-white text-sm font-medium">
                    Out of Stock
                  </span>
                </div>
              )}
            </div>

            {/* Product Info */}
            <div className="flex-1 min-w-0">
              <h3 className="font-semibold text-gray-900 text-lg mb-2 group-hover:text-pink-600 transition-colors duration-200">
                {product.name}
              </h3>
              {/* Removed rating and review count */}
              <div className="flex items-center gap-3 mb-4">
                <span className="text-2xl font-bold text-gray-900">
                  {formatPrice(product.price)}
                </span>
                {product.original_price && (
                  <>
                    <span className="text-lg text-gray-500 line-through">
                      {formatPrice(product.original_price)}
                    </span>
                    <span className="text-sm text-green-600 font-medium bg-green-100 px-2 py-1 rounded-full">
                      -{discount}%
                    </span>
                  </>
                )}
              </div>
            </div>

            {/* Actions */}
            <div className="flex flex-col justify-center">
              <button
                onClick={(e) => onAddToCart(e, product.id)}
                disabled={
                  !product.stock_quantity || product.stock_quantity === 0
                }
                className={cn(
                  "px-6 py-3 rounded-xl font-medium transition-all duration-200",
                  product.stock_quantity && product.stock_quantity > 0
                    ? "bg-pink-500 text-white hover:bg-pink-600 md:opacity-0 md:group-hover:opacity-100"
                    : "bg-gray-300 text-gray-500 cursor-not-allowed"
                )}
              >
                {product.stock_quantity && product.stock_quantity > 0
                  ? "Add to Cart"
                  : "Out of Stock"}
              </button>
            </div>
          </div>
        </motion.div>
      </Link>
    );
  }

  return (
    <Link href={`/products/${(product as any).slug || product.id}`}>
      <motion.div
        whileHover={{ y: -8 }}
        className="group bg-white rounded-2xl shadow-sm hover:shadow-xl transition-all duration-300 overflow-hidden border border-gray-100"
      >
        {/* Product Image */}
        <div className="relative aspect-square overflow-hidden">
          <Image
            src={
              (product.image_urls && product.image_urls[0]) ||
              product.image_url ||
              "/placeholder-image.svg"
            }
            alt={product.name}
            fill
            className="object-cover group-hover:scale-105 transition-transform duration-300"
          />
          {product.featured && (
            <span className="absolute top-4 left-4 bg-pink-500 text-white text-xs px-3 py-1 rounded-full font-medium z-10">
              Featured
            </span>
          )}
          {discount > 0 && (
            <span className="absolute top-4 right-4 bg-green-500 text-white text-xs px-3 py-1 rounded-full font-medium z-10">
              -{discount}%
            </span>
          )}
          {(!product.stock_quantity || product.stock_quantity === 0) && (
            <div className="absolute inset-0 bg-black bg-opacity-50 flex items-center justify-center z-10">
              <span className="text-white font-medium">Out of Stock</span>
            </div>
          )}
        </div>

        {/* Product Info */}
        <div className="p-6">
          <h3 className="font-semibold text-gray-900 text-lg mb-3 group-hover:text-pink-600 transition-colors duration-200">
            {product.name}
          </h3>

          {/* Removed rating stars and review count */}

          {/* Price */}
          <div className="flex items-center gap-3 mb-6">
            <span className="text-xl font-bold text-gray-900">
              {formatPrice(product.price)}
            </span>
            {product.original_price && (
              <>
                <span className="text-sm text-gray-500 line-through">
                  {formatPrice(product.original_price)}
                </span>
                <span className="text-xs text-green-600 font-medium bg-green-100 px-2 py-1 rounded-full">
                  -{discount}%
                </span>
              </>
            )}
          </div>

          {/* Add to Cart Button */}
          <button
            onClick={(e) => onAddToCart(e, product.id)}
            disabled={!product.stock_quantity || product.stock_quantity === 0}
            className={cn(
              "w-full py-3 px-4 rounded-xl font-medium transition-all duration-200",
              product.stock_quantity && product.stock_quantity > 0
                ? "bg-pink-500 text-white hover:bg-pink-600 md:opacity-0 md:group-hover:opacity-100"
                : "bg-gray-300 text-gray-500 cursor-not-allowed"
            )}
          >
            {product.stock_quantity && product.stock_quantity > 0
              ? "Add to Cart"
              : "Out of Stock"}
          </button>
        </div>
      </motion.div>
    </Link>
  );
}
