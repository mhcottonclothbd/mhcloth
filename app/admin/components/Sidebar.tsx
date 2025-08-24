"use client";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import {
  BarChart3,
  Home,
  Package,
  ShoppingCart,
  TrendingUp,
} from "lucide-react";
import Link from "next/link";
import { useCallback } from "react";

type DashboardSection = "overview" | "orders" | "products";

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
      <div className="p-3 sm:p-4 lg:p-6 border-b">
        <div className="flex items-center gap-2 lg:gap-3">
          <div className="w-6 h-6 lg:w-8 lg:h-8 bg-primary rounded-lg flex items-center justify-center flex-shrink-0">
            <BarChart3 className="w-3 h-3 lg:w-4 lg:h-4 text-primary-foreground" />
          </div>
          <div className="min-w-0 flex-1">
            <h2 className="font-semibold text-sm lg:text-lg truncate">MHCloth</h2>
            <p className="text-xs text-muted-foreground truncate">Admin Dashboard</p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-2 sm:p-3 lg:p-4 space-y-2">
        <div className="space-y-1">
          <h3 className="text-xs font-medium text-muted-foreground uppercase tracking-wider px-2 lg:px-3 py-2">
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
                  "w-full justify-start gap-2 lg:gap-3 h-auto p-2 lg:p-3",
                  isActive && "bg-secondary/80 text-secondary-foreground"
                )}
                onClick={() => handleItemClick(item.id)}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <div className="flex flex-col items-start min-w-0 flex-1">
                  <span className="font-medium text-sm lg:text-base truncate">{item.label}</span>
                  <span className="text-xs lg:text-sm text-muted-foreground truncate leading-tight">
                    {item.description}
                  </span>
                </div>
              </Button>
            );
          })}
          <div className="px-2 lg:px-3 pt-2">
            <Link
              href="/admin/products"
              className="text-xs lg:text-sm text-primary hover:underline truncate block"
            >
              Go to Product Pages
            </Link>
          </div>
        </div>
      </nav>

      {/* Footer */}
      <div className="p-2 sm:p-3 lg:p-4 border-t">
        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <div className="flex items-center gap-1 lg:gap-2 min-w-0 flex-1">
            <TrendingUp className="w-3 h-3 flex-shrink-0" />
            <span className="truncate">System Status: Online</span>
          </div>
          <button
            className="text-xs underline hover:no-underline flex-shrink-0 ml-2"
            onClick={handleLogout}
          >
            Sign out
          </button>
        </div>
      </div>
    </div>
  );
}
