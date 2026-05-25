import { getTranslations } from "next-intl/server";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { CartView } from "@/components/cart-view";
import { redirect } from "@/i18n/navigation";
import { createClient } from "@/lib/supabase/server";

type CartPageProps = {
  params: Promise<{ locale: string }>;
};

export async function generateMetadata({ params }: CartPageProps) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "metadata" });

  return {
    title: t("cartTitle"),
    description: t("cartDescription"),
  };
}

export default async function CartPage({ params }: CartPageProps) {
  const { locale } = await params;
  const t = await getTranslations("cart");
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();

  if (!data.user) {
    redirect({ href: "/login", locale });
  }

  return (
    <main className="min-h-screen bg-background text-foreground">
      <Header locale={locale} />
      <section className="mx-auto max-w-7xl px-4 py-28 sm:px-6 lg:px-8">
        <div className="max-w-3xl space-y-4">
          <p className="text-sm font-medium uppercase tracking-[0.3em] text-primary">
            {t("title")}
          </p>
          <h1 className="font-serif text-5xl font-light tracking-tight sm:text-6xl">
            {t("subtitle")}
          </h1>
          <p className="leading-7 text-muted-foreground">{t("description")}</p>
        </div>

        <div className="mt-10">
          <CartView />
        </div>
      </section>
      <Footer locale={locale} />
    </main>
  );
}
