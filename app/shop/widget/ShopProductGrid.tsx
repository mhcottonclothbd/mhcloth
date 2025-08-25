"use client";

import AddedToBagModal from "@/components/AddedToBagModal";
import Button from "@/components/Button";
import { useCart } from "@/lib/cart-context";
import { formatPrice } from "@/lib/utils";
import { Product } from "@/types";
import { AnimatePresence, motion } from "framer-motion";
import { Eye, ShoppingCart } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";

interface ShopProductGridProps {
  category: string;
  searchTerm: string;
  sortBy: string;
  filterBy: string;
  viewMode: "grid" | "list";
  isLoading: boolean;
  onLoadingChange: (loading: boolean) => void;
}

export default function ShopProductGrid({
  category,
  searchTerm,
  sortBy,
  filterBy,
  viewMode,
  isLoading,
  onLoadingChange,
}: ShopProductGridProps) {
  const [products, setProducts] = useState<Product[]>([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [lastAddedName, setLastAddedName] = useState<string | undefined>();
  const { addItem } = useCart();

  // Fetch products from API
  useEffect(() => {
    const fetchProducts = async () => {
      onLoadingChange(true);
      try {
        const params = new URLSearchParams();

        if (category !== "all") {
          params.set("gender", category);
        }

        if (searchTerm) {
          params.set("search", searchTerm);
        }

        if (filterBy === "featured") {
          params.set("is_featured", "true");
        }

        if (filterBy === "on-sale") {
          params.set("on_sale", "true");
        }

        const response = await fetch(`/api/products?${params}`);
        if (!response.ok) {
          throw new Error("Failed to fetch products");
        }

        const data = await response.json();
        let fetchedProducts = Array.isArray(data?.data) ? data.data : [];

        // Normalize image URLs
        fetchedProducts = fetchedProducts.map((product: any) => ({
          ...product,
          image_url:
            product.image_url ||
            (Array.isArray(product.image_urls)
              ? product.image_urls[0]
              : undefined),
        }));

        // Filter out out of stock products
        fetchedProducts = fetchedProducts.filter((product: Product) => {
          const stockCount = product.stock_quantity || product.stock || 0;
          return stockCount > 0;
        });

        // Sort products
        fetchedProducts.sort((a: Product, b: Product) => {
          switch (sortBy) {
            case "price_asc":
              return (a.price || 0) - (b.price || 0);
            case "price_desc":
              return (b.price || 0) - (a.price || 0);
            case "name_asc":
              return a.name.localeCompare(b.name);
            case "name_desc":
              return b.name.localeCompare(a.name);
            case "newest":
              return (
                new Date(b.created_at || 0).getTime() -
                new Date(a.created_at || 0).getTime()
              );
            case "featured":
            default:
              return (
                (b.is_featured || b.featured ? 1 : 0) -
                (a.is_featured || a.featured ? 1 : 0)
              );
          }
        });

        setProducts(fetchedProducts);
      } catch (error) {
        console.error("Error fetching products:", error);
        setProducts([]);
      } finally {
        onLoadingChange(false);
      }
    };

    fetchProducts();
  }, [category, searchTerm, sortBy, filterBy, onLoadingChange]);

  const handleAddToCart = (e: React.MouseEvent, product: Product) => {
    e.preventDefault();
    e.stopPropagation();

    if (product.stock_quantity && product.stock_quantity > 0) {
      addItem({
        product: {
          ...product,
          image_url:
            product.image_url || (product.image_urls && product.image_urls[0]),
        } as any,
        quantity: 1,
        selectedSize: undefined,
        selectedColor: undefined,
      });
      setLastAddedName(product.name);
      setModalOpen(true);
    }
  };

  // Loading skeleton
  if (isLoading) {
    return (
      <div
        className={
          viewMode === "grid"
            ? "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6"
            : "space-y-4"
        }
      >
        {Array.from({ length: 6 }).map((_, i) => (
          <ProductCardSkeleton key={i} viewMode={viewMode} delay={i * 100} />
        ))}
      </div>
    );
  }

  // Empty state
  if (products.length === 0) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="min-h-[60vh] flex items-center justify-center"
      >
        <div className="text-center py-16 max-w-md mx-auto">
          <div className="text-6xl mb-4">🔍</div>
          <h2 className="text-2xl font-bold text-gray-900 mb-4">
            No products found
          </h2>
          <p className="text-gray-600 leading-relaxed mb-6">
            {searchTerm
              ? `No products found for "${searchTerm}"`
              : "Try adjusting your search or filter criteria"}
          </p>
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <p className="text-blue-800 text-sm font-medium">
              💡 Try different keywords or browse all categories
            </p>
          </div>
        </div>
      </motion.div>
    );
  }

  return (
    <>
      {/* Results Count */}
      <div className="mb-6">
        <p className="text-gray-600">
          Showing {products.length} product{products.length !== 1 ? "s" : ""}
          {category !== "all" && (
            <span className="ml-1">
              in{" "}
              {category === "mens"
                ? "Men's"
                : category === "womens"
                ? "Women's"
                : "Kids"}{" "}
              category
            </span>
          )}
        </p>
      </div>

      {/* Product Grid */}
      <div
        className={
          viewMode === "grid"
            ? "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6"
            : "space-y-4"
        }
      >
        <AnimatePresence mode="wait">
          {products.map((product, index) => (
            <ProductCard
              key={product.id}
              product={product}
              viewMode={viewMode}
              onAddToCart={handleAddToCart}
              index={index}
            />
          ))}
        </AnimatePresence>
      </div>

      <AddedToBagModal
        open={modalOpen}
        productName={lastAddedName}
        onClose={() => setModalOpen(false)}
        onCheckout={() => {
          window.location.href = "/checkout";
        }}
      />
    </>
  );
}

