"use client";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import {
  BarChart3,
  Home,
  Package,
  ShoppingCart,
  TrendingUp,
  Users,
} from "lucide-react";
import Link from "next/link";
import { useCallback } from "react";

type DashboardSection = "overview" | "orders" | "products" | "customers";

interface SidebarProps {
  activeSection: DashboardSection;
  onSectionChange: (section: DashboardSection) => void;
  onClose?: () => void;
}

interface NavigationItem {
  id: DashboardSection;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  description: string;
}

/**
 * Navigation items configuration for the admin dashboard
 */
const navigationItems: NavigationItem[] = [
  {
    id: "overview",
    label: "Overview",
    icon: Home,
    description: "Dashboard analytics and KPIs",
  },
  {
    id: "orders",
    label: "Orders",
    icon: ShoppingCart,
    description: "Manage customer orders",
  },
  {
    id: "products",
    label: "Products",
    icon: Package,
    description: "Product catalog management",
  },
  {
    id: "customers",
    label: "Customers",
    icon: Users,
    description: "Manage customer information",
  },
];

/**
 * Sidebar navigation component for the admin dashboard
 * Features responsive design and active state management
 */
export function Sidebar({
  activeSection,
  onSectionChange,
  onClose,
}: SidebarProps) {
  /**
   * Handles navigation item click
   */
  const handleItemClick = (section: DashboardSection) => {
    onSectionChange(section);
    onClose?.();
  };

  const handleLogout = useCallback(async () => {
    try {
      await fetch("/api/admin/logout", { method: "POST" });
    } catch {}
    if (typeof window !== "undefined") window.location.href = "/admin/login";
  }, []);

  return (
    <div className="flex flex-col h-full bg-card">
      {/* Header */}
      <div className="p-4 lg:p-6 border-b">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center flex-shrink-0">
            <BarChart3 className="w-4 h-4 text-primary-foreground" />
          </div>
          <div className="min-w-0 flex-1">
            <h2 className="font-semibold text-lg truncate">MHCloth</h2>
            <p className="text-sm text-muted-foreground truncate">
              Admin Dashboard
            </p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-4 space-y-3">
        <div className="space-y-2">
          <h3 className="text-xs font-medium text-muted-foreground uppercase tracking-wider px-3 py-2">
            Main Navigation
          </h3>

          {navigationItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeSection === item.id;

            return (
              <Button
                key={item.id}
                variant={isActive ? "secondary" : "ghost"}
                className={cn(
                  "w-full justify-start gap-3 h-auto p-3 transition-all duration-200 hover:bg-secondary/50",
                  isActive &&
                    "bg-secondary/80 text-secondary-foreground shadow-sm"
                )}
                onClick={() => handleItemClick(item.id)}
              >
                <Icon className="w-5 h-5 shrink-0" />
                <div className="flex flex-col items-start min-w-0 flex-1 text-left">
                  <span className="font-medium text-base truncate w-full">
                    {item.label}
                  </span>
                  <span className="text-sm text-muted-foreground leading-tight break-words max-w-full">
                    {item.description}
                  </span>
                </div>
              </Button>
            );
          })}
          <div className="px-3 pt-2">
            <Link
              href="/admin/products"
              className="text-sm text-primary hover:underline block"
            >
              Go to Product Pages
            </Link>
          </div>
        </div>
      </nav>

      {/* Footer */}
      <div className="p-4 border-t">
        <div className="flex items-center justify-between text-sm text-muted-foreground">
          <div className="flex items-center gap-2 min-w-0 flex-1">
            <TrendingUp className="w-4 h-4 flex-shrink-0" />
            <span className="truncate">System Status: Online</span>
          </div>
          <button
            className="text-sm underline hover:no-underline flex-shrink-0 ml-2"
            onClick={handleLogout}
          >
            Sign out
          </button>
        </div>
      </div>
    </div>
  );
}
