"use client";

import { useEffect, useMemo, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Minus, Plus, Trash2 } from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { createClient } from "@/lib/supabase/client";
import {
  clearCart,
  getCartItems,
  removeCartItem,
  updateCartItemQuantity,
  type CartItem,
} from "@/lib/cart";
import {
  buildCustomerName,
  getMissingCheckoutFields,
  type CheckoutProfile,
} from "@/lib/orders";
import { localizedPath } from "@/lib/locale-path";

type CheckoutResponse = {
  order?: {
    id?: string;
  };
  total?: number;
  error?: string;
  missingFields?: string[];
};

export function CartView() {
  const t = useTranslations("cart");
  const locale = useLocale();
  const [userId, setUserId] = useState<string | null>(null);
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [profile, setProfile] = useState<CheckoutProfile>({});
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [checkoutError, setCheckoutError] = useState<string | null>(null);
  const [placedOrderId, setPlacedOrderId] = useState<string | null>(null);

  const moneyFormatter = new Intl.NumberFormat(
    locale === "fr" ? "fr-FR" : "en-US",
    {
      style: "currency",
      currency: "USD",
      maximumFractionDigits: 0,
    },
  );

  useEffect(() => {
    const supabase = createClient();
    let isMounted = true;

    async function loadUser() {
      const { data } = await supabase.auth.getUser();

      if (!isMounted) {
        return;
      }

      if (!data.user) {
        setUserId(null);
        setCartItems([]);
        return;
      }

      setUserId(data.user.id);
      setProfile({
        email: data.user.email,
        first_name: data.user.user_metadata?.first_name,
        last_name: data.user.user_metadata?.last_name,
        phone: data.user.user_metadata?.phone,
        address_line_1: data.user.user_metadata?.address_line_1,
        city: data.user.user_metadata?.city,
        postal_code: data.user.user_metadata?.postal_code,
        country: data.user.user_metadata?.country,
      });
    }

    loadUser();

    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    if (!userId) {
      return;
    }

    const refreshCart = () => {
      setCartItems(getCartItems(userId));
    };

    refreshCart();

    const handleCartUpdate = () => refreshCart();
    window.addEventListener("noir-cart-updated", handleCartUpdate);
    window.addEventListener("storage", handleCartUpdate);

    return () => {
      window.removeEventListener("noir-cart-updated", handleCartUpdate);
      window.removeEventListener("storage", handleCartUpdate);
    };
  }, [userId]);

  const subtotal = useMemo(
    () => cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0),
    [cartItems],
  );

  const missingFields = useMemo(
    () => getMissingCheckoutFields(profile),
    [profile],
  );

  const customerName = useMemo(
    () => buildCustomerName(profile, profile.email ?? "Customer"),
    [profile],
  );

  async function handleConfirmOrder() {
    if (cartItems.length === 0 || isSubmitting) {
      return;
    }

    setCheckoutError(null);
    setIsSubmitting(true);

    try {
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ items: cartItems }),
      });

      const result = (await response.json()) as CheckoutResponse;

      if (!response.ok) {
        setCheckoutError(result.error || t("checkoutError"));
        return;
      }

      if (userId) {
        clearCart(userId);
      }

      setPlacedOrderId(result.order?.id ?? null);
      setCartItems([]);
      setCheckoutOpen(false);
    } catch {
      setCheckoutError(t("checkoutError"));
    } finally {
      setIsSubmitting(false);
    }
  }

  if (placedOrderId) {
    return (
      <div className="border border-border bg-card p-8 text-center sm:p-10">
        <h2 className="font-serif text-3xl font-light">{t("orderPlaced")}</h2>
        <p className="mt-3 text-sm leading-7 text-muted-foreground">
          {t("orderPlacedDescription", { orderId: placedOrderId })}
        </p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <Link
            href={localizedPath("/account", locale)}
            className="inline-flex items-center justify-center border border-primary bg-primary px-5 py-3 text-sm font-medium uppercase tracking-wide text-primary-foreground"
          >
            {t("viewProfile")}
          </Link>
          <Link
            href={localizedPath("/products", locale)}
            className="inline-flex items-center justify-center border border-border px-5 py-3 text-sm font-medium uppercase tracking-wide text-foreground"
          >
            {t("shopProducts")}
          </Link>
        </div>
      </div>
    );
  }

  if (!userId) {
    return null;
  }

  if (cartItems.length === 0) {
    return (
      <div className="border border-border bg-card p-8 text-center sm:p-10">
        <h2 className="font-serif text-3xl font-light">{t("emptyTitle")}</h2>
        <p className="mt-3 text-sm leading-7 text-muted-foreground">
          {t("emptyDescription")}
        </p>
        <Link
          href={localizedPath("/products", locale)}
          className="mt-6 inline-flex items-center justify-center border border-primary bg-primary px-5 py-3 text-sm font-medium uppercase tracking-wide text-primary-foreground"
        >
          {t("shopProducts")}
        </Link>
      </div>
    );
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[1.2fr_0.8fr]">
      <div className="space-y-4">
        {cartItems.map((item) => (
          <article
            key={item.id}
            className="grid gap-4 border border-border bg-card p-4 sm:grid-cols-[120px_1fr_auto] sm:items-center"
          >
            <div className="relative aspect-square overflow-hidden border border-border bg-secondary">
              <Image
                src={item.image_url || "/placeholder.svg"}
                alt={item.name}
                fill
                className="object-cover"
                sizes="120px"
              />
            </div>

            <div className="space-y-2">
              <p className="text-xs uppercase tracking-[0.3em] text-muted-foreground">
                {item.category?.name || t("collectionFallback")}
              </p>
              <h3 className="text-lg font-medium text-foreground">
                {item.name}
              </h3>
              <p className="text-sm text-muted-foreground">
                {moneyFormatter.format(item.price)} {t("each")}
              </p>
            </div>

            <div className="flex items-center gap-3 sm:justify-end">
              <Button
                type="button"
                variant="outline"
                size="icon"
                disabled={item.quantity <= 1}
                onClick={() => {
                  const nextCart = updateCartItemQuantity(
                    userId,
                    item.id,
                    item.quantity - 1,
                  );
                  setCartItems(nextCart);
                  window.dispatchEvent(new Event("noir-cart-updated"));
                }}
                aria-label={t("decreaseQty")}
              >
                <Minus className="h-4 w-4" />
              </Button>
              <Input
                value={item.quantity}
                readOnly
                className="h-10 w-16 text-center"
              />
              <Button
                type="button"
                variant="outline"
                size="icon"
                onClick={() => {
                  const nextCart = updateCartItemQuantity(
                    userId,
                    item.id,
                    item.quantity + 1,
                  );
                  setCartItems(nextCart);
                  window.dispatchEvent(new Event("noir-cart-updated"));
                }}
                aria-label={t("increaseQty")}
              >
                <Plus className="h-4 w-4" />
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={() => {
                  const nextCart = removeCartItem(userId, item.id);
                  setCartItems(nextCart);
                  window.dispatchEvent(new Event("noir-cart-updated"));
                }}
                aria-label={t("remove")}
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          </article>
        ))}
      </div>

      <aside className="h-fit border border-border bg-card p-6 sm:p-8">
        <p className="text-sm font-medium uppercase tracking-[0.3em] text-primary">
          {t("summary")}
        </p>
        <div className="mt-5 space-y-3 text-sm text-muted-foreground">
          <div className="flex items-center justify-between">
            <span>{t("items")}</span>
            <span>
              {cartItems.reduce((sum, item) => sum + item.quantity, 0)}
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span>{t("subtotal")}</span>
            <span className="text-foreground">
              {moneyFormatter.format(subtotal)}
            </span>
          </div>
        </div>
        {checkoutError ? (
          <p className="mt-4 text-sm text-destructive">{checkoutError}</p>
        ) : null}
        <Button className="mt-6 w-full" onClick={() => setCheckoutOpen(true)}>
          {t("confirmOrder")}
        </Button>
      </aside>

      <Dialog open={checkoutOpen} onOpenChange={setCheckoutOpen}>
        <DialogContent className="border-border bg-card text-foreground sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>{t("confirmOrder")}</DialogTitle>
            <DialogDescription>
              {t("confirmOrderDescription")}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 text-sm">
            <div className="space-y-2 rounded border border-border bg-secondary/40 p-4">
              <p className="text-xs uppercase tracking-[0.3em] text-muted-foreground">
                {t("shippingDetails")}
              </p>
              <p className="font-medium text-foreground">{customerName}</p>
              <p className="text-muted-foreground">{profile.email}</p>
              <p className="text-muted-foreground">
                {profile.address_line_1}
                {profile.city ? `, ${profile.city}` : ""}
              </p>
            </div>

            <div className="space-y-2 rounded border border-border bg-secondary/40 p-4">
              <p className="text-xs uppercase tracking-[0.3em] text-muted-foreground">
                {t("summary")}
              </p>
              <div className="flex items-center justify-between">
                <span>{t("items")}</span>
                <span>
                  {cartItems.reduce((sum, item) => sum + item.quantity, 0)}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span>{t("subtotal")}</span>
                <span>{moneyFormatter.format(subtotal)}</span>
              </div>
            </div>

            {missingFields.length > 0 ? (
              <div className="rounded border border-amber-500/30 bg-amber-500/10 p-4 text-amber-950 dark:text-amber-100">
                <p className="font-medium">{t("profileMissingTitle")}</p>
                <p className="mt-1 text-sm">{t("profileMissingDescription")}</p>
                <p className="mt-2 text-sm text-muted-foreground">
                  {missingFields
                    .map((field) => t(`fieldLabels.${field}` as never))
                    .join(", ")}
                </p>
                <Link
                  href={localizedPath("/account", locale)}
                  className="mt-4 inline-flex items-center justify-center border border-current px-4 py-2 text-xs font-medium uppercase tracking-wide"
                >
                  {t("completeProfile")}
                </Link>
              </div>
            ) : null}
          </div>

          <DialogFooter className="mt-6 gap-2 sm:gap-0">
            <Button
              type="button"
              variant="outline"
              onClick={() => setCheckoutOpen(false)}
            >
              {t("cancel")}
            </Button>
            <Button
              onClick={handleConfirmOrder}
              disabled={missingFields.length > 0 || isSubmitting}
            >
              {isSubmitting ? t("placingOrder") : t("placeOrder")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
