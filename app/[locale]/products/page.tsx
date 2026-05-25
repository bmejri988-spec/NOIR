import { getTranslations } from "next-intl/server";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { ProductCatalog } from "@/components/product-catalog";
import { getNewArrivals, getProducts } from "@/lib/products";

type ProductsPageProps = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ new?: string }>;
};

export async function generateMetadata({
  params,
  searchParams,
}: ProductsPageProps) {
  const { locale } = await params;
  const { new: newQuery } = await searchParams;
  const newArrivalsOnly = newQuery === "1" || newQuery === "true";
  const t = await getTranslations({ locale, namespace: "metadata" });

  if (newArrivalsOnly) {
    return {
      title: t("newArrivalsTitle"),
      description: t("newArrivalsDescription"),
    };
  }

  return {
    title: t("productsTitle"),
    description: t("productsDescription"),
  };
}

export default async function ProductsPage({
  params,
  searchParams,
}: ProductsPageProps) {
  const { locale } = await params;
  const { new: newQuery } = await searchParams;
  const newArrivalsOnly = newQuery === "1" || newQuery === "true";
  const t = await getTranslations("productsPage");
  const products = newArrivalsOnly
    ? await getNewArrivals(48)
    : await getProducts();

  return (
    <main className="min-h-screen bg-background text-foreground">
      <Header showSearch searchProducts={await getProducts()} locale={locale} />

      <section className="relative overflow-hidden pt-28 pb-12 sm:pt-32 sm:pb-16">
        <div className="absolute inset-0 -z-10">
          <div className="absolute top-[-12%] left-[-10%] h-72 w-72 rounded-full bg-primary/10 blur-3xl" />
          <div className="absolute inset-x-0 bottom-0 h-px bg-linear-to-r from-transparent via-border to-transparent" />
        </div>

        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl space-y-5">
            <p className="text-sm font-medium uppercase tracking-[0.3em] text-primary">
              {newArrivalsOnly ? t("eyebrowNew") : t("eyebrowAll")}
            </p>
            <h1 className="font-serif text-4xl font-light tracking-tight text-foreground sm:text-5xl lg:text-6xl">
              {newArrivalsOnly ? t("titleNew") : t("titleAll")}
            </h1>
            <p className="max-w-2xl text-base leading-7 text-muted-foreground sm:text-lg">
              {newArrivalsOnly ? t("descriptionNew") : t("descriptionAll")}
            </p>
          </div>
        </div>
      </section>

      <section id="catalog" className="pb-24 sm:pb-32">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <ProductCatalog
            products={products}
            newArrivalsOnly={newArrivalsOnly}
            locale={locale}
          />
        </div>
      </section>

      <Footer locale={locale} />
    </main>
  );
}
