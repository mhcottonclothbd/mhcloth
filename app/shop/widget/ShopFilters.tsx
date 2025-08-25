"use client";

import { Card, CardContent, CardHeader } from "@/components/Card";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";
import { Filter, X } from "lucide-react";

interface ShopFiltersProps {
  currentFilters: {
    category: string;
    search: string;
    sort: string;
    filter: string;
  };
  onFiltersChange: (
    updates: Partial<ShopFiltersProps["currentFilters"]>
  ) => void;
}

const filterOptions = [
  { id: "all", name: "All Products", icon: "🛍️" },
  { id: "featured", name: "Featured Products", icon: "⭐" },
  { id: "new-arrivals", name: "New Arrivals", icon: "🆕" },
  { id: "on-sale", name: "On Sale", icon: "🏷️" },
  { id: "in-stock", name: "In Stock", icon: "✅" },
];

export default function ShopFilters({
  currentFilters,
  onFiltersChange,
}: ShopFiltersProps) {
  const hasActiveFilters = currentFilters.filter !== "all";

  const clearAllFilters = () => {
    onFiltersChange({ filter: "all" });
  };

  return (
    <div className="space-y-6">
      {/* Filter Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Filter className="w-5 h-5 text-gray-600" />
          <h2 className="text-lg font-semibold text-gray-900">Filters</h2>
        </div>

        {hasActiveFilters && (
          <Button
            variant="ghost"
            size="sm"
            onClick={clearAllFilters}
            className="text-sm text-gray-600 hover:text-gray-900"
          >
            <X className="w-4 h-4 mr-1" />
            Clear All
          </Button>
        )}
      </div>

      {/* Filter Options */}
      <Card>
        <CardHeader>
          <h3 className="font-medium text-gray-900">Product Filters</h3>
        </CardHeader>
        <CardContent className="space-y-2">
          {filterOptions.map((filter) => (
            <motion.button
              key={filter.id}
              onClick={() => onFiltersChange({ filter: filter.id })}
              className={`
                w-full flex items-center p-3 rounded-lg text-left transition-all duration-200
                ${
                  currentFilters.filter === filter.id
                    ? "bg-blue-50 text-blue-700 border border-blue-200 shadow-sm"
                    : "hover:bg-gray-50 text-gray-700 border border-transparent"
                }
              `}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              <span className="text-lg mr-3">{filter.icon}</span>
              <span className="text-sm font-medium">{filter.name}</span>
            </motion.button>
          ))}
        </CardContent>
      </Card>

      {/* Active Filters Summary */}
      {hasActiveFilters && (
        <Card className="border-blue-200 bg-blue-50">
          <CardContent className="p-4">
            <h4 className="text-sm font-medium text-blue-900 mb-2">
              Active Filters
            </h4>
            <div className="space-y-1">
              {currentFilters.filter !== "all" && (
                <div className="flex items-center justify-between text-sm text-blue-700">
                  <span>
                    Filter:{" "}
                    {
                      filterOptions.find((f) => f.id === currentFilters.filter)
                        ?.name
                    }
                  </span>
                  <button
                    onClick={() => onFiltersChange({ filter: "all" })}
                    className="text-blue-600 hover:text-blue-800"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Quick Stats */}
      <Card className="bg-gradient-to-br from-gray-50 to-gray-100">
        <CardContent className="p-4">
          <h4 className="text-sm font-medium text-gray-900 mb-3">
            Quick Stats
          </h4>
          <div className="space-y-2 text-sm text-gray-600">
            <div className="flex justify-between">
              <span>Men's Products:</span>
              <span className="font-medium">150+</span>
            </div>
            <div className="flex justify-between">
              <span>Women's Products:</span>
              <span className="font-medium">200+</span>
            </div>
            <div className="flex justify-between">
              <span>Kids' Products:</span>
              <span className="font-medium">80+</span>
            </div>
            <div className="flex justify-between">
              <span>Featured Items:</span>
              <span className="font-medium">25+</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Help Section */}
      <Card className="border-green-200 bg-green-50">
        <CardContent className="p-4">
          <h4 className="text-sm font-medium text-green-900 mb-2">
            💡 Shopping Tips
          </h4>
          <ul className="text-xs text-green-700 space-y-1">
            <li>• Use search to find specific items</li>
            <li>• Filter by category for targeted results</li>
            <li>• Check stock status before adding to cart</li>
            <li>• Sort by price to find best deals</li>
          </ul>
        </CardContent>
      </Card>
    </div>
  );
}
