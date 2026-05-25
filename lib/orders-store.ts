import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { randomUUID } from "node:crypto";

import type { CheckoutProfile } from "@/lib/orders";

export type OrderItemRecord = {
  id: string;
  name: string;
  price: number;
  quantity: number;
};

export type OrderRecord = {
  id: string;
  customer_email: string | null;
  customer_name: string | null;
  customer_phone: string | null;
  status: string;
  total: number | null;
  amount: number | null;
  items: OrderItemRecord[];
  shipping: CheckoutProfile;
  created_at: string;
  updated_at: string;
};

type StoredOrdersFile = {
  orders: OrderRecord[];
};

const ordersFilePath = path.join(process.cwd(), ".data", "orders.json");

async function readStoredOrders(): Promise<OrderRecord[]> {
  try {
    const raw = await readFile(ordersFilePath, "utf8");
    const parsed = JSON.parse(raw) as StoredOrdersFile;

    return Array.isArray(parsed.orders) ? parsed.orders : [];
  } catch {
    return [];
  }
}

async function writeStoredOrders(orders: OrderRecord[]) {
  await mkdir(path.dirname(ordersFilePath), { recursive: true });
  await writeFile(
    ordersFilePath,
    `${JSON.stringify({ orders }, null, 2)}\n`,
    "utf8",
  );
}

export function isMissingOrdersTableError(error: unknown) {
  if (!error || typeof error !== "object") {
    return false;
  }

  const candidate = error as { code?: string; message?: string };
  const message = `${candidate.code ?? ""} ${candidate.message ?? ""}`;

  return (
    message.includes("public.orders") ||
    message.includes("schema cache") ||
    candidate.code === "42P01" ||
    candidate.code === "PGRST205"
  );
}

export async function listStoredOrders(limit?: number) {
  const orders = await readStoredOrders();

  const sortedOrders = [...orders].sort(
    (left, right) =>
      new Date(right.created_at).getTime() - new Date(left.created_at).getTime(),
  );

  return typeof limit === "number" ? sortedOrders.slice(0, limit) : sortedOrders;
}

export async function getStoredOrderById(id: string) {
  const orders = await readStoredOrders();
  return orders.find((order) => order.id === id) ?? null;
}

export async function createStoredOrder(input: {
  customer_email: string | null;
  customer_name: string | null;
  customer_phone: string | null;
  status: string;
  total: number;
  amount: number;
  items: OrderItemRecord[];
  shipping: CheckoutProfile;
}) {
  const now = new Date().toISOString();
  const order: OrderRecord = {
    id: `order_${randomUUID()}`,
    customer_email: input.customer_email,
    customer_name: input.customer_name,
    customer_phone: input.customer_phone,
    status: input.status,
    total: input.total,
    amount: input.amount,
    items: input.items,
    shipping: input.shipping,
    created_at: now,
    updated_at: now,
  };

  const orders = await readStoredOrders();
  orders.unshift(order);
  await writeStoredOrders(orders);

  return order;
}

export async function updateStoredOrderStatus(id: string, status: string) {
  const orders = await readStoredOrders();
  const orderIndex = orders.findIndex((order) => order.id === id);

  if (orderIndex === -1) {
    return null;
  }

  const nextOrder = {
    ...orders[orderIndex],
    status,
    updated_at: new Date().toISOString(),
  };

  orders[orderIndex] = nextOrder;
  await writeStoredOrders(orders);

  return nextOrder;
}