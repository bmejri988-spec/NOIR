import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { ProductCatalog } from "@/components/product-catalog";
import { getProducts } from "@/lib/products";

export const metadata = {
  title: "Shop All Products | NOIR",
  description:
    "Browse the full NOIR collection of elevated essentials, outerwear, and accessories.",
};

export default async function ProductsPage() {
  const products = await getProducts();
  return (
    <main className="min-h-screen bg-background text-foreground">
      <Header locale="en" />

      <section className="relative overflow-hidden pt-28 sm:pt-32 pb-12 sm:pb-16">
        <div className="absolute inset-0 -z-10">
          <div className="absolute left-[-10%] top-[-12%] h-72 w-72 rounded-full bg-primary/10 blur-3xl" />
          <div className="absolute inset-x-0 bottom-0 h-px bg-linear-to-r from-transparent via-border to-transparent" />
        </div>

        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl space-y-5">
            <p className="text-sm font-medium tracking-[0.3em] uppercase text-primary">
              Products
            </p>
            <h1 className="font-serif text-4xl font-light tracking-tight text-foreground sm:text-5xl lg:text-6xl">
              Every piece, styled like the start of a better wardrobe.
            </h1>
            <p className="max-w-2xl text-base leading-7 text-muted-foreground sm:text-lg">
              Explore the complete NOIR catalog. Clean silhouettes and
              restrained details, designed to layer cleanly and hold up every
              day.
            </p>
          </div>
        </div>
      </section>

      <section id="catalog" className="pb-24 sm:pb-32">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <ProductCatalog products={products} locale="en" />
        </div>
      </section>

      <Footer locale="en" />
    </main>
  );
}
