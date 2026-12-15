"use client";

import React, { createContext, useContext, useState, useEffect } from "react";
import { getCurrencySymbol } from "../../utils/currency";

export type ThemePalette = "classic" | "warm" | "dark";

export interface SiteConfig {
  heroTitle: string;
  heroSubtitle: string;
  coverImg: string;
  logoImg: string;
  palette: ThemePalette;
  fontFamily: string;
  metaTitle: string;
  metaDesc: string;
  userId: string;
  slug: string;
  primaryColor?: string;
  template?: string;
  themeContent?: Record<string, any>;
}

export interface Category { _id: string; name: string; }
export interface Product {
  _id: string;
  name: string;
  desc: string;
  price: number;
  img: string;
  categoryId: string;
  available: boolean;
  featured: boolean;
  prep?: number;
  spiceLevel?: string;
  servingSize?: string;
  dietaryLabels?: string[];
  allergens?: string[];
  ingredients?: string[];
  nutritionalInfo?: {
    calories?: number;
    protein?: string;
    carbs?: string;
    fat?: string;
    fiber?: string;
    sodium?: string;
    sugar?: string;
    servingSize?: string;
  };
  options?: Array<{
    name: string;
    required: boolean;
    multiSelect: boolean;
    choices: Array<{
      name: string;
      extraPrice: number;
    }>;
  }>;
}
export interface CartItem extends Product {
  qty: number;
  selectedOptions?: string[];
}

export interface Promotion {
  _id: string;
  type: "Coupon Code" | "Automatic Discount" | "Free Delivery";
  code?: string;
  description: string;
  value: string;
  minOrder: number;
  startDate: string;
  endDate: string;
  maxUsage: number;
  currentUsage: number;
  status: "Active" | "Paused" | "Expired";
}

export interface StorefrontContextProps {
  slug: string;
  config: SiteConfig | null;
  paymentSettings: any;
  googleReviewUrl: string;
  categories: Category[];
  products: Product[];
  reviews: any[];
  setReviews: React.Dispatch<React.SetStateAction<any[]>>;
  promotions: Promotion[];
  cart: CartItem[];
  setCart: React.Dispatch<React.SetStateAction<CartItem[]>>;
  cartOpen: boolean;
  setCartOpen: (open: boolean) => void;
  
  // Auth Form & States
  authOpen: boolean;
  setAuthOpen: (open: boolean) => void;
  authMode: "login" | "signup";
  setAuthMode: (mode: "login" | "signup") => void;
  authName: string;
  setAuthName: (name: string) => void;
  authEmail: string;
  setAuthEmail: (email: string) => void;
  authPassword: string;
  setAuthPassword: (password: string) => void;
  authPhone: string;
  setAuthPhone: (phone: string) => void;
  authAddress: string;
  setAuthAddress: (address: string) => void;
  authDob: string;
  setAuthDob: (dob: string) => void;
  authError: string;
  setAuthError: (err: string) => void;
  authLoading: boolean;
  setAuthLoading: (loading: boolean) => void;
  handleAuthSubmit: (e: React.FormEvent) => Promise<void>;
  handleGoogleLogin: (credential: string) => Promise<void>;
  handleSignOut: () => void;
  customer: any;
  setCustomer: (customer: any) => void;

  // Saved Address States & Handlers
  savedAddresses: any[];
  setSavedAddresses: React.Dispatch<React.SetStateAction<any[]>>;
  selectedAddressId: string | null;
  setSelectedAddressId: (id: string | null) => void;
  fetchSavedAddresses: () => Promise<void>;
  addSavedAddress: (addr: any) => Promise<void>;
  deleteSavedAddress: (addressId: string) => Promise<void>;
  setDefaultAddress: (addressId: string) => Promise<void>;

  // Checkout Form & States
  checkoutOpen: boolean;
  setCheckoutOpen: (open: boolean) => void;
  deliveryAddress: string;
  setDeliveryAddress: (address: string) => void;
  deliveryPhone: string;
  setDeliveryPhone: (phone: string) => void;
  deliveryNote: string;
  setDeliveryNote: (note: string) => void;
  paymentMethod: string;
  setPaymentMethod: (method: string) => void;
  copiedBank: boolean;
  setCopiedBank: (copied: boolean) => void;
  checkoutLoading: boolean;
  setCheckoutLoading: (loading: boolean) => void;
  orderPlacedNum: number | null;
  setOrderPlacedNum: (num: number | null) => void;
  handleCheckoutSubmit: (e: React.FormEvent) => Promise<void>;

  // Promotions & Pricing Calculated Values
  cartCount: number;
  cartTotal: number;
  finalTotal: number;
  deliveryFee: number;
  totalDiscount: number;
  bundleDiscount: number;
  appliedCoupon: Promotion | null;
  setAppliedCoupon: (promo: Promotion | null) => void;
  couponCode: string;
  setCouponCode: (code: string) => void;
  couponError: string;
  setCouponError: (err: string) => void;
  couponSuccess: string;
  setCouponSuccess: (msg: string) => void;
  handleApplyCoupon: () => void;
  handleRemoveCoupon: () => void;
  hasFreeDelivery: boolean;
  bestAutoPromo: Promotion | null;
  maxAutoDiscount: number;
  couponDiscount: number;
  STANDARD_DELIVERY_FEE: number;
  currencySymbol: string;

