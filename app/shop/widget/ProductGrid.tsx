"use client";

import { motion } from "framer-motion";
import { Package } from "lucide-react";

interface ProductGridProps {
  searchParams?: {
    category?: string;
    search?: string;
    sort?: string;
    filter?: string;
  };
  filters?: any;
  showWishlist?: boolean;
}

/**
 * Legacy ProductGrid component - now redirects to new system
 * This component is kept for backward compatibility
 */
export default function ProductGrid({
  searchParams,
  filters,
  showWishlist,
}: ProductGridProps) {
  return (
    <div className="min-h-[60vh] flex items-center justify-center">
      {/* Redirect Message */}
      <motion.div
        className="text-center py-16 max-w-md mx-auto"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
      >
        <Package className="w-20 h-20 text-gray-400 mx-auto mb-8" />
        <h2 className="text-2xl font-bold text-gray-900 mb-4">Shop Updated</h2>
        <p className="text-gray-600 leading-relaxed mb-6">
          Our shop has been redesigned with improved features and better
          performance.
        </p>
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <p className="text-blue-800 text-sm font-medium">
            💡 Please refresh the page to see the new shop interface!
          </p>
        </div>
      </motion.div>
    </div>
  );
}
