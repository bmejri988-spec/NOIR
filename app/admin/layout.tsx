import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { isAdminEmail } from "@/lib/admin";
import { localizedPath } from "@/lib/locale-path";

export default async function AdminLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();

  if (!data.user) {
    redirect(localizedPath("/login"));
  }

  if (!isAdminEmail(data.user.email)) {
    redirect(localizedPath("/account"));
  }

  return (
    <div className="min-h-screen bg-background text-foreground">{children}</div>
  );
}
