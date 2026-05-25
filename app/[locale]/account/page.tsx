import { getTranslations } from "next-intl/server";
import { redirect as nextRedirect } from "next/navigation";
import Link from "next/link";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { Button } from "@/components/ui/button";
import { redirect } from "@/i18n/navigation";
import { getDestinationForEmail } from "@/lib/admin";
import { createClient } from "@/lib/supabase/server";
import { AccountProfileForm } from "@/components/account-profile-form";

type AccountPageProps = {
  params: Promise<{ locale: string }>;
};

export async function generateMetadata({ params }: AccountPageProps) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "metadata" });

  return {
    title: t("accountTitle"),
    description: t("accountDescription"),
  };
}

export default async function AccountPage({ params }: AccountPageProps) {
  const { locale } = await params;
  const t = await getTranslations("accountPage");
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();

  if (!data.user) {
    redirect({ href: "/login", locale });
  }

  const adminDestination = getDestinationForEmail(data.user.email);

  if (adminDestination === "/admin/dashboard") {
    nextRedirect(adminDestination);
  }

  async function signOut() {
    "use server";
    const serverSupabase = await createClient();
    await serverSupabase.auth.signOut();
    redirect({ href: "/", locale });
  }

  const metadata = data.user.user_metadata ?? {};

  return (
    <main className="min-h-screen bg-background text-foreground">
      <Header locale={locale} />
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-[0.85fr_1.15fr]">
          <div className="space-y-6">
            <p className="text-sm font-medium uppercase tracking-[0.3em] text-primary">
              {t("eyebrow")}
            </p>
            <h1 className="font-serif text-5xl font-light tracking-tight sm:text-6xl">
              {t("title")}
            </h1>
            <p className="max-w-2xl leading-7 text-muted-foreground">
              {t("signedInAs", { email: data.user.email ?? "" })}
            </p>

            <div className="flex flex-wrap gap-3">
              <Link
                href={`/${locale}/products`}
                className="inline-flex items-center justify-center border border-primary bg-primary px-5 py-3 text-sm font-medium uppercase tracking-wide text-primary-foreground transition-transform hover:-translate-y-0.5"
              >
                {t("shopProducts")}
              </Link>
              <form action={signOut}>
                <Button
                  type="submit"
                  variant="outline"
                  className="px-5 py-3 text-sm font-medium uppercase tracking-wide"
                >
                  {t("signOut")}
                </Button>
              </form>
            </div>
          </div>

          <div className="border border-border bg-card p-6 sm:p-8">
            <div className="mb-6 border-b border-border pb-4">
              <p className="text-sm font-medium uppercase tracking-[0.3em] text-primary">
                {t("profileTitle")}
              </p>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">
                {t("profileDescription")}
              </p>
            </div>

            <AccountProfileForm
              initialProfile={{
                email: data.user.email,
                first_name:
                  typeof metadata.first_name === "string"
                    ? metadata.first_name
                    : "",
                last_name:
                  typeof metadata.last_name === "string"
                    ? metadata.last_name
                    : "",
                phone: typeof metadata.phone === "string" ? metadata.phone : "",
                company:
                  typeof metadata.company === "string" ? metadata.company : "",
                address_line_1:
                  typeof metadata.address_line_1 === "string"
                    ? metadata.address_line_1
                    : "",
                address_line_2:
                  typeof metadata.address_line_2 === "string"
                    ? metadata.address_line_2
                    : "",
                city: typeof metadata.city === "string" ? metadata.city : "",
                region:
                  typeof metadata.region === "string" ? metadata.region : "",
                postal_code:
                  typeof metadata.postal_code === "string"
                    ? metadata.postal_code
                    : "",
                country:
                  typeof metadata.country === "string"
                    ? metadata.country
                    : "United States",
                delivery_note:
                  typeof metadata.delivery_note === "string"
                    ? metadata.delivery_note
                    : "",
              }}
            />
          </div>
        </div>
      </section>
      <Footer locale={locale} />
    </main>
  );
}
