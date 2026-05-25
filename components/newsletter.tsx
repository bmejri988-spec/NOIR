"use client"

import { useState } from "react"
import { useTranslations } from "next-intl"
import { ArrowRight } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"

export function Newsletter() {
  const t = useTranslations("newsletter")
  const [email, setEmail] = useState("")

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault()
    setEmail("")
  }

  return (
    <section className="border-t border-border py-24 sm:py-32">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <p className="mb-4 text-sm font-medium uppercase tracking-[0.3em] text-primary">
            {t("eyebrow")}
          </p>
          <h2 className="mb-6 font-serif text-3xl font-light tracking-tight text-foreground sm:text-4xl">
            {t("title")}
          </h2>
          <p className="mb-8 leading-relaxed text-muted-foreground">
            {t("description")}
          </p>

          <form
            onSubmit={handleSubmit}
            className="mx-auto flex max-w-md flex-col gap-3 sm:flex-row"
          >
            <Input
              type="email"
              placeholder={t("placeholder")}
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className="h-12 flex-1 border-0 bg-secondary text-foreground placeholder:text-muted-foreground focus-visible:ring-1 focus-visible:ring-primary"
              required
            />
            <Button
              type="submit"
              size="lg"
              className="h-12 px-6 uppercase tracking-widest"
            >
              {t("subscribe")}
              <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </form>
        </div>
      </div>
    </section>
  )
}
