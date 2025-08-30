"use client";

import SimplifiedShippingAddress from "@/components/SimplifiedShippingAddress";
import { useCart } from "@/lib/cart-context";
import { motion } from "framer-motion";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { z } from "zod";
import CustomerInfoStep from "./CustomerInfoStep";
import OrderReviewStep from "./OrderReviewStep";
import PaymentMethodStep from "./PaymentMethodStep";

export const customerInfoSchema = z.object({
  customer_name: z.string().min(2, "Name must be at least 2 characters"),
  customer_phone: z.string().min(11, "Phone number must be at least 11 digits"),
  customer_email: z
    .string()
    .email("Invalid email address")
    .or(z.literal(""))
    .optional(),
});

export const shippingAddressSchema = z.object({
  address: z.string().min(5, "Address must be at least 5 characters"),
  city: z.string().min(1, "City is required"),
  state: z.string().min(1, "Division is required"),
  zipCode: z.string().optional(),
  country: z.literal("Bangladesh"),
  locationType: z.enum(["inside-dhaka", "outside-dhaka"]),
});

export const paymentMethodSchema = z.object({
  payment_method: z.literal("cash_on_delivery"),
});

export interface CheckoutFormData {
  customer_name: string;
  customer_phone: string;
  customer_email?: string;
  shipping_address: {
    address: string;
    city: string;
    state: string;
    zipCode?: string;
    country: "Bangladesh";
    locationType: "inside-dhaka" | "outside-dhaka";
  };
  billing_address: {
    address: string;
    city: string;
    state: string;
    zipCode?: string;
    country: "Bangladesh";
    locationType: "inside-dhaka" | "outside-dhaka";
  };
  payment_method: "cash_on_delivery";
}

const steps = [
  { id: 1, name: "Customer Information", description: "Your details" },
  { id: 2, name: "Shipping Address", description: "Where to deliver" },
  { id: 3, name: "Order Review", description: "Review your order" },
  { id: 4, name: "Payment Method", description: "Cash on Delivery" },
];

