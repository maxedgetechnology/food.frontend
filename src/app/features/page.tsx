"use client";

import React, { useState, useEffect, useMemo, useRef } from "react";
import Link from "next/link";
import {
  Utensils,
  ArrowRight,
  ArrowLeft,
  RotateCw,
  Sparkles,
  DollarSign,
  TrendingUp,
  Clock,
  ShieldCheck,
  CheckCircle,
  Package,
  Users,
  Search,
  SlidersHorizontal,
  ChevronDown,
  ChevronRight,
  Volume2,
  VolumeX,
  CreditCard,
  QrCode,
  LayoutGrid,
  CalendarCheck,
  Megaphone,
  Truck,
  Globe,
  Award,
  Zap,
  HelpCircle,
  Layers,
  ChefHat,
  Smartphone,
  Gift,
  RefreshCw,
  AlertTriangle,
  Star,
  MapPin,
  Heart,
  Compass,
  Check,
  UserCheck,
  Coffee,
  Ticket
} from "lucide-react";

import { Dialog } from "@/components/ui/Dialog";
import { Button } from "@/components/ui/Button";
import { TextField } from "@/components/ui/TextField";
import { Snackbar } from "@/components/ui/Snackbar";

// Currency configs for customer rewards & savings
type CurrencyCode = "USD" | "GBP" | "NGN";

interface CurrencyConfig {
  code: CurrencyCode;
  symbol: string;
  name: string;
  multiplier: number;
  flag: string;
}

const CURRENCIES: Record<CurrencyCode, CurrencyConfig> = {
  USD: { code: "USD", symbol: "$", name: "US Dollar ($)", multiplier: 1, flag: "🇺🇸" },
  GBP: { code: "GBP", symbol: "£", name: "British Pound (£)", multiplier: 0.8, flag: "🇬🇧" },
  NGN: { code: "NGN", symbol: "₦", name: "Nigerian Naira (₦)", multiplier: 1400, flag: "🇳🇬" },
};

// Audience Mode: Diners/Customers vs Restaurant Owners
type AudienceMode = "customers" | "merchants";

// Category definitions
type CategoryId =
  | "all"
  | "discovery"
  | "bookings"
  | "rewards"
  | "dine_in"
  | "dietary"
  | "delivery"
  | "reviews"
  // Merchant categories
  | "merchant_orders"
  | "merchant_pos"
  | "merchant_ai"
  | "merchant_stock";

interface CategoryMeta {
  id: CategoryId;
  name: string;
  shortName: string;
  icon: any;
  audience: "customers" | "merchants" | "both";
}

const CUSTOMER_CATEGORIES: CategoryMeta[] = [
  { id: "all", name: "All Features & Benefits", shortName: "All Benefits", icon: Sparkles, audience: "customers" },
  { id: "discovery", name: "Smart Discovery & AI Concierge", shortName: "Find Food", icon: Compass, audience: "customers" },
  { id: "bookings", name: "Free Table Bookings & Alerts", shortName: "Reservations", icon: CalendarCheck, audience: "customers" },
  { id: "rewards", name: "Points, Free Food & Perks", shortName: "Rewards & Points", icon: Gift, audience: "customers" },
  { id: "dine_in", name: "Contactless Order & Split Bills", shortName: "At the Table", icon: Smartphone, audience: "customers" },
  { id: "dietary", name: "Verified Dietary & Halal Filters", shortName: "Dietary & Health", icon: ShieldCheck, audience: "customers" },
  { id: "delivery", name: "Fresh Direct Delivery", shortName: "Delivery & Tracking", icon: Truck, audience: "customers" },
  { id: "reviews", name: "100% Verified Diner Reviews", shortName: "Honest Reviews", icon: Star, audience: "customers" },
];

const MERCHANT_CATEGORIES: CategoryMeta[] = [
  { id: "all", name: "All Restaurant Tools", shortName: "All Tools", icon: Sparkles, audience: "merchants" },
  { id: "merchant_orders", name: "0% Commission Direct Orders", shortName: "0% Commission", icon: DollarSign, audience: "merchants" },
  { id: "merchant_pos", name: "Fast Floor POS & Table Maps", shortName: "POS & Floor", icon: Zap, audience: "merchants" },
  { id: "merchant_ai", name: "AI Sales Coach & Price Tuning", shortName: "AI Sales Coach", icon: TrendingUp, audience: "merchants" },
  { id: "merchant_stock", name: "Stock Tracking & Waste Control", shortName: "Kitchen & Stock", icon: Package, audience: "merchants" },
];

interface FlashcardData {
  id: string;
  audience: AudienceMode;
  category: CategoryId;
  tag: string;
  icon: any;
  problem: string;
  featureTitle: string;
  benefitHeadline: string;
  quickPoints: string[];
  howItHelps: string;
  financialImpactRaw: {
    usd: number;
    prefix?: string;
    suffix: string;
    label: string;
  };
  keyBadges: string[];
  proTip: string;
  actionUrl: string;
  actionLabel: string;
}

