"use client";

import { motion } from "framer-motion";
import { Check } from "lucide-react";

interface AddedToBagModalProps {
  open: boolean;
  productName?: string;
  onClose: () => void;
  onCheckout: () => void;
}

export default function AddedToBagModal({
  open,
  productName,
  onClose,
  onCheckout,
}: AddedToBagModalProps) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[70] flex items-end sm:items-center justify-center">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />
      <motion.div
        initial={{ y: 40, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: 40, opacity: 0 }}
        className="relative z-10 w-full max-w-md mx-auto bg-white rounded-t-2xl sm:rounded-2xl shadow-xl p-5"
      >
        <div className="text-center space-y-3">
          <div className="mx-auto w-12 h-12 rounded-full bg-green-100 text-green-700 flex items-center justify-center">
            <Check className="w-6 h-6" />
          </div>
          <h3 className="text-lg font-semibold">Added to bag</h3>
          {productName ? (
            <p className="text-sm text-gray-600">{productName}</p>
          ) : null}
          <div className="flex gap-3 pt-2">
            <button
              className="flex-1 px-4 py-2 rounded-md bg-black text-white hover:bg-gray-800"
              onClick={onCheckout}
            >
              Checkout
            </button>
            <button
              className="flex-1 px-4 py-2 rounded-md border border-gray-300 hover:bg-gray-50"
              onClick={onClose}
            >
              Continue shopping
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
