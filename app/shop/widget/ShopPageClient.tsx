"use client";

import { motion } from "framer-motion";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";
import ShopProductGrid from "./ShopProductGrid";

export default function ShopPageClient() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const [searchTerm, setSearchTerm] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");

  // Parse search params
  const currentFilters = useMemo(() => {
    try {
      const sp = new URLSearchParams(searchParams?.toString());
      return {
        category: sp.get("category") || "all",
        search: sp.get("search") || "",
        sort: sp.get("sort") || "featured",
        filter: sp.get("filter") || "all",
      };
    } catch (err) {
      console.error("Error parsing search params:", err);
      return {
        category: "all",
        search: "",
        sort: "featured",
        filter: "all",
      };
    }
  }, [searchParams]);

  // Update URL with new filters
  const updateUrl = useCallback(
    (updates: Partial<typeof currentFilters>) => {
      try {
        const sp = new URLSearchParams(searchParams?.toString());

        Object.entries(updates).forEach(([key, value]) => {
          if (value && value !== "all") {
            sp.set(key, value);
          } else {
            sp.delete(key);
          }
        });

        router.push(`${pathname}?${sp.toString()}`, { scroll: false });
      } catch (err) {
        console.error("Error updating URL:", err);
      }
    },
    [router, pathname, searchParams]
  );

  // Handle category change with immediate loading state
  const handleCategoryChange = useCallback(
    (category: string) => {
      try {
        setSelectedCategory(category);
        setIsLoading(true);
        updateUrl({ category: category === "all" ? undefined : category });
      } catch (err) {
        console.error("Error changing category:", err);
        setIsLoading(false);
      }
    },
    [updateUrl]
  );

  // Handle search with debouncing
  useEffect(() => {
    try {
      const timeoutId = setTimeout(() => {
        if (searchTerm !== currentFilters.search) {
          updateUrl({ search: searchTerm || undefined });
        }
      }, 300);

      return () => clearTimeout(timeoutId);
    } catch (err) {
      console.error("Error handling search:", err);
    }
  }, [searchTerm, currentFilters.search, updateUrl]);

  // Initialize state from URL
  useEffect(() => {
    try {
      setSearchTerm(currentFilters.search);
      setSelectedCategory(currentFilters.category);
    } catch (err) {
      console.error("Error initializing state:", err);
    }
  }, [currentFilters]);

  const categories = [
    { id: "all", name: "All Products", icon: "🛍️" },
    { id: "mens", name: "Men's", icon: "👔" },
    { id: "womens", name: "Women's", icon: "👗" },
    { id: "kids", name: "Kids", icon: "🧸" },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-slate-100">
      <div className="relative">
        {/* Background decoration */}
        <div className="absolute inset-0 bg-gradient-to-br from-blue-50/30 via-transparent to-purple-50/30 backdrop-blur-3xl" />

        <div className="relative container mx-auto px-4 sm:px-6 lg:px-8 py-6 md:py-8">
          {/* Header Section */}
          <motion.div
            className="mb-6 md:mb-8"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
          >
            <div className="space-y-4 md:space-y-6">
              {/* Page Title */}
              <div className="text-center md:text-left">
                <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-2">
                  Shop Our Collection
                </h1>
                <p className="text-gray-600 text-lg">
                  Discover premium products for every style and occasion
                </p>
              </div>

              {/* Category Tabs - Mobile Optimized */}
              <div className="w-full">
                <div className="flex gap-2 overflow-x-auto scrollbar-hide pb-2">
                  {categories.map((category) => (
                    <motion.button
                      key={category.id}
                      onClick={() => handleCategoryChange(category.id)}
                      disabled={isLoading}
                      className={`
                        flex items-center gap-2 px-4 py-3 rounded-xl font-medium text-sm whitespace-nowrap
                        transition-all duration-200 flex-shrink-0
                        ${
                          selectedCategory === category.id
                            ? "bg-blue-600 text-white shadow-lg"
                            : "bg-white text-gray-700 hover:bg-gray-50 border border-gray-200"
                        }
                        ${isLoading && "opacity-50 cursor-not-allowed"}
                      `}
                      whileHover={{
                        scale: selectedCategory === category.id ? 1 : 1.02,
                      }}
                      whileTap={{ scale: 0.98 }}
                    >
                      <span className="text-lg">{category.icon}</span>
                      <span className="hidden sm:inline">{category.name}</span>
                      <span className="sm:hidden">
                        {category.name.split(" ")[0]}
                      </span>
                    </motion.button>
                  ))}
                </div>
              </div>

              {/* Search and Controls */}
              <div className="flex flex-col md:flex-row items-stretch md:items-center gap-3 md:gap-4">
                {/* Search Bar */}
                <div className="flex-1">
                  <div className="relative">
                    <input
                      type="text"
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      placeholder="Search products..."
                      className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:border-blue-500 focus:ring-blue-500 focus:outline-none"
                    />
                    <svg
                      className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                      />
                    </svg>
                  </div>
                </div>

                {/* Controls */}
                <div className="flex items-center gap-3">
                  {/* Sort Dropdown */}
                  <select
                    value={currentFilters.sort}
                    onChange={(e) => updateUrl({ sort: e.target.value })}
                    className="min-w-[140px] md:min-w-[160px] px-3 py-2 border border-gray-300 rounded-lg focus:border-blue-500 focus:ring-blue-500 focus:outline-none"
                  >
                    <option value="featured">Featured</option>
                    <option value="newest">Newest</option>
                    <option value="price_asc">Price: Low to High</option>
                    <option value="price_desc">Price: High to Low</option>
                    <option value="name_asc">Name: A to Z</option>
                    <option value="name_desc">Name: Z to A</option>
                  </select>

                  {/* View Mode Toggle */}
                  <div className="flex items-center bg-white border border-gray-300 rounded-lg p-1">
                    <button
                      onClick={() => setViewMode("grid")}
                      className={`p-2 rounded-md transition-colors ${
                        viewMode === "grid"
                          ? "bg-blue-100 text-blue-600"
                          : "hover:bg-gray-100"
                      }`}
                    >
                      <svg
                        className="w-4 h-4"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z"
                        />
                      </svg>
                    </button>
                    <button
                      onClick={() => setViewMode("list")}
                      className={`p-2 rounded-md transition-colors ${
                        viewMode === "list"
                          ? "bg-blue-100 text-blue-600"
                          : "hover:bg-gray-100"
                      }`}
                    >
                      <svg
                        className="w-4 h-4"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M4 6h16M4 12h16M4 18h16"
                        />
                      </svg>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Main Content */}
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 lg:gap-8">
            {/* Desktop Filters Sidebar */}
            <motion.aside
              className="hidden lg:block lg:col-span-1"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.3 }}
            >
              <div className="sticky top-6 space-y-6">
                <div className="bg-white rounded-lg p-6 shadow-sm border border-gray-200">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">
                    Filters
                  </h3>
                  <p className="text-gray-600 text-sm">
                    Filter options coming soon...
                  </p>
                </div>
              </div>
            </motion.aside>

            {/* Product Grid Section */}
            <motion.section
              className="lg:col-span-3"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.3 }}
            >
              {/* Loading state */}
              {isLoading && (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {Array.from({ length: 6 }).map((_, i) => (
                    <div
                      key={i}
                      className="animate-pulse bg-white rounded-2xl border border-gray-100 overflow-hidden"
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
                  ))}
                </div>
              )}

              {/* Product Grid */}
              <ShopProductGrid
                category={currentFilters.category}
                searchTerm={currentFilters.search}
                sortBy={currentFilters.sort}
                filterBy={currentFilters.filter}
                viewMode={viewMode}
                isLoading={isLoading}
                onLoadingChange={setIsLoading}
              />
            </motion.section>
          </div>
        </div>
      </div>
    </div>
  );
}
