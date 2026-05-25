"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  ArrowUpRight,
  LayoutDashboard,
  Package2,
  RefreshCw,
  Settings2,
  ShoppingBag,
  Sparkles,
  Tag,
  Users,
} from "lucide-react";

import { AdminOrdersManager } from "@/components/admin-orders-manager";
import { AdminProductsManager } from "@/components/admin-products-manager";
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
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { localizedPath } from "@/lib/locale-path";
import { cn } from "@/lib/utils";

const panelClass =
  "overflow-hidden rounded-2xl border border-border bg-card shadow-xl shadow-foreground/10 backdrop-blur-md";
const miniStatClass =
  "rounded-xl border border-border bg-gradient-to-br from-background/40 to-transparent";
const navLinkClass =
  "flex items-center justify-between rounded-lg px-3.5 py-2.5 text-sm font-medium transition-colors";
const tableHeadClass =
  "h-11 text-xs font-medium uppercase tracking-wider text-muted-foreground";

const sections = [
  { value: "overview", label: "Overview", icon: LayoutDashboard },
  { value: "products", label: "Products", icon: Package2 },
  { value: "users", label: "Users", icon: Users },
  { value: "orders", label: "Orders", icon: ShoppingBag },
  { value: "settings", label: "Settings", icon: Settings2 },
] as const;

type DashboardData = {
  hasServiceRole: boolean;
  products: Array<{
    id: string;
    name: string;
    slug: string;
    image_url: string | null;
    price: number;
    is_new: boolean;
    category: { name: string | null } | null;
  }>;
  recentUsers: Array<{
    id: string;
    email: string;
    createdAt: string | null;
    lastSignInAt: string | null;
  }>;
  recentOrders: Array<{
    id: string;
    customer: string;
    status: string;
    total: number | null;
    createdAt: string | null;
  }>;
};

type AdminDashboardShellProps = {
  dashboard: DashboardData;
  adminEmails: string[];
  currentEmail: string;
  initialSection?: (typeof sections)[number]["value"];
  totalProducts: number;
  newProducts: number;
  catalogValue: number;
  categories: number;
  liveUsers: number;
  liveOrders: number;
  signOutAction: () => Promise<void>;
};

