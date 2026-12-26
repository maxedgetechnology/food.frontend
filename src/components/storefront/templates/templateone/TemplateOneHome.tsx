"use client";

import React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Award,
  Flame,
  ArrowRight,
  Plus,
  Star,
  Clock,
  Crown,
  Utensils,
  CheckCircle2,
  ShoppingBag,
  Sparkles,
  Quote,
  Phone,
  BookOpen,
  SlidersHorizontal,
  Leaf,
  ThermometerSun,
} from "lucide-react";
import { useStorefront, Product } from "@/app/[slug]/StorefrontContext";
import { resolveTemplateOneContent, formatWhatsAppUrl } from "../themeRegistry";
import MerchantLocationMap from "../../MerchantLocationMap";

const PLACEHOLDER_IMAGE =
  "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='600' height='450' viewBox='0 0 24 24' fill='none' stroke='%23555555' stroke-width='1.2'><rect width='24' height='24' fill='%23111111'/><circle cx='12' cy='12' r='6'/></svg>";

const resolveImg = (img?: string) => {
  if (!img) return PLACEHOLDER_IMAGE;
  if (img.startsWith("http://") || img.startsWith("https://") || img.startsWith("data:") || img.startsWith("/")) {
    return img;
  }
  return `https://images.unsplash.com/${img}?auto=format&fit=crop&w=800&q=80`;
};

const spiceToHeat = (spiceLevel?: string): number => {
  const s = (spiceLevel || "").toLowerCase();
  if (s.includes("extra") || s.includes("hot")) return 3;
  if (s.includes("spicy")) return 3;
  if (s.includes("medium")) return 2;
  if (s.includes("mild")) return 1;
  return 0;
};

