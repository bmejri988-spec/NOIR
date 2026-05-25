export type CheckoutProfile = {
  email?: string | null;
  first_name?: string | null;
  last_name?: string | null;
  phone?: string | null;
  address_line_1?: string | null;
  city?: string | null;
  postal_code?: string | null;
  country?: string | null;
};

export const requiredCheckoutFields = [
  "first_name",
  "last_name",
  "phone",
  "address_line_1",
  "city",
  "postal_code",
  "country",
] as const;

export type RequiredCheckoutField = (typeof requiredCheckoutFields)[number];

export function getMissingCheckoutFields(profile: CheckoutProfile) {
  return requiredCheckoutFields.filter((field) => {
    const value = profile[field];

    return typeof value !== "string" || value.trim().length === 0;
  });
}

export function buildCustomerName(profile: CheckoutProfile, fallback = "Customer") {
  const fullName = [profile.first_name, profile.last_name]
    .map((value) => (typeof value === "string" ? value.trim() : ""))
    .filter(Boolean)
    .join(" ");

  return fullName.length > 0 ? fullName : fallback;
}