import Link from "next/link";
import { ShoppingBag, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { MobileMenu } from "@/components/mobile-menu";
import { ProductSearch } from "@/components/product-search";
import { CartBadge } from "@/components/cart-badge";
import { ThemeToggle } from "@/components/theme-toggle";
import type { Product } from "@/lib/products";
import { localizedPath } from "@/lib/locale-path";

type HeaderProps = {
  showSearch?: boolean;
  searchProducts?: Product[];
  locale?: string;
};

export async function Header({
  showSearch = false,
  searchProducts = [],
  locale,
}: HeaderProps) {
  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-md border-b border-border">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">
          {/* Mobile menu button */}
          <MobileMenu locale={locale} />

          {/* Desktop navigation */}
          <nav className="hidden lg:flex lg:gap-x-8">
            <Link
              href={localizedPath("/", locale)}
              className="text-sm font-medium tracking-wide uppercase text-foreground hover:text-primary transition-colors"
            >
              Home
            </Link>
            <Link
              href={localizedPath("/products", locale)}
              className="text-sm font-medium tracking-wide uppercase text-foreground hover:text-primary transition-colors"
            >
              Shop
            </Link>
          </nav>

          {/* Logo */}
          <div className="flex items-center justify-center lg:absolute lg:left-1/2 lg:-translate-x-1/2">
            <Link
              href={localizedPath("/", locale)}
              className="text-2xl font-bold tracking-[0.3em] text-foreground"
            >
              NOIR
            </Link>
          </div>

          {/* Right side icons */}
          <div className="flex items-center gap-x-2">
            <ThemeToggle />
            {showSearch && <ProductSearch products={searchProducts} />}
            <Link
              href={localizedPath("/login", locale)}
              aria-label="Account"
              className="hidden sm:inline-flex h-10 w-10 items-center justify-center rounded-md transition-colors hover:bg-accent hover:text-accent-foreground"
            >
              <User className="h-5 w-5" />
            </Link>
            <Link
              href={localizedPath("/cart", locale)}
              aria-label="Cart"
              className="relative inline-flex h-10 w-10 items-center justify-center rounded-md transition-colors hover:bg-accent hover:text-accent-foreground"
            >
              <ShoppingBag className="h-5 w-5" />
              <CartBadge />
            </Link>
          </div>
        </div>
      </div>
    </header>
  );
}