const ALL_FLASHCARDS: FlashcardData[] = [
  // ── CUSTOMER / DINER FLASHCARDS ──────────────────────────────
  {
    id: "cust-ai-discovery",
    audience: "customers",
    category: "discovery",
    tag: "AI Food Concierge",
    icon: Sparkles,
    problem: "Spending 45 minutes scrolling through endless generic review lists wondering where to eat tonight.",
    featureTitle: "Smart Dining Discovery (Powered by Ola AI)",
    benefitHeadline: "Find the exact restaurant vibe you crave in 10 seconds flat.",
    quickPoints: [
      "Describe what you want in plain words: 'Cozy pasta date night in Soho' or 'Spicy authentic Jollof in Wuse II'",
      "AI matches you with top-rated spots based on ambiance, cuisine, and live table seats",
      "One tap to preview menus, photos, and book your table instantly"
    ],
    howItHelps:
      "Instead of flipping through 5 different apps and outdated blogs, just tell my247food what you're in the mood for. Our AI concierge instantly brings you the best tables nearby with live availability.",
    financialImpactRaw: {
      usd: 120,
      suffix: " in perks",
      label: "Average value in exclusive welcome perks and discounts discovered"
    },
    keyBadges: ["AI Matchmaking", "Instant Recommendations", "Zero Endless Scrolling"],
    proTip: "Try typing specific dietary needs like 'Quiet vegan lunch spot near me' for instant precision matches!",
    actionUrl: "/open",
    actionLabel: "Try Ola AI Discovery"
  },
  {
    id: "cust-free-booking",
    audience: "customers",
    category: "bookings",
    tag: "Zero Booking Fees",
    icon: CalendarCheck,
    problem: "Calling noisy restaurants during peak rush, being put on hold, or paying third-party booking fees.",
    featureTitle: "Instant Free Table Reservations",
    benefitHeadline: "Book confirmed tables up to 90 days in advance with $0 in booking fees.",
    quickPoints: [
      "Pick your date, time, and guest count with real-time seat confirmation",
      "Add dietary notes, anniversary requests, or high-chair needs upfront",
      "Instant SMS and email confirmations with 1-tap reschedule or cancellation"
    ],
    howItHelps:
      "Your seat is guaranteed directly with the restaurant's host stand. No fees, no hold music, and no showing up to be told there's an hour-long wait in the rain.",
    financialImpactRaw: {
      usd: 0,
      suffix: " fees",
      label: "100% Free for all diners — zero reservation fees ever"
    },
    keyBadges: ["100% Free", "Instant Confirmation", "Easy Rescheduling"],
    proTip: "Save your favorite restaurants to re-book your favorite corner table in just 2 taps!",
    actionUrl: "/open",
    actionLabel: "Browse Open Tables"
  },
  {
    id: "cust-table-alerts",
    audience: "customers",
    category: "bookings",
    tag: "Sold-Out Alerts",
    icon: Clock,
    problem: "Your favorite restaurant is completely booked out for Saturday night dinner.",
    featureTitle: "Open-Table Cancellation Alerts",
    benefitHeadline: "Get notified the second a table opens up so you can snag it first.",
    quickPoints: [
      "Set a simple alert for your desired restaurant, date, and dinner hour",
      "When another diner cancels or reschedules, you get an instant phone alert",
      "Claim the newly opened table with one quick tap before anyone else"
    ],
    howItHelps:
      "Diners cancel plans all the time. Instead of constantly refreshing reservation pages, let my247food watch the tables for you and alert you the moment a prime slot frees up.",
    financialImpactRaw: {
      usd: 45,
      suffix: " mins saved",
      label: "Saved in avoided manual calling and refreshing sold-out pages"
    },
    keyBadges: ["Never Miss a Seat", "Automatic Ping", "Hottest Tables Unlocked"],
    proTip: "Set table alerts 24 hours in advance—that is when most last-minute cancellations occur!",
    actionUrl: "/open",
    actionLabel: "Find Popular Restaurants"
  },
  {
    id: "cust-points-rewards",
    audience: "customers",
    category: "rewards",
    tag: "Diner Rewards",
    icon: Gift,
    problem: "Dining out every week but getting zero recognition, loyalty perks, or savings in return.",
    featureTitle: "my247food Diner Rewards Program",
    benefitHeadline: "Earn points on every reservation, takeaway order, and verified review.",
    quickPoints: [
      "Collect points every time you honor a booking or order a meal",
      "Redeem points for dining discount vouchers ($5 to $50 off / ₦5,000 to ₦50,000 off)",
      "Unlock complimentary appetizers, birthday treats, and VIP chef tastings"
    ],
    howItHelps:
      "Every meal you enjoy earns you reward credits. Eat your favorite dishes, share verified photos, and watch your points build up into free meals and exclusive food event invites.",
    financialImpactRaw: {
      usd: 180,
      suffix: "/yr",
      label: "Average annual dining discounts and free treats earned by active diners"
    },
    keyBadges: ["Free Food Points", "Birthday Treats", "VIP Tasting Invites"],
    proTip: "Check your rewards dashboard before ordering—you might have a free dessert voucher waiting!",
    actionUrl: "/login",
    actionLabel: "Start Earning Points"
  },
  {
    id: "cust-qr-table-order",
    audience: "customers",
    category: "dine_in",
    tag: "At Your Table",
    icon: Smartphone,
    problem: "Waving your hands in the air for 15 minutes trying to catch the waiter's eye just to get the bill.",
    featureTitle: "Scan, Order & Pay Right From Your Phone",
    benefitHeadline: "Browse photo menus, order extra drinks, and pay whenever you're ready.",
    quickPoints: [
      "Scan the table QR stand with your phone camera—no app download required",
      "See mouth-watering photos of every dish with exact ingredients and spice levels",
      "Pay securely via Apple Pay, Google Pay, or card and leave right away"
    ],
    howItHelps:
      "No more waiting 10 minutes for a paper menu, 15 minutes to order a second cocktail, and 20 minutes for a card terminal. You control your dining pace from your phone.",
    financialImpactRaw: {
      usd: 20,
      suffix: " mins saved",
      label: "Average time saved per dining experience at checkout"
    },
    keyBadges: ["Zero Waiting", "Visual Menus", "1-Tap Apple/Google Pay"],
    proTip: "Order quick appetizers and drinks right from the table QR while deciding on your main dishes!",
    actionUrl: "/pos",
    actionLabel: "Experience POS & Table Ordering"
  },
  {
    id: "cust-split-bills",
    audience: "customers",
    category: "dine_in",
    tag: "Group Dining",
    icon: CreditCard,
    problem: "Group dinners ruined by 20 minutes of stressful math, awkward bank transfers, and counting cash.",
    featureTitle: "1-Tap Group Bill Splitting",
    benefitHeadline: "Split evenly or pay only for your exact dishes with zero awkwardness.",
    quickPoints: [
      "Choose to split the bill equally among 2 to 10 friends, or select individual plates",
      "Each person pays their portion on their own phone with their own payment method",
      "Digital receipts sent directly to everyone's email or phone"
    ],
    howItHelps:
      "End fun group dinners on a high note. No one has to put the whole $400 on their card and chase friends for bank transfers for two weeks. Everyone taps and pays in 30 seconds.",
    financialImpactRaw: {
      usd: 0,
      suffix: " awkward math",
      label: "Eliminates money tension and delayed departures at group dinners"
    },
    keyBadges: ["Split Evenly or by Item", "Individual Receipts", "Stress-Free Group Meals"],
    proTip: "Ask your waiter or open the table QR code to split by dish so you only pay for what you ate!",
    actionUrl: "/pos",
    actionLabel: "See Bill Splitting in Action"
  },
  {
    id: "cust-dietary-filters",
    audience: "customers",
    category: "dietary",
    tag: "Eat With Confidence",
    icon: ShieldCheck,
    problem: "Squinting at tiny menu fonts wondering if a sauce contains peanuts, gluten, dairy, or pork.",
    featureTitle: "Verified Dietary, Allergen & Halal Filters",
    benefitHeadline: "Filter entire city menus by Vegan, Halal, Gluten-Free, or Organic in 1 tap.",
    quickPoints: [
      "Filter dining options by Halal, Vegan, Vegetarian, Gluten-Free, Nut-Free, and Dairy-Free",
      "Clear allergen badges on every single menu dish and ingredient list",
      "Direct restaurant sourcing info: Know which kitchens use farm-to-table organic produce"
    ],
    howItHelps:
      "Whether you follow strict Halal dining, have celiac disease, or eat plant-based, my247food strips away the anxiety. Every dish is transparently marked so you dine with total peace of mind.",
    financialImpactRaw: {
      usd: 100,
      suffix: "% safe",
      label: "Confidence in verified ingredient transparency and kitchen certifications"
    },
    keyBadges: ["Halal Certified", "Vegan & Gluten-Free", "Clear Allergen Warnings"],
    proTip: "Use the filter bar on the home search to show ONLY restaurants that meet your dietary lifestyle!",
    actionUrl: "/open",
    actionLabel: "Filter by Dietary Preference"
  },
  {
    id: "cust-fresh-delivery",
    audience: "customers",
    category: "delivery",
    tag: "Hot & Fresh",
    icon: Truck,
    problem: "Cold food arriving 80 minutes late after a third-party driver made 4 other stops along the way.",
    featureTitle: "Direct Kitchen-to-Door Delivery & Live GPS",
    benefitHeadline: "Food travels straight from the stove to your door, arriving hot, crisp, and fresh.",
    quickPoints: [
      "Your order goes straight to the kitchen without third-party app delays",
      "Live GPS map tracking lets you watch your rider from pickup to doorstep",
      "Transparent delivery rates based on real distance—no hidden surge pricing"
    ],
    howItHelps:
      "When you order on my247food, you're ordering directly from the restaurant. The kitchen prepares your meal fresh, packs it carefully, and dispatches it straight to you.",
    financialImpactRaw: {
      usd: 15,
      suffix: " mins faster",
      label: "Average delivery time saved compared to multi-stop aggregator couriers"
    },
    keyBadges: ["Direct Dispatch", "Live GPS Tracking", "No Hidden Surges"],
    proTip: "Check restaurant opening hours and estimated prep times right on the store banner before ordering!",
    actionUrl: "/open",
    actionLabel: "Order Direct Delivery"
  },
  {
    id: "cust-verified-reviews",
    audience: "customers",
    category: "reviews",
    tag: "No Fake Reviews",
    icon: Star,
    problem: "Being fooled by fake 5-star bot reviews or 1-star rage comments from people who never ate there.",
    featureTitle: "100% Verified Diner Reviews & Photos",
    benefitHeadline: "Only real people who completed an order or reservation can leave reviews.",
    quickPoints: [
      "Zero anonymous bot reviews or competitor sabotage",
      "Authentic diner photos showing real dish portions and presentation",
      "Reliable taste ratings, ambiance scores, and verified recommendations"
    ],
    howItHelps:
      "You work hard for your money and deserve a great meal. Our review system ensures every rating comes from a verified customer with an actual order receipt, so you can trust every recommendation.",
    financialImpactRaw: {
      usd: 60,
      suffix: " saved",
      label: "Saved from avoiding disappointing, over-hyped dining traps"
    },
    keyBadges: ["Receipt-Verified Diners", "Real Food Photos", "Honest Ratings"],
    proTip: "Look for the 'Verified Diner' badge next to reviews to read what regulars recommend ordering!",
    actionUrl: "/open",
    actionLabel: "Read Verified Reviews"
  },
  {
    id: "cust-geo-discovery",
    audience: "customers",
    category: "discovery",
    tag: "Eat Local & Global",
    icon: MapPin,
    problem: "Visiting a new city (London, Lagos, Abuja, New York) and having no idea where locals actually eat.",
    featureTitle: "Curated Neighborhood & City Dining Guides",
    benefitHeadline: "Instant live GPS detection shows you the best culinary spots around your corner.",
    quickPoints: [
      "Automatic detection for top neighborhoods (e.g., Soho, Peckham, Victoria Island, Maitama)",
      "Curated category collections: Hidden Gems, Best Brunch, Date Night, Casual Bites",
      "Search seamlessly across Nigeria, UK, US, and top global cities"
    ],
    howItHelps:
      "Whether you're sitting in Peckham, walking down Victoria Island, or exploring downtown Manhattan, one tap on the location pin shows you where locals love to eat right now.",
    financialImpactRaw: {
      usd: 50,
      suffix: "+ cities",
      label: "Top culinary neighborhoods curated across Nigeria and worldwide"
    },
    keyBadges: ["Auto GPS Detection", "Neighborhood Curations", "Global & Local"],
    proTip: "Tap 'Get current location' on the homepage search bar to immediately see what's open near you!",
    actionUrl: "/open",
    actionLabel: "Explore Your Neighborhood"
  },

  // ── RESTAURANT OWNER / MERCHANT FLASHCARDS ───────────────────
  {
    id: "merch-direct-orders",
    audience: "merchants",
    category: "merchant_orders",
    tag: "Stop App Commissions",
    icon: DollarSign,
    problem: "Third-party delivery apps slice 20% to 35% commission off every meal you prepare.",
    featureTitle: "Zero-Commission Direct Online Ordering",
    benefitHeadline: "Pocket 100% of your food prices and build your own customer list.",
    quickPoints: [
      "Customers order directly on your beautiful website or social links",
      "No predatory middleman taking £5 to £10 / ₦3,000 on every bag",
      "Customer contact numbers and emails belong to you forever"
    ],
    howItHelps:
      "When someone finds your food, they order through your clean, instant menu. Payment routes directly to your account. You keep every cent of margin that delivery platforms used to swipe.",
    financialImpactRaw: {
      usd: 18500,
      suffix: "/yr",
      label: "Retained by an average restaurant processing 1,500 direct orders"
    },
    keyBadges: ["0% Aggregator Commission", "Instant Direct Payout", "Own Your Diners"],
    proTip: "Put a flyer with your direct QR code into every takeaway bag to turn third-party app users into direct diners!",
    actionUrl: "/business",
    actionLabel: "Calculate Your Commission Savings"
  },
  {
    id: "merch-visual-pos",
    audience: "merchants",
    category: "merchant_pos",
    tag: "Floor Speed",
    icon: LayoutGrid,
    problem: "Host stands juggle messy paper chits and guesswork while walk-ins wait in a cramped doorway.",
    featureTitle: "Interactive Color-Coded Table Floor Map",
    benefitHeadline: "See every open, occupied, reserved, and dirty table at a single glance.",
    quickPoints: [
      "Color coded status: Green (Available), Red (Occupied), Blue (Reserved), Yellow (Dirty)",
      "Tap any table to open the order, view seated time, or print the receipt",
      "Eliminates waitstaff collisions and guest seating delays"
    ],
    howItHelps:
      "Your hosts and servers instantly see which tables are ready for new diners. No walking back and forth to check if table 6 finished coffee. Turn tables 15 minutes faster every service.",
    financialImpactRaw: {
      usd: 9200,
      suffix: "/yr",
      label: "Added profit from seating just 4 more dining parties each day"
    },
    keyBadges: ["15-Min Faster Turnaround", "Color-Coded Status", "Touch-Screen Friendly"],
    proTip: "Pair this with kitchen display chits so bussers clean tables the moment the check is printed.",
    actionUrl: "/pos",
    actionLabel: "Explore Interactive POS Map"
  },
  {
    id: "merch-ai-sales-coach",
    audience: "merchants",
    category: "merchant_ai",
    tag: "Predictive AI",
    icon: TrendingUp,
    problem: "Guessing prep volume leads to throwing spoiled steak in the bin or running out of food mid-rush.",
    featureTitle: "7-Day AI Demand & Revenue Predictor",
    benefitHeadline: "Know your daily sales and customer rush before the week starts.",
    quickPoints: [
      "Trained on your restaurant's past ordering velocity and seasonal spikes",
      "Clear weekday vs. weekend surge multipliers (+25% Friday-Sunday)",
      "Helps chefs prep exact portions without expensive spoilage"
    ],
    howItHelps:
      "Our built-in AI studies how your store sells. It tells your head chef what sales to expect on Wednesday vs. Saturday so purchasing and prep match actual customer appetite.",
    financialImpactRaw: {
      usd: 12400,
      suffix: "/yr",
      label: "Average food cost savings from eliminating over-prepped waste"
    },
    keyBadges: ["7-Day Forecast", "Reduced Spoilage", "Weekend Surge Detection"],
    proTip: "Review the 7-day prediction every Monday morning before sending supplier orders.",
    actionUrl: "/business",
    actionLabel: "Review AI Forecast Suite"
  },
  {
    id: "merch-stock-control",
    audience: "merchants",
    category: "merchant_stock",
    tag: "Zero 86'd Dishes",
    icon: Package,
    problem: "Your chef steps into the walk-in cooler at 7:30 PM on a Friday and discovers you're out of chicken.",
    featureTitle: "Proactive Low-Stock & Shortage Warnings",
    benefitHeadline: "Receive alerts before you run out of essential kitchen ingredients.",
    quickPoints: [
      "Set minimum threshold buffers for every crucial raw ingredient",
      "Countdown timer estimates how many days of stock remain",
      "Avoids frantic Saturday supermarket runs at retail prices"
    ],
    howItHelps:
      "Every time a dish is ordered, ingredient counts update behind the scenes. When cooking oil, beef, or flour hits yellow, you get an early warning so you can restock calmly.",
    financialImpactRaw: {
      usd: 5200,
      suffix: "/yr",
      label: "Saved by avoiding emergency retail purchases and 86'd customer orders"
    },
    keyBadges: ["Days-Left Countdown", "Safe Buffer Thresholds", "Prevent Stockouts"],
    proTip: "Set thresholds to 2 days worth of stock so you have plenty of time for delivery.",
    actionUrl: "/business",
    actionLabel: "View Stock Controls"
  }
];

