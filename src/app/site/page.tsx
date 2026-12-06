"use client";

import React, { useState, useEffect, useRef, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { MapPin, Clock, Phone, Star, ChevronRight, ShoppingBag, X, Plus, Minus, ArrowRight } from "lucide-react";

type ThemePalette = "classic" | "warm" | "dark";

interface SiteConfig {
  heroTitle: string;
  heroSubtitle: string;
  coverImg: string;
  logoImg: string;
  palette: ThemePalette;
  fontFamily: string;
  subdomain: string;
  metaTitle: string;
  metaDesc: string;
  userId: string;
  primaryColor?: string;
}

interface Category {
  _id: string;
  name: string;
}

interface Product {
  _id: string;
  name: string;
  desc: string;
  price: number;
  img: string;
  categoryId: string;
  available: boolean;
  featured: boolean;
}

interface CartItem extends Product {
  qty: number;
}

const getContrastColor = (hexColor: string) => {
  if (!hexColor || hexColor.length < 6) return "#FFFFFF";
  const hex = hexColor.replace("#", "");
  const r = parseInt(hex.substring(0, 2), 16);
  const g = parseInt(hex.substring(2, 4), 16);
  const b = parseInt(hex.substring(4, 6), 16);
  const yiq = (r * 299 + g * 587 + b * 114) / 1000;
  return yiq >= 128 ? "#171717" : "#FFFFFF";
};

const PALETTE_THEMES: Record<ThemePalette, {
  bg: string; surface: string; header: string; border: string;
  text: string; muted: string; accent: string; accentText: string; badge: string;
}> = {
  classic: {
    bg: "#FAF9F5", surface: "#FFFFFF", header: "#F3EFE0",
    border: "#E1DDD0", text: "#1B4235", muted: "#7A8A85",
    accent: "#1B4235", accentText: "#FAF9F5", badge: "#D4E8D1",
  },
  warm: {
    bg: "#FFFBF5", surface: "#FFFFFF", header: "#F7EFE5",
    border: "#E2BFB3", text: "#674188", muted: "#9B7BB5",
    accent: "#674188", accentText: "#FFFFFF", badge: "#F0E0FF",
  },
  dark: {
    bg: "#0F172A", surface: "#1E293B", header: "#1E293B",
    border: "#334155", text: "#F8FAFC", muted: "#94A3B8",
    accent: "#10B981", accentText: "#FFFFFF", badge: "#064E3B",
  },
};

const isImageSrc = (src: string) => {
  if (!src) return false;
  const s = src.trim();
  if (s === "null" || s === "undefined" || s === "") return false;
  return s.startsWith("http://") || s.startsWith("https://") || s.startsWith("data:image/") || s.startsWith("/");
};

function SitePageContent() {
  const searchParams = useSearchParams();
  const subdomain = searchParams.get("subdomain") || "";

  const [config, setConfig] = useState<SiteConfig | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [activeCategory, setActiveCategory] = useState<string>("all");
  const [cart, setCart] = useState<CartItem[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 60);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!subdomain) {
      setError("No restaurant subdomain provided. Try /site?subdomain=yourrestaurant.my247food.com");
      setLoading(false);
      return;
    }

    const load = async () => {
      setLoading(true);
      try {
        // 1. Fetch site config
        const cfgRes = await fetch(`/api/website/public?subdomain=${subdomain}`);
        if (!cfgRes.ok) throw new Error("Restaurant not found for this subdomain.");
        const cfg: SiteConfig = await cfgRes.json();
        setConfig(cfg);

        // 2. Fetch public menu data using the userId from config
        if (cfg.userId) {
          const [catRes, prodRes] = await Promise.all([
            fetch(`/api/menu/public/categories?userId=${cfg.userId}`),
            fetch(`/api/menu/public/products?userId=${cfg.userId}`),
          ]);
          if (catRes.ok) setCategories(await catRes.json());
          if (prodRes.ok) {
            const prods: Product[] = await prodRes.json();
            setProducts(prods.filter((p) => p.available !== false));
          }
        }
      } catch (err: any) {
        setError(err.message || "Failed to load restaurant page.");
      } finally {
        setLoading(false);
      }
    };

    load();
  }, [subdomain]);

  const baseTheme = PALETTE_THEMES[config?.palette ?? "classic"];
  const theme = config?.primaryColor ? {
    ...baseTheme,
    accent: config.primaryColor,
    accentText: getContrastColor(config.primaryColor),
    badge: config.primaryColor + "15"
  } : baseTheme;
  const font = config?.fontFamily ?? "Inter";

  const filteredProducts = activeCategory === "all"
    ? products
    : products.filter((p) => p.categoryId === activeCategory);

  const featuredProducts = products.filter((p) => p.featured).slice(0, 3);

  const cartCount = cart.reduce((sum, i) => sum + i.qty, 0);
  const cartTotal = cart.reduce((sum, i) => sum + i.price * i.qty, 0);

  const addToCart = (product: Product) => {
    setCart((prev) => {
      const existing = prev.find((i) => i._id === product._id);
      if (existing) return prev.map((i) => i._id === product._id ? { ...i, qty: i.qty + 1 } : i);
      return [...prev, { ...product, qty: 1 }];
    });
  };

  const removeFromCart = (id: string) => {
    setCart((prev) => {
      const existing = prev.find((i) => i._id === id);
      if (existing && existing.qty > 1) return prev.map((i) => i._id === id ? { ...i, qty: i.qty - 1 } : i);
      return prev.filter((i) => i._id !== id);
    });
  };

  if (loading) {
    return (
      <div style={{ background: "#FAF9F5" }} className="min-h-screen flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="w-12 h-12 border-4 border-t-transparent rounded-full animate-spin mx-auto" style={{ borderColor: "#1B4235", borderTopColor: "transparent" }} />
          <p className="text-sm font-medium" style={{ color: "#7A8A85" }}>Loading restaurant...</p>
        </div>
      </div>
    );
  }

  if (error || !config) {
    return (
      <div style={{ background: "#FAF9F5" }} className="min-h-screen flex items-center justify-center px-6">
        <div className="text-center max-w-sm space-y-4">
          <div className="w-16 h-16 rounded-2xl bg-red-50 flex items-center justify-center mx-auto">
            <X className="w-8 h-8 text-red-400" />
          </div>
          <h1 className="font-serif text-2xl font-semibold text-[#1B4235]">Restaurant Not Found</h1>
          <p className="text-sm text-[#7A8A85] leading-relaxed">{error}</p>
        </div>
      </div>
    );
  }

  const imgUrl = (img: string) =>
    img?.startsWith("http") ? img : `https://images.unsplash.com/${img}?auto=format&fit=crop&w=600&q=80`;

  return (
    <div style={{ background: theme.bg, color: theme.text, fontFamily: font }} className="min-h-screen">

      {/* Sticky Navbar */}
      <header
        style={{
          background: scrolled ? theme.header + "F5" : "transparent",
          borderBottom: scrolled ? `1px solid ${theme.border}` : "1px solid transparent",
          backdropFilter: scrolled ? "blur(12px)" : "none",
          transition: "all 0.3s ease",
        }}
        className="fixed top-0 left-0 right-0 z-50 px-6 md:px-12 h-16 flex items-center justify-between"
      >
        <div className="flex items-center gap-3">
          {isImageSrc(config.logoImg) ? (
            <img src={config.logoImg} alt="Logo" className="w-8 h-8 rounded-full object-cover" />
          ) : (
            <div
              className="w-8 h-8 rounded-full flex items-center justify-center font-serif text-xs font-bold"
              style={{
                backgroundColor: theme.accent,
                color: theme.accentText
              }}
            >
              {config.logoImg && config.logoImg.trim() !== "null" && config.logoImg.trim() !== "undefined"
                ? config.logoImg
                : (config.metaTitle?.split("|")[0]?.trim() || "Restaurant").slice(0, 1)}
            </div>
          )}
          <span className="font-serif text-lg font-bold tracking-wide" style={{ color: scrolled ? theme.text : "#FFFFFF" }}>
            {config.metaTitle?.split("|")[0]?.trim() || "Restaurant"}
          </span>
        </div>
        <nav className="hidden md:flex items-center gap-8">
          {["Menu", "About", "Contact"].map((item) => (
            <button
              key={item}
              onClick={() => item === "Menu" && menuRef.current?.scrollIntoView({ behavior: "smooth" })}
              className="text-sm font-medium transition-colors cursor-pointer"
              style={{ color: scrolled ? theme.muted : "rgba(255,255,255,0.85)" }}
            >
              {item}
            </button>
          ))}
        </nav>
        <button
          onClick={() => setCartOpen(true)}
          className="relative flex items-center gap-2 px-4 py-2 rounded-full text-sm font-semibold transition-all cursor-pointer"
          style={{ background: theme.accent, color: theme.accentText }}
        >
          <ShoppingBag className="w-4 h-4" />
          <span>Order</span>
          {cartCount > 0 && (
            <span className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-red-500 text-white text-[10px] font-bold flex items-center justify-center">
              {cartCount}
            </span>
          )}
        </button>
      </header>

      {/* Hero */}
      <section className="relative h-[70vh] min-h-[500px] flex items-end overflow-hidden">
        <div className="absolute inset-0">
          <img
            src={config.coverImg || "https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=1600&q=80"}
            alt="Restaurant cover"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0" style={{ background: "linear-gradient(to top, rgba(0,0,0,0.85) 0%, rgba(0,0,0,0.3) 50%, transparent 100%)" }} />
        </div>
        <div className="relative z-10 px-6 md:px-16 pb-16 max-w-4xl">
          <div className="flex items-center gap-2 mb-4">
            <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
            <span className="text-white/70 text-xs font-medium uppercase tracking-wider">Now Open</span>
          </div>
          <h1 className="font-serif text-4xl md:text-6xl font-bold text-white leading-tight mb-4 drop-shadow-lg"
            style={{ fontFamily: font }}>
            {config.heroTitle}
          </h1>
          <p className="text-white/75 text-lg md:text-xl max-w-2xl leading-relaxed mb-8">
            {config.heroSubtitle}
          </p>
          <div className="flex flex-wrap gap-4">
            <button
              onClick={() => menuRef.current?.scrollIntoView({ behavior: "smooth" })}
              className="flex items-center gap-2 px-7 py-3.5 rounded-full text-sm font-semibold transition-all hover:scale-105 cursor-pointer shadow-xl"
              style={{ background: theme.accent, color: theme.accentText }}
            >
              View Menu <ArrowRight className="w-4 h-4" />
            </button>
            <div className="flex items-center gap-2 px-4 py-3 rounded-full bg-white/15 backdrop-blur-md border border-white/20">
              <Star className="w-4 h-4 text-yellow-400 fill-yellow-400" />
              <span className="text-white text-sm font-semibold">4.8</span>
              <span className="text-white/60 text-xs">· 240+ reviews</span>
            </div>
          </div>
        </div>
      </section>

      {/* Info Bar */}
      <div style={{ background: theme.header, borderBottom: `1px solid ${theme.border}` }}
        className="px-6 md:px-12 py-3 flex flex-wrap items-center gap-6">
        <div className="flex items-center gap-2 text-sm" style={{ color: theme.muted }}>
          <MapPin className="w-4 h-4" />
          <span>123 Food Street, London</span>
        </div>
        <div className="flex items-center gap-2 text-sm" style={{ color: theme.muted }}>
          <Clock className="w-4 h-4" />
          <span>Mon–Sun · 09:00 – 22:00</span>
        </div>
        <div className="flex items-center gap-2 text-sm" style={{ color: theme.muted }}>
          <Phone className="w-4 h-4" />
          <span>+44 20 1234 5678</span>
        </div>
      </div>

      {/* Featured Items */}
      {featuredProducts.length > 0 && (
        <section className="px-6 md:px-12 py-12">
          <h2 className="font-serif text-2xl font-semibold mb-6" style={{ color: theme.text }}>
            Chef's Picks
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {featuredProducts.map((item) => (
              <div
                key={item._id}
                className="rounded-2xl overflow-hidden shadow-md hover:shadow-xl transition-all duration-300 hover:-translate-y-1 group"
                style={{ background: theme.surface, border: `1px solid ${theme.border}` }}
              >
                <div className="h-48 overflow-hidden relative">
                  <img
                    src={imgUrl(item.img)}
                    alt={item.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute top-3 left-3">
                    <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-1 rounded-full"
                      style={{ background: theme.badge, color: theme.accent }}>
                      Featured
                    </span>
                  </div>
                </div>
                <div className="p-4">
                  <h3 className="font-semibold text-base mb-1" style={{ color: theme.text, fontFamily: font }}>{item.name}</h3>
                  <p className="text-xs mb-3 line-clamp-2 leading-relaxed" style={{ color: theme.muted }}>{item.desc}</p>
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-lg" style={{ color: theme.accent }}>£{item.price.toFixed(2)}</span>
                    <button
                      onClick={() => addToCart(item)}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold transition-all hover:scale-105 cursor-pointer"
                      style={{ background: theme.accent, color: theme.accentText }}
                    >
                      <Plus className="w-3.5 h-3.5" /> Add
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Full Menu */}
      <section ref={menuRef} className="px-6 md:px-12 py-12">
        <h2 className="font-serif text-2xl font-semibold mb-6" style={{ color: theme.text }}>
          Our Menu
        </h2>

        {/* Category Tabs */}
        <div className="flex gap-2 flex-wrap mb-8">
          <button
            onClick={() => setActiveCategory("all")}
            className="px-4 py-2 rounded-full text-sm font-semibold transition-all cursor-pointer"
            style={activeCategory === "all"
              ? { background: theme.accent, color: theme.accentText }
              : { background: theme.surface, color: theme.muted, border: `1px solid ${theme.border}` }}
          >
            All Items
          </button>
          {categories.map((cat) => (
            <button
              key={cat._id}
              onClick={() => setActiveCategory(cat._id)}
              className="px-4 py-2 rounded-full text-sm font-semibold transition-all cursor-pointer"
              style={activeCategory === cat._id
                ? { background: theme.accent, color: theme.accentText }
                : { background: theme.surface, color: theme.muted, border: `1px solid ${theme.border}` }}
            >
              {cat.name}
            </button>
          ))}
        </div>

        {filteredProducts.length === 0 ? (
          <div className="text-center py-20" style={{ color: theme.muted }}>
            <ShoppingBag className="w-12 h-12 mx-auto mb-4 opacity-30" />
            <p className="font-medium">No items in this category</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredProducts.map((item) => (
              <div
                key={item._id}
                className="flex gap-4 rounded-2xl p-4 hover:shadow-md transition-all duration-200"
                style={{ background: theme.surface, border: `1px solid ${theme.border}` }}
              >
                <img
                  src={imgUrl(item.img)}
                  alt={item.name}
                  className="w-20 h-20 rounded-xl object-cover flex-shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold text-sm mb-1 truncate" style={{ color: theme.text, fontFamily: font }}>{item.name}</h3>
                  <p className="text-xs line-clamp-2 mb-3 leading-relaxed" style={{ color: theme.muted }}>{item.desc}</p>
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-base" style={{ color: theme.accent }}>£{item.price.toFixed(2)}</span>
                    <button
                      onClick={() => addToCart(item)}
                      className="w-7 h-7 rounded-full flex items-center justify-center transition-all hover:scale-110 cursor-pointer"
                      style={{ background: theme.accent, color: theme.accentText }}
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Footer */}
      <footer className="mt-16 px-6 md:px-12 py-10 border-t" style={{ background: theme.header, borderColor: theme.border }}>
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-3">
            {isImageSrc(config.logoImg) ? (
              <img src={config.logoImg} alt="Logo" className="w-7 h-7 rounded-full object-cover" />
            ) : (
              <div
                className="w-7 h-7 rounded-full flex items-center justify-center font-serif text-[10px] font-bold"
                style={{
                  backgroundColor: theme.accent,
                  color: theme.accentText
                }}
              >
                {config.logoImg && config.logoImg.trim() !== "null" && config.logoImg.trim() !== "undefined"
                  ? config.logoImg
                  : (config.metaTitle?.split("|")[0]?.trim() || "Restaurant").slice(0, 1)}
              </div>
            )}
            <span className="font-serif text-lg font-bold" style={{ color: theme.text }}>
              {config.metaTitle?.split("|")[0]?.trim() || "Restaurant"}
            </span>
          </div>
          <p className="text-xs" style={{ color: theme.muted }}>
            © {new Date().getFullYear()} · Powered by <span className="font-semibold">247Food</span>
          </p>
        </div>
      </footer>

      {/* Cart Slide-Over */}
      {cartOpen && (
        <>
          <div className="fixed inset-0 bg-black/40 z-50" onClick={() => setCartOpen(false)} />
          <div
            className="fixed right-0 top-0 bottom-0 z-50 w-full max-w-sm shadow-2xl flex flex-col"
            style={{ background: theme.surface }}
          >
            <div className="flex items-center justify-between px-5 py-4 border-b" style={{ borderColor: theme.border }}>
              <h2 className="font-serif text-lg font-semibold" style={{ color: theme.text }}>Your Order</h2>
              <button onClick={() => setCartOpen(false)} className="cursor-pointer" style={{ color: theme.muted }}>
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4">
              {cart.length === 0 ? (
                <div className="text-center py-16" style={{ color: theme.muted }}>
                  <ShoppingBag className="w-10 h-10 mx-auto mb-3 opacity-30" />
                  <p className="text-sm font-medium">Your cart is empty</p>
                </div>
              ) : cart.map((item) => (
                <div key={item._id} className="flex items-center gap-3">
                  <img src={imgUrl(item.img)} alt={item.name} className="w-14 h-14 rounded-xl object-cover flex-shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-sm truncate" style={{ color: theme.text }}>{item.name}</p>
                    <p className="text-sm font-bold mt-0.5" style={{ color: theme.accent }}>£{(item.price * item.qty).toFixed(2)}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button onClick={() => removeFromCart(item._id)} className="w-7 h-7 rounded-full border flex items-center justify-center cursor-pointer" style={{ borderColor: theme.border, color: theme.muted }}>
                      <Minus className="w-3 h-3" />
                    </button>
                    <span className="w-5 text-center text-sm font-semibold" style={{ color: theme.text }}>{item.qty}</span>
                    <button onClick={() => addToCart(item)} className="w-7 h-7 rounded-full flex items-center justify-center cursor-pointer" style={{ background: theme.accent, color: theme.accentText }}>
                      <Plus className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {cart.length > 0 && (
              <div className="px-5 py-5 border-t space-y-3" style={{ borderColor: theme.border }}>
                <div className="flex items-center justify-between">
                  <span className="text-sm" style={{ color: theme.muted }}>Subtotal</span>
                  <span className="font-bold text-lg" style={{ color: theme.text }}>£{cartTotal.toFixed(2)}</span>
                </div>
                <button
                  className="w-full py-3.5 rounded-2xl font-semibold text-sm flex items-center justify-center gap-2 transition-all hover:opacity-90 cursor-pointer"
                  style={{ background: theme.accent, color: theme.accentText }}
                  onClick={() => alert("Online ordering integration coming soon!")}
                >
                  Place Order <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}

export default function SitePage() {
  return (
    <Suspense fallback={
      <div style={{ background: "#FAF9F5" }} className="min-h-screen flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="w-12 h-12 border-4 border-t-transparent rounded-full animate-spin mx-auto" style={{ borderColor: "#1B4235", borderTopColor: "transparent" }} />
          <p className="text-sm font-medium" style={{ color: "#7A8A85" }}>Loading restaurant...</p>
        </div>
      </div>
    }>
      <SitePageContent />
    </Suspense>
  );
}
