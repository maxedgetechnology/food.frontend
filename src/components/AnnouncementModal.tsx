"use client";

import { useState, useEffect } from "react";
import {
  Sparkles, Zap, QrCode, Smartphone, Truck, MapPin, CreditCard,
  Coins, Globe, ChevronRight, ChevronLeft, X, CheckCircle2, ArrowRight,
  Rocket, Compass, Star, Bell, ShieldCheck, Flame, Layers
} from "lucide-react";

interface SlideContent {
  id: string;
  tag: string;
  tagBg: string;
  tagColor: string;
  title: string;
  subtitle: string;
  description: string;
  icon: React.ElementType;
  gradient: string;
  highlights: string[];
  imageSrc?: string;
}

const ANNOUNCEMENT_SLIDES: SlideContent[] = [
  {
    id: "slide-guided-assist",
    tag: "FEATURE HIGHLIGHT",
    tagBg: "bg-amber-500/10 border-amber-500/20",
    tagColor: "text-amber-700",
    title: "Guided Assist & 'Do It For Me' AI Mode",
    subtitle: "Learn the dashboard or let automated assist do the work for you",
    description: "Experience our new dual-mode assist! Choose 'Show Me' for interactive spotlight tours across every page, or use 'Do It For Me' to auto-create products, set up payouts, invite staff, and launch promos instantly.",
    icon: Zap,
    gradient: "from-amber-500/20 via-orange-500/10 to-transparent",
    highlights: [
      "🎯 Interactive DOM spotlight highlights exact buttons and cards",
      "⚡ 'Do It For Me' wizard populates and submits forms automatically",
      "🚀 One-click quick presets for food, banks, promos & staff roles"
    ],
  },
  {
    id: "slide-qr-menu",
    tag: "CONTACTLESS ORDERING",
    tagBg: "bg-emerald-500/10 border-emerald-500/20",
    tagColor: "text-emerald-700",
    title: "Branded QR Menu & Table Sync",
    subtitle: "Turn table visitors into paying online customers in seconds",
    description: "Generate high-resolution scannable QR codes for your tables, flyers, and storefront windows. Customers scan with their phone camera to browse your digital menu and order without downloading any app.",
    icon: QrCode,
    gradient: "from-emerald-500/20 via-teal-500/10 to-transparent",
    highlights: [
      "📲 Zero app download needed — works instantly on iOS & Android",
      "🔔 Instant sound alerts on merchant dashboard when table orders arrive",
      "🎨 Customize flyer themes, table numbers, and digital menu categories"
    ],
  },
  {
    id: "slide-delivery",
    tag: "FULFILLMENT & LOGISTICS",
    tagBg: "bg-blue-500/10 border-blue-500/20",
    tagColor: "text-blue-700",
    title: "Delivery Driver Registry & Live Dispatch",
    subtitle: "Complete control over drivers, shifts, and active deliveries",
    description: "Streamline your delivery operations. Register drivers with vehicle types (Motorbikes, Bicycles, Cars), assign active orders with one click, and track dispatch status in real-time.",
    icon: Truck,
    gradient: "from-blue-500/20 via-indigo-500/10 to-transparent",
    highlights: [
      "🏍️ Fleet management for Motorbikes, Bicycles & Car couriers",
      "⏱️ One-tap order status progression: Pending → Preparing → Out for Delivery",
      "📍 Live status tracking for active customer deliveries"
    ],
  },
  {
    id: "slide-payments",
    tag: "GLOBAL PAYOUTS",
    tagBg: "bg-purple-500/10 border-purple-500/20",
    tagColor: "text-purple-700",
    title: "Multi-Currency Payouts & Ledger Reports",
    subtitle: "Receive direct bank deposits in GBP (£), USD ($), NGN (₦), or EUR (€)",
    description: "Set up bank payout credentials seamlessly. Track real-time sales performance, review completed transactions, and export comprehensive sales reports for taxes and accounting.",
    icon: CreditCard,
    gradient: "from-purple-500/20 via-fuchsia-500/10 to-transparent",
    highlights: [
      "🏦 Direct payout configuration for UK, US, European & African banks",
      "💱 Dynamic multi-currency switching across products & ledger invoices",
      "📊 One-click PDF & CSV exports for bookkeeping"
    ],
  },
  {
    id: "slide-website",
    tag: "STOREFRONT BUILDER",
    tagBg: "bg-rose-500/10 border-rose-500/20",
    tagColor: "text-rose-700",
    title: "Instant Restaurant Website Builder",
    subtitle: "Launch a custom, high-converting online storefront in 1 minute",
    description: "Design and publish your brand website with customizable headlines, taglines, color palettes, and real-time live preview. Automatically synced with your menu catalog and operating hours.",
    icon: Globe,
    gradient: "from-rose-500/20 via-amber-500/10 to-transparent",
    highlights: [
      "🌐 Custom URL storefront for takeaway & table reservations",
      "🎨 Instant theme switching (Classic Forest, Warm Terracotta, Sleek Dark Mode)",
      "🔒 Built-in SSL security, mobile responsiveness, and SEO optimization"
    ],
  },
];

