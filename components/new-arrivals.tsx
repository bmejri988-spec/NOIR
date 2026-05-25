import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { getNewArrivals } from "@/lib/products";
import { localizedPath } from "@/lib/locale-path";

type NewArrivalsProps = {
  locale?: string;
};

export async function NewArrivals({ locale }: NewArrivalsProps) {
  const products = await getNewArrivals(6);

  if (products.length === 0) {
    return null;
  }

  return (
    <section className="bg-background py-24 sm:py-32">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-col gap-3 border-b border-border pb-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm font-medium uppercase tracking-[0.3em] text-primary">
              New Arrivals
            </p>
            <h2 className="mt-3 font-serif text-3xl font-light tracking-tight text-foreground sm:text-4xl">
              Latest additions from the NOIR lineup.
            </h2>
          </div>
          <Link
            href={localizedPath("/products?new=1", locale)}
            className="inline-flex items-center gap-2 text-sm font-medium uppercase tracking-[0.25em] text-foreground transition-colors hover:text-primary"
          >
            View all
            <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {products.map((product) => (
            <Link
              key={product.id}
              href={localizedPath(`/products/${product.slug}`, locale)}
              className="group block"
            >
              <article className="h-full overflow-hidden border border-border bg-card transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_18px_60px_rgba(0,0,0,0.08)]">
                <div className="relative aspect-4/5 overflow-hidden bg-secondary">
                  <Image
                    src={product.image_url || "/placeholder.jpg"}
                    alt={product.name}
                    fill
                    className="object-cover transition-transform duration-700 group-hover:scale-105"
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                  />
                </div>

                <div className="space-y-3 p-5">
                  <p className="text-xs uppercase tracking-[0.3em] text-muted-foreground">
                    {product.category?.name || "Collection"}
                  </p>
                  <h3 className="text-lg font-medium text-foreground transition-colors group-hover:text-primary">
                    {product.name}
                  </h3>
                  <div className="flex items-center gap-3">
                    <span className="text-base font-medium text-foreground">
                      ${product.price}
                    </span>
                    {product.original_price != null ? (
                      <span className="text-sm text-muted-foreground line-through">
                        ${product.original_price}
                      </span>
                    ) : null}
                  </div>
                </div>
              </article>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
