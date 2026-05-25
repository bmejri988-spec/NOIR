import { getProducts, type Product } from "@/lib/products"
import { createAdminClient } from "@/lib/supabase/admin"
import { isMissingOrdersTableError, listStoredOrders } from "@/lib/orders-store"

export type AdminUserRow = {
  id: string
  email: string
  createdAt: string | null
  lastSignInAt: string | null
}

export type AdminOrderRow = {
  id: string
  customer: string
  status: string
  total: number | null
  createdAt: string | null
}

export type AdminDashboardData = {
  products: Product[]
  recentUsers: AdminUserRow[]
  recentOrders: AdminOrderRow[]
  hasServiceRole: boolean
}

export async function getAdminDashboardData(): Promise<AdminDashboardData> {
  const products = await getProducts()
  const adminClient = createAdminClient()

  let recentUsers: AdminUserRow[] = []
  let recentOrders: AdminOrderRow[] = []

  if (adminClient) {
    try {
      const { data: userData } = await adminClient.auth.admin.listUsers({
        page: 1,
        perPage: 50,
      })

      recentUsers = (userData?.users ?? []).slice(0, 8).map((user) => ({
        id: user.id,
        email: user.email ?? "Unknown",
        createdAt: user.created_at ?? null,
        lastSignInAt: user.last_sign_in_at ?? null,
      }))
    } catch {
      recentUsers = []
    }
  }

  if (adminClient) {
    try {
      const { data: orderData } = await adminClient
        .from("orders")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(8)

      recentOrders = Array.isArray(orderData)
        ? orderData.slice(0, 8).map((order, index) => {
            const candidate = order as Record<string, unknown>

            return {
              id:
                typeof candidate.id === "string"
                  ? candidate.id
                  : `order-${index + 1}`,
              customer:
                typeof candidate.customer_email === "string"
                  ? candidate.customer_email
                  : typeof candidate.customer_name === "string"
                    ? candidate.customer_name
                    : "Customer",
              status:
                typeof candidate.status === "string"
                  ? candidate.status
                  : "Processing",
              total:
                typeof candidate.total === "number"
                  ? candidate.total
                  : typeof candidate.amount === "number"
                    ? candidate.amount
                    : null,
              createdAt:
                typeof candidate.created_at === "string"
                  ? candidate.created_at
                  : typeof candidate.createdAt === "string"
                    ? candidate.createdAt
                    : null,
            }
          })
        : []
    } catch (error) {
      if (!isMissingOrdersTableError(error)) {
        recentOrders = []
      } else {
        const orders = await listStoredOrders(8)

        recentOrders = orders.map((order) => ({
          id: order.id,
          customer: order.customer_email || order.customer_name || "Customer",
          status: order.status,
          total: order.total,
          createdAt: order.created_at,
        }))
      }
    }
  } else {
    const orders = await listStoredOrders(8)

    recentOrders = orders.map((order) => ({
      id: order.id,
      customer: order.customer_email || order.customer_name || "Customer",
      status: order.status,
      total: order.total,
      createdAt: order.created_at,
    }))
  }

  return {
    products,
    recentUsers,
    recentOrders,
    hasServiceRole: Boolean(adminClient),
  }
}