import type { ReactNode } from "react";
import "../styles/globals.css";
import { ThemeProvider } from "@/components/theme-provider";

export const metadata = {
  title: "Minimal Streetwear",
  description: "Minimal Streetwear Homepage",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html suppressHydrationWarning>
      <body>
        <ThemeProvider attribute="class" defaultTheme="light" enableSystem>
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}
