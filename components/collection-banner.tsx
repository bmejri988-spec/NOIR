import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import { getTranslations } from "next-intl/server";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { localizedPath } from "@/lib/locale-path";

type CollectionBannerProps = {
  locale?: string;
};

type Collection = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  image_url: string | null;
  cta_text: string | null;
};

export async function CollectionBanner({ locale }: CollectionBannerProps) {
  const t = await getTranslations("collectionBanner");
  const supabase = await createClient();

  const { data: collections } = await supabase
    .from("collections")
    .select("id, name, slug, description, image_url, cta_text")
    .order("created_at", { ascending: true })
    .limit(2);

  const featuredCollections = (collections as Collection[]) || [];

  return (
    <section className="bg-secondary/50 py-24 sm:py-32">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2 lg:gap-8">
          {featuredCollections.map((collection) => (
            <Link
              key={collection.id}
              href={localizedPath(`/collections/${collection.slug}`, locale)}
              className="group relative aspect-[16/10] overflow-hidden"
            >
              {collection.image_url ? (
                <Image
                  src={collection.image_url}
                  alt={collection.name}
                  fill
                  className="object-cover transition-transform duration-700 group-hover:scale-105"
                  sizes="(max-width: 1024px) 100vw, 50vw"
                />
              ) : null}
              <div className="absolute inset-0 bg-foreground/40 transition-colors duration-300 group-hover:bg-foreground/50" />
              <div className="absolute inset-0 flex flex-col justify-end p-8">
                <p className="mb-2 text-xs uppercase tracking-[0.3em] text-background/70">
                  {collection.description || collection.cta_text}
                </p>
                <div className="flex items-center justify-between">
                  <h3 className="font-serif text-3xl font-light text-background sm:text-4xl">
                    {collection.name}
                  </h3>
                  <div className="flex h-12 w-12 items-center justify-center rounded-full border border-background/30 transition-all duration-300 group-hover:border-primary group-hover:bg-primary">
                    <ArrowUpRight className="h-5 w-5 text-background" />
                  </div>
                </div>
              </div>
            </Link>
          ))}
        </div>

        {featuredCollections.length === 0 ? (
          <p className="py-12 text-center text-muted-foreground">
            {t("empty")}
          </p>
        ) : null}
      </div>
    </section>
  );
}