  // Recurring & Scheduled Delivery States
  isRecurring: boolean;
  setIsRecurring: (val: boolean) => void;
  recurringFrequency: "daily" | "weekly" | "monthly";
  setRecurringFrequency: (val: "daily" | "weekly" | "monthly") => void;
  recurringStartDate: string;
  setRecurringStartDate: (date: string) => void;
  recurringDeliveryTime: string;
  setRecurringDeliveryTime: (time: string) => void;

  // Cart Operations
  addToCart: (product: Product & { selectedOptions?: string[]; priceOverride?: number }) => void;
  removeFromCart: (productId: string, selectedOptions?: string[]) => void;
  clearCart: () => void;

  // Design Theme
  selectedTheme: any;
  selectedThemeName: string;
  loading: boolean;
  error: string;

  // Reviews Modal & Form States
  reviewModalOpen: boolean;
  setReviewModalOpen: (open: boolean) => void;
  reviewRating: number;
  setReviewRating: (rating: number) => void;
  reviewName: string;
  setReviewName: (name: string) => void;
  reviewEmail: string;
  setReviewEmail: (email: string) => void;
  reviewComment: string;
  setReviewComment: (comment: string) => void;
  reviewSubmitting: boolean;
  setReviewSubmitting: (submitting: boolean) => void;
  reviewMessage: string;
  setReviewMessage: (msg: string) => void;
  reviewError: string;
  setReviewError: (err: string) => void;
  handleReviewSubmit: (e: React.FormEvent) => Promise<void>;

  // Placed Orders Slide-Over
  ordersOpen: boolean;
  setOrdersOpen: (open: boolean) => void;
  myOrders: any[];
  setMyOrders: React.Dispatch<React.SetStateAction<any[]>>;
  ordersLoading: boolean;
  setOrdersLoading: (loading: boolean) => void;
  fetchMyOrdersList: () => Promise<void>;

  // Premium Campaign Banners
  merchantIsPremium: boolean;
  flashDeals: any[];
  showWelcomeOffer: boolean;
  setShowWelcomeOffer: (show: boolean) => void;
  showWinBack: boolean;
  setShowWinBack: (show: boolean) => void;
  showBirthdayBanner: boolean;
  setShowBirthdayBanner: (show: boolean) => void;
  showAbandonedCartReminder: boolean;
  setShowAbandonedCartReminder: (show: boolean) => void;
  dismissWelcomeOffer: () => void;
  dismissWinBack: () => void;
  dismissBirthdayBanner: () => void;
  dismissAbandonedCart: () => void;
  enabledCampaigns: any[];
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

const StorefrontContext = createContext<StorefrontContextProps | undefined>(undefined);

export const palettes = {
  warm: {
    bg: "#FFFBF5",
    cardBg: "#FFFDFB",
    headerBg: "#F7EFE5",
    textForest: "#674188",
    textMuted: "#8C7B99",
    buttonBg: "#674188",
    buttonText: "#FFFFFF",
    border: "#E2BFB3",
    tagBg: "#F4EBF7",
    accent: "#EAA542",
    accentLight: "#FFF5E6",
    footerBg: "#FAF3E8",
  },
  dark: {
    bg: "#0F172A",
    cardBg: "#1E293B",
    headerBg: "#1E293B",
    textForest: "#F8FAFC",
    textMuted: "#94A3B8",
    buttonBg: "#10B981",
    buttonText: "#FFFFFF",
    border: "#334155",
    tagBg: "#1E293B",
    accent: "#10B981",
    accentLight: "#064E3B",
    footerBg: "#0B0F19",
  },
  classic: {
    bg: "#FAF9F5",
    cardBg: "#FFFFFF",
    headerBg: "#FFFFFF",
    textForest: "#1A3B32",
    textMuted: "#7A8A85",
    buttonBg: "#1A3B32",
    buttonText: "#FAF6EE",
    border: "#E1DDD0",
    tagBg: "#FAF6EE",
    accent: "#EAA542",
    accentLight: "#FFF8ED",
    footerBg: "#FAF9F5",
  },
  templateone: {
    bg: "#000000",
    cardBg: "#0D0D0D",
    headerBg: "rgba(0, 0, 0, 0.85)",
    textForest: "#FFFFFF",
    textMuted: "rgba(255, 255, 255, 0.70)",
    buttonBg: "#D71920",
    buttonText: "#FFFFFF",
    border: "rgba(255, 255, 255, 0.14)",
    tagBg: "rgba(244, 188, 32, 0.12)",
    accent: "#F4BC20",
    accentLight: "rgba(244, 188, 32, 0.12)",
    footerBg: "#000000",
  },
};

export const StorefrontProvider: React.FC<{ slug: string; children: React.ReactNode }> = ({ slug, children }) => {
  const [config, setConfig] = useState<SiteConfig | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [reviews, setReviews] = useState<any[]>([]);
  const [promotions, setPromotions] = useState<Promotion[]>([]);
  const [paymentSettings, setPaymentSettings] = useState<any>(null);
  
  const [cart, setCart] = useState<CartItem[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [customer, setCustomer] = useState<any>(null);
  const [paymentMethod, setPaymentMethod] = useState("Pay on Delivery");
  const [copiedBank, setCopiedBank] = useState(false);

  // Auth form states
  const [authOpen, setAuthOpen] = useState(false);
  const [authMode, setAuthMode] = useState<"login" | "signup">("login");
  const [authName, setAuthName] = useState("");
  const [authEmail, setAuthEmail] = useState("");
  const [authPassword, setAuthPassword] = useState("");
  const [authPhone, setAuthPhone] = useState("");
  const [authAddress, setAuthAddress] = useState("");
  const [authDob, setAuthDob] = useState("");
  const [authError, setAuthError] = useState("");
  const [authLoading, setAuthLoading] = useState(false);

  // Checkout form states
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [deliveryAddress, setDeliveryAddress] = useState("");
  const [deliveryPhone, setDeliveryPhone] = useState("");
  const [deliveryNote, setDeliveryNote] = useState("");
  const [checkoutLoading, setCheckoutLoading] = useState(false);
  const [orderPlacedNum, setOrderPlacedNum] = useState<number | null>(null);

  // Recurring & Scheduled Order states
  const [isRecurring, setIsRecurring] = useState(false);
  const [recurringFrequency, setRecurringFrequency] = useState<"daily" | "weekly" | "monthly">("weekly");
  const [recurringStartDate, setRecurringStartDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    return d.toISOString().split("T")[0];
  });
  const [recurringDeliveryTime, setRecurringDeliveryTime] = useState("12:00 PM");

  // Promotions states
  const [couponCode, setCouponCode] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState<Promotion | null>(null);
  const [couponError, setCouponError] = useState("");
  const [couponSuccess, setCouponSuccess] = useState("");

  // Reviews states
  const [reviewModalOpen, setReviewModalOpen] = useState(false);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewName, setReviewName] = useState("");
  const [reviewEmail, setReviewEmail] = useState("");
  const [reviewComment, setReviewComment] = useState("");
  const [reviewSubmitting, setReviewSubmitting] = useState(false);
  const [reviewMessage, setReviewMessage] = useState("");
  const [reviewError, setReviewError] = useState("");

