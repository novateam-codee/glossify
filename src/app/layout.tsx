import type { Metadata, Viewport } from "next";
import { Inter, Outfit } from "next/font/google";
import "./globals.css";

const inter = Inter({ variable: "--font-inter", subsets: ["latin", "latin-ext"], display: "swap" });
// Geometric display font, close to the Stitch design.
const outfit = Outfit({
  variable: "--font-outfit",
  subsets: ["latin", "latin-ext"],
  display: "swap",
});

export const metadata: Metadata = {
  title: { default: "Glossify — Premium avtomobil yuma və detailing", template: "%s · Glossify" },
  description:
    "Sumqayıtda 3 filialda 24/7 premium avtomobil yuma və detailing xidmətləri.",
};

export const viewport: Viewport = {
  themeColor: "#0a0a0b",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="az" className={`${inter.variable} ${outfit.variable}`}>
      <body className="flex min-h-dvh flex-col">{children}</body>
    </html>
  );
}
