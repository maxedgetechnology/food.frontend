import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";
import PWAInstaller from "@/components/PWAInstaller";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  viewportFit: "cover",
};

const inter = localFont({
  src: "./fonts/inter-latin.woff2",
  variable: "--font-inter",
  weight: "300 600",
  style: "normal",
  display: "swap",
});

const ebGaramond = localFont({
  src: "./fonts/eb-garamond-latin.woff2",
  variable: "--font-eb-garamond",
  weight: "400 700",
  style: "normal",
  display: "swap",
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
      <body className="min-h-full min-h-dvh flex flex-col bg-ivory text-forest font-sans" suppressHydrationWarning>
        {children}
        <PWAInstaller />
      </body>
    </html>
  );
}
