import CitiesDisplay from "@/components/CitiesDisplay";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "All Cities for Shipping - MHCloth",
  description:
    "Comprehensive list of all cities in Bangladesh where we provide delivery services. Find your city and check delivery times.",
};

export default function CitiesPage() {
  return (
    <div className="min-h-screen bg-gray-50">
      <CitiesDisplay />
    </div>
  );
}
