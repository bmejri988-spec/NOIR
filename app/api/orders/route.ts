import { NextRequest, NextResponse } from "next/server";

import { buildCustomerName, getMissingCheckoutFields } from "@/lib/orders";
import {
  createStoredOrder,
  isMissingOrdersTableError,
} from "@/lib/orders-store";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";

type OrderItem = {
  id?: string;
  name?: string;
  price?: number;
  quantity?: number;
};

function toNumber(value: unknown) {
  return typeof value === "number" && Number.isFinite(value) ? value : null;
}

export async function POST(request: NextRequest) {
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();

  if (!data.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = (await request.json().catch(() => null)) as
    | { items?: OrderItem[] }
    | null;

  if (!body || !Array.isArray(body.items) || body.items.length === 0) {
    return NextResponse.json(
      { error: "Your cart is empty." },
      { status: 400 },
    );
  }

  const normalizedItems = body.items
    .map((item) => ({
      id: typeof item?.id === "string" ? item.id : null,
      name: typeof item?.name === "string" ? item.name : null,
      price: toNumber(item?.price),
      quantity:
        typeof item?.quantity === "number" && item.quantity > 0
          ? item.quantity
          : null,
    }))
    .filter(
      (item): item is { id: string; name: string; price: number; quantity: number } =>
        item.id !== null &&
        item.name !== null &&
        item.price !== null &&
        item.quantity !== null,
    );

  if (normalizedItems.length === 0) {
    return NextResponse.json(
      { error: "Your cart is empty." },
      { status: 400 },
    );
  }

  const profile = {
    email: data.user.email,
    first_name: data.user.user_metadata?.first_name,
    last_name: data.user.user_metadata?.last_name,
    phone: data.user.user_metadata?.phone,
    address_line_1: data.user.user_metadata?.address_line_1,
    city: data.user.user_metadata?.city,
    postal_code: data.user.user_metadata?.postal_code,
    country: data.user.user_metadata?.country,
  };

  const missingFields = getMissingCheckoutFields(profile);

  if (missingFields.length > 0) {
    return NextResponse.json(
      {
        error: "Complete your profile before placing an order.",
        missingFields,
      },
      { status: 400 },
    );
  }

  const adminClient = createAdminClient();

  const total = normalizedItems.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0,
  );

  const orderPayload = {
    customer_email: data.user.email ?? null,
    customer_name: buildCustomerName(profile, data.user.email ?? "Customer"),
    customer_phone: profile.phone ?? null,
    status: "pending",
    total,
    amount: total,
    items: normalizedItems,
    shipping: profile,
  };

  if (adminClient) {
    try {
      const { data: order, error } = await adminClient
        .from("orders")
        .insert(orderPayload)
        .select("*")
        .single();

      if (error) {
        throw error;
      }

      return NextResponse.json({ order, total });
    } catch (error) {
      if (!isMissingOrdersTableError(error)) {
        const message = error instanceof Error ? error.message : "Unable to place order.";
        return NextResponse.json({ error: message }, { status: 500 });
      }
    }
  }

  const order = await createStoredOrder(orderPayload);

  return NextResponse.json({ order, total });
}