import type { Metadata, Viewport } from "next";
import StorefrontClientLayout from "./StorefrontClientLayout";
import { getBackendUrl } from "@/lib/backend";

const RESERVED_SLUGS = ["chat", "dashboard", "pos", "support", "login", "onboarding", "site", "api", "design-system", "api-debug", "apply", "features"];

export async function generateViewport({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Viewport> {
  const { slug } = await params;
  let themeColor = "#1A3B32";

  if (slug && !RESERVED_SLUGS.includes(slug.toString().toLowerCase())) {
    try {
      const res = await fetch(`${getBackendUrl()}/website/public?slug=${slug}`, {
        cache: "no-store",
      });
      if (res.ok) {
        const cfg = await res.json();
        if (cfg.template === "templateone") {
          themeColor = "#000000";
        } else if (cfg.primaryColor) {
          themeColor = cfg.primaryColor;
        }
      }
    } catch (_) {
      // Graceful fallback
    }
  }

  return {
    width: "device-width",
    initialScale: 1,
    maximumScale: 5,
    viewportFit: "cover",
    themeColor,
  };
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  if (!slug || RESERVED_SLUGS.includes(slug.toString().toLowerCase())) {
    return {};
  }

  const backendUrl = getBackendUrl();
  let restaurantName = slug;
  let acronym = slug.toUpperCase().slice(0, 4);
  let desc = `Order delicious food directly from ${slug}. Fast, fresh, and local.`;
  let logoImg = "/icons/icon-512.png";
  let primaryColor = "#1A3B32";

  try {
    const res = await fetch(`${backendUrl}/website/public?slug=${slug}`, {
      cache: "no-store",
    });
    if (res.ok) {
      const cfg = await res.json();
      restaurantName = cfg.metaTitle?.split("|")[0]?.trim() || cfg.slug || slug;
      if (cfg.pwaAcronym?.trim()) {
        acronym = cfg.pwaAcronym.trim().toUpperCase();
      } else {
        const words = restaurantName.replace(/[^a-zA-Z0-9\s]/g, "").split(/\s+/).filter(Boolean);
        acronym = words.length > 1
          ? words.map((w: string) => w[0]).join("").toUpperCase().slice(0, 6)
          : restaurantName.slice(0, 4).toUpperCase();
      }
      desc = cfg.metaDesc || `Order delicious food from ${restaurantName} directly.`;
      logoImg = cfg.logoImg || "/icons/icon-512.png";
      if (cfg.primaryColor) primaryColor = cfg.primaryColor;
    }
  } catch (_) {
    // Graceful fallback
  }

  const fullName = restaurantName.toUpperCase().includes(acronym) || restaurantName.length <= 10
    ? restaurantName
    : `${restaurantName} (${acronym})`;

  return {
    title: `${restaurantName} — Menu & Online Ordering`,
    description: desc,
    manifest: `/api/website/public/manifest?slug=${slug}`,
    appleWebApp: {
      capable: true,
      title: fullName,
      statusBarStyle: "black-translucent",
    },
    icons: {
      apple: [
        { url: `/api/website/public/icon?slug=${slug}&size=192`, sizes: "192x192" },
      ],
      icon: [
        { url: `/api/website/public/icon?slug=${slug}&size=192`, sizes: "192x192", type: "image/svg+xml" },
        { url: `/api/website/public/icon?slug=${slug}&size=512`, sizes: "512x512", type: "image/svg+xml" },
        { url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
        { url: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
      ],
    },
  };
}

export default async function StorefrontLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  return <StorefrontClientLayout slug={slug}>{children}</StorefrontClientLayout>;
}
