"use client";

import { getDeliveryChargeByLocation } from "@/data/cities";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Calculator,
  CreditCard,
  MapPin,
  Truck,
} from "lucide-react";
import { useEffect, useState } from "react";

interface ShippingAddressData {
  address: string;
  city: string;
  state: string;
  zipCode?: string;
  country: "Bangladesh";
  locationType: "inside-dhaka" | "outside-dhaka";
}

interface SimplifiedShippingAddressProps {
  formData: ShippingAddressData;
  updateFormData: (
    data: Partial<{ shipping_address: ShippingAddressData }>
  ) => void;
  errors?: Record<string, string>;
  touched?: Record<string, boolean>;
  onBlur?: (field: string) => void;
  subtotal: number; // Product subtotal for delivery charge calculation
  onNext: () => void;
}

export default function SimplifiedShippingAddress({
  formData,
  updateFormData,
  errors = {},
  touched = {},
  onBlur,
  subtotal,
  onNext,
}: SimplifiedShippingAddressProps) {
  const [deliveryCharge, setDeliveryCharge] = useState(0);

  // Calculate delivery charge when location type changes
  useEffect(() => {
    if (formData.locationType) {
      const isDhaka = formData.locationType === "inside-dhaka";
      const charge = getDeliveryChargeByLocation(isDhaka);
      setDeliveryCharge(charge);
    }
  }, [formData.locationType]);

  // Handle input change
  const handleInputChange = (field: string, value: string) => {
    updateFormData({
      shipping_address: {
        ...formData,
        [field]: value,
      },
    });
  };

  // Handle location type change
  const handleLocationChange = (
    locationType: "inside-dhaka" | "outside-dhaka"
  ) => {
    updateFormData({
      shipping_address: {
        ...formData,
        locationType,
        city: "",
        state: "",
      },
    });
  };

  // Calculate totals
  const total = subtotal + deliveryCharge;
  const vat = 0; // 0% VAT as requested

  return (
    <div className="space-y-6">
      {/* Address Field */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Address <span className="text-red-500">*</span>
        </label>
        <textarea
          value={formData.address}
          onChange={(e) => handleInputChange("address", e.target.value)}
          onBlur={() => onBlur?.("shipping_address")}
          rows={3}
          className={`
            w-full px-4 py-3 border rounded-xl transition-all duration-200
            focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent
            ${
              errors.shipping_address && touched.shipping_address
                ? "border-red-300 bg-red-50"
                : "border-gray-300"
            }
          `}
          placeholder="Enter your full address..."
        />
        {errors.shipping_address && touched.shipping_address && (
          <motion.p
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-2 text-sm text-red-600"
          >
            {errors.shipping_address}
          </motion.p>
        )}
      </div>

      {/* Location Type Selection */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Delivery Location <span className="text-red-500">*</span>
        </label>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <button
            type="button"
            onClick={() => handleLocationChange("inside-dhaka")}
            className={`
              p-4 border-2 rounded-xl text-center transition-all duration-200
              ${
                formData.locationType === "inside-dhaka"
                  ? "border-blue-500 bg-blue-50 text-blue-700"
                  : "border-gray-300 hover:border-gray-400"
              }
            `}
          >
            <div className="flex items-center justify-center space-x-2">
              <MapPin className="w-5 h-5" />
              <div>
                <div className="font-medium">Inside Dhaka</div>
                <div className="text-sm text-gray-600">60 ৳ Delivery</div>
              </div>
            </div>
          </button>

          <button
            type="button"
            onClick={() => handleLocationChange("outside-dhaka")}
            className={`
              p-4 border-2 rounded-xl text-center transition-all duration-200
              ${
                formData.locationType === "outside-dhaka"
                  ? "border-blue-500 bg-blue-50 text-blue-700"
                  : "border-gray-300 hover:border-gray-400"
              }
            `}
          >
            <div className="flex items-center justify-center space-x-2">
              <Truck className="w-5 h-5" />
              <div>
                <div className="font-medium">Outside Dhaka</div>
                <div className="text-sm text-gray-600">100 ৳ Delivery</div>
              </div>
            </div>
          </button>
        </div>
      </div>

      {/* City and State Fields */}
      {formData.locationType && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="grid grid-cols-1 md:grid-cols-2 gap-4"
        >
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              City <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={formData.city}
              onChange={(e) => handleInputChange("city", e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="Enter city name"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Division <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={formData.state}
              onChange={(e) => handleInputChange("state", e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="Enter division name"
            />
          </div>
        </motion.div>
      )}

      {/* ZIP Code */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          ZIP Code
        </label>
        <input
          type="text"
          value={formData.zipCode || ""}
          onChange={(e) => handleInputChange("zipCode", e.target.value)}
          className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          placeholder="Enter ZIP code (optional)"
        />
      </div>

      {/* Delivery Information */}
      {formData.locationType && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-blue-50 border border-blue-200 rounded-xl p-4"
        >
          <div className="flex items-center space-x-3 mb-3">
            <Truck className="w-5 h-5 text-blue-600" />
            <h4 className="font-medium text-blue-900">Delivery Information</h4>
          </div>
          <div className="space-y-2 text-sm text-blue-800">
            <div className="flex items-center justify-between">
              <span>Location Type:</span>
              <span className="font-medium">
                {formData.locationType === "inside-dhaka"
                  ? "Inside Dhaka"
                  : "Outside Dhaka"}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span>Estimated Delivery:</span>
              <span className="font-medium">
                {formData.locationType === "inside-dhaka"
                  ? "1-2 business days"
                  : "3-5 business days"}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span>Delivery Charge:</span>
              <span className="font-medium">{deliveryCharge} ৳</span>
            </div>
          </div>
        </motion.div>
      )}

      {/* Payment Method - Cash on Delivery Only */}
      <div className="bg-green-50 border border-green-200 rounded-xl p-4">
        <div className="flex items-center space-x-3 mb-3">
          <CreditCard className="w-5 h-5 text-green-600" />
          <h4 className="font-medium text-green-900">Payment Method</h4>
        </div>
        <div className="text-sm text-green-800">
          <div className="flex items-center justify-between">
            <span>Method:</span>
            <span className="font-medium">Cash on Delivery (COD)</span>
          </div>
          <div className="flex items-center justify-between mt-2">
            <span>VAT:</span>
            <span className="font-medium">0%</span>
          </div>
        </div>
      </div>

      {/* Order Summary */}
      <div className="bg-gray-50 border border-gray-200 rounded-xl p-4">
        <div className="flex items-center space-x-3 mb-3">
          <Calculator className="w-5 h-5 text-gray-600" />
          <h4 className="font-medium text-gray-900">Order Summary</h4>
        </div>
        <div className="space-y-2 text-sm text-gray-700">
          <div className="flex items-center justify-between">
            <span>Subtotal:</span>
            <span>{subtotal} ৳</span>
          </div>
          <div className="flex items-center justify-between">
            <span>Delivery Charge:</span>
            <span>{deliveryCharge} ৳</span>
          </div>
          <div className="flex items-center justify-between">
            <span>VAT (0%):</span>
            <span>{vat} ৳</span>
          </div>
          <div className="border-t border-gray-200 pt-2 mt-2">
            <div className="flex items-center justify-between font-medium text-gray-900">
              <span>Total:</span>
              <span>{total} ৳</span>
            </div>
          </div>
        </div>
      </div>

      {/* Continue Button */}
      <div className="flex justify-end pt-6">
        <motion.button
          type="button"
          onClick={onNext}
          className="inline-flex items-center space-x-2 bg-blue-600 text-white px-8 py-4 rounded-xl font-semibold hover:bg-blue-700 transition-all"
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
        >
          <span>Continue to Review</span>
          <ArrowRight className="w-5 h-5" />
        </motion.button>
      </div>
    </div>
  );
}
