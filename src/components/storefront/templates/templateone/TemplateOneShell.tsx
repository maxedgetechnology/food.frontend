"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Flame,
  Crown,
  MapPin,
  Clock,
  Phone,
  Mail,
  ShoppingBag,
  Utensils,
  Menu,
  X,
  User,
  LogOut,
  Package,
  Smartphone,
  ShieldCheck,
} from "lucide-react";
import { useStorefront } from "@/app/[slug]/StorefrontContext";
import { resolveTemplateOneContent } from "../themeRegistry";
import { getGoogleMapsDirectionsUrl } from "../../MerchantLocationMap";

const isImageSrc = (src?: string) => {
  if (!src) return false;
  const s = src.trim();
  if (!s || s === "null" || s === "undefined") return false;
  return (
    s.startsWith("http://") ||
    s.startsWith("https://") ||
    s.startsWith("data:image/") ||
    s.startsWith("/")
  );
};

interface TemplateOneShellProps {
  children: React.ReactNode;
}

export default function TemplateOneShell({ children }: TemplateOneShellProps) {
  const pathname = usePathname();
  const {
    slug,
    config,
    paymentSettings,
    categories,
    products,
    cartCount,
    cartTotal,
    currencySymbol,
    setCartOpen,
    customer,
    setAuthMode,
    setAuthOpen,
    handleSignOut,
    setOrdersOpen,
    fetchMyOrdersList,
  } = useStorefront();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const restaurantName =
    paymentSettings?.businessName ||
    config?.metaTitle?.split("|")[0]?.trim() ||
    config?.slug ||
    "Our Kitchen";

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

  const accentCrimson = config?.primaryColor?.trim() || "#D71920";
  const accentGold = "#F4BC20";

  const isLinkActive = (path: string) => {
    if (path === "") return pathname === `/${slug}`;
    return pathname === `/${slug}/${path}` || pathname?.startsWith(`/${slug}/${path}/`);
  };

  const navItems = [
    { label: "Experience", path: "" },
    { label: "Menu", path: "menu" },
    { label: "About", path: "about" },
    { label: "Book", path: "book" },
    { label: "Contact", path: "contact" },
  ];

  // Split restaurant name visually if it has "&" or multiple words for refined serif crest
  const renderBrandCrestTitle = () => {
    if (restaurantName.includes("&")) {
      const [left, ...rest] = restaurantName.split("&");
      return (
        <>
          {left.trim()} <span style={{ color: accentGold }}>&amp;</span> {rest.join("&").trim()}
        </>
      );
    }
    return restaurantName;
  };

  return (
    <div
      className="min-h-dvh flex flex-col bg-black text-white antialiased selection:bg-[#F4BC20] selection:text-black overflow-x-clip"
      style={{ fontFamily: '"Plus Jakarta Sans", system-ui, sans-serif' }}
    >
      {/* Google Fonts for Template One */}
      <link
        rel="stylesheet"
        href="https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,600;0,700;0,800;1,600;1,700&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap"
      />
      <link rel="manifest" href={`/api/website/public/manifest?slug=${slug}`} />

      {/* Top VIP Concierge Bar */}
      <div className="bg-black border-b border-[#F4BC20]/20 text-[11px] tracking-wider uppercase">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2.5 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-white/85">
            <Crown className="w-3.5 h-3.5 shrink-0" style={{ color: accentGold }} />
            <span>{content.announcementText}</span>
          </div>
          <div className="hidden md:flex items-center gap-6 text-white/65">
            <span className="inline-flex items-center gap-1.5">
              <Flame className="w-3.5 h-3.5 shrink-0" style={{ color: accentCrimson }} />
              {content.hoursLabel}
            </span>
            {content.locationLabel && (
              <a
                href={getGoogleMapsDirectionsUrl(paymentSettings?.address || content.locationLabel)}
                target="_blank"
                rel="noopener noreferrer"
                title="Get directions in Google Maps"
                className="inline-flex items-center gap-1.5 hover:text-[#F4BC20] transition-colors"
              >
                <MapPin className="w-3.5 h-3.5 shrink-0" style={{ color: accentGold }} />
                <span className="underline decoration-[#F4BC20]/40 underline-offset-4">
                  {content.locationLabel}
                </span>
              </a>
            )}
          </div>
        </div>
      </div>

      {/* Sticky Glassmorphic Navigation */}
      <header className="sticky top-0 z-40 bg-black/85 backdrop-blur-xl border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between gap-4">
          {/* Brand Crest */}
          <Link href={`/${slug}`} className="flex items-center gap-3.5 group min-w-0">
            <div className="w-11 h-11 rounded-xl bg-black border border-[#F4BC20]/60 flex items-center justify-center shadow-[0_0_25px_rgba(244,188,32,0.2)] group-hover:border-[#F4BC20] transition-all overflow-hidden shrink-0">
              {isImageSrc(config?.logoImg) ? (
                <img
                  src={config!.logoImg}
                  alt={restaurantName}
                  className="w-full h-full object-cover"
                />
              ) : (
                <Flame
                  className="w-5 h-5 transition-colors"
                  style={{ color: accentCrimson }}
                />
              )}
            </div>
            <div className="min-w-0">
              <span
                className="block text-lg sm:text-xl font-extrabold tracking-wide text-white leading-none truncate"
                style={{ fontFamily: '"Playfair Display", Georgia, serif' }}
              >
                {renderBrandCrestTitle()}
              </span>
              <span
                className="block text-[9px] font-bold uppercase tracking-[0.26em] mt-1 truncate"
                style={{ color: "rgba(244, 188, 32, 0.85)" }}
              >
                {content.brandTagline}
              </span>
            </div>
          </Link>

          {/* Desktop Navigation Links */}
          <nav className="hidden lg:flex items-center gap-7 text-xs font-bold uppercase tracking-[0.16em]">
            {navItems.map((item) => {
              const active = isLinkActive(item.path);
              return (
                <Link
                  key={item.label}
                  href={`/${slug}${item.path ? `/${item.path}` : ""}`}
                  className={`relative py-1 transition-colors ${
                    active ? "text-[#F4BC20]" : "text-white/75 hover:text-[#F4BC20]"
                  }`}
                >
                  {item.label}
                  {active && (
                    <span
                      className="absolute left-0 bottom-0 w-full h-0.5 rounded-full"
                      style={{ backgroundColor: accentGold }}
                    />
                  )}
                </Link>
              );
            })}
          </nav>

          {/* Actions */}
          <div className="flex items-center gap-2.5 sm:gap-3">
            {/* Customer Account Controls */}
            <div className="hidden md:flex items-center gap-2">
              {customer ? (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      setOrdersOpen(true);
                      fetchMyOrdersList();
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] border border-white/15 text-xs font-bold text-white/85 hover:text-[#F4BC20] transition-colors cursor-pointer"
                  >
                    <Package className="w-3.5 h-3.5 text-[#F4BC20]" />
                    <span>Orders</span>
                  </button>
                  <div className="inline-flex items-center gap-2 px-3 py-2 rounded-xl bg-white/[0.04] border border-white/15 text-xs">
                    <User className="w-3.5 h-3.5 text-[#F4BC20]" />
                    <span className="max-w-[72px] truncate font-semibold text-white">
                      {customer.name}
                    </span>
                    <button
                      type="button"
                      onClick={handleSignOut}
                      title="Sign Out"
                      className="text-white/50 hover:text-red-400 transition-colors cursor-pointer"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setAuthMode("login");
                    setAuthOpen(true);
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold uppercase tracking-wider text-white/80 hover:text-[#F4BC20] transition-colors cursor-pointer"
                >
                  <User className="w-3.5 h-3.5" />
                  <span>Log In</span>
                </button>
              )}
            </div>

            <Link
              href={`/${slug}/menu`}
              className="hidden sm:inline-flex items-center gap-2 px-4 sm:px-5 py-2.5 rounded-xl text-white text-xs font-bold uppercase tracking-wider transition-all hover:opacity-90"
              style={{
                backgroundColor: accentCrimson,
                boxShadow: `0 10px 24px -6px ${accentCrimson}99`,
              }}
            >
              <Utensils className="w-3.5 h-3.5" />
              <span>{content.orderButtonLabel}</span>
            </Link>

            <button
              type="button"
              onClick={() => setCartOpen(true)}
              className="inline-flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] border border-[#F4BC20]/40 hover:border-[#F4BC20] transition-all cursor-pointer"
              aria-label="Open Bag"
            >
              <ShoppingBag className="w-4 h-4 text-[#F4BC20]" />
              <span className="hidden md:inline text-xs font-bold text-white">
                {currencySymbol}
                {cartTotal.toFixed(2)}
              </span>
              <span className="min-w-[22px] h-[22px] px-1.5 rounded-full bg-[#F4BC20] text-black text-[11px] font-extrabold flex items-center justify-center">
                {cartCount}
              </span>
            </button>

            {/* Mobile Menu Trigger */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              className="lg:hidden w-10 h-10 rounded-xl border border-white/15 flex items-center justify-center text-white hover:border-[#F4BC20] hover:text-[#F4BC20] transition-colors cursor-pointer"
              aria-label="Toggle Menu"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Navigation Panel */}
        {mobileMenuOpen && (
          <div className="lg:hidden bg-black border-t border-white/10 px-4 pt-4 pb-6 space-y-2.5">
            {navItems.map((item) => {
              const active = isLinkActive(item.path);
              return (
                <Link
                  key={item.label}
                  href={`/${slug}${item.path ? `/${item.path}` : ""}`}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`block px-4 py-2.5 rounded-xl text-xs font-bold uppercase tracking-widest transition-colors ${
                    active
                      ? "bg-[#F4BC20]/10 text-[#F4BC20]"
                      : "text-white/85 hover:bg-white/5"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}

            <div className="pt-2 border-t border-white/10 space-y-2">
              {customer ? (
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      setOrdersOpen(true);
                      fetchMyOrdersList();
                    }}
                    className="py-2.5 px-3 rounded-xl bg-white/[0.06] border border-white/15 text-xs font-bold text-white cursor-pointer"
                  >
                    My Orders
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      handleSignOut();
                    }}
                    className="py-2.5 px-3 rounded-xl bg-red-950/50 border border-red-500/30 text-xs font-bold text-red-300 cursor-pointer"
                  >
                    Sign Out
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    setAuthMode("login");
                    setAuthOpen(true);
                  }}
                  className="w-full py-2.5 px-4 rounded-xl border border-[#F4BC20]/50 text-[#F4BC20] text-xs font-bold uppercase tracking-widest cursor-pointer"
                >
                  Log In / Sign Up
                </button>
              )}

              <Link
                href={`/${slug}/menu`}
                onClick={() => setMobileMenuOpen(false)}
                className="w-full inline-flex items-center justify-center gap-2 py-3 rounded-xl text-white text-xs font-bold uppercase tracking-widest"
                style={{ backgroundColor: accentCrimson }}
              >
                <Flame className="w-4 h-4" />
                <span>Explore Full Menu</span>
              </Link>
            </div>
          </div>
        )}
      </header>

      {/* Main Content */}
      <main className={`flex-1 ${cartCount > 0 && pathname !== `/${slug}/checkout` ? "pb-24" : ""}`}>
        {children}
      </main>

      {/* Luxury Obsidian & Gold Footer */}
      <footer className="bg-black border-t border-[#F4BC20]/25 pt-16 pb-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 pb-12 border-b border-white/10">
            {/* Brand Column */}
            <div className="lg:col-span-4 space-y-4">
              <Link href={`/${slug}`} className="inline-flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-black border border-[#F4BC20]/60 flex items-center justify-center overflow-hidden">
                  {isImageSrc(config?.logoImg) ? (
                    <img
                      src={config!.logoImg}
                      alt={restaurantName}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <Flame className="w-5 h-5" style={{ color: accentCrimson }} />
                  )}
                </div>
                <span
                  className="text-xl font-extrabold text-white"
                  style={{ fontFamily: '"Playfair Display", Georgia, serif' }}
                >
                  {renderBrandCrestTitle()}
                </span>
              </Link>
              <p className="text-sm text-white/60 leading-relaxed max-w-sm">
                {content.footerTagline}
              </p>
              <button
                type="button"
                onClick={() =>
                  window.dispatchEvent(new CustomEvent("trigger-pwa-install"))
                }
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white/[0.04] hover:bg-[#F4BC20]/15 border border-[#F4BC20]/35 text-xs font-bold text-[#F4BC20] transition-colors cursor-pointer"
              >
                <Smartphone className="w-3.5 h-3.5" />
                <span>Install {restaurantName} App</span>
              </button>
            </div>

            {/* Menu Categories Links */}
            <div className="lg:col-span-3 space-y-3">
              <h4 className="text-xs font-extrabold uppercase tracking-[0.2em] text-[#F4BC20]">
                Menu Chapters
              </h4>
              <ul className="space-y-2.5 text-sm text-white/65">
                <li>
                  <Link
                    href={`/${slug}/menu`}
                    className="hover:text-[#F4BC20] transition-colors"
                  >
                    Full Menu ({products.length})
                  </Link>
                </li>
                {categories.slice(0, 6).map((cat) => (
                  <li key={cat._id}>
                    <Link
                      href={`/${slug}/menu?category=${cat._id}`}
                      className="hover:text-[#F4BC20] transition-colors"
                    >
                      {cat.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Hours & Location */}
            <div className="lg:col-span-3 space-y-3">
              <h4 className="text-xs font-extrabold uppercase tracking-[0.2em] text-[#F4BC20]">
                Kitchen &amp; Contact
              </h4>
              <ul className="space-y-2.5 text-sm text-white/65">
                {paymentSettings?.address && (
                  <li className="flex items-start gap-2.5">
                    <MapPin
                      className="w-4 h-4 mt-1 shrink-0"
                      style={{ color: accentCrimson }}
                    />
                    <a
                      href={getGoogleMapsDirectionsUrl(paymentSettings.address)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="hover:text-[#F4BC20] transition-colors"
                      title="Open directions in Google Maps"
                    >
                      <span className="block">{paymentSettings.address}</span>
                      <span className="text-[11px] font-bold uppercase tracking-wider text-[#F4BC20] inline-block mt-0.5">
                        Get Directions →
                      </span>
                    </a>
                  </li>
                )}
                <li className="flex items-center gap-2.5">
                  <Clock className="w-4 h-4 shrink-0 text-[#F4BC20]" />
                  <span>{content.hoursLabel}</span>
                </li>
                {paymentSettings?.phone && (
                  <li className="flex items-center gap-2.5">
                    <Phone className="w-4 h-4 shrink-0 text-[#F4BC20]" />
                    <a
                      href={`tel:${paymentSettings.phone}`}
                      className="hover:text-[#F4BC20] transition-colors"
                    >
                      {paymentSettings.phone}
                    </a>
                  </li>
                )}
                {paymentSettings?.email && (
                  <li className="flex items-center gap-2.5">
                    <Mail className="w-4 h-4 shrink-0 text-[#F4BC20]" />
                    <a
                      href={`mailto:${paymentSettings.email}`}
                      className="hover:text-[#F4BC20] transition-colors truncate"
                    >
                      {paymentSettings.email}
                    </a>
                  </li>
                )}
              </ul>
            </div>

            {/* Quick Navigation */}
            <div className="lg:col-span-2 space-y-3">
              <h4 className="text-xs font-extrabold uppercase tracking-[0.2em] text-[#F4BC20]">
                Explore
              </h4>
              <ul className="space-y-2.5 text-sm text-white/65">
                {navItems.map((item) => (
                  <li key={item.label}>
                    <Link
                      href={`/${slug}${item.path ? `/${item.path}` : ""}`}
                      className="hover:text-[#F4BC20] transition-colors"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
                <li>
                  <button
                    type="button"
                    onClick={() => setCartOpen(true)}
                    className="hover:text-[#F4BC20] transition-colors cursor-pointer"
                  >
                    Open Bag ({cartCount})
                  </button>
                </li>
              </ul>
            </div>
          </div>

          <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-white/45">
            <p>
              &copy; {new Date().getFullYear()} {restaurantName}. All dishes freshly prepared to order.
            </p>
            <p className="inline-flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-[#F4BC20]" />
              <span>Fresh Quality &amp; Direct Kitchen Guarantee</span>
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
