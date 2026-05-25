import { redirect } from "next/navigation";
import { AdminDashboardShell } from "@/components/admin-dashboard-shell";
import { getAdminEmails } from "@/lib/admin";
import { getAdminDashboardData } from "@/lib/admin-dashboard";
import { createClient } from "@/lib/supabase/server";

export const metadata = {
  title: "Admin Dashboard | NOIR",
  description: "Control the NOIR storefront, products, users, and orders.",
};

export default async function AdminDashboardPage({
  searchParams,
}: {
  searchParams?: Promise<{ section?: string }>;
}) {
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();

  if (!data.user) {
    redirect("/login");
  }

  const dashboard = await getAdminDashboardData();
  const adminEmails = getAdminEmails();

  const totalProducts = dashboard.products.length;
  const newProducts = dashboard.products.filter(
    (product) => product.is_new,
  ).length;
  const catalogValue = dashboard.products.reduce(
    (sum, product) => sum + product.price,
    0,
  );
  const categories = new Set(
    dashboard.products
      .map((product) => product.category?.name ?? null)
      .filter(Boolean),
  ).size;

  const liveUsers = dashboard.recentUsers.length;
  const liveOrders = dashboard.recentOrders.length;
  const resolvedSearchParams = await searchParams;
  const initialSection =
    resolvedSearchParams?.section === "products" ||
    resolvedSearchParams?.section === "users" ||
    resolvedSearchParams?.section === "orders" ||
    resolvedSearchParams?.section === "settings"
      ? resolvedSearchParams.section
      : "overview";

  async function signOut() {
    "use server";

    const serverSupabase = await createClient();
    await serverSupabase.auth.signOut();
    redirect("/");
  }

  return (
    <AdminDashboardShell
      dashboard={dashboard}
      adminEmails={adminEmails}
      currentEmail={data.user.email ?? "admin"}
      totalProducts={totalProducts}
      newProducts={newProducts}
      catalogValue={catalogValue}
      categories={categories}
      liveUsers={liveUsers}
      liveOrders={liveOrders}
      initialSection={initialSection}
      signOutAction={signOut}
    />
  );
}
