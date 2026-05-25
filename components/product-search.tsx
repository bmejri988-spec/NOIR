"use client";

import { useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Search } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import type { Product } from "@/lib/products";
import { localizedPath } from "@/lib/locale-path";

type ProductSearchProps = {
  products: Product[];
};

export function ProductSearch({ products }: ProductSearchProps) {
  const t = useTranslations("search");
  const locale = useLocale();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");

  const moneyFormatter = new Intl.NumberFormat(
    locale === "fr" ? "fr-FR" : "en-US",
    {
      style: "currency",
      currency: "USD",
      maximumFractionDigits: 0,
    },
  );

  const filteredProducts = products.filter((product) => {
    const searchableText =
      `${product.name} ${product.category?.name || ""}`.toLowerCase();
    return searchableText.includes(query.toLowerCase());
  });

  return (
    <>
      <Button
        variant="ghost"
        size="icon"
        className="hidden sm:flex"
        aria-label={t("aria")}
        onClick={() => setOpen(true)}
      >
        <Search className="h-5 w-5" />
      </Button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-2xl p-0">
          <DialogHeader className="border-b border-border px-6 py-5 text-left">
            <DialogTitle className="font-serif text-3xl font-light">
              {t("title")}
            </DialogTitle>
            <DialogDescription>{t("description")}</DialogDescription>
          </DialogHeader>

          <div className="space-y-5 px-6 py-6">
            <Input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder={t("placeholder")}
              autoFocus
            />

            <div className="max-h-90 space-y-2 overflow-y-auto pr-1">
              {filteredProducts.length > 0 ? (
                filteredProducts.map((product) => (
                  <Link
                    key={product.id}
                    href={localizedPath(`/products/${product.slug}`, locale)}
                    onClick={() => {
                      setOpen(false);
                      setQuery("");
                    }}
                    className="flex w-full items-center justify-between gap-4 border border-border bg-background px-4 py-3 text-left transition-colors hover:border-primary hover:bg-secondary/60"
                  >
                    <div className="min-w-0">
                      <div className="truncate font-medium text-foreground">
                        {product.name}
                      </div>
                      <div className="truncate text-xs uppercase tracking-[0.25em] text-muted-foreground">
                        {product.category?.name || t("collectionFallback")}
                      </div>
                    </div>
                    <div className="shrink-0 text-sm text-muted-foreground">
                      {moneyFormatter.format(product.price)}
                    </div>
                  </Link>
                ))
              ) : (
                <div className="border border-dashed border-border px-4 py-8 text-center text-sm text-muted-foreground">
                  {t("empty")}
                </div>
              )}
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
