export type StorefrontTemplateId = "classic" | "templateone";

export interface StorefrontTemplateMeta {
  id: StorefrontTemplateId;
  name: string;
  tagline: string;
  description: string;
  badges: string[];
  swatches: [string, string, string];
  defaultPrimaryColor: string;
  defaultFontFamily: string;
}

export const STOREFRONT_TEMPLATES: StorefrontTemplateMeta[] = [
  {
    id: "classic",
    name: "Classic Editorial",
    tagline: "Timeless Culinary Minimalism",
    description:
      "Clean, airy restaurant storefront with selectable Classic, Warm Sunset, or Midnight Dark palettes.",
    badges: ["Light & Dark Palettes", "Clean Grid", "Default"],
    swatches: ["#FAF9F5", "#1A3B32", "#EAA542"],
    defaultPrimaryColor: "#1A3B32",
    defaultFontFamily: "Playfair Display",
  },
  {
    id: "templateone",
    name: "Obsidian & Gold",
    tagline: "Luxury Flame & High-Conversion Showcase",
    description:
      "Editorial dark obsidian theme with crimson CTAs, royal gold accents, marquee strip, bento category showcase, catering/feast spotlight, and smart menu filter console.",
    badges: ["Obsidian & Gold", "Bento Categories", "Full Text Control"],
    swatches: ["#000000", "#D71920", "#F4BC20"],
    defaultPrimaryColor: "#D71920",
    defaultFontFamily: "Playfair Display",
  },
];

export interface TemplateOneMetric {
  value: string;
  suffix?: string;
  label: string;
}

export interface TemplateOnePillar {
  title: string;
  description: string;
}

export interface TemplateOneContent {
  announcementText: string;
  hoursLabel: string;
  locationLabel: string;
  brandTagline: string;
  orderButtonLabel: string;
  heroBadge: string;
  heroTitleAccent: string;
  heroCtaPrimary: string;
  heroSpotlightBadge: string;
  heroSpotlightTag: string;
  heroMetrics: TemplateOneMetric[];
  marqueeItems: string[];
  categoriesEyebrow: string;
  categoriesHeading: string;
  signaturesEyebrow: string;
  signaturesHeading: string;
  signaturesSubtitle: string;
  spotlightBadge: string;
  spotlightTitle: string;
  spotlightDesc: string;
  spotlightHighlights: string[];
  spotlightPriceLabel: string;
  spotlightPriceSubtext: string;
  spotlightCtaPrimary: string;
  spotlightCtaSecondary: string;
  craftEyebrow: string;
  craftHeading: string;
  craftPillars: TemplateOnePillar[];
  reviewsEyebrow: string;
  reviewsHeading: string;
  menuBannerBadge: string;
  menuBannerTitle: string;
  menuBannerSubtitle: string;
  pairingsEyebrow: string;
  pairingsTitle: string;
  pairingsSubtitle: string;
  footerTagline: string;
}

export function normalizeTemplateId(raw?: string | null): StorefrontTemplateId {
  if (raw === "templateone") return "templateone";
  return "classic";
}

