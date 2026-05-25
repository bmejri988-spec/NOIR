"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { getCartCount } from "@/lib/cart";

export function CartBadge() {
  const [count, setCount] = useState(0);
  const [userId, setUserId] = useState<string | null>(null);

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
        setCount(0);
        return;
      }

      setUserId(data.user.id);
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

    const refreshCount = () => setCount(getCartCount(userId));

    refreshCount();

    const handleCartChange = () => refreshCount();
    window.addEventListener("storage", handleCartChange);
    window.addEventListener("noir-cart-updated", handleCartChange);

    return () => {
      window.removeEventListener("storage", handleCartChange);
      window.removeEventListener("noir-cart-updated", handleCartChange);
    };
  }, [userId]);

  return (
    <span className="absolute -top-1 -right-1 h-4 min-w-4 rounded-full bg-primary px-1 text-[10px] font-medium text-primary-foreground flex items-center justify-center">
      {count}
    </span>
  );
}