export default function CheckoutForm() {
  const { items, getTotalPrice, clearCart, isLoading } = useCart();
  const router = useRouter();
  const [currentStep, setCurrentStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [orderNumber, setOrderNumber] = useState<string | null>(null);
  const [finalTotal, setFinalTotal] = useState<number>(0);

  // Auto-address fillup functionality
  const loadSavedUserDetails = () => {
    try {
      if (typeof window !== "undefined") {
        const savedDetails = localStorage.getItem("mhcloth-user-details");
        if (savedDetails) {
          const parsed = JSON.parse(savedDetails);
          if (parsed && typeof parsed === "object") {
            setFormData((prev) => ({
              ...prev,
              customer_name: parsed.customer_name || "",
              customer_phone: parsed.customer_phone || "",
              customer_email: parsed.customer_email || "",
              shipping_address: {
                ...prev.shipping_address!,
                address: parsed.shipping_address?.address || "",
                city: parsed.shipping_address?.city || "",
                state: parsed.shipping_address?.state || "",
                zipCode: parsed.shipping_address?.zipCode || "",
                country: "Bangladesh" as const,
                locationType:
                  parsed.shipping_address?.locationType ||
                  ("inside-dhaka" as const),
              },
            }));
          }
        }
      }
    } catch (error) {
      console.warn("Failed to load saved user details:", error);
    }
  };

  const saveUserDetails = () => {
    try {
      if (
        typeof window !== "undefined" &&
        formData.customer_name &&
        formData.customer_phone
      ) {
        const detailsToSave = {
          customer_name: formData.customer_name,
          customer_phone: formData.customer_phone,
          customer_email: formData.customer_email || "",
          shipping_address: formData.shipping_address,
        };
        localStorage.setItem(
          "mhcloth-user-details",
          JSON.stringify(detailsToSave)
        );
      }
    } catch (error) {
      console.warn("Failed to save user details:", error);
    }
  };

  // Form data state
  const [formData, setFormData] = useState<Partial<CheckoutFormData>>({
    shipping_address: {
      address: "",
      city: "",
      state: "",
      zipCode: "",
      country: "Bangladesh",
      locationType: "inside-dhaka",
    },
    billing_address: {
      address: "",
      city: "",
      state: "",
      zipCode: "",
      country: "Bangladesh",
      locationType: "inside-dhaka",
    },
    payment_method: "cash_on_delivery",
  });

  // Redirect if cart is empty (but not after order completion or success step)
  useEffect(() => {
    // Prevent infinite redirect loop
    if (
      !isLoading &&
      items.length === 0 &&
      currentStep < 5 &&
      !orderNumber &&
      currentStep !== 5 &&
      !isSubmitting
    ) {
      // Add a small delay to prevent rapid redirects
      const timeoutId = setTimeout(() => {
        router.push("/cart");
      }, 100);

      return () => clearTimeout(timeoutId);
    }
  }, [items.length, isLoading, currentStep, router, orderNumber, isSubmitting]);

  // Load form data from sessionStorage
  useEffect(() => {
    const savedData = sessionStorage.getItem("checkout-form-data");
    if (savedData) {
      try {
        const parsed = JSON.parse(savedData);
        setFormData((prev) => ({ ...prev, ...parsed }));
      } catch (error) {
        console.warn("Failed to load saved form data:", error);
      }
    }
  }, []);

  // Load saved user details from localStorage for auto-fillup
  useEffect(() => {
    loadSavedUserDetails();
  }, []);

  // Save form data to sessionStorage
  useEffect(() => {
    if (Object.keys(formData).length > 2) {
      // Only save if we have meaningful data
      sessionStorage.setItem("checkout-form-data", JSON.stringify(formData));
    }
  }, [
    formData.customer_name,
    formData.customer_phone,
    formData.customer_email,
    formData.shipping_address?.address,
    formData.shipping_address?.city,
    formData.shipping_address?.state,
    formData.shipping_address?.zipCode,
    formData.shipping_address?.locationType,
    formData.billing_address?.address,
    formData.billing_address?.city,
    formData.billing_address?.state,
    formData.billing_address?.zipCode,
    formData.billing_address?.locationType,
    formData.payment_method,
  ]);

  const updateFormData = (data: Partial<CheckoutFormData>) => {
    setFormData((prev) => ({ ...prev, ...data }));
  };

  const handleNext = () => {
    if (currentStep < steps.length) {
      setCurrentStep(currentStep + 1);
    }
  };

  const handlePrev = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleSubmit = async () => {
    setIsSubmitting(true);
    setSubmitError(null);

    try {
      // Prepare order data
      const orderData = {
        customer_name: formData.customer_name!,
        customer_email: formData.customer_email || "",
        customer_phone: formData.customer_phone!,
        customer_address: `${formData.shipping_address?.address}, ${formData.shipping_address?.city}, ${formData.shipping_address?.state}, ${formData.shipping_address?.country}`,
        total_amount: total,
        payment_method: "cash_on_delivery" as const,
        items: items.map((item) => ({
          product_id: item.product.id,
          quantity: item.quantity,
          price: item.product.price,
          size: item.selectedSize,
          color: item.selectedColor,
        })),
      };

      // Create order in Supabase
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(orderData),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Failed to create order");
      }

      const result = await response.json();
      console.log("Order creation result:", result); // Debug log
      setOrderNumber(result.data.orderNumber);

      // Store the total amount before clearing cart
      console.log("Cart total before clearing:", {
        subtotal: getTotalPrice(),
        deliveryCharge: getDeliveryCharge(),
        total,
      });
      setFinalTotal(total);

      // Save user details for future auto-fillup
      saveUserDetails();

      // Clear cart
      clearCart();

      // Clear saved form data
      sessionStorage.removeItem("checkout-form-data");

      // Move to success step
      setCurrentStep(5);
    } catch (error) {
      console.error("Order creation error:", error);
      setSubmitError(
        error instanceof Error
          ? error.message
          : "Failed to place order. Please try again."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const subtotal = getTotalPrice();

  // Calculate delivery charge based on location
  const getDeliveryCharge = () => {
    if (!formData.shipping_address?.locationType) return 0;
    return formData.shipping_address.locationType === "inside-dhaka" ? 60 : 100;
  };

  const deliveryCharge = getDeliveryCharge();
  const total = subtotal + deliveryCharge;

  if (currentStep === 5) {
    return (
      <div className="max-w-2xl mx-auto px-3 sm:px-4 py-8 sm:py-12 md:py-16 text-center">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-white rounded-xl sm:rounded-2xl shadow-xl p-4 sm:p-6 md:p-8"
        >
          <div className="w-12 h-12 sm:w-16 sm:h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4 sm:mb-6">
            <svg
              className="w-6 h-6 sm:w-8 sm:h-8 text-green-600"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M5 13l4 4L19 7"
              />
            </svg>
          </div>

          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-3 sm:mb-4">
            Order Placed Successfully!
          </h1>

          <p className="text-base sm:text-lg text-gray-600 mb-4 sm:mb-6">
            Thank you for your order. We'll start processing it right away.
          </p>

          <div className="bg-gray-50 rounded-lg sm:rounded-xl p-4 sm:p-6 mb-6 sm:mb-8">
            <h2 className="text-lg sm:text-xl font-semibold text-gray-900 mb-3 sm:mb-4">
              Order Details
            </h2>
            <div className="space-y-2 text-xs sm:text-sm text-gray-700">
              <div className="flex justify-between">
                <span>Order Number:</span>
                <span className="font-medium">
                  {orderNumber || "Generating..."}
                </span>
              </div>
              <div className="flex justify-between">
                <span>Customer:</span>
                <span className="font-medium">{formData.customer_name}</span>
              </div>
              <div className="flex justify-between">
                <span>Phone:</span>
                <span className="font-medium">{formData.customer_phone}</span>
              </div>
              <div className="flex justify-between">
                <span>Delivery Location:</span>
                <span className="font-medium">
                  {formData.shipping_address?.locationType === "inside-dhaka"
                    ? "Inside Dhaka"
                    : "Outside Dhaka"}
                </span>
              </div>
              <div className="flex justify-between">
                <span>Total Amount:</span>
                <span className="font-medium text-blue-600">
                  ৳{finalTotal.toLocaleString()}
                </span>
              </div>
            </div>
          </div>

          <div className="space-y-3 sm:space-y-4">
            <button
              onClick={() => router.push("/")}
              className="w-full bg-blue-600 text-white py-2.5 sm:py-3 px-4 sm:px-6 rounded-lg sm:rounded-xl font-medium hover:bg-blue-700 transition-colors text-sm sm:text-base"
            >
              Continue Shopping
            </button>
            <button
              onClick={() => router.push("/account")}
              className="w-full bg-gray-100 text-gray-700 py-2.5 sm:py-3 px-4 sm:px-6 rounded-lg sm:rounded-xl font-medium hover:bg-gray-200 transition-colors text-sm sm:text-base"
            >
              View Orders
            </button>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-4 sm:py-6 md:py-8">
      <div className="max-w-4xl mx-auto px-3 sm:px-4 md:px-6">
        {/* Auto-fillup indicator */}
        {formData.customer_name && formData.customer_phone && (
          <div className="mb-4 sm:mb-6 text-center">
            <div className="inline-flex items-center space-x-1 sm:space-x-2 bg-blue-50 text-blue-700 px-3 py-2 sm:px-4 sm:py-2 rounded-full text-xs sm:text-sm">
              <svg
                className="w-3 h-3 sm:w-4 sm:h-4"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M5 13l4 4L19 7"
                />
              </svg>
              <span>
                Your details have been auto-filled from previous orders
              </span>
            </div>
          </div>
        )}

        {/* Progress Steps */}
        <div className="mb-6 sm:mb-8">
          <div className="flex items-center justify-between">
            {steps.map((step, index) => (
              <div key={step.id} className="flex items-center">
                <div
                  className={`w-8 h-8 sm:w-10 sm:h-10 rounded-full flex items-center justify-center text-xs sm:text-sm font-medium ${
                    currentStep >= step.id
                      ? "bg-blue-600 text-white"
                      : "bg-gray-200 text-gray-500"
                  }`}
                >
                  {currentStep > step.id ? (
                    <svg
                      className="w-4 h-4 sm:w-5 sm:h-5"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M5 13l4 4L19 7"
                      />
                    </svg>
                  ) : (
                    step.id
                  )}
                </div>
                {index < steps.length - 1 && (
                  <div
                    className={`w-8 sm:w-16 h-1 mx-1 sm:mx-2 ${
                      currentStep > step.id ? "bg-blue-600" : "bg-gray-200"
                    }`}
                  />
                )}
              </div>
            ))}
          </div>
          <div className="flex justify-between mt-2">
            {steps.map((step) => (
              <div key={step.id} className="text-center">
                <div className="text-xs sm:text-sm font-medium text-gray-900">
                  {step.name}
                </div>
                <div className="text-xs text-gray-500 hidden sm:block">
                  {step.description}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Form Steps */}
        <div className="bg-white rounded-xl sm:rounded-2xl shadow-xl overflow-hidden">
          <div className="p-4 sm:p-6 md:p-8">
            {currentStep === 1 && (
              <CustomerInfoStep
                formData={formData}
                updateFormData={updateFormData}
                onNext={handleNext}
              />
            )}

            {currentStep === 2 && (
              <SimplifiedShippingAddress
                formData={formData.shipping_address!}
                updateFormData={updateFormData}
                subtotal={subtotal}
                onNext={handleNext}
              />
            )}

            {currentStep === 3 && (
              <OrderReviewStep
                formData={formData}
                items={items}
                subtotal={subtotal}
                deliveryCharge={deliveryCharge}
                total={total}
                onNext={handleNext}
                onPrev={handlePrev}
              />
            )}

            {currentStep === 4 && (
              <PaymentMethodStep
                formData={formData}
                updateFormData={updateFormData}
                onNext={handleSubmit}
                onPrev={handlePrev}
                isSubmitting={isSubmitting}
                submitError={submitError}
              />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
