"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { Customer } from "@/lib/services/supabase-api";
import {
  AlertCircle,
  Download,
  Mail,
  MapPin,
  Phone,
  RefreshCw,
  Search,
  User,
  Users,
} from "lucide-react";
import { useEffect, useState } from "react";

/**
 * Empty state component for when no data is available
 */
function EmptyState({
  title,
  description,
  icon: Icon,
}: {
  title: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
}) {
  return (
    <div className="flex flex-col items-center justify-center py-12 text-center">
      <Icon className="h-12 w-12 text-muted-foreground mb-4" />
      <h3 className="text-lg font-medium mb-2">{title}</h3>
      <p className="text-muted-foreground max-w-sm">{description}</p>
    </div>
  );
}

/**
 * Customer details modal component
 */
interface CustomerDetailsModalProps {
  customer: Customer | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

function CustomerDetailsModal({
  customer,
  open,
  onOpenChange,
}: CustomerDetailsModalProps) {
  if (!customer) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl w-[95vw] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Customer Details</DialogTitle>
          <DialogDescription>
            Complete information about {customer.name}
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-6">
          {/* Basic Information */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-medium text-muted-foreground">
                Name
              </label>
              <p className="text-sm">{customer.name}</p>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-muted-foreground">
                Phone
              </label>
              <p className="text-sm flex items-center gap-2">
                <Phone className="h-4 w-4" />
                {customer.phone}
              </p>
            </div>
            {customer.email && (
              <div className="space-y-2">
                <label className="text-sm font-medium text-muted-foreground">
                  Email
                </label>
                <p className="text-sm flex items-center gap-2">
                  <Mail className="h-4 w-4" />
                  {customer.email}
                </p>
              </div>
            )}
            {customer.address && (
              <div className="space-y-2 md:col-span-2">
                <label className="text-sm font-medium text-muted-foreground">
                  Address
                </label>
                <p className="text-sm flex items-start gap-2">
                  <MapPin className="h-4 w-4 mt-0.5 flex-shrink-0" />
                  {customer.address}
                </p>
              </div>
            )}
          </div>

          {/* Order Statistics */}
          <div className="border-t pt-6">
            <h3 className="text-lg font-medium mb-4">Order Statistics</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
              <div className="text-center p-3 sm:p-4 bg-muted rounded-lg">
                <div className="text-xl sm:text-2xl font-bold text-primary">
                  {customer.total_orders}
                </div>
                <div className="text-xs sm:text-sm text-muted-foreground">
                  Total Orders
                </div>
              </div>
              <div className="text-center p-3 sm:p-4 bg-muted rounded-lg">
                <div className="text-xl sm:text-2xl font-bold text-green-600">
                  {customer.successful_orders}
                </div>
                <div className="text-xs sm:text-sm text-muted-foreground">
                  Successful Orders
                </div>
              </div>
              <div className="text-center p-3 sm:p-4 bg-muted rounded-lg">
                <div className="text-xl sm:text-2xl font-bold text-red-600">
                  {customer.cancelled_orders}
                </div>
                <div className="text-xs sm:text-sm text-muted-foreground">
                  Cancelled Orders
                </div>
              </div>
              <div className="text-center p-3 sm:p-4 bg-muted rounded-lg">
                <div className="text-xl sm:text-2xl font-bold text-blue-600">
                  ৳{customer.total_spent.toLocaleString()}
                </div>
                <div className="text-xs sm:text-sm text-muted-foreground">
                  Total Spent
                </div>
              </div>
            </div>
          </div>

          {/* Order History */}
          <div className="border-t pt-6">
            <h3 className="text-lg font-medium mb-4">Order History</h3>
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">First Order:</span>
                <span>
                  {customer.first_order_date
                    ? new Date(customer.first_order_date).toLocaleDateString()
                    : "No orders yet"}
                </span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Last Order:</span>
                <span>
                  {customer.last_order_date
                    ? new Date(customer.last_order_date).toLocaleDateString()
                    : "No orders yet"}
                </span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Customer Since:</span>
                <span>
                  {new Date(customer.created_at).toLocaleDateString()}
                </span>
              </div>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

/**
 * Main Customer Management Component
 */
export function CustomerManagement() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(
    null
  );
  const [detailsModalOpen, setDetailsModalOpen] = useState(false);

  const fetchCustomers = async () => {
    try {
      setLoading(true);
      setError(null);

      const params = new URLSearchParams();
      if (searchTerm) {
        params.append("search", searchTerm);
      }
      params.append("limit", "50");

      const response = await fetch(`/api/customers?${params}`);
      if (!response.ok) {
        throw new Error("Failed to fetch customers");
      }

      const result = await response.json();
      setCustomers(result.data || []);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to fetch customers"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCustomers();
  }, [searchTerm]);

  const handleViewDetails = (customer: Customer) => {
    setSelectedCustomer(customer);
    setDetailsModalOpen(true);
  };

  const filteredCustomers = customers.filter(
    (customer) =>
      customer.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      customer.phone.includes(searchTerm) ||
      (customer.email &&
        customer.email.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  if (error) {
    return (
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">
              Customer Management
            </h1>
            <p className="text-muted-foreground">
              Manage and view customer information
            </p>
          </div>
        </div>

        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <AlertCircle className="h-12 w-12 text-red-500 mb-4" />
            <h3 className="text-lg font-medium mb-2">
              Error Loading Customers
            </h3>
            <p className="text-muted-foreground mb-4">{error}</p>
            <Button onClick={fetchCustomers} variant="outline">
              <RefreshCw className="h-4 w-4 mr-2" />
              Try Again
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight">
            Customer Management
          </h1>
          <p className="text-sm sm:text-base text-muted-foreground">
            Manage and view customer information
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
          <Button
            variant="outline"
            onClick={fetchCustomers}
            disabled={loading}
            size="sm"
            className="sm:h-10"
          >
            <RefreshCw className="h-4 w-4 mr-2" />
            {loading ? "Loading..." : "Refresh"}
          </Button>
          <Button variant="outline" size="sm" className="sm:h-10">
            <Download className="h-4 w-4 mr-2" />
            Export
          </Button>
        </div>
      </div>

      {/* Search */}
      <Card>
        <CardContent className="pt-6">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search customers by name, phone, or email..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
        </CardContent>
      </Card>

      {/* Customers Table */}
      <Card>
        <CardHeader>
          <CardTitle>Customers ({filteredCustomers.length})</CardTitle>
          <CardDescription>
            Complete list of customers with order history and statistics
          </CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="space-y-4">
              {Array.from({ length: 5 }).map((_, index) => (
                <div
                  key={index}
                  className="flex items-center space-x-4 p-4 border rounded-lg"
                >
                  <Skeleton className="h-4 w-4" />
                  <div className="flex-1 space-y-2">
                    <Skeleton className="h-4 w-32" />
                    <Skeleton className="h-3 w-24" />
                  </div>
                  <div className="flex-1 space-y-2">
                    <Skeleton className="h-4 w-40" />
                    <Skeleton className="h-3 w-32" />
                  </div>
                  <Skeleton className="h-6 w-20" />
                  <Skeleton className="h-6 w-16" />
                  <Skeleton className="h-4 w-20" />
                  <Skeleton className="h-8 w-8" />
                </div>
              ))}
            </div>
          ) : filteredCustomers.length === 0 ? (
            <EmptyState
              title="No customers found"
              description="No customers match your search criteria."
              icon={Users}
            />
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="min-w-[200px]">Customer</TableHead>
                    <TableHead className="min-w-[180px]">Contact</TableHead>
                    <TableHead className="min-w-[150px]">Orders</TableHead>
                    <TableHead className="min-w-[120px]">Total Spent</TableHead>
                    <TableHead className="min-w-[120px]">Last Order</TableHead>
                    <TableHead className="text-right min-w-[100px]">
                      Actions
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredCustomers.map((customer) => (
                    <TableRow key={customer.id}>
                      <TableCell>
                        <div className="flex items-center space-x-3">
                          <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center flex-shrink-0">
                            <User className="h-4 w-4 text-primary" />
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="font-medium truncate">
                              {customer.name}
                            </div>
                            <div className="text-sm text-muted-foreground truncate">
                              ID: {customer.id.slice(0, 8)}...
                            </div>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="space-y-1">
                          <div className="flex items-center gap-2 text-sm">
                            <Phone className="h-3 w-3 flex-shrink-0" />
                            <span className="truncate">{customer.phone}</span>
                          </div>
                          {customer.email && (
                            <div className="flex items-center gap-2 text-sm text-muted-foreground">
                              <Mail className="h-3 w-3 flex-shrink-0" />
                              <span className="truncate">{customer.email}</span>
                            </div>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <Badge
                              variant="outline"
                              className="whitespace-nowrap"
                            >
                              {customer.total_orders} total
                            </Badge>
                          </div>
                          <div className="text-xs text-muted-foreground">
                            {customer.successful_orders} successful,{" "}
                            {customer.cancelled_orders} cancelled
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="font-medium whitespace-nowrap">
                          ৳{customer.total_spent.toLocaleString()}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="text-sm whitespace-nowrap">
                          {customer.last_order_date
                            ? new Date(
                                customer.last_order_date
                              ).toLocaleDateString()
                            : "No orders"}
                        </div>
                      </TableCell>
                      <TableCell className="text-right">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleViewDetails(customer)}
                          className="whitespace-nowrap"
                        >
                          <User className="h-4 w-4 mr-2" />
                          Details
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Customer Details Modal */}
      <CustomerDetailsModal
        customer={selectedCustomer}
        open={detailsModalOpen}
        onOpenChange={setDetailsModalOpen}
      />
    </div>
  );
}
