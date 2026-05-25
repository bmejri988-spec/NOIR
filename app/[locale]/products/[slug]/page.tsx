import Image from "next/image";
import { notFound } from "next/navigation";
import {
  ArrowUpRight,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Truck,
} from "lucide-react";
import { getLocale, getTranslations } from "next-intl/server";
import Link from "next/link";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { AddToBagButton } from "@/components/add-to-bag-button";
import { getProductBySlug, getProducts } from "@/lib/products";

type ProductPageProps = {
  params: Promise<{
    locale: string;
    slug: string;
  }>;
};

export async function generateMetadata({ params }: ProductPageProps) {
  const { slug, locale } = await params;
  const product = await getProductBySlug(slug);
  const t = await getTranslations({ locale, namespace: "metadata" });

  if (!product) {
    return {
      title: t("productFallbackTitle"),
    };
  }

  return {
    title: `${product.name} | NOIR`,
    description: t("productDescription", { name: product.name }),
  };
}

export default async function ProductPage({ params }: ProductPageProps) {
  const { slug } = await params;
  const t = await getTranslations("productPage");
  const locale = await getLocale();
  const [product, products] = await Promise.all([
    getProductBySlug(slug),
    getProducts(),
  ]);

  if (!product) {
    notFound();
  }

  const moneyFormatter = new Intl.NumberFormat(
    locale === "fr" ? "fr-FR" : "en-US",
    {
      style: "currency",
      currency: "USD",
      maximumFractionDigits: 0,
    },
  );

  const relatedProducts = products
    .filter((item) => item.slug !== product.slug)
    .slice(0, 4);

  const productNotes = [t("note1"), t("note2"), t("note3")];

  const productDetails = [
    {
      icon: Truck,
      title: t("detailDispatchTitle"),
      text: t("detailDispatchBody"),
    },
    {
      icon: ShieldCheck,
      title: t("detailWearTitle"),
      text: t("detailWearBody"),
    },
    {
      icon: Sparkles,
      title: t("detailStyleTitle"),
      text: t("detailStyleBody"),
    },
  ];

  return (
    <main className="min-h-screen bg-background text-foreground">
      <Header showSearch searchProducts={products} locale={locale} />

      <section className="pt-28 pb-20 sm:pt-32 sm:pb-28">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mt-8 grid gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:items-start">
            <div className="relative overflow-hidden border border-border bg-secondary/40">
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(0,0,0,0.08),transparent_45%)]" />
              <div className="relative aspect-4/5 sm:aspect-5/6">
                <Image
                  src={product.image_url || "/placeholder.svg"}
                  alt={product.name}
                  fill
                  className="object-cover"
                  sizes="(max-width: 1024px) 100vw, 55vw"
                />
                {product.is_new ? (
                  <div className="absolute top-5 left-5 bg-primary px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.3em] text-primary-foreground">
                    {t("newArrival")}
                  </div>
                ) : null}
              </div>
            </div>

            <div className="space-y-8">
              <div className="space-y-5 border-b border-border pb-8">
                <p className="text-sm font-medium uppercase tracking-[0.3em] text-primary">
                  {product.category?.name || t("categoryFallback")}
                </p>
                <h1 className="font-serif text-5xl font-light tracking-tight text-foreground sm:text-6xl">
                  {product.name}
                </h1>
                <div className="flex flex-wrap items-center gap-4">
                  <span className="text-3xl font-medium text-foreground">
                    {moneyFormatter.format(product.price)}
                  </span>
                  {product.original_price != null ? (
                    <span className="text-lg text-muted-foreground line-through">
                      {moneyFormatter.format(product.original_price)}
                    </span>
                  ) : null}
                </div>

                <p className="max-w-2xl text-base leading-7 text-muted-foreground">
                  {t("productBlurb", { name: product.name })}
                </p>
              </div>

              <div className="grid gap-3 sm:grid-cols-3">
                {productDetails.map((detail) => {
                  const Icon = detail.icon;

                  return (
                    <div
                      key={detail.title}
                      className="border border-border bg-card p-4"
                    >
                      <Icon className="h-5 w-5 text-primary" />
                      <h2 className="mt-4 text-sm font-semibold uppercase tracking-[0.25em] text-foreground">
                        {detail.title}
                      </h2>
                      <p className="mt-2 text-sm leading-6 text-muted-foreground">
                        {detail.text}
                      </p>
                    </div>
                  );
                })}
              </div>

              <div className="space-y-4 border border-border bg-secondary/30 p-6">
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.3em] text-muted-foreground">
                  <ShoppingBag className="h-4 w-4 text-primary" />
                  {t("stylingNotes")}
                </div>
                <ul className="space-y-3">
                  {productNotes.map((note) => (
                    <li
                      key={note}
                      className="flex gap-3 text-sm leading-6 text-foreground"
                    >
                      <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
                      <span>{note}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="flex flex-wrap gap-3">
                <AddToBagButton product={product} />
              </div>
            </div>
          </div>
        </div>
      </section>

      {relatedProducts.length > 0 ? (
        <section className="pb-24 sm:pb-32">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mb-8 flex flex-col gap-3 border-b border-border pb-5 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="text-sm font-medium uppercase tracking-[0.3em] text-primary">
                  {t("relatedTitle")}
                </p>
                <h2 className="mt-3 font-serif text-3xl font-light tracking-tight text-foreground sm:text-4xl">
                  {t("relatedSubtitle")}
                </h2>
              </div>
              <p className="max-w-xl text-sm leading-6 text-muted-foreground">
                {t("relatedDescription")}
              </p>
            </div>

            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {relatedProducts.map((relatedProduct) => (
                <Link
                  key={relatedProduct.id}
                  href={`/${locale}/products/${relatedProduct.slug}`}
                  className="group block"
                >
                  <article className="overflow-hidden border border-border bg-card transition-all duration-300 hover:-translate-y-1">
                    <div className="relative aspect-4/5 overflow-hidden bg-secondary">
                      <Image
                        src={relatedProduct.image_url || "/placeholder.svg"}
                        alt={relatedProduct.name}
                        fill
                        className="object-cover transition-transform duration-700 group-hover:scale-105"
                        sizes="(max-width: 1024px) 100vw, (max-width: 1024px) 50vw, 25vw"
                      />
                    </div>

                    <div className="space-y-3 p-4">
                      <p className="text-xs uppercase tracking-[0.3em] text-muted-foreground">
                        {relatedProduct.category?.name || t("relatedCore")}
                      </p>
                      <h3 className="text-sm font-medium text-foreground transition-colors group-hover:text-primary">
                        {relatedProduct.name}
                      </h3>
                      <div className="flex items-center gap-2">
                        <span className="text-sm text-foreground">
                          {moneyFormatter.format(relatedProduct.price)}
                        </span>
                        <ArrowUpRight className="h-4 w-4 text-muted-foreground transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                      </div>
                    </div>
                  </article>
                </Link>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      <Footer locale={locale} />
    </main>
  );
}
