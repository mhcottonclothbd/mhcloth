"use client";
import { AdminDashboard } from "@/app/admin/components/AdminDashboard";
import { supabase } from "@/lib/supabase";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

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
