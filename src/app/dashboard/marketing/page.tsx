"use client";

import React, { useState, useEffect } from "react";
import { getCurrencySymbol } from "../../../utils/currency";
import { 
  Tag, Plus, RefreshCw, Search, ToggleLeft, ToggleRight, Trash2, 
  Edit3, Calendar, Mail, MessageSquare, Play, Settings, AlertCircle, Loader2,
  Share2, Download, Smartphone, Sparkles, Globe, Copy, Check,
  Lock, Gift, Award, Coins, Users, Percent, Contact, Upload, Image as ImageIcon
} from "lucide-react";
import { Dialog } from "@/components/ui/Dialog";
import { TextField } from "@/components/ui/TextField";
import { Button } from "@/components/ui/Button";
import { Checkbox } from "@/components/ui/Checkbox";
import { Snackbar } from "@/components/ui/Snackbar";

// Types
interface Promotion {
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

interface Campaign {
  _id: string;
  name: string;
  channel: "Email" | "SMS";
  trigger: "Abandoned Cart" | "First-Time Customer" | "Inactive Customer (30 Days)";
  status: "Active" | "Inactive";
  recipientsCount: number;
}

// Canvas Drawing Helper Functions
function drawRoundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  if (w < 2 * r) r = w / 2;
  if (h < 2 * r) r = h / 2;
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function wrapText(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, maxWidth: number, lineHeight: number) {
  const words = text.split(" ");
  let line = "";
  let currentY = y;
  for (let n = 0; n < words.length; n++) {
    const testLine = line + words[n] + " ";
    const metrics = ctx.measureText(testLine);
    const testWidth = metrics.width;
    if (testWidth > maxWidth && n > 0) {
      ctx.fillText(line, x, currentY);
      line = words[n] + " ";
      currentY += lineHeight;
    } else {
      line = testLine;
    }
  }
  ctx.fillText(line, x, currentY);
  return currentY + lineHeight;
}

const CAMPAIGN_TEMPLATES = [
  {
    id: "welcome",
    name: "Welcome Offers",
    icon: Sparkles,
    defaultSubject: "Welcome to our store! 🎁",
    defaultBody: "Hi {CustomerName},\n\nThank you for signing up at {BusinessName}! We're thrilled to have you. Use coupon code {CouponCode} at checkout to get 10% off your first order.\n\nShop now: {StoreUrl}",
    defaultCoupon: "WELCOME10"
  },
  {
    id: "winback",
    name: "Win-back Campaigns",
    icon: RefreshCw,
    defaultSubject: "We miss you! Here's a special treat 🍕",
    defaultBody: "Hi {CustomerName},\n\nIt's been a while since your last order at {BusinessName}. We miss you! We've prepared a special return gift for you. Use code {CouponCode} to get 15% off your next purchase.\n\nBrowse menu: {StoreUrl}",
    defaultCoupon: "MISSYOU15"
  },
  {
    id: "birthday",
    name: "Birthday Discounts",
    icon: Gift,
    defaultSubject: "Happy Birthday from {BusinessName}! 🎂",
    defaultBody: "Happy Birthday {CustomerName}! 🎈\n\nWe hope you have a wonderful day. To celebrate your birthday, we're giving you a special dessert/gift coupon. Apply code {CouponCode} on your checkout order!\n\nTreat yourself: {StoreUrl}",
    defaultCoupon: "HBD20"
  },
  {
    id: "abandoned",
    name: "Abandoned Cart Reminders",
    icon: Tag,
    defaultSubject: "Did you forget something delicious? 🛒",
    defaultBody: "Hi {CustomerName},\n\nYou left some items in your cart at {BusinessName}. Don't miss out on enjoying them! Complete your checkout now and get 5% off with code {CouponCode}.\n\nComplete order: {StoreUrl}",
    defaultCoupon: "FINISH5"
  },
  {
    id: "announcement",
    name: "New Menu Announcements",
    icon: Globe,
    defaultSubject: "New arrivals on our menu! 📢",
    defaultBody: "Hey {CustomerName},\n\nWe've just added some amazing new items to our selection at {BusinessName}! Be the first to try them. Use coupon code {CouponCode} for a special tasting discount.\n\nDiscover new additions: {StoreUrl}",
    defaultCoupon: "NEWITEMS"
  },
  {
    id: "seasonal",
    name: "Seasonal Promotions",
    icon: Calendar,
    defaultSubject: "Celebrate the season with us! 🍂",
    defaultBody: "Hi {CustomerName},\n\nSeasonal specials are now live at {BusinessName}! Enjoy the tastes of the season with our special collection. Use coupon code {CouponCode} for an exclusive discount.\n\nView details: {StoreUrl}",
    defaultCoupon: "SEASONAL"
  },
  {
    id: "flash",
    name: "Flash Deals",
    icon: Play,
    defaultSubject: "⚡ Flash Sale: 24 Hours Only!",
    defaultBody: "Hi {CustomerName},\n\nQuick! We're running an exclusive 24-hour flash sale at {BusinessName}. Get a massive discount on your order using code {CouponCode} before it ends!\n\nOrder instantly: {StoreUrl}",
    defaultCoupon: "FLASH50"
  }
];

const renderCardMockup = (
  businessName: string,
  discountVal: string,
  discountType: "percentage" | "fixed",
  maxUsage: string,
  code: string,
  style: "gold" | "emerald" | "midnight" | "rose" | "custom",
  logoImg: string,
  storeUrl: string,
  isPreview: boolean,
  currSymbol: string,
  elementId: string = "ebc-card-preview",
  customBgImg?: string
) => {
  // Select gradient based on style
  let cardBg = "from-[#D4AF37] via-[#AA7C11] to-[#674C06]"; // gold
  let borderTheme = "border-[#ffd700]/30 shadow-[#aa7c11]/15";
  let fontTheme = "font-serif text-[#F8F1D4]";
  let labelTheme = "text-[#F8F1D4]/60";

  if (style === "emerald") {
    cardBg = "from-[#0B4D3A] via-[#05231a] to-[#010a08]";
    borderTheme = "border-[#10b981]/25 shadow-black/40";
    fontTheme = "font-serif text-[#D1FAE5]";
    labelTheme = "text-[#D1FAE5]/65";
  } else if (style === "midnight") {
    cardBg = "from-neutral-900 via-neutral-950 to-black";
    borderTheme = "border-neutral-800 shadow-black/50";
    fontTheme = "font-sans text-neutral-100";
    labelTheme = "text-neutral-400";
  } else if (style === "rose") {
    cardBg = "from-rose-800 via-pink-900 to-rose-950";
    borderTheme = "border-rose-700/35 shadow-black/45";
    fontTheme = "font-serif text-rose-100";
    labelTheme = "text-rose-200/65";
  } else if (style === "custom") {
    cardBg = "bg-neutral-900";
    borderTheme = "border-white/20 shadow-black/50";
    fontTheme = "font-sans text-white";
    labelTheme = "text-white/75";
  }

  const cleanBusinessName = businessName || "Our Store";
  const limitText = `Valid for ${maxUsage} use${parseInt(maxUsage) > 1 ? "s" : ""}`;
  const qrTargetUrl = code !== "XXXX-XXXX" ? `${storeUrl}?code=${code}` : storeUrl;

  const hasCustomBg = style === "custom" && Boolean(customBgImg);

  return (
    <div id={elementId} className={`w-full max-w-[380px] aspect-[1.586/1] rounded-2xl p-5 border relative overflow-hidden flex flex-col justify-between shadow-xl text-white select-none ${hasCustomBg ? "bg-neutral-950" : `bg-gradient-to-br ${cardBg}`} ${borderTheme}`}>
      {hasCustomBg ? (
        <>
          {/* Custom background image */}
          <img src={customBgImg} alt="Custom Card Background" className="absolute inset-0 w-full h-full object-cover z-0" />
          {/* Faint black overlay so text is clearly visible */}
          <div className="absolute inset-0 bg-black/60 z-0 pointer-events-none" />
        </>
      ) : (
        <>
          {/* Decorative refractions */}
          <div className="absolute -right-16 -bottom-16 w-48 h-48 bg-white/5 rounded-full blur-2xl pointer-events-none" />
          <div className="absolute -left-16 -top-16 w-32 h-32 bg-white/10 rounded-full blur-xl pointer-events-none" />
        </>
      )}

      {/* Top row */}
      <div className="relative z-10 flex justify-between items-start w-full">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-full overflow-hidden bg-white/10 backdrop-blur-sm border border-white/20 flex items-center justify-center text-xs font-bold text-white shrink-0">
            {logoImg ? (
              <img src={logoImg} className="w-full h-full object-cover" alt="logo" />
            ) : (
              cleanBusinessName.slice(0, 1).toUpperCase()
            )}
          </div>
          <div className="min-w-0">
            <div className="text-xs font-bold tracking-wider capitalize truncate max-w-[140px] leading-tight">{cleanBusinessName}</div>
            <div className={`text-[7px] uppercase tracking-widest font-semibold mt-0.5 opacity-80 ${labelTheme}`}>Premium Partner</div>
          </div>
        </div>

        <span className="inline-block text-[7px] font-bold tracking-widest uppercase bg-white/10 backdrop-blur-sm border border-white/10 px-2 py-0.5 rounded-full">
          GIFT CARD
        </span>
      </div>

      {/* Middle row */}
      <div className="relative z-10 flex justify-between items-center w-full mt-2">
        <div className={fontTheme}>
          <div className="text-3xl font-extrabold tracking-tight leading-none flex items-baseline gap-1">
            {discountType === "percentage" ? `${discountVal}%` : `${currSymbol}${discountVal}`} 
            <span className="text-xs font-bold tracking-wider uppercase">OFF</span>
          </div>
          <div className={`text-[8px] font-semibold tracking-wider mt-1 uppercase opacity-90 ${labelTheme}`}>
            Storewide Discount · {limitText}
          </div>
        </div>

        <div className="w-16 h-16 bg-white p-1 rounded-xl shadow-md flex items-center justify-center shrink-0">
          <img
            src={`https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=${encodeURIComponent(qrTargetUrl)}`}
            alt="Store QR"
            className="w-14 h-14 object-contain"
          />
        </div>
      </div>

      {/* Bottom row */}
      <div className="relative z-10 flex justify-between items-end w-full border-t border-white/10 pt-2.5 mt-2">
        <div className="flex flex-col gap-0.5">
          <span className={`text-[6px] uppercase tracking-widest opacity-85 ${labelTheme}`}>Redeem Coupon Code</span>
          <span className="font-mono text-xs font-bold tracking-widest select-all bg-white/10 px-2 py-0.5 rounded border border-white/5">{code}</span>
        </div>

        <div className="text-right flex flex-col justify-end">
          <span className={`text-[6px] uppercase tracking-widest opacity-85 ${labelTheme}`}>Powered by</span>
          <span className="text-[8px] font-extrabold tracking-wider opacity-90">my247.food</span>
        </div>
      </div>
    </div>
  );
};

export default function MarketingPage() {
  const [activeTab, setActiveTab] = useState<"promotions" | "campaigns" | "statusShare" | "premiumCampaigns" | "referrals" | "eBusinessCard">("promotions");
  const [search, setSearch] = useState("");
  const [promotions, setPromotions] = useState<Promotion[]>([]);
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [loading, setLoading] = useState(false);

  // E-Business Card States
  const [ebcPhone, setEbcPhone] = useState("");
  const [ebcDiscountVal, setEbcDiscountVal] = useState("");
  const [ebcDiscountType, setEbcDiscountType] = useState<"percentage" | "fixed">("percentage");
  const [ebcMaxUsage, setEbcMaxUsage] = useState("1");
  const [ebcCardStyle, setEbcCardStyle] = useState<"gold" | "emerald" | "midnight" | "rose" | "custom">("gold");
  const [ebcCustomBg, setEbcCustomBg] = useState<string>("");
  const [ebcCreating, setEbcCreating] = useState(false);
  const [generatedEbc, setGeneratedEbc] = useState<{
    code: string;
    phone: string;
    discountVal: string;
    discountType: "percentage" | "fixed";
    maxUsage: string;
    cardStyle: "gold" | "emerald" | "midnight" | "rose" | "custom";
    customBg?: string;
  } | null>(null);

  // Referral campaign state variables
  const [referralConfig, setReferralConfig] = useState({
    enabled: false,
    friendRewardValue: 100,
    referrerRewardType: "Points" as "Points" | "Wallet",
    referrerRewardValue: 100,
  });
  const [referralStats, setReferralStats] = useState({
    totalReferrals: 0,
    pendingReferrals: 0,
    convertedReferrals: 0,
    suspectedAbuseCount: 0,
  });
  const [referralLogs, setReferralLogs] = useState<any[]>([]);
  const [savingReferralConfig, setSavingReferralConfig] = useState(false);
  const [loadingReferrals, setLoadingReferrals] = useState(false);

  // Premium Campaign States
  const [isPremium, setIsPremium] = useState(false);
  const [checkingPlan, setCheckingPlan] = useState(true);
  const [customers, setCustomers] = useState<any[]>([]);
  const [customersLoading, setCustomersLoading] = useState(false);

  const [selectedTemplateId, setSelectedTemplateId] = useState<string>("welcome");
  const [campaignSubject, setCampaignSubject] = useState("Welcome to our store! 🎁");
  const [campaignBody, setCampaignBody] = useState(
    "Hi {CustomerName},\n\nThank you for signing up at {BusinessName}! We're thrilled to have you. Use coupon code {CouponCode} at checkout to get 10% off your first order.\n\nShop now: {StoreUrl}"
  );
  const [campaignCouponCode, setCampaignCouponCode] = useState("WELCOME10");
  const [premiumCampaignSearch, setPremiumCampaignSearch] = useState("");

  // Flash Deal States
  const [flashDeals, setFlashDeals] = useState<any[]>([]);
  const [fdTitle, setFdTitle] = useState("");
  const [fdDescription, setFdDescription] = useState("");
  const [fdDiscount, setFdDiscount] = useState("");
  const [fdCoupon, setFdCoupon] = useState("");
  const [fdStartsAt, setFdStartsAt] = useState("");
  const [fdEndsAt, setFdEndsAt] = useState("");
  const [fdCreating, setFdCreating] = useState(false);

  // Status Share State Variables
  const [statusHeadline, setStatusHeadline] = useState("Freshly cooked meals, delivered straight to your door!");
  const [statusCta, setStatusCta] = useState("Order Now 🍔");
  const [statusStyle, setStatusStyle] = useState<"spotify" | "sunset" | "midnight" | "forest">("spotify");
  const [statusImageOption, setStatusImageOption] = useState<"logo" | "cover" | "product">("cover");
  const [selectedProductId, setSelectedProductId] = useState("");
  const [products, setProducts] = useState<any[]>([]);
  const [slug, setSlug] = useState("bistro");
  const [businessName, setBusinessName] = useState("Tasty Bites");
  const [logoImg, setLogoImg] = useState("");
  const [coverImg, setCoverImg] = useState("");
  const [copied, setCopied] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [currencySymbol, setCurrencySymbol] = useState("$");

  // Snackbar notifications
  const [toastOpen, setToastOpen] = useState(false);
  const [toastMsg, setToastMsg] = useState("");

  const triggerToast = (msg: string) => {
    setToastMsg(msg);
    setToastOpen(true);
  };

  // Helper: Get JWT Request Headers
  const getHeaders = () => {
    const token = typeof window !== "undefined" ? localStorage.getItem("jwt_token") : null;
    return {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${token}`,
    };
  };

  // Fetch marketing data
  const fetchMarketingData = async () => {
    setLoading(true);
    const curr = localStorage.getItem("my247_currency");
    setCurrencySymbol(getCurrencySymbol(curr));
    try {
      const headers = getHeaders();
      const promoRes = await fetch("/api/marketing/promotions", { headers });
      if (!promoRes.ok) throw new Error("Failed to fetch promotions");
      const promoData = await promoRes.json();
      setPromotions(promoData);

      const campaignRes = await fetch("/api/marketing/campaigns", { headers });
      if (!campaignRes.ok) throw new Error("Failed to fetch automated campaigns");
      const campaignData = await campaignRes.json();
      setCampaigns(campaignData);
    } catch (err: any) {
      triggerToast(err.message || "Error fetching marketing data");
    } finally {
      setLoading(false);
    }
  };

  // Load website settings and product data for Status Share
  const fetchAdditionalData = async () => {
    const token = localStorage.getItem("jwt_token");

    try {
      const headers = {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      };
      // Fetch Website
      const webRes = await fetch("/api/website", { headers });
      if (webRes.ok) {
        const webData = await webRes.json();
        if (webData.slug) setSlug(webData.slug);
        if (webData.logoImg) setLogoImg(webData.logoImg);
        if (webData.coverImg) setCoverImg(webData.coverImg);
      }
      // Fetch Settings
      const settingsRes = await fetch("/api/settings", { headers });
      if (settingsRes.ok) {
        const settingsData = await settingsRes.json();
        if (settingsData.businessName) setBusinessName(settingsData.businessName);
      }
      // Fetch Products
      const prodRes = await fetch("/api/menu/products", { headers });
      if (prodRes.ok) {
        const prodData = await prodRes.json();
        setProducts(prodData);
        if (prodData.length > 0) setSelectedProductId(prodData[0]._id);
      }
    } catch (err) {
      console.error("Failed to load layout and product data for share", err);
    }
  };

  const checkMerchantPlan = async () => {
    setCheckingPlan(true);
    const token = localStorage.getItem("jwt_token");
    if (!token) {
      setCheckingPlan(false);
      return;
    }
    try {
      const res = await fetch("/api/settings", {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });
      if (res.ok) {
        const settings = await res.json();
        setIsPremium(settings.plan === "Premium");
      }
    } catch (err) {
      console.error("Error checking plan", err);
    } finally {
      setCheckingPlan(false);
    }
  };

  const fetchCustomers = async () => {
    setCustomersLoading(true);
    try {
      const token = localStorage.getItem("jwt_token");
      const res = await fetch("/api/customers", {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json"
        }
      });
      if (res.ok) {
        const data = await res.json();
        setCustomers(data);
      }
    } catch (err) {
      console.error("Error fetching customers for campaigns", err);
    } finally {
      setCustomersLoading(false);
    }
  };

  // Flash Deal Handlers
  const fetchFlashDeals = async () => {
    try {
      const headers = getHeaders();
      const res = await fetch("/api/marketing/flash-deals", { headers });
      if (res.ok) setFlashDeals(await res.json());
    } catch (err) {
      console.error("Error fetching flash deals", err);
    }
  };

  const handleCreateFlashDeal = async () => {
    if (!fdTitle.trim() || !fdDiscount.trim() || !fdStartsAt || !fdEndsAt) {
      triggerToast("Please fill in title, discount, start and end time.");
      return;
    }
    setFdCreating(true);
    try {
      const headers = getHeaders();
      const res = await fetch("/api/marketing/flash-deals", {
        method: "POST",
        headers,
        body: JSON.stringify({
          title: fdTitle,
          description: fdDescription,
          discountValue: fdDiscount,
          couponCode: fdCoupon,
          startsAt: new Date(fdStartsAt).toISOString(),
          endsAt: new Date(fdEndsAt).toISOString(),
        }),
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.message || "Failed to create flash deal");
      }
      triggerToast("Flash deal created successfully!");
      setFdTitle(""); setFdDescription(""); setFdDiscount(""); setFdCoupon(""); setFdStartsAt(""); setFdEndsAt("");
      fetchFlashDeals();
    } catch (err: any) {
      triggerToast(err.message || "Error creating flash deal");
    } finally {
      setFdCreating(false);
    }
  };

  const handleDeleteFlashDeal = async (id: string) => {
    try {
      const headers = getHeaders();
      const res = await fetch(`/api/marketing/flash-deals/${id}`, { method: "DELETE", headers });
      if (!res.ok) throw new Error("Failed to delete flash deal");
      triggerToast("Flash deal deleted.");
      fetchFlashDeals();
    } catch (err: any) {
      triggerToast(err.message || "Error deleting flash deal");
    }
  };

  const fetchReferralData = async () => {
    setLoadingReferrals(true);
    try {
      const headers = getHeaders();
      const settingsRes = await fetch("/api/settings", { headers });
      if (settingsRes.ok) {
        const settings = await settingsRes.json();
        if (settings.referralConfig) {
          setReferralConfig({
            enabled: settings.referralConfig.enabled || false,
            friendRewardValue: settings.referralConfig.friendRewardValue ?? 100,
            referrerRewardType: settings.referralConfig.referrerRewardType || "Points",
            referrerRewardValue: settings.referralConfig.referrerRewardValue ?? 100,
          });
        }
      }

      const statsRes = await fetch("/api/customers/referrals/stats", { headers });
      if (statsRes.ok) {
        setReferralStats(await statsRes.json());
      }

      const logsRes = await fetch("/api/customers/referrals/logs", { headers });
      if (logsRes.ok) {
        setReferralLogs(await logsRes.json());
      }
    } catch (err) {
      console.error("Error loading referrals data:", err);
    } finally {
      setLoadingReferrals(false);
    }
  };

  const handleSaveReferralConfig = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingReferralConfig(true);
    try {
      const headers = getHeaders();
      const res = await fetch("/api/settings", {
        method: "PUT",
        headers,
        body: JSON.stringify({ referralConfig }),
      });
      if (!res.ok) throw new Error("Failed to save configuration settings");
      triggerToast("Referral campaign configuration updated successfully!");
      fetchReferralData();
    } catch (err: any) {
      triggerToast(err.message || "Error saving configuration");
    } finally {
      setSavingReferralConfig(false);
    }
  };

  const handleReleaseFraud = async (logId: string) => {
    try {
      const headers = getHeaders();
      const res = await fetch(`/api/customers/referrals/release/${logId}`, {
        method: "POST",
        headers,
      });
      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.message || "Failed to release suspended referral");
      }
      triggerToast("Referral successfully approved and fraud hold released!");
      fetchReferralData();
    } catch (err: any) {
      triggerToast(err.message || "Error releasing referral");
    }
  };

  useEffect(() => {
    fetchMarketingData();
    fetchAdditionalData();
    checkMerchantPlan();
    fetchCustomers();
    fetchFlashDeals();
    fetchReferralData();
  }, []);

  // Promotion Dialog state
  const [isPromoModalOpen, setIsPromoModalOpen] = useState(false);
  const [promoType, setPromoType] = useState<"Coupon Code" | "Automatic Discount" | "Free Delivery">("Coupon Code");
  const [promoCode, setPromoCode] = useState("");
  const [promoDesc, setPromoDesc] = useState("");
  const [promoVal, setPromoVal] = useState("");
  const [promoMinOrder, setPromoMinOrder] = useState("");
  const [promoStart, setPromoStart] = useState("");
  const [promoEnd, setPromoEnd] = useState("");
  const [promoMaxUsage, setPromoMaxUsage] = useState("");

  // Broadcast campaign variables
  const [bcChannel, setBcChannel] = useState<"Email" | "SMS">("Email");
  const [bcTrigger, setBcTrigger] = useState<string>("All Customers");
  const [bcSubject, setBcSubject] = useState("");
  const [bcBody, setBcBody] = useState("");

  // Filter promotions or campaigns
  const filteredPromos = promotions.filter(p => {
    const text = search.toLowerCase();
    return p.description.toLowerCase().includes(text) || (p.code && p.code.toLowerCase().includes(text));
  });

  const getRenderedMessage = (customerName: string) => {
    let text = campaignBody;
    text = text.replace(/{CustomerName}/g, customerName || "Customer");
    text = text.replace(/{BusinessName}/g, businessName || "our store");
    text = text.replace(/{CouponCode}/g, campaignCouponCode || "WELCOME10");
    text = text.replace(/{StoreUrl}/g, storeUrl);
    return text;
  };

  const getRenderedSubject = (customerName: string) => {
    let text = campaignSubject;
    text = text.replace(/{CustomerName}/g, customerName || "Customer");
    text = text.replace(/{BusinessName}/g, businessName || "our store");
    text = text.replace(/{CouponCode}/g, campaignCouponCode || "WELCOME10");
    text = text.replace(/{StoreUrl}/g, storeUrl);
    return text;
  };

  const renderPremiumLocked = () => (
    <div className="relative overflow-hidden bg-cream border border-sand/20 rounded-3xl p-6 sm:p-10 shadow-2xl space-y-8 animate-fade-in max-w-4xl mx-auto my-6">
      <div className="absolute -right-24 -top-24 w-64 h-64 bg-olive/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -left-24 -bottom-24 w-64 h-64 bg-forest/5 rounded-full blur-3xl pointer-events-none" />

      <div className="flex justify-center">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-olive/10 border border-olive/20 text-xs font-bold text-olive uppercase tracking-widest animate-pulse">
          <Sparkles className="w-3.5 h-3.5" /> Premium Marketing Features
        </span>
      </div>

      <div className="text-center space-y-3 max-w-xl mx-auto">
        <h2 className="font-serif text-3xl font-bold text-forest leading-tight">1-Click CRM & WhatsApp Campaigns</h2>
        <p className="text-xs text-bark/60 leading-relaxed font-medium">
          Unlock high-converting outreach templates. Draft Welcome Offers, Win-back campaigns, Birthday discounts, Abandoned cart reminders, New menu/item announcements, Seasonal promotions, and Flash deals. Send them directly to your customers' emails or WhatsApp in 1-click!
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-w-3xl mx-auto text-left">
        <div className="bg-white/60 border border-sand/10 rounded-2xl p-4 flex gap-3.5">
          <div className="w-9 h-9 rounded-xl bg-olive/10 text-olive flex items-center justify-center shrink-0">
            <Mail className="w-5 h-5" />
          </div>
          <div className="space-y-1">
            <h4 className="text-xs font-bold text-forest">1-Click Email Outreach</h4>
            <p className="text-[10px] text-bark/50 font-medium">Instantly compose custom templates prefilled with customer names, unique discount coupon codes, and storefront links.</p>
          </div>
        </div>

        <div className="bg-white/60 border border-sand/10 rounded-2xl p-4 flex gap-3.5">
          <div className="w-9 h-9 rounded-xl bg-olive/10 text-olive flex items-center justify-center shrink-0">
            <MessageSquare className="w-5 h-5" />
          </div>
          <div className="space-y-1">
            <h4 className="text-xs font-bold text-forest">WhatsApp Integration</h4>
            <p className="text-[10px] text-bark/50 font-medium">Draft outreach copy and open the official WhatsApp web client to directly chat and dispatch messages in 1-click.</p>
          </div>
        </div>
      </div>

      <div className="border-t border-sand/10 pt-6 text-center">
        <p className="text-[11px] text-bark/50 font-medium max-w-md mx-auto">
          ⚠️ Premium Marketing Campaigns are locked for Basic plans. Contact your platform administrator to request an upgrade to **Premium** plan today.
        </p>
      </div>
    </div>
  );

  // ──────── Actions ────────
  const handleTogglePromoStatus = async (id: string) => {
    try {
      const headers = getHeaders();
      const res = await fetch(`/api/marketing/promotions/${id}/status`, {
        method: "PUT",
        headers,
      });
      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.message || "Failed to toggle promotion status");
      }
      const updatedPromo = await res.json();
      setPromotions(prev => prev.map(p => p._id === id ? updatedPromo : p));
      triggerToast(`Promotion status changed to ${updatedPromo.status}.`);
    } catch (err: any) {
      triggerToast(err.message || "Error toggling status");
    }
  };

  const handleDeletePromo = async (id: string) => {
    if (confirm("Are you sure you want to delete this promotion? This action is permanent.")) {
      try {
        const headers = getHeaders();
        const res = await fetch(`/api/marketing/promotions/${id}`, {
          method: "DELETE",
          headers,
        });
        if (!res.ok) throw new Error("Failed to delete promotion");
        setPromotions(prev => prev.filter(p => p._id !== id));
        triggerToast("Promotion deleted.");
      } catch (err: any) {
        triggerToast(err.message || "Error deleting promotion");
      }
    }
  };

  const handleCreatePromo = async () => {
    if (promoType !== "Free Delivery" && !promoVal) {
      triggerToast("Please enter a discount value.");
      return;
    }
    if (promoType === "Coupon Code" && !promoCode) {
      triggerToast("Coupon codes require a unique code identifier.");
      return;
    }

    try {
      const headers = getHeaders();
      const payload = {
        type: promoType,
        code: promoType === "Coupon Code" ? promoCode.toUpperCase().replace(/\s+/g, "") : undefined,
        description: promoDesc || `${promoType} discount`,
        value: promoType === "Free Delivery" ? "Free Delivery" : promoVal,
        minOrder: parseFloat(promoMinOrder) || 0,
        startDate: promoStart || new Date().toISOString().split("T")[0],
        endDate: promoEnd || new Date(Date.now() + 30*24*60*60*1000).toISOString().split("T")[0],
        maxUsage: parseInt(promoMaxUsage) || 1000,
        currentUsage: 0,
        status: "Active",
      };

      const res = await fetch("/api/marketing/promotions", {
        method: "POST",
        headers,
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error("Failed to create promotion");
      const newPromo = await res.json();
      setPromotions([...promotions, newPromo]);
      setIsPromoModalOpen(false);
      triggerToast(`Created promotion successfully.`);

      // Reset inputs
      setPromoCode("");
      setPromoDesc("");
      setPromoVal("");
      setPromoMinOrder("");
      setPromoStart("");
      setPromoEnd("");
      setPromoMaxUsage("");
    } catch (err: any) {
      triggerToast(err.message || "Error creating promotion");
    }
  };

  const handleToggleCampaignStatus = async (id: string) => {
    try {
      const headers = getHeaders();
      const res = await fetch(`/api/marketing/campaigns/${id}/status`, {
        method: "PUT",
        headers,
      });
      if (!res.ok) throw new Error("Failed to toggle campaign status");
      const updatedCampaign = await res.json();
      setCampaigns(prev => prev.map(c => c._id === id ? updatedCampaign : c));
      triggerToast(`Automation campaign trigger toggled ${updatedCampaign.status}.`);
    } catch (err: any) {
      triggerToast(err.message || "Error toggling campaign status");
    }
  };

  const handleSendBroadcast = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!bcBody.trim()) {
      triggerToast("Broadcast body text cannot be empty.");
      return;
    }

    try {
      const headers = getHeaders();
      const payload = {
        channel: bcChannel,
        trigger: bcTrigger,
        subject: bcChannel === "Email" ? bcSubject : undefined,
        body: bcBody,
      };

      const res = await fetch("/api/marketing/broadcast", {
        method: "POST",
        headers,
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error("Failed to send broadcast campaign");
      const result = await res.json();
      triggerToast(result.message || "Broadcast successfully queued!");
      setBcSubject("");
      setBcBody("");
    } catch (err: any) {
      triggerToast(err.message || "Error sending broadcast");
    }
  };

  // Computed values
  const storeUrl = typeof window !== "undefined" ? `${window.location.origin}/${slug}` : `${slug}.my247food.com`;

  let highlightImgSrc = "https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=600&q=80"; // fallback
  if (statusImageOption === "logo" && logoImg) {
    highlightImgSrc = logoImg;
  } else if (statusImageOption === "cover" && coverImg) {
    highlightImgSrc = coverImg;
  } else if (statusImageOption === "product" && selectedProductId) {
    const prod = products.find(p => p._id === selectedProductId);
    if (prod && prod.img) {
      highlightImgSrc = prod.img.startsWith("data:") || prod.img.startsWith("http")
        ? prod.img
        : `https://images.unsplash.com/${prod.img}?auto=format&fit=crop&w=600&q=80`;
    }
  }

  const handleCopyLink = () => {
    navigator.clipboard.writeText(storeUrl);
    setCopied(true);
    triggerToast("Storefront link copied to clipboard!");
    setTimeout(() => setCopied(false), 2000);
  };

  const handleGenerateEbc = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!ebcDiscountVal) {
      triggerToast("Please enter a discount value");
      return;
    }

