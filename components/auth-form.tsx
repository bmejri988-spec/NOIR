"use client";

import { useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Loader2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { localizedPath } from "@/lib/locale-path";

type AuthFormProps = {
  mode: "login" | "register";
  adminEmails?: string[];
};

export function AuthForm({ mode, adminEmails = [] }: AuthFormProps) {
  const t = useTranslations("auth");
  const locale = useLocale();
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const isLogin = mode === "login";

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setMessage(null);

    const response = await fetch(
      isLogin ? "/api/auth/login" : "/api/auth/register",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email,
          password,
          adminEmails,
          redirectTo: `${window.location.origin}/${locale}/account`,
        }),
      },
    );

    const result = (await response.json()) as {
      error?: string;
      message?: string;
      redirectTo?: string;
    };

    setLoading(false);

    if (!response.ok) {
      setMessage(result.error || t("authError"));
      return;
    }

    if (isLogin) {
      const destination = result.redirectTo?.includes("/admin")
        ? result.redirectTo
        : localizedPath("/account", locale);
      if (destination.startsWith("/admin")) {
        window.location.assign(destination);
      } else {
        router.push(destination);
      }
      router.refresh();
      return;
    }

    setMessage(result.message ?? t("checkEmail"));
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="space-y-2">
        <Label htmlFor="email">{t("email")}</Label>
        <Input
          id="email"
          type="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          placeholder={t("emailPlaceholder")}
          required
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="password">{t("password")}</Label>
        <Input
          id="password"
          type="password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          placeholder="••••••••"
          minLength={6}
          required
        />
      </div>

      {message ? (
        <p className="text-sm text-muted-foreground" role="status">
          {message}
        </p>
      ) : null}

      <Button type="submit" className="w-full" disabled={loading}>
        {loading ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : isLogin ? (
          t("signIn")
        ) : (
          t("createAccount")
        )}
      </Button>

      <p className="text-center text-sm text-muted-foreground">
        {isLogin ? t("newHere") : t("alreadyHave")}{" "}
        <Link
          href={localizedPath(isLogin ? "/register" : "/login", locale)}
          className="font-medium text-foreground underline underline-offset-4"
        >
          {isLogin ? t("createAccountLink") : t("signInLink")}
        </Link>
      </p>
    </form>
  );
}
