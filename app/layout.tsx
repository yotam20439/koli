import type { Metadata } from "next";
import { PRODUCT_NAME, PRODUCT_TAGLINE } from "@/lib/content";
import "./globals.css";

export const metadata: Metadata = {
  title: `${PRODUCT_NAME} · ${PRODUCT_TAGLINE}`,
  description: "עוזר כתיבה שמכיר את העסק שלך ומדבר בקול שלך. חודש של פוסטים בשעתיים עבודה.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="he" dir="rtl">
      <body>{children}</body>
    </html>
  );
}