// Product Card Component
interface ProductCardProps {
  product: Product;
  viewMode: "grid" | "list";
  onAddToCart: (e: React.MouseEvent, product: Product) => void;
  index: number;
}

function ProductCard({
  product,
  viewMode,
  onAddToCart,
  index,
}: ProductCardProps) {
  const discount = product.original_price
    ? Math.round(
        ((product.original_price - product.price) / product.original_price) *
          100
      )
    : 0;

  const stockCount = product.stock_quantity || product.stock || 0;
  const isOutOfStock = stockCount === 0;
  const isFeatured = product.is_featured || product.featured;

  if (viewMode === "list") {
    return (
      <Link href={`/products/${(product as any).slug || product.id}`}>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: index * 0.1 }}
          className="group bg-white rounded-2xl shadow-sm hover:shadow-lg transition-all duration-300 p-6 border border-gray-100"
        >
          <div className="flex gap-6">
            {/* Product Image */}
            <div className="relative w-32 h-32 flex-shrink-0">
              <Image
                src={product.image_url || "/placeholder-image.svg"}
                alt={product.name}
                fill
                className="object-cover rounded-xl"
              />
              {isFeatured && (
                <span className="absolute -top-2 -left-2 bg-blue-500 text-white text-xs px-3 py-1 rounded-full font-medium">
                  ⭐ Featured
                </span>
              )}
              {isOutOfStock && (
                <div className="absolute inset-0 bg-black bg-opacity-50 rounded-xl flex items-center justify-center">
                  <span className="text-white text-sm font-medium">
                    Out of Stock
                  </span>
                </div>
              )}
            </div>

            {/* Product Info */}
            <div className="flex-1 min-w-0">
              <h3 className="font-semibold text-gray-900 text-lg mb-4 group-hover:text-blue-600 transition-colors duration-200">
                {product.name}
              </h3>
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
                onClick={(e) => onAddToCart(e, product)}
                disabled={isOutOfStock}
                className={`
                  px-6 py-3 rounded-xl font-medium transition-all duration-200
                  ${
                    isOutOfStock
                      ? "bg-gray-300 text-gray-500 cursor-not-allowed"
                      : "bg-blue-500 text-white hover:bg-blue-600 md:opacity-0 md:group-hover:opacity-100"
                  }
                `}
              >
                {isOutOfStock ? "Out of Stock" : "Add to Cart"}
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
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: index * 0.1 }}
        className="group bg-white rounded-2xl shadow-sm hover:shadow-xl transition-all duration-300 overflow-hidden border border-gray-100"
      >
        {/* Product Image */}
        <div className="relative aspect-square overflow-hidden">
          <Image
            src={product.image_url || "/placeholder-image.svg"}
            alt={product.name}
            fill
            className="object-cover group-hover:scale-105 transition-transform duration-300"
          />

          {/* Badges */}
          {isFeatured && (
            <span className="absolute top-4 left-4 bg-blue-500 text-white text-xs px-3 py-1 rounded-full font-medium z-10">
              ⭐ Featured
            </span>
          )}
          {discount > 0 && (
            <span className="absolute top-4 right-4 bg-green-500 text-white text-xs px-3 py-1 rounded-full font-medium z-10">
              -{discount}%
            </span>
          )}

          {/* Out of Stock Overlay */}
          {isOutOfStock && (
            <div className="absolute inset-0 bg-black bg-opacity-50 flex items-center justify-center z-10">
              <span className="text-white font-medium text-lg">
                Out of Stock
              </span>
            </div>
          )}

          {/* Hover Actions */}
          {!isOutOfStock && (
            <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center gap-2">
              <Button
                variant="secondary"
                size="sm"
                className="bg-white/90 hover:bg-white text-gray-900"
              >
                <Eye className="w-4 h-4 mr-1" />
                View
              </Button>
              <Button
                variant="primary"
                size="sm"
                onClick={(e) => onAddToCart(e, product)}
                className="bg-blue-600 hover:bg-blue-700 text-white"
              >
                <ShoppingCart className="w-4 h-4 mr-1" />
                Add
              </Button>
            </div>
          )}
        </div>

        {/* Product Info */}
        <div className="p-6">
          <h3 className="font-semibold text-gray-900 text-lg mb-4 group-hover:text-blue-600 transition-colors duration-200">
            {product.name}
          </h3>

          {/* Price */}
          <div className="flex items-center gap-3 mb-4">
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
            onClick={(e) => onAddToCart(e, product)}
            className="w-full py-3 px-4 rounded-xl font-medium transition-all duration-200 bg-blue-500 text-white hover:bg-blue-600"
          >
            Add to Cart
          </button>
        </div>
      </motion.div>
    </Link>
  );
}