  // Placed orders states
  const [ordersOpen, setOrdersOpen] = useState(false);
  const [myOrders, setMyOrders] = useState<any[]>([]);
  const [ordersLoading, setOrdersLoading] = useState(false);

  // Premium Campaign States
  const [merchantIsPremium, setMerchantIsPremium] = useState(false);
  const [flashDeals, setFlashDeals] = useState<any[]>([]);
  const [enabledCampaigns, setEnabledCampaigns] = useState<any[]>([]);
  const [showWelcomeOffer, setShowWelcomeOffer] = useState(false);
  const [showWinBack, setShowWinBack] = useState(false);
  const [showBirthdayBanner, setShowBirthdayBanner] = useState(false);
  const [showAbandonedCartReminder, setShowAbandonedCartReminder] = useState(false);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Saved addresses state
  const [savedAddresses, setSavedAddresses] = useState<any[]>([]);
  const [selectedAddressId, setSelectedAddressId] = useState<string | null>(null);

  const fetchSavedAddresses = async () => {
    const token = typeof window !== "undefined" ? localStorage.getItem("storefront_token") : null;
    if (!token) return;
    try {
      const res = await fetch("/api/customers/addresses", {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const addrs = await res.json();
        setSavedAddresses(addrs || []);
        if (addrs && addrs.length > 0) {
          const defaultAddr = addrs.find((a: any) => a.isDefault) || addrs[0];
          setSelectedAddressId(defaultAddr._id);
          if (!deliveryAddress) {
            setDeliveryAddress(defaultAddr.address || "");
            if (defaultAddr.deliveryNote) setDeliveryNote(defaultAddr.deliveryNote);
          }
        }
      }
    } catch (e) {
      console.error("Failed to fetch saved addresses:", e);
    }
  };

  const addSavedAddress = async (addrData: any) => {
    const token = typeof window !== "undefined" ? localStorage.getItem("storefront_token") : null;
    if (!token) return;
    try {
      const res = await fetch("/api/customers/addresses", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(addrData),
      });
      if (res.ok) {
        const updatedAddrs = await res.json();
        setSavedAddresses(updatedAddrs || []);
      }
    } catch (e) {
      console.error("Failed to save address:", e);
    }
  };

