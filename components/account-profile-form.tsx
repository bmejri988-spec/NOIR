"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Check, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { createClient } from "@/lib/supabase/client";

type ProfileData = {
  email?: string | null;
  first_name?: string;
  last_name?: string;
  phone?: string;
  company?: string;
  address_line_1?: string;
  address_line_2?: string;
  city?: string;
  region?: string;
  postal_code?: string;
  country?: string;
  delivery_note?: string;
};

type AccountProfileFormProps = {
  initialProfile: ProfileData;
};

const countryOptions = [
  "United States",
  "Canada",
  "United Kingdom",
  "France",
  "Germany",
  "Spain",
  "Italy",
  "Netherlands",
  "Belgium",
  "Switzerland",
  "Australia",
];

export function AccountProfileForm({
  initialProfile,
}: AccountProfileFormProps) {
  const t = useTranslations("accountForm");
  const supabase = createClient();
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [profile, setProfile] = useState<ProfileData>({
    email: initialProfile.email,
    first_name: initialProfile.first_name || "",
    last_name: initialProfile.last_name || "",
    phone: initialProfile.phone || "",
    company: initialProfile.company || "",
    address_line_1: initialProfile.address_line_1 || "",
    address_line_2: initialProfile.address_line_2 || "",
    city: initialProfile.city || "",
    region: initialProfile.region || "",
    postal_code: initialProfile.postal_code || "",
    country: initialProfile.country || "United States",
    delivery_note: initialProfile.delivery_note || "",
  });

  function updateField(field: keyof ProfileData, value: string) {
    setProfile((current) => ({ ...current, [field]: value }));
    setSaved(false);
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError(null);
    setSaved(false);

    const { error: updateError } = await supabase.auth.updateUser({
      data: {
        first_name: profile.first_name,
        last_name: profile.last_name,
        phone: profile.phone,
        company: profile.company,
        address_line_1: profile.address_line_1,
        address_line_2: profile.address_line_2,
        city: profile.city,
        region: profile.region,
        postal_code: profile.postal_code,
        country: profile.country,
        delivery_note: profile.delivery_note,
      },
    });

    setSaving(false);

    if (updateError) {
      setError(updateError.message);
      return;
    }

    setSaved(true);
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      <div className="grid gap-6 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="first_name">{t("firstName")}</Label>
          <Input
            id="first_name"
            value={profile.first_name || ""}
            onChange={(event) => updateField("first_name", event.target.value)}
            placeholder="Amina"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="last_name">{t("lastName")}</Label>
          <Input
            id="last_name"
            value={profile.last_name || ""}
            onChange={(event) => updateField("last_name", event.target.value)}
            placeholder="Khan"
          />
        </div>

        <div className="space-y-2 sm:col-span-2">
          <Label htmlFor="email">{t("email")}</Label>
          <Input
            id="email"
            value={profile.email || ""}
            readOnly
            className="bg-secondary/60"
          />
        </div>

        <div className="space-y-2 sm:col-span-2">
          <Label htmlFor="phone">{t("phone")}</Label>
          <Input
            id="phone"
            value={profile.phone || ""}
            onChange={(event) => updateField("phone", event.target.value)}
            placeholder="+1 555 123 4567"
          />
        </div>

        <div className="space-y-2 sm:col-span-2">
          <Label htmlFor="company">{t("company")}</Label>
          <Input
            id="company"
            value={profile.company || ""}
            onChange={(event) => updateField("company", event.target.value)}
            placeholder={t("optional")}
          />
        </div>

        <div className="space-y-2 sm:col-span-2">
          <Label htmlFor="address_line_1">{t("address1")}</Label>
          <Input
            id="address_line_1"
            value={profile.address_line_1 || ""}
            onChange={(event) =>
              updateField("address_line_1", event.target.value)
            }
            placeholder="Street address"
          />
        </div>

        <div className="space-y-2 sm:col-span-2">
          <Label htmlFor="address_line_2">{t("address2")}</Label>
          <Input
            id="address_line_2"
            value={profile.address_line_2 || ""}
            onChange={(event) =>
              updateField("address_line_2", event.target.value)
            }
            placeholder="Apartment, suite, floor"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="city">{t("city")}</Label>
          <Input
            id="city"
            value={profile.city || ""}
            onChange={(event) => updateField("city", event.target.value)}
            placeholder="Paris"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="region">{t("state")}</Label>
          <Input
            id="region"
            value={profile.region || ""}
            onChange={(event) => updateField("region", event.target.value)}
            placeholder="Île-de-France"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="postal_code">{t("postalCode")}</Label>
          <Input
            id="postal_code"
            value={profile.postal_code || ""}
            onChange={(event) => updateField("postal_code", event.target.value)}
            placeholder="75001"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="country">{t("country")}</Label>
          <Select
            value={profile.country || "United States"}
            onValueChange={(value) => updateField("country", value)}
          >
            <SelectTrigger id="country" className="w-full">
              <SelectValue placeholder={t("selectCountry")} />
            </SelectTrigger>
            <SelectContent>
              {countryOptions.map((country) => (
                <SelectItem key={country} value={country}>
                  {country}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2 sm:col-span-2">
          <Label htmlFor="delivery_note">{t("deliveryNote")}</Label>
          <Textarea
            id="delivery_note"
            value={profile.delivery_note || ""}
            onChange={(event) =>
              updateField("delivery_note", event.target.value)
            }
            placeholder="Gate code, preferred delivery window, or special instructions"
            className="min-h-28"
          />
        </div>
      </div>

      {error && (
        <p className="text-sm text-destructive" role="alert">
          {error}
        </p>
      )}

      {saved && !error && (
        <p
          className="inline-flex items-center gap-2 text-sm text-primary"
          role="status"
        >
          <Check className="h-4 w-4" />
          {t("saved")}
        </p>
      )}

      <div className="flex flex-wrap gap-3">
        <Button type="submit" disabled={saving} className="px-6">
          {saving ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            t("save")
          )}
        </Button>
      </div>
    </form>
  );
}