export function buildDefaultTemplateOneContent(params: {
  restaurantName: string;
  address?: string;
  phone?: string;
  openTime?: string;
  closeTime?: string;
  currencySymbol?: string;
  categoryNames?: string[];
  lowestPrice?: number;
}): TemplateOneContent {
  const name = params.restaurantName || "Our Kitchen";
  const address = params.address || "";
  const phone = params.phone || "";
  const hours =
    params.openTime && params.closeTime
      ? `Kitchen Open: ${params.openTime} – ${params.closeTime}`
      : "Freshly Prepared Daily";
  const curr = params.currencySymbol || "£";
  const cats = (params.categoryNames || []).filter(Boolean);
  const catSummary = cats.length > 0 ? cats.join(" · ") : "Signature Mains · Sides · Specials";
  const fromPrice =
    params.lowestPrice && params.lowestPrice > 0
      ? `From ${curr}${params.lowestPrice}`
      : "Freshly Priced";

  return {
    announcementText: `Order direct from ${name} — freshly cooked to order`,
    hoursLabel: hours,
    locationLabel: address || "Fresh Delivery & Collection",
    brandTagline: "Authentic Kitchen & Catering",
    orderButtonLabel: "Order Online",
    heroBadge: address ? `${address} • Cooked Fresh Daily` : "Cooked Fresh Daily • Order Direct",
    heroTitleAccent: "Crafted to Order.",
    heroCtaPrimary: "Explore Our Menu",
    heroSpotlightBadge: "Chef's #1 Bestseller",
    heroSpotlightTag: "100% Freshly Made",
    heroMetrics: [
      { value: "4.9", suffix: "/ 5.0", label: "Guest Rating" },
      { value: "100%", suffix: "Fresh", label: "Prepared Daily" },
      { value: phone || "Fast", suffix: phone ? "" : "Prep", label: phone ? "Call or WhatsApp" : "Hot Pickup & Delivery" },
    ],
    marqueeItems: [
      `${name} — Freshly Prepared Daily`,
      catSummary,
      "Direct Online Ordering & Fast Collection",
      ...(address ? [address] : []),
      ...(phone ? [`Call or WhatsApp: ${phone}`] : []),
    ],
    categoriesEyebrow: "Curated Menu Chapters",
    categoriesHeading: "What Are You Craving Today?",
    signaturesEyebrow: "Most Ordered Today",
    signaturesHeading: `${name} Signatures`,
    signaturesSubtitle:
      "Explore our most-loved dishes prepared fresh to order — tap any creation to view full details or add straight to your bag.",
    spotlightBadge: "Catering & Group Orders",
    spotlightTitle: `Bring ${name} to Your Next Gathering`,
    spotlightDesc: `Hosting a celebration, family dinner, or corporate event? ${name} prepares generous fresh trays and signature favourites made to order.`,
    spotlightHighlights: [
      ...(cats.slice(0, 3).map((c) => `Freshly Prepared ${c}`)),
      ...(cats.length < 3
        ? ["Authentic Signature Mains", "Freshly Cooked Sides & Accompaniments", "Carefully Packed Hot Delivery"].slice(0, 3 - cats.length)
        : []),
      phone ? `Direct Inquiries: ${phone}` : "Takeaway, Collection & Event Catering",
    ],
    spotlightPriceLabel: fromPrice,
    spotlightPriceSubtext: "Takeaway · Delivery · Catering",
    spotlightCtaPrimary: "Explore Full Menu",
    spotlightCtaSecondary: phone ? `Call ${phone}` : "Contact Kitchen",
    craftEyebrow: "Our Culinary Standard",
    craftHeading: "Why Every Bite Tastes Unforgettable",
    craftPillars: [
      {
        title: "Cooked Fresh to Order",
        description:
          "Every dish is prepared with care when your order arrives so flavours land bold, aromatic, and piping hot.",
      },
      {
        title: "Authentic Ingredients",
        description:
          "We source vibrant spices, fresh produce, and quality cuts to preserve true homemade culinary character.",
      },
      {
        title: "Takeaway & Event Catering",
        description:
          "Whether it is a quick weekday meal or a full corporate spread, every order is packed securely to preserve heat and texture.",
      },
    ],
    reviewsEyebrow: "Verified Guest Raves",
    reviewsHeading: "Praised by Local Diners",
    menuBannerBadge: "Kitchen Firing Live",
    menuBannerTitle: "Explore Our Menu",
    menuBannerSubtitle: `Every dish at ${name} is prepared fresh to order. Filter by category, search your favourites, and add directly to your bag.`,
    pairingsEyebrow: "Complete Your Meal",
    pairingsTitle: "Perfect Sides & Pairings",
    pairingsSubtitle:
      "Round out your order with popular staples and chef-recommended pairings from our kitchen.",
    footerTagline: `Freshly prepared food from ${name}.${address ? ` Located at ${address}.` : ""}`,
  };
}

