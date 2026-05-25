import { AdminProductsManager } from "@/components/admin-products-manager";

export const metadata = {
  title: "Product Management | NOIR",
  description: "Create, edit, and delete products from your catalog.",
};

export default function ProductsPage() {
  return <AdminProductsManager />;
}