  const deleteSavedAddress = async (addressId: string) => {
    const token = typeof window !== "undefined" ? localStorage.getItem("storefront_token") : null;
    if (!token) return;
    try {
      const res = await fetch(`/api/customers/addresses/${addressId}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const updatedAddrs = await res.json();
        setSavedAddresses(updatedAddrs || []);
        if (selectedAddressId === addressId) {
          setSelectedAddressId(updatedAddrs[0]?._id || null);
        }
      }
    } catch (e) {
      console.error("Failed to delete address:", e);
    }
  };

  const setDefaultAddress = async (addressId: string) => {
    const token = typeof window !== "undefined" ? localStorage.getItem("storefront_token") : null;
    if (!token) return;
    try {
      const res = await fetch(`/api/customers/addresses/${addressId}/default`, {
        method: "PUT",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const updatedAddrs = await res.json();
        setSavedAddresses(updatedAddrs || []);
        setSelectedAddressId(addressId);
        const match = (updatedAddrs || []).find((a: any) => a._id === addressId);
        if (match) {
          setDeliveryAddress(match.address);
          if (match.deliveryNote) setDeliveryNote(match.deliveryNote);
        }
      }
    } catch (e) {
      console.error("Failed to set default address:", e);
    }
  };

  // Sync customer authentication session (Consolidated localStorage keys)
  useEffect(() => {
    const token = localStorage.getItem("storefront_token");
    const stored = localStorage.getItem("storefront_customer");
    if (stored) {
      try {
        const parsed = JSON.parse(stored);
        setCustomer(parsed);
        setDeliveryAddress(parsed.address || "");
        setDeliveryPhone(parsed.phone || "");
        setReviewName(parsed.name || "");
        setReviewEmail(parsed.email || "");
        if (parsed.addresses) setSavedAddresses(parsed.addresses);
      } catch (_) {}
    }
    if (token) {
      fetch("/api/customers/profile", {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      })
        .then((res) => {
          if (res.ok) return res.json();
          throw new Error("Stale token");
        })
        .then((latestCustomer) => {
          setCustomer(latestCustomer);
          if (latestCustomer.addresses) setSavedAddresses(latestCustomer.addresses);
          localStorage.setItem("storefront_customer", JSON.stringify(latestCustomer));
          fetchSavedAddresses();
        })
        .catch((err) => {
          console.error("Failed to load customer profile details:", err);
          localStorage.removeItem("storefront_token");
          localStorage.removeItem("storefront_customer");
          setCustomer(null);
        });
    }
  }, []);

  // Handle Stripe/Paystack redirect success callback
  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    const status = params.get("status");
    const pMethod = params.get("payment_method");
    if (status === "success" && pMethod && config?.userId) {
      const pendingOrder = localStorage.getItem("my247_pending_order");
      if (pendingOrder) {
        (async () => {
          setCheckoutLoading(true);
          try {
            const orderPayload = JSON.parse(pendingOrder);
            // Overwrite status to Paid/Accepted for successful online checkouts
            orderPayload.status = "Accepted"; 
            orderPayload.paymentMethod = pMethod === "stripe" ? "Stripe Card" : "Paystack";
            
            const res = await fetch("/api/orders/public", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify(orderPayload),
            });

            if (res.ok) {
              const order = await res.json();
              setOrderPlacedNum(order.orderNumber);
              setCart([]);
              setIsRecurring(false);
              setCheckoutOpen(false);
              setCartOpen(false);
              localStorage.removeItem("my247_pending_order");
              
              // Clean query parameters from URL without reloading
              const cleanUrl = window.location.pathname;
              window.history.replaceState({}, document.title, cleanUrl);
            }
          } catch (e) {
            console.error("Error finalizing payment redirect order:", e);
          } finally {
            setCheckoutLoading(false);
          }
        })();
      }
    }
  }, [config]);

  // Fetch all site specific configurations
  useEffect(() => {
    const RESERVED_SLUGS = ["chat", "dashboard", "pos", "support", "login", "onboarding", "site", "api", "design-system", "api-debug", "apply", "features"];
    if (!slug || RESERVED_SLUGS.includes(slug.toString().toLowerCase())) {
      setLoading(false);
      setError("");
      return;
    }
    (async () => {
      setLoading(true);
      try {
        const cfgRes = await fetch(`/api/website/public?slug=${slug}`);
        if (!cfgRes.ok) throw new Error("Restaurant not found.");
        const cfg: SiteConfig = await cfgRes.json();
        setConfig(cfg);

        if (cfg.userId) {
          const businessQuery = (cfg as any).businessId ? `&businessId=${(cfg as any).businessId}` : "";
          const [catRes, prodRes, revRes, promoRes, settingsRes, flashRes, campaignsRes] = await Promise.all([
            fetch(`/api/menu/public/categories?userId=${cfg.userId}${businessQuery}`),
            fetch(`/api/menu/public/products?userId=${cfg.userId}${businessQuery}`),
            fetch(`/api/reviews/public/${cfg.userId}`),
            fetch(`/api/marketing/public?merchantId=${cfg.userId}`),
            fetch(`/api/settings/public?userId=${cfg.userId}${businessQuery}`),
            fetch(`/api/marketing/public/flash-deals?merchantId=${cfg.userId}`),
            fetch(`/api/marketing/public/campaigns?merchantId=${cfg.userId}`),
          ]);
          if (catRes.ok) setCategories(await catRes.json());
          if (prodRes.ok) {
            const prods: Product[] = await prodRes.json();
            setProducts(prods.filter((p) => p.available !== false));
          }
          if (revRes.ok) setReviews(await revRes.json());
          if (promoRes.ok) setPromotions(await promoRes.json());
          if (settingsRes.ok) {
            const sData = await settingsRes.json();
            setPaymentSettings(sData);
            setMerchantIsPremium(sData.plan === "Premium");
          }
          if (flashRes.ok) setFlashDeals(await flashRes.json());
          if (campaignsRes.ok) setEnabledCampaigns(await campaignsRes.json());
        }
      } catch (err: any) {
        setError(err.message || "Failed to load.");
      } finally {
        setLoading(false);
      }
    })();
  }, [slug]);

  // --- Premium Campaign Trigger: Welcome Offer (first login) ---
  useEffect(() => {
    if (!merchantIsPremium || !customer) return;
    const isCampaignEnabled = enabledCampaigns.some(c => c.trigger === "First-Time Customer");
    if (!isCampaignEnabled) return;
    const key = `storefront_welcomed_${slug}_${customer.email}`;
    if (!localStorage.getItem(key)) {
      setShowWelcomeOffer(true);
    }
  }, [customer, merchantIsPremium, slug, enabledCampaigns]);

  const dismissWelcomeOffer = () => {
    if (customer) {
      localStorage.setItem(`storefront_welcomed_${slug}_${customer.email}`, "1");
    }
    setShowWelcomeOffer(false);
  };

  // --- Premium Campaign Trigger: Win-back (30+ days since last order) ---
  useEffect(() => {
    if (!merchantIsPremium || !customer || myOrders.length === 0) return;
    const isCampaignEnabled = enabledCampaigns.some(c => c.trigger === "Inactive Customer (30 Days)");
    if (!isCampaignEnabled) return;
    const sorted = [...myOrders].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    const lastOrderDate = new Date(sorted[0].createdAt);
    const daysSince = (Date.now() - lastOrderDate.getTime()) / (1000 * 60 * 60 * 24);
    if (daysSince >= 30) {
      const dismissKey = `storefront_winback_dismissed_${slug}_${customer.email}`;
      if (!sessionStorage.getItem(dismissKey)) {
        setShowWinBack(true);
      }
    }
  }, [myOrders, customer, merchantIsPremium, slug, enabledCampaigns]);

  const dismissWinBack = () => {
    if (customer) sessionStorage.setItem(`storefront_winback_dismissed_${slug}_${customer.email}`, "1");
    setShowWinBack(false);
  };

  // --- Premium Campaign Trigger: Birthday Banner ---
  useEffect(() => {
    if (!merchantIsPremium || !customer?.dob) return;
    const today = new Date();
    const dob = new Date(customer.dob);
    if (today.getMonth() === dob.getMonth() && today.getDate() === dob.getDate()) {
      const dismissKey = `storefront_birthday_dismissed_${slug}_${customer.email}_${today.getFullYear()}`;
      if (!localStorage.getItem(dismissKey)) {
        setShowBirthdayBanner(true);
      }
    }
  }, [customer, merchantIsPremium, slug]);

  const dismissBirthdayBanner = () => {
    if (customer) {
      const year = new Date().getFullYear();
      localStorage.setItem(`storefront_birthday_dismissed_${slug}_${customer.email}_${year}`, "1");
    }
    setShowBirthdayBanner(false);
  };

  // --- Premium Campaign Trigger: Abandoned Cart (15 min timer) ---
  useEffect(() => {
    if (!merchantIsPremium || cart.length === 0) {
      setShowAbandonedCartReminder(false);
      return;
    }
    const isCampaignEnabled = enabledCampaigns.some(c => c.trigger === "Abandoned Cart");
    if (!isCampaignEnabled) {
      setShowAbandonedCartReminder(false);
      return;
    }
    const timer = setTimeout(() => {
      if (cart.length > 0 && !checkoutOpen) {
        const dismissKey = `storefront_abandoned_dismissed_${slug}`;
        if (!sessionStorage.getItem(dismissKey)) {
          setShowAbandonedCartReminder(true);
        }
      }
    }, 15 * 60 * 1000); // 15 minutes
    return () => clearTimeout(timer);
  }, [cart, merchantIsPremium, checkoutOpen, slug, enabledCampaigns]);

  const dismissAbandonedCart = () => {
    sessionStorage.setItem(`storefront_abandoned_dismissed_${slug}`, "1");
    setShowAbandonedCartReminder(false);
  };

  // Handle default selected payment method setup
  useEffect(() => {
    if (paymentSettings) {
      if (paymentSettings.payOnDelivery?.enabled !== false) {
        setPaymentMethod("Pay on Delivery");
      } else if (paymentSettings.stripe?.enabled) {
        setPaymentMethod("Stripe Card");
      } else if (paymentSettings.bankTransfer?.enabled) {
        setPaymentMethod("Bank Transfer");
      } else if (paymentSettings.paystack?.enabled) {
        setPaymentMethod("Paystack");
      } else if (paymentSettings.flutterwave?.enabled) {
        setPaymentMethod("Flutterwave");
      } else if (paymentSettings.paypal?.enabled) {
        setPaymentMethod("PayPal");
      } else if (paymentSettings.payoneer?.enabled) {
        setPaymentMethod("Payoneer");
      } else {
        setPaymentMethod("Pay on Delivery");
      }
    }
  }, [paymentSettings]);

  // Capture referral code from URL search params
  useEffect(() => {
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      const ref = params.get("ref");
      if (ref) {
        localStorage.setItem(`storefront_ref_code_${slug}`, ref);
      }
    }
  }, [slug]);

  // Calculations
  const cartCount = cart.reduce((s, i) => s + i.qty, 0);
  const cartTotal = cart.reduce((s, i) => s + i.price * i.qty, 0);

  const STANDARD_DELIVERY_FEE = paymentSettings?.deliveryFee !== undefined ? paymentSettings.deliveryFee : 3.50;

  const hasFreeDelivery = promotions.some(p => {
    if (p.type !== "Free Delivery" || p.status !== "Active") return false;
    const nowStr = new Date().toISOString().split("T")[0];
    if (p.startDate && nowStr < p.startDate) return false;
    if (p.endDate && nowStr > p.endDate) return false;
    if (p.currentUsage >= p.maxUsage) return false;
    return cartTotal >= p.minOrder;
  });

  const deliveryFee = hasFreeDelivery ? 0 : STANDARD_DELIVERY_FEE;

  const parseDiscountValue = (valStr: string, total: number): number => {
    if (!valStr) return 0;
    const cleanStr = valStr.trim();
    if (cleanStr.endsWith("%")) {
      const percentage = parseFloat(cleanStr.replace("%", ""));
      if (isNaN(percentage)) return 0;
      return (percentage / 100) * total;
    } else {
      const numeric = parseFloat(cleanStr.replace(/[₦£$]/g, ""));
      if (isNaN(numeric)) return 0;
      return numeric;
    }
  };

  let bestAutoPromo: Promotion | null = null;
  let maxAutoDiscount = 0;
  for (const p of promotions) {
    if (p.type !== "Automatic Discount" || p.status !== "Active") continue;
    const nowStr = new Date().toISOString().split("T")[0];
    if (p.startDate && nowStr < p.startDate) continue;
    if (p.endDate && nowStr > p.endDate) continue;
    if (p.currentUsage >= p.maxUsage) continue;
    if (cartTotal < p.minOrder) continue;

    const discountAmt = parseDiscountValue(p.value, cartTotal);
    if (discountAmt > maxAutoDiscount) {
      maxAutoDiscount = discountAmt;
      bestAutoPromo = p;
    }
  }

  let couponDiscount = 0;
  if (appliedCoupon) {
    if (cartTotal >= appliedCoupon.minOrder) {
      couponDiscount = parseDiscountValue(appliedCoupon.value, cartTotal);
    } else {
      couponDiscount = 0;
    }
  }

  // Dynamic category-based bundle discount (Premium only, >= 2 unique categories)
  let bundleDiscount = 0;
  if (merchantIsPremium && cart.length > 0) {
    const uniqueCategories = new Set(cart.map(item => item.categoryId));
    if (uniqueCategories.size >= 2) {
      bundleDiscount = parseFloat((cartTotal * 0.10).toFixed(2));
    }
  }

  const totalDiscount = maxAutoDiscount + couponDiscount + bundleDiscount;
  const finalTotal = Math.max(0, cartTotal + deliveryFee - totalDiscount);

  // Handlers
  const handleApplyCoupon = () => {
    setCouponError("");
    setCouponSuccess("");
    if (!couponCode.trim()) {
      setCouponError("Please enter a coupon code.");
      return;
    }

    const codeToSearch = couponCode.toUpperCase().trim();
    const match = promotions.find(p => p.type === "Coupon Code" && p.code?.toUpperCase().trim() === codeToSearch);

    if (!match) {
      setCouponError("Invalid coupon code.");
      return;
    }

    if (match.status !== "Active") {
      setCouponError("This coupon is no longer active.");
      return;
    }

    const nowStr = new Date().toISOString().split("T")[0];
    if (match.startDate && nowStr < match.startDate) {
      setCouponError(`This coupon is not active yet (starts ${match.startDate}).`);
      return;
    }
    if (match.endDate && nowStr > match.endDate) {
      setCouponError("This coupon has expired.");
      return;
    }

    if (match.currentUsage >= match.maxUsage) {
      setCouponError("This coupon usage limit has been reached.");
      return;
    }

    if (cartTotal < match.minOrder) {
      setCouponError(`Minimum spend of ${currencySymbol}${match.minOrder.toFixed(2)} required for this coupon.`);
      return;
    }

    setAppliedCoupon(match);
    setCouponSuccess(`Coupon "${match.code}" applied successfully!`);
  };

  const handleRemoveCoupon = () => {
    setAppliedCoupon(null);
    setCouponCode("");
    setCouponSuccess("");
    setCouponError("");
  };

  const addToCart = (p: Product & { selectedOptions?: string[]; priceOverride?: number }) => {
    setCart((prev) => {
      const optsJson = JSON.stringify(p.selectedOptions || []);
      const e = prev.find((i) => i._id === p._id && JSON.stringify(i.selectedOptions || []) === optsJson);
      if (e) {
        return prev.map((i) =>
          i._id === p._id && JSON.stringify(i.selectedOptions || []) === optsJson
            ? { ...i, qty: i.qty + 1 }
            : i
        );
      } else {
        return [...prev, { ...p, price: p.priceOverride !== undefined ? p.priceOverride : p.price, qty: 1 }];
      }
    });
  };

  const removeFromCart = (productId: string, selectedOptions?: string[]) => {
    setCart((prev) => {
      const optsJson = JSON.stringify(selectedOptions || []);
      let found = false;
      return prev
        .map((i) => {
          const itemOptsJson = JSON.stringify(i.selectedOptions || []);
          if (i._id === productId && itemOptsJson === optsJson && !found) {
            found = true;
            return { ...i, qty: i.qty - 1 };
          }
          return i;
        })
        .filter((i) => i.qty > 0);
    });
  };

  const clearCart = () => {
    setCart([]);
    setAppliedCoupon(null);
    setCouponCode("");
  };

  const handleSignOut = () => {
    localStorage.removeItem("storefront_customer");
    localStorage.removeItem("storefront_token");
    setCustomer(null);
    setSavedAddresses([]);
    setSelectedAddressId(null);
    setCheckoutOpen(false);
    setOrdersOpen(false);
    setReviewName("");
    setReviewEmail("");
    setAuthDob("");
  };

  const handleGoogleLogin = async (credential: string) => {
    setAuthError("");
    setAuthLoading(true);

    try {
      const storedRef = typeof window !== "undefined" ? localStorage.getItem(`storefront_ref_code_${slug}`) : null;
      const res = await fetch("/api/customers/google-login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          credential,
          merchantId: config?.userId,
          refCode: storedRef || undefined,
        }),
      });

      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.message || "Google sign-in failed");
      }

      const data = await res.json();
      const authenticatedCustomer = data.customer;
      const token = data.access_token;

      if (token) {
        localStorage.setItem("storefront_token", token);
      }
      localStorage.setItem("storefront_customer", JSON.stringify(authenticatedCustomer));

      setCustomer(authenticatedCustomer);
      setDeliveryAddress(authenticatedCustomer.address || "");
      setDeliveryPhone(authenticatedCustomer.phone || "");
      setReviewName(authenticatedCustomer.name || "");
      setReviewEmail(authenticatedCustomer.email || "");
      setAuthOpen(false);
      setAuthError("");

      if (authenticatedCustomer.addresses) {
        setSavedAddresses(authenticatedCustomer.addresses);
      }
      fetchSavedAddresses();

      if (cart.length > 0) {
        setCheckoutOpen(true);
      }
    } catch (err: any) {
      setAuthError(err.message || "Google sign-in failed");
    } finally {
      setAuthLoading(false);
    }
  };

  // Shared submit actions
  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError("");
    setAuthLoading(true);

    try {
      const isSignup = authMode === "signup";
      const url = `/api/customers/${isSignup ? "register" : "login"}`;
      const storedRef = typeof window !== "undefined" ? localStorage.getItem(`storefront_ref_code_${slug}`) : null;
      const payload = isSignup
        ? {
            name: authName,
            email: authEmail,
            password: authPassword,
            phone: authPhone,
            address: authAddress,
            dob: authDob,
            merchantId: config?.userId,
            refCode: storedRef || undefined,
          }
        : { email: authEmail, password: authPassword, merchantId: config?.userId };

      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.message || "Authentication failed");
      }

      const data = await res.json();
      const authenticatedCustomer = data.customer;
      const token = data.access_token;

      if (token) {
        localStorage.setItem("storefront_token", token);
      }
      localStorage.setItem("storefront_customer", JSON.stringify(authenticatedCustomer));

      setCustomer(authenticatedCustomer);
      setDeliveryAddress(authenticatedCustomer.address || "");
      setDeliveryPhone(authenticatedCustomer.phone || "");
      setReviewName(authenticatedCustomer.name || "");
      setReviewEmail(authenticatedCustomer.email || "");
      setAuthOpen(false);
      setAuthError("");

      fetchSavedAddresses();

      if (cart.length > 0) {
        setCheckoutOpen(true);
      }
    } catch (err: any) {
      setAuthError(err.message || "An error occurred");
    } finally {
      setAuthLoading(false);
    }
  };

  const handleCheckoutSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!deliveryAddress.trim() || !deliveryPhone.trim()) {
      alert("Address and phone are required for delivery checkout.");
      return;
    }
    setCheckoutLoading(true);

    try {
      const orderPayload = {
        merchantId: config?.userId,
        ...(config && (config as any).businessId ? { businessId: (config as any).businessId } : {}),
        tableNum: 0,
        guestCount: 1,
        items: cart.map((i) => ({
          name: i.name,
          price: i.price,
          qty: i.qty,
          mods: i.selectedOptions || [],
        })),
        subtotal: cartTotal,
        discount: totalDiscount,
        total: finalTotal,
        paymentMethod,
        status: "Held",
        customerId: customer?._id,
        customerName: customer?.name || "Online Customer",
        customerEmail: customer?.email || "",
        customerPhone: deliveryPhone,
        deliveryAddress,
        fulfillmentType: "Delivery",
        customerNote: deliveryNote,
        isRecurring,
        recurringFrequency: isRecurring ? recurringFrequency : null,
        recurringStartDate: isRecurring ? recurringStartDate : null,
        recurringDeliveryTime: isRecurring ? recurringDeliveryTime : null,
        recurringStatus: isRecurring ? "active" : undefined,
      };

      if (paymentMethod === "Stripe Card") {
        localStorage.setItem("my247_pending_order", JSON.stringify(orderPayload));
        const callbackUrl = `${window.location.origin}/${slug}/checkout`;
        const res = await fetch("/api/payments/stripe/session", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            merchantId: config?.userId,
            amount: finalTotal,
            currency: paymentSettings?.currency || "USD",
            email: customer?.email || "customer@my247.food",
            callbackUrl,
          }),
        });
        if (!res.ok) {
          const err = await res.json();
          throw new Error(err.message || "Failed to initialize Stripe checkout.");
        }
        const data = await res.json();
        window.location.href = data.checkoutUrl;
        return;
      }

      if (paymentMethod === "Paystack") {
        localStorage.setItem("my247_pending_order", JSON.stringify(orderPayload));
        const callbackUrl = `${window.location.origin}/${slug}/checkout`;
        const res = await fetch("/api/payments/paystack/initialize", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            merchantId: config?.userId,
            amount: finalTotal,
            email: customer?.email || "customer@my247.food",
            callbackUrl,
          }),
        });
        if (!res.ok) {
          const err = await res.json();
          throw new Error(err.message || "Failed to initialize Paystack checkout.");
        }
        const data = await res.json();
        window.location.href = data.checkoutUrl;
        return;
      }

      const res = await fetch("/api/orders/public", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(orderPayload),
      });

      if (!res.ok) throw new Error("Failed to process order");
      const order = await res.json();

      if (appliedCoupon && appliedCoupon.code) {
        try {
          await fetch("/api/marketing/public/use-coupon", {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ code: appliedCoupon.code, merchantId: config?.userId }),
          });
        } catch (err) {
          console.error("Failed to increment coupon usage:", err);
        }
      }

      setOrderPlacedNum(order.orderNumber);
      setCart([]);
      setCheckoutOpen(false);
      setCartOpen(false);
      setAppliedCoupon(null);
      setCouponCode("");
      setCouponSuccess("");
      setCouponError("");
    } catch (err) {
      alert("There was an issue processing your order. Please try again.");
    } finally {
      setCheckoutLoading(false);
    }
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewName.trim() || !reviewEmail.trim() || !reviewComment.trim()) {
      setReviewError("Please fill out all review fields.");
      return;
    }
    if (!config?.userId) {
      setReviewError("Merchant configuration missing.");
      return;
    }
    setReviewSubmitting(true);
    setReviewError("");
    setReviewMessage("");
    try {
      const res = await fetch("/api/reviews/public", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          rating: reviewRating,
          customerName: reviewName,
          customerEmail: reviewEmail,
          comment: reviewComment,
          merchantId: config.userId,
          customerId: customer?._id || undefined,
        }),
      });

      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.message || "Failed to submit review.");
      }

      // Prepend review or update reviews list locally
      const newReview = await res.json();
      setReviews(prev => [newReview, ...prev]);

      setReviewMessage("Thank you! Your review has been submitted and will be displayed once published.");
      setReviewComment("");
      setReviewRating(5);
      setTimeout(() => {
        setReviewModalOpen(false);
        setReviewMessage("");
      }, 3000);
    } catch (err: any) {
      setReviewError(err.message || "Something went wrong.");
    } finally {
      setReviewSubmitting(false);
    }
  };

  const fetchMyOrdersList = async () => {
    if (!config?.userId) return;
    setOrdersLoading(true);
    try {
      const token = localStorage.getItem("storefront_token");
      const businessQuery = (config as any).businessId ? `&businessId=${(config as any).businessId}` : "";
      const res = await fetch(`/api/orders/customer?merchantId=${config.userId}${businessQuery}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      if (res.ok) {
        const list = await res.json();
        setMyOrders(list);
      }
    } catch (_) {
    } finally {
      setOrdersLoading(false);
    }
  };

  // Theme configuration resolve
  const isTemplateOne = config?.template === "templateone";
  const paletteTheme = config?.palette || "classic";
  const baseTheme = isTemplateOne
    ? palettes.templateone
    : palettes[paletteTheme] || palettes.classic;
  const selectedTheme = isTemplateOne
    ? {
        ...baseTheme,
        buttonBg: config?.primaryColor || baseTheme.buttonBg,
        buttonText: getContrastColor(config?.primaryColor || baseTheme.buttonBg),
      }
    : config?.primaryColor
      ? {
          ...baseTheme,
          textForest: config.primaryColor,
          buttonBg: config.primaryColor,
          buttonText: getContrastColor(config.primaryColor),
          tagBg: config.primaryColor + "15", // 8% opacity background tag
          accent: config.primaryColor,
        }
      : baseTheme;

  const currencySymbol = getCurrencySymbol(paymentSettings?.currency);
  const googleReviewUrl = paymentSettings?.googleReviewUrl || (config as any)?.googleReviewUrl || "";

  return (
    <StorefrontContext.Provider
      value={{
        slug,
        config,
        paymentSettings,
        googleReviewUrl,
        categories,
        products,
        reviews,
        setReviews,
        promotions,
        cart,
        setCart,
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
        setAuthError,
        authLoading,
        setAuthLoading,
        handleAuthSubmit,
        handleGoogleLogin,
        handleSignOut,
        customer,
        setCustomer,

        savedAddresses,
        setSavedAddresses,
        selectedAddressId,
        setSelectedAddressId,
        fetchSavedAddresses,
        addSavedAddress,
        deleteSavedAddress,
        setDefaultAddress,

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
        setCheckoutLoading,
        orderPlacedNum,
        setOrderPlacedNum,
        handleCheckoutSubmit,

        isRecurring,
        setIsRecurring,
        recurringFrequency,
        setRecurringFrequency,
        recurringStartDate,
        setRecurringStartDate,
        recurringDeliveryTime,
        setRecurringDeliveryTime,

        cartCount,
        cartTotal,
        finalTotal,
        deliveryFee,
        totalDiscount,
        bundleDiscount,
        appliedCoupon,
        setAppliedCoupon,
        couponCode,
        setCouponCode,
        couponError,
        setCouponError,
        couponSuccess,
        setCouponSuccess,
        handleApplyCoupon,
        handleRemoveCoupon,
        hasFreeDelivery,
        bestAutoPromo,
        maxAutoDiscount,
        couponDiscount,
        STANDARD_DELIVERY_FEE,
        currencySymbol,

        addToCart,
        removeFromCart,
        clearCart,

        selectedTheme,
        selectedThemeName: paletteTheme,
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
        setReviewSubmitting,
        reviewMessage,
        setReviewMessage,
        reviewError,
        setReviewError,
        handleReviewSubmit,

        ordersOpen,
        setOrdersOpen,
        myOrders,
        setMyOrders,
        ordersLoading,
        setOrdersLoading,
        fetchMyOrdersList,

        merchantIsPremium,
        flashDeals,
        showWelcomeOffer,
        setShowWelcomeOffer,
        showWinBack,
        setShowWinBack,
        showBirthdayBanner,
        setShowBirthdayBanner,
        showAbandonedCartReminder,
        setShowAbandonedCartReminder,
        dismissWelcomeOffer,
        dismissWinBack,
        dismissBirthdayBanner,
        dismissAbandonedCart,
        enabledCampaigns,
      }}
    >
      {children}
    </StorefrontContext.Provider>
  );
};

export const useStorefront = () => {
  const context = useContext(StorefrontContext);
  if (!context) {
    throw new Error("useStorefront must be used within a StorefrontProvider");
  }
  return context;
};
