"use client";

import React, { useState, useEffect } from "react";
import { useParams, usePathname, useRouter } from "next/navigation";
import Link from "next/link";
import {
  ShoppingBag, User, LogOut, Phone, MapPin, Mail, X, Plus, Minus, Check,
  CornerDownRight, Copy, Landmark, CreditCard, Truck, MessageSquare, Star, Lock, Menu
} from "lucide-react";
import { StorefrontProvider, useStorefront, palettes } from "./StorefrontContext";
import GoogleLoginButton from "../../components/GoogleLoginButton";
import TemplateOneShell from "../../components/storefront/templates/templateone/TemplateOneShell";
import FrameViewportGuard from "../../components/storefront/FrameViewportGuard";
import { getGoogleMapsDirectionsUrl } from "../../components/storefront/MerchantLocationMap";

const isImageSrc = (src: string) => {
  if (!src) return false;
  const s = src.trim();
  if (s === "null" || s === "undefined" || s === "") return false;
  return s.startsWith("http://") || s.startsWith("https://") || s.startsWith("data:image/") || s.startsWith("/");
};

interface LayoutContentProps {
  children: React.ReactNode;
}

const LayoutContent: React.FC<LayoutContentProps> = ({ children }) => {
  const {
    slug,
    config,
    paymentSettings,
    googleReviewUrl,
    setReviews,
    cart,
    cartOpen,
    setCartOpen,
    authOpen,
    setAuthOpen,
    authMode,
    setAuthMode,
    authName,
    setAuthName,
    authEmail,
    setAuthEmail,
    authPassword,
    setAuthPassword,
    authPhone,
    setAuthPhone,
    authAddress,
    setAuthAddress,
    authDob,
    setAuthDob,
    authError,
    authLoading,
    handleAuthSubmit,
    handleGoogleLogin,
    handleSignOut,
    customer,
    checkoutOpen,
    setCheckoutOpen,
    deliveryAddress,
    setDeliveryAddress,
    deliveryPhone,
    setDeliveryPhone,
    deliveryNote,
    setDeliveryNote,
    paymentMethod,
    setPaymentMethod,
    copiedBank,
    setCopiedBank,
    checkoutLoading,
    orderPlacedNum,
    setOrderPlacedNum,
    handleCheckoutSubmit,
    isRecurring,
    setIsRecurring,
    recurringFrequency,
    recurringStartDate,
    recurringDeliveryTime,
    cartCount,
    cartTotal,
    finalTotal,
    deliveryFee,
    totalDiscount,
    appliedCoupon,
    couponCode,
    setCouponCode,
    couponError,
    couponSuccess,
    handleApplyCoupon,
    handleRemoveCoupon,
    addToCart,
    removeFromCart,
    selectedTheme,
    loading,
    error,
    reviewModalOpen,
    setReviewModalOpen,
    reviewRating,
    setReviewRating,
    reviewName,
    setReviewName,
    reviewEmail,
    setReviewEmail,
    reviewComment,
    setReviewComment,
    reviewSubmitting,
    reviewMessage,
    reviewError,
    handleReviewSubmit,
    ordersOpen,
    setOrdersOpen,
    myOrders,
    ordersLoading,
    fetchMyOrdersList,
    hasFreeDelivery,
    bestAutoPromo,
    maxAutoDiscount,
    couponDiscount,
    STANDARD_DELIVERY_FEE,
    currencySymbol,
    merchantIsPremium,
    flashDeals,
    showWelcomeOffer,
    showWinBack,
    showBirthdayBanner,
    showAbandonedCartReminder,
    dismissWelcomeOffer,
    dismissWinBack,
    dismissBirthdayBanner,
    dismissAbandonedCart,
    categories,
    products,
    bundleDiscount,
  } = useStorefront();

  const pathname = usePathname();
  const router = useRouter();

  // Google Review Modal States & Handlers
  const [googleReviewModalOpen, setGoogleReviewModalOpen] = useState(false);
  const [googleRating, setGoogleRating] = useState(5);
  const [googleName, setGoogleName] = useState("");
  const [googleEmail, setGoogleEmail] = useState("");
  const [googleComment, setGoogleComment] = useState("");
  const [googleSubmitting, setGoogleSubmitting] = useState(false);
  const [googleSuccessMsg, setGoogleSuccessMsg] = useState("");
  const [googleErrorMsg, setGoogleErrorMsg] = useState("");

  useEffect(() => {
    if (customer) {
      if (customer.name) setGoogleName(customer.name);
      if (customer.email) setGoogleEmail(customer.email);
    }
  }, [customer]);

  const handleGoogleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!googleName.trim() || !googleEmail.trim() || !googleComment.trim()) {
      setGoogleErrorMsg("Please fill out all review fields.");
      return;
    }
    if (!config?.userId) {
      setGoogleErrorMsg("Merchant configuration missing.");
      return;
    }
    setGoogleSubmitting(true);
    setGoogleErrorMsg("");
    setGoogleSuccessMsg("");
    try {
      const res = await fetch("/api/reviews/public", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          rating: googleRating,
          customerName: googleName,
          customerEmail: googleEmail,
          comment: googleComment,
          merchantId: config.userId,
          customerId: customer?._id || undefined,
        }),
      });

      if (res.ok) {
        const newRev = await res.json();
        if (setReviews) setReviews((prev) => [newRev, ...prev]);
      }

      setGoogleSuccessMsg("Thank you! Opening official Google Review page...");
      const targetUrl = googleReviewUrl?.trim() || "https://search.google.com/local/writereview?placeid=ChIJN1t_tDeuEmsRUsoyG83frY4";
      window.open(targetUrl, "_blank");

      setTimeout(() => {
        setGoogleReviewModalOpen(false);
        setGoogleSuccessMsg("");
        setGoogleComment("");
      }, 3500);
    } catch (err: any) {
      setGoogleErrorMsg(err.message || "Failed to submit review.");
    } finally {
      setGoogleSubmitting(false);
    }
  };

  // If a merchant is logged in, redirect away from storefront website to /dashboard
  useEffect(() => {
    if (typeof window !== "undefined") {
      const merchantToken = localStorage.getItem("jwt_token");
      if (merchantToken) {
        const role = localStorage.getItem("user_role");
        const redirectPath = role === "PlatformAdmin" ? "/dashboard/platform-admin" : "/dashboard";
        router.replace(redirectPath);
      }
    }
  }, [router]);

  // Dynamic Smart Upselling suggestions based on merchant product categories (Premium only)
  const categoriesInCart = new Set(cart.map(item => item.categoryId));
  const upsellCategories = merchantIsPremium ? categories.filter(cat => {
    const hasProducts = products.some(p => p.categoryId === cat._id);
    const notInCart = !categoriesInCart.has(cat._id);
    return hasProducts && notInCart;
  }) : [];

  const upsellSuggestions = upsellCategories.slice(0, 2).map(cat => {
    const product = products.find(p => p.categoryId === cat._id);
    return {
      categoryName: cat.name,
      product: product
    };
  }).filter(item => item.product !== undefined) as { categoryName: string; product: any }[];

  // Scroll tracking for header style
  const [scrolled, setScrolled] = useState(false);
  const [copiedRef, setCopiedRef] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Dynamic Head sync for PWA manifest & apple title on client-side route transitions
  useEffect(() => {
    if (typeof document === "undefined" || !slug) return;
    
    // Update or insert manifest link
    let manifestLink = document.querySelector('link[rel="manifest"]') as HTMLLinkElement | null;
    const dynamicManifestUrl = `/api/website/public/manifest?slug=${slug}`;
    if (manifestLink) {
      manifestLink.href = dynamicManifestUrl;
    } else {
      manifestLink = document.createElement("link");
      manifestLink.rel = "manifest";
      manifestLink.href = dynamicManifestUrl;
      document.head.appendChild(manifestLink);
    }
  }, [slug]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#FAF9F5] flex items-center justify-center font-sans text-[#1A3B32]">
        <div className="space-y-4 text-center">
          <div className="w-10 h-10 border-4 border-[#1A3B32] border-t-transparent rounded-full animate-spin mx-auto"></div>
          <p className="text-xs font-bold uppercase tracking-wider opacity-60">Preparing Dining Experience...</p>
        </div>
      </div>
    );
  }

  if (error || !config) {
    return (
      <div className="min-h-screen bg-[#FAF9F5] flex items-center justify-center font-sans text-red-700">
        <div className="text-center space-y-2">
          <h2 className="text-2xl font-serif font-bold">Menu Setup Error</h2>
          <p className="text-sm opacity-80">{error || "Restaurant metadata not found."}</p>
        </div>
      </div>
    );
  }

  const restaurantName = paymentSettings?.businessName || config.metaTitle?.split("|")[0]?.trim() || config.slug || "Tasty Bites";

  const isLinkActive = (path: string) => {
    if (path === "") return pathname === `/${slug}`;
    return pathname === `/${slug}/${path}`;
  };

  const selectedFont = config.fontFamily || "Inter";
  const isTemplateOne = config.template === "templateone";

  return (
    <div
      style={{
        backgroundColor: selectedTheme.bg,
        color: selectedTheme.textForest,
        fontFamily: isTemplateOne
          ? '"Plus Jakarta Sans", system-ui, sans-serif'
          : `${selectedFont}, sans-serif`,
      }}
      className="min-h-dvh flex flex-col font-sans selection:bg-[#EAA542] selection:text-white transition-colors duration-300"
    >
      {/* Mobile Frameset Viewport Recovery Guard */}
      <FrameViewportGuard restaurantName={restaurantName} />
      {/* Dynamic Font Loader Link */}
      <link
        rel="stylesheet"
        href={`https://fonts.googleapis.com/css2?family=${selectedFont.replace(" ", "+")}:wght@300;400;500;600;700&display=swap`}
      />

      {/* Dynamic PWA Manifest */}
      <link
        rel="manifest"
        href={`/api/website/public/manifest?slug=${slug}`}
      />

      {/* ═══ PREMIUM CAMPAIGN BANNERS ═══ */}

      {/* Flash Deal Countdown Banner */}
      {merchantIsPremium && flashDeals.length > 0 && (() => {
        const deal = flashDeals[0];
        const endsAt = new Date(deal.endsAt).getTime();
        const now = Date.now();
        const diff = Math.max(0, endsAt - now);
        const hours = Math.floor(diff / (1000 * 60 * 60));
        const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
        return (
          <div style={{ background: `linear-gradient(135deg, ${selectedTheme.accent}, #E74C3C)` }} className="relative z-50 text-white px-4 py-3 flex items-center justify-center gap-3 text-xs font-bold shadow-lg">
            <span className="animate-pulse text-lg">⚡</span>
            <span className="uppercase tracking-wider">{deal.title}</span>
            <span className="bg-white/20 backdrop-blur-sm px-2.5 py-1 rounded-full text-[10px] font-extrabold">
              {deal.discountValue.includes("%") ? deal.discountValue : `${currencySymbol}${deal.discountValue}`} OFF
            </span>
            <span className="bg-black/20 px-2.5 py-1 rounded-full text-[10px] font-mono">
              {hours}h {minutes}m left
            </span>
            {deal.couponCode && (
              <span className="border border-white/40 px-2 py-0.5 rounded text-[10px] font-mono tracking-widest">
                Code: {deal.couponCode}
              </span>
            )}
          </div>
        );
      })()}

      {/* Welcome Offer Popup */}
      {showWelcomeOffer && (
        <div className="fixed inset-0 z-[60] bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in">
          <div style={{ backgroundColor: selectedTheme.cardBg, borderColor: selectedTheme.border }} className="border rounded-3xl p-8 max-w-md w-full shadow-2xl space-y-5 relative">
            <button onClick={dismissWelcomeOffer} className="absolute top-4 right-4 w-8 h-8 rounded-full bg-black/5 hover:bg-black/10 flex items-center justify-center text-lg cursor-pointer transition-colors">×</button>
            <div className="text-center space-y-3">
              <div className="text-5xl">🎁</div>
              <h3 style={{ color: selectedTheme.textForest }} className="font-serif text-2xl font-bold">Welcome!</h3>
              <p style={{ color: selectedTheme.textMuted }} className="text-xs leading-relaxed">
                Thanks for joining us! As a special welcome, enjoy <strong className="font-extrabold">10% off</strong> your first order.
              </p>
              <div style={{ backgroundColor: selectedTheme.tagBg, color: selectedTheme.textForest }} className="inline-block px-6 py-2.5 rounded-xl text-sm font-mono font-extrabold tracking-widest border border-dashed" onClick={() => { navigator.clipboard.writeText("WELCOME10"); }}>
                WELCOME10
              </div>
              <p style={{ color: selectedTheme.textMuted }} className="text-[10px]">Tap the code to copy · Apply at checkout</p>
            </div>
            <button onClick={dismissWelcomeOffer} style={{ backgroundColor: selectedTheme.buttonBg, color: selectedTheme.buttonText }} className="w-full py-3 rounded-xl text-xs font-bold uppercase tracking-wider hover:opacity-90 transition-all cursor-pointer shadow-sm">
              Start Shopping 🛍️
            </button>
          </div>
        </div>
      )}

      {/* Win-back Banner */}
      {showWinBack && (
        <div style={{ backgroundColor: selectedTheme.accent + "15", borderColor: selectedTheme.accent + "30" }} className="relative z-50 border-b px-4 py-3 flex items-center justify-center gap-3">
          <span className="text-lg">💛</span>
          <span style={{ color: selectedTheme.textForest }} className="text-xs font-bold">We miss you! Come back and get <strong>15% off</strong> with code <span className="font-mono bg-white/60 px-1.5 py-0.5 rounded text-[10px]">MISSYOU15</span></span>
          <button onClick={dismissWinBack} className="ml-2 w-6 h-6 rounded-full bg-black/5 hover:bg-black/10 flex items-center justify-center text-xs cursor-pointer transition-colors">×</button>
        </div>
      )}

      {/* Birthday Banner */}
      {showBirthdayBanner && (
        <div style={{ background: `linear-gradient(135deg, #FF6B9D20, #C44BFF20)`, borderColor: "#FF6B9D30" }} className="relative z-50 border-b px-4 py-3 flex items-center justify-center gap-3">
          <span className="text-lg animate-bounce">🎂</span>
          <span style={{ color: selectedTheme.textForest }} className="text-xs font-bold">Happy Birthday! 🎈 Treat yourself today with <strong>20% off</strong> — code <span className="font-mono bg-white/60 px-1.5 py-0.5 rounded text-[10px]">HBD20</span></span>
          <button onClick={dismissBirthdayBanner} className="ml-2 w-6 h-6 rounded-full bg-black/5 hover:bg-black/10 flex items-center justify-center text-xs cursor-pointer transition-colors">×</button>
        </div>
      )}

      {/* Abandoned Cart Reminder (bottom toast) */}
      {showAbandonedCartReminder && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[55] animate-slide-up">
          <div style={{ backgroundColor: selectedTheme.cardBg, borderColor: selectedTheme.border }} className="border rounded-2xl px-6 py-4 shadow-2xl flex items-center gap-4 max-w-md">
            <span className="text-3xl">🛒</span>
            <div className="flex-1">
              <p style={{ color: selectedTheme.textForest }} className="text-xs font-bold">You left items in your cart!</p>
              <p style={{ color: selectedTheme.textMuted }} className="text-[10px] mt-0.5">Complete your order now — use code <span className="font-mono font-bold">FINISH5</span> for 5% off.</p>
            </div>
            <button onClick={dismissAbandonedCart} className="w-6 h-6 rounded-full bg-black/5 hover:bg-black/10 flex items-center justify-center text-xs cursor-pointer shrink-0">×</button>
          </div>
        </div>
      )}

      {/* --- SHELL: TEMPLATE ONE OR CLASSIC --- */}
      {isTemplateOne ? (
        <TemplateOneShell>{children}</TemplateOneShell>
      ) : (
        <>
      {/* --- HEADER --- */}
      <header
        style={{
          backgroundColor: scrolled ? selectedTheme.headerBg : "transparent",
          borderColor: scrolled ? selectedTheme.border : "transparent"
        }}
        className={`fixed top-0 left-0 right-0 z-40 transition-all duration-300 border-b px-6 md:px-16 py-4 flex items-center justify-between ${
          scrolled ? "shadow-sm backdrop-blur-md" : ""
        }`}
      >
        <div className="flex items-center gap-3">
          {isImageSrc(config.logoImg) ? (
            <img src={config.logoImg} alt="Logo" className="w-9 h-9 rounded-full object-cover border border-[#E1DDD0]" />
          ) : (
            <div
              style={{ backgroundColor: selectedTheme.buttonBg, color: selectedTheme.buttonText }}
              className="w-9 h-9 rounded-full flex items-center justify-center font-serif text-sm font-bold"
            >
              {config.logoImg && config.logoImg.trim() !== "null" && config.logoImg.trim() !== "undefined"
                ? config.logoImg
                : restaurantName.slice(0, 1)}
            </div>
          )}
          <span style={{ color: selectedTheme.textForest }} className="font-serif text-xl font-bold tracking-tight">
            {restaurantName}
          </span>
        </div>

        <nav className="hidden md:flex items-center gap-8 font-medium text-sm">
          {[
            { label: "Home", path: "" },
            { label: "Menu", path: "menu" },
            { label: "Book a Table", path: "book" },
            { label: "About", path: "about" },
            { label: "Contact", path: "contact" }
          ].map((item) => (
            <Link
              key={item.label}
              href={`/${slug}/${item.path}`}
              style={{
                color: isLinkActive(item.path) 
                  ? selectedTheme.accent 
                  : `${selectedTheme.textForest}CC`
              }}
              className="hover:opacity-100 transition-opacity font-semibold relative py-1"
            >
              {item.label}
              {isLinkActive(item.path) && (
                <span
                  style={{ backgroundColor: selectedTheme.accent }}
                  className="absolute bottom-0 left-0 right-0 h-0.5 rounded-full"
                />
              )}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-4">
          <div className="hidden md:flex items-center gap-2">
            {customer ? (
              <div className="flex items-center gap-2">
                {(customer.loyaltyPoints > 0 || customer.walletBalance > 0) && (
                  <div
                    style={{ backgroundColor: selectedTheme.tagBg, borderColor: selectedTheme.border }}
                    className="hidden sm:flex items-center gap-2.5 px-3 py-1.5 rounded-full border shadow-xs text-[10px] font-bold"
                  >
                    {customer.loyaltyPoints > 0 && (
                      <span className="text-amber-500 flex items-center gap-0.5" title="Accumulated loyalty points">
                        ⭐ {customer.loyaltyPoints} pts
                      </span>
                    )}
                    {customer.loyaltyPoints > 0 && customer.walletBalance > 0 && (
                      <span className="w-px h-3 bg-gray-300" />
                    )}
                    {customer.walletBalance > 0 && (
                      <span className="text-emerald-600" title="Store wallet cashback balance">
                        💳 {currencySymbol}{customer.walletBalance.toFixed(2)}
                      </span>
                    )}
                  </div>
                )}
                <button
                  onClick={() => { setOrdersOpen(true); fetchMyOrdersList(); }}
                  style={{ backgroundColor: selectedTheme.tagBg, color: selectedTheme.textForest, borderColor: selectedTheme.border }}
                  className="text-xs font-bold hover:opacity-85 transition-opacity cursor-pointer flex items-center gap-1.5 px-3 py-1.5 rounded-full border shadow-sm"
                >
                  📦 My Orders
                </button>
                <div
                  style={{ backgroundColor: selectedTheme.tagBg, borderColor: selectedTheme.border }}
                  className="flex items-center gap-2 px-3.5 py-1.5 rounded-full border"
                >
                  <User style={{ color: selectedTheme.textForest }} className="w-4 h-4" />
                  <span className="text-xs font-semibold max-w-[80px] truncate">{customer.name}</span>
                  <button
                    onClick={handleSignOut}
                    title="Sign Out"
                    className="text-[#7A8A85] hover:text-red-500 cursor-pointer ml-1"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ) : (
              <button
                onClick={() => { setAuthMode("login"); setAuthOpen(true); }}
                style={{ color: selectedTheme.textForest }}
                className="text-xs font-bold hover:opacity-75 transition-opacity cursor-pointer flex items-center gap-1.5"
              >
                <User className="w-4 h-4" /> Log In
              </button>
            )}
          </div>

          {/* Header Quick Install Button */}
          <button
            onClick={() => window.dispatchEvent(new CustomEvent("trigger-pwa-install"))}
            style={{
              backgroundColor: `${selectedTheme.accent}15`,
              color: selectedTheme.accent,
              borderColor: `${selectedTheme.accent}40`,
            }}
            className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-xs font-bold hover:opacity-85 transition-opacity cursor-pointer shadow-2xs"
            title={`Install ${restaurantName} App`}
          >
            <span>📱</span>
            <span>Install App</span>
          </button>

          <button
            onClick={() => setCartOpen(true)}
            style={{ color: selectedTheme.textForest }}
            className="text-xs font-bold hover:opacity-75 transition-opacity cursor-pointer flex items-center gap-1.5 relative"
          >
            <div className="relative">
              <ShoppingBag className="w-5 h-5" />
              {cartCount > 0 && (
                <span
                  style={{ backgroundColor: selectedTheme.accent, color: "#FFFFFF" }}
                  className="absolute -top-2 -right-2 text-[9px] font-bold w-4.5 h-4.5 rounded-full flex items-center justify-center border border-white"
                >
                  {cartCount}
                </span>
              )}
            </div>
            <span className="hidden sm:inline">Cart ({cartCount})</span>
          </button>

          {/* Mobile Menu Toggle Button */}
          <button
            onClick={() => setMobileMenuOpen(prev => !prev)}
            style={{ color: selectedTheme.textForest }}
            className="md:hidden p-1.5 rounded-full hover:bg-black/5 cursor-pointer relative z-50 flex items-center justify-center"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </header>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-35 md:hidden flex flex-col pt-24 animate-fade-in" style={{ backgroundColor: selectedTheme.bg }}>
          <div className="flex-1 px-6 py-8 space-y-8 flex flex-col justify-between overflow-y-auto">
            <nav className="flex flex-col gap-6 font-serif text-2xl font-bold">
              {[
                { label: "Home", path: "" },
                { label: "Menu", path: "menu" },
                { label: "Book a Table", path: "book" },
                { label: "About", path: "about" },
                { label: "Contact", path: "contact" }
              ].map((item) => (
                <Link
                  key={item.label}
                  href={`/${slug}/${item.path}`}
                  onClick={() => setMobileMenuOpen(false)}
                  style={{
                    color: isLinkActive(item.path) 
                      ? selectedTheme.accent 
                      : selectedTheme.textForest
                  }}
                  className="transition-colors py-1 flex items-center justify-between border-b border-[#E1DDD0]/30"
                >
                  <span>{item.label}</span>
                  {isLinkActive(item.path) && <span style={{ color: selectedTheme.accent }} className="text-xl">·</span>}
                </Link>
              ))}
            </nav>

            {/* Install PWA Button in Mobile Drawer */}
            <button
              onClick={() => {
                setMobileMenuOpen(false);
                window.dispatchEvent(new CustomEvent("trigger-pwa-install"));
              }}
              style={{
                backgroundColor: `${selectedTheme.accent}15`,
                color: selectedTheme.accent,
                borderColor: `${selectedTheme.accent}40`,
              }}
              className="w-full py-3 px-4 rounded-2xl border font-bold text-xs flex items-center justify-center gap-2 hover:opacity-90 transition-all cursor-pointer shadow-xs my-2"
            >
              <span>📱</span>
              <span>Install {restaurantName} App</span>
            </button>

            <div className="space-y-6 border-t border-[#E1DDD0]/50 pt-8">
              {customer ? (
                <div className="space-y-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-black/5 flex items-center justify-center">
                      <User className="w-5 h-5" style={{ color: selectedTheme.textForest }} />
                    </div>
                    <div>
                      <p style={{ color: selectedTheme.textForest }} className="font-serif text-lg font-bold">{customer.name}</p>
                      <p style={{ color: selectedTheme.textMuted }} className="text-[10px]">{customer.email}</p>
                    </div>
                  </div>

                  {(customer.loyaltyPoints > 0 || customer.walletBalance > 0) && (
                    <div
                      style={{ backgroundColor: selectedTheme.tagBg, borderColor: selectedTheme.border }}
                      className="flex items-center justify-around p-3.5 rounded-2xl border text-xs font-bold"
                    >
                      {customer.loyaltyPoints > 0 && (
                        <span className="text-amber-500 flex items-center gap-1">
                          ⭐ {customer.loyaltyPoints} points
                        </span>
                      )}
                      {customer.loyaltyPoints > 0 && customer.walletBalance > 0 && (
                        <span className="w-px h-4 bg-[#E1DDD0]" />
                      )}
                      {customer.walletBalance > 0 && (
                        <span className="text-emerald-600 flex items-center gap-1">
                          💳 Wallet: {currencySymbol}{customer.walletBalance.toFixed(2)}
                        </span>
                      )}
                    </div>
                  )}

                  <div className="grid grid-cols-2 gap-3">
                    <button
                      onClick={() => { setMobileMenuOpen(false); setOrdersOpen(true); fetchMyOrdersList(); }}
                      style={{ backgroundColor: selectedTheme.tagBg, color: selectedTheme.textForest, borderColor: selectedTheme.border }}
                      className="py-3 rounded-xl border font-bold text-xs shadow-xs hover:opacity-85 transition-opacity cursor-pointer text-center"
                    >
                      📦 My Orders
                    </button>
                    <button
                      onClick={() => { setMobileMenuOpen(false); handleSignOut(); }}
                      className="py-3 rounded-xl bg-red-50 text-red-600 border border-red-100 font-bold text-xs hover:bg-red-100 transition-colors cursor-pointer text-center"
                    >
                      Logout
                    </button>
                  </div>
                </div>
              ) : (
                <button
                  onClick={() => { setMobileMenuOpen(false); setAuthMode("login"); setAuthOpen(true); }}
                  style={{ backgroundColor: selectedTheme.buttonBg, color: selectedTheme.buttonText }}
                  className="w-full py-4 rounded-2xl font-bold text-sm uppercase tracking-wider hover:opacity-90 transition-opacity cursor-pointer shadow-md text-center flex items-center justify-center gap-2"
                >
                  <User className="w-4 h-4" /> Log In / Sign Up
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* --- PAGE MAIN CONTENT --- */}
      <main className={`flex-1 pt-20 ${cartCount > 0 && pathname !== `/${slug}/checkout` ? "pb-24" : ""}`}>
        {children}
      </main>

      {/* --- FOOTER --- */}
      <footer style={{ backgroundColor: selectedTheme.footerBg, borderTopColor: selectedTheme.border }} className="border-t px-6 md:px-16 py-16">
        <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-12 text-sm mb-12">
          <div className="space-y-4">
            <h4 style={{ color: selectedTheme.textForest }} className="font-serif text-lg font-bold">Contact</h4>
            <ul style={{ color: selectedTheme.textMuted }} className="space-y-2">
              <li className="flex items-center gap-2">
                <Phone className="w-4 h-4 shrink-0" /> <span>{paymentSettings?.phone || "(000)-123-456"}</span>
              </li>
              <li className="flex items-start gap-2">
                <MapPin className="w-4 h-4 mt-0.5 shrink-0" />
                {paymentSettings?.address ? (
                  <a
                    href={getGoogleMapsDirectionsUrl(paymentSettings.address)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:underline"
                    title="Get directions in Google Maps"
                  >
                    <span>{paymentSettings.address}</span>
                    <span style={{ color: selectedTheme.accent }} className="block text-[11px] font-bold mt-0.5">
                      Get Directions →
                    </span>
                  </a>
                ) : (
                  <span>123 Food Street, Phoenix, AZ 85001</span>
                )}
              </li>
              <li className="flex items-center gap-2">
                <Mail className="w-4 h-4 shrink-0" /> <span>{paymentSettings?.email || "hello@tastybites.com"}</span>
              </li>
            </ul>
          </div>

          <div className="space-y-4">
            <h4 style={{ color: selectedTheme.textForest }} className="font-serif text-lg font-bold">Navigate</h4>
            <ul style={{ color: selectedTheme.textMuted }} className="space-y-2 font-medium">
              {[
                { label: "Home", path: "" },
                { label: "Menu", path: "menu" },
                { label: "About", path: "about" },
                { label: "Contact", path: "contact" }
              ].map((item) => (
                <li key={item.label}>
                  <Link
                    href={`/${slug}/${item.path}`}
                    className="hover:opacity-85 transition-opacity cursor-pointer text-left font-medium"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
              <li>
                <button
                  onClick={() => window.dispatchEvent(new CustomEvent("trigger-pwa-install"))}
                  style={{ color: selectedTheme.accent }}
                  className="hover:opacity-85 transition-opacity cursor-pointer text-left font-bold flex items-center gap-1.5"
                >
                  <span>📱</span> Install {restaurantName} App
                </button>
              </li>
            </ul>
          </div>

          <div className="space-y-4">
            <h4 style={{ color: selectedTheme.textForest }} className="font-serif text-lg font-bold">Menu Categories</h4>
            <ul style={{ color: selectedTheme.textMuted }} className="space-y-2">
              <li key="all-menu">
                <Link href={`/${slug}/menu`} className="hover:opacity-85 transition-opacity cursor-pointer text-left">
                  Full Selection
                </Link>
              </li>
              {["Breakfast", "Lunch", "Dinner"].map((item) => (
                <li key={item}>
                  <Link
                    href={`/${slug}/menu`}
                    className="hover:opacity-85 transition-opacity cursor-pointer text-left"
                  >
                    {item}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="space-y-4">
            <h4 style={{ color: selectedTheme.textForest }} className="font-serif text-lg font-bold">Follow Us</h4>
            <div className="flex gap-4">
              {["Facebook", "Instagram", "Twitter"].map((social) => (
                <a
                  key={social}
                  href="#"
                  style={{ color: selectedTheme.textMuted }}
                  className="hover:opacity-80 transition-opacity font-medium"
                >
                  {social}
                </a>
              ))}
            </div>
          </div>
        </div>

        <div style={{ borderColor: selectedTheme.border }} className="max-w-6xl mx-auto border-t pt-8 flex flex-col md:flex-row items-center justify-between text-xs text-[#7A8A85] gap-4">
          <p>© {new Date().getFullYear()} {restaurantName}. All rights reserved.</p>
          <div className="flex gap-6">
            <a href="#" className="hover:text-[#1A3B32]">Privacy Policy</a>
            <a href="#" className="hover:text-[#1A3B32]">Terms of Service</a>
          </div>
        </div>
      </footer>
        </>
      )}

      {/* --- CART SLIDER --- */}
      {cartOpen && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div className="fixed inset-0 bg-black/40 backdrop-blur-xs" onClick={() => setCartOpen(false)} />
          <div className="bg-[#FAF6EE] w-full max-w-md h-full relative z-10 shadow-2xl flex flex-col p-6 text-[#1A3B32]">
            <div className="flex items-center justify-between pb-6 border-b border-[#E1DDD0]">
              <div className="flex items-center gap-2">
                <ShoppingBag className="w-5 h-5 text-[#EAA542]" />
                <h3 className="font-serif text-xl font-bold">Your Order Cart</h3>
              </div>
              <button onClick={() => setCartOpen(false)} className="text-[#7A8A85] hover:text-[#1A3B32] cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto py-4 space-y-4">
              {cart.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center space-y-3 opacity-60">
                  <ShoppingBag className="w-12 h-12 text-[#7A8A85]" />
                  <p className="text-sm font-semibold">Your cart is empty.</p>
                </div>
              ) : (
                cart.map((item) => (
                  <div key={`${item._id}-${JSON.stringify(item.selectedOptions || [])}`} className="flex gap-3 bg-white p-3.5 rounded-2xl border border-[#E1DDD0]">
                    <div className="flex-1 min-w-0">
                      <span className="text-xs font-bold block truncate">{item.name}</span>
                      {item.selectedOptions && item.selectedOptions.length > 0 && (
                        <div className="text-[10px] text-[#7A8A85] mt-1 space-y-0.5">
                          {item.selectedOptions.map((opt, idx) => (
                            <span key={idx} className="block italic">• {opt}</span>
                          ))}
                        </div>
                      )}
                      <span className="text-[10px] text-[#7A8A85] block mt-1">{currencySymbol}{item.price.toFixed(2)} each</span>
                      <div className="flex items-center gap-2 mt-2">
                        <button
                          onClick={() => removeFromCart(item._id, item.selectedOptions)}
                          className="w-6 h-6 rounded-md bg-gray-100 flex items-center justify-center text-[#1A3B32] hover:bg-gray-200 cursor-pointer"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="text-xs font-bold w-4 text-center">{item.qty}</span>
                        <button
                          onClick={() => addToCart(item)}
                          className="w-6 h-6 rounded-md bg-gray-100 flex items-center justify-center text-[#1A3B32] hover:bg-gray-200 cursor-pointer"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                    <span className="text-xs font-bold text-right self-end">
                      {currencySymbol}{(item.price * item.qty).toFixed(2)}
                    </span>
                  </div>
                ))
              )}
            </div>

            {/* Smart Upsell suggestions & Bundle alerts */}
            {merchantIsPremium && cart.length > 0 && upsellSuggestions.length > 0 && (
              <div className="mx-6 mt-4 border-t border-[#E1DDD0]/60 pt-4 space-y-3 shrink-0">
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#EAA542] block">Smart Suggestions</span>
                <div className="space-y-2 max-h-[140px] overflow-y-auto pr-1">
                  {upsellSuggestions.map(({ categoryName, product }) => (
                    <div 
                      key={product._id} 
                      style={{ backgroundColor: selectedTheme.tagBg, borderColor: selectedTheme.border }}
                      className="border rounded-2xl p-3 flex items-center justify-between gap-3 text-xs shadow-xs animate-fade-in"
                    >
                      <div className="flex-1 min-w-0">
                        <span className="text-[9px] font-bold uppercase text-[#7A8A85] block mb-0.5">Add from {categoryName}</span>
                        <span style={{ color: selectedTheme.textForest }} className="font-bold block truncate">{product.name}</span>
                        <span style={{ color: selectedTheme.textMuted }} className="text-[10px] block">{currencySymbol}{product.price.toFixed(2)}</span>
                      </div>
                      <button
                        onClick={() => addToCart(product)}
                        style={{ backgroundColor: selectedTheme.buttonBg, color: selectedTheme.buttonText }}
                        className="px-3 py-1.5 rounded-xl font-bold text-[10px] hover:opacity-90 transition-opacity cursor-pointer shadow-xs whitespace-nowrap"
                      >
                        + Add
                      </button>
                    </div>
                  ))}
                </div>

                {new Set(cart.map(item => item.categoryId)).size === 1 && (
                  <div 
                    style={{ backgroundColor: `${selectedTheme.accent}10`, borderColor: selectedTheme.accent }}
                    className="border border-dashed rounded-2xl p-3 text-[10px] leading-relaxed text-[#1A3B32] flex items-center gap-2 animate-fade-in"
                  >
                    <span>🎁</span>
                    <span>
                      <strong>Bundle & Save:</strong> Add an item from <strong>{upsellSuggestions[0].categoryName}</strong> to unlock an automatic <strong>10% off</strong> bundle discount on your entire order!
                    </span>
                  </div>
                )}
              </div>
            )}

            {cart.length > 0 && (
              <div className="border-t border-[#E1DDD0] pt-6 space-y-4">
                <div className="space-y-1.5 text-xs text-[#7A8A85]">
                  <div className="flex justify-between">
                    <span>Subtotal:</span>
                    <span className="font-bold text-[#1A3B32]">{currencySymbol}{cartTotal.toFixed(2)}</span>
                  </div>
                  {bundleDiscount > 0 && (
                    <div className="flex justify-between text-emerald-700 font-medium">
                      <span>Bundle Discount (10%):</span>
                      <span className="font-bold">-{currencySymbol}{bundleDiscount.toFixed(2)}</span>
                    </div>
                  )}
                  {totalDiscount - bundleDiscount > 0 && (
                    <div className="flex justify-between text-emerald-700">
                      <span>Promotional Discount:</span>
                      <span className="font-bold">-{currencySymbol}{(totalDiscount - bundleDiscount).toFixed(2)}</span>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <span>Fulfillment (Delivery Fee):</span>
                    <span className="font-bold text-[#1A3B32]">{currencySymbol}{deliveryFee.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-sm text-[#1A3B32] font-serif font-bold pt-2 border-t border-[#E1DDD0]/50">
                    <span>Estimated Total:</span>
                    <span className="text-[#EAA542]">{currencySymbol}{finalTotal.toFixed(2)}</span>
                  </div>
                </div>

                <button
                  onClick={() => {
                    setCartOpen(false);
                    router.push(`/${slug}/checkout`);
                  }}
                  className="w-full py-4 rounded-2xl bg-[#EAA542] hover:bg-[#EAA542]/90 text-white font-bold text-sm uppercase tracking-wider transition-all shadow-md flex items-center justify-center gap-2 cursor-pointer"
                >
                  Proceed to Checkout 🚀
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* --- AUTH MODAL --- */}
      {authOpen && (
        <div className="fixed inset-0 z-55 flex items-center justify-center px-4">
          <div className="fixed inset-0 bg-black/40 backdrop-blur-xs" onClick={() => setAuthOpen(false)} />
          <div className="bg-[#FAF6EE] border border-[#E1DDD0] rounded-[2.5rem] w-full max-w-md p-8 relative z-10 shadow-2xl text-[#1A3B32]">
            <button onClick={() => setAuthOpen(false)} className="absolute top-6 right-6 text-[#7A8A85] hover:text-[#1A3B32] cursor-pointer">
              <X className="w-5 h-5" />
            </button>

            <h3 className="font-serif text-3xl font-bold mb-1">
              {authMode === "login" ? "Welcome Back" : "Create Account"}
            </h3>
            <p className="text-xs text-[#7A8A85] mb-6">
              {authMode === "login" ? "Log in to check out and track your orders." : "Sign up for quick checkout and order logs."}
            </p>

            <div className="mb-6">
              <GoogleLoginButton
                onSuccess={(cred) => handleGoogleLogin(cred)}
                text={authMode === "login" ? "Continue with Google" : "Sign up with Google"}
                enableOneTap={true}
              />
              <div className="relative flex py-4 items-center">
                <div className="flex-grow border-t border-[#E1DDD0]"></div>
                <span className="flex-shrink mx-3 text-[10px] uppercase font-bold text-[#7A8A85]">or with email</span>
                <div className="flex-grow border-t border-[#E1DDD0]"></div>
              </div>
            </div>

            {authError && (
              <div className="bg-red-50 border border-red-200 text-red-800 rounded-2xl p-4 text-xs font-bold mb-4">
                ⚠️ {authError}
              </div>
            )}

            <form onSubmit={handleAuthSubmit} className="space-y-4">
              {authMode === "signup" && (
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-[#7A8A85]">Full Name</label>
                  <input
                    type="text"
                    required
                    placeholder="John Doe"
                    value={authName}
                    onChange={(e) => setAuthName(e.target.value)}
                    className="w-full px-4 py-3 bg-white border border-[#E1DDD0] rounded-2xl text-xs focus:outline-none focus:border-[#EAA542]"
                  />
                </div>
              )}
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold uppercase tracking-wider text-[#7A8A85]">Email Address</label>
                <input
                  type="email"
                  required
                  placeholder="name@example.com"
                  value={authEmail}
                  onChange={(e) => setAuthEmail(e.target.value)}
                  className="w-full px-4 py-3 bg-white border border-[#E1DDD0] rounded-2xl text-xs focus:outline-none focus:border-[#EAA542]"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold uppercase tracking-wider text-[#7A8A85]">Password</label>
                <input
                  type="password"
                  required
                  placeholder="••••••••"
                  value={authPassword}
                  onChange={(e) => setAuthPassword(e.target.value)}
                  className="w-full px-4 py-3 bg-white border border-[#E1DDD0] rounded-2xl text-xs focus:outline-none focus:border-[#EAA542]"
                />
              </div>
              {authMode === "signup" && (
                <>
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold uppercase tracking-wider text-[#7A8A85]">Mobile Number</label>
                    <input
                      type="tel"
                      required
                      placeholder="e.g. +1 555-0199"
                      value={authPhone}
                      onChange={(e) => setAuthPhone(e.target.value)}
                      className="w-full px-4 py-3 bg-white border border-[#E1DDD0] rounded-2xl text-xs focus:outline-none focus:border-[#EAA542]"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold uppercase tracking-wider text-[#7A8A85]">Delivery Address</label>
                    <input
                      type="text"
                      required
                      placeholder="Street, City, Postcode"
                      value={authAddress}
                      onChange={(e) => setAuthAddress(e.target.value)}
                      className="w-full px-4 py-3 bg-white border border-[#E1DDD0] rounded-2xl text-xs focus:outline-none focus:border-[#EAA542]"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold uppercase tracking-wider text-[#7A8A85]">Date of Birth (Optional)</label>
                    <input
                      type="date"
                      value={authDob}
                      onChange={(e) => setAuthDob(e.target.value)}
                      className="w-full px-4 py-3 bg-white border border-[#E1DDD0] rounded-2xl text-xs focus:outline-none focus:border-[#EAA542] text-[#1A3B32]"
                    />
                    <p className="text-[10px] text-[#7A8A85]/80 italic">We ask for this so we can send you a special gift on your birthday! 🎁</p>
                  </div>
                </>
              )}

              <button
                type="submit"
                disabled={authLoading}
                className="w-full py-3.5 rounded-2xl bg-[#1A3B32] hover:bg-[#1A3B32]/95 text-white font-bold text-xs uppercase tracking-wider transition-all disabled:opacity-55 cursor-pointer shadow-md"
              >
                {authLoading ? "Authenticating..." : authMode === "login" ? "Log In" : "Sign Up"}
              </button>
            </form>

            <div className="mt-6 pt-6 border-t border-[#E1DDD0]/60 text-center">
              <button
                onClick={() => setAuthMode(authMode === "login" ? "signup" : "login")}
                className="text-xs font-bold text-[#EAA542] hover:underline cursor-pointer"
              >
                {authMode === "login" ? "Don't have an account? Sign Up" : "Already have an account? Log In"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* --- CHECKOUT SIDE-OVER --- */}
      {false && checkoutOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center px-4">
          <div className="fixed inset-0 bg-black/40 backdrop-blur-xs" onClick={() => setCheckoutOpen(false)} />
          <div className="bg-[#FAF6EE] border border-[#E1DDD0] rounded-[2.5rem] w-full max-w-lg p-8 md:p-10 relative z-10 shadow-2xl max-h-[90vh] overflow-y-auto text-[#1A3B32]">
            <button onClick={() => setCheckoutOpen(false)} className="absolute top-6 right-6 text-[#7A8A85] hover:text-[#1A3B32] cursor-pointer">
              <X className="w-5 h-5" />
            </button>

            <h3 className="font-serif text-3xl font-bold mb-2">Delivery Details</h3>
            <p className="text-xs text-[#7A8A85] mb-6">Verify your shipping address and contact details.</p>

            <form onSubmit={handleCheckoutSubmit} className="space-y-6">
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold uppercase tracking-wider text-[#7A8A85] flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-[#EAA542]" /> Delivery Address
                </label>
                <input
                  type="text"
                  required
                  placeholder="Where should we deliver?"
                  value={deliveryAddress}
                  onChange={(e) => setDeliveryAddress(e.target.value)}
                  className="w-full px-4 py-3.5 bg-white border border-[#E1DDD0] rounded-2xl text-sm focus:outline-none focus:border-[#EAA542] focus:ring-1 focus:ring-[#EAA542]"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-bold uppercase tracking-wider text-[#7A8A85] flex items-center gap-1.5">
                  <Phone className="w-3.5 h-3.5 text-[#EAA542]" /> Delivery Contact Phone
                </label>
                <input
                  type="tel"
                  required
                  placeholder="Phone number for driver contact"
                  value={deliveryPhone}
                  onChange={(e) => setDeliveryPhone(e.target.value)}
                  className="w-full px-4 py-3.5 bg-white border border-[#E1DDD0] rounded-2xl text-sm focus:outline-none focus:border-[#EAA542] focus:ring-1 focus:ring-[#EAA542]"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-bold uppercase tracking-wider text-[#7A8A85]">Delivery Notes (Optional)</label>
                <textarea
                  placeholder="e.g. Leave at gate, ring bell twice..."
                  rows={2}
                  value={deliveryNote}
                  onChange={(e) => setDeliveryNote(e.target.value)}
                  className="w-full px-4 py-3.5 bg-white border border-[#E1DDD0] rounded-2xl text-sm focus:outline-none focus:border-[#EAA542] focus:ring-1 focus:ring-[#EAA542] resize-none"
                />
              </div>

              <div className="bg-[#FFFBF5] rounded-2xl p-4 border border-[#E1DDD0] space-y-3">
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#7A8A85] block">Payment Method</span>
                <div className="space-y-2">
                  {/* Pay on Delivery */}
                  {(!paymentSettings || paymentSettings.payOnDelivery?.enabled !== false) && (
                    <button
                      type="button"
                      onClick={() => setPaymentMethod("Pay on Delivery")}
                      className={`w-full flex items-center gap-3 p-3 rounded-xl border text-left transition-all ${
                        paymentMethod === "Pay on Delivery" ? "bg-white border-[#EAA542] shadow-sm" : "border-[#E1DDD0] hover:bg-white/50"
                      }`}
                    >
                      <div className="w-9 h-9 rounded-lg bg-[#EAA542]/10 flex items-center justify-center text-[#EAA542] flex-shrink-0">
                        <Truck className="w-4 h-4" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <span className="text-xs font-bold text-[#1A3B32] block">Pay on Delivery</span>
                        <span className="text-[10px] text-[#7A8A85] block truncate">Cash or card to driver on arrival</span>
                      </div>
                      {paymentMethod === "Pay on Delivery" && <Check className="w-4 h-4 text-[#EAA542] flex-shrink-0" />}
                    </button>
                  )}

                  {/* Bank Transfer */}
                  {paymentSettings?.bankTransfer?.enabled && (
                    <button
                      type="button"
                      onClick={() => setPaymentMethod("Bank Transfer")}
                      className={`w-full flex items-center gap-3 p-3 rounded-xl border text-left transition-all ${
                        paymentMethod === "Bank Transfer" ? "bg-white border-[#EAA542] shadow-sm" : "border-[#E1DDD0] hover:bg-white/50"
                      }`}
                    >
                      <div className="w-9 h-9 rounded-lg bg-[#EAA542]/10 flex items-center justify-center text-[#EAA542] flex-shrink-0">
                        <Landmark className="w-4 h-4" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <span className="text-xs font-bold text-[#1A3B32] block">Bank Transfer</span>
                        <span className="text-[10px] text-[#7A8A85] block truncate">Direct bank account transfer</span>
                      </div>
                      {paymentMethod === "Bank Transfer" && <Check className="w-4 h-4 text-[#EAA542] flex-shrink-0" />}
                    </button>
                  )}

                  {/* Stripe Card */}
                  {paymentSettings?.stripe?.enabled && (
                    <button
                      type="button"
                      onClick={() => setPaymentMethod("Stripe Card")}
                      className={`w-full flex items-center gap-3 p-3 rounded-xl border text-left transition-all ${
                        paymentMethod === "Stripe Card" ? "bg-white border-[#EAA542] shadow-sm" : "border-[#E1DDD0] hover:bg-white/50"
                      }`}
                    >
                      <div className="w-9 h-9 rounded-lg bg-[#EAA542]/10 flex items-center justify-center text-[#EAA542] flex-shrink-0 font-bold text-xs">
                        S
                      </div>
                      <div className="flex-1 min-w-0">
                        <span className="text-xs font-bold text-[#1A3B32] block">Stripe Card</span>
                        <span className="text-[10px] text-[#7A8A85] block truncate">Pay securely with Credit/Debit Card</span>
                      </div>
                      {paymentMethod === "Stripe Card" && <Check className="w-4 h-4 text-[#EAA542] flex-shrink-0" />}
                    </button>
                  )}

                  {/* Paystack */}
                  {paymentSettings?.paystack?.enabled && (
                    <button
                      type="button"
                      onClick={() => setPaymentMethod("Paystack")}
                      className={`w-full flex items-center gap-3 p-3 rounded-xl border text-left transition-all ${
                        paymentMethod === "Paystack" ? "bg-white border-[#EAA542] shadow-sm" : "border-[#E1DDD0] hover:bg-white/50"
                      }`}
                    >
                      <div className="w-9 h-9 rounded-lg bg-[#EAA542]/10 flex items-center justify-center text-[#EAA542] flex-shrink-0 font-bold text-xs">
                        P
                      </div>
                      <div className="flex-1 min-w-0">
                        <span className="text-xs font-bold text-[#1A3B32] block">Paystack</span>
                        <span className="text-[10px] text-[#7A8A85] block truncate">Pay securely with Paystack</span>
                      </div>
                      {paymentMethod === "Paystack" && <Check className="w-4 h-4 text-[#EAA542] flex-shrink-0" />}
                    </button>
                  )}

                  {/* Flutterwave */}
                  {paymentSettings?.flutterwave?.enabled && (
                    <button
                      type="button"
                      onClick={() => setPaymentMethod("Flutterwave")}
                      className={`w-full flex items-center gap-3 p-3 rounded-xl border text-left transition-all ${
                        paymentMethod === "Flutterwave" ? "bg-white border-[#EAA542] shadow-sm" : "border-[#E1DDD0] hover:bg-white/50"
                      }`}
                    >
                      <div className="w-9 h-9 rounded-lg bg-[#EAA542]/10 flex items-center justify-center text-[#EAA542] flex-shrink-0 font-bold text-xs">
                        F
                      </div>
                      <div className="flex-1 min-w-0">
                        <span className="text-xs font-bold text-[#1A3B32] block">Flutterwave</span>
                        <span className="text-[10px] text-[#7A8A85] block truncate">Pay securely with Flutterwave</span>
                      </div>
                      {paymentMethod === "Flutterwave" && <Check className="w-4 h-4 text-[#EAA542] flex-shrink-0" />}
                    </button>
                  )}

                  {/* PayPal */}
                  {paymentSettings?.paypal?.enabled && (
                    <button
                      type="button"
                      onClick={() => setPaymentMethod("PayPal")}
                      className={`w-full flex items-center gap-3 p-3 rounded-xl border text-left transition-all ${
                        paymentMethod === "PayPal" ? "bg-white border-[#EAA542] shadow-sm" : "border-[#E1DDD0] hover:bg-white/50"
                      }`}
                    >
                      <div className="w-9 h-9 rounded-lg bg-[#EAA542]/10 flex items-center justify-center text-[#EAA542] flex-shrink-0 font-bold text-xs">
                        PP
                      </div>
                      <div className="flex-1 min-w-0">
                        <span className="text-xs font-bold text-[#1A3B32] block">PayPal</span>
                        <span className="text-[10px] text-[#7A8A85] block truncate">Pay securely with PayPal</span>
                      </div>
                      {paymentMethod === "PayPal" && <Check className="w-4 h-4 text-[#EAA542] flex-shrink-0" />}
                    </button>
                  )}

                  {/* Payoneer */}
                  {paymentSettings?.payoneer?.enabled && (
                    <button
                      type="button"
                      onClick={() => setPaymentMethod("Payoneer")}
                      className={`w-full flex items-center gap-3 p-3 rounded-xl border text-left transition-all ${
                        paymentMethod === "Payoneer" ? "bg-white border-[#EAA542] shadow-sm" : "border-[#E1DDD0] hover:bg-white/50"
                      }`}
                    >
                      <div className="w-9 h-9 rounded-lg bg-[#EAA542]/10 flex items-center justify-center text-[#EAA542] flex-shrink-0 font-bold text-xs">
                        Py
                      </div>
                      <div className="flex-1 min-w-0">
                        <span className="text-xs font-bold text-[#1A3B32] block">Payoneer</span>
                        <span className="text-[10px] text-[#7A8A85] block truncate">Pay securely with Payoneer</span>
                      </div>
                      {paymentMethod === "Payoneer" && <Check className="w-4 h-4 text-[#EAA542] flex-shrink-0" />}
                    </button>
                  )}
                </div>

                {/* Show Bank Details if selected */}
                {paymentMethod === "Bank Transfer" && paymentSettings?.bankTransfer && (
                  <div className="mt-3 p-3 bg-white rounded-xl border border-[#E1DDD0] space-y-2 text-xs">
                    <p className="font-bold text-[#1A3B32] border-b border-[#E1DDD0] pb-1">Make direct transfer to:</p>
                    <div className="space-y-1">
                      <div className="flex justify-between">
                        <span className="text-[#7A8A85]">Bank:</span>
                        <span className="font-bold text-[#1A3B32]">{paymentSettings.bankTransfer.bankName}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-[#7A8A85]">Account Name:</span>
                        <span className="font-bold text-[#1A3B32]">{paymentSettings.bankTransfer.accountName}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-[#7A8A85]">Account No:</span>
                        <span className="font-bold text-[#1A3B32] font-mono">{paymentSettings.bankTransfer.accountNumber}</span>
                      </div>
                      {paymentSettings.bankTransfer.sortCode && (
                        <div className="flex justify-between">
                          <span className="text-[#7A8A85]">Sort Code:</span>
                          <span className="font-bold text-[#1A3B32] font-mono">{paymentSettings.bankTransfer.sortCode}</span>
                        </div>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        const txt = `Bank: ${paymentSettings.bankTransfer.bankName}\nAccount Name: ${paymentSettings.bankTransfer.accountName}\nAccount No: ${paymentSettings.bankTransfer.accountNumber}\nSort Code: ${paymentSettings.bankTransfer.sortCode || ""}`;
                        navigator.clipboard.writeText(txt);
                        setCopiedBank(true);
                        setTimeout(() => setCopiedBank(false), 2000);
                      }}
                      className="w-full flex items-center justify-center gap-1.5 py-1.5 bg-[#1B4235] hover:bg-[#1B4235]/90 text-white font-bold text-[10px] uppercase rounded-lg transition-colors cursor-pointer"
                    >
                      <Copy className="w-3 h-3" />
                      {copiedBank ? "Copied!" : "Copy Bank Details"}
                    </button>
                  </div>
                )}
              </div>

              {/* Coupon Code Entry Field */}
              <div style={{ borderColor: selectedTheme.border }} className="border rounded-2xl p-4 bg-white/50 space-y-2">
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#7A8A85] block">Coupon Code</span>
                <div className="flex gap-2">
                  <input
                    type="text"
                    disabled={!!appliedCoupon}
                    placeholder={appliedCoupon?.code || "e.g. WELCOME10"}
                    value={couponCode}
                    onChange={(e) => setCouponCode(e.target.value)}
                    className="flex-1 px-3 py-2 bg-white border border-[#E1DDD0] rounded-xl text-xs uppercase focus:outline-none focus:border-[#EAA542] disabled:bg-gray-100 disabled:text-gray-500 font-mono font-bold"
                  />
                  {appliedCoupon ? (
                    <button
                      type="button"
                      onClick={handleRemoveCoupon}
                      className="px-4 py-2 border border-red-200 text-red-600 rounded-xl text-xs font-bold hover:bg-red-50 transition-colors cursor-pointer"
                    >
                      Remove
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={handleApplyCoupon}
                      className="px-4 py-2 bg-[#1A3B32] text-white rounded-xl text-xs font-bold hover:bg-[#EAA542] transition-colors cursor-pointer"
                    >
                      Apply
                    </button>
                  )}
                </div>
                {couponError && <p className="text-[10px] font-bold text-red-500">{couponError}</p>}
                {couponSuccess && <p className="text-[10px] font-bold text-green-600">{couponSuccess}</p>}
              </div>

              {/* Pricing Breakdown */}
              <div className="bg-[#FFFBF5] rounded-2xl p-4 border border-[#E1DDD0] space-y-2 text-xs">
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#7A8A85] block mb-1">Pricing Breakdown</span>
                <div className="flex justify-between">
                  <span className="text-[#7A8A85]">Subtotal</span>
                  <span className="font-semibold text-[#1A3B32]">{currencySymbol}{cartTotal.toFixed(2)}</span>
                </div>

                {maxAutoDiscount > 0 && (
                  <div className="flex justify-between text-green-600 font-medium">
                    <span className="flex items-center gap-1">
                      🏷️ Auto Discount ({bestAutoPromo?.description})
                    </span>
                    <span>-{currencySymbol}{maxAutoDiscount.toFixed(2)}</span>
                  </div>
                )}

                {appliedCoupon && (
                  <div className="flex justify-between text-green-600 font-medium">
                    <span>🎟️ Coupon ({appliedCoupon?.code})</span>
                    <span>-{currencySymbol}{couponDiscount.toFixed(2)}</span>
                  </div>
                )}

                <div className="flex justify-between">
                  <span className="text-[#7A8A85]">Delivery Fee</span>
                  {hasFreeDelivery ? (
                    <span className="text-green-600 font-bold flex items-center gap-1">
                      <span className="line-through text-xs font-normal text-[#7A8A85]">{currencySymbol}{STANDARD_DELIVERY_FEE.toFixed(2)}</span> FREE
                    </span>
                  ) : (
                    <span className="font-semibold text-[#1A3B32]">{currencySymbol}{STANDARD_DELIVERY_FEE.toFixed(2)}</span>
                  )}
                </div>
              </div>

              <div className="border-t border-[#E1DDD0] pt-4 flex items-center justify-between">
                <div>
                  <span className="text-xs text-[#7A8A85] block">Total Amount Due</span>
                  <span className="text-2xl font-bold text-[#1A3B32]">{currencySymbol}{finalTotal.toFixed(2)}</span>
                </div>
                <button
                  type="submit"
                  disabled={checkoutLoading}
                  className="px-8 py-4 bg-[#1A3B32] text-white font-bold rounded-full text-sm hover:bg-[#EAA542] transition-colors cursor-pointer shadow-lg disabled:opacity-50"
                >
                  {checkoutLoading ? "Placing Order..." : "Confirm Order 📦"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* --- MY ORDERS SLIDER --- */}
      {ordersOpen && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div className="fixed inset-0 bg-black/40 backdrop-blur-xs" onClick={() => setOrdersOpen(false)} />
          <div className="bg-[#FAF6EE] w-full max-w-md h-full relative z-10 shadow-2xl flex flex-col p-6 text-[#1A3B32] border-l border-[#E1DDD0]">
            <div className="flex items-center justify-between pb-6 border-b border-[#E1DDD0]">
              <h3 className="font-serif text-xl font-bold">Your Order Logs</h3>
              <button onClick={() => setOrdersOpen(false)} className="text-[#7A8A85] hover:text-[#1A3B32] cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto py-4 space-y-4">
              {/* Premium Customer Referral Section */}
              {merchantIsPremium && customer && customer.referralCode && (
                <div className="bg-gradient-to-br from-amber-50 to-orange-50/50 border border-amber-200/50 rounded-2xl p-4 space-y-3 shadow-xs">
                  <div className="flex justify-between items-start">
                    <div>
                      <p className="font-bold text-[#1A3B32] text-sm flex items-center gap-1.5">
                        Invite & Earn Rewards 🎁
                      </p>
                      <p className="text-[10px] text-[#7A8A85] mt-1 leading-relaxed">
                        Share your unique link. You'll get rewards when your friends register and place their first order!
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-center my-1 bg-white/70 p-2.5 rounded-xl border border-amber-100">
                    <div className="border-r border-amber-100">
                      <p className="text-[10px] text-[#7A8A85] uppercase tracking-wider font-bold">Signups</p>
                      <p className="text-base font-extrabold text-[#1A3B32] mt-0.5">{customer.referralSignedUpCount || 0}</p>
                    </div>
                    <div>
                      <p className="text-[10px] text-[#7A8A85] uppercase tracking-wider font-bold">Converted</p>
                      <p className="text-base font-extrabold text-amber-600 mt-0.5">{customer.referralConvertedCount || 0}</p>
                    </div>
                  </div>

                  {(customer.loyaltyPoints > 0 || customer.walletBalance > 0) && (
                    <div className="flex justify-between items-center text-[10px] bg-amber-100/40 px-3 py-1.5 rounded-lg text-[#1A3B32] font-semibold border border-amber-200/20">
                      <span>Your Referral Rewards Balance:</span>
                      <span className="font-bold">
                        {customer.loyaltyPoints > 0 ? `${customer.loyaltyPoints} Points` : ""}
                        {customer.loyaltyPoints > 0 && customer.walletBalance > 0 ? " | " : ""}
                        {customer.walletBalance > 0 ? `${currencySymbol}${customer.walletBalance.toFixed(2)}` : ""}
                      </span>
                    </div>
                  )}

                  <div className="space-y-1">
                    <label className="text-[9px] font-bold uppercase tracking-wider text-[#7A8A85]">Your Referral Link</label>
                    <div className="flex gap-1.5">
                      <input
                        type="text"
                        readOnly
                        value={typeof window !== "undefined" ? `${window.location.origin}/${slug}?ref=${customer.referralCode}` : ""}
                        className="flex-1 px-3 py-2 bg-white border border-[#E1DDD0] rounded-xl text-[10px] font-mono focus:outline-none select-all text-[#1A3B32]"
                      />
                      <button
                        onClick={() => {
                          const link = `${window.location.origin}/${slug}?ref=${customer.referralCode}`;
                          navigator.clipboard.writeText(link);
                          setCopiedRef(true);
                          setTimeout(() => setCopiedRef(false), 2000);
                        }}
                        className="px-3 bg-[#1A3B32] hover:bg-[#EAA542] text-white text-xs font-bold rounded-xl transition-colors flex items-center justify-center cursor-pointer"
                      >
                        {copiedRef ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                      </button>
                    </div>
                  </div>

                  {/* Share buttons */}
                  <div className="flex gap-2 justify-end pt-1">
                    <a
                      href={`https://wa.me/?text=${encodeURIComponent(
                        `Hey! Use my referral link to sign up at ${restaurantName} and get a welcome offer: ${
                          typeof window !== "undefined" ? `${window.location.origin}/${slug}?ref=${customer.referralCode}` : ""
                        }`
                      )}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-3 py-1.5 bg-[#25D366] text-white font-bold rounded-lg text-[10px] hover:opacity-90 transition-opacity flex items-center gap-1 cursor-pointer"
                    >
                      Share WhatsApp
                    </a>
                    <a
                      href={`mailto:?subject=${encodeURIComponent(
                        "Join me at " + restaurantName
                      )}&body=${encodeURIComponent(
                        `Hi! I wanted to invite you to sign up at ${restaurantName}. Use my link to get a special welcome offer: ${
                          typeof window !== "undefined" ? `${window.location.origin}/${slug}?ref=${customer.referralCode}` : ""
                        }`
                      )}`}
                      className="px-3 py-1.5 bg-[#7A8A85] text-white font-bold rounded-lg text-[10px] hover:bg-[#1A3B32] transition-colors flex items-center gap-1 cursor-pointer"
                    >
                      Email Friend
                    </a>
                  </div>
                </div>
              )}

              {/* Premium Customer Loyalty Banners */}
              {merchantIsPremium && (showWinBack || showBirthdayBanner) && (
                <div className="space-y-3 mb-2">
                  <span className="text-[10px] font-bold uppercase tracking-widest text-[#7A8A85]">Your Exclusive Offers</span>
                  {showWinBack && (
                    <div className="bg-amber-50 border border-amber-200/50 rounded-2xl p-4 space-y-1.5 text-xs shadow-sm relative overflow-hidden animate-fade-in">
                      <div className="flex justify-between items-start">
                        <div>
                          <p className="font-bold text-[#1A3B32]">Welcome Back Gift! 💛</p>
                          <p className="text-[10px] text-[#7A8A85] mt-0.5 leading-relaxed">
                            It's been a while! Complete your next order with code <strong className="font-mono text-[#EAA542] bg-amber-50 px-1 py-0.5 rounded border border-amber-200/40 text-xs">MISSYOU15</strong> to get 15% off.
                          </p>
                        </div>
                        <span className="text-xl">🍕</span>
                      </div>
                      <button onClick={dismissWinBack} className="text-[10px] font-bold text-amber-700 hover:text-amber-900 underline mt-1.5 cursor-pointer block">
                        Dismiss Offer
                      </button>
                    </div>
                  )}
                  {showBirthdayBanner && (
                    <div className="bg-rose-50 border border-rose-200/50 rounded-2xl p-4 space-y-1.5 text-xs shadow-sm relative overflow-hidden animate-fade-in">
                      <div className="flex justify-between items-start">
                        <div>
                          <p className="font-bold text-[#1A3B32]">Happy Birthday! 🎂</p>
                          <p className="text-[10px] text-[#7A8A85] mt-0.5 leading-relaxed">
                            Celebrate with 20% off your special day platter using code <strong className="font-mono text-rose-500 bg-rose-50 px-1 py-0.5 rounded border border-rose-200/40 text-xs">HBD20</strong>.
                          </p>
                        </div>
                        <span className="text-xl">🎉</span>
                      </div>
                      <button onClick={dismissBirthdayBanner} className="text-[10px] font-bold text-rose-700 hover:text-rose-900 underline mt-1.5 cursor-pointer block">
                        Dismiss Offer
                      </button>
                    </div>
                  )}
                </div>
              )}

              {ordersLoading ? (
                <div className="h-full flex items-center justify-center">
                  <div className="w-8 h-8 border-3 border-[#1A3B32] border-t-transparent rounded-full animate-spin"></div>
                </div>
              ) : myOrders.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center space-y-3 opacity-60">
                  <span>📦 No previous orders found.</span>
                </div>
              ) : (
                myOrders.map((o) => (
                  <div key={o._id} className="bg-white p-4 rounded-2xl border border-[#E1DDD0] space-y-3 text-xs">
                    <div className="flex justify-between items-center border-b border-gray-100 pb-2">
                      <span className="font-bold font-mono">Order #{o.orderNumber}</span>
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                          o.status === "Completed" || o.status === "Paid" ? "bg-emerald-50 text-emerald-800 border border-emerald-200" : "bg-[#FFF8ED] text-[#EAA542] border border-amber-200"
                        }`}
                      >
                        {o.status}
                      </span>
                    </div>

                    {o.isRecurring && (
                      <div className="bg-emerald-50 text-emerald-800 border border-emerald-200/60 rounded-xl px-2.5 py-1.5 flex items-center justify-between text-[10px]">
                        <span className="font-bold uppercase tracking-wider flex items-center gap-1">
                          🔁 {o.recurringFrequency || "Recurring"}
                        </span>
                        <span className="font-semibold text-emerald-700 capitalize">
                          {o.recurringStatus === "paused" ? "⏸️ Paused" : o.recurringStatus === "cancelled" ? "❌ Cancelled" : "Active"}
                        </span>
                      </div>
                    )}

                    <ul className="space-y-1 text-[#7A8A85]">
                      {o.items.map((i: any, idx: number) => (
                        <li key={idx}>
                          • {i.name} <span className="font-bold text-[#1A3B32]">x{i.qty}</span>
                        </li>
                      ))}
                    </ul>

                    <div className="flex justify-between items-center pt-2 border-t border-gray-100">
                      <span className="text-[#7A8A85]">Total paid:</span>
                      <span className="font-bold text-[#1A3B32]">{currencySymbol}{(o.total || 0).toFixed(2)}</span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* --- ORDER PLACED SUCCESS DIALOG --- */}
      {orderPlacedNum !== null && (
        <div className="fixed inset-0 z-55 flex items-center justify-center px-4">
          <div className="fixed inset-0 bg-black/60" onClick={() => setOrderPlacedNum(null)} />

          <div className="bg-[#FAF6EE] border border-[#E1DDD0] rounded-[2.5rem] w-full max-w-md p-8 text-center relative z-10 shadow-2xl text-[#1A3B32]">
            <div className="w-20 h-20 bg-green-50 text-green-500 rounded-full flex items-center justify-center mx-auto mb-6 border border-green-200">
              <Check className="w-10 h-10" />
            </div>

            <h3 className="font-serif text-3xl font-bold text-[#1A3B32] mb-2">Order Confirmed!</h3>
            <p className="text-xs text-[#7A8A85] mb-6">
              {isRecurring ? (
                <>
                  Your recurring order <span className="font-bold text-[#1A3B32]">#{orderPlacedNum}</span> is scheduled to repeat <strong className="capitalize">{recurringFrequency}</strong> starting {recurringStartDate}.
                </>
              ) : (
                <>
                  Your order <span className="font-bold text-[#1A3B32]">#{orderPlacedNum}</span> is prepped and will arrive shortly.
                </>
              )}
            </p>

            <div className="bg-[#FFFBF5] rounded-2xl p-4 border border-[#E1DDD0] text-left space-y-2 mb-6">
              <div className="flex justify-between text-xs">
                <span className="text-[#7A8A85]">{isRecurring ? "Delivery Time:" : "Estimated Delivery:"}</span>
                <span className="font-bold">{isRecurring ? `${recurringDeliveryTime || "12:00 PM"} on schedule` : "25 - 35 mins"}</span>
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-[#7A8A85]">Payment Mode:</span>
                <span className="font-bold">{paymentMethod}</span>
              </div>
              {isRecurring && (
                <div className="flex justify-between text-xs pt-1.5 border-t border-dashed border-[#E1DDD0]">
                  <span className="text-[#7A8A85]">Cadence:</span>
                  <span className="font-bold capitalize text-green-700">Repeats {recurringFrequency}</span>
                </div>
              )}
            </div>

            <button
              onClick={() => {
                setOrderPlacedNum(null);
                setIsRecurring(false);
              }}
              className="w-full py-3.5 bg-[#1A3B32] text-white font-bold rounded-xl text-sm hover:bg-[#EAA542] transition-colors cursor-pointer shadow-md"
            >
              Order Something Else
            </button>
          </div>
        </div>
      )}

      {/* --- WRITE A REVIEW DIALOG --- */}
      {reviewModalOpen && (
        <div className="fixed inset-0 z-55 flex items-center justify-center px-4">
          <div className="fixed inset-0 bg-black/60" onClick={() => setReviewModalOpen(false)} />

          <div className="bg-[#FAF6EE] border border-[#E1DDD0] rounded-[2.5rem] w-full max-w-md p-8 relative z-10 shadow-2xl text-[#1A3B32]">
            <button
              onClick={() => setReviewModalOpen(false)}
              className="absolute top-6 right-6 text-[#7A8A85] hover:text-[#1A3B32] cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <h3 className="font-serif text-2xl font-bold text-[#1A3B32] mb-1">Write a Review</h3>
            <p className="text-xs text-[#7A8A85] mb-6">Share your feedback about your culinary experience with us.</p>

            <form onSubmit={handleReviewSubmit} className="space-y-4">
              <div className="space-y-1.5 text-center">
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#7A8A85] block">Your Rating</span>
                <div className="flex gap-2 justify-center mt-1">
                  {[1, 2, 3, 4, 5].map((num) => (
                    <button
                      key={num}
                      type="button"
                      onClick={() => setReviewRating(num)}
                      className="cursor-pointer focus:outline-none"
                    >
                      <Star 
                        className={`w-8 h-8 transition-transform hover:scale-110 ${
                          num <= reviewRating ? "text-amber-500 fill-amber-500" : "text-gray-300"
                        }`} 
                      />
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-bold uppercase tracking-wider text-[#7A8A85]">Your Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. John Doe"
                  value={reviewName}
                  onChange={(e) => setReviewName(e.target.value)}
                  className="w-full px-4 py-3 bg-white border border-[#E1DDD0] rounded-2xl text-xs focus:outline-none focus:border-[#EAA542]"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-bold uppercase tracking-wider text-[#7A8A85]">Your Email</label>
                <input
                  type="email"
                  required
                  placeholder="e.g. john@example.com"
                  value={reviewEmail}
                  onChange={(e) => setReviewEmail(e.target.value)}
                  className="w-full px-4 py-3 bg-white border border-[#E1DDD0] rounded-2xl text-xs focus:outline-none focus:border-[#EAA542]"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-bold uppercase tracking-wider text-[#7A8A85]">Comments</label>
                <textarea
                  required
                  rows={3}
                  placeholder="Tell us what you liked or how we can improve..."
                  value={reviewComment}
                  onChange={(e) => setReviewComment(e.target.value)}
                  className="w-full px-4 py-3 bg-white border border-[#E1DDD0] rounded-2xl text-xs focus:outline-none focus:border-[#EAA542] resize-none"
                />
              </div>

              {reviewError && (
                <p className="text-[10px] font-bold text-red-500 text-center">{reviewError}</p>
              )}

              {reviewMessage && (
                <p className="text-[10px] font-bold text-green-600 text-center">{reviewMessage}</p>
              )}

              <button
                type="submit"
                disabled={reviewSubmitting}
                className="w-full py-3 bg-[#1A3B32] text-white font-bold rounded-xl text-xs hover:bg-[#EAA542] transition-colors cursor-pointer shadow-md disabled:opacity-50 mt-4"
              >
                {reviewSubmitting ? "Submitting Review..." : "Submit Review ⭐"}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Floating Sticky Bottom Checkout Bar */}
      {cartCount > 0 && pathname !== `/${slug}/checkout` && (
        <div 
          style={{ backgroundColor: selectedTheme.cardBg, borderColor: selectedTheme.border }}
          className="fixed bottom-0 left-0 right-0 z-45 border-t shadow-2xl p-4 md:px-16 animate-slide-up flex items-center justify-between gap-4 backdrop-blur-md bg-opacity-95"
        >
          <div className="flex items-center gap-3">
            <div 
              style={{ backgroundColor: selectedTheme.buttonBg, color: selectedTheme.buttonText }}
              className="w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm"
            >
              {cartCount}
            </div>
            <div>
              <p style={{ color: selectedTheme.textForest }} className="text-xs font-bold">Items in your cart</p>
              <p style={{ color: selectedTheme.accent }} className="text-sm font-extrabold">{currencySymbol}{cartTotal.toFixed(2)}</p>
            </div>
          </div>

          <div className="flex gap-2">
            <button
              onClick={() => setCartOpen(true)}
              style={{ backgroundColor: selectedTheme.tagBg, color: selectedTheme.textForest, borderColor: selectedTheme.border }}
              className="px-5 py-3 rounded-xl border text-xs font-bold hover:opacity-90 transition-opacity cursor-pointer hidden sm:block"
            >
              View Cart 🛒
            </button>
            <button
              onClick={() => router.push(`/${slug}/checkout`)}
              style={{ backgroundColor: selectedTheme.buttonBg, color: selectedTheme.buttonText }}
              className="px-6 py-3 rounded-xl font-bold text-xs uppercase tracking-wider hover:opacity-95 hover:scale-[1.02] active:scale-[0.98] transition-all shadow-md cursor-pointer flex items-center gap-2"
            >
              Proceed to Checkout 🚀
            </button>
          </div>
        </div>
      )}

      {/* --- FLOATING GOOGLE REVIEW BUTTON BAR --- */}
      <div 
        className={`fixed left-6 z-40 transition-all duration-300 ${
          cartCount > 0 && pathname !== `/${slug}/checkout` ? "bottom-20 md:bottom-24" : "bottom-6"
        }`}
      >
        <button
          onClick={() => setGoogleReviewModalOpen(true)}
          className="group flex items-center gap-2.5 px-4 py-2.5 rounded-full shadow-xl hover:shadow-2xl hover:scale-105 active:scale-95 transition-all border border-amber-300/40 bg-gradient-to-r from-amber-500 via-amber-400 to-yellow-500 text-white font-extrabold text-xs cursor-pointer tracking-wide"
        >
          <span className="w-5 h-5 rounded-full bg-white text-amber-600 flex items-center justify-center font-bold text-xs shadow-xs group-hover:rotate-12 transition-transform">
            ⭐
          </span>
          <span>Rate Us on Google</span>
        </button>
      </div>

      {/* --- GOOGLE REVIEW MODAL --- */}
      {googleReviewModalOpen && (
        <div className="fixed inset-0 z-55 flex items-center justify-center px-4">
          <div className="fixed inset-0 bg-black/60 backdrop-blur-xs" onClick={() => setGoogleReviewModalOpen(false)} />

          <div className="bg-[#FAF6EE] border border-[#E1DDD0] rounded-[2.5rem] w-full max-w-md p-8 relative z-10 shadow-2xl text-[#1A3B32] animate-fade-in">
            <button
              onClick={() => setGoogleReviewModalOpen(false)}
              className="absolute top-6 right-6 text-[#7A8A85] hover:text-[#1A3B32] cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="text-center mb-6">
              <div className="w-14 h-14 bg-gradient-to-br from-amber-400 to-orange-500 text-white rounded-full flex items-center justify-center mx-auto mb-3 shadow-md border-2 border-white text-2xl animate-pulse">
                ⭐
              </div>
              <h3 className="font-serif text-2xl font-bold text-[#1A3B32]">Rate Us on Google</h3>
              <p className="text-xs text-[#7A8A85] mt-1">
                Share your dining experience with {restaurantName} on Google!
              </p>
            </div>

            <form onSubmit={handleGoogleReviewSubmit} className="space-y-4">
              <div className="bg-white/80 border border-[#E1DDD0] rounded-2xl p-4 text-center space-y-2">
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#7A8A85] block">Select Rating</span>
                <div className="flex gap-2 justify-center py-1">
                  {[1, 2, 3, 4, 5].map((num) => (
                    <button
                      key={num}
                      type="button"
                      onClick={() => setGoogleRating(num)}
                      className="cursor-pointer focus:outline-none hover:scale-125 transition-transform"
                    >
                      <Star 
                        className={`w-9 h-9 ${
                          num <= googleRating ? "text-amber-400 fill-amber-400 filter drop-shadow-xs" : "text-gray-300"
                        }`} 
                      />
                    </button>
                  ))}
                </div>
                <p className="text-xs font-extrabold text-[#EAA542] italic">
                  {googleRating === 1 && "😡 Disappointing"}
                  {googleRating === 2 && "😕 Could Be Better"}
                  {googleRating === 3 && "😐 Average Experience"}
                  {googleRating === 4 && "🙂 Great Experience!"}
                  {googleRating === 5 && "😍 Outstanding!"}
                </p>
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-bold uppercase tracking-wider text-[#7A8A85]">Your Full Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Sarah Jenkins"
                  value={googleName}
                  onChange={(e) => setGoogleName(e.target.value)}
                  className="w-full px-4 py-3 bg-white border border-[#E1DDD0] rounded-2xl text-xs focus:outline-none focus:border-[#EAA542]"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-bold uppercase tracking-wider text-[#7A8A85]">Your Email</label>
                <input
                  type="email"
                  required
                  placeholder="e.g. sarah@example.com"
                  value={googleEmail}
                  onChange={(e) => setGoogleEmail(e.target.value)}
                  className="w-full px-4 py-3 bg-white border border-[#E1DDD0] rounded-2xl text-xs focus:outline-none focus:border-[#EAA542]"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-bold uppercase tracking-wider text-[#7A8A85]">Your Review / Feedback</label>
                <textarea
                  required
                  rows={3}
                  placeholder="Describe your meal, service quality, speed..."
                  value={googleComment}
                  onChange={(e) => setGoogleComment(e.target.value)}
                  className="w-full px-4 py-3 bg-white border border-[#E1DDD0] rounded-2xl text-xs focus:outline-none focus:border-[#EAA542] resize-none"
                />
              </div>

              {googleErrorMsg && (
                <p className="text-[10px] font-bold text-red-500 text-center">{googleErrorMsg}</p>
              )}

              {googleSuccessMsg && (
                <p className="text-[10px] font-bold text-green-600 text-center bg-green-50 p-2.5 rounded-xl border border-green-200">
                  {googleSuccessMsg}
                </p>
              )}

              <button
                type="submit"
                disabled={googleSubmitting}
                className="w-full py-3.5 bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-600 hover:to-yellow-600 text-white font-extrabold rounded-2xl text-xs uppercase tracking-wider transition-all shadow-md cursor-pointer disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {googleSubmitting ? "Processing..." : "Submit & Review on Google 🚀"}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

const RESERVED_SLUGS = ["chat", "dashboard", "pos", "support", "login", "onboarding", "site", "api", "design-system", "api-debug", "apply", "features"];

export default function StorefrontClientLayout({
  slug: propSlug,
  children,
}: {
  slug?: string;
  children: React.ReactNode;
}) {
  const params = useParams() as { slug?: string };
  const slug = propSlug || params?.slug || "";
  if (slug && RESERVED_SLUGS.includes(slug.toString().toLowerCase())) {
    return <>{children}</>;
  }

  return (
    <StorefrontProvider slug={slug}>
      <LayoutContent>{children}</LayoutContent>
    </StorefrontProvider>
  );
}
