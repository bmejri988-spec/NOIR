"use client";

import { useEffect, useState } from "react";
import { ShoppingBag } from "lucide-react";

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
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

type Order = {
  id: string;
  customer_email?: string;
  customer_name?: string;
  status: string;
  total?: number;
  amount?: number;
  items?: {
    id: string;
    name: string;
    price: number;
    quantity: number;
  }[];
  created_at: string;
};

export function AdminOrdersManager() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [status, setStatus] = useState("");

  useEffect(() => {
    void fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      const response = await fetch("/api/admin/orders");
      const data = await response.json();

      setOrders(data.orders || []);
    } catch (error) {
      console.error("Failed to fetch orders:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleView = (order: Order) => {
    setSelectedOrder(order);
    setStatus(order.status);
    setDialogOpen(true);
  };

  const handleStatusUpdate = async () => {
    if (!selectedOrder) {
      return;
    }

    try {
      const response = await fetch(`/api/admin/orders/${selectedOrder.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });

      if (response.ok) {
        setDialogOpen(false);
        await fetchOrders();
      }
    } catch (error) {
      console.error("Failed to update order:", error);
    }
  };

  const moneyFormatter = new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  });

  const dateFormatter = new Intl.DateTimeFormat("en-US", {
    dateStyle: "medium",
    timeStyle: "short",
  });

  const formatStatus = (value: string) => {
    return value
      .split(/[\s_-]+/)
      .filter(Boolean)
      .map((segment) => segment.charAt(0).toUpperCase() + segment.slice(1))
      .join(" ");
  };

  const formatDate = (value: string) => {
    const parsed = new Date(value);
    return Number.isNaN(parsed.getTime())
      ? "Not available"
      : dateFormatter.format(parsed);
  };

  const formatProducts = (items?: Order["items"]) => {
    if (!items || items.length === 0) {
      return "No products";
    }

    return items.map((item) => `${item.name} × ${item.quantity}`).join(", ");
  };

  return (
    <Card className="overflow-hidden border-border bg-card shadow-xl shadow-foreground/10 backdrop-blur-md">
      <CardHeader className="border-b border-border px-6 py-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <CardTitle className="flex items-center gap-2 text-base font-medium text-foreground">
              <ShoppingBag className="h-4 w-4 text-primary" />
              Orders
            </CardTitle>
            <CardDescription>
              Review pending orders and update fulfillment status.
            </CardDescription>
          </div>
          <div className="text-sm text-muted-foreground">
            {orders.length === 0 ? "No orders yet" : `${orders.length} orders`}
          </div>
        </div>
      </CardHeader>

      <CardContent className="p-0">
        {loading ? (
          <div className="p-6 text-center text-muted-foreground">
            Loading orders...
          </div>
        ) : orders.length === 0 ? (
          <div className="p-6 text-center text-muted-foreground">
            No orders found
          </div>
        ) : (
          <>
            <Table>
              <TableHeader>
                <TableRow className="border-border hover:bg-transparent">
                  <TableHead className="pl-6">Order ID</TableHead>
                  <TableHead>Customer</TableHead>
                  <TableHead>Products</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Total</TableHead>
                  <TableHead>Created</TableHead>
                  <TableHead className="pr-6">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {orders.map((order) => (
                  <TableRow
                    key={order.id}
                    className="border-border hover:bg-card"
                  >
                    <TableCell className="max-w-36 truncate pl-6 font-mono text-xs text-foreground">
                      {order.id}
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {order.customer_email ||
                        order.customer_name ||
                        "Customer"}
                    </TableCell>
                    <TableCell className="max-w-72 text-sm text-muted-foreground">
                      <span className="block truncate">
                        {formatProducts(order.items)}
                      </span>
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant="outline"
                        className="border-border font-normal text-muted-foreground"
                      >
                        {formatStatus(order.status)}
                      </Badge>
                    </TableCell>
                    <TableCell className="tabular-nums text-foreground">
                      {order.total === null || order.total === undefined
                        ? order.amount === null || order.amount === undefined
                          ? "—"
                          : moneyFormatter.format(order.amount)
                        : moneyFormatter.format(order.total)}
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      {formatDate(order.created_at)}
                    </TableCell>
                    <TableCell className="pr-6">
                      <Button
                        size="sm"
                        variant="outline"
                        className="border-border bg-transparent text-foreground hover:bg-accent"
                        onClick={() => handleView(order)}
                      >
                        Update status
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </>
        )}
      </CardContent>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="border-border bg-card text-foreground">
          <DialogHeader>
            <DialogTitle>Order details</DialogTitle>
            <DialogDescription>
              Update the order status only. No new orders are created here.
            </DialogDescription>
          </DialogHeader>

          {selectedOrder ? (
            <div className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <Label className="text-muted-foreground">Order ID</Label>
                  <p className="font-medium text-foreground">
                    {selectedOrder.id}
                  </p>
                </div>
                <div>
                  <Label className="text-muted-foreground">Customer</Label>
                  <p className="font-medium text-foreground">
                    {selectedOrder.customer_email ||
                      selectedOrder.customer_name ||
                      "Customer"}
                  </p>
                </div>
                <div>
                  <Label className="text-muted-foreground">Total</Label>
                  <p className="font-medium text-foreground">
                    {selectedOrder.total === null ||
                    selectedOrder.total === undefined
                      ? selectedOrder.amount === null ||
                        selectedOrder.amount === undefined
                        ? "—"
                        : moneyFormatter.format(selectedOrder.amount)
                      : moneyFormatter.format(selectedOrder.total)}
                  </p>
                </div>
                <div>
                  <Label className="text-muted-foreground">Created</Label>
                  <p className="font-medium text-foreground">
                    {formatDate(selectedOrder.created_at)}
                  </p>
                </div>
              </div>

              <div className="space-y-2">
                <Label className="text-muted-foreground">Products</Label>
                <div className="rounded-xl border border-border bg-background/60 p-4">
                  {selectedOrder.items && selectedOrder.items.length > 0 ? (
                    <div className="space-y-3">
                      {selectedOrder.items.map((item) => (
                        <div
                          key={item.id}
                          className="flex items-start justify-between gap-4"
                        >
                          <div>
                            <p className="font-medium text-foreground">
                              {item.name}
                            </p>
                            <p className="text-xs text-muted-foreground">
                              Qty {item.quantity}
                            </p>
                          </div>
                          <p className="whitespace-nowrap text-sm tabular-nums text-foreground">
                            {moneyFormatter.format(item.price * item.quantity)}
                          </p>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-sm text-muted-foreground">
                      No products available for this order.
                    </p>
                  )}
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="status">Status</Label>
                <Select value={status} onValueChange={setStatus}>
                  <SelectTrigger className="border-border bg-background">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="border-border bg-card">
                    <SelectItem value="pending">Pending</SelectItem>
                    <SelectItem value="processing">Processing</SelectItem>
                    <SelectItem value="shipped">Shipped</SelectItem>
                    <SelectItem value="delivered">Delivered</SelectItem>
                    <SelectItem value="cancelled">Cancelled</SelectItem>
                    <SelectItem value="refunded">Refunded</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          ) : null}
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setDialogOpen(false)}
              className="border-border bg-transparent text-foreground hover:bg-accent"
            >
              Cancel
            </Button>
            <Button onClick={handleStatusUpdate}>Update status</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Card>
  );
}
