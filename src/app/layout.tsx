import type { Metadata } from "next";
import { EB_Garamond, Inter } from "next/font/google";
import "./globals.css";
import PWAInstaller from "@/components/PWAInstaller";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
});

const ebGaramond = EB_Garamond({
  variable: "--font-eb-garamond",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "247Food — Farm-to-Table Hospitality Logistics",
  description: "B2B local food supply chain, ghost kitchen fulfillment, and boutique restaurant logistics.",
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    title: "My247Food",
    statusBarStyle: "black-translucent",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${ebGaramond.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <body className="min-h-full flex flex-col bg-ivory text-forest font-sans" suppressHydrationWarning>
        {children}
        <PWAInstaller />
      </body>
    </html>
  );
}

