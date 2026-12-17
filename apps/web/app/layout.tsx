import { PurchaseBanner } from "@gofarm/ui/purchase/purchase-banner";
import { StarterFooter } from "@gofarm/ui/purchase/starter-footer";
import type { Metadata } from "next";
import { Jost } from "next/font/google";
import type { ReactNode } from "react";
import { SiteHeader } from "@/components/site-header";
import "./globals.css";

const jost = Jost({ subsets: ["latin"], variable: "--font-jost" });

export const metadata: Metadata = {
  title: { default: "GoFarm starter storefront", template: "%s | GoFarm starter" },
  description: "The GoFarm storefront starter on a small, contract-validated sample data layer.",
  icons: { icon: "/icon.svg" },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={jost.variable}>
      <body className="flex min-h-screen flex-col font-sans antialiased">
        <PurchaseBanner app="storefront" />
        <SiteHeader />
        <main className="flex-1">{children}</main>
        <StarterFooter />
      </body>
    </html>
  );
}
