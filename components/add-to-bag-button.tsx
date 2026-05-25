"use client";

import { useEffect, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { ArrowUpRight, Check } from "lucide-react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { createClient } from "@/lib/supabase/client";
import { addItemToCart, getCartItems } from "@/lib/cart";
import type { Product } from "@/lib/products";
import { localizedPath } from "@/lib/locale-path";

type AddToBagButtonProps = {
  product: Product;
};

export function AddToBagButton({ product }: AddToBagButtonProps) {
  const t = useTranslations("addToBag");
  const locale = useLocale();
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [userId, setUserId] = useState<string | null>(null);
  const [inCart, setInCart] = useState(false);

  useEffect(() => {
    const supabase = createClient();
    let isMounted = true;

    async function loadCartState() {
      const { data } = await supabase.auth.getUser();

      if (!isMounted) {
        return;
      }

      if (!data.user) {
        setUserId(null);
        setInCart(false);
        return;
      }

      setUserId(data.user.id);
      setInCart(
        getCartItems(data.user.id).some((item) => item.id === product.id),
      );
    }

    loadCartState();

    const handleCartUpdate = () => {
      if (!userId) {
        return;
      }

      setInCart(getCartItems(userId).some((item) => item.id === product.id));
    };

    window.addEventListener("noir-cart-updated", handleCartUpdate);
    window.addEventListener("storage", handleCartUpdate);

    return () => {
      isMounted = false;
      window.removeEventListener("noir-cart-updated", handleCartUpdate);
      window.removeEventListener("storage", handleCartUpdate);
    };
  }, [product.id, userId]);

  async function handleAddToBag() {
    if (inCart) {
      return;
    }

    setLoading(true);
    const supabase = createClient();

    const { data } = await supabase.auth.getUser();

    if (!data.user) {
      router.push(localizedPath("/login", locale));
      return;
    }

    addItemToCart(data.user.id, product);
    window.dispatchEvent(new Event("noir-cart-updated"));
    setUserId(data.user.id);
    setInCart(true);
    setLoading(false);
  }

  return (
    <Button
      type="button"
      onClick={handleAddToBag}
      disabled={loading || inCart}
      className="inline-flex items-center justify-center gap-2 border border-primary bg-primary px-6 py-3 text-sm font-medium uppercase tracking-wide text-primary-foreground transition-transform hover:-translate-y-0.5"
    >
      {inCart ? (
        <>
          {t("added")}
          <Check className="h-4 w-4" />
        </>
      ) : (
        <>
          {t("add")}
          <ArrowUpRight className="h-4 w-4" />
        </>
      )}
    </Button>
  );
}
