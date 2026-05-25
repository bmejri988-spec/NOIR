"use client";

import Link from "next/link";
import { useState } from "react";
import { Menu, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { localizedPath } from "@/lib/locale-path";

type MobileMenuProps = {
  locale?: string;
};

export function MobileMenu({ locale }: MobileMenuProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <>
      <div className="flex lg:hidden">
        <Button
          variant="ghost"
          size="icon"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          aria-label="Toggle menu"
        >
          {mobileMenuOpen ? (
            <X className="h-5 w-5" />
          ) : (
            <Menu className="h-5 w-5" />
          )}
        </Button>
      </div>

      {/* Mobile menu */}
      {mobileMenuOpen && (
        <div className="lg:hidden fixed top-16 left-0 right-0 bg-background/95 backdrop-blur-md border-b border-border">
          <div className="space-y-1 py-4 px-4">
            <Link
              href={localizedPath("/", locale)}
              className="block px-3 py-2 text-sm font-medium tracking-wide uppercase text-foreground hover:text-primary transition-colors"
              onClick={() => setMobileMenuOpen(false)}
            >
              Home
            </Link>
            <Link
              href={localizedPath("/products", locale)}
              className="block px-3 py-2 text-sm font-medium tracking-wide uppercase text-foreground hover:text-primary transition-colors"
              onClick={() => setMobileMenuOpen(false)}
            >
              Shop
            </Link>
          </div>
        </div>
      )}
    </>
  );
}
