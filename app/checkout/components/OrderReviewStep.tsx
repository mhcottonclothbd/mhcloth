"use client";

import { motion } from "framer-motion";
import { Calculator, Clock, MapPin, Package, User } from "lucide-react";
import { CheckoutFormData } from "./CheckoutForm";

interface OrderReviewStepProps {
  formData: Partial<CheckoutFormData>;
  items: any[];
  subtotal: number;
  deliveryCharge: number;
  total: number;
  onNext: () => void;
  onPrev: () => void;
}

export default function OrderReviewStep({
  formData,
  items,
  subtotal,
  deliveryCharge,
  total,
  onNext,
  onPrev,
}: OrderReviewStepProps) {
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
          Review Your Order
        </h2>
        <p className="text-gray-600">
          Please review your order details before proceeding
        </p>
      </div>

      {/* Customer Information */}
      <div>
        <h3 className="text-lg font-semibold text-gray-900 mb-4">
          Customer Information
        </h3>
        <div className="bg-gray-50 rounded-xl p-6 space-y-4">
          <div>
            <div className="flex items-center space-x-2 mb-2">
              <User className="w-5 h-5 text-gray-600" />
              <span className="font-medium text-gray-900">
                Personal Details
              </span>
            </div>
            <div className="ml-7 text-gray-700">
              <p className="font-medium">{formData.customer_name}</p>
              <p>Phone: {formData.customer_phone}</p>
              {formData.customer_email && (
                <p>Email: {formData.customer_email}</p>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Delivery Information */}
      <div>
        <h3 className="text-lg font-semibold text-gray-900 mb-4">
          Delivery Information
        </h3>
        <div className="bg-gray-50 rounded-xl p-6 space-y-4">
          {/* Shipping Address */}
          <div>
            <div className="flex items-center space-x-2 mb-2">
              <MapPin className="w-5 h-5 text-gray-600" />
              <span className="font-medium text-gray-900">
                Shipping Address
              </span>
            </div>
            <div className="ml-7 text-gray-700">
              <p className="font-medium">{formData.customer_name}</p>
              <p>{formData.shipping_address?.address}</p>
              <p>
                {formData.shipping_address?.city},{" "}
                {formData.shipping_address?.state}
                {formData.shipping_address?.zipCode &&
                  ` ${formData.shipping_address.zipCode}`}
              </p>
              <p>{formData.shipping_address?.country}</p>
              <p className="mt-1 text-sm font-medium">
                Phone: {formData.customer_phone}
              </p>
            </div>
          </div>

          {/* Delivery Time */}
          <div>
            <div className="flex items-center space-x-2 mb-2">
              <Clock className="w-5 h-5 text-gray-600" />
              <span className="font-medium text-gray-900">
                Estimated Delivery
              </span>
            </div>
            <div className="ml-7 text-gray-700">
              <p>
                {formData.shipping_address?.locationType === "inside-dhaka"
                  ? "1-2 business days (Inside Dhaka)"
                  : "3-5 business days (Outside Dhaka)"}
              </p>
            </div>
          </div>

          {/* Location Type */}
          <div>
            <div className="flex items-center space-x-2 mb-2">
              <Package className="w-5 h-5 text-gray-600" />
              <span className="font-medium text-gray-900">
                Delivery Location
              </span>
            </div>
            <div className="ml-7 text-gray-700">
              <p className="font-medium">
                {formData.shipping_address?.locationType === "inside-dhaka"
                  ? "Inside Dhaka"
                  : "Outside Dhaka"}
              </p>
              <p className="text-sm text-gray-600">
                Delivery Charge: {deliveryCharge} ৳
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Order Summary */}
      <div>
        <h3 className="text-lg font-semibold text-gray-900 mb-4">
          Order Summary
        </h3>
        <div className="bg-gray-50 rounded-xl p-6 space-y-4">
          {/* Products */}
          <div>
            <div className="flex items-center space-x-2 mb-3">
              <Package className="w-5 h-5 text-gray-600" />
              <span className="font-medium text-gray-900">Products</span>
            </div>
            <div className="space-y-3">
              {items.map((item, index) => (
                <div
                  key={index}
                  className="flex items-center justify-between p-3 bg-white rounded-lg border border-gray-200"
                >
                  <div className="flex items-center space-x-3">
                    <div className="w-12 h-12 bg-gray-200 rounded-lg flex items-center justify-center">
                      <span className="text-xs text-gray-500">IMG</span>
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">
                        {item.product.name}
                      </p>
                      <p className="text-sm text-gray-600">
                        Qty: {item.quantity}
                        {item.selectedSize && ` | Size: ${item.selectedSize}`}
                        {item.selectedColor &&
                          ` | Color: ${item.selectedColor}`}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-medium text-gray-900">
                      {item.product.price} ৳
                    </p>
                    <p className="text-sm text-gray-600">
                      Total: {item.product.price * item.quantity} ৳
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Price Breakdown */}
          <div>
            <div className="flex items-center space-x-2 mb-3">
              <Calculator className="w-5 h-5 text-gray-600" />
              <span className="font-medium text-gray-900">Price Breakdown</span>
            </div>
            <div className="bg-white rounded-lg border border-gray-200 p-4 space-y-2">
              <div className="flex justify-between text-sm">
                <span>Subtotal:</span>
                <span>{subtotal} ৳</span>
              </div>
              <div className="flex justify-between text-sm">
                <span>Delivery Charge:</span>
                <span>{deliveryCharge} ৳</span>
              </div>
              <div className="flex justify-between text-sm">
                <span>VAT:</span>
                <span>0 ৳ (0%)</span>
              </div>
              <div className="border-t border-gray-200 pt-2">
                <div className="flex justify-between font-medium text-lg">
                  <span>Total:</span>
                  <span>{total} ৳</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Payment Method */}
      <div>
        <h3 className="text-lg font-semibold text-gray-900 mb-4">
          Payment Method
        </h3>
        <div className="bg-green-50 border border-green-200 rounded-xl p-4">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
              <span className="text-green-600 font-medium">COD</span>
            </div>
            <div>
              <p className="font-medium text-green-900">Cash on Delivery</p>
              <p className="text-sm text-green-700">
                Pay with cash when your order is delivered
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Navigation Buttons */}
      <div className="flex space-x-4 pt-6">
        <button
          onClick={onPrev}
          className="flex-1 px-6 py-3 border border-gray-300 text-gray-700 rounded-xl font-medium hover:bg-gray-50 transition-colors"
        >
          Previous
        </button>
        <button
          onClick={onNext}
          className="flex-1 px-6 py-3 bg-blue-600 text-white rounded-xl font-medium hover:bg-blue-700 transition-colors"
        >
          Continue to Payment
        </button>
      </div>

      {/* Important Notice */}
      <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-4">
        <div className="flex items-start space-x-3">
          <div className="w-5 h-5 bg-yellow-100 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
            <span className="text-yellow-600 text-xs">!</span>
          </div>
          <div className="text-sm text-yellow-800">
            <p className="font-medium mb-1">Important:</p>
            <ul className="space-y-1">
              <li>• Please review all details carefully</li>
              <li>• Delivery charges are based on your location</li>
              <li>• Payment will be collected upon delivery</li>
              <li>• You can inspect items before payment</li>
            </ul>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
