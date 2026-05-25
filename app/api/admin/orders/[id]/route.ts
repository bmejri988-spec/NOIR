import { NextRequest, NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import {
  getStoredOrderById,
  isMissingOrdersTableError,
  updateStoredOrderStatus,
} from "@/lib/orders-store";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const adminClient = createAdminClient();
    
    if (adminClient) {
      try {
        const { data, error } = await adminClient
          .from("orders")
          .select("*")
          .eq("id", id)
          .single();

        if (error) {
          throw error;
        }

        return NextResponse.json({ order: data });
      } catch (error) {
        if (!isMissingOrdersTableError(error)) {
          const message = error instanceof Error ? error.message : "Failed to fetch order";
          return NextResponse.json({ error: message }, { status: 500 });
        }
      }
    }

    const order = await getStoredOrderById(id);

    if (!order) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 });
    }

    return NextResponse.json({ order });
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to fetch order" },
      { status: 500 }
    );
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const adminClient = createAdminClient();
    
    const body = await request.json();
    const { status } = body;

    if (!status) {
      return NextResponse.json(
        { error: "Missing required field: status" },
        { status: 400 }
      );
    }

    if (adminClient) {
      try {
        const { data, error } = await adminClient
          .from("orders")
          .update({ status })
          .eq("id", id)
          .select()
          .single();

        if (error) {
          throw error;
        }

        return NextResponse.json({ order: data });
      } catch (error) {
        if (!isMissingOrdersTableError(error)) {
          const message = error instanceof Error ? error.message : "Failed to update order";
          return NextResponse.json({ error: message }, { status: 500 });
        }
      }
    }

    const order = await updateStoredOrderStatus(id, status);

    if (!order) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 });
    }

    return NextResponse.json({ order });
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to update order" },
      { status: 500 }
    );
  }
}
