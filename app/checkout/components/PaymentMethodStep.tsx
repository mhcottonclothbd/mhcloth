"use client";

import { motion } from "framer-motion";
import { CheckCircle, CreditCard } from "lucide-react";
import { CheckoutFormData } from "./CheckoutForm";

interface PaymentMethodStepProps {
  formData: Partial<CheckoutFormData>;
  updateFormData: (data: Partial<CheckoutFormData>) => void;
  onNext: () => void;
  onPrev: () => void;
  isSubmitting: boolean;
  submitError: string | null;
}

export default function PaymentMethodStep({
  formData,
  updateFormData,
  onNext,
  onPrev,
  isSubmitting,
  submitError,
}: PaymentMethodStepProps) {
  const handleSubmit = () => {
    onNext();
  };

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="space-y-6"
    >
      {/* Header */}
      <div className="text-center">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">
          Payment Method
        </h2>
        <p className="text-gray-600">
          Choose how you'd like to pay for your order
        </p>
      </div>

      {/* Cash on Delivery Only */}
      <div className="bg-green-50 border-2 border-green-200 rounded-xl p-6">
        <div className="flex items-center space-x-4">
          <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
            <CreditCard className="w-6 h-6 text-green-600" />
          </div>
          <div className="flex-1">
            <h3 className="text-lg font-semibold text-green-900">
              Cash on Delivery (COD)
            </h3>
            <p className="text-green-700">
              Pay with cash when your order is delivered
            </p>
          </div>
          <CheckCircle className="w-6 h-6 text-green-600" />
        </div>

        <div className="mt-4 p-4 bg-white rounded-lg border border-green-200">
          <h4 className="font-medium text-green-900 mb-2">What to expect:</h4>
          <ul className="text-sm text-green-800 space-y-1">
            <li>• No upfront payment required</li>
            <li>• Pay with cash upon delivery</li>
            <li>• Secure and convenient</li>
            <li>• No additional fees</li>
          </ul>
        </div>
      </div>

      {/* Order Summary */}
      <div className="bg-gray-50 border border-gray-200 rounded-xl p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">
          Order Summary
        </h3>
        <div className="space-y-3 text-sm text-gray-700">
          <div className="flex justify-between">
            <span>Payment Method:</span>
            <span className="font-medium text-green-600">Cash on Delivery</span>
          </div>
          <div className="flex justify-between">
            <span>VAT:</span>
            <span className="font-medium">0%</span>
          </div>
          <div className="flex justify-between">
            <span>Processing Fee:</span>
            <span className="font-medium">0 ৳</span>
          </div>
        </div>
      </div>

      {/* Error Display */}
      {submitError && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-red-50 border border-red-200 rounded-xl p-4"
        >
          <p className="text-red-600 text-sm">{submitError}</p>
        </motion.div>
      )}

      {/* Navigation Buttons */}
      <div className="flex space-x-4 pt-6">
        <button
          onClick={onPrev}
          className="flex-1 px-6 py-3 border border-gray-300 text-gray-700 rounded-xl font-medium hover:bg-gray-50 transition-colors"
        >
          Previous
        </button>
        <button
          onClick={handleSubmit}
          disabled={isSubmitting}
          className="flex-1 px-6 py-3 bg-green-600 text-white rounded-xl font-medium hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          {isSubmitting ? (
            <div className="flex items-center justify-center space-x-2">
              <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
              <span>Processing...</span>
            </div>
          ) : (
            "Place Order"
          )}
        </button>
      </div>

      {/* Additional Information */}
      <div className="text-center text-sm text-gray-500">
        <p>By placing your order, you agree to our terms and conditions.</p>
        <p className="mt-1">Your order will be processed once confirmed.</p>
      </div>
    </motion.div>
  );
}
