"use client";

import { useCart } from "@/lib/cart-context";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Building,
  CheckCircle,
  CreditCard,
  Globe,
  Home,
  Mail,
  MapPin,
  Phone,
  ShoppingBag,
  Truck,
  User,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

// Bangladeshi cities and divisions data
const bangladeshCities = [
  "Dhaka",
  "Chittagong",
  "Sylhet",
  "Rajshahi",
  "Khulna",
  "Barisal",
  "Rangpur",
  "Mymensingh",
  "Comilla",
  "Narayanganj",
  "Gazipur",
  "Tongi",
  "Bogra",
  "Kushtia",
  "Jessore",
  "Dinajpur",
  "Tangail",
  "Faridpur",
  "Pabna",
  "Noakhali",
  "Feni",
  "Cox's Bazar",
  "Chandpur",
  "Lakshmipur",
  "Shariatpur",
  "Madaripur",
  "Gopalganj",
  "Rajbari",
  "Magura",
  "Jhenaidah",
  "Narail",
  "Satkhira",
  "Bagerhat",
  "Pirojpur",
  "Jhalokati",
  "Patuakhali",
  "Bhola",
  "Barguna",
  "Sunamganj",
  "Habiganj",
  "Moulvibazar",
  "Netrokona",
  "Kishoreganj",
  "Narsingdi",
  "Munshiganj",
  "Manikganj",
  "Jamalpur",
  "Sherpur",
  "Panchagarh",
  "Thakurgaon",
  "Nilphamari",
  "Lalmonirhat",
  "Kurigram",
  "Gaibandha",
  "Joypurhat",
  "Naogaon",
  "Natore",
  "Sirajganj",
];

const bangladeshDivisions = [
  "Dhaka",
  "Chittagong",
  "Sylhet",
  "Rajshahi",
  "Khulna",
  "Barisal",
  "Rangpur",
  "Mymensingh",
];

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
  payment_method: "cash_on_delivery";
}

