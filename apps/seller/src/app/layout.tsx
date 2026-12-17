import type { Metadata } from "next";
import { Jost } from "next/font/google";
import type { ReactNode } from "react";
import "./globals.css";

const jost = Jost({ subsets: ["latin"], variable: "--font-jost" });

export const metadata: Metadata = {
  title: "GoFarm starter Seller Centre",
  description: "Runs on the GoFarm sample data layer. The full version runs on the GoFarm API.",
  icons: { icon: "/icon.svg" },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={jost.variable}>
      <body className="font-sans antialiased">{children}</body>
    </html>
  );
}
