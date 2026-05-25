import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { ProductCatalog } from "@/components/product-catalog";
import {
  getCollectionBySlug,
  getProductsForCollection,
} from "@/lib/collections";
import { getProducts } from "@/lib/products";

type CollectionPageProps = {
  params: Promise<{ locale: string; slug: string }>;
};

export async function generateMetadata({ params }: CollectionPageProps) {
  const { locale, slug } = await params;
  const collection = await getCollectionBySlug(slug);
  const t = await getTranslations({ locale, namespace: "metadata" });

  if (!collection) {
    return { title: t("collectionTitle") };
  }

  return {
    title: `${collection.name} | NOIR`,
    description: t("collectionDescription", { name: collection.name }),
  };
}

export default async function CollectionPage({ params }: CollectionPageProps) {
  const { locale, slug } = await params;
  const t = await getTranslations("collectionPage");
  const collection = await getCollectionBySlug(slug);

  if (!collection) {
    notFound();
  }

  const [products, searchProducts] = await Promise.all([
    getProductsForCollection(slug),
    getProducts(),
  ]);

  const newArrivalsOnly = slug === "new-arrivals";

  return (
    <main className="min-h-screen bg-background text-foreground">
      <Header showSearch searchProducts={searchProducts} locale={locale} />

      <section className="relative overflow-hidden pt-28 pb-12 sm:pt-32 sm:pb-16">
        <div className="absolute inset-0 -z-10">
          <div className="absolute top-[-12%] left-[-10%] h-72 w-72 rounded-full bg-primary/10 blur-3xl" />
          <div className="absolute inset-x-0 bottom-0 h-px bg-linear-to-r from-transparent via-border to-transparent" />
        </div>

        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl space-y-5">
            <p className="text-sm font-medium uppercase tracking-[0.3em] text-primary">
              {t("eyebrow")}
            </p>
            <h1 className="font-serif text-4xl font-light tracking-tight text-foreground sm:text-5xl lg:text-6xl">
              {collection.name}
            </h1>
            {collection.description ? (
              <p className="max-w-2xl text-base leading-7 text-muted-foreground sm:text-lg">
                {collection.description}
              </p>
            ) : null}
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