export default function SinglePageCheckout() {
  const { items, getTotalPrice, clearCart, isLoading } = useCart();
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [orderNumber, setOrderNumber] = useState<string | null>(null);
  const [showSuccess, setShowSuccess] = useState(false);
  const [finalTotal, setFinalTotal] = useState<number>(0);

  const [formData, setFormData] = useState<Partial<CheckoutFormData>>({
    shipping_address: {
      address: "",
      city: "",
      state: "",
      zipCode: "",
      country: "Bangladesh",
      locationType: "inside-dhaka",
    },
    payment_method: "cash_on_delivery",
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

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

  useEffect(() => {
    // Prevent infinite redirect loop
    if (
      !isLoading &&
      items.length === 0 &&
      !showSuccess &&
      !orderNumber &&
      !isSubmitting
    ) {
      // Add a small delay to prevent rapid redirects
      const timeoutId = setTimeout(() => {
        router.push("/cart");
      }, 100);

      return () => clearTimeout(timeoutId);
    }
  }, [items.length, isLoading, showSuccess, router, orderNumber, isSubmitting]);

  // Load saved user details when component mounts
  useEffect(() => {
    loadSavedUserDetails();
  }, []);

  const updateFormData = (data: Partial<CheckoutFormData>) => {
    setFormData((prev) => ({ ...prev, ...data }));
  };

  const validateForm = () => {
    const newErrors: Record<string, string> = {};
    if (!formData.customer_name || formData.customer_name.length < 2) {
      newErrors.customer_name = "Name must be at least 2 characters";
    }
    if (!formData.customer_phone || formData.customer_phone.length < 11) {
      newErrors.customer_phone = "Phone number must be at least 11 digits";
    }
    if (
      !formData.shipping_address?.address ||
      formData.shipping_address.address.length < 5
    ) {
      newErrors.shipping_address = "Address must be at least 5 characters";
    }
    if (!formData.shipping_address?.city) {
      newErrors.shipping_city = "City is required";
    }
    if (!formData.shipping_address?.state) {
      newErrors.shipping_state = "Division is required";
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;

    setIsSubmitting(true);
    setSubmitError(null);

    try {
      // Prepare order data
      // Debug logging for cart items
      console.log("Cart items before order creation:", items.map(item => ({
        product_id: item.product.id,
        product_name: item.product.name,
        quantity: item.quantity,
        price: item.product.price,
        size: item.selectedSize,
        color: item.selectedColor,
      })));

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

      console.log("Order data being sent:", orderData);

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
        console.error("API Error Response:", errorData);
        throw new Error(errorData.error || "Failed to create order");
      }

      const result = await response.json();
      console.log("Order creation result:", result); // Debug log
      setOrderNumber(result.data.orderNumber);

      // Store the total amount before clearing cart
      console.log("Cart total before clearing:", {
        subtotal,
        deliveryCharge,
        total,
      });
      setFinalTotal(total);

      // Save user details for future auto-fillup
      saveUserDetails();

      clearCart();
      setShowSuccess(true);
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
  const deliveryCharge =
    formData.shipping_address?.locationType === "inside-dhaka" ? 60 : 100;
  const total = subtotal + deliveryCharge;

  // Debug logging
  console.log("Cart calculation:", {
    items: items.map((item) => ({
      name: item.product.name,
      price: item.product.price,
      quantity: item.quantity,
      subtotal: item.product.price * item.quantity,
    })),
    subtotal,
    deliveryCharge,
    total,
  });

  if (showSuccess) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 via-blue-50 to-purple-50">
        {/* Success Page Header */}
        <div className="bg-white/80 backdrop-blur-sm border-b border-gray-200/50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-6">
            <div className="flex items-center justify-center">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 sm:w-12 sm:h-12 bg-green-100 rounded-full flex items-center justify-center">
                  <CheckCircle className="w-6 h-6 sm:w-7 sm:h-7 text-green-600" />
                </div>
                <h1 className="text-xl sm:text-2xl lg:text-3xl font-bold text-gray-900">
                  Order Success
                </h1>
              </div>
            </div>
          </div>
        </div>

        {/* Main Success Content */}
        <div className="flex items-center justify-center min-h-[calc(100vh-120px)] px-4 sm:px-6 lg:px-8 py-8 sm:py-12 lg:py-16">
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.5, ease: "easeOut" }}
            className="w-full max-w-lg lg:max-w-xl xl:max-w-2xl"
          >
            {/* Success Card */}
            <div className="bg-white/90 backdrop-blur-sm rounded-3xl sm:rounded-[2rem] lg:rounded-[2.5rem] shadow-2xl border border-white/20 overflow-hidden">
              {/* Card Header with Gradient */}
              <div className="bg-gradient-to-r from-green-500 via-emerald-500 to-teal-500 p-6 sm:p-8 lg:p-10 text-center text-white relative overflow-hidden">
                <div className="absolute inset-0 bg-black/10"></div>
                <div className="relative z-10">
                  {/* Success Icon */}
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
                    className="w-20 h-20 sm:w-24 sm:h-24 lg:w-28 lg:h-28 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-4 sm:mb-6 lg:mb-8 backdrop-blur-sm"
                  >
                    <CheckCircle className="w-10 h-10 sm:w-12 sm:h-12 lg:w-14 lg:h-14 text-white" />
                  </motion.div>
                  
                  {/* Success Message */}
                  <motion.h1
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3, duration: 0.5 }}
                    className="text-2xl sm:text-3xl lg:text-4xl xl:text-5xl font-bold mb-2 sm:mb-3 lg:mb-4"
                  >
                    Order Placed Successfully!
                  </motion.h1>
                  
                  <motion.p
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.4, duration: 0.5 }}
                    className="text-lg sm:text-xl lg:text-2xl text-white/90 font-medium"
                  >
                    Thank you for your order! 🎉
                  </motion.p>
                </div>
                
                {/* Decorative Elements */}
                <div className="absolute top-4 left-4 w-3 h-3 bg-white/30 rounded-full"></div>
                <div className="absolute top-8 right-6 w-2 h-2 bg-white/40 rounded-full"></div>
                <div className="absolute bottom-6 left-8 w-4 h-4 bg-white/20 rounded-full"></div>
                <div className="absolute bottom-4 right-4 w-3 h-3 bg-white/30 rounded-full"></div>
              </div>

              {/* Order Details Section */}
              <div className="p-6 sm:p-8 lg:p-10">
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.5, duration: 0.5 }}
                  className="bg-gradient-to-br from-gray-50 to-gray-100 rounded-2xl sm:rounded-3xl p-6 sm:p-8 lg:p-10 mb-6 sm:mb-8 lg:mb-10 border border-gray-200/50"
                >
                  <h2 className="text-xl sm:text-2xl lg:text-3xl font-bold text-gray-900 mb-4 sm:mb-6 lg:mb-8 text-center">
                    📋 Order Details
                  </h2>
                  
                  <div className="space-y-4 sm:space-y-5 lg:space-y-6">
                    {/* Order Number */}
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between p-4 sm:p-5 bg-white rounded-xl sm:rounded-2xl shadow-sm border border-gray-200/50">
                      <div className="flex items-center space-x-3 mb-2 sm:mb-0">
                        <div className="w-8 h-8 sm:w-10 sm:h-10 bg-blue-100 rounded-full flex items-center justify-center">
                          <span className="text-blue-600 font-bold text-sm sm:text-base">#</span>
                        </div>
                        <span className="font-semibold text-gray-700 text-sm sm:text-base lg:text-lg">
                          Order Number
                        </span>
                      </div>
                      <span className="font-mono font-bold text-blue-600 text-sm sm:text-base lg:text-lg break-all">
                        {orderNumber || "Generating..."}
                      </span>
                    </div>

                    {/* Total Amount */}
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between p-4 sm:p-5 bg-white rounded-xl sm:rounded-2xl shadow-sm border border-gray-200/50">
                      <div className="flex items-center space-x-3 mb-2 sm:mb-0">
                        <div className="w-8 h-8 sm:w-10 sm:h-10 bg-green-100 rounded-full flex items-center justify-center">
                          <span className="text-green-600 font-bold text-sm sm:text-base">৳</span>
                        </div>
                        <span className="font-semibold text-gray-700 text-sm sm:text-base lg:text-lg">
                          Total Amount
                        </span>
                      </div>
                      <span className="font-bold text-green-600 text-lg sm:text-xl lg:text-2xl">
                        ৳{finalTotal.toLocaleString()}
                      </span>
                    </div>
                  </div>
                </motion.div>

                {/* Action Buttons */}
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.6, duration: 0.5 }}
                  className="space-y-3 sm:space-y-4"
                >
                  {/* Continue Shopping Button */}
                  <button
                    onClick={() => router.push("/")}
                    className="w-full bg-gradient-to-r from-blue-600 via-blue-700 to-indigo-700 hover:from-blue-700 hover:via-indigo-700 hover:to-purple-700 text-white font-bold py-4 sm:py-5 lg:py-6 px-6 sm:px-8 lg:px-10 rounded-2xl sm:rounded-3xl transition-all duration-300 transform hover:scale-[1.02] hover:shadow-2xl shadow-xl text-lg sm:text-xl lg:text-2xl"
                  >
                    🛍️ Continue Shopping
                  </button>
                  
                  {/* View Orders Button */}
                  <button
                    onClick={() => router.push("/account")}
                    className="w-full bg-gradient-to-r from-gray-100 via-gray-200 to-gray-300 hover:from-gray-200 hover:via-gray-300 hover:to-gray-400 text-gray-700 font-semibold py-3 sm:py-4 lg:py-5 px-6 sm:px-8 lg:px-10 rounded-2xl sm:rounded-3xl transition-all duration-300 transform hover:scale-[1.02] hover:shadow-lg border border-gray-300/50 text-base sm:text-lg lg:text-xl"
                  >
                    📋 View My Orders
                  </button>
                </motion.div>

                {/* Additional Info */}
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.8, duration: 0.5 }}
                  className="mt-6 sm:mt-8 lg:mt-10 text-center"
                >
                  <p className="text-sm sm:text-base lg:text-lg text-gray-500">
                    You'll receive an email confirmation shortly. 
                    <br className="hidden sm:block" />
                    Our team will process your order and keep you updated!
                  </p>
                </motion.div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen py-4 sm:py-6 md:py-8">
      <div className="max-w-7xl mx-auto px-3 sm:px-4 md:px-6">
        <div className="text-center mb-6 sm:mb-8">
          <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold text-gray-900 mb-2">
            Complete Your Order
          </h1>
          <p className="text-base sm:text-lg text-gray-600">
            Fill in your details and review your order
          </p>

          {/* Auto-fillup indicator */}
          {formData.customer_name && formData.customer_phone && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-3 sm:mt-4 inline-flex items-center space-x-1 sm:space-x-2 bg-blue-50 text-blue-700 px-3 py-2 sm:px-4 sm:py-2 rounded-full text-xs sm:text-sm"
            >
              <CheckCircle className="w-3 h-3 sm:w-4 sm:h-4" />
              <span>
                Your details have been auto-filled from previous orders
              </span>
            </motion.div>
          )}
        </div>

        <div className="grid lg:grid-cols-3 gap-4 sm:gap-6 md:gap-8">
          <div className="lg:col-span-2 space-y-4 sm:space-y-6">
            <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-6">
              {/* Customer Information */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white rounded-xl sm:rounded-2xl shadow-lg border border-gray-100 overflow-hidden"
              >
                <div className="px-4 sm:px-6 py-3 sm:py-4 border-b border-gray-100">
                  <div className="flex items-center space-x-2 sm:space-x-3">
                    <div className="w-8 h-8 sm:w-10 sm:h-10 bg-gray-100 rounded-full flex items-center justify-center">
                      <User className="w-4 h-4 sm:w-5 sm:h-5 text-gray-600" />
                    </div>
                    <div>
                      <h2 className="text-lg sm:text-xl font-semibold text-gray-900">
                        Customer Information
                      </h2>
                      <p className="text-gray-600 text-xs sm:text-sm">
                        Your personal details
                      </p>
                    </div>
                  </div>
                </div>

                <div className="p-4 sm:p-6 space-y-3 sm:space-y-4">
                  <div className="grid md:grid-cols-2 gap-3 sm:gap-4">
                    <div>
                      <label className="block text-xs sm:text-sm font-medium text-gray-700 mb-1.5 sm:mb-2">
                        Full Name *
                      </label>
                      <div className="relative">
                        <User className="absolute left-2 sm:left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 sm:w-5 sm:h-5 text-gray-400" />
                        <input
                          type="text"
                          value={formData.customer_name || ""}
                          onChange={(e) =>
                            updateFormData({ customer_name: e.target.value })
                          }
                          className={`w-full pl-8 sm:pl-10 pr-3 sm:pr-4 py-2.5 sm:py-3 border rounded-lg sm:rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all text-sm sm:text-base ${
                            errors.customer_name
                              ? "border-red-500"
                              : "border-gray-300"
                          }`}
                          placeholder="Enter your full name"
                        />
                      </div>
                      {errors.customer_name && (
                        <p className="text-red-500 text-xs sm:text-sm mt-1">
                          {errors.customer_name}
                        </p>
                      )}
                    </div>

                    <div>
                      <label className="block text-xs sm:text-sm font-medium text-gray-700 mb-1.5 sm:mb-2">
                        Phone Number *
                      </label>
                      <div className="relative">
                        <Phone className="absolute left-2 sm:left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 sm:w-5 sm:h-5 text-gray-400" />
                        <input
                          type="tel"
                          value={formData.customer_phone || ""}
                          onChange={(e) =>
                            updateFormData({ customer_phone: e.target.value })
                          }
                          className={`w-full pl-8 sm:pl-10 pr-3 sm:pr-4 py-2.5 sm:py-3 border rounded-lg sm:rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all text-sm sm:text-base ${
                            errors.customer_phone
                              ? "border-red-500"
                              : "border-gray-300"
                          }`}
                          placeholder="01XXXXXXXXX"
                        />
                      </div>
                      {errors.customer_phone && (
                        <p className="text-red-500 text-xs sm:text-sm mt-1">
                          {errors.customer_phone}
                        </p>
                      )}
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs sm:text-sm font-medium text-gray-700 mb-1.5 sm:mb-2">
                      Email Address (Optional)
                    </label>
                    <div className="relative">
                      <Mail className="absolute left-2 sm:left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 sm:w-5 sm:h-5 text-gray-400" />
                      <input
                        type="email"
                        value={formData.customer_email || ""}
                        onChange={(e) =>
                          updateFormData({ customer_email: e.target.value })
                        }
                        className="w-full pl-8 sm:pl-10 pr-3 sm:pr-4 py-2.5 sm:py-3 border border-gray-300 rounded-lg sm:rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all text-sm sm:text-base"
                        placeholder="your@email.com"
                      />
                    </div>
                  </div>
                </div>
              </motion.div>

              {/* Shipping Address */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className="bg-white rounded-xl sm:rounded-2xl shadow-lg border border-gray-100 overflow-hidden"
              >
                <div className="px-4 sm:px-6 py-3 sm:py-4 border-b border-gray-100">
                  <div className="flex items-center space-x-2 sm:space-x-3">
                    <div className="w-8 h-8 sm:w-10 sm:h-10 bg-gray-100 rounded-full flex items-center justify-center">
                      <MapPin className="w-4 h-4 sm:w-5 sm:h-5 text-gray-600" />
                    </div>
                    <div>
                      <h2 className="text-lg sm:text-xl font-semibold text-gray-900">
                        Shipping Address
                      </h2>
                      <p className="text-gray-600 text-xs sm:text-sm">
                        Where to deliver your order
                      </p>
                    </div>
                  </div>
                </div>

                <div className="p-4 sm:p-6 space-y-3 sm:space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Delivery Location *
                    </label>
                    <div className="grid grid-cols-2 gap-3">
                      <button
                        type="button"
                        onClick={() =>
                          updateFormData({
                            shipping_address: {
                              ...formData.shipping_address!,
                              locationType: "inside-dhaka",
                            },
                          })
                        }
                        className={`p-4 rounded-xl border-2 transition-all ${
                          formData.shipping_address?.locationType ===
                          "inside-dhaka"
                            ? "border-green-500 bg-green-50 text-green-700"
                            : "border-gray-200 hover:border-gray-300"
                        }`}
                      >
                        <div className="text-center">
                          <Building className="w-6 h-6 mx-auto mb-2" />
                          <div className="font-medium">Inside Dhaka</div>
                          <div className="text-sm opacity-75">৳60 delivery</div>
                        </div>
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          updateFormData({
                            shipping_address: {
                              ...formData.shipping_address!,
                              locationType: "outside-dhaka",
                            },
                          })
                        }
                        className={`p-4 rounded-xl border-2 transition-all ${
                          formData.shipping_address?.locationType ===
                          "outside-dhaka"
                            ? "border-green-500 bg-green-50 text-green-700"
                            : "border-gray-200 hover:border-gray-300"
                        }`}
                      >
                        <div className="text-center">
                          <Globe className="w-6 h-6 mx-auto mb-2" />
                          <div className="font-medium">Outside Dhaka</div>
                          <div className="text-sm opacity-75">
                            ৳100 delivery
                          </div>
                        </div>
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Street Address *
                    </label>
                    <div className="relative">
                      <Home className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                      <input
                        type="text"
                        value={formData.shipping_address?.address || ""}
                        onChange={(e) =>
                          updateFormData({
                            shipping_address: {
                              ...formData.shipping_address!,
                              address: e.target.value,
                            },
                          })
                        }
                        className={`w-full pl-10 pr-4 py-3 border rounded-xl focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all ${
                          errors.shipping_address
                            ? "border-red-500"
                            : "border-gray-300"
                        }`}
                        placeholder="House/Flat number, Street name"
                      />
                    </div>
                    {errors.shipping_address && (
                      <p className="text-red-500 text-sm mt-1">
                        {errors.shipping_address}
                      </p>
                    )}
                  </div>

                  <div className="grid md:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        City *
                      </label>
                      <select
                        value={formData.shipping_address?.city || ""}
                        onChange={(e) =>
                          updateFormData({
                            shipping_address: {
                              ...formData.shipping_address!,
                              city: e.target.value,
                            },
                          })
                        }
                        className={`w-full px-4 py-3 border rounded-xl focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all ${
                          errors.shipping_city
                            ? "border-red-500"
                            : "border-gray-300"
                        }`}
                      >
                        <option value="">Select City</option>
                        {bangladeshCities.map((city) => (
                          <option key={city} value={city}>
                            {city}
                          </option>
                        ))}
                      </select>
                      {errors.shipping_city && (
                        <p className="text-red-500 text-sm mt-1">
                          {errors.shipping_city}
                        </p>
                      )}
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Division *
                      </label>
                      <select
                        value={formData.shipping_address?.state || ""}
                        onChange={(e) =>
                          updateFormData({
                            shipping_address: {
                              ...formData.shipping_address!,
                              state: e.target.value,
                            },
                          })
                        }
                        className={`w-full px-4 py-3 border rounded-xl focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all ${
                          errors.shipping_state
                            ? "border-red-500"
                            : "border-gray-300"
                        }`}
                      >
                        <option value="">Select Division</option>
                        {bangladeshDivisions.map((division) => (
                          <option key={division} value={division}>
                            {division}
                          </option>
                        ))}
                      </select>
                      {errors.shipping_state && (
                        <p className="text-red-500 text-sm mt-1">
                          {errors.shipping_state}
                        </p>
                      )}
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Postal Code
                      </label>
                      <input
                        type="text"
                        value={formData.shipping_address?.zipCode || ""}
                        onChange={(e) =>
                          updateFormData({
                            shipping_address: {
                              ...formData.shipping_address!,
                              zipCode: e.target.value,
                            },
                          })
                        }
                        className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all"
                        placeholder="Postal code"
                      />
                    </div>
                  </div>
                </div>
              </motion.div>

              {/* Payment Method */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="bg-white rounded-xl sm:rounded-2xl shadow-lg border border-gray-100 overflow-hidden"
              >
                <div className="px-6 py-4 border-b border-gray-100">
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 bg-gray-100 rounded-full flex items-center justify-center">
                      <CreditCard className="w-5 h-5 text-gray-600" />
                    </div>
                    <div>
                      <h2 className="text-xl font-semibold text-gray-900">
                        Payment Method
                      </h2>
                      <p className="text-gray-600 text-sm">
                        How you'll pay for your order
                      </p>
                    </div>
                  </div>
                </div>

                <div className="p-6">
                  <div className="flex items-center space-x-4 p-4 border-2 border-purple-200 bg-purple-50 rounded-xl">
                    <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center">
                      <CreditCard className="w-6 h-6 text-purple-600" />
                    </div>
                    <div>
                      <div className="font-medium text-gray-900">
                        Cash on Delivery
                      </div>
                      <div className="text-sm text-gray-600">
                        Pay when you receive your order
                      </div>
                    </div>
                    <div className="ml-auto">
                      <div className="w-6 h-6 bg-purple-600 rounded-full flex items-center justify-center">
                        <CheckCircle className="w-4 h-4 text-white" />
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>

              {/* Submit Button */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                className="pt-6"
              >
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full bg-gradient-to-r from-blue-600 to-purple-600 text-white py-4 px-8 rounded-2xl font-semibold text-lg hover:from-blue-700 hover:to-purple-700 transition-all duration-200 transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
                >
                  {isSubmitting ? (
                    <div className="flex items-center justify-center space-x-2">
                      <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                      <span>Processing Order...</span>
                    </div>
                  ) : (
                    <div className="flex items-center justify-center space-x-2">
                      <span>Place Order</span>
                      <ArrowRight className="w-5 h-5" />
                    </div>
                  )}
                </button>

                {submitError && (
                  <p className="text-red-500 text-center mt-4">{submitError}</p>
                )}
              </motion.div>
            </form>
          </div>

          {/* Order Summary */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.4 }}
            className="lg:col-span-1"
          >
            <div className="bg-white rounded-xl sm:rounded-2xl shadow-lg border border-gray-100 overflow-hidden sticky top-8">
              <div className="px-4 sm:px-6 py-3 sm:py-4 border-b border-gray-100">
                <div className="flex items-center space-x-2 sm:space-x-3">
                  <div className="w-8 h-8 sm:w-10 sm:h-10 bg-gray-100 rounded-full flex items-center justify-center">
                    <ShoppingBag className="w-4 h-4 sm:w-5 sm:h-5 text-gray-600" />
                  </div>
                  <div>
                    <h2 className="text-lg sm:text-xl font-semibold text-gray-900">
                      Order Summary
                    </h2>
                    <p className="text-gray-600 text-xs sm:text-sm">
                      Review your items
                    </p>
                  </div>
                </div>
              </div>

              <div className="p-4 sm:p-6">
                <div className="space-y-3 sm:space-y-4 mb-4 sm:mb-6">
                  <h3 className="font-semibold text-gray-900 text-sm sm:text-base">
                    Items ({items.length})
                  </h3>
                  {items.map((item, index) => (
                    <div
                      key={index}
                      className="flex items-center space-x-2 sm:space-x-3 p-2.5 sm:p-3 bg-gray-50 rounded-lg"
                    >
                      <div className="w-10 h-10 sm:w-12 sm:h-12 bg-gray-200 rounded-lg flex-shrink-0 overflow-hidden">
                        {item.product.image_url ? (
                          <img
                            src={item.product.image_url}
                            alt={item.product.name}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full bg-gray-300 flex items-center justify-center">
                            <ShoppingBag className="w-6 h-6 text-gray-500" />
                          </div>
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-xs sm:text-sm font-medium text-gray-900 truncate">
                          {item.product.name}
                        </p>
                        <p className="text-xs text-gray-500">
                          Qty: {item.quantity} × ৳{item.product.price}
                        </p>
                      </div>
                      <div className="text-xs sm:text-sm font-semibold text-gray-900">
                        ৳{item.product.price * item.quantity}
                      </div>
                    </div>
                  ))}
                </div>

                <div className="space-y-2 sm:space-y-3 border-t pt-3 sm:pt-4">
                  <div className="flex justify-between text-xs sm:text-sm">
                    <span className="text-gray-600">Subtotal</span>
                    <span className="text-gray-900">৳{subtotal}</span>
                  </div>
                  <div className="flex justify-between text-xs sm:text-sm">
                    <span className="text-gray-600">Delivery Charge</span>
                    <span className="text-gray-900">৳{deliveryCharge}</span>
                  </div>
                  <div className="flex justify-between text-base sm:text-lg font-semibold border-t pt-2 sm:pt-3">
                    <span className="text-gray-900">Total</span>
                    <span className="text-blue-600">৳{total}</span>
                  </div>
                </div>

                <div className="mt-4 sm:mt-6 p-3 sm:p-4 bg-blue-50 rounded-lg sm:rounded-xl">
                  <div className="flex items-center space-x-1.5 sm:space-x-2 text-blue-700">
                    <Truck className="w-4 h-4 sm:w-5 sm:h-5" />
                    <span className="text-xs sm:text-sm font-medium">
                      {formData.shipping_address?.locationType ===
                      "inside-dhaka"
                        ? "Inside Dhaka: ৳60"
                        : "Outside Dhaka: ৳100"}
                    </span>
                  </div>
                  <p className="text-xs text-blue-600 mt-1">
                    Estimated delivery: 2-5 business days
                  </p>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
