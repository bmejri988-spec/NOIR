import { Header } from "@/components/header";
import { HeroSection } from "@/components/hero-section";
import { NewArrivals } from "@/components/new-arrivals";
import { CollectionBanner } from "@/components/collection-banner";
import { Footer } from "@/components/footer";

type HomeProps = {
  params: Promise<{ locale: string }>;
};

export default async function Home({ params }: HomeProps) {
  const { locale } = await params;
  return (
    <main className="min-h-screen">
      <Header locale={locale} />
      <HeroSection />
      <NewArrivals locale={locale} />
      <CollectionBanner locale={locale} />
      <Footer locale={locale} />
    </main>
  );
}