export function resolveTemplateOneContent(
  themeContent: Record<string, any> | undefined,
  defaultsParams: Parameters<typeof buildDefaultTemplateOneContent>[0],
): TemplateOneContent {
  const defaults = buildDefaultTemplateOneContent(defaultsParams);
  const custom = themeContent || {};

  const nonEmpty = (val: any, fallback: string) =>
    typeof val === "string" && val.trim().length > 0 ? val.trim() : fallback;

  const nonEmptyStringArray = (val: any, fallback: string[]) =>
    Array.isArray(val) && val.filter((s) => typeof s === "string" && s.trim()).length > 0
      ? val.filter((s) => typeof s === "string" && s.trim()).map((s) => s.trim())
      : fallback;

  const customMetrics = Array.isArray(custom.heroMetrics)
    ? custom.heroMetrics.filter((m: any) => m && (m.value || m.label))
    : [];

  const customPillars = Array.isArray(custom.craftPillars)
    ? custom.craftPillars.filter((p: any) => p && (p.title || p.description))
    : [];

  return {
    announcementText: nonEmpty(custom.announcementText, defaults.announcementText),
    hoursLabel: nonEmpty(custom.hoursLabel, defaults.hoursLabel),
    locationLabel: nonEmpty(custom.locationLabel, defaults.locationLabel),
    brandTagline: nonEmpty(custom.brandTagline, defaults.brandTagline),
    orderButtonLabel: nonEmpty(custom.orderButtonLabel, defaults.orderButtonLabel),
    heroBadge: nonEmpty(custom.heroBadge, defaults.heroBadge),
    heroTitleAccent: nonEmpty(custom.heroTitleAccent, defaults.heroTitleAccent),
    heroCtaPrimary: nonEmpty(custom.heroCtaPrimary, defaults.heroCtaPrimary),
    heroSpotlightBadge: nonEmpty(custom.heroSpotlightBadge, defaults.heroSpotlightBadge),
    heroSpotlightTag: nonEmpty(custom.heroSpotlightTag, defaults.heroSpotlightTag),
    heroMetrics: customMetrics.length >= 3 ? customMetrics.slice(0, 3) : defaults.heroMetrics,
    marqueeItems: nonEmptyStringArray(custom.marqueeItems, defaults.marqueeItems),
    categoriesEyebrow: nonEmpty(custom.categoriesEyebrow, defaults.categoriesEyebrow),
    categoriesHeading: nonEmpty(custom.categoriesHeading, defaults.categoriesHeading),
    signaturesEyebrow: nonEmpty(custom.signaturesEyebrow, defaults.signaturesEyebrow),
    signaturesHeading: nonEmpty(custom.signaturesHeading, defaults.signaturesHeading),
    signaturesSubtitle: nonEmpty(custom.signaturesSubtitle, defaults.signaturesSubtitle),
    spotlightBadge: nonEmpty(custom.spotlightBadge, defaults.spotlightBadge),
    spotlightTitle: nonEmpty(custom.spotlightTitle, defaults.spotlightTitle),
    spotlightDesc: nonEmpty(custom.spotlightDesc, defaults.spotlightDesc),
    spotlightHighlights: nonEmptyStringArray(custom.spotlightHighlights, defaults.spotlightHighlights),
    spotlightPriceLabel: nonEmpty(custom.spotlightPriceLabel, defaults.spotlightPriceLabel),
    spotlightPriceSubtext: nonEmpty(custom.spotlightPriceSubtext, defaults.spotlightPriceSubtext),
    spotlightCtaPrimary: nonEmpty(custom.spotlightCtaPrimary, defaults.spotlightCtaPrimary),
    spotlightCtaSecondary: nonEmpty(custom.spotlightCtaSecondary, defaults.spotlightCtaSecondary),
    craftEyebrow: nonEmpty(custom.craftEyebrow, defaults.craftEyebrow),
    craftHeading: nonEmpty(custom.craftHeading, defaults.craftHeading),
    craftPillars: customPillars.length >= 3 ? customPillars.slice(0, 3) : defaults.craftPillars,
    reviewsEyebrow: nonEmpty(custom.reviewsEyebrow, defaults.reviewsEyebrow),
    reviewsHeading: nonEmpty(custom.reviewsHeading, defaults.reviewsHeading),
    menuBannerBadge: nonEmpty(custom.menuBannerBadge, defaults.menuBannerBadge),
    menuBannerTitle: nonEmpty(custom.menuBannerTitle, defaults.menuBannerTitle),
    menuBannerSubtitle: nonEmpty(custom.menuBannerSubtitle, defaults.menuBannerSubtitle),
    pairingsEyebrow: nonEmpty(custom.pairingsEyebrow, defaults.pairingsEyebrow),
    pairingsTitle: nonEmpty(custom.pairingsTitle, defaults.pairingsTitle),
    pairingsSubtitle: nonEmpty(custom.pairingsSubtitle, defaults.pairingsSubtitle),
    footerTagline: nonEmpty(custom.footerTagline, defaults.footerTagline),
  };
}

export function formatWhatsAppUrl(phone?: string | null): string | null {
  if (!phone) return null;
  const digits = phone.replace(/\D/g, "");
  if (!digits) return null;
  return `https://wa.me/${digits}`;
}