export default function AnnouncementModal() {
  const [isOpen, setIsOpen] = useState(false);
  const [currentSlideIndex, setCurrentSlideIndex] = useState(0);
  const [dontShowToday, setDontShowToday] = useState(false);

  // Check once-a-day logic on mount
  useEffect(() => {
    try {
      const todayStr = new Date().toISOString().split("T")[0];
      const lastShownDate = localStorage.getItem("my247_announcement_last_date");

      if (lastShownDate !== todayStr) {
        // Show once per day after a pleasant short delay (1.2s)
        const timer = setTimeout(() => {
          setIsOpen(true);
        }, 1200);
        return () => clearTimeout(timer);
      }
    } catch {}
  }, []);

  // Listen for manual re-open trigger from header or GuidedAssist
  useEffect(() => {
    const handleManualOpen = () => {
      setIsOpen(true);
      setCurrentSlideIndex(0);
    };
    window.addEventListener("my247_open_announcements", handleManualOpen);
    return () => window.removeEventListener("my247_open_announcements", handleManualOpen);
  }, []);

  const handleClose = () => {
    setIsOpen(false);
    try {
      const todayStr = new Date().toISOString().split("T")[0];
      localStorage.setItem("my247_announcement_last_date", todayStr);
    } catch {}
  };

  const handleNext = () => {
    if (currentSlideIndex < ANNOUNCEMENT_SLIDES.length - 1) {
      setCurrentSlideIndex((prev) => prev + 1);
    } else {
      // Final slide CTA: close modal and launch Guided Tour!
      handleClose();
      setTimeout(() => {
        window.dispatchEvent(new Event("my247_start_guided_tour"));
      }, 300);
    }
  };

  const handlePrev = () => {
    if (currentSlideIndex > 0) {
      setCurrentSlideIndex((prev) => prev - 1);
    }
  };

  if (!isOpen) return null;

  const slide = ANNOUNCEMENT_SLIDES[currentSlideIndex];
  const IconComponent = slide.icon;
  const progressPercent = ((currentSlideIndex + 1) / ANNOUNCEMENT_SLIDES.length) * 100;

  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 sm:p-6 bg-bark/75 backdrop-blur-sm animate-fade-in">
      <div className="relative w-full max-w-xl bg-cream border border-sand/30 rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        
        {/* Top Progress Line */}
        <div className="w-full bg-sand/20 h-1.5 flex-shrink-0">
          <div
            className="bg-forest h-full transition-all duration-300 ease-out"
            style={{ width: `${progressPercent}%` }}
          />
        </div>

        {/* Modal Header */}
        <div className="px-6 pt-5 pb-3 flex items-center justify-between border-b border-sand/10 flex-shrink-0">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-forest/10 flex items-center justify-center">
              <Sparkles className="w-4 h-4 text-forest" />
            </div>
            <div>
              <span className="text-[10px] font-bold uppercase tracking-widest text-forest">What's New on My247 Food</span>
              <h3 className="font-serif text-sm font-bold text-bark">Platform Features &amp; Updates</h3>
            </div>
          </div>
          <button
            onClick={handleClose}
            className="w-8 h-8 rounded-full bg-ivory hover:bg-sand/20 border border-sand/15 flex items-center justify-center text-bark/50 hover:text-bark transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Slide Content Body */}
        <div className="p-6 overflow-y-auto flex-1 space-y-4">
          
          {/* Tag & Step Counter */}
          <div className="flex items-center justify-between">
            <span className={`px-2.5 py-1 rounded-full border text-[9px] font-bold uppercase tracking-wider ${slide.tagBg} ${slide.tagColor}`}>
              {slide.tag}
            </span>
            <span className="text-[10px] font-bold text-bark/40 uppercase tracking-widest">
              Feature {currentSlideIndex + 1} of {ANNOUNCEMENT_SLIDES.length}
            </span>
          </div>

          {/* Feature Card Banner */}
          <div className={`relative p-5 rounded-2xl bg-gradient-to-br ${slide.gradient} border border-sand/20 overflow-hidden`}>
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-2xl bg-cream border border-sand/20 shadow-md flex items-center justify-center shrink-0">
                <IconComponent className="w-6 h-6 text-forest" />
              </div>
              <div className="flex-1 min-w-0">
                <h2 className="font-serif text-lg font-bold text-forest leading-tight mb-1">
                  {slide.title}
                </h2>
                <p className="text-xs font-semibold text-bark/70">
                  {slide.subtitle}
                </p>
              </div>
            </div>
            
            <p className="text-xs text-bark/80 leading-relaxed mt-3.5 font-medium">
              {slide.description}
            </p>
          </div>

          {/* Highlights List */}
          <div className="bg-ivory/80 border border-sand/15 rounded-2xl p-4 space-y-2.5">
            <span className="text-[9px] font-bold uppercase tracking-widest text-bark/40 block mb-1">Key Capability &amp; Benefits</span>
            {slide.highlights.map((item, idx) => (
              <div key={idx} className="flex items-start gap-2.5 text-xs text-forest font-semibold">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <span className="leading-snug">{item}</span>
              </div>
            ))}
          </div>

        </div>

        {/* Modal Footer Controls */}
        <div className="px-6 py-4 bg-ivory/60 border-t border-sand/15 flex-shrink-0 flex flex-col sm:flex-row items-center justify-between gap-3">
          
          {/* Slide Indicator Dots */}
          <div className="flex items-center gap-1.5">
            {ANNOUNCEMENT_SLIDES.map((_, i) => (
              <button
                key={i}
                onClick={() => setCurrentSlideIndex(i)}
                className={`h-2 rounded-full transition-all duration-300 cursor-pointer ${
                  i === currentSlideIndex
                    ? "w-6 bg-forest"
                    : "w-2 bg-sand/30 hover:bg-sand/60"
                }`}
                title={`Go to slide ${i + 1}`}
              />
            ))}
          </div>

          {/* Action Buttons */}
          <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
            <button
              onClick={handlePrev}
              disabled={currentSlideIndex === 0}
              className={`flex items-center gap-1 px-3 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                currentSlideIndex === 0
                  ? "opacity-30 cursor-not-allowed text-bark/40"
                  : "text-bark/70 hover:text-forest hover:bg-ivory"
              }`}
            >
              <ChevronLeft className="w-4 h-4" />
              Back
            </button>

            <button
              onClick={handleNext}
              className="flex-1 sm:flex-none flex items-center justify-center gap-1.5 px-5 py-2.5 rounded-xl bg-forest hover:bg-forest-dark text-cream text-xs font-bold transition-all cursor-pointer shadow-md"
            >
              {currentSlideIndex === ANNOUNCEMENT_SLIDES.length - 1 ? (
                <>
                  <Rocket className="w-4 h-4 text-amber-400" />
                  <span>Get Started &amp; Launch Tour</span>
                </>
              ) : (
                <>
                  <span>Next Feature</span>
                  <ChevronRight className="w-4 h-4" />
                </>
              )}
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}
