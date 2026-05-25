import { NextRequest, NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { isMissingOrdersTableError, listStoredOrders } from "@/lib/orders-store";

export async function GET(request: NextRequest) {
  try {
    const adminClient = createAdminClient();
    
    const { searchParams } = new URL(request.url);
    const hasPagination = searchParams.has("limit") || searchParams.has("offset");
    const limit = parseInt(searchParams.get("limit") || "50");
    const offset = parseInt(searchParams.get("offset") || "0");

    if (adminClient) {
      try {
        const baseQuery = adminClient
          .from("orders")
          .select("*")
          .order("created_at", { ascending: false });

        const { data, error } = hasPagination
          ? await baseQuery.range(offset, offset + limit - 1)
          : await baseQuery;

        if (error) {
          throw error;
        }

        const { count } = await adminClient
          .from("orders")
          .select("*", { count: "exact", head: true });

        return NextResponse.json({ 
          orders: data, 
          total: count,
          limit: hasPagination ? limit : data?.length ?? 0,
          offset: hasPagination ? offset : 0
        });
      } catch (error) {
        if (!isMissingOrdersTableError(error)) {
          const message = error instanceof Error ? error.message : "Failed to fetch orders";
          return NextResponse.json({ error: message }, { status: 500 });
        }
      }
    }

    try {
      const orders = await listStoredOrders();

      return NextResponse.json({
        orders: hasPagination ? orders.slice(offset, offset + limit) : orders,
        total: orders.length,
        limit: hasPagination ? limit : orders.length,
        offset: hasPagination ? offset : 0,
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : "Failed to fetch orders";
      return NextResponse.json({ error: message }, { status: 500 });
    }
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to fetch orders" },
      { status: 500 }
    );
  }
}
