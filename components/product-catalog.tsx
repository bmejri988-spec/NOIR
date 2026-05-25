"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import { ArrowUpRight } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { Product } from "@/lib/products";
import { localizedPath } from "@/lib/locale-path";

type ProductCatalogProps = {
  products: Product[];
  locale?: string;
};

export function ProductCatalog({ products, locale }: ProductCatalogProps) {
  const [selectedCategory, setSelectedCategory] = useState("all");

  const categories = useMemo(() => {
    return Array.from(
      new Set(
        products.map((product) => product.category?.name).filter(Boolean),
      ),
    ).sort();
  }, [products]);

  const filteredProducts =
    selectedCategory === "all"
      ? products
      : products.filter(
          (product) => product.category?.name === selectedCategory,
        );

  return (
    <>
      <div className="mb-8 flex flex-col gap-3 border-b border-border pb-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-medium tracking-[0.3em] uppercase text-primary">
            Catalog
          </p>
          <h2 className="mt-3 font-serif text-3xl font-light tracking-tight text-foreground sm:text-4xl">
            Explore the current drop.
          </h2>
        </div>

        <div className="w-full sm:w-56">
          <Select value={selectedCategory} onValueChange={setSelectedCategory}>
            <SelectTrigger className="w-full">
              <SelectValue placeholder="All categories" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All categories</SelectItem>
              {categories.map((category) => (
                <SelectItem key={category} value={category}>
                  {category}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {filteredProducts.map((product) => (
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
                <div className="absolute inset-0 bg-foreground/0 transition-colors duration-300 group-hover:bg-foreground/10" />
                <div className="absolute left-4 top-4 flex gap-2">
                  {product.is_new && (
                    <span className="bg-primary px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.3em] text-primary-foreground">
                      New
                    </span>
                  )}
                  <span className="border border-background/30 bg-background/80 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.3em] text-foreground backdrop-blur">
                    {product.category?.name || "Core"}
                  </span>
                </div>
                <div className="absolute bottom-4 right-4 opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary text-primary-foreground">
                    <ArrowUpRight className="h-4 w-4" />
                  </div>
                </div>
              </div>

              <div className="space-y-4 p-5">
                <div className="space-y-2">
                  <p className="text-xs uppercase tracking-[0.3em] text-muted-foreground">
                    {product.category?.name || "Collection"}
                  </p>
                  <h3 className="text-lg font-medium text-foreground transition-colors group-hover:text-primary">
                    {product.name}
                  </h3>
                </div>

                <div className="flex items-center gap-3">
                  <span className="text-base font-medium text-foreground">
                    ${product.price}
                  </span>
                  {product.original_price && (
                    <span className="text-sm text-muted-foreground line-through">
                      ${product.original_price}
                    </span>
                  )}
                </div>
              </div>
            </article>
          </Link>
        ))}
      </div>
    </>
  );
}