    setEbcCreating(true);
    try {
      const token = localStorage.getItem("jwt_token");
      const headers = {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      };

      // Generate a unique code
      const randomSuffix = Math.random().toString(36).substring(2, 6).toUpperCase();
      const cleanSlug = slug ? slug.substring(0, 4).toUpperCase() : "FOOD";
      const code = `BIZ-${cleanSlug}-${randomSuffix}`;

      const valueStr = ebcDiscountType === "percentage" ? `${ebcDiscountVal}%` : `${ebcDiscountVal}`;
      const desc = `E-Business Card for ${ebcPhone || "General Share"}`;

      const payload = {
        type: "Coupon Code",
        code,
        description: desc,
        value: valueStr,
        minOrder: 0,
        startDate: new Date().toISOString().split("T")[0],
        endDate: new Date(Date.now() + 365*24*60*60*1000).toISOString().split("T")[0], // 1 year
        maxUsage: parseInt(ebcMaxUsage) || 1,
        currentUsage: 0,
        status: "Active",
      };

      const res = await fetch("/api/marketing/promotions", {
        method: "POST",
        headers,
        body: JSON.stringify(payload),
      });

      if (!res.ok) throw new Error("Failed to create e-business card coupon");

      const newPromo = await res.json();
      setPromotions(prev => [...prev, newPromo]);

      setGeneratedEbc({
        code,
        phone: ebcPhone,
        discountVal: ebcDiscountVal,
        discountType: ebcDiscountType,
        maxUsage: ebcMaxUsage,
        cardStyle: ebcCardStyle,
        customBg: ebcCustomBg
      });

      triggerToast(`E-Business Card generated successfully: ${code}`);
    } catch (err: any) {
      triggerToast(err.message || "Error generating card");
    } finally {
      setEbcCreating(false);
    }
  };

  const handleResetEbc = () => {
    setGeneratedEbc(null);
    setEbcPhone("");
    setEbcDiscountVal("");
    setEbcDiscountType("percentage");
    setEbcMaxUsage("1");
    setEbcCustomBg("");
  };

  const [downloadingEbc, setDownloadingEbc] = useState(false);

  const handleDownloadEbcCard = async (elementId: string = "ebc-card-preview") => {
    const cardElement = document.getElementById(elementId);
    if (!cardElement) {
      triggerToast("Card element not found.");
      return;
    }

    setDownloadingEbc(true);
    triggerToast("Generating high-resolution card image...");
    try {
      // Pre-convert any external HTTP/HTTPS images (e.g. QR code, logo) to base64 Data URLs
      const imgs = Array.from(cardElement.querySelectorAll("img"));
      const dataUrlMap = new Map<string, string>();

      await Promise.all(
        imgs.map(async (img) => {
          const src = img.getAttribute("src") || img.src;
          if (!src || src.startsWith("data:")) return;

          try {
            const response = await fetch(src, { mode: "cors" });
            const blob = await response.blob();
            const dataUrl = await new Promise<string>((resolve) => {
              const reader = new FileReader();
              reader.onloadend = () => resolve(reader.result as string);
              reader.onerror = () => resolve(src);
              reader.readAsDataURL(blob);
            });
            if (dataUrl && dataUrl.startsWith("data:")) {
              dataUrlMap.set(src, dataUrl);
            }
          } catch (e) {
            console.warn("Could not pre-fetch image as data URL:", src, e);
          }
        })
      );

      const html2canvas = (await import("html2canvas")).default;
      const canvas = await html2canvas(cardElement, {
        scale: 3,
        useCORS: true,
        allowTaint: true,
        backgroundColor: null,
        logging: false,
        onclone: (clonedDoc) => {
          // 1. Sanitize Tailwind v4 oklab/oklch/color-mix functions from style tags so html2canvas CSS parser doesn't throw
          const styleEls = Array.from(clonedDoc.querySelectorAll("style"));
          styleEls.forEach((styleEl) => {
            if (styleEl.textContent && (styleEl.textContent.includes("oklab") || styleEl.textContent.includes("oklch") || styleEl.textContent.includes("color-mix"))) {
              styleEl.textContent = styleEl.textContent
                .replace(/oklab\([^)]+\)/gi, "rgba(0, 0, 0, 0)")
                .replace(/oklch\([^)]+\)/gi, "rgba(0, 0, 0, 0)")
                .replace(/color-mix\([^)]+\)/gi, "rgba(0, 0, 0, 0)");
            }
          });

          // 2. Map browser-evaluated computed RGB styles from original element onto cloned card nodes
          const clonedCard = clonedDoc.getElementById(elementId);
          const origCard = document.getElementById(elementId);

          if (clonedCard && origCard) {
            const origNodes = [origCard, ...Array.from(origCard.querySelectorAll("*"))] as HTMLElement[];
            const clonedNodes = [clonedCard, ...Array.from(clonedCard.querySelectorAll("*"))] as HTMLElement[];

            origNodes.forEach((origNode, i) => {
              const clonedNode = clonedNodes[i];
              if (clonedNode && origNode) {
                try {
                  const comp = window.getComputedStyle(origNode);
                  if (comp.backgroundColor && comp.backgroundColor !== "rgba(0, 0, 0, 0)") {
                    clonedNode.style.backgroundColor = comp.backgroundColor;
                  }
                  if (comp.color) {
                    clonedNode.style.color = comp.color;
                  }
                  if (comp.borderColor) {
                    clonedNode.style.borderColor = comp.borderColor;
                  }
                } catch (e) {
                  // Ignore node computed style copy exceptions
                }
              }
            });

            // Replace image sources with pre-fetched base64 data URLs
            const clonedImgs = Array.from(clonedCard.querySelectorAll("img"));
            clonedImgs.forEach((cImg) => {
              const src = cImg.getAttribute("src") || cImg.src;
              if (dataUrlMap.has(src)) {
                cImg.src = dataUrlMap.get(src)!;
              }
            });

            // Strip CSS blur effects that can crash html2canvas rendering
            const blurredEls = clonedCard.querySelectorAll('[class*="blur"]');
            blurredEls.forEach((el) => {
              el.classList.remove("blur-2xl", "blur-xl", "blur-lg", "blur-md", "blur-sm", "backdrop-blur-sm", "backdrop-blur-md");
            });
          }
        },
      });

      const link = document.createElement("a");
      const cleanName = (businessName || "store").toLowerCase().replace(/[^a-z0-9]/g, "_");
      const filename = generatedEbc?.code 
        ? `${cleanName}_ebusiness_card_${generatedEbc.code}.png`
        : `${cleanName}_ebusiness_card.png`;
      link.download = filename;
      link.href = canvas.toDataURL("image/png");
      link.click();
      triggerToast("E-Business Card downloaded successfully!");
    } catch (err: any) {
      console.error("Failed to generate card image:", err);
      triggerToast(`Export error: ${err?.message || "Failed to render card image"}`);
    } finally {
      setDownloadingEbc(false);
    }
  };

  const handleDownloadStatusImage = async () => {
    setExporting(true);
    try {
      const canvas = document.createElement("canvas");
      canvas.width = 1080;
      canvas.height = 1920;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      // 1. Draw Background style
      if (statusStyle === "sunset") {
        const grad = ctx.createLinearGradient(0, 0, 1080, 1920);
        grad.addColorStop(0, "#FB923C");
        grad.addColorStop(0.5, "#F43F5E");
        grad.addColorStop(1, "#A24823");
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, 1080, 1920);
      } else if (statusStyle === "midnight") {
        ctx.fillStyle = "#0A0A0A";
        ctx.fillRect(0, 0, 1080, 1920);
      } else if (statusStyle === "forest") {
        const grad = ctx.createLinearGradient(0, 0, 0, 1920);
        grad.addColorStop(0, "#0B4D3A");
        grad.addColorStop(1, "#05231a");
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, 1080, 1920);
      } else {
        // spotify background
        // Solid dark gradient fallback
        const grad = ctx.createLinearGradient(0, 0, 0, 1920);
        grad.addColorStop(0, "#1F2937");
        grad.addColorStop(1, "#030712");
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, 1080, 1920);

        // Try drawing blurred cover background (if it works)
        try {
          const img = new Image();
          img.crossOrigin = "anonymous";
          img.src = highlightImgSrc;
          await new Promise((resolve, reject) => {
            img.onload = resolve;
            img.onerror = reject;
          });
          // Draw image centered and covering screen
          const imgAspect = img.width / img.height;
          const canvasAspect = 1080 / 1920;
          let drawW = 1080;
          let drawH = 1920;
          if (imgAspect > canvasAspect) {
            drawW = 1920 * imgAspect;
          } else {
            drawH = 1080 / imgAspect;
          }
          ctx.save();
          ctx.globalAlpha = 0.45;
          ctx.drawImage(img, (1080 - drawW) / 2, (1920 - drawH) / 2, drawW, drawH);
          ctx.restore();
        } catch (e) {
          console.warn("Could not draw cover background image due to CORS, falling back to solid gradient");
        }
      }

      // 2. Draw Center Card Container
      const cardX = 140;
      const cardY = 360;
      const cardW = 800;
      const cardH = 1140;
      const cardR = 60;

      ctx.save();
      if (statusStyle === "spotify") {
        ctx.fillStyle = "rgba(255, 255, 255, 0.1)";
        ctx.strokeStyle = "rgba(255, 255, 255, 0.2)";
        ctx.lineWidth = 4;
        drawRoundRect(ctx, cardX, cardY, cardW, cardH, cardR);
        ctx.fill();
        ctx.stroke();
      } else if (statusStyle === "sunset") {
        ctx.fillStyle = "#FDFBF7"; // cream
        ctx.strokeStyle = "rgba(162, 72, 35, 0.15)";
        ctx.lineWidth = 4;
        ctx.shadowColor = "rgba(0, 0, 0, 0.15)";
        ctx.shadowBlur = 40;
        ctx.shadowOffsetY = 20;
        drawRoundRect(ctx, cardX, cardY, cardW, cardH, cardR);
        ctx.fill();
        ctx.stroke();
      } else if (statusStyle === "midnight") {
        ctx.fillStyle = "#171717";
        ctx.strokeStyle = "#10B981"; // neon green
        ctx.lineWidth = 4;
        drawRoundRect(ctx, cardX, cardY, cardW, cardH, cardR);
        ctx.fill();
        ctx.stroke();
      } else {
        // forest
        ctx.fillStyle = "#FDFBF7";
        ctx.strokeStyle = "#C5A880"; // gold border
        ctx.lineWidth = 6;
        drawRoundRect(ctx, cardX, cardY, cardW, cardH, cardR);
        ctx.fill();
        ctx.stroke();
      }
      ctx.restore();

      // 3. Draw Brand Label inside Card
      ctx.save();
      ctx.textAlign = "center";
      ctx.font = "bold 32px sans-serif";
      if (statusStyle === "spotify" || statusStyle === "midnight") {
        ctx.fillStyle = "#FFFFFF";
      } else {
        ctx.fillStyle = "#0B4D3A";
      }
      ctx.fillText(businessName.toUpperCase(), 540, 470);
      ctx.restore();

      // 4. Draw Main Highlight Image inside Card
      const imgX = 220;
      const imgY = 530;
      const imgW = 640;
      const imgH = 600;
      const imgR = 40;

      ctx.save();
      // Draw rounded clip path for image
      drawRoundRect(ctx, imgX, imgY, imgW, imgH, imgR);
      ctx.clip();
      try {
        const img = new Image();
        img.crossOrigin = "anonymous";
        img.src = highlightImgSrc;
        await new Promise((resolve, reject) => {
          img.onload = resolve;
          img.onerror = reject;
        });
        ctx.drawImage(img, imgX, imgY, imgW, imgH);
      } catch (e) {
        // Fallback placeholder image box
        ctx.fillStyle = statusStyle === "spotify" ? "#374151" : "#E5E7EB";
        ctx.fillRect(imgX, imgY, imgW, imgH);
        ctx.fillStyle = statusStyle === "spotify" ? "#FFFFFF" : "#0B4D3A";
        ctx.font = "bold 120px sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(businessName.slice(0, 1).toUpperCase(), imgX + imgW / 2, imgY + imgH / 2);
      }
      ctx.restore();

      // 5. Draw Headline Text below Image
      ctx.save();
      ctx.textAlign = "center";
      ctx.font = "italic bold 40px Georgia, serif";
      if (statusStyle === "spotify" || statusStyle === "midnight") {
        ctx.fillStyle = "#FFFFFF";
      } else {
        ctx.fillStyle = "#1F2937";
      }
      wrapText(ctx, statusHeadline, 540, 1190, 680, 52);
      ctx.restore();

      // 6. Draw Link & QR Pill at the bottom of the card
      const pillX = 200;
      const pillY = 1320;
      const pillW = 680;
      const pillH = 140;
      const pillR = 30;

      ctx.save();
      ctx.fillStyle = "rgba(0, 0, 0, 0.2)";
      drawRoundRect(ctx, pillX, pillY, pillW, pillH, pillR);
      ctx.fill();

      // Draw QR Code inside pill
      const qrX = pillX + 30;
      const qrY = pillY + 20;
      const qrSize = 100;
      try {
        const qrImg = new Image();
        qrImg.crossOrigin = "anonymous";
        qrImg.src = `https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=${encodeURIComponent(storeUrl)}`;
        await new Promise((resolve, reject) => {
          qrImg.onload = resolve;
          qrImg.onerror = reject;
        });
        ctx.drawImage(qrImg, qrX, qrY, qrSize, qrSize);
      } catch (e) {
        // Draw Mock QR code
        ctx.fillStyle = "#FFFFFF";
        ctx.fillRect(qrX, qrY, qrSize, qrSize);
        ctx.fillStyle = "#000000";
        ctx.fillRect(qrX + 10, qrY + 10, 30, 30);
        ctx.fillRect(qrX + qrSize - 40, qrY + 10, 30, 30);
        ctx.fillRect(qrX + 10, qrY + qrSize - 40, 30, 30);
        ctx.fillRect(qrX + 40, qrY + 40, 20, 20);
      }

      // Draw CTA text next to QR
      ctx.fillStyle = "#FFFFFF";
      ctx.font = "bold 24px sans-serif";
      ctx.fillText("SCAN TO ORDER ONLINE", pillX + 160, pillY + 60);
      ctx.font = "normal 22px monospace";
      ctx.fillText(`my247.food/${slug}`, pillX + 160, pillY + 100);
      ctx.restore();

      // 7. Draw CTA Swipe Pill at very bottom of screen
      ctx.save();
      const swipeX = 340;
      const swipeY = 1620;
      const swipeW = 400;
      const swipeH = 100;
      const swipeR = 50;

      if (statusStyle === "spotify") {
        ctx.fillStyle = "#10B981"; // green
      } else if (statusStyle === "sunset") {
        ctx.fillStyle = "#0B4D3A"; // forest
      } else if (statusStyle === "midnight") {
        ctx.fillStyle = "#34D399"; // emerald-400
      } else {
        ctx.fillStyle = "#A24823"; // terracotta
      }
      drawRoundRect(ctx, swipeX, swipeY, swipeW, swipeH, swipeR);
      ctx.fill();

      // CTA label
      ctx.fillStyle = (statusStyle === "midnight") ? "#000000" : "#FFFFFF";
      ctx.font = "bold 28px sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(statusCta, 540, swipeY + 60);
      ctx.restore();

      // 8. Trigger Download
      const dataUrl = canvas.toDataURL("image/png");
      const link = document.createElement("a");
      link.href = dataUrl;
      link.download = `${slug}_whatsapp_status.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      triggerToast("High-resolution status card downloaded!");
    } catch (err) {
      console.error(err);
      triggerToast("Error exporting canvas image.");
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6 font-sans">
      
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-3">
        <div>
          <h1 className="font-serif text-2xl font-semibold text-forest">Marketing & Promotions</h1>
          <p className="text-xs text-bark/50">Manage dynamic cart coupons, active discount thresholds, and automated customer emails.</p>
        </div>
      </div>

      {/* Tabs Selector */}
      <div className="flex gap-2 border-b border-sand/15 pb-2">
        <button
          onClick={() => { setActiveTab("promotions"); setSearch(""); }}
          className={`px-4 py-2 text-xs font-bold uppercase tracking-wider border-b-2 transition-all cursor-pointer ${
            activeTab === "promotions" ? "border-forest text-forest" : "border-transparent text-bark/40 hover:text-forest"
          }`}
        >
          Promotions & Coupons
        </button>
        <button
          onClick={() => { setActiveTab("campaigns"); setSearch(""); }}
          className={`px-4 py-2 text-xs font-bold uppercase tracking-wider border-b-2 transition-all cursor-pointer ${
            activeTab === "campaigns" ? "border-forest text-forest" : "border-transparent text-bark/40 hover:text-forest"
          }`}
        >
          Customer Campaigns
        </button>
        <button
          onClick={() => { setActiveTab("statusShare"); setSearch(""); }}
          className={`px-4 py-2 text-xs font-bold uppercase tracking-wider border-b-2 transition-all cursor-pointer ${
            activeTab === "statusShare" ? "border-forest text-forest" : "border-transparent text-bark/40 hover:text-forest"
          }`}
        >
          WhatsApp Status (Spotify Share)
        </button>
        <button
          onClick={() => { setActiveTab("premiumCampaigns"); setSearch(""); }}
          className={`px-4 py-2 text-xs font-bold uppercase tracking-wider border-b-2 transition-all cursor-pointer flex items-center gap-1.5 ${
            activeTab === "premiumCampaigns" ? "border-forest text-forest" : "border-transparent text-bark/40 hover:text-forest"
          }`}
        >
          <span>Premium Campaigns 🌟</span>
        </button>
        <button
          onClick={() => { setActiveTab("eBusinessCard"); setSearch(""); }}
          className={`px-4 py-2 text-xs font-bold uppercase tracking-wider border-b-2 transition-all cursor-pointer flex items-center gap-1.5 ${
            activeTab === "eBusinessCard" ? "border-forest text-forest" : "border-transparent text-bark/40 hover:text-forest"
          }`}
        >
          <span>E-Business Card 📇</span>
        </button>
        <button
          onClick={() => { setActiveTab("referrals"); setSearch(""); }}
          className={`px-4 py-2 text-xs font-bold uppercase tracking-wider border-b-2 transition-all cursor-pointer flex items-center gap-1.5 ${
            activeTab === "referrals" ? "border-forest text-forest" : "border-transparent text-bark/40 hover:text-forest"
          }`}
        >
          <span>Referral Program 👥</span>
        </button>
      </div>

      {/* Loading Spinner */}
      {loading && (
        <div className="flex flex-col items-center justify-center min-h-[40vh] text-bark/50">
          <Loader2 className="w-8 h-8 animate-spin text-olive mb-4" />
          <p className="text-sm font-semibold">Loading marketing modules...</p>
        </div>
      )}

      {/* Tab Content 1: Promotions */}
      {!loading && activeTab === "promotions" && (
        <div className="space-y-6">
          
          {/* Controls */}
          <div className="flex flex-col sm:flex-row items-center gap-3">
            <div className="relative flex-1 w-full">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-bark/30" />
              <input 
                value={search} 
                onChange={e => setSearch(e.target.value)} 
                placeholder="Search promotions by code or description..." 
                className="w-full bg-cream pl-10 pr-4 py-2.5 rounded-lg border border-sand/15 focus:border-olive outline-none transition-colors text-xs" 
              />
            </div>
            <div className="flex gap-2 w-full sm:w-auto">
              <button 
                data-tour-id="marketing-create"
                onClick={() => setIsPromoModalOpen(true)}
                className="flex-1 sm:flex-none flex items-center justify-center gap-1.5 bg-forest hover:bg-forest-dark text-cream px-4 py-2.5 rounded-lg text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer shadow-sm"
              >
                <Plus className="w-3.5 h-3.5" /> Create Promotion
              </button>
            </div>
          </div>

          {/* Promotions Table */}
          <div data-tour-id="marketing-campaigns" className="bg-cream border border-sand/15 rounded-2xl p-5 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead>
                  <tr className="bg-ivory border-b border-sand/10 text-bark/60">
                    <th className="p-2.5 text-left font-bold uppercase tracking-wider">ID</th>
                    <th className="p-2.5 text-left font-bold uppercase tracking-wider">Promotion Type</th>
                    <th className="p-2.5 text-left font-bold uppercase tracking-wider">Details / Description</th>
                    <th className="p-2.5 text-left font-bold uppercase tracking-wider">Value</th>
                    <th className="p-2.5 text-left font-bold uppercase tracking-wider">Min Spend</th>
                    <th className="p-2.5 text-left font-bold uppercase tracking-wider">Dates</th>
                    <th className="p-2.5 text-left font-bold uppercase tracking-wider">Usage</th>
                    <th className="p-2.5 text-left font-bold uppercase tracking-wider">Status</th>
                    <th className="p-2.5 text-center font-bold uppercase tracking-wider">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-sand/5">
                  {filteredPromos.map(p => (
                    <tr key={p._id} className="hover:bg-ivory/50 transition-colors">
                      <td className="p-2.5 font-mono text-bark/40">{p._id.substring(Math.max(0, p._id.length - 6))}</td>
                      <td className="p-2.5 font-semibold text-forest">{p.type}</td>
                      <td className="p-2.5 text-bark/60">
                        {p.code && <span className="bg-sand/20 text-forest font-mono font-bold px-1.5 py-0.5 rounded text-[10px] mr-1.5">{p.code}</span>}
                        {p.description}
                      </td>
                      <td className="p-2.5 font-bold text-forest">{p.value}</td>
                      <td className="p-2.5 text-bark/50">{currencySymbol}{p.minOrder.toFixed(2)}</td>
                      <td className="p-2.5 text-bark/40 font-semibold">{p.startDate} to {p.endDate}</td>
                      <td className="p-2.5 text-bark/50">
                        <strong>{p.currentUsage}</strong> / {p.maxUsage}
                      </td>
                      <td className="p-2.5">
                        <span className={`px-2 py-0.5 rounded text-[9px] font-bold uppercase tracking-wider ${
                          p.status === "Active" ? "bg-forest/10 text-forest" :
                          p.status === "Paused" ? "bg-amber-100 text-amber-700" :
                          "bg-terracotta/10 text-terracotta"
                        }`}>
                          {p.status}
                        </span>
                      </td>
                      <td className="p-2.5 text-center">
                        <div className="flex justify-center items-center gap-1.5">
                          <button
                            onClick={() => handleTogglePromoStatus(p._id)}
                            className="bg-ivory hover:bg-sand/15 border border-sand/25 text-forest p-1 rounded transition-colors cursor-pointer"
                            title={p.status === "Active" ? "Pause promotion" : "Activate promotion"}
                          >
                            {p.status === "Active" ? <ToggleRight className="w-4 h-4 text-forest" /> : <ToggleLeft className="w-4 h-4 text-bark/40" />}
                          </button>
                          <button
                            onClick={() => handleDeletePromo(p._id)}
                            className="bg-terracotta/5 hover:bg-terracotta/10 text-terracotta p-1 rounded transition-colors cursor-pointer"
                            title="Delete"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {filteredPromos.length === 0 && (
                    <tr>
                      <td colSpan={9} className="text-center py-12 text-bark/40">
                        No active promotions found matching filter.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Tab Content 2: Customer Campaigns */}
      {!loading && activeTab === "campaigns" && (
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
          
          {/* Automated Campaigns List (3 Cols) */}
          <div className="lg:col-span-3 space-y-6">
            <div className="bg-cream border border-sand/15 rounded-2xl p-5 shadow-sm space-y-4">
              <div>
                <h2 className="text-sm font-bold text-forest">Automated CRM Triggers</h2>
                <p className="text-[10px] text-bark/50">Configure auto-sender engines for abandoned carts or sleeping customer profiles.</p>
              </div>

              <div className="space-y-3 pt-2">
                {campaigns.map(c => (
                  <div key={c._id} className="bg-ivory/50 rounded-xl p-4 border border-sand/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="space-y-1">
                      <div className="flex items-center gap-1.5">
                        <span className={`px-2 py-0.5 rounded text-[8px] font-bold uppercase tracking-wider ${
                          c.channel === "Email" ? "bg-forest/10 text-forest" : "bg-olive/15 text-olive"
                        }`}>
                          {c.channel}
                        </span>
                        <p className="text-xs font-bold text-forest">{c.name}</p>
                      </div>
                      <p className="text-[10px] text-bark/60">
                        Triggered on: <strong className="text-bark">{c.trigger}</strong>
                      </p>
                      <p className="text-[9px] text-bark/40 font-semibold">Active recipients targeted: {c.recipientsCount}</p>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className={`text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded ${
                        c.status === "Active" ? "bg-forest/15 text-forest" : "bg-sand/20 text-bark/50"
                      }`}>
                        {c.status}
                      </span>
                      <button
                        onClick={() => handleToggleCampaignStatus(c._id)}
                        className="bg-white hover:bg-sand/10 border border-sand/20 text-forest px-3 py-1 rounded-lg text-[10px] font-bold uppercase cursor-pointer transition-colors"
                      >
                        {c.status === "Active" ? "Pause" : "Resume"}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Broadcast Form (2 Cols) */}
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-cream border border-sand/15 rounded-2xl p-5 shadow-sm space-y-4">
              <div>
                <h2 className="text-sm font-bold text-forest">One-Off Broadcast blast</h2>
                <p className="text-[10px] text-bark/50">Send quick marketing text blasts or email notifications immediately.</p>
              </div>

              <form onSubmit={handleSendBroadcast} className="space-y-4 pt-2">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-[9px] font-bold text-bark/50 uppercase tracking-wider block mb-1">Marketing Channel</label>
                    <select
                      value={bcChannel}
                      onChange={e => setBcChannel(e.target.value as any)}
                      className="w-full bg-ivory rounded-lg text-xs border border-sand/15 px-2.5 py-2 outline-none focus:border-olive font-bold text-forest cursor-pointer"
                    >
                      <option value="Email">📧 Email Campaign</option>
                      <option value="SMS">💬 SMS Broadcast</option>
                    </select>
                  </div>

                  <div>
                    <label className="text-[9px] font-bold text-bark/50 uppercase tracking-wider block mb-1">Target Audience</label>
                    <select
                      value={bcTrigger}
                      onChange={e => setBcTrigger(e.target.value)}
                      className="w-full bg-ivory rounded-lg text-xs border border-sand/15 px-2.5 py-2 outline-none focus:border-olive font-bold text-forest cursor-pointer"
                    >
                      <option value="All Customers">All Subscribed Users</option>
                      <option value="VIP Customers">VIP Regulars</option>
                      <option value="New Users">Subscribed (Last 7d)</option>
                    </select>
                  </div>
                </div>

                {bcChannel === "Email" && (
                  <TextField 
                    label="Subject Line" 
                    placeholder="e.g. Treat Yourself: Free Dessert inside!" 
                    value={bcSubject}
                    onChange={e => setBcSubject(e.target.value)}
                  />
                )}

                <div>
                  <label className="text-[10px] font-bold text-bark/50 uppercase tracking-wider block mb-1">Campaign Message</label>
                  <textarea 
                    rows={4} 
                    placeholder={bcChannel === "Email" ? "Write email newsletter body content..." : "Enter text message payload..."}
                    value={bcBody}
                    onChange={e => setBcBody(e.target.value)}
                    className="w-full bg-ivory rounded-lg text-xs border border-sand/15 p-3 outline-none focus:border-olive font-medium text-forest resize-none"
                  />
                </div>

                <button 
                  type="submit"
                  className="w-full bg-forest hover:bg-forest-dark text-cream py-2.5 rounded-lg text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer flex items-center justify-center gap-1 shadow-sm"
                >
                  <Play className="w-3.5 h-3.5 fill-cream" /> Send Broadcast Run
                </button>
              </form>
            </div>
          </div>

        </div>
      )}

      {/* Tab Content 3: Social Status Share */}
      {!loading && activeTab === "statusShare" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Left Panel: Customizer (5 cols) */}
          <div className="lg:col-span-5 space-y-6">
            <div className="bg-cream border border-sand/15 rounded-2xl p-5 shadow-sm space-y-5">
              <h2 className="text-xs font-bold text-forest uppercase tracking-wider flex items-center gap-1.5 border-b border-sand/10 pb-2">
                <Sparkles className="w-4 h-4 text-olive" /> Status Customizer
              </h2>

              {/* Headline Text */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-bark/50 uppercase tracking-wider block">Status Headline Text</label>
                <input
                  type="text"
                  value={statusHeadline}
                  onChange={(e) => setStatusHeadline(e.target.value)}
                  placeholder="e.g. Order fresh and organic dishes online!"
                  className="w-full bg-ivory text-xs rounded-lg border border-sand/15 px-3 py-2.5 outline-none focus:border-olive font-bold text-forest"
                />
              </div>

              {/* CTA Pill Label */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-bark/50 uppercase tracking-wider block">CTA Button Label</label>
                <input
                  type="text"
                  value={statusCta}
                  onChange={(e) => setStatusCta(e.target.value)}
                  placeholder="e.g. View Menu 🍔"
                  className="w-full bg-ivory text-xs rounded-lg border border-sand/15 px-3 py-2.5 outline-none focus:border-olive font-bold text-forest"
                />
              </div>

              {/* Image Source Selection */}
              <div className="space-y-2">
                <label className="text-[10px] font-bold text-bark/50 uppercase tracking-wider block">Highlight Image</label>
                <div className="grid grid-cols-3 gap-2">
                  <button
                    onClick={() => setStatusImageOption("cover")}
                    className={`px-3 py-2.5 rounded-xl border text-xs font-bold transition-all cursor-pointer ${
                      statusImageOption === "cover" ? "border-forest bg-forest/5 text-forest" : "border-sand/20 bg-ivory text-bark/50 hover:bg-sand/5"
                    }`}
                  >
                    Cover Image
                  </button>
                  <button
                    onClick={() => setStatusImageOption("logo")}
                    className={`px-3 py-2.5 rounded-xl border text-xs font-bold transition-all cursor-pointer ${
                      statusImageOption === "logo" ? "border-forest bg-forest/5 text-forest" : "border-sand/20 bg-ivory text-bark/50 hover:bg-sand/5"
                    }`}
                  >
                    Store Logo
                  </button>
                  <button
                    onClick={() => setStatusImageOption("product")}
                    className={`px-3 py-2.5 rounded-xl border text-xs font-bold transition-all cursor-pointer ${
                      statusImageOption === "product" ? "border-forest bg-forest/5 text-forest" : "border-sand/20 bg-ivory text-bark/50 hover:bg-sand/5"
                    }`}
                  >
                    Menu Item
                  </button>
                </div>
              </div>

              {/* Product Selection (Visible only when 'product' is selected) */}
              {statusImageOption === "product" && (
                <div className="space-y-1.5 animate-fade-in">
                  <label className="text-[10px] font-bold text-bark/50 uppercase tracking-wider block">Select Menu Item</label>
                  <select
                    value={selectedProductId}
                    onChange={(e) => setSelectedProductId(e.target.value)}
                    className="w-full bg-ivory rounded-lg text-xs border border-sand/15 px-3 py-2.5 outline-none focus:border-olive font-bold text-forest cursor-pointer"
                  >
                    {products.length > 0 ? (
                      products.map((p) => (
                        <option key={p._id} value={p._id}>
                          {p.name} - {currencySymbol}{p.price.toFixed(2)}
                        </option>
                      ))
                    ) : (
                      <option value="">No items available</option>
                    )}
                  </select>
                </div>
              )}

              {/* Display Style */}
              <div className="space-y-2">
                <label className="text-[10px] font-bold text-bark/50 uppercase tracking-wider block">Display Style</label>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { id: "spotify", name: "Spotify Canvas", desc: "Glassmorphic blur" },
                    { id: "sunset", name: "Sunset Glow", desc: "Vibrant orange fade" },
                    { id: "midnight", name: "Midnight Minimal", desc: "Sleek dark mode" },
                    { id: "forest", name: "Forest Premium", desc: "Elegant branding" },
                  ].map((style) => (
                    <button
                      key={style.id}
                      onClick={() => setStatusStyle(style.id as any)}
                      className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                        statusStyle === style.id ? "border-forest bg-forest/5" : "border-sand/20 bg-ivory hover:bg-sand/5"
                      }`}
                    >
                      <div className="text-xs font-bold text-forest">{style.name}</div>
                      <div className="text-[9px] text-bark/40 mt-0.5">{style.desc}</div>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Quick Actions / Share Info */}
            <div className="bg-cream border border-sand/15 rounded-2xl p-5 shadow-sm space-y-3">
              <h3 className="text-xs font-bold text-forest uppercase tracking-wider border-b border-sand/10 pb-1.5 flex items-center gap-1.5">
                <Globe className="w-4 h-4 text-forest" /> Storefront Link
              </h3>
              <div className="flex items-center justify-between text-xs">
                <span className="font-mono text-bark/60 break-all select-all">{storeUrl}</span>
                <button
                  onClick={handleCopyLink}
                  className="flex items-center gap-1 text-forest hover:text-forest-dark font-bold cursor-pointer flex-shrink-0 ml-2"
                >
                  {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copied ? "Copied" : "Copy"}</span>
                </button>
              </div>
            </div>
          </div>

          {/* Right Panel: Interactive 9:16 Mockup (7 cols) */}
          <div className="lg:col-span-7 flex flex-col items-center gap-6">
            
            {/* 9:16 Mockup frame */}
            <div className="relative w-full max-w-[340px] aspect-[9/16] rounded-[2.5rem] border-8 border-neutral-800 shadow-2xl overflow-hidden bg-bark flex flex-col justify-between p-5 select-none">
              
              {/* Spotify style blurred cover or overlay style background */}
              <div className="absolute inset-0 z-0">
                {statusStyle === "spotify" && (
                  <>
                    <div
                      className="absolute inset-0 bg-cover bg-center scale-110 blur-xl opacity-60"
                      style={{ backgroundImage: `url(${highlightImgSrc})` }}
                    />
                    <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-black/60 to-black/85" />
                  </>
                )}
                {statusStyle === "sunset" && (
                  <div className="absolute inset-0 bg-gradient-to-br from-orange-400 via-rose-500 to-terracotta" />
                )}
                {statusStyle === "midnight" && (
                  <div className="absolute inset-0 bg-neutral-950" />
                )}
                {statusStyle === "forest" && (
                  <div className="absolute inset-0 bg-gradient-to-b from-forest to-forest-dark" />
                )}
              </div>

              {/* Status Header Bar */}
              <div className="relative z-10 w-full flex flex-col gap-2.5">
                {/* Progress bars */}
                <div className="flex gap-1.5 w-full">
                  <div className="h-1 bg-white/70 flex-1 rounded-full overflow-hidden">
                    <div className="h-full bg-white w-2/3" />
                  </div>
                  <div className="h-1 bg-white/30 flex-1 rounded-full" />
                  <div className="h-1 bg-white/30 flex-1 rounded-full" />
                </div>

                {/* User Header Profile */}
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-full border border-white/20 overflow-hidden bg-forest/30 flex items-center justify-center text-white text-[10px] font-bold">
                    {logoImg ? (
                      <img src={logoImg} className="w-full h-full object-cover" />
                    ) : (
                      businessName.slice(0, 1).toUpperCase()
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-[11px] font-bold text-white leading-none capitalize truncate">{businessName}</div>
                    <div className="text-[8px] text-white/50 font-medium leading-none mt-1">Just now · WhatsApp Status</div>
                  </div>
                </div>
              </div>

              {/* Spotify-style content Card */}
              <div className="relative z-10 my-auto w-full flex flex-col items-center">
                <div className={`w-full rounded-3xl p-5 shadow-2xl flex flex-col items-center text-center transition-all ${
                  statusStyle === "spotify" ? "bg-white/10 backdrop-blur-md border border-white/20 text-white" :
                  statusStyle === "sunset" ? "bg-cream border border-sand/15 text-neutral-800" :
                  statusStyle === "midnight" ? "bg-neutral-900 border border-emerald-500/20 text-white" :
                  "bg-ivory border-2 border-amber-800/10 text-neutral-800"
                }`}>
                  
                  {/* Small Brand Tag */}
                  <div className="flex items-center gap-1.5 mb-4">
                    <div className="w-5 h-5 rounded-full overflow-hidden bg-forest flex items-center justify-center text-[8px] text-white">
                      {logoImg ? (
                        <img src={logoImg} className="w-full h-full object-cover" />
                      ) : (
                        businessName.slice(0, 1).toUpperCase()
                      )}
                    </div>
                    <span className="text-[9px] uppercase font-bold tracking-widest opacity-80">{businessName}</span>
                  </div>

                  {/* Main Highlight Image */}
                  <div className="w-full aspect-square rounded-2xl overflow-hidden shadow-lg mb-4 bg-white/5 relative">
                    <img src={highlightImgSrc} alt="Highlight" className="w-full h-full object-cover" />
                  </div>

                  {/* Custom Headline text */}
                  <h3 className="font-serif text-base font-extrabold leading-snug px-1 mb-4 line-clamp-2">
                    {statusHeadline || "Order online from our premium kitchen!"}
                  </h3>

                  {/* QR Code and link pill */}
                  <div className="flex items-center gap-3 bg-black/5 dark:bg-white/5 px-3 py-2 rounded-2xl w-full border border-black/5 dark:border-white/5">
                    <div className="w-14 h-14 bg-white p-1 rounded-lg flex-shrink-0 flex items-center justify-center shadow-inner">
                      <img
                        src={`https://api.qrserver.com/v1/create-qr-code/?size=120x120&data=${encodeURIComponent(storeUrl)}`}
                        alt="QR Code"
                        className="w-12 h-12 object-contain"
                      />
                    </div>
                    <div className="text-left flex-1 min-w-0">
                      <div className="text-[8px] uppercase font-bold tracking-widest opacity-60">Scan to Order</div>
                      <div className="text-[10px] font-mono font-bold truncate mt-0.5 opacity-90">my247.food/{slug}</div>
                    </div>
                  </div>

                </div>
              </div>

              {/* Status footer button */}
              <div className="relative z-10 w-full flex flex-col items-center gap-1 pt-2">
                <div className={`px-5 py-2.5 rounded-full font-bold text-xs shadow-lg flex items-center gap-1.5 animate-bounce ${
                  statusStyle === "spotify" ? "bg-emerald-500 hover:bg-emerald-600 text-white" :
                  statusStyle === "sunset" ? "bg-forest hover:bg-forest-dark text-cream" :
                  statusStyle === "midnight" ? "bg-emerald-400 text-black" :
                  "bg-terracotta text-white"
                }`}>
                  <span>{statusCta}</span>
                  <Globe className="w-3.5 h-3.5" />
                </div>
                <div className="text-[8px] text-white/40 uppercase tracking-widest mt-1.5 font-semibold">Swipe Up to Order</div>
              </div>

            </div>

            {/* Downloader controls */}
            <div className="flex gap-3 w-full max-w-[340px]">
              <button
                onClick={handleDownloadStatusImage}
                disabled={exporting}
                className="flex-1 bg-forest hover:bg-forest-dark disabled:bg-forest/50 text-cream py-3 rounded-xl text-xs font-bold uppercase tracking-wider transition-all flex items-center justify-center gap-1.5 shadow-md cursor-pointer"
              >
                {exporting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Exporting...</span>
                  </>
                ) : (
                  <>
                    <Download className="w-4 h-4" />
                    <span>Download PNG</span>
                  </>
                )}
              </button>

              <button
                onClick={() => {
                  const whatsappMsg = `Check out our store online! Order here: ${storeUrl}`;
                  window.open(`https://api.whatsapp.com/send?text=${encodeURIComponent(whatsappMsg)}`, "_blank");
                }}
                className="flex-1 bg-emerald-500 hover:bg-emerald-600 text-white py-3 rounded-xl text-xs font-bold uppercase tracking-wider transition-all flex items-center justify-center gap-1.5 shadow-md cursor-pointer"
              >
                <Share2 className="w-4 h-4" />
                <span>Share Status</span>
              </button>
            </div>

          </div>

        </div>
      )}

      {/* Tab Content 4: Premium Campaigns */}
      {!loading && activeTab === "premiumCampaigns" && (
        !isPremium ? (
          renderPremiumLocked()
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start animate-fade-in">
            {/* Left Panel: Campaign Select & Edit (5 Cols) */}
            <div className="lg:col-span-5 space-y-6">
              <div className="bg-cream border border-sand/15 rounded-2xl p-5 shadow-sm space-y-5">
                <div>
                  <h2 className="text-xs font-bold text-forest uppercase tracking-wider flex items-center gap-1.5 border-b border-sand/10 pb-2">
                    <Sparkles className="w-4 h-4 text-olive" /> Select Campaign Type
                  </h2>
                </div>

                <div className="space-y-2">
                  {CAMPAIGN_TEMPLATES.map((tmpl) => {
                    const IconComponent = tmpl.icon;
                    const isSelected = selectedTemplateId === tmpl.id;
                    return (
                      <button
                        key={tmpl.id}
                        onClick={() => {
                          setSelectedTemplateId(tmpl.id);
                          setCampaignSubject(tmpl.defaultSubject);
                          setCampaignBody(tmpl.defaultBody);
                          setCampaignCouponCode(tmpl.defaultCoupon);
                        }}
                        className={`w-full flex items-center gap-3 p-3 rounded-xl border text-left transition-all cursor-pointer ${
                          isSelected ? "bg-forest/5 border-forest text-forest" : "bg-ivory border-sand/20 text-bark/60 hover:bg-sand/5"
                        }`}
                      >
                        <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                          isSelected ? "bg-forest/10 text-forest" : "bg-sand/10 text-bark/40"
                        }`}>
                          <IconComponent className="w-4 h-4" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <span className="text-xs font-bold block">{tmpl.name}</span>
                        </div>
                      </button>
                    );
                  })}
                </div>

                <div className="space-y-4 border-t border-sand/10 pt-4">
                  <h3 className="text-xs font-bold text-forest uppercase tracking-wider">Campaign Customization</h3>
                  
                  <TextField
                    label="Email Subject Line"
                    value={campaignSubject}
                    onChange={(e) => setCampaignSubject(e.target.value)}
                  />

                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-bark/50 uppercase tracking-wider block">Promo Coupon Code</label>
                    <input
                      type="text"
                      value={campaignCouponCode}
                      onChange={(e) => setCampaignCouponCode(e.target.value.toUpperCase().replace(/\s+/g, ""))}
                      className="w-full bg-ivory text-xs rounded-lg border border-sand/15 px-3 py-2 outline-none focus:border-olive font-bold text-forest"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex justify-between items-center">
                      <label className="text-[10px] font-bold text-bark/50 uppercase tracking-wider block">Campaign Body</label>
                      <span className="text-[9px] text-bark/40 font-semibold">{campaignBody.length} chars</span>
                    </div>
                    <textarea
                      rows={6}
                      value={campaignBody}
                      onChange={(e) => setCampaignBody(e.target.value)}
                      className="w-full bg-ivory rounded-lg text-xs border border-sand/15 p-3 outline-none focus:border-olive font-medium text-forest resize-none"
                    />
                    <div className="p-2.5 bg-ivory rounded-lg border border-sand/10 text-[9px] text-bark/50 space-y-1">
                      <span className="font-bold block uppercase tracking-wider">Dynamic Placeholders:</span>
                      <p>Use <code className="font-mono bg-sand/20 px-1 rounded text-forest font-bold">{`{CustomerName}`}</code>, <code className="font-mono bg-sand/20 px-1 rounded text-forest font-bold">{`{BusinessName}`}</code>, <code className="font-mono bg-sand/20 px-1 rounded text-forest font-bold">{`{CouponCode}`}</code>, or <code className="font-mono bg-sand/20 px-1 rounded text-forest font-bold">{`{StoreUrl}`}</code> to insert details dynamically.</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Panel: Target Directory & Send Actions (7 Cols) */}
            <div className="lg:col-span-7 space-y-6">
              <div className="bg-cream border border-sand/15 rounded-2xl p-5 shadow-sm space-y-4">
                <div className="flex justify-between items-center">
                  <div>
                    <h2 className="text-xs font-bold text-forest uppercase tracking-wider">Target Customers</h2>
                    <p className="text-[10px] text-bark/50">Select a customer below to preview message and send manually.</p>
                  </div>
                  <span className="text-[10px] font-bold bg-sand/20 px-2 py-0.5 rounded-full text-forest">{customers.length} total</span>
                </div>

                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-bark/30" />
                  <input
                    value={premiumCampaignSearch}
                    onChange={(e) => setPremiumCampaignSearch(e.target.value)}
                    placeholder="Search customers by name, email, or phone..."
                    className="w-full bg-ivory pl-9 pr-4 py-2 rounded-lg border border-sand/15 focus:border-olive outline-none transition-colors text-xs"
                  />
                </div>

                <div className="space-y-2 max-h-[500px] overflow-y-auto pr-1">
                  {customersLoading ? (
                    <div className="py-12 flex justify-center text-bark/40 text-xs font-semibold gap-1.5 items-center">
                      <Loader2 className="w-4 h-4 animate-spin text-olive" />
                      Loading customer directory...
                    </div>
                  ) : customers.length === 0 ? (
                    <div className="py-12 text-center text-bark/40 text-xs font-semibold">
                      No customers found. Add customer profiles under Customer Directory first.
                    </div>
                  ) : (
                    customers
                      .filter(c => {
                        const q = premiumCampaignSearch.toLowerCase();
                        return c.name.toLowerCase().includes(q) || c.email.toLowerCase().includes(q) || c.phone.includes(q);
                      })
                      .map((cust) => {
                        const finalMsg = getRenderedMessage(cust.name);
                        const finalSubj = getRenderedSubject(cust.name);
                        const cleanPhone = cust.phone.replace(/[^0-9]/g, "");
                        const waLink = `https://api.whatsapp.com/send?phone=${cleanPhone}&text=${encodeURIComponent(finalMsg)}`;
                        const mailtoLink = `mailto:${cust.email}?subject=${encodeURIComponent(finalSubj)}&body=${encodeURIComponent(finalMsg)}`;

                        return (
                          <div key={cust.id || cust._id} className="bg-ivory/50 rounded-xl p-4 border border-sand/10 space-y-3 hover:border-sand/30 transition-all">
                            <div className="flex justify-between items-start gap-4">
                              <div>
                                <h4 className="text-xs font-bold text-forest">{cust.name}</h4>
                                <div className="text-[10px] text-bark/60 mt-0.5 space-x-2">
                                  <span>📧 {cust.email}</span>
                                  <span>📞 {cust.phone || "No phone number"}</span>
                                </div>
                              </div>
                              <span className={`text-[8px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full border bg-white ${
                                cust.tag === "VIP Regular" ? "text-forest border-forest/25" :
                                cust.tag === "Inactive" ? "text-terracotta border-terracotta/25" :
                                "text-bark/50 border-sand/20"
                              }`}>
                                {cust.tag || "Customer"}
                              </span>
                            </div>

                            {/* Message Preview Box */}
                            <div className="p-3 bg-white rounded-lg border border-sand/10 text-[10px] text-bark/60 whitespace-pre-wrap font-sans max-h-24 overflow-y-auto relative">
                              <span className="text-[8px] font-bold uppercase text-olive tracking-widest block border-b border-sand/10 pb-1 mb-1 select-none">Message Preview</span>
                              {finalMsg}
                            </div>

                            <div className="flex gap-2 justify-end">
                              <button
                                onClick={() => {
                                  navigator.clipboard.writeText(finalMsg);
                                  triggerToast(`Copied template for ${cust.name}!`);
                                }}
                                className="bg-white hover:bg-sand/10 border border-sand/20 text-bark/60 p-2 rounded-lg text-[10px] font-bold uppercase flex items-center gap-1 cursor-pointer transition-colors"
                                title="Copy content to clipboard"
                              >
                                <Copy className="w-3.5 h-3.5" />
                                <span>Copy Message</span>
                              </button>
                              <a
                                href={mailtoLink}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="bg-forest hover:bg-forest-dark text-cream p-2 rounded-lg text-[10px] font-bold uppercase flex items-center gap-1 cursor-pointer transition-colors"
                              >
                                <Mail className="w-3.5 h-3.5" />
                                <span>Mail Client</span>
                              </a>
                              <a
                                href={waLink}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="bg-emerald-500 hover:bg-emerald-600 text-white p-2 rounded-lg text-[10px] font-bold uppercase flex items-center gap-1 cursor-pointer transition-colors"
                              >
                                <MessageSquare className="w-3.5 h-3.5" />
                                <span>WhatsApp</span>
                              </a>
                            </div>
                          </div>
                        );
                      })
                  )}
                </div>
              </div>
            </div>
          </div>
        )
      )}

      {/* Flash Deals Manager (Premium Only) */}
      {!loading && activeTab === "premiumCampaigns" && isPremium && (
        <div className="space-y-6 mt-8 animate-fade-in">
          <div className="bg-cream border border-sand/15 rounded-2xl p-5 shadow-sm space-y-5">
            <h2 className="text-xs font-bold text-forest uppercase tracking-wider flex items-center gap-1.5 border-b border-sand/10 pb-2">
              <Play className="w-4 h-4 text-olive" /> Flash Deals Manager
            </h2>

            {/* Create Flash Deal Form */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-bark/50 uppercase tracking-wider block">Deal Title *</label>
                <input type="text" value={fdTitle} onChange={(e) => setFdTitle(e.target.value)} placeholder="e.g. Summer Flash Sale!" className="w-full bg-ivory text-xs rounded-lg border border-sand/15 px-3 py-2 outline-none focus:border-olive font-bold text-forest" />
              </div>
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-bark/50 uppercase tracking-wider block">Discount Value *</label>
                <input type="text" value={fdDiscount} onChange={(e) => setFdDiscount(e.target.value)} placeholder="e.g. 25% or 500" className="w-full bg-ivory text-xs rounded-lg border border-sand/15 px-3 py-2 outline-none focus:border-olive font-bold text-forest" />
              </div>
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-bark/50 uppercase tracking-wider block">Coupon Code (optional)</label>
                <input type="text" value={fdCoupon} onChange={(e) => setFdCoupon(e.target.value.toUpperCase().replace(/\s+/g, ""))} placeholder="e.g. FLASH50" className="w-full bg-ivory text-xs rounded-lg border border-sand/15 px-3 py-2 outline-none focus:border-olive font-bold text-forest" />
              </div>
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-bark/50 uppercase tracking-wider block">Description</label>
                <input type="text" value={fdDescription} onChange={(e) => setFdDescription(e.target.value)} placeholder="Short deal description for storefront banner" className="w-full bg-ivory text-xs rounded-lg border border-sand/15 px-3 py-2 outline-none focus:border-olive font-medium text-forest" />
              </div>
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-bark/50 uppercase tracking-wider block">Starts At *</label>
                <input type="datetime-local" value={fdStartsAt} onChange={(e) => setFdStartsAt(e.target.value)} className="w-full bg-ivory text-xs rounded-lg border border-sand/15 px-3 py-2 outline-none focus:border-olive font-bold text-forest" />
              </div>
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-bark/50 uppercase tracking-wider block">Ends At *</label>
                <input type="datetime-local" value={fdEndsAt} onChange={(e) => setFdEndsAt(e.target.value)} className="w-full bg-ivory text-xs rounded-lg border border-sand/15 px-3 py-2 outline-none focus:border-olive font-bold text-forest" />
              </div>
            </div>

            <button
              onClick={handleCreateFlashDeal}
              disabled={fdCreating}
              className="bg-forest hover:bg-forest-dark text-cream px-5 py-2.5 rounded-lg text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer flex items-center gap-1.5 shadow-sm disabled:opacity-50"
            >
              <Play className="w-3.5 h-3.5 fill-cream" />
              {fdCreating ? "Creating..." : "Create Flash Deal"}
            </button>

            {/* Flash Deals List */}
            {flashDeals.length > 0 && (
              <div className="space-y-2 border-t border-sand/10 pt-4">
                <h3 className="text-[10px] font-bold text-bark/50 uppercase tracking-wider">Your Flash Deals</h3>
                {flashDeals.map((deal: any) => (
                  <div key={deal._id} className="bg-ivory/50 rounded-xl p-3 border border-sand/10 flex items-center justify-between gap-3">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-forest">{deal.title}</span>
                        <span className={`text-[8px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full border ${
                          deal.status === "Active" ? "text-emerald-600 border-emerald-200 bg-emerald-50" :
                          deal.status === "Scheduled" ? "text-blue-600 border-blue-200 bg-blue-50" :
                          "text-bark/50 border-sand/20 bg-sand/10"
                        }`}>
                          {deal.status}
                        </span>
                      </div>
                      <div className="text-[10px] text-bark/50 mt-0.5 flex gap-3">
                        <span>💰 {deal.discountValue} off</span>
                        {deal.couponCode && <span>🏷️ {deal.couponCode}</span>}
                        <span>⏰ {new Date(deal.startsAt).toLocaleDateString()} — {new Date(deal.endsAt).toLocaleDateString()}</span>
                      </div>
                    </div>
                    <button
                      onClick={() => handleDeleteFlashDeal(deal._id)}
                      className="text-bark/40 hover:text-terracotta p-1.5 rounded-lg hover:bg-terracotta/5 transition-colors cursor-pointer"
                      title="Delete flash deal"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Referral Program Manager (Premium Only) */}
      {!loading && activeTab === "referrals" && !isPremium && renderPremiumLocked()}
      {!loading && activeTab === "referrals" && isPremium && (
        <div className="space-y-6 animate-fade-in">
          {/* Key Metrics Grid */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="bg-cream border border-sand/15 rounded-2xl p-4 shadow-sm flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-forest/10 text-forest flex items-center justify-center">
                <Users className="w-5 h-5" />
              </div>
              <div>
                <p className="text-[10px] text-bark/50 uppercase tracking-wider font-bold">Total Invites</p>
                <p className="text-lg font-extrabold text-forest">{referralStats.totalReferrals}</p>
              </div>
            </div>

            <div className="bg-cream border border-sand/15 rounded-2xl p-4 shadow-sm flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-amber-500/10 text-amber-600 flex items-center justify-center">
                <Gift className="w-5 h-5" />
              </div>
              <div>
                <p className="text-[10px] text-bark/50 uppercase tracking-wider font-bold">Signed Up</p>
                <p className="text-lg font-extrabold text-forest">{referralStats.pendingReferrals}</p>
              </div>
            </div>

            <div className="bg-cream border border-sand/15 rounded-2xl p-4 shadow-sm flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-600 flex items-center justify-center">
                <Award className="w-5 h-5" />
              </div>
              <div>
                <p className="text-[10px] text-bark/50 uppercase tracking-wider font-bold">Converted Friends</p>
                <p className="text-lg font-extrabold text-forest">{referralStats.convertedReferrals}</p>
              </div>
            </div>

            <div className={`bg-cream border border-sand/15 rounded-2xl p-4 shadow-sm flex items-center gap-3 ${referralStats.suspectedAbuseCount > 0 ? "ring-2 ring-red-500/20" : ""}`}>
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${referralStats.suspectedAbuseCount > 0 ? "bg-red-500/10 text-red-500" : "bg-bark/15 text-bark"}`}>
                <AlertCircle className="w-5 h-5" />
              </div>
              <div>
                <p className="text-[10px] text-bark/50 uppercase tracking-wider font-bold">Suspicious Flags</p>
                <p className={`text-lg font-extrabold ${referralStats.suspectedAbuseCount > 0 ? "text-red-500" : "text-forest"}`}>{referralStats.suspectedAbuseCount}</p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
            {/* Left: Settings config form (2 Cols) */}
            <div className="lg:col-span-2 space-y-6">
              <form onSubmit={handleSaveReferralConfig} className="bg-cream border border-sand/15 rounded-2xl p-5 shadow-sm space-y-5">
                <div>
                  <h2 className="text-sm font-bold text-forest flex items-center gap-2">
                    <Settings className="w-4 h-4 text-olive" />
                    Referral Configuration
                  </h2>
                  <p className="text-[10px] text-bark/50">Determine how you reward customer referrals and welcome offers.</p>
                </div>

                <div className="space-y-4 pt-2">
                  <div className="flex items-center justify-between bg-ivory/50 p-3 rounded-xl border border-sand/10">
                    <div>
                      <p className="text-xs font-bold text-forest">Enable Program</p>
                      <p className="text-[9px] text-bark/50">Activate customer-to-customer referral triggers.</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setReferralConfig(prev => ({ ...prev, enabled: !prev.enabled }))}
                      className="cursor-pointer focus:outline-none"
                    >
                      {referralConfig.enabled ? (
                        <ToggleRight className="w-10 h-10 text-forest" />
                      ) : (
                        <ToggleLeft className="w-10 h-10 text-bark/30" />
                      )}
                    </button>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-bark/50 uppercase tracking-wider block">Friend Welcome Reward (Points)</label>
                    <input
                      type="number"
                      value={referralConfig.friendRewardValue}
                      onChange={e => setReferralConfig(prev => ({ ...prev, friendRewardValue: parseInt(e.target.value) || 0 }))}
                      placeholder="e.g. 100"
                      className="w-full bg-ivory text-xs rounded-lg border border-sand/15 px-3 py-2 outline-none focus:border-olive font-bold text-forest"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-bark/50 uppercase tracking-wider block">Referrer Reward Type</label>
                    <select
                      value={referralConfig.referrerRewardType}
                      onChange={e => setReferralConfig(prev => ({ ...prev, referrerRewardType: e.target.value as any }))}
                      className="w-full bg-ivory text-xs rounded-lg border border-sand/15 px-3 py-2 outline-none focus:border-olive font-bold text-forest cursor-pointer"
                    >
                      <option value="Points">Loyalty Points</option>
                      <option value="Wallet">Wallet Store Credit</option>
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-bark/50 uppercase tracking-wider block">Referrer Reward Value</label>
                    <input
                      type="number"
                      value={referralConfig.referrerRewardValue}
                      onChange={e => setReferralConfig(prev => ({ ...prev, referrerRewardValue: parseInt(e.target.value) || 0 }))}
                      placeholder="e.g. 100"
                      className="w-full bg-ivory text-xs rounded-lg border border-sand/15 px-3 py-2 outline-none focus:border-olive font-bold text-forest"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={savingReferralConfig}
                  className="w-full bg-forest hover:bg-forest-dark text-cream py-2.5 rounded-lg text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer flex items-center justify-center gap-1.5 shadow-sm disabled:opacity-50"
                >
                  {savingReferralConfig ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" /> Saving...
                    </>
                  ) : "Save Configuration"}
                </button>
              </form>
            </div>

            {/* Right: Audit logs table (3 Cols) */}
            <div className="lg:col-span-3 space-y-6">
              <div className="bg-cream border border-sand/15 rounded-2xl p-5 shadow-sm space-y-4">
                <div>
                  <h2 className="text-sm font-bold text-forest">Referral Activity & Fraud Logs</h2>
                  <p className="text-[10px] text-bark/50 font-medium">Verify sign-ups, track order conversions, and release suspicious abuse flags.</p>
                </div>

                <div className="overflow-x-auto border-t border-sand/10 pt-3">
                  <table className="w-full text-[11px] text-left">
                    <thead>
                      <tr className="bg-ivory border-b border-sand/10 text-bark/60">
                        <th className="p-2 text-left font-bold uppercase tracking-wider">Date</th>
                        <th className="p-2 text-left font-bold uppercase tracking-wider">Referrer</th>
                        <th className="p-2 text-left font-bold uppercase tracking-wider">Referred Friend</th>
                        <th className="p-2 text-left font-bold uppercase tracking-wider">IP / Phone</th>
                        <th className="p-2 text-left font-bold uppercase tracking-wider">Status</th>
                        <th className="p-2 text-center font-bold uppercase tracking-wider">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-sand/5">
                      {referralLogs.length === 0 ? (
                        <tr>
                          <td colSpan={6} className="text-center py-8 text-bark/40 font-medium">
                            No referral conversions logged yet.
                          </td>
                        </tr>
                      ) : (
                        referralLogs.map(log => (
                          <tr key={log._id} className="hover:bg-ivory/50 transition-colors">
                            <td className="p-2 text-bark/40 font-mono">
                              {new Date(log.createdAt).toLocaleDateString()}
                            </td>
                            <td className="p-2 font-bold text-forest text-ellipsis overflow-hidden max-w-[120px]" title={log.referrerEmail}>
                              {log.referrerEmail}
                            </td>
                            <td className="p-2 text-bark/70 text-ellipsis overflow-hidden max-w-[120px]" title={log.friendEmail}>
                              {log.friendEmail}
                            </td>
                            <td className="p-2 text-bark/40 font-mono">
                              {log.friendIp} <span className="opacity-40">/</span> {log.friendPhone}
                            </td>
                            <td className="p-2">
                              <span className={`px-2 py-0.5 rounded-[6px] text-[9px] font-extrabold uppercase tracking-wider border ${
                                log.status === "Converted" ? "text-emerald-800 border-emerald-200 bg-emerald-50" :
                                log.status === "SignedUp" ? "text-blue-800 border-blue-200 bg-blue-50" :
                                log.status === "Suspended" ? "text-red-800 border-red-200 bg-red-50" :
                                "text-amber-800 border-amber-200 bg-amber-50"
                              }`}>
                                {log.status}
                              </span>
                            </td>
                            <td className="p-2 text-center">
                              {log.status === "Suspended" && (
                                <button
                                  onClick={() => handleReleaseFraud(log._id)}
                                  className="bg-forest hover:bg-forest-dark text-cream text-[9px] font-bold uppercase px-2 py-1 rounded-md transition-colors cursor-pointer"
                                >
                                  Release Hold
                                </button>
                              )}
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* E-Business Card Manager (Premium Only) */}
      {!loading && activeTab === "eBusinessCard" && !isPremium && renderPremiumLocked()}
      {!loading && activeTab === "eBusinessCard" && isPremium && (
        <div className="space-y-6 animate-fade-in">
          {generatedEbc === null ? (
            /* Edit Mode: Form on the Left, Live Preview on the Right */
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              {/* Form Configurator (5 Cols) */}
              <div className="lg:col-span-5 space-y-6">
                <form onSubmit={handleGenerateEbc} className="bg-cream border border-sand/15 rounded-2xl p-5 shadow-sm space-y-5">
                  <div className="border-b border-sand/10 pb-2 flex items-center justify-between">
                    <h2 className="text-xs font-bold text-forest uppercase tracking-wider flex items-center gap-1.5">
                      <Contact className="w-4.5 h-4.5 text-olive" /> Card Creator
                    </h2>
                    <span className="text-[10px] font-bold text-olive bg-olive/10 px-2 py-0.5 rounded-full uppercase tracking-wider font-sans">Premium</span>
                  </div>

                  {/* Recipient Phone Number */}
                  <div className="space-y-1.5">
                    <TextField
                      label="Customer Phone Number"
                      type="text"
                      placeholder="e.g. +2348012345678"
                      value={ebcPhone}
                      onChange={(e) => setEbcPhone(e.target.value)}
                      helperText="Specify the customer's phone number to share directly to their WhatsApp."
                    />
                  </div>

                  {/* Discount Type Selection */}
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-bark/50 uppercase tracking-wider block">Discount Type</label>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => setEbcDiscountType("percentage")}
                        className={`px-3 py-2 rounded-xl border text-xs font-bold transition-all cursor-pointer ${
                          ebcDiscountType === "percentage"
                            ? "border-forest bg-forest/5 text-forest"
                            : "border-sand/20 bg-ivory text-bark/50 hover:bg-sand/5"
                        }`}
                      >
                        Percentage (%)
                      </button>
                      <button
                        type="button"
                        onClick={() => setEbcDiscountType("fixed")}
                        className={`px-3 py-2 rounded-xl border text-xs font-bold transition-all cursor-pointer ${
                          ebcDiscountType === "fixed"
                            ? "border-forest bg-forest/5 text-forest"
                            : "border-sand/20 bg-ivory text-bark/50 hover:bg-sand/5"
                        }`}
                      >
                        Fixed Amount ({currencySymbol})
                      </button>
                    </div>
                  </div>

                  {/* Discount Value */}
                  <div className="space-y-1.5">
                    <TextField
                      label={`Discount Value (${ebcDiscountType === "percentage" ? "%" : currencySymbol})`}
                      type="number"
                      placeholder="e.g. 15"
                      value={ebcDiscountVal}
                      onChange={(e) => setEbcDiscountVal(e.target.value)}
                      required
                    />
                  </div>

                  {/* Usage Times */}
                  <div className="space-y-1.5">
                    <TextField
                      label="Number of Usage Times"
                      type="number"
                      placeholder="e.g. 1"
                      value={ebcMaxUsage}
                      onChange={(e) => setEbcMaxUsage(e.target.value)}
                      helperText="How many times the customer can redeem this coupon code."
                      min={1}
                    />
                  </div>

                  {/* Card Style Select */}
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-bark/50 uppercase tracking-wider block">Card Premium Theme</label>
                    <div className="grid grid-cols-2 gap-2">
                      {[
                        { id: "gold", name: "Imperial Gold", desc: "Gold gradient theme" },
                        { id: "emerald", name: "Emerald Luxury", desc: "Deep forest theme" },
                        { id: "midnight", name: "Midnight Onyx", desc: "Minimal dark theme" },
                        { id: "rose", name: "Burgundy Velvet", desc: "Vibrant rose theme" },
                        { id: "custom", name: "Custom Photo", desc: "Upload custom image" }
                      ].map((style) => (
                        <button
                          key={style.id}
                          type="button"
                          onClick={() => setEbcCardStyle(style.id as any)}
                          className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                            ebcCardStyle === style.id ? "border-forest bg-forest/5" : "border-sand/20 bg-ivory hover:bg-sand/5"
                          }`}
                        >
                          <div className="text-xs font-bold text-forest">{style.name}</div>
                          <div className="text-[9px] text-bark/40 mt-0.5">{style.desc}</div>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Custom Background Image Uploader */}
                  {ebcCardStyle === "custom" && (
                    <div className="space-y-1.5 animate-fade-in">
                      <label className="text-[10px] font-bold text-bark/50 uppercase tracking-wider block">Upload Custom Card Background</label>
                      <div className="flex items-center gap-3 bg-ivory p-3 rounded-xl border border-sand/15">
                        {ebcCustomBg ? (
                          <div className="relative w-16 h-10 rounded-lg overflow-hidden border border-sand/20 shrink-0">
                            <img src={ebcCustomBg} className="w-full h-full object-cover" alt="Custom Preview" />
                            <button
                              type="button"
                              onClick={() => setEbcCustomBg("")}
                              className="absolute top-0.5 right-0.5 bg-black/70 text-white rounded-full w-4 h-4 flex items-center justify-center text-[9px] hover:bg-red-600 transition-colors"
                            >
                              ✕
                            </button>
                          </div>
                        ) : (
                          <div className="w-16 h-10 rounded-lg bg-sand/10 border border-dashed border-sand/30 flex items-center justify-center text-bark/40 shrink-0">
                            <ImageIcon className="w-4 h-4" />
                          </div>
                        )}
                        <div className="flex-1 min-w-0">
                          <input
                            type="file"
                            id="ebc-custom-bg-input"
                            accept="image/*"
                            className="hidden"
                            onChange={(e) => {
                              const file = e.target.files?.[0];
                              if (file) {
                                const reader = new FileReader();
                                reader.onloadend = () => {
                                  setEbcCustomBg(reader.result as string);
                                };
                                reader.readAsDataURL(file);
                              }
                            }}
                          />
                          <button
                            type="button"
                            onClick={() => document.getElementById("ebc-custom-bg-input")?.click()}
                            className="bg-cream border border-sand/20 hover:bg-white text-forest text-xs font-bold px-3 py-1.5 rounded-lg transition-all flex items-center gap-1.5 cursor-pointer shadow-sm"
                          >
                            <Upload className="w-3.5 h-3.5 text-olive" />
                            <span>{ebcCustomBg ? "Change Photo" : "Upload Background"}</span>
                          </button>
                          <p className="text-[9px] text-bark/40 mt-1">Dark faint overlay applied automatically for clear text visibility.</p>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Submit Button */}
                  <Button
                    type="submit"
                    disabled={ebcCreating}
                    className="w-full flex items-center justify-center gap-1.5 py-3 text-xs font-bold uppercase tracking-wider bg-forest hover:bg-forest-dark text-cream rounded-xl shadow-md transition-all cursor-pointer disabled:bg-forest/50"
                  >
                    {ebcCreating ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Generating Card...</span>
                      </>
                    ) : (
                      <>
                        <Sparkles className="w-4 h-4" />
                        <span>Generate E-Business Card</span>
                      </>
                    )}
                  </Button>
                </form>
              </div>

              {/* Live Interactive Card Preview (7 Cols) */}
              <div className="lg:col-span-7 flex flex-col items-center gap-6 justify-center min-h-[300px]">
                <div className="text-center">
                  <h3 className="text-xs font-bold text-forest uppercase tracking-wider font-serif">Live Mockup Preview</h3>
                  <p className="text-[10px] text-bark/50">This is how your customer's card will look once generated.</p>
                </div>

                {/* The Card Element */}
                {renderCardMockup(
                  businessName,
                  ebcDiscountVal || "0",
                  ebcDiscountType,
                  ebcMaxUsage || "1",
                  "XXXX-XXXX",
                  ebcCardStyle,
                  logoImg,
                  storeUrl,
                  true, // isPreview
                  currencySymbol,
                  "ebc-card-preview-mockup",
                  ebcCustomBg
                )}

                <button
                  type="button"
                  onClick={() => handleDownloadEbcCard("ebc-card-preview-mockup")}
                  disabled={downloadingEbc}
                  className="bg-cream border border-sand/20 text-forest hover:bg-white px-4 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider transition-all flex items-center justify-center gap-1.5 shadow-sm cursor-pointer disabled:opacity-50"
                >
                  {downloadingEbc ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      <span>Downloading Card...</span>
                    </>
                  ) : (
                    <>
                      <Download className="w-3.5 h-3.5 text-olive" />
                      <span>Download Mockup Image</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          ) : (
            /* Success Mode: Render generated card and WhatsApp sharing controls */
            <div className="flex flex-col items-center gap-8 max-w-2xl mx-auto">
              <div className="text-center space-y-2">
                <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-bold uppercase tracking-wider">
                  🎉 Card Generated Successfully!
                </span>
                <h2 className="font-serif text-2xl font-bold text-forest">Ready to Share on WhatsApp</h2>
                <p className="text-xs text-bark/60">Your e-business card is ready. Download it as PNG, share it directly via WhatsApp, or copy details below.</p>
              </div>

              {/* The Card Element with real values */}
              {renderCardMockup(
                businessName,
                generatedEbc.discountVal,
                generatedEbc.discountType,
                generatedEbc.maxUsage,
                generatedEbc.code,
                generatedEbc.cardStyle || ebcCardStyle,
                logoImg,
                storeUrl,
                false, // isPreview
                currencySymbol,
                "ebc-card-preview-success",
                generatedEbc.customBg || ebcCustomBg
              )}

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row gap-3 w-full max-w-lg">
                <button
                  onClick={() => handleDownloadEbcCard("ebc-card-preview-success")}
                  disabled={downloadingEbc}
                  className="flex-1 bg-forest hover:bg-forest-dark text-cream py-3 rounded-xl text-xs font-bold uppercase tracking-wider transition-all flex items-center justify-center gap-1.5 shadow-md cursor-pointer border-none disabled:opacity-50"
                >
                  {downloadingEbc ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Downloading...</span>
                    </>
                  ) : (
                    <>
                      <Download className="w-4 h-4" />
                      <span>Download Card PNG</span>
                    </>
                  )}
                </button>

                <button
                  onClick={() => {
                    const discountText = generatedEbc.discountType === "percentage" ? `${generatedEbc.discountVal}% OFF` : `${currencySymbol}${generatedEbc.discountVal} OFF`;
                    const whatsappMsg = `Hi! Here is your exclusive e-business card from *${businessName}*! 📇\n\n🎁 *Your Discount:* ${discountText}\n🔑 *Coupon Code:* ${generatedEbc.code}\n👥 *Usage Limit:* Valid for ${generatedEbc.maxUsage} use(s)\n\nScan the QR code on the card or use this link to order:\n🔗 ${storeUrl}?code=${generatedEbc.code}\n\nThank you for choosing us! ✨`;
                    
                    const phoneClean = generatedEbc.phone.replace(/[^0-9+]/g, "");
                    const whatsappUrl = phoneClean 
                      ? `https://api.whatsapp.com/send?phone=${encodeURIComponent(phoneClean)}&text=${encodeURIComponent(whatsappMsg)}` 
                      : `https://api.whatsapp.com/send?text=${encodeURIComponent(whatsappMsg)}`;
                    
                    window.open(whatsappUrl, "_blank");
                  }}
                  className="flex-1 bg-emerald-500 hover:bg-emerald-600 text-white py-3 rounded-xl text-xs font-bold uppercase tracking-wider transition-all flex items-center justify-center gap-1.5 shadow-md cursor-pointer border-none"
                >
                  <Share2 className="w-4 h-4" />
                  <span>Share on WhatsApp</span>
                </button>

                <button
                  onClick={() => {
                    const discountText = generatedEbc.discountType === "percentage" ? `${generatedEbc.discountVal}% OFF` : `${currencySymbol}${generatedEbc.discountVal} OFF`;
                    const copyText = `Here is your exclusive e-business card from ${businessName}! 📇\n\nDiscount: ${discountText}\nCoupon Code: ${generatedEbc.code}\nUsage Limit: Valid for ${generatedEbc.maxUsage} use(s)\n\nStore Link: ${storeUrl}?code=${generatedEbc.code}`;
                    navigator.clipboard.writeText(copyText);
                    triggerToast("WhatsApp share message copied to clipboard!");
                  }}
                  className="flex-1 bg-cream border border-sand/20 text-forest hover:bg-white py-3 rounded-xl text-xs font-bold uppercase tracking-wider transition-all flex items-center justify-center gap-1.5 shadow-sm cursor-pointer"
                >
                  <Copy className="w-4 h-4" />
                  <span>Copy Share Text</span>
                </button>
              </div>

              <button
                onClick={handleResetEbc}
                className="text-xs font-bold text-bark/50 hover:text-forest transition-colors cursor-pointer border-b border-transparent hover:border-forest bg-transparent outline-none"
              >
                ← Create Another E-Business Card
              </button>
            </div>
          )}
        </div>
      )}

      {/* Create Promotion Dialog Modal */}
      <Dialog
        isOpen={isPromoModalOpen}
        onClose={() => setIsPromoModalOpen(false)}
        title="Create Campaign Promotion"
        scrollable
        footer={
          <>
            <Button variant="ghost" onClick={() => setIsPromoModalOpen(false)}>Cancel</Button>
            <Button variant="contained" onClick={handleCreatePromo}>Save Promotion</Button>
          </>
        }
      >
        <div className="space-y-4">
          <div>
            <label className="text-[10px] font-bold text-bark/50 uppercase tracking-wider block mb-1">Discount Class</label>
            <select
              value={promoType}
              onChange={e => setPromoType(e.target.value as any)}
              className="w-full bg-ivory rounded-lg text-xs border border-sand/15 px-3 py-2 outline-none focus:border-olive font-bold text-forest cursor-pointer"
            >
              <option value="Coupon Code">Coupon Promo Code (checkout)</option>
              <option value="Automatic Discount">Automatic Cart Rule</option>
              <option value="Free Delivery">Free Delivery Rule</option>
            </select>
          </div>

          {promoType === "Coupon Code" && (
            <TextField 
              label="Unique Coupon Code" 
              placeholder="e.g. SUMMER25" 
              value={promoCode} 
              onChange={e => setPromoCode(e.target.value)} 
              autoFocus
            />
          )}

          <TextField 
            label="Brief Description / Cart Label" 
            placeholder="e.g. Get 10% off your spring pasta menu items" 
            value={promoDesc} 
            onChange={e => setPromoDesc(e.target.value)} 
          />

          <div className="grid grid-cols-2 gap-4">
            {promoType !== "Free Delivery" && (
              <TextField 
                label="Value (e.g. 10% or £5)" 
                placeholder="10%" 
                value={promoVal} 
                onChange={e => setPromoVal(e.target.value)} 
              />
            )}
            <TextField 
              label="Min Order Spend (£)" 
              type="number"
              placeholder="0.00" 
              value={promoMinOrder} 
              onChange={e => setPromoMinOrder(e.target.value)} 
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <TextField 
              label="Start Date" 
              type="date"
              value={promoStart} 
              onChange={e => setPromoStart(e.target.value)} 
            />
            <TextField 
              label="End Date" 
              type="date"
              value={promoEnd} 
              onChange={e => setPromoEnd(e.target.value)} 
            />
          </div>

          <TextField 
            label="Maximum Usage Limit" 
            type="number" 
            placeholder="500" 
            value={promoMaxUsage} 
            onChange={e => setPromoMaxUsage(e.target.value)} 
          />
        </div>
      </Dialog>

      <Snackbar open={toastOpen} message={toastMsg} onClose={() => setToastOpen(false)} />
    </div>
  );
}