export default function TemplateOneHome() {
  const router = useRouter();
  const {
    slug,
    config,
    paymentSettings,
    categories,
    products,
    reviews,
    addToCart,
    setReviewModalOpen,
    currencySymbol,
  } = useStorefront();

  const restaurantName =
    paymentSettings?.businessName ||
    config?.metaTitle?.split("|")[0]?.trim() ||
    config?.slug ||
    "Our Kitchen";

  const accentCrimson = config?.primaryColor?.trim() || "#D71920";
  const accentGold = "#F4BC20";

  const lowestPrice = products.length
    ? Math.min(...products.map((p) => Number(p.price) || 0).filter((p) => p > 0))
    : undefined;

  const content = resolveTemplateOneContent(config?.themeContent, {
    restaurantName,
    address: paymentSettings?.address,
    phone: paymentSettings?.phone,
    openTime: paymentSettings?.openTime,
    closeTime: paymentSettings?.closeTime,
    currencySymbol,
    categoryNames: categories.map((c) => c.name),
    lowestPrice: Number.isFinite(lowestPrice) ? lowestPrice : undefined,
  });

  const featuredProducts = products.filter((p) => p.featured);
  const heroProduct: Product | undefined = featuredProducts[0] || products[0];
  const signatureProducts: Product[] =
    featuredProducts.length >= 4
      ? featuredProducts.slice(0, 8)
      : [
          ...featuredProducts,
          ...products.filter((p) => !featuredProducts.some((f) => f._id === p._id)),
        ].slice(0, 8);

  // Pick up to 3 rich photos for the Spotlight Collage
  const collageProducts = [
    featuredProducts[0] || products[0],
    featuredProducts[1] || products[1] || products[0],
    featuredProducts[2] || products[2] || products[0],
  ].filter(Boolean) as Product[];

  // Build Bento Category cards from real merchant categories
  const categoryCards = categories.map((cat) => {
    const catProducts = products.filter((p) => p.categoryId === cat._id);
    const repProduct = catProducts.find((p) => p.featured) || catProducts[0];
    const minP = catProducts.length
      ? Math.min(...catProducts.map((p) => Number(p.price) || 0).filter((p) => p > 0))
      : 0;
    const maxP = catProducts.length
      ? Math.max(...catProducts.map((p) => Number(p.price) || 0))
      : 0;
    const priceRange =
      minP > 0 && maxP > minP
        ? `${currencySymbol}${minP} – ${currencySymbol}${maxP}`
        : minP > 0
          ? `${currencySymbol}${minP}`
          : "";
    return {
      ...cat,
      count: catProducts.length,
      img: resolveImg(repProduct?.img || config?.coverImg),
      sampleNames: catProducts
        .slice(0, 3)
        .map((p) => p.name)
        .join(", "),
      priceRange,
    };
  });

  const avgRating =
    reviews.length > 0
      ? (reviews.reduce((sum, r) => sum + (Number(r.rating) || 5), 0) / reviews.length).toFixed(1)
      : "4.9";

  const whatsappUrl = formatWhatsAppUrl(paymentSettings?.phone);

  const renderHeatFlames = (spiceLevel?: string) => {
    const heat = spiceToHeat(spiceLevel);
    if (!heat) {
      return (
        <span className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-wider text-white/65">
          <Leaf className="w-3 h-3 text-[#F4BC20]" />
          <span>Savory</span>
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-0.5" title={`Spice: ${spiceLevel}`}>
        {[0, 1, 2].map((i) => (
          <Flame
            key={i}
            className="w-3 h-3"
            style={{
              color: i < heat ? accentCrimson : "rgba(255,255,255,0.2)",
              fill: i < heat ? accentCrimson : "none",
            }}
          />
        ))}
      </span>
    );
  };

  // Fallback reviews when merchant hasn't collected public reviews yet
  const displayedReviews =
    reviews.length > 0
      ? reviews.slice(0, 3)
      : [
          {
            _id: "default-1",
            customerName: "Tunde A.",
            rating: 5,
            comment: `Ordered from ${restaurantName} and every dish arrived piping hot with authentic homemade taste. The seasoning and portions are unmatched.`,
            subtitle: heroProduct ? `Ordered ${heroProduct.name}` : "Verified Diner",
          },
          {
            _id: "default-2",
            customerName: "Chidinma O.",
            rating: 5,
            comment: `Hands down our go-to kitchen for family weekends and catering trays. Fresh ingredients, bold flavours, and quick, friendly service every time.`,
            subtitle: "Takeaway & Catering Guest",
          },
          {
            _id: "default-3",
            customerName: "Daniel K.",
            rating: 5,
            comment: `Rich, deeply flavoured dishes that taste genuinely cooked from scratch. Easily one of the best food spots in the area.`,
            subtitle: "Regular Customer",
          },
        ];

  const pillarIcons = [Flame, Crown, ThermometerSun];

  return (
    <div className="bg-black text-white">
      {/* ═══ CINEMATIC HERO SECTION ═══ */}
      <section className="relative overflow-hidden ember-aura pt-10 pb-20 lg:pt-16 lg:pb-28">
        {/* Subtle Gold Grid Pattern */}
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.04]"
          style={{
            backgroundImage:
              "linear-gradient(to right, #F4BC20 1px, transparent 1px), linear-gradient(to bottom, #F4BC20 1px, transparent 1px)",
            backgroundSize: "72px 72px",
          }}
        />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 items-center">
            {/* Editorial Copy */}
            <div className="lg:col-span-6 space-y-7">
              <div className="inline-flex items-center gap-2.5 px-4 py-2 rounded-full bg-white/[0.04] border border-[#F4BC20]/40">
                <Award className="w-3.5 h-3.5 text-[#F4BC20] shrink-0" />
                <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#F4BC20]">
                  {content.heroBadge}
                </span>
              </div>

              <h1
                className="text-4xl sm:text-6xl xl:text-[62px] font-extrabold text-white leading-[1.07] tracking-tight"
                style={{ fontFamily: '"Playfair Display", Georgia, serif' }}
              >
                {config?.heroTitle || restaurantName}
                {content.heroTitleAccent && (
                  <>
                    <br />
                    <span className="italic" style={{ color: accentGold }}>
                      {content.heroTitleAccent}
                    </span>
                  </>
                )}
              </h1>

              <p className="text-base sm:text-lg text-white/75 leading-relaxed max-w-xl">
                {config?.heroSubtitle ||
                  `Freshly prepared dishes from ${restaurantName}, cooked to order and ready for takeaway, delivery, and catering.`}
              </p>

              {/* Primary & Secondary CTAs */}
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 pt-1">
                <Link
                  href={`/${slug}/menu`}
                  className="inline-flex items-center justify-center gap-3 px-8 py-4 rounded-2xl text-white text-sm font-extrabold uppercase tracking-widest hover:-translate-y-0.5 transition-all"
                  style={{
                    backgroundColor: accentCrimson,
                    boxShadow: `0 16px 38px -8px ${accentCrimson}B3`,
                  }}
                >
                  <Flame className="w-4 h-4" />
                  <span>{content.heroCtaPrimary}</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>

                {heroProduct && (
                  <button
                    type="button"
                    onClick={() => addToCart(heroProduct)}
                    className="inline-flex items-center justify-center gap-2.5 px-6 py-4 rounded-2xl bg-black/80 hover:bg-[#F4BC20] text-white hover:text-black border border-[#F4BC20]/60 text-sm font-bold uppercase tracking-wider transition-all group cursor-pointer"
                  >
                    <Plus className="w-4 h-4 text-[#F4BC20] group-hover:text-black transition-colors" />
                    <span className="truncate max-w-[170px]">Order {heroProduct.name}</span>
                    <span className="text-[#F4BC20] group-hover:text-black font-extrabold">
                      {currencySymbol}
                      {heroProduct.price}
                    </span>
                  </button>
                )}
              </div>

              {/* Culinary Proof Metrics */}
              <div className="pt-6 border-t border-white/10 grid grid-cols-3 gap-4 sm:gap-8 max-w-lg">
                {content.heroMetrics.map((metric, idx) => (
                  <div key={idx}>
                    <div className="flex items-center gap-1 mb-1">
                      {idx === 0 ? (
                        <div className="flex items-center gap-0.5 text-[#F4BC20]">
                          {[0, 1, 2, 3, 4].map((s) => (
                            <Star key={s} className="w-3 h-3 fill-[#F4BC20]" />
                          ))}
                        </div>
                      ) : idx === 1 ? (
                        <Flame className="w-3.5 h-3.5" style={{ color: accentCrimson }} />
                      ) : (
                        <Phone className="w-3.5 h-3.5 text-[#F4BC20]" />
                      )}
                    </div>
                    <p
                      className="text-xl sm:text-2xl font-bold text-white"
                      style={{ fontFamily: '"Playfair Display", Georgia, serif' }}
                    >
                      {metric.value}{" "}
                      {metric.suffix && (
                        <span className="text-xs font-sans font-normal text-white/55">
                          {metric.suffix}
                        </span>
                      )}
                    </p>
                    <p className="text-[11px] text-white/55">{metric.label}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Hero Photography Stage */}
            <div className="lg:col-span-6 relative">
              <div
                className="absolute -inset-3 rounded-[2rem] blur-2xl opacity-80 pointer-events-none"
                style={{
                  background: `linear-gradient(to top right, ${accentCrimson}59, rgba(244,188,32,0.25), transparent)`,
                }}
              />

              <div className="relative rounded-[2rem] p-2 bg-gradient-to-b from-[#F4BC20]/50 via-white/10 to-[#D71920]/40 shadow-[0_30px_80px_rgba(0,0,0,0.9)]">
                <div className="relative rounded-[1.65rem] overflow-hidden bg-black aspect-[16/11] sm:aspect-[4/3]">
                  <img
                    src={resolveImg(config?.coverImg || heroProduct?.img)}
                    alt={heroProduct?.name || restaurantName}
                    className="w-full h-full object-cover object-center hover:scale-105 transition-transform duration-1000"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent" />

                  {/* Top Floating Live Badge */}
                  <div className="absolute top-4 left-4 sm:top-6 sm:left-6 inline-flex items-center gap-2.5 px-3.5 py-2 rounded-full bg-black/85 backdrop-blur-md border border-[#D71920]/60">
                    <span
                      className="w-2 h-2 rounded-full animate-ping"
                      style={{ backgroundColor: accentCrimson }}
                    />
                    <span className="text-[11px] font-bold uppercase tracking-widest text-white">
                      {content.heroSpotlightBadge}
                    </span>
                  </div>

                  {/* Top-Right Tag */}
                  <div className="hidden sm:inline-flex absolute top-6 right-6 items-center gap-2 px-3.5 py-2 rounded-full bg-black/85 backdrop-blur-md border border-[#F4BC20]/40 text-xs font-bold text-[#F4BC20]">
                    <Crown className="w-3.5 h-3.5" />
                    <span>{content.heroSpotlightTag}</span>
                  </div>

                  {/* Bottom Dish Spotlight Card */}
                  {heroProduct && (
                    <div className="absolute bottom-4 left-4 right-4 sm:bottom-6 sm:left-6 sm:right-6 p-4 sm:p-5 rounded-2xl bg-black/85 backdrop-blur-xl border border-[#F4BC20]/35 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] font-extrabold uppercase tracking-[0.2em] text-[#F4BC20]">
                            Featured Dish
                          </span>
                          <span className="text-white/25">|</span>
                          <span className="text-[11px] text-white/70 inline-flex items-center gap-1">
                            <Clock className="w-3 h-3 text-[#F4BC20]" />
                            {heroProduct.prep || 15} min prep
                          </span>
                        </div>
                        <h2
                          className="text-lg sm:text-xl font-bold text-white mt-0.5 truncate"
                          style={{ fontFamily: '"Playfair Display", Georgia, serif' }}
                        >
                          {heroProduct.name}
                        </h2>
                        <p className="text-xs text-white/65 line-clamp-1">
                          {heroProduct.desc}
                        </p>
                      </div>

                      <div className="flex items-center gap-3 shrink-0">
                        <span
                          className="text-2xl font-extrabold text-[#F4BC20]"
                          style={{ fontFamily: '"Playfair Display", Georgia, serif' }}
                        >
                          {currencySymbol}
                          {heroProduct.price}
                        </span>
                        <button
                          type="button"
                          onClick={() => router.push(`/${slug}/menu/${heroProduct._id}`)}
                          className="px-4 py-2.5 rounded-xl text-white text-xs font-bold uppercase tracking-wider transition-opacity hover:opacity-90 inline-flex items-center gap-1.5 cursor-pointer"
                          style={{ backgroundColor: accentCrimson }}
                        >
                          <SlidersHorizontal className="w-3.5 h-3.5" />
                          <span>Order</span>
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ═══ ROYAL GOLD MARQUEE STRIP ═══ */}
      <div className="bg-[#F4BC20] text-black py-3.5 border-y border-black overflow-hidden select-none">
        <div className="animate-marquee flex items-center gap-10 text-xs font-extrabold uppercase tracking-[0.22em]">
          {[...content.marqueeItems, ...content.marqueeItems].map((text, idx) => (
            <span key={idx} className="inline-flex items-center gap-3 whitespace-nowrap">
              {idx % 2 === 0 ? (
                <Crown className="w-3.5 h-3.5 shrink-0" />
              ) : (
                <Flame className="w-3.5 h-3.5 shrink-0" style={{ color: accentCrimson }} />
              )}
              <span>{text}</span>
            </span>
          ))}
        </div>
      </div>

      {/* ═══ CURATED CATEGORY BENTO GRID ═══ */}
      {categoryCards.length > 0 && (
        <section className="py-20 sm:py-24 bg-black">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
              <div>
                <p className="text-xs font-extrabold uppercase tracking-[0.25em] text-[#F4BC20] flex items-center gap-2">
                  <Utensils className="w-3.5 h-3.5" />
                  <span>{content.categoriesEyebrow}</span>
                </p>
                <h2
                  className="text-3xl sm:text-5xl font-bold text-white mt-2"
                  style={{ fontFamily: '"Playfair Display", Georgia, serif' }}
                >
                  {content.categoriesHeading}
                </h2>
              </div>
              <Link
                href={`/${slug}/menu`}
                className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-[#F4BC20] hover:text-white transition-colors"
              >
                <span>Browse Complete {products.length}-Dish Menu</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
              {categoryCards.map((cat, idx) => {
                // Balanced bento spanning for 1, 2, 3, or 4+ categories
                const total = categoryCards.length;
                let spanClass = "md:col-span-4";
                if (total === 1) spanClass = "md:col-span-12";
                else if (total === 2) spanClass = "md:col-span-6";
                else if (total === 3) {
                  spanClass = idx === 0 ? "md:col-span-7" : idx === 1 ? "md:col-span-5" : "md:col-span-12";
                } else if (total >= 4) {
                  spanClass = idx % 4 === 0 || idx % 4 === 3 ? "md:col-span-7" : "md:col-span-5";
                }

                const useCrimsonBadge = idx % 2 === 1;

                return (
                  <Link
                    key={cat._id}
                    href={`/${slug}/menu?category=${cat._id}`}
                    className={`group ${spanClass} relative rounded-3xl overflow-hidden border border-white/10 hover:border-[#F4BC20]/70 min-h-[300px] sm:min-h-[340px] flex flex-col justify-end p-7 sm:p-9 transition-all duration-500`}
                  >
                    <img
                      src={cat.img}
                      alt={cat.name}
                      className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black via-black/55 to-transparent" />
                    <div className="relative z-10 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                      <div>
                        <span
                          className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-extrabold uppercase tracking-widest"
                          style={{
                            backgroundColor: useCrimsonBadge ? accentCrimson : accentGold,
                            color: useCrimsonBadge ? "#FFFFFF" : "#000000",
                          }}
                        >
                          <Flame className="w-3 h-3" />
                          {cat.count} {cat.count === 1 ? "Dish" : "Dishes"}
                          {cat.priceRange ? ` • ${cat.priceRange}` : ""}
                        </span>
                        <h3
                          className="text-3xl sm:text-4xl font-bold text-white mt-3 group-hover:text-[#F4BC20] transition-colors"
                          style={{ fontFamily: '"Playfair Display", Georgia, serif' }}
                        >
                          {cat.name}
                        </h3>
                        {cat.sampleNames && (
                          <p className="text-sm text-white/75 mt-1.5 max-w-lg">
                            Featuring {cat.sampleNames}
                            {cat.count > 3 ? " & more" : ""}.
                          </p>
                        )}
                        <span className="mt-4 inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-[#F4BC20]">
                          <span>Explore {cat.name}</span>
                          <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1.5 transition-transform" />
                        </span>
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* ═══ KITCHEN SIGNATURES GRID ═══ */}
      {signatureProducts.length > 0 && (
        <section id="signatures" className="py-20 sm:py-24 bg-black border-t border-white/10">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-2xl mx-auto mb-14">
              <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#F4BC20]/10 border border-[#F4BC20]/30 text-[11px] font-bold uppercase tracking-[0.22em] text-[#F4BC20]">
                <Crown className="w-3.5 h-3.5" />
                <span>{content.signaturesEyebrow}</span>
              </span>
              <h2
                className="text-3xl sm:text-5xl font-bold text-white mt-4"
                style={{ fontFamily: '"Playfair Display", Georgia, serif' }}
              >
                {content.signaturesHeading}
              </h2>
              <p className="text-sm sm:text-base text-white/65 mt-3">
                {content.signaturesSubtitle}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {signatureProducts.map((item) => {
                const catName =
                  categories.find((c) => c._id === item.categoryId)?.name || "Special";
                return (
                  <article
                    key={item._id}
                    className="group relative flex flex-col rounded-2xl bg-white/[0.03] border border-white/10 hover:border-[#F4BC20]/60 transition-all duration-500 overflow-hidden hover:-translate-y-1.5 hover:shadow-[0_22px_50px_-15px_rgba(244,188,32,0.18)]"
                  >
                    <div
                      onClick={() => router.push(`/${slug}/menu/${item._id}`)}
                      className="relative aspect-[4/3] w-full overflow-hidden bg-black cursor-pointer"
                    >
                      <img
                        src={resolveImg(item.img)}
                        alt={item.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
                      <div className="absolute top-3 left-3 flex items-center gap-2">
                        {item.featured ? (
                          <span className="px-2.5 py-1 rounded-full bg-[#F4BC20] text-black text-[10px] font-extrabold uppercase tracking-widest">
                            Signature
                          </span>
                        ) : (
                          <span className="px-2.5 py-1 rounded-full bg-black/80 border border-white/15 text-white/90 text-[10px] font-bold uppercase tracking-wider">
                            {catName}
                          </span>
                        )}
                      </div>
                      <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between text-[11px] text-white/80">
                        {renderHeatFlames(item.spiceLevel)}
                        <span className="inline-flex items-center gap-1 bg-black/70 px-2 py-0.5 rounded-full">
                          <Clock className="w-3 h-3 text-[#F4BC20]" />
                          {item.prep || 15}m
                        </span>
                      </div>
                    </div>

                    <div className="p-5 flex flex-col flex-1">
                      <h3
                        onClick={() => router.push(`/${slug}/menu/${item._id}`)}
                        className="text-lg font-bold text-white group-hover:text-[#F4BC20] transition-colors cursor-pointer"
                        style={{ fontFamily: '"Playfair Display", Georgia, serif' }}
                      >
                        {item.name}
                      </h3>
                      <p className="text-xs text-white/60 leading-relaxed mt-1.5 line-clamp-2 flex-1">
                        {item.desc}
                      </p>

                      <div className="mt-5 pt-4 border-t border-white/10 flex items-center justify-between gap-2">
                        <span
                          className="text-xl font-extrabold text-[#F4BC20]"
                          style={{ fontFamily: '"Playfair Display", Georgia, serif' }}
                        >
                          {currencySymbol}
                          {Number(item.price).toFixed(2)}
                        </span>
                        <button
                          type="button"
                          onClick={() => addToCart(item)}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-white text-[11px] font-extrabold uppercase tracking-wider transition-all hover:opacity-90 cursor-pointer"
                          style={{ backgroundColor: accentCrimson }}
                        >
                          <Plus className="w-3.5 h-3.5" />
                          <span>Add</span>
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>

            <div className="mt-12 text-center">
              <Link
                href={`/${slug}/menu`}
                className="inline-flex items-center gap-3 px-8 py-4 rounded-2xl border border-[#F4BC20]/60 hover:bg-[#F4BC20] text-[#F4BC20] hover:text-black text-xs font-extrabold uppercase tracking-[0.2em] transition-all"
              >
                <BookOpen className="w-4 h-4" />
                <span>View Full Menu &amp; Filters</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* ═══ SPOTLIGHT SHOWCASE (CATERING / FEAST CURATION) ═══ */}
      <section id="spotlight" className="py-20 bg-black">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="relative rounded-[2.25rem] overflow-hidden border border-[#F4BC20]/45 bg-gradient-to-br from-white/[0.05] via-black to-[#D71920]/15 p-7 sm:p-12 lg:p-14 shadow-[0_30px_90px_rgba(215,25,32,0.16)]">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
              <div className="lg:col-span-7 space-y-6">
                <div
                  className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-white text-[11px] font-extrabold uppercase tracking-[0.18em]"
                  style={{ backgroundColor: accentCrimson }}
                >
                  <Sparkles className="w-3.5 h-3.5 text-[#F4BC20]" />
                  <span>{content.spotlightBadge}</span>
                </div>

                <h2
                  className="text-3xl sm:text-5xl font-bold text-white leading-tight"
                  style={{ fontFamily: '"Playfair Display", Georgia, serif' }}
                >
                  {content.spotlightTitle}
                </h2>

                <p className="text-white/75 text-sm sm:text-base leading-relaxed max-w-xl">
                  {content.spotlightDesc}
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-1 text-sm">
                  {content.spotlightHighlights.slice(0, 4).map((hl, idx) => (
                    <div
                      key={idx}
                      className="flex items-center gap-3 p-3 rounded-xl bg-black/70 border border-white/10"
                    >
                      <CheckCircle2 className="w-4 h-4 text-[#F4BC20] shrink-0" />
                      <span className="text-white font-medium text-xs sm:text-sm">
                        {hl}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="pt-3 flex flex-wrap items-center gap-5">
                  <div>
                    <div className="flex items-baseline gap-2">
                      <span
                        className="text-3xl sm:text-4xl font-extrabold text-[#F4BC20]"
                        style={{ fontFamily: '"Playfair Display", Georgia, serif' }}
                      >
                        {content.spotlightPriceLabel}
                      </span>
                    </div>
                    <span className="text-xs uppercase tracking-widest text-white/60 block mt-0.5">
                      {content.spotlightPriceSubtext}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    <Link
                      href={`/${slug}/menu`}
                      className="px-7 py-4 rounded-2xl text-white text-xs font-extrabold uppercase tracking-widest transition-all hover:opacity-90 inline-flex items-center gap-2.5"
                      style={{
                        backgroundColor: accentCrimson,
                        boxShadow: `0 14px 32px -6px ${accentCrimson}A6`,
                      }}
                    >
                      <ShoppingBag className="w-4 h-4" />
                      <span>{content.spotlightCtaPrimary}</span>
                    </Link>

                    {whatsappUrl ? (
                      <a
                        href={whatsappUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-5 py-4 rounded-2xl border border-white/20 hover:border-[#F4BC20] text-white hover:text-[#F4BC20] text-xs font-bold uppercase tracking-wider transition-all inline-flex items-center gap-2"
                      >
                        <Phone className="w-3.5 h-3.5 text-[#F4BC20]" />
                        <span>{content.spotlightCtaSecondary}</span>
                      </a>
                    ) : (
                      <Link
                        href={`/${slug}/contact`}
                        className="px-5 py-4 rounded-2xl border border-white/20 hover:border-[#F4BC20] text-white hover:text-[#F4BC20] text-xs font-bold uppercase tracking-wider transition-all"
                      >
                        {content.spotlightCtaSecondary}
                      </Link>
                    )}
                  </div>
                </div>
              </div>

              {/* Right 3-Photo Visual Collage */}
              <div className="lg:col-span-5 grid grid-cols-2 gap-3.5">
                {collageProducts[0] && (
                  <div className="col-span-2 rounded-2xl overflow-hidden border border-[#F4BC20]/30 aspect-[16/10] bg-black">
                    <img
                      src={resolveImg(collageProducts[0].img)}
                      alt={collageProducts[0].name}
                      className="w-full h-full object-cover hover:scale-105 transition-transform duration-700"
                    />
                  </div>
                )}
                {collageProducts[1] && (
                  <div className="rounded-2xl overflow-hidden border border-white/15 aspect-square bg-black">
                    <img
                      src={resolveImg(collageProducts[1].img)}
                      alt={collageProducts[1].name}
                      className="w-full h-full object-cover hover:scale-105 transition-transform duration-700"
                    />
                  </div>
                )}
                {collageProducts[2] && (
                  <div className="rounded-2xl overflow-hidden border border-white/15 aspect-square bg-black">
                    <img
                      src={resolveImg(collageProducts[2].img)}
                      alt={collageProducts[2].name}
                      className="w-full h-full object-cover hover:scale-105 transition-transform duration-700"
                    />
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ═══ CULINARY CRAFT & STANDARDS (3 PILLARS) ═══ */}
      <section id="craft" className="py-20 sm:py-24 bg-black border-t border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <p className="text-xs font-extrabold uppercase tracking-[0.25em] text-[#F4BC20]">
              {content.craftEyebrow}
            </p>
            <h2
              className="text-3xl sm:text-5xl font-bold text-white mt-2"
              style={{ fontFamily: '"Playfair Display", Georgia, serif' }}
            >
              {content.craftHeading}
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-7">
            {content.craftPillars.slice(0, 3).map((pillar, idx) => {
              const IconComp = pillarIcons[idx] || Crown;
              const isCrimson = idx === 0;
              return (
                <div
                  key={idx}
                  className="p-8 rounded-3xl bg-white/[0.03] border border-white/10 hover:border-[#F4BC20]/60 transition-all"
                >
                  <div
                    className="w-14 h-14 rounded-2xl flex items-center justify-center mb-6 border"
                    style={{
                      backgroundColor: isCrimson
                        ? `${accentCrimson}26`
                        : "rgba(244, 188, 32, 0.14)",
                      borderColor: isCrimson
                        ? `${accentCrimson}80`
                        : "rgba(244, 188, 32, 0.45)",
                      color: isCrimson ? accentCrimson : accentGold,
                    }}
                  >
                    <IconComp className="w-6 h-6" />
                  </div>
                  <h3
                    className="text-2xl font-bold text-white"
                    style={{ fontFamily: '"Playfair Display", Georgia, serif' }}
                  >
                    {pillar.title}
                  </h3>
                  <p className="text-sm text-white/70 leading-relaxed mt-3">
                    {pillar.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ═══ VERIFIED GUEST REVIEWS ═══ */}
      <section id="reviews" className="py-20 bg-black border-t border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12">
            <div>
              <p className="text-xs font-extrabold uppercase tracking-[0.25em] text-[#F4BC20]">
                {content.reviewsEyebrow}
              </p>
              <h2
                className="text-3xl sm:text-4xl font-bold text-white mt-2"
                style={{ fontFamily: '"Playfair Display", Georgia, serif' }}
              >
                {content.reviewsHeading}
              </h2>
            </div>

            <div className="flex items-center gap-3">
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/[0.04] border border-[#F4BC20]/30 text-xs">
                <Star className="w-3.5 h-3.5 text-[#F4BC20] fill-[#F4BC20]" />
                <span className="text-[#F4BC20] font-bold">{avgRating} Average</span>
              </div>
              <button
                type="button"
                onClick={() => setReviewModalOpen(true)}
                className="px-4 py-2 rounded-full border border-white/20 hover:border-[#F4BC20] text-xs font-bold uppercase tracking-wider text-white hover:text-[#F4BC20] transition-colors cursor-pointer"
              >
                Write a Review
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {displayedReviews.map((rev: any, idx: number) => (
              <div
                key={rev._id || idx}
                className={`p-7 rounded-3xl bg-white/[0.03] border flex flex-col justify-between ${
                  idx === 1 ? "border-[#F4BC20]/35" : "border-white/10"
                }`}
              >
                <div>
                  <div className="flex items-center gap-1 text-[#F4BC20] mb-4">
                    {Array.from({ length: Math.min(5, Number(rev.rating) || 5) }).map((_, s) => (
                      <Star key={s} className="w-3.5 h-3.5 fill-[#F4BC20]" />
                    ))}
                  </div>
                  <p className="text-sm text-white/85 leading-relaxed italic">
                    &ldquo;{rev.comment}&rdquo;
                  </p>
                </div>
                <div className="mt-6 pt-4 border-t border-white/10 flex items-center justify-between">
                  <div>
                    <p className="text-xs font-bold text-white">
                      {rev.customerName || "Verified Diner"}
                    </p>
                    <p className="text-[11px] text-[#F4BC20]">
                      {rev.subtitle || "Verified Guest"}
                    </p>
                  </div>
                  <Quote className="w-5 h-5 text-white/15" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══ INTERACTIVE LOCATION MAP & GOOGLE DIRECTIONS ═══ */}
      <MerchantLocationMap
        restaurantName={restaurantName}
        address={paymentSettings?.address || content.locationLabel}
        phone={paymentSettings?.phone}
        hoursLabel={content.hoursLabel}
        variant="templateone"
        accentColor={accentCrimson}
      />
    </div>
  );
}
