"use client";

import {
  bangladeshDivisions,
  getAllCities,
  getCitiesWithExpressDelivery,
  getMajorCities,
  searchCities,
  type City,
} from "@/data/cities";
import { motion } from "framer-motion";
import { MapPin, Search, Star, Truck } from "lucide-react";
import { useMemo, useState } from "react";

export default function CitiesDisplay() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedDivision, setSelectedDivision] = useState<string>("");
  const [showOnlyMajorCities, setShowOnlyMajorCities] = useState(false);
  const [showOnlyExpressDelivery, setShowOnlyExpressDelivery] = useState(false);

  // Filter cities based on search and filters
  const filteredCities = useMemo(() => {
    let cities = getAllCities();

    // Apply search filter
    if (searchQuery.trim()) {
      cities = searchCities(searchQuery);
    }

    // Apply division filter
    if (selectedDivision) {
      cities = cities.filter((city) => city.division === selectedDivision);
    }

    // Apply major cities filter
    if (showOnlyMajorCities) {
      cities = cities.filter((city) => city.isMajorCity);
    }

    // Apply express delivery filter
    if (showOnlyExpressDelivery) {
      cities = cities.filter((city) => city.hasExpressDelivery);
    }

    return cities;
  }, [
    searchQuery,
    selectedDivision,
    showOnlyMajorCities,
    showOnlyExpressDelivery,
  ]);

  // Group cities by division for display
  const groupedCities = useMemo(() => {
    const grouped: { [key: string]: City[] } = {};

    filteredCities.forEach((city) => {
      if (!grouped[city.division]) {
        grouped[city.division] = [];
      }
      grouped[city.division].push(city);
    });

    return grouped;
  }, [filteredCities]);

  const totalCities = getAllCities().length;
  const majorCitiesCount = getMajorCities().length;
  const expressDeliveryCount = getCitiesWithExpressDelivery().length;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="text-center mb-8">
        <h1 className="text-4xl font-bold text-gray-900 mb-4">
          All Cities for Shipping
        </h1>
        <p className="text-lg text-gray-600 max-w-3xl mx-auto">
          Comprehensive list of all cities in Bangladesh where we provide
          delivery services. Find your city and check delivery times and
          available services.
        </p>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-blue-50 border border-blue-200 rounded-xl p-6 text-center"
        >
          <div className="text-3xl font-bold text-blue-600 mb-2">
            {totalCities}
          </div>
          <div className="text-blue-800">Total Cities</div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-yellow-50 border border-yellow-200 rounded-xl p-6 text-center"
        >
          <div className="text-3xl font-bold text-yellow-600 mb-2">
            {majorCitiesCount}
          </div>
          <div className="text-yellow-800">Major Cities</div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="bg-green-50 border border-green-200 rounded-xl p-6 text-center"
        >
          <div className="text-3xl font-bold text-green-600 mb-2">
            {expressDeliveryCount}
          </div>
          <div className="text-green-800">Express Delivery</div>
        </motion.div>
      </div>

      {/* Search and Filters */}
      <div className="bg-white border border-gray-200 rounded-xl p-6 mb-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Search */}
          <div className="lg:col-span-2">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search cities..."
                className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
          </div>

          {/* Division Filter */}
          <div>
            <select
              value={selectedDivision}
              onChange={(e) => setSelectedDivision(e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="">All Divisions</option>
              {bangladeshDivisions.map((division) => (
                <option key={division.id} value={division.name}>
                  {division.name}
                </option>
              ))}
            </select>
          </div>

          {/* Filter Toggles */}
          <div className="flex space-x-2">
            <button
              onClick={() => setShowOnlyMajorCities(!showOnlyMajorCities)}
              className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                showOnlyMajorCities
                  ? "bg-yellow-100 text-yellow-800 border border-yellow-300"
                  : "bg-gray-100 text-gray-700 border border-gray-300 hover:bg-gray-200"
              }`}
            >
              <Star className="w-4 h-4 inline mr-1" />
              Major
            </button>
            <button
              onClick={() =>
                setShowOnlyExpressDelivery(!showOnlyExpressDelivery)
              }
              className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                showOnlyExpressDelivery
                  ? "bg-green-100 text-green-800 border border-green-300"
                  : "bg-gray-100 text-gray-700 border border-gray-300 hover:bg-gray-200"
              }`}
            >
              <Truck className="w-4 h-4 inline mr-1" />
              Express
            </button>
          </div>
        </div>
      </div>

      {/* Cities Display */}
      {Object.keys(groupedCities).length > 0 ? (
        <div className="space-y-8">
          {Object.entries(groupedCities).map(
            ([division, cities], divisionIndex) => (
              <motion.div
                key={division}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: divisionIndex * 0.1 }}
                className="bg-white border border-gray-200 rounded-xl overflow-hidden"
              >
                {/* Division Header */}
                <div className="bg-gray-50 px-6 py-4 border-b border-gray-200">
                  <h2 className="text-xl font-semibold text-gray-900">
                    {division}
                  </h2>
                  <p className="text-gray-600">{cities.length} cities</p>
                </div>

                {/* Cities Grid */}
                <div className="p-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {cities.map((city, cityIndex) => (
                      <motion.div
                        key={city.id}
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{
                          delay: divisionIndex * 0.1 + cityIndex * 0.05,
                        }}
                        className="border border-gray-200 rounded-lg p-4 hover:border-blue-300 hover:shadow-md transition-all duration-200"
                      >
                        <div className="flex items-start justify-between mb-3">
                          <div className="flex items-center space-x-2">
                            <MapPin className="w-4 h-4 text-gray-400" />
                            <h3 className="font-medium text-gray-900">
                              {city.name}
                            </h3>
                            {city.isMajorCity && (
                              <Star className="w-4 h-4 text-yellow-500" />
                            )}
                          </div>
                          <div className="text-right">
                            <div className="text-sm text-gray-500">
                              {city.postalCode}
                            </div>
                          </div>
                        </div>

                        <div className="space-y-2 text-sm text-gray-600">
                          <div className="flex items-center justify-between">
                            <span>Delivery:</span>
                            <span className="font-medium text-gray-900">
                              {city.deliveryTime} day
                              {city.deliveryTime > 1 ? "s" : ""}
                            </span>
                          </div>

                          {city.hasExpressDelivery && (
                            <div className="flex items-center justify-between">
                              <span>Service:</span>
                              <span className="text-green-600 font-medium">
                                Express Available
                              </span>
                            </div>
                          )}
                        </div>
                      </motion.div>
                    ))}
                  </div>
                </div>
              </motion.div>
            )
          )}
        </div>
      ) : (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-center py-12"
        >
          <div className="text-gray-400 mb-4">
            <Search className="w-16 h-16 mx-auto" />
          </div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">
            No cities found
          </h3>
          <p className="text-gray-600">Try adjusting your search or filters</p>
        </motion.div>
      )}

      {/* Clear Filters */}
      {(searchQuery ||
        selectedDivision ||
        showOnlyMajorCities ||
        showOnlyExpressDelivery) && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-center mt-8"
        >
          <button
            onClick={() => {
              setSearchQuery("");
              setSelectedDivision("");
              setShowOnlyMajorCities(false);
              setShowOnlyExpressDelivery(false);
            }}
            className="px-6 py-3 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
          >
            Clear All Filters
          </button>
        </motion.div>
      )}
    </div>
  );
}
