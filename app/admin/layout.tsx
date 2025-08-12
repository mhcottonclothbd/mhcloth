import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Admin Dashboard - MHCloth",
  description: "Comprehensive admin dashboard for managing your ecommerce store",
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}