export default function FeaturesFlashcardsPage() {
  // Main Audience Toggle: Customers (default) vs Merchants
  const [audience, setAudience] = useState<AudienceMode>("customers");

  // Category & Search State
  const [activeCategory, setActiveCategory] = useState<CategoryId>("all");
  const [searchQuery, setSearchQuery] = useState("");

  // Mode state: Deck vs Grid
  const [viewMode, setViewMode] = useState<"deck" | "grid">("deck");

  // Deck State
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);

  // Sound effects toggle
  const [soundEnabled, setSoundEnabled] = useState(false);

  // Currency toggle state
  const [currency, setCurrency] = useState<CurrencyCode>("USD");
  const [currencyDropdown, setCurrencyDropdown] = useState(false);

  // Explored cards tracker (for gamification / progress)
  const [exploredIds, setExploredIds] = useState<Set<string>>(new Set(["cust-ai-discovery"]));

  // Demo / Contact dialog state
  const [demoOpen, setDemoOpen] = useState(false);
  const [demoFullName, setDemoFullName] = useState("");
  const [demoEmail, setDemoEmail] = useState("");
  const [demoPhone, setDemoPhone] = useState("");
  const [demoRestaurant, setDemoRestaurant] = useState("");
  const [demoLoading, setDemoLoading] = useState(false);
  const [toastOpen, setToastOpen] = useState(false);
  const [toastMsg, setToastMsg] = useState("");

  // Sound synthesizer using Web Audio API
  const audioCtxRef = useRef<AudioContext | null>(null);

  const playSound = (type: "flip" | "nav" | "complete") => {
    if (!soundEnabled || typeof window === "undefined") return;
    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (!audioCtxRef.current) {
        audioCtxRef.current = new AudioCtx();
      }
      const ctx = audioCtxRef.current;
      if (ctx.state === "suspended") {
        ctx.resume();
      }

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);

      const now = ctx.currentTime;

      if (type === "flip") {
        osc.type = "sine";
        osc.frequency.setValueAtTime(320, now);
        osc.frequency.exponentialRampToValueAtTime(540, now + 0.12);
        gain.gain.setValueAtTime(0.12, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
        osc.start(now);
        osc.stop(now + 0.12);
      } else if (type === "nav") {
        osc.type = "triangle";
        osc.frequency.setValueAtTime(440, now);
        osc.frequency.exponentialRampToValueAtTime(360, now + 0.08);
        gain.gain.setValueAtTime(0.08, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
        osc.start(now);
        osc.stop(now + 0.08);
      }
    } catch (_) {
      // Audio fallback silent
    }
  };

  // Get categories list for current audience
  const categoriesList = audience === "customers" ? CUSTOMER_CATEGORIES : MERCHANT_CATEGORIES;

  // Filter cards by audience, category, and search query
  const filteredCards = useMemo(() => {
    return ALL_FLASHCARDS.filter((card) => {
      const matchesAudience = card.audience === audience;
      const matchesCategory =
        activeCategory === "all" || card.category === activeCategory;
      const q = searchQuery.toLowerCase().trim();
      const matchesSearch =
        !q ||
        card.featureTitle.toLowerCase().includes(q) ||
        card.problem.toLowerCase().includes(q) ||
        card.benefitHeadline.toLowerCase().includes(q) ||
        card.tag.toLowerCase().includes(q) ||
        card.quickPoints.some((p) => p.toLowerCase().includes(q));

      return matchesAudience && matchesCategory && matchesSearch;
    });
  }, [audience, activeCategory, searchQuery]);

  // Keep currentIndex bounded
  useEffect(() => {
    if (currentIndex >= filteredCards.length) {
      setCurrentIndex(0);
    }
    setIsFlipped(false);
  }, [filteredCards.length, audience]);

  // Mark current card as explored
  useEffect(() => {
    if (filteredCards[currentIndex]) {
      setExploredIds((prev) => new Set([...prev, filteredCards[currentIndex].id]));
    }
  }, [currentIndex, filteredCards]);

  // Deck Navigation Handlers
  const handleNext = () => {
    if (filteredCards.length === 0) return;
    setIsFlipped(false);
    playSound("nav");
    setCurrentIndex((prev) => (prev + 1) % filteredCards.length);
  };

  const handlePrev = () => {
    if (filteredCards.length === 0) return;
    setIsFlipped(false);
    playSound("nav");
    setCurrentIndex((prev) => (prev - 1 + filteredCards.length) % filteredCards.length);
  };

  const handleFlip = () => {
    playSound("flip");
    setIsFlipped(!isFlipped);
  };

  const handleShuffle = () => {
    if (filteredCards.length <= 1) return;
    playSound("nav");
    setIsFlipped(false);
    let randomIndex = Math.floor(Math.random() * filteredCards.length);
    if (randomIndex === currentIndex) {
      randomIndex = (currentIndex + 1) % filteredCards.length;
    }
    setCurrentIndex(randomIndex);
  };

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (demoOpen) return;
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) {
        return;
      }

      if (e.key === "ArrowRight" || e.key === "l" || e.key === "L") {
        e.preventDefault();
        handleNext();
      } else if (e.key === "ArrowLeft" || e.key === "h" || e.key === "H") {
        e.preventDefault();
        handlePrev();
      } else if (e.key === " " || e.key === "Enter" || e.key === "ArrowUp" || e.key === "ArrowDown") {
        e.preventDefault();
        handleFlip();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  });

  // Currency Formatter Helper
  const formatImpact = (rawAmountUsd: number, suffix: string, prefix = "+") => {
    if (rawAmountUsd === 0) {
      return `Zero${suffix}`;
    }
    const curr = CURRENCIES[currency];
    const converted = Math.round(rawAmountUsd * curr.multiplier);

    let formattedStr = converted.toLocaleString();
    if (currency === "NGN") {
      if (converted >= 1000000) {
        formattedStr = `${(converted / 1000000).toFixed(1)}M`;
      } else if (converted >= 1000) {
        formattedStr = `${(converted / 1000).toFixed(0)}k`;
      }
    }

    return `${prefix}${curr.symbol}${formattedStr}${suffix}`;
  };

  // Demo Submission
  const handleDemoSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (demoLoading) return;
    setDemoLoading(true);

    const whatsappMessage = `Hi! I have a question about my247food features.\n\nName: ${demoFullName}\nEmail: ${demoEmail}\nPhone: ${demoPhone}\nNotes: ${demoRestaurant}`;
    const whatsappUrl = `https://api.whatsapp.com/send?phone=447462778088&text=${encodeURIComponent(whatsappMessage)}`;

    try {
      await fetch("/api/demo-requests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: demoFullName,
          email: demoEmail,
          phone: demoPhone,
          restaurantName: demoRestaurant,
        }),
      });
    } catch (_) {
      // Proceed gracefully
    } finally {
      setDemoLoading(false);
      setDemoOpen(false);
      setToastMsg("Connecting you with our support team on WhatsApp...");
      setToastOpen(true);
      window.open(whatsappUrl, "_blank");
    }
  };

  const currentCard = filteredCards[currentIndex];
  const totalAudienceCards = ALL_FLASHCARDS.filter((c) => c.audience === audience).length;
  const exploredCount = Array.from(exploredIds).filter((id) =>
    ALL_FLASHCARDS.some((c) => c.id === id && c.audience === audience)
  ).length;

  const progressPercent = Math.min(
    100,
    Math.round((exploredCount / Math.max(1, totalAudienceCards)) * 100)
  );

  return (
    <div className="min-h-screen bg-ivory text-bark font-sans selection:bg-forest selection:text-cream flex flex-col">
      
      {/* ── Top Header ─────────────────────────────────────── */}
      <header className="sticky top-0 z-40 bg-cream/95 backdrop-blur-md border-b border-sand/20 px-4 sm:px-8 py-3.5 shadow-xs">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
          
          {/* Logo & Brand */}
          <div className="flex items-center gap-3">
            <Link href="/" className="flex items-center gap-2 group">
              <div className="w-9 h-9 rounded-xl bg-forest text-cream flex items-center justify-center shadow-xs group-hover:scale-105 transition-transform">
                <Utensils className="w-5 h-5" />
              </div>
              <div>
                <span className="font-serif text-2xl font-bold tracking-tight text-forest block leading-none">
                  my247food
                </span>
                <span className="text-[10px] uppercase font-bold tracking-widest text-olive block mt-0.5">
                  Features & Benefits
                </span>
              </div>
            </Link>
          </div>

          {/* Primary Audience Switcher (Diners vs Restaurants) */}
          <div className="flex items-center bg-ivory p-1 rounded-full border border-sand/25 shadow-xs">
            <button
              onClick={() => {
                setAudience("customers");
                setActiveCategory("all");
                setCurrentIndex(0);
                playSound("nav");
              }}
              className={`px-4 py-1.5 rounded-full text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
                audience === "customers"
                  ? "bg-forest text-cream shadow-xs"
                  : "text-bark/70 hover:text-forest"
              }`}
            >
              <Utensils className="w-3.5 h-3.5" /> For Diners & Customers
            </button>

            <button
              onClick={() => {
                setAudience("merchants");
                setActiveCategory("all");
                setCurrentIndex(0);
                playSound("nav");
              }}
              className={`px-4 py-1.5 rounded-full text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
                audience === "merchants"
                  ? "bg-forest text-cream shadow-xs"
                  : "text-bark/70 hover:text-forest"
              }`}
            >
              <ChefHat className="w-3.5 h-3.5" /> For Restaurants & Businesses
            </button>
          </div>

          {/* Right Controls: View Switcher, Sound, Currency */}
          <div className="flex items-center gap-2.5">
            {/* View Mode Toggle (Desktop) */}
            <div className="hidden lg:flex items-center bg-ivory rounded-xl border border-sand/20 p-0.5">
              <button
                onClick={() => setViewMode("deck")}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1 transition-all ${
                  viewMode === "deck" ? "bg-forest text-cream" : "text-bark/60 hover:text-forest"
                }`}
                title="Single Card Deck View"
              >
                <Layers className="w-3.5 h-3.5" /> Deck
              </button>
              <button
                onClick={() => setViewMode("grid")}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1 transition-all ${
                  viewMode === "grid" ? "bg-forest text-cream" : "text-bark/60 hover:text-forest"
                }`}
                title="Browse All Cards"
              >
                <LayoutGrid className="w-3.5 h-3.5" /> Grid
              </button>
            </div>

            {/* Audio Toggle */}
            <button
              onClick={() => {
                const next = !soundEnabled;
                setSoundEnabled(next);
                if (next) playSound("flip");
              }}
              title={soundEnabled ? "Mute audio" : "Turn on card flip sound"}
              className={`p-2 rounded-xl border transition-all cursor-pointer ${
                soundEnabled
                  ? "bg-olive/15 text-olive border-olive/30 shadow-xs"
                  : "bg-cream text-bark/40 border-sand/20 hover:text-bark"
              }`}
            >
              {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
            </button>

            {/* Currency Switcher */}
            <div className="relative">
              <button
                onClick={() => setCurrencyDropdown(!currencyDropdown)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-sand/30 bg-white text-xs font-bold text-forest shadow-xs hover:border-forest/40 transition-colors cursor-pointer"
              >
                <span>{CURRENCIES[currency].flag}</span>
                <span>{CURRENCIES[currency].code}</span>
                <ChevronDown className="w-3 h-3 text-sand" />
              </button>

              {currencyDropdown && (
                <>
                  <div className="fixed inset-0 z-40" onClick={() => setCurrencyDropdown(false)} />
                  <div className="absolute right-0 mt-2 w-44 bg-cream border border-sand/25 rounded-2xl shadow-xl py-1 z-50 animate-fade-in">
                    {(Object.keys(CURRENCIES) as CurrencyCode[]).map((code) => (
                      <button
                        key={code}
                        onClick={() => {
                          setCurrency(code);
                          setCurrencyDropdown(false);
                          playSound("nav");
                        }}
                        className={`w-full flex items-center justify-between px-3.5 py-2 text-xs font-semibold text-left transition-colors cursor-pointer ${
                          currency === code
                            ? "bg-forest/10 text-forest font-bold"
                            : "text-bark/80 hover:bg-sand/10"
                        }`}
                      >
                        <span className="flex items-center gap-2">
                          <span>{CURRENCIES[code].flag}</span>
                          <span>{CURRENCIES[code].name}</span>
                        </span>
                        {currency === code && <CheckCircle className="w-3.5 h-3.5 text-forest" />}
                      </button>
                    ))}
                  </div>
                </>
              )}
            </div>

            <Link href={audience === "customers" ? "/open" : "/business"} className="hidden sm:inline-flex">
              <Button variant="contained" size="sm">
                {audience === "customers" ? "Find Food Now" : "For Operators"}
              </Button>
            </Link>
          </div>
        </div>
      </header>

      {/* ── Main Hero & Intro Section ────────────────────── */}
      <section className="bg-gradient-to-b from-cream via-cream/60 to-ivory border-b border-sand/15 py-10 px-4 sm:px-6">
        <div className="max-w-4xl mx-auto text-center space-y-4">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-olive/10 border border-olive/20 text-xs font-bold text-olive uppercase tracking-widest animate-fade-in">
            <Sparkles className="w-3.5 h-3.5" />
            <span>{audience === "customers" ? "The Food Lover's Guide" : "The Restaurant Operator's OS"}</span>
          </div>

          <h1 className="font-serif text-3xl sm:text-5xl font-bold text-forest leading-tight tracking-tight">
            {audience === "customers"
              ? "Everything You Love About Food. Zero Hassle."
              : "Protect Every Margin. Eliminate Middleman Fees."}
          </h1>

          <p className="text-sm sm:text-base text-bark/75 max-w-2xl mx-auto leading-relaxed">
            {audience === "customers"
              ? "Discover hidden dining gems, book open tables with zero reservation fees, earn reward points, and split bills right from your phone."
              : "Discover how my247food replaces 9 separate subscriptions, stops 30% delivery commission cuts, and automates your entire restaurant floor."}
          </p>

          {/* Gamified Exploration Progress Bar */}
          <div className="max-w-md mx-auto pt-2 space-y-1.5">
            <div className="flex items-center justify-between text-xs font-bold text-bark/70">
              <span className="flex items-center gap-1.5">
                <Award className="w-4 h-4 text-olive" />
                <span>Explored: {exploredCount} of {totalAudienceCards} Flashcards</span>
              </span>
              <span className="text-forest font-mono">{progressPercent}%</span>
            </div>
            <div className="h-2 w-full bg-sand/20 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-olive to-forest transition-all duration-500 rounded-full"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>
        </div>
      </section>

      {/* ── Category Filters & Search ────────────────────── */}
      <section className="sticky top-[69px] z-30 bg-ivory/95 backdrop-blur-md border-b border-sand/15 py-3 px-4 sm:px-8">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
          
          {/* Categories Pill Scroller */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1 md:pb-0 scrollbar-none no-scrollbar">
            {categoriesList.map((cat) => {
              const Icon = cat.icon;
              const isActive = activeCategory === cat.id;
              const count =
                cat.id === "all"
                  ? ALL_FLASHCARDS.filter((c) => c.audience === audience).length
                  : ALL_FLASHCARDS.filter((c) => c.audience === audience && c.category === cat.id).length;

              return (
                <button
                  key={cat.id}
                  onClick={() => {
                    setActiveCategory(cat.id);
                    setCurrentIndex(0);
                    playSound("nav");
                  }}
                  className={`flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition-all shrink-0 cursor-pointer ${
                    isActive
                      ? "bg-forest text-cream shadow-sm scale-102"
                      : "bg-cream/80 text-bark/70 hover:bg-cream hover:text-forest border border-sand/25"
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{cat.shortName}</span>
                  <span
                    className={`text-[10px] px-1.5 py-0.2 rounded-full font-mono ${
                      isActive ? "bg-cream/25 text-cream" : "bg-sand/20 text-bark/60"
                    }`}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Search Bar & Mobile View Switcher */}
          <div className="flex items-center gap-2 shrink-0">
            <div className="relative flex-1 md:w-60">
              <Search className="w-3.5 h-3.5 text-sand absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setCurrentIndex(0);
                }}
                placeholder={audience === "customers" ? "Search: e.g. booking, Halal, points..." : "Search: e.g. waste, POS, QR..."}
                className="w-full bg-cream border border-sand/30 rounded-xl pl-8 pr-3 py-1.5 text-xs text-bark placeholder:text-sand/70 focus:outline-none focus:border-forest"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery("")}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-xs text-bark/40 hover:text-bark cursor-pointer"
                >
                  ✕
                </button>
              )}
            </div>

            {/* Mobile View Toggle */}
            <div className="lg:hidden flex items-center bg-cream rounded-xl border border-sand/25 p-0.5">
              <button
                onClick={() => setViewMode("deck")}
                className={`p-1.5 rounded-lg ${viewMode === "deck" ? "bg-forest text-cream" : "text-bark/50"}`}
                title="Deck View"
              >
                <Layers className="w-4 h-4" />
              </button>
              <button
                onClick={() => setViewMode("grid")}
                className={`p-1.5 rounded-lg ${viewMode === "grid" ? "bg-forest text-cream" : "text-bark/50"}`}
                title="Grid View"
              >
                <LayoutGrid className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* ── Main Content Area ────────────────────────────── */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-8">
        
        {/* Zero Results State */}
        {filteredCards.length === 0 ? (
          <div className="text-center py-20 bg-cream border border-sand/20 rounded-3xl max-w-xl mx-auto space-y-4">
            <HelpCircle className="w-12 h-12 text-sand mx-auto" />
            <h3 className="font-serif text-2xl font-bold text-forest">No matching flashcards found</h3>
            <p className="text-xs text-bark/60 max-w-sm mx-auto">
              Try searching for a different keyword or reset your category filter.
            </p>
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setActiveCategory("all");
                setSearchQuery("");
              }}
            >
              Reset Filters
            </Button>
          </div>
        ) : viewMode === "deck" ? (
          /* ── DECK MODE (Interactive Single Flashcard) ─── */
          <div className="max-w-3xl mx-auto space-y-6">
            
            {/* Top Deck Stats & Keyboard Hints */}
            <div className="flex items-center justify-between text-xs font-semibold text-bark/60 px-2">
              <div className="flex items-center gap-2">
                <span className="font-mono text-forest font-bold bg-forest/10 px-2.5 py-1 rounded-lg">
                  Card {currentIndex + 1} of {filteredCards.length}
                </span>
                <span className="text-bark/40 hidden sm:inline">•</span>
                <span className="text-bark/70 hidden sm:inline">
                  Category: <strong className="text-bark">{categoriesList.find((c) => c.id === currentCard.category)?.shortName || currentCard.tag}</strong>
                </span>
              </div>

              <div className="flex items-center gap-3">
                <button
                  onClick={handleShuffle}
                  className="hover:text-forest text-bark/60 flex items-center gap-1 transition-colors cursor-pointer"
                  title="Shuffle to a random card"
                >
                  <RefreshCw className="w-3.5 h-3.5" /> Shuffle
                </button>
                <span className="hidden sm:inline text-bark/40">•</span>
                <span className="hidden sm:inline text-[11px] text-bark/50">
                  <kbd className="px-1.5 py-0.5 rounded bg-sand/20 text-bark font-mono text-[10px]">Space</kbd> to flip • <kbd className="px-1.5 py-0.5 rounded bg-sand/20 text-bark font-mono text-[10px]">← / →</kbd> to navigate
                </span>
              </div>
            </div>

            {/* 3D Flashcard Container */}
            <div
              className="perspective-1000 w-full min-h-[460px] sm:min-h-[480px] cursor-pointer group"
              onClick={handleFlip}
            >
              <div
                className={`relative w-full h-full min-h-[460px] sm:min-h-[480px] transition-transform duration-500 transform-style-3d ${
                  isFlipped ? "rotate-y-180" : ""
                }`}
              >
                {/* ── CARD FRONT (Problem & Feature Headline) ── */}
                <div className="absolute inset-0 backface-hidden bg-cream border-2 border-sand/30 rounded-3xl p-6 sm:p-10 shadow-xl flex flex-col justify-between hover:border-forest/40 transition-all">
                  
                  {/* Card Header */}
                  <div>
                    <div className="flex items-start justify-between gap-4 mb-4">
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-terracotta/10 text-terracotta border border-terracotta/20">
                        {currentCard.tag}
                      </span>
                      <div className="w-12 h-12 rounded-2xl bg-forest/10 text-forest flex items-center justify-center shrink-0">
                        <currentCard.icon className="w-6 h-6 stroke-[1.8]" />
                      </div>
                    </div>

                    {/* The Pain Point (The "Before") */}
                    <div className="bg-sand/15 border-l-4 border-terracotta/70 p-3.5 rounded-r-xl mb-5">
                      <span className="text-[10px] uppercase font-bold text-terracotta tracking-widest block mb-0.5">
                        {audience === "customers" ? "The Dining Frustration" : "The Everyday Restaurant Headache"}
                      </span>
                      <p className="text-xs sm:text-sm font-medium text-bark/90 italic">
                        "{currentCard.problem}"
                      </p>
                    </div>

                    {/* Feature Title & Headline Win */}
                    <div className="space-y-2">
                      <h2 className="font-serif text-2xl sm:text-3xl font-bold text-forest leading-snug">
                        {currentCard.featureTitle}
                      </h2>
                      <p className="text-base sm:text-lg font-medium text-olive leading-relaxed">
                        {currentCard.benefitHeadline}
                      </p>
                    </div>

                    {/* 3 Quick Bullets */}
                    <div className="space-y-2 pt-4">
                      {currentCard.quickPoints.map((point, idx) => (
                        <div key={idx} className="flex items-start gap-2.5 text-xs sm:text-sm text-bark/80">
                          <CheckCircle className="w-4 h-4 text-forest shrink-0 mt-0.5" />
                          <span>{point}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Card Front Footer / Flip Prompt */}
                  <div className="pt-6 border-t border-sand/20 flex items-center justify-between mt-4">
                    <span className="text-[11px] font-bold text-sand uppercase tracking-wider">
                      Tap card or spacebar to flip
                    </span>
                    <span className="inline-flex items-center gap-1.5 text-xs font-bold text-forest group-hover:translate-x-1 transition-transform">
                      <span>{audience === "customers" ? "See What You Gain" : "See Dollars & Cents Impact"}</span>
                      <RotateCw className="w-3.5 h-3.5" />
                    </span>
                  </div>
                </div>

                {/* ── CARD BACK (Financial Impact, How it works, ROI) ── */}
                <div className="absolute inset-0 backface-hidden rotate-y-180 bg-forest text-cream border-2 border-forest-dark rounded-3xl p-6 sm:p-10 shadow-2xl flex flex-col justify-between">
                  
                  <div>
                    {/* Header: Value Spotlight */}
                    <div className="flex items-start justify-between gap-4 mb-3 border-b border-white/10 pb-4">
                      <div>
                        <span className="text-[10px] uppercase font-bold tracking-widest text-sand block mb-1">
                          {audience === "customers" ? "Your Real Benefit" : "Direct Financial Return"}
                        </span>
                        <div className="font-serif text-3xl sm:text-5xl font-bold text-sand tracking-tight">
                          {formatImpact(
                            currentCard.financialImpactRaw.usd,
                            currentCard.financialImpactRaw.suffix,
                            currentCard.financialImpactRaw.prefix
                          )}
                        </div>
                        <p className="text-[11px] text-cream/75 mt-1">
                          {currentCard.financialImpactRaw.label}
                        </p>
                      </div>
                      <div className="w-12 h-12 rounded-2xl bg-white/10 text-sand flex items-center justify-center shrink-0">
                        <Award className="w-6 h-6" />
                      </div>
                    </div>

                    {/* How It Helps */}
                    <div className="space-y-2 mb-4">
                      <span className="text-[10px] uppercase font-bold tracking-wider text-sand/80 block">
                        How It Works For You
                      </span>
                      <p className="text-xs sm:text-sm text-cream/90 leading-relaxed font-light">
                        {currentCard.howItHelps}
                      </p>
                    </div>

                    {/* Key Badges */}
                    <div className="flex flex-wrap gap-2 mb-4">
                      {currentCard.keyBadges.map((badge, idx) => (
                        <span
                          key={idx}
                          className="px-2.5 py-1 rounded-lg bg-white/10 border border-white/15 text-cream text-[11px] font-semibold"
                        >
                          ✓ {badge}
                        </span>
                      ))}
                    </div>

                    {/* Pro Tip */}
                    <div className="bg-forest-dark/70 border border-white/10 p-3 rounded-2xl">
                      <p className="text-[11px] text-sand leading-relaxed">
                        💡 <strong className="text-cream font-semibold">Pro Diner Tip:</strong> {currentCard.proTip}
                      </p>
                    </div>
                  </div>

                  {/* Card Back Footer */}
                  <div className="pt-4 border-t border-white/10 flex items-center justify-between gap-3 mt-4">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleFlip();
                      }}
                      className="text-xs font-semibold text-sand hover:text-cream flex items-center gap-1 cursor-pointer"
                    >
                      <RotateCw className="w-3.5 h-3.5" /> Flip back to problem
                    </button>

                    <Link
                      href={currentCard.actionUrl}
                      onClick={(e) => e.stopPropagation()}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-sand hover:bg-white text-forest font-bold text-xs shadow-md transition-all cursor-pointer"
                    >
                      <span>{currentCard.actionLabel}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>

              </div>
            </div>

            {/* ── Deck Navigation Controls ───────────────── */}
            <div className="flex items-center justify-between gap-3 pt-2">
              <button
                onClick={handlePrev}
                className="flex-1 py-3 px-4 rounded-2xl bg-cream hover:bg-white border border-sand/30 text-bark font-bold text-xs sm:text-sm flex items-center justify-center gap-2 shadow-sm transition-all active:scale-98 cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4 text-forest" /> Previous Card
              </button>

              <button
                onClick={handleFlip}
                className="flex-1 py-3 px-4 rounded-2xl bg-forest hover:bg-forest-dark text-cream font-bold text-xs sm:text-sm flex items-center justify-center gap-2 shadow-md transition-all active:scale-98 cursor-pointer"
              >
                <RotateCw className="w-4 h-4 text-sand" /> {isFlipped ? "Show Problem" : "Flip for Benefits"}
              </button>

              <button
                onClick={handleNext}
                className="flex-1 py-3 px-4 rounded-2xl bg-cream hover:bg-white border border-sand/30 text-bark font-bold text-xs sm:text-sm flex items-center justify-center gap-2 shadow-sm transition-all active:scale-98 cursor-pointer"
              >
                Next Card <ArrowRight className="w-4 h-4 text-forest" />
              </button>
            </div>

            {/* Step Progress Dots */}
            <div className="flex items-center justify-center gap-1.5 pt-2 flex-wrap max-w-md mx-auto">
              {filteredCards.map((card, idx) => (
                <button
                  key={card.id}
                  onClick={() => {
                    setIsFlipped(false);
                    playSound("nav");
                    setCurrentIndex(idx);
                  }}
                  className={`h-2 rounded-full transition-all cursor-pointer ${
                    currentIndex === idx
                      ? "w-8 bg-forest"
                      : exploredIds.has(card.id)
                      ? "w-2 bg-olive"
                      : "w-2 bg-sand/30 hover:bg-sand"
                  }`}
                  title={`Go to Card ${idx + 1}: ${card.featureTitle}`}
                />
              ))}
            </div>

          </div>
        ) : (
          /* ── GRID MODE (Browse All Flashcards At Once) ── */
          <div className="space-y-6">
            <div className="flex items-center justify-between text-xs text-bark/60">
              <p>
                Showing <strong>{filteredCards.length}</strong> {audience === "customers" ? "diner superpower" : "restaurant superpower"} flashcards. Tap any card to flip.
              </p>
              <button
                onClick={() => setViewMode("deck")}
                className="text-forest font-bold hover:underline flex items-center gap-1 cursor-pointer"
              >
                <Layers className="w-3.5 h-3.5" /> Return to Deck View
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredCards.map((card, idx) => (
                <GridCardItem
                  key={card.id}
                  card={card}
                  index={idx}
                  formatImpact={formatImpact}
                  onExplore={() => setExploredIds((prev) => new Set([...prev, card.id]))}
                />
              ))}
            </div>
          </div>
        )}

        {/* ── Audience-Specific Bottom Call To Action ───────── */}
        <section className="mt-16 bg-cream border border-sand/25 rounded-3xl p-8 sm:p-12 shadow-xl relative overflow-hidden">
          <div className="absolute top-0 right-0 -mr-20 -mt-20 w-80 h-80 bg-forest/5 rounded-full filter blur-3xl pointer-events-none" />
          <div className="absolute bottom-0 left-0 -ml-20 -mb-20 w-80 h-80 bg-olive/10 rounded-full filter blur-3xl pointer-events-none" />

          <div className="max-w-4xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 items-center relative z-10">
            <div className="lg:col-span-8 space-y-3">
              <span className="text-[10px] uppercase font-bold tracking-widest text-olive bg-olive/10 px-3 py-1 rounded-full border border-olive/20 inline-block">
                {audience === "customers" ? "Ready For Great Food?" : "Ready to Keep 100% Margin?"}
              </span>

              <h2 className="font-serif text-2xl sm:text-4xl font-bold text-forest leading-snug">
                {audience === "customers"
                  ? "Explore Over 70,000 Verified Culinary Spots Today"
                  : "Stop Losing Margin to Middleman Aggregator Apps"}
              </h2>

              <p className="text-xs sm:text-sm text-bark/80 leading-relaxed">
                {audience === "customers"
                  ? "Whether you're looking for date night, a relaxed weekend brunch, authentic local dishes, or takeaway delivered hot to your sofa—my247food connects you directly with the best kitchens."
                  : "Join hundreds of restaurant operators protecting their revenue, automating their table turns, and retaining customer data."}
              </p>

              <div className="flex flex-wrap gap-4 pt-2">
                <Link href={audience === "customers" ? "/open" : "/business"}>
                  <Button variant="contained" size="md">
                    {audience === "customers" ? "Discover Restaurants Near You" : "Request a 15-Minute Operator Demo"}
                  </Button>
                </Link>

                <Button
                  variant="outline"
                  size="md"
                  onClick={() => {
                    setAudience(audience === "customers" ? "merchants" : "customers");
                    setActiveCategory("all");
                    setCurrentIndex(0);
                  }}
                >
                  {audience === "customers" ? "Switch to Restaurant Operator View ➔" : "Switch to Diner & Customer View ➔"}
                </Button>
              </div>
            </div>

            <div className="lg:col-span-4 bg-forest text-cream p-6 rounded-2xl shadow-lg text-center space-y-3">
              <p className="text-[10px] uppercase font-bold tracking-widest text-sand">
                {audience === "customers" ? "Customer Satisfaction" : "Retained Annual Profit"}
              </p>
              <div className="font-serif text-4xl sm:text-5xl font-bold text-sand">
                {audience === "customers" ? "4.9 ★" : formatImpact(18500, "")}
              </div>
              <p className="text-xs text-cream/70 leading-relaxed font-light">
                {audience === "customers"
                  ? "Loved by thousands of food lovers across Nigeria, the UK, and global cities."
                  : "Average commission and food waste retained by restaurants on my247food."}
              </p>
              <div className="h-px bg-white/10 my-2" />
              <p className="text-[11px] text-cream/80 font-medium">
                {audience === "customers" ? "Zero booking fees. Always verified." : "One platform. One login. Total control."}
              </p>
            </div>
          </div>
        </section>

      </main>

      {/* ── Book a Demo / Question Modal ──────────────────── */}
      <Dialog
        isOpen={demoOpen}
        onClose={() => setDemoOpen(false)}
        title="Connect With Our Food & Partner Team"
      >
        <form onSubmit={handleDemoSubmit} className="space-y-4 pt-2">
          <p className="text-xs text-bark/70 leading-relaxed">
            Have a question about using my247food or listing your restaurant? Fill out your details below and we'll connect with you on WhatsApp right away.
          </p>

          <TextField
            label="Your Full Name"
            value={demoFullName}
            onChange={(e) => setDemoFullName(e.target.value)}
            required
            placeholder="e.g. Maya Chen"
          />

          <TextField
            label="Email Address"
            type="email"
            value={demoEmail}
            onChange={(e) => setDemoEmail(e.target.value)}
            required
            placeholder="e.g. maya@example.com"
          />

          <TextField
            label="Phone Number (WhatsApp Preferred)"
            value={demoPhone}
            onChange={(e) => setDemoPhone(e.target.value)}
            required
            placeholder="e.g. +44 7462 778088 or +234 803 123 4567"
          />

          <TextField
            label="Question or Restaurant Name"
            value={demoRestaurant}
            onChange={(e) => setDemoRestaurant(e.target.value)}
            placeholder="e.g. I want to book large private events, or list my bistro"
          />

          <div className="pt-2 flex justify-end gap-2">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setDemoOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit" variant="contained" size="sm" disabled={demoLoading}>
              {demoLoading ? "Connecting..." : "Connect on WhatsApp"}
            </Button>
          </div>
        </form>
      </Dialog>

      {/* Snackbar */}
      <Snackbar
        isOpen={toastOpen}
        message={toastMsg}
        onClose={() => setToastOpen(false)}
        autoHideDuration={4000}
      />
    </div>
  );
}

// ── Isolated Grid Card Component ──────────────────────────
function GridCardItem({
  card,
  index,
  formatImpact,
  onExplore,
}: {
  card: FlashcardData;
  index: number;
  formatImpact: (amount: number, suffix: string, prefix?: string) => string;
  onExplore: () => void;
}) {
  const [flipped, setFlipped] = useState(false);
  const Icon = card.icon;

  const toggle = () => {
    setFlipped(!flipped);
    onExplore();
  };

  return (
    <div
      onClick={toggle}
      className="perspective-1000 min-h-[380px] cursor-pointer group"
    >
      <div
        className={`relative w-full h-full min-h-[380px] transition-transform duration-500 transform-style-3d ${
          flipped ? "rotate-y-180" : ""
        }`}
      >
        {/* Front of Grid Card */}
        <div className="absolute inset-0 backface-hidden bg-cream border border-sand/25 hover:border-forest/40 rounded-3xl p-6 shadow-sm hover:shadow-md transition-all flex flex-col justify-between">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold uppercase tracking-wider text-terracotta bg-terracotta/10 px-2.5 py-0.5 rounded-full">
                {card.tag}
              </span>
              <div className="w-9 h-9 rounded-xl bg-forest/10 text-forest flex items-center justify-center">
                <Icon className="w-4.5 h-4.5" />
              </div>
            </div>

            <div className="bg-sand/15 border-l-2 border-terracotta p-2.5 rounded-r-lg">
              <span className="text-[9px] uppercase font-bold text-terracotta block">The Pain</span>
              <p className="text-xs text-bark/80 italic font-medium line-clamp-2">
                "{card.problem}"
              </p>
            </div>

            <h3 className="font-serif text-lg font-bold text-forest leading-snug">
              {card.featureTitle}
            </h3>

            <p className="text-xs text-olive font-semibold leading-relaxed">
              {card.benefitHeadline}
            </p>

            <ul className="space-y-1 pt-1 text-[11px] text-bark/70">
              {card.quickPoints.slice(0, 2).map((p, i) => (
                <li key={i} className="flex items-start gap-1.5">
                  <CheckCircle className="w-3.5 h-3.5 text-forest shrink-0 mt-0.5" />
                  <span className="line-clamp-1">{p}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="pt-3 border-t border-sand/20 flex items-center justify-between text-[11px] font-bold text-forest">
            <span>Card #{index + 1}</span>
            <span className="flex items-center gap-1 group-hover:translate-x-1 transition-transform">
              <span>Flip for benefits</span>
              <RotateCw className="w-3 h-3" />
            </span>
          </div>
        </div>

        {/* Back of Grid Card */}
        <div className="absolute inset-0 backface-hidden rotate-y-180 bg-forest text-cream border border-forest-dark rounded-3xl p-6 shadow-xl flex flex-col justify-between">
          <div className="space-y-3">
            <div className="border-b border-white/10 pb-3">
              <span className="text-[9px] uppercase font-bold tracking-widest text-sand block">
                {card.audience === "customers" ? "Your Real Benefit" : "Estimated ROI"}
              </span>
              <div className="font-serif text-2xl font-bold text-sand">
                {formatImpact(
                  card.financialImpactRaw.usd,
                  card.financialImpactRaw.suffix,
                  card.financialImpactRaw.prefix
                )}
              </div>
              <p className="text-[10px] text-cream/70 line-clamp-1">
                {card.financialImpactRaw.label}
              </p>
            </div>

            <div className="space-y-1">
              <span className="text-[9px] uppercase font-bold tracking-wider text-sand/80 block">
                How It Works
              </span>
              <p className="text-xs text-cream/85 leading-relaxed font-light line-clamp-3">
                {card.howItHelps}
              </p>
            </div>

            <div className="bg-forest-dark/80 p-2.5 rounded-xl border border-white/10 text-[10px] text-sand leading-relaxed">
              💡 {card.proTip}
            </div>
          </div>

          <div className="pt-3 border-t border-white/10 flex items-center justify-between">
            <button
              onClick={(e) => {
                e.stopPropagation();
                toggle();
              }}
              className="text-[11px] text-sand hover:text-white flex items-center gap-1 cursor-pointer"
            >
              <RotateCw className="w-3 h-3" /> Flip back
            </button>

            <Link
              href={card.actionUrl}
              onClick={(e) => e.stopPropagation()}
              className="text-[11px] bg-sand text-forest font-bold px-3 py-1.5 rounded-lg hover:bg-white transition-colors"
            >
              Try It →
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