export function AdminDashboardShell({
  dashboard,
  adminEmails,
  currentEmail,
  initialSection = "overview",
  totalProducts,
  newProducts,
  catalogValue,
  categories,
  liveUsers,
  liveOrders,
  signOutAction,
}: AdminDashboardShellProps) {
  const [activeSection, setActiveSection] =
    useState<(typeof sections)[number]["value"]>(initialSection);

  const moneyFormatter = useMemo(
    () =>
      new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: "USD",
        maximumFractionDigits: 0,
      }),
    [],
  );

  function formatDate(value: string | null) {
    if (!value) {
      return "Not available";
    }

    const parsed = new Date(value);
    return Number.isNaN(parsed.getTime())
      ? "Not available"
      : new Intl.DateTimeFormat("en-US", {
          dateStyle: "medium",
          timeStyle: "short",
        }).format(parsed);
  }

  function formatStatus(value: string) {
    return value
      .split(/[\s_-]+/)
      .filter(Boolean)
      .map((segment) => segment.charAt(0).toUpperCase() + segment.slice(1))
      .join(" ");
  }

  const overviewCard = (
    <div className={cn(panelClass, "p-6 sm:p-8")}>
      <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
        <div className="max-w-xl space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <Badge className="gap-1 bg-primary/90 text-primary-foreground">
              <span className="h-1.5 w-1.5 rounded-full bg-primary-foreground" />
              Live
            </Badge>
            <Badge
              variant="outline"
              className="border-border font-normal text-muted-foreground"
            >
              {dashboard.hasServiceRole
                ? "Service role connected"
                : "Limited data mode"}
            </Badge>
          </div>
          <h2 className="font-serif text-3xl font-light tracking-tight text-foreground sm:text-4xl">
            Storefront operations
          </h2>
          <p className="text-sm leading-relaxed text-muted-foreground">
            Monitor catalog performance, customer access, and orders from a
            single control panel.
          </p>
          <div className="flex flex-wrap gap-2 pt-1">
            <Button asChild size="sm">
              <Link href={localizedPath("/products")}>Review catalog</Link>
            </Button>
            <Button
              asChild
              size="sm"
              variant="outline"
              className="border-border bg-transparent text-foreground hover:bg-accent"
            >
              <Link href={localizedPath("/account")}>Open account</Link>
            </Button>
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:min-w-95">
          {[
            { label: "Products", value: totalProducts, icon: Package2 },
            { label: "New items", value: newProducts, icon: Sparkles },
            { label: "Categories", value: categories, icon: Tag },
            {
              label: "Revenue",
              value: moneyFormatter.format(catalogValue),
              icon: ArrowUpRight,
              small: true,
            },
          ].map((item) => (
            <div key={item.label} className={cn(miniStatClass, "p-4")}>
              <div className="flex items-center justify-between gap-3">
                <p className="text-xs text-muted-foreground">{item.label}</p>
                <item.icon className="h-4 w-4 text-primary/80" />
              </div>
              <p
                className={cn(
                  "mt-1.5 font-semibold text-foreground",
                  item.small ? "text-sm" : "text-2xl tabular-nums",
                )}
              >
                {item.value}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  const usersCard = (
    <Card id="users" className={panelClass}>
      <CardHeader className="border-b border-border px-6 py-5">
        <CardTitle className="flex items-center gap-2 text-base font-medium text-foreground">
          <Users className="h-4 w-4 text-primary" />
          User access
        </CardTitle>
        <CardDescription>
          Live auth users when the Supabase service role key is set.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6 p-6">
        <div className="grid gap-3 sm:grid-cols-3">
          {[
            {
              label: "Loaded users",
              value: dashboard.hasServiceRole ? liveUsers : "—",
            },
            { label: "Admin emails", value: adminEmails.length },
            {
              label: "Mode",
              value: dashboard.hasServiceRole
                ? "Full access"
                : "Limited access",
              small: true,
            },
          ].map((item) => (
            <div key={item.label} className={cn(miniStatClass, "p-4")}>
              <p className="text-xs text-muted-foreground">{item.label}</p>
              <p
                className={cn(
                  "mt-1.5 font-semibold text-foreground",
                  item.small ? "text-sm" : "text-2xl tabular-nums",
                )}
              >
                {item.value}
              </p>
            </div>
          ))}
        </div>

        {dashboard.recentUsers.length > 0 ? (
          <div className="overflow-x-auto rounded-xl border border-border">
            <Table>
              <TableHeader>
                <TableRow className="border-border hover:bg-transparent">
                  <TableHead className={cn(tableHeadClass, "pl-6")}>
                    User
                  </TableHead>
                  <TableHead className={tableHeadClass}>Created</TableHead>
                  <TableHead className={cn(tableHeadClass, "pr-6")}>
                    Last sign in
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {dashboard.recentUsers.map((user) => (
                  <TableRow
                    key={user.id}
                    className="border-border hover:bg-card"
                  >
                    <TableCell className="pl-6">
                      <div className="flex flex-col gap-0.5">
                        <span className="font-medium text-foreground">
                          {user.email}
                        </span>
                        <span className="text-xs text-muted-foreground">
                          {user.email === currentEmail ? "You" : "Customer"}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      {formatDate(user.createdAt)}
                    </TableCell>
                    <TableCell className="pr-6 text-sm text-muted-foreground">
                      {formatDate(user.lastSignInAt)}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        ) : (
          <div className="rounded-xl border border-dashed border-border bg-secondary/40 px-6 py-10 text-center">
            <Users className="mx-auto h-8 w-8 text-muted-foreground/50" />
            <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
              Connect{" "}
              <span className="font-medium text-foreground">
                SUPABASE_SERVICE_ROLE_KEY
              </span>{" "}
              to load live auth users.
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );

  const ordersCard = <AdminOrdersManager />;

  const settingsCard = (
    <Card id="settings" className={panelClass}>
      <CardHeader className="border-b border-border px-6 py-5">
        <CardTitle className="flex items-center gap-2 text-base font-medium text-foreground">
          <Settings2 className="h-4 w-4 text-primary" />
          Settings
        </CardTitle>
        <CardDescription>
          Admin access rules and storefront shortcuts.
        </CardDescription>
      </CardHeader>
      <CardContent className="grid gap-6 p-6 lg:grid-cols-2">
        <div className="space-y-4">
          <div className={cn(miniStatClass, "p-5")}>
            <p className="text-sm font-medium text-foreground">Access rules</p>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
              Admin access is controlled manually through the{" "}
              <span className="font-medium text-foreground">ADMIN_EMAILS</span>{" "}
              environment variable.
            </p>
          </div>
          <div className={cn(miniStatClass, "p-5")}>
            <p className="text-sm font-medium text-foreground">Quick actions</p>
            <div className="mt-4 flex flex-wrap gap-2">
              <Button asChild size="sm">
                <Link href={localizedPath("/products")}>Manage catalog</Link>
              </Button>
              <Button
                asChild
                size="sm"
                variant="outline"
                className="border-border bg-transparent text-foreground hover:bg-accent"
              >
                <Link href={localizedPath("/")}>Open storefront</Link>
              </Button>
              <Button
                asChild
                size="sm"
                variant="outline"
                className="border-border bg-transparent text-foreground hover:bg-accent"
              >
                <Link href={localizedPath("/account")}>
                  View customer account
                </Link>
              </Button>
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <div className={cn(miniStatClass, "p-5")}>
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-foreground">Sync status</p>
              <Badge
                variant="outline"
                className="border-emerald-500/30 bg-emerald-500/10 font-normal text-emerald-400"
              >
                Stable
              </Badge>
            </div>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
              Product data is pulled from Supabase. Orders can be updated here
              without creating new orders.
            </p>
          </div>
          <div className={cn(miniStatClass, "p-5")}>
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-foreground">Maintenance</p>
              <RefreshCw className="h-4 w-4 text-primary" />
            </div>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
              Keep this dashboard lean. Add more tables only when there is real
              data to support them.
            </p>
            <Button
              asChild
              size="sm"
              variant="outline"
              className="mt-4 w-full border-border bg-transparent text-foreground hover:bg-accent"
            >
              <Link href={localizedPath("/login")}>Switch account</Link>
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );

  return (
    <main className="min-h-screen bg-background text-foreground">
      <div className="mx-auto flex min-h-screen max-w-7xl gap-6 px-4 py-8 sm:px-6 lg:px-8">
        <aside className="sticky top-6 hidden h-[calc(100vh-3rem)] w-70 shrink-0 rounded-3xl border border-border bg-card p-6 shadow-xl shadow-foreground/10 backdrop-blur-md lg:block">
          <div className="space-y-4">
            <div className="inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-xs font-medium uppercase tracking-[0.3em] text-primary">
              <ShoppingBag className="h-3.5 w-3.5" />
              Admin access
            </div>
            <div className="space-y-2">
              <h1 className="font-serif text-4xl font-light tracking-tight text-balance">
                Store controls.
              </h1>
              <p className="text-sm leading-6 text-muted-foreground">
                Products, users, and orders in one place.
              </p>
            </div>
          </div>

          <nav className="mt-8 space-y-2">
            {sections.map((section) => {
              const active = activeSection === section.value;
              const Icon = section.icon;

              return (
                <button
                  key={section.value}
                  type="button"
                  onClick={() => setActiveSection(section.value)}
                  className={cn(
                    navLinkClass,
                    active
                      ? "border border-primary/40 bg-primary/10 text-primary"
                      : "border border-border bg-background/30 text-foreground hover:bg-accent",
                    "w-full",
                  )}
                >
                  <span>{section.label}</span>
                  <Icon className="h-4 w-4" />
                </button>
              );
            })}
          </nav>

          <div className="mt-8 space-y-3">
            <Button asChild className="w-full">
              <Link href={localizedPath("/")}>Open storefront</Link>
            </Button>
            <form action={signOutAction}>
              <Button
                type="submit"
                variant="outline"
                className="w-full border-border bg-transparent text-foreground hover:bg-accent"
              >
                Sign out
              </Button>
            </form>
          </div>
        </aside>

        <section className="flex-1 space-y-6">
          {activeSection === "overview" && overviewCard}
          {activeSection === "products" && <AdminProductsManager />}
          {activeSection === "users" && usersCard}
          {activeSection === "orders" && ordersCard}
          {activeSection === "settings" && settingsCard}
        </section>
      </div>
    </main>
  );
}
