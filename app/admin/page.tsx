import { AdminDashboard } from "@/app/admin/components/AdminDashboard";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Admin Dashboard - MHCloth",
  description:
    "Comprehensive admin dashboard for managing your ecommerce store",
};

// Ensure no caching so cookie checks always run on the server
export const dynamic = "force-dynamic";
export const revalidate = 0;

/**
 * Main admin dashboard page component
 * Renders the complete admin interface with all management features
 */
export default async function AdminPage() {
  return <AdminDashboard />;
}
