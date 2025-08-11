"use client";
import { AdminDashboard } from "@/app/admin/components/AdminDashboard";
import { supabase } from "@/lib/supabase";
import { Metadata } from "next";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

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
export default function AdminPage() {
  const router = useRouter();
  useEffect(() => {
    (async () => {
      const { data } = await supabase.auth.getUser();
      if (!data.user) router.replace("/admin/login");
    })();
  }, [router]);
  return <AdminDashboard />;
}
