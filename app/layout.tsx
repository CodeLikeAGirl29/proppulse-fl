import type { Metadata } from "next";
import { Public_Sans, Spectral } from "next/font/google";
import "./globals.css";

const publicSans = Public_Sans({
  subsets: ["latin"],
  variable: "--font-public-sans",
  display: "swap",
});

const spectral = Spectral({
  subsets: ["latin"],
  variable: "--font-spectral",
  weight: ["400", "500"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "PropPulse FL — Contract dates and seller net sheet",
  description:
    "Work out Florida FAR/BAR contract deadlines, weekend and holiday rollovers, and the seller's estimated net at closing.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${publicSans.variable} ${spectral.variable}`}>
      <body className="min-h-screen bg-shell font-sans text-ink antialiased">
        {children}
      </body>
    </html>
  );
}
