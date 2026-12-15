"use client";

import React, { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Home,
  ChevronRight,
  Crown,
  Flame,
  Search,
  ChevronDown,
  Utensils,
  RotateCcw,
  Plus,
  Clock,
  Leaf,
  Tag,
  Sparkles,
  Filter,
} from "lucide-react";
import { useStorefront, Product } from "@/app/[slug]/StorefrontContext";
import { resolveTemplateOneContent } from "../themeRegistry";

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
  if (s.includes("extra") || s.includes("hot") || s.includes("spicy")) return 3;
  if (s.includes("medium")) return 2;
  if (s.includes("mild")) return 1;
  return 0;
};

export default function TemplateOneMenu() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const {
    slug,
    config,
    paymentSettings,
    categories,
    products,
    promotions,
    addToCart,
    cartTotal,
    currencySymbol,
  } = useStorefront();

  const [activeCategory, setActiveCategory] = useState<string>("all");
  const [activeTag, setActiveTag] = useState<string>("none");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [sortBy, setSortBy] = useState<"featured" | "price-asc" | "price-desc">("featured");

  // Support deep-links like /{slug}/menu?category=<categoryId>
  useEffect(() => {
    const paramCat = searchParams?.get("category");
    if (paramCat && categories.some((c) => c._id === paramCat)) {
      setActiveCategory(paramCat);
    }
  }, [searchParams, categories]);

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

  // Dynamic "under budget" threshold based on median/lowest price
  const budgetThreshold = useMemo(() => {
    if (!products.length) return 10;
    const prices = products.map((p) => Number(p.price) || 0).filter((p) => p > 0).sort((a, b) => a - b);
    const mid = prices[Math.floor(prices.length / 2)] || 10;
    return Math.max(5, Math.round(mid));
  }, [products]);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = products.filter((prod) => {
      if (activeCategory !== "all" && prod.categoryId !== activeCategory) return false;
      if (activeTag === "featured" && !prod.featured) return false;
      if (activeTag === "spicy" && spiceToHeat(prod.spiceLevel) < 2) return false;
      if (activeTag === "budget" && Number(prod.price) > budgetThreshold) return false;
      if (q) {
        const hay = `${prod.name} ${prod.desc || ""}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    if (sortBy === "price-asc") {
      return [...list].sort((a, b) => Number(a.price) - Number(b.price));
    }
    if (sortBy === "price-desc") {
      return [...list].sort((a, b) => Number(b.price) - Number(a.price));
    }
    // Featured first
    return [...list].sort((a, b) => Number(Boolean(b.featured)) - Number(Boolean(a.featured)));
  }, [products, activeCategory, activeTag, searchQuery, sortBy, budgetThreshold]);

  // Suggest 2 affordable/rice pairings for "Complete Your Meal"
  const pairingProducts: Product[] = useMemo(() => {
    if (products.length === 0) return [];
    const sorted = [...products].sort((a, b) => Number(a.price) - Number(b.price));
    return sorted.slice(0, 2);
  }, [products]);

  const activeCoupon = promotions.find((p) => p.type === "Coupon Code" && p.code);
  const deliveryGoal = 30;
  const progressPct = Math.min(100, Math.round((cartTotal / deliveryGoal) * 100));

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

  const resetFilters = () => {
    setActiveCategory("all");
    setActiveTag("none");
    setSearchQuery("");
    setSortBy("featured");
  };

  return (
    <div className="bg-black text-white">
      {/* ═══ ATMOSPHERIC MENU HEADER BANNER ═══ */}
      <section className="relative overflow-hidden border-b border-white/10 py-12 sm:py-16">
        {(config?.coverImg || products[0]?.img) && (
          <img
            src={resolveImg(config?.coverImg || products[0]?.img)}
            alt=""
            aria-hidden="true"
            className="absolute inset-0 w-full h-full object-cover opacity-20 scale-105 pointer-events-none"
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-r from-black via-black/90 to-black/75 pointer-events-none" />
        <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-black/60 pointer-events-none" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
            <div className="lg:col-span-7 space-y-4">
              {/* Breadcrumb & Live Status */}
              <div className="flex flex-wrap items-center gap-2.5 text-xs">
                <Link
                  href={`/${slug}`}
                  className="inline-flex items-center gap-1.5 text-white/55 hover:text-[#F4BC20] transition-colors"
                >
                  <Home className="w-3.5 h-3.5" />
                  <span>Experience</span>
                </Link>
                <ChevronRight className="w-3 h-3 text-white/30" />
                <span className="text-[#F4BC20] font-bold">Menu</span>
                <span
                  className="inline-flex items-center gap-2 ml-1 px-3 py-1 rounded-full text-[11px] font-bold text-white border"
                  style={{
                    backgroundColor: `${accentCrimson}33`,
                    borderColor: `${accentCrimson}80`,
                  }}
                >
                  <span
                    className="w-1.5 h-1.5 rounded-full animate-ping"
                    style={{ backgroundColor: accentCrimson }}
                  />
                  <span>{content.menuBannerBadge}</span>
                </span>
              </div>

              <h1
                className="text-3xl sm:text-5xl font-extrabold text-white leading-tight"
                style={{ fontFamily: '"Playfair Display", Georgia, serif' }}
              >
                {content.menuBannerTitle}
              </h1>
              <p className="text-sm sm:text-base text-white/70 max-w-2xl leading-relaxed">
                {content.menuBannerSubtitle}
              </p>
            </div>

            {/* Order / Delivery Perks Card */}
            <div className="lg:col-span-5">
              <div className="p-5 rounded-2xl bg-black/85 backdrop-blur-xl border border-[#F4BC20]/35 shadow-[0_18px_45px_rgba(0,0,0,0.85)]">
                <div className="flex items-center justify-between gap-2 mb-2.5">
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-[0.18em] text-[#F4BC20]">
                    <Crown className="w-3.5 h-3.5" />
                    <span>Direct Kitchen Order</span>
                  </span>
                  {activeCoupon?.code ? (
                    <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-[#F4BC20]/15 text-[#F4BC20] border border-[#F4BC20]/30">
                      Code: {activeCoupon.code}
                    </span>
                  ) : (
                    <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-[#F4BC20]/15 text-[#F4BC20] border border-[#F4BC20]/30">
                      {products.length} Fresh Dishes
                    </span>
                  )}
                </div>
                <p className="text-xs text-white/80 mb-2.5">
                  {cartTotal === 0
                    ? `Add dishes from ${restaurantName} to start your order. Delivery fee: ${currencySymbol}${Number(paymentSettings?.deliveryFee ?? 2.5).toFixed(2)}.`
                    : `Bag subtotal: ${currencySymbol}${cartTotal.toFixed(2)} — ready for quick checkout.`}
                </p>
                <div className="h-2 w-full rounded-full bg-white/10 overflow-hidden">
                  <div
                    className="h-full bg-[#F4BC20] transition-all duration-500"
                    style={{ width: `${Math.max(cartTotal > 0 ? 15 : 0, progressPct)}%` }}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ═══ STICKY FILTER, SEARCH & SORT CONSOLE ═══ */}
      <section className="sticky top-20 z-30 bg-black/95 backdrop-blur-xl border-b border-white/10 py-4">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-3.5">
          {/* Row 1: Category Pills */}
          <div className="flex items-center gap-2.5 overflow-x-auto no-scrollbar pb-1">
            <button
              type="button"
              onClick={() => setActiveCategory("all")}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-bold uppercase tracking-wider whitespace-nowrap border transition-all cursor-pointer ${
                activeCategory === "all"
                  ? "bg-[#F4BC20] text-black border-[#F4BC20]"
                  : "bg-white/[0.04] text-white/80 border-white/15 hover:border-[#F4BC20]/60"
              }`}
            >
              <Utensils className="w-3.5 h-3.5" />
              <span>All Dishes ({products.length})</span>
            </button>

            {categories.map((cat) => {
              const count = products.filter((p) => p.categoryId === cat._id).length;
              const active = activeCategory === cat._id;
              return (
                <button
                  key={cat._id}
                  type="button"
                  onClick={() => setActiveCategory(cat._id)}
                  className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-bold uppercase tracking-wider whitespace-nowrap border transition-all cursor-pointer ${
                    active
                      ? "bg-[#F4BC20] text-black border-[#F4BC20]"
                      : "bg-white/[0.04] text-white/80 border-white/15 hover:border-[#F4BC20]/60"
                  }`}
                >
                  <span>{cat.name}</span>
                  <span className={active ? "text-black/70" : "text-white/45"}>
                    ({count})
                  </span>
                </button>
              );
            })}
          </div>

          {/* Row 2: Quick Filter Chips + Search + Sort + Count */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 pt-1">
            <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
              <span className="inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-widest text-white/45 mr-1 shrink-0">
                <Filter className="w-3 h-3 text-[#F4BC20]" />
                Filter:
              </span>
              {[
                { id: "featured", label: "Chef's Signatures", icon: Crown },
                { id: "spicy", label: "Spiced & Bold", icon: Flame },
                { id: "budget", label: `Up to ${currencySymbol}${budgetThreshold}`, icon: Tag },
              ].map((tag) => {
                const IconComp = tag.icon;
                const active = activeTag === tag.id;
                return (
                  <button
                    key={tag.id}
                    type="button"
                    onClick={() => setActiveTag(active ? "none" : tag.id)}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] font-bold uppercase tracking-wider whitespace-nowrap border transition-all cursor-pointer ${
                      active
                        ? "text-white border-[#D71920]"
                        : "bg-white/[0.04] text-white/75 border-white/15 hover:border-[#F4BC20]/50"
                    }`}
                    style={active ? { backgroundColor: accentCrimson, borderColor: accentCrimson } : undefined}
                  >
                    <IconComp className="w-3 h-3" />
                    <span>{tag.label}</span>
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap sm:flex-nowrap items-center gap-2.5">
              <div className="relative flex-1 sm:w-64">
                <Search className="w-3.5 h-3.5 text-white/40 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search dishes..."
                  className="w-full pl-9 pr-3.5 py-2 rounded-xl bg-white/[0.04] border border-white/15 focus:border-[#F4BC20] focus:outline-none text-xs text-white placeholder-white/40 transition-colors"
                />
              </div>

              <div className="relative">
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as any)}
                  aria-label="Sort dishes"
                  className="appearance-none pl-3.5 pr-8 py-2 rounded-xl bg-white/[0.04] border border-white/15 focus:border-[#F4BC20] focus:outline-none text-xs font-semibold text-white cursor-pointer"
                >
                  <option value="featured" className="bg-black text-white">
                    Sort: Chef Featured
                  </option>
                  <option value="price-asc" className="bg-black text-white">
                    Price: Low to High
                  </option>
                  <option value="price-desc" className="bg-black text-white">
                    Price: High to Low
                  </option>
                </select>
                <ChevronDown className="w-3.5 h-3.5 text-[#F4BC20] absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>

              <span className="px-3 py-2 rounded-xl bg-[#F4BC20]/10 border border-[#F4BC20]/30 text-[11px] font-bold text-[#F4BC20] whitespace-nowrap">
                {filteredProducts.length}{" "}
                {filteredProducts.length === 1 ? "Dish" : "Dishes"}
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* ═══ MAIN MENU GRID ═══ */}
      <section className="py-12 sm:py-16 bg-black min-h-[50vh]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {filteredProducts.length === 0 ? (
            <div className="max-w-md mx-auto text-center py-20 px-6 rounded-3xl bg-white/[0.03] border border-white/10">
              <div
                className="w-16 h-16 mx-auto rounded-2xl border flex items-center justify-center mb-5"
                style={{
                  backgroundColor: `${accentCrimson}26`,
                  borderColor: `${accentCrimson}66`,
                  color: accentCrimson,
                }}
              >
                <Utensils className="w-7 h-7" />
              </div>
              <h3
                className="text-2xl font-bold text-white"
                style={{ fontFamily: '"Playfair Display", Georgia, serif' }}
              >
                No Matching Dishes
              </h3>
              <p className="text-sm text-white/60 mt-2">
                No dishes matched your current filter combination. Reset filters to view all{" "}
                {products.length} items.
              </p>
              <button
                type="button"
                onClick={resetFilters}
                className="mt-6 inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#F4BC20] hover:bg-[#dfa912] text-black text-xs font-extrabold uppercase tracking-widest transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Show Full Menu</span>
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
              {filteredProducts.map((prod) => {
                const catName =
                  categories.find((c) => c._id === prod.categoryId)?.name || "Menu";
                return (
                  <article
                    key={prod._id}
                    className="group relative flex flex-col rounded-2xl bg-white/[0.03] border border-white/10 hover:border-[#F4BC20]/60 transition-all duration-500 overflow-hidden hover:-translate-y-1.5 hover:shadow-[0_22px_50px_-15px_rgba(244,188,32,0.18)]"
                  >
                    <div
                      onClick={() => router.push(`/${slug}/menu/${prod._id}`)}
                      className="relative aspect-[4/3] w-full overflow-hidden bg-black cursor-pointer"
                    >
                      <img
                        src={resolveImg(prod.img)}
                        alt={prod.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
                      <div className="absolute top-3.5 left-3.5 flex items-center gap-2">
                        <span
                          className="px-3 py-1 rounded-full text-[10px] font-extrabold uppercase tracking-widest"
                          style={{
                            backgroundColor: prod.featured ? accentGold : "rgba(0,0,0,0.8)",
                            color: prod.featured ? "#000000" : "#FFFFFF",
                            border: prod.featured ? "none" : "1px solid rgba(255,255,255,0.2)",
                          }}
                        >
                          {prod.featured ? "Signature" : catName}
                        </span>
                      </div>
                      <div className="absolute bottom-3 left-3.5 right-3.5 flex items-center justify-between text-[11px] text-white/80">
                        {renderHeatFlames(prod.spiceLevel)}
                        <span className="inline-flex items-center gap-1 bg-black/75 px-2.5 py-0.5 rounded-full">
                          <Clock className="w-3 h-3 text-[#F4BC20]" />
                          {prod.prep || 15} min
                        </span>
                      </div>
                    </div>

                    <div className="p-6 flex flex-col flex-1">
                      <div className="flex items-start justify-between gap-3">
                        <h3
                          onClick={() => router.push(`/${slug}/menu/${prod._id}`)}
                          className="text-xl font-bold text-white group-hover:text-[#F4BC20] transition-colors cursor-pointer"
                          style={{ fontFamily: '"Playfair Display", Georgia, serif' }}
                        >
                          {prod.name}
                        </h3>
                        <span
                          className="text-xl font-extrabold text-[#F4BC20] shrink-0"
                          style={{ fontFamily: '"Playfair Display", Georgia, serif' }}
                        >
                          {currencySymbol}
                          {Number(prod.price).toFixed(2)}
                        </span>
                      </div>

                      <p className="text-xs text-white/65 leading-relaxed mt-2 line-clamp-2 flex-1">
                        {prod.desc}
                      </p>

                      <div className="mt-5 pt-4 border-t border-white/10 flex items-center gap-2.5">
                        <button
                          type="button"
                          onClick={() => addToCart(prod)}
                          className="flex-1 inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl text-white text-xs font-extrabold uppercase tracking-wider transition-all hover:opacity-90 cursor-pointer"
                          style={{ backgroundColor: accentCrimson }}
                        >
                          <Plus className="w-3.5 h-3.5" />
                          <span>Add to Bag</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => router.push(`/${slug}/menu/${prod._id}`)}
                          className="py-2.5 px-3.5 rounded-xl border border-white/15 hover:border-[#F4BC20] text-xs font-bold text-white/80 hover:text-[#F4BC20] transition-colors cursor-pointer"
                        >
                          Details
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* ═══ PAIRINGS / COMPLETE YOUR MEAL BANNER ═══ */}
      {pairingProducts.length > 0 && (
        <section className="py-16 bg-black border-t border-white/10">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="rounded-3xl bg-gradient-to-r from-white/[0.04] via-black to-[#F4BC20]/10 border border-[#F4BC20]/35 p-7 sm:p-10">
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-8">
                <div className="max-w-xl">
                  <span className="inline-flex items-center gap-2 text-[11px] font-extrabold uppercase tracking-[0.22em] text-[#F4BC20]">
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>{content.pairingsEyebrow}</span>
                  </span>
                  <h2
                    className="text-2xl sm:text-4xl font-bold text-white mt-2"
                    style={{ fontFamily: '"Playfair Display", Georgia, serif' }}
                  >
                    {content.pairingsTitle}
                  </h2>
                  <p className="text-sm text-white/70 mt-2">
                    {content.pairingsSubtitle}
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 shrink-0">
                  {pairingProducts.map((item) => (
                    <div
                      key={item._id}
                      className="flex items-center gap-3.5 p-3.5 rounded-2xl bg-black border border-white/15"
                    >
                      <img
                        src={resolveImg(item.img)}
                        alt={item.name}
                        className="w-16 h-16 rounded-xl object-cover shrink-0"
                      />
                      <div className="min-w-0">
                        <p
                          className="text-sm font-bold text-white truncate"
                          style={{ fontFamily: '"Playfair Display", Georgia, serif' }}
                        >
                          {item.name}
                        </p>
                        <p className="text-xs font-extrabold text-[#F4BC20] mt-0.5">
                          {currencySymbol}
                          {Number(item.price).toFixed(2)}
                        </p>
                        <button
                          type="button"
                          onClick={() => addToCart(item)}
                          className="mt-1.5 inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider text-white hover:text-[#F4BC20] transition-colors cursor-pointer"
                        >
                          <Plus className="w-3 h-3" style={{ color: accentCrimson }} />
                          <span>Quick Add</span>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