// Loading Skeleton Component
function ProductCardSkeleton({
  viewMode,
  delay = 0,
}: {
  viewMode: "grid" | "list";
  delay?: number;
}) {
  if (viewMode === "list") {
    return (
      <div
        className="animate-pulse bg-white rounded-2xl p-6 border border-gray-100"
        style={{ animationDelay: `${delay}ms` }}
      >
        <div className="flex gap-6">
          <div className="w-32 h-32 bg-gray-200 rounded-xl flex-shrink-0"></div>
          <div className="flex-1 space-y-3">
            <div className="h-6 bg-gray-200 rounded w-3/4"></div>
            <div className="space-y-2">
              <div className="h-4 bg-gray-200 rounded w-full"></div>
              <div className="h-4 bg-gray-200 rounded w-2/3"></div>
            </div>
            <div className="h-8 bg-gray-200 rounded w-1/3"></div>
          </div>
          <div className="w-24 h-10 bg-gray-200 rounded-xl"></div>
        </div>
      </div>
    );
  }

  return (
    <div
      className="animate-pulse bg-white rounded-2xl border border-gray-100 overflow-hidden"
      style={{ animationDelay: `${delay}ms` }}
    >
      <div className="aspect-square bg-gray-200"></div>
      <div className="p-6 space-y-3">
        <div className="h-6 bg-gray-200 rounded w-3/4"></div>
        <div className="space-y-2">
          <div className="h-4 bg-gray-200 rounded w-full"></div>
          <div className="h-4 bg-gray-200 rounded w-2/3"></div>
        </div>
        <div className="h-8 bg-gray-200 rounded w-1/3"></div>
        <div className="h-10 bg-gray-200 rounded-xl"></div>
      </div>
    </div>
  );
}
