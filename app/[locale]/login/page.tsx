import { getTranslations } from "next-intl/server";
import { redirect as nextRedirect } from "next/navigation";
import Link from "next/link";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { AuthForm } from "@/components/auth-form";
import { redirect } from "@/i18n/navigation";
import { getAdminEmails, getDestinationForEmail } from "@/lib/admin";
import { createClient } from "@/lib/supabase/server";
import { localizedPath } from "@/lib/locale-path";

type LoginPageProps = {
  params: Promise<{ locale: string }>;
};

export async function generateMetadata({ params }: LoginPageProps) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "metadata" });

  return {
    title: t("loginTitle"),
    description: t("loginDescription"),
  };
}

export default async function LoginPage({ params }: LoginPageProps) {
  const { locale } = await params;
  const t = await getTranslations("loginPage");
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();

  if (data.user) {
    const destination = getDestinationForEmail(data.user.email);
    if (destination.startsWith("/admin")) {
      nextRedirect(destination);
    } else {
      redirect({ href: "/account", locale });
    }
  }

  return (
    <main className="min-h-screen bg-background text-foreground">
      <Header locale={locale} />
      <section className="mx-auto flex min-h-[calc(100vh-4rem)] max-w-7xl items-center px-4 py-20 sm:px-6 lg:px-8">
        <div className="grid w-full gap-10 lg:grid-cols-[0.9fr_1.1fr]">
          <div className="space-y-6">
            <p className="text-sm font-medium uppercase tracking-[0.3em] text-primary">
              {t("eyebrow")}
            </p>
            <h1 className="font-serif text-5xl font-light tracking-tight sm:text-6xl">
              {t("title")}
            </h1>
            <p className="max-w-xl leading-7 text-muted-foreground">
              {t("description")}
            </p>
            <Link
              href={localizedPath("/register", locale)}
              className="inline-flex items-center justify-center border border-border bg-background px-5 py-3 text-sm font-medium uppercase tracking-wide text-foreground transition-colors hover:border-primary hover:text-primary"
            >
              {t("createAccount")}
            </Link>
          </div>

          <div className="border border-border bg-card p-6 sm:p-8">
            <AuthForm mode="login" adminEmails={getAdminEmails()} />
          </div>
        </div>
      </section>
      <Footer locale={locale} />
    </main>
  );
}
