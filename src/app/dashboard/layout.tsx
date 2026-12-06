"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import { CURRENCIES, getCurrencySymbol } from "../../utils/currency";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard, ClipboardList, UtensilsCrossed, QrCode, Globe,
  Truck, Users, Megaphone, Star, Package, UserCog, BarChart2,
  CreditCard, Settings, ChevronLeft, ChevronRight, Bell, BellOff, LogOut,
  Utensils, MonitorSmartphone, ExternalLink, ChevronDown, ShieldAlert, Loader2,
  Clock, X, Check, Lock, Sparkles, HelpCircle, AlertTriangle, Share2, Copy, Send,
  Building2, Plus, Coins, Search, Menu, Compass
} from "lucide-react";
import GuidedAssist from "../../components/GuidedAssist";
import AnnouncementModal from "../../components/AnnouncementModal";

const NAV = [
  { icon: Users, label: "Platform Merchants", href: "/dashboard/platform-admin?tab=merchants" },
  { icon: CreditCard, label: "Platform Billing", href: "/dashboard/platform-admin?tab=billing" },
  { icon: BarChart2, label: "Platform Analytics", href: "/dashboard/platform-admin?tab=analytics" },
  { icon: ShieldAlert, label: "Platform Admin", href: "/dashboard/platform-admin" },
  { icon: LayoutDashboard, label: "Dashboard", href: "/dashboard" },
  { icon: ClipboardList, label: "Orders", href: "/dashboard/orders" },
  { icon: Utensils, label: "Reservations", href: "/dashboard/reservations" },
  { icon: Truck, label: "Delivery", href: "/dashboard/delivery" },
  { icon: UtensilsCrossed, label: "Menu", href: "/dashboard/menu" },
  { icon: QrCode, label: "QR Menu", href: "/dashboard/qr-menu" },
  { icon: Globe, label: "Website", href: "/dashboard/website" },
  { icon: Users, label: "Customers", href: "/dashboard/customers" },
  { icon: Megaphone, label: "Marketing", href: "/dashboard/marketing" },
  { icon: Star, label: "Reviews", href: "/dashboard/reviews" },
  { icon: Package, label: "Inventory", href: "/dashboard/inventory" },
  { icon: UserCog, label: "Staff", href: "/dashboard/staff" },
  { icon: BarChart2, label: "Reports", href: "/dashboard/reports" },
  { icon: Sparkles, label: "AI Sales Assistant", href: "/dashboard/ai-sales-assistant" },
  { icon: CreditCard, label: "Payments", href: "/dashboard/payments" },
  { icon: Settings, label: "Settings", href: "/dashboard/settings" },
];

function useLiveClock() {
  const [time, setTime] = useState("");
  useEffect(() => {
    const tick = () => {
      const now = new Date();
      setTime(now.toLocaleTimeString("en-NG", { hour: "2-digit", minute: "2-digit" }));
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);
  return time;
}

function greeting(name: string) {
  const h = new Date().getHours();
  const salut = h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening";
  return `${salut}, ${name} 👋`;
}

const DEFAULT_ROLE_PERMISSIONS: Record<string, string[]> = {
  Owner: ["POS", "Orders", "Menu", "Delivery", "Customers", "Marketing", "Inventory", "Staff", "Reports", "Payments", "Settings"],
  Manager: ["POS", "Orders", "Menu", "Delivery", "Customers", "Marketing", "Inventory", "Staff", "Settings"],
  Chef: ["Orders", "Menu", "Inventory"],
  Driver: ["Delivery"],
  Cashier: ["POS", "Orders"],
};

function isNavAllowed(label: string, allowedModules: string[], userRole: string): boolean {
  if (userRole === "PlatformAdmin") {
    return ["Platform Merchants", "Platform Billing", "Platform Analytics"].includes(label);
  }
  if (["Platform Merchants", "Platform Billing", "Platform Analytics", "Platform Admin"].includes(label)) return false;
  if (label === "Dashboard") return true;
  if (label === "Orders" || label === "Reservations") return allowedModules.includes("Orders");
  if (label === "Menu" || label === "QR Menu") return allowedModules.includes("Menu");
  if (label === "Website") return allowedModules.includes("Settings");
  if (label === "Delivery") return allowedModules.includes("Delivery");
  if (label === "Customers" || label === "Reviews") return allowedModules.includes("Customers");
  if (label === "Marketing") return allowedModules.includes("Marketing");
  if (label === "Inventory") return allowedModules.includes("Inventory");
  if (label === "Staff") return allowedModules.includes("Staff");
  if (label === "Reports") return allowedModules.includes("Reports");
  if (label === "AI Sales Assistant") return allowedModules.includes("Reports");
  if (label === "Payments") return allowedModules.includes("Payments");
  if (label === "Settings") return allowedModules.includes("Settings");
  return false;
}

function getModuleForPath(pathname: string): string | null {
  if (pathname.startsWith("/dashboard/orders") || pathname.startsWith("/dashboard/reservations")) return "Orders";
  if (pathname.startsWith("/dashboard/menu") || pathname.startsWith("/dashboard/qr-menu")) return "Menu";
  if (pathname.startsWith("/dashboard/website") || pathname.startsWith("/dashboard/settings")) return "Settings";
  if (pathname.startsWith("/dashboard/delivery")) return "Delivery";
  if (pathname.startsWith("/dashboard/customers") || pathname.startsWith("/dashboard/reviews")) return "Customers";
  if (pathname.startsWith("/dashboard/marketing")) return "Marketing";
  if (pathname.startsWith("/dashboard/inventory")) return "Inventory";
  if (pathname.startsWith("/dashboard/staff")) return "Staff";
  if (pathname.startsWith("/dashboard/reports")) return "Reports";
  if (pathname.startsWith("/dashboard/payments")) return "Payments";
  return null;
}

function checkAndMarkSoundPlayed(orderId: string): boolean {
  if (typeof window === "undefined") return false;
  try {
    const key = "my247_played_orders";
    const played = localStorage.getItem(key);
    let list = [];
    if (played) {
      list = JSON.parse(played);
      if (!Array.isArray(list)) list = [];
    }
    if (list.includes(orderId)) {
      return true; // Already played
    }
    list.push(orderId);
    if (list.length > 100) {
      list = list.slice(list.length - 100);
    }
    localStorage.setItem(key, JSON.stringify(list));
    return false; // Not played before, marked as played
  } catch (e) {
    return false;
  }
}

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();

  // Route protection: redirect to login if unauthenticated
  useEffect(() => {
    const token = localStorage.getItem("jwt_token");
    if (!token) {
      router.replace("/login");
    }
  }, [router]);

  const handleLogout = () => {
    localStorage.removeItem("jwt_token");
    localStorage.removeItem("jwt_phone");
    localStorage.removeItem("jwt_email");
    localStorage.removeItem("current_user");
    localStorage.removeItem("user_role");
    localStorage.removeItem("current_business_id");
    localStorage.removeItem("branch_id");
    router.replace("/login");
  };

  const [currentTab, setCurrentTab] = useState("merchants");

  useEffect(() => {
    const handleUrlChange = () => {
      const params = new URLSearchParams(window.location.search);
      setCurrentTab(params.get("tab") || "merchants");
    };
    handleUrlChange();
    window.addEventListener("popstate", handleUrlChange);
    const interval = setInterval(handleUrlChange, 500);
    return () => {
      window.removeEventListener("popstate", handleUrlChange);
      clearInterval(interval);
    };
  }, [pathname]);
  const [collapsed, setCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [currentUser, setCurrentUser] = useState("Sofia");
  const [liveSlug, setLiveSlug] = useState("");
  const [userRole, setUserRole] = useState("Owner");
  const [allowedModules, setAllowedModules] = useState<string[]>([]);
  const [loadingPermissions, setLoadingPermissions] = useState(true);
  const [loadingSettings, setLoadingSettings] = useState(true);
  const [todayText, setTodayText] = useState("");
  const [greetingPrefix, setGreetingPrefix] = useState("Welcome");
  const time = useLiveClock();

  // Sound notifications state
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);

  // Business Switcher States
  const [businesses, setBusinesses] = useState<any[]>([]);
  const [currentBusiness, setCurrentBusiness] = useState<any | null>(null);
  const [businessDropdownOpen, setBusinessDropdownOpen] = useState(false);
  const [showAddBusinessModal, setShowAddBusinessModal] = useState(false);
  const [newBusinessName, setNewBusinessName] = useState("");
  const [newBusinessPhone, setNewBusinessPhone] = useState("");
  const [newBusinessAddress, setNewBusinessAddress] = useState("");
  const [newManagerName, setNewManagerName] = useState("");
  const [newManagerEmail, setNewManagerEmail] = useState("");
  const [newManagerPassword, setNewManagerPassword] = useState("");
  const [creatingBusiness, setCreatingBusiness] = useState(false);

  // Global fetch interceptor to append active business context headers
  useEffect(() => {
    const originalFetch = window.fetch;
    window.fetch = async (input, init) => {
      const businessId = localStorage.getItem("current_business_id");
      if (businessId) {
        init = init || {};
        init.headers = init.headers || {};
        if (init.headers instanceof Headers) {
          init.headers.set("x-business-id", businessId);
          init.headers.set("x-branch-id", businessId);
        } else if (Array.isArray(init.headers)) {
          init.headers.push(["x-business-id", businessId]);
          init.headers.push(["x-branch-id", businessId]);
        } else {
          (init.headers as any)["x-business-id"] = businessId;
          (init.headers as any)["x-branch-id"] = businessId;
        }
      }
      
      const response = await originalFetch(input, init);
      
      if (response.status === 401) {
        const path = window.location.pathname;
        if (path !== "/login" && path !== "/onboarding") {
          localStorage.removeItem("jwt_token");
          window.location.href = "/login";
        }
      }

      if (response.status === 403) {
        try {
          const clone = response.clone();
          const data = await clone.json();
          if (data?.message && data.message.toLowerCase().includes("credits")) {
            window.dispatchEvent(new Event("my247_open_subscription"));
          }
        } catch (e) {
          // ignore JSON parsing issues
        }
      }
      
      try {
        const remainingCredits = response.headers.get("x-remaining-credits");
        if (remainingCredits !== null) {
          localStorage.setItem("my247_credits", remainingCredits);
          window.dispatchEvent(new Event("my247_credits_update"));
        }
      } catch (e) {
        // Safe check in case response headers reading throws
      }
      
      return response;
    };
    return () => {
      window.fetch = originalFetch;
    };
  }, []);

  // Listen to local storage updates for credits
  useEffect(() => {
    const handleCreditsUpdate = () => {
      const storedCredits = localStorage.getItem("my247_credits");
      if (storedCredits) {
        setCredits(parseInt(storedCredits));
      }
    };
    window.addEventListener("my247_credits_update", handleCreditsUpdate);
    return () => {
      window.removeEventListener("my247_credits_update", handleCreditsUpdate);
    };
  }, []);

  // Set greeting and today's date on the client side to avoid hydration mismatch
  useEffect(() => {
    setTodayText(new Date().toLocaleDateString("en-NG", { weekday: "long", day: "numeric", month: "long" }));
    const h = new Date().getHours();
    const salut = h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening";
    setGreetingPrefix(salut);
  }, []);

  // Fetch all businesses owned by user and determine active business scope
  useEffect(() => {
    const token = localStorage.getItem("jwt_token");
    if (!token) return;

    const fetchBusinesses = async () => {
      try {
        const res = await fetch("/api/business", {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        });
        if (res.ok) {
          const list = await res.json();
          setBusinesses(list);

          const savedId = localStorage.getItem("current_business_id");
          let active = list.find((b: any) => b._id === savedId);
          if (!active && list.length > 0) {
            active = list[0];
            localStorage.setItem("current_business_id", active._id);
            localStorage.setItem("branch_id", active._id);
          }
          setCurrentBusiness(active || null);
        }
      } catch (err) {
        console.error("Failed to fetch businesses", err);
      }
    };

    fetchBusinesses();
  }, []);

  const selectBusiness = (business: any) => {
    localStorage.setItem("current_business_id", business._id);
    localStorage.setItem("branch_id", business._id);
    setCurrentBusiness(business);
    setBusinessDropdownOpen(false);
    window.location.reload();
  };

  const handleCreateBusiness = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newBusinessName.trim()) return;
    setCreatingBusiness(true);
    const token = localStorage.getItem("jwt_token");
    try {
      const res = await fetch("/api/business", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: newBusinessName,
          phone: newBusinessPhone,
          address: newBusinessAddress,
          managerName: newManagerName || undefined,
          managerEmail: newManagerEmail || undefined,
          managerPassword: newManagerPassword || undefined,
        }),
      });
      if (res.ok) {
        const newBiz = await res.json();
        setBusinesses((prev) => [...prev, newBiz]);
        localStorage.setItem("current_business_id", newBiz._id);
        localStorage.setItem("branch_id", newBiz._id);
        setCurrentBusiness(newBiz);
        setShowAddBusinessModal(false);
        setNewBusinessName("");
        setNewBusinessPhone("");
        setNewBusinessAddress("");
        setNewManagerName("");
        setNewManagerEmail("");
        setNewManagerPassword("");
        window.location.reload();
      } else {
        alert("Failed to create business");
      }
    } catch (err) {
      console.error(err);
      alert("An error occurred");
    } finally {
      setCreatingBusiness(false);
    }
  };

  // Onboarding trial / Conversion engine state
  const [welcomeSeen, setWelcomeSeen] = useState(true);
  const [unseenReferrals, setUnseenReferrals] = useState<string[]>([]);
  const [demoMode, setDemoMode] = useState(false);
  const [trialStart, setTrialStart] = useState<number | null>(null);
  const [trialExpired, setTrialExpired] = useState(false);
  const [subscribed, setSubscribed] = useState(false);
  const [trialExtended, setTrialExtended] = useState(false);
  const [credits, setCredits] = useState<number>(250);
  const [isPremium, setIsPremium] = useState(false);

  // Billing and subscription modal states
  const [showSubscriptionModal, setShowSubscriptionModal] = useState(false);
  const [billingCurrency, setBillingCurrency] = useState<"NGN" | "USD">("USD");
  const [hasDiscountOffer, setHasDiscountOffer] = useState(false);
  const [discountAccepted, setDiscountAccepted] = useState(false);
  const [remainingTimeText, setRemainingTimeText] = useState("");
  const [customPurchaseCredits, setCustomPurchaseCredits] = useState<number>(5000);

  const [country, setCountry] = useState<string>("");
  const [setupFeePaid, setSetupFeePaid] = useState<boolean>(true);
  const [referralCode, setReferralCode] = useState<string>("");
  const [referralsCount, setReferralsCount] = useState<number>(0);

  const handlePayLayoutSetupFee = async () => {
    try {
      localStorage.setItem("my247_pending_setup_fee_payment", "true");
      
      const callbackUrl = `${window.location.origin}/dashboard`;
      let email = localStorage.getItem("jwt_email") || "sofia@247food.com";
      if (!email.includes("@")) {
        email = "sofia@247food.com";
      }

      const tokenVal = localStorage.getItem("jwt_token");
      const res = await fetch("/api/payments/stripe/setup-fee-session", {
        method: "POST",
        headers: { 
          "Content-Type": "application/json",
          "Authorization": `Bearer ${tokenVal}`,
        },
        body: JSON.stringify({
          email,
          callbackUrl,
        }),
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.message || "Failed to initialize Stripe setup fee payment.");
      }

      const data = await res.json();
      window.location.href = data.checkoutUrl;
    } catch (err: any) {
      alert(err.message || "An error occurred while initiating setup fee payment.");
    }
  };

  const [copied, setCopied] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);
  const shareRef = useRef<HTMLDivElement>(null);

  const [referralDropdownOpen, setReferralDropdownOpen] = useState(false);
  const [referralCopied, setReferralCopied] = useState(false);
  const referralRef = useRef<HTMLDivElement>(null);

  // Setup Progress Checklist
  const [checklist, setChecklist] = useState({
    profile: true,
    product: false,
    category: false,
    payment: false,
    published: false,
  });

  const refreshSettings = useCallback(() => {
    const tokenVal = localStorage.getItem("jwt_token");
    if (!tokenVal) return;
    fetch("/api/settings", {
      headers: {
        Authorization: `Bearer ${tokenVal}`,
        "Content-Type": "application/json",
      },
    })
      .then((r) => r.ok ? r.json() : null)
      .then((data) => {
        if (data) {
          if (data.country !== undefined) {
            setCountry(data.country);
            localStorage.setItem("my247_country", data.country);
          }
          if (data.setupFeePaid !== undefined) {
            setSetupFeePaid(data.setupFeePaid);
          }
          if (data.plan !== undefined) {
            localStorage.setItem("my247_plan", data.plan);
            setIsPremium(data.plan === "Premium");
          }
          if (data.credits !== undefined && data.credits !== null) {
            setCredits(data.credits);
            localStorage.setItem("my247_credits", data.credits.toString());
          }
          if (data.referralCode !== undefined) {
            setReferralCode(data.referralCode);
            localStorage.setItem("my247_referral_code", data.referralCode);
          }
          if (data.referralsCount !== undefined) {
            setReferralsCount(data.referralsCount);
            localStorage.setItem("my247_referrals_count", data.referralsCount.toString());
          }
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    window.addEventListener("my247_state_update", refreshSettings);
    return () => window.removeEventListener("my247_state_update", refreshSettings);
  }, [refreshSettings]);

  // Load sound notification preference
  useEffect(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("my247_sound_enabled");
      if (saved === "false") {
        setNotificationsEnabled(false);
      }
    }
  }, []);

  // Poll for new pending/held storefront orders to play sound and trigger real-time UI refresh
  useEffect(() => {
    const token = localStorage.getItem("jwt_token");
    if (!token) return;

    const seenOrderIds = new Set<string>();
    let isInitialFetch = true;

    const checkNewOrders = async () => {
      try {
        const currentToken = localStorage.getItem("jwt_token");
        if (!currentToken) return;

        const res = await fetch("/api/orders/held", {
          headers: {
            Authorization: `Bearer ${currentToken}`,
          },
        });
        if (!res.ok) return;

        const data = await res.json();
        if (!Array.isArray(data)) return;

        let hasNewOrder = false;

        data.forEach((order: any) => {
          if (!seenOrderIds.has(order._id)) {
            // Check if it's new and hasn't been played in this tab or any other active tab
            if (!isInitialFetch) {
              const alreadyPlayed = checkAndMarkSoundPlayed(order._id);
              if (!alreadyPlayed) {
                hasNewOrder = true;
              }
            } else {
              // On initial load, mark existing active held orders as played so we don't spam the merchant on reload
              checkAndMarkSoundPlayed(order._id);
            }
            seenOrderIds.add(order._id);
          }
        });

        isInitialFetch = false;

        if (hasNewOrder) {
          const isSoundEnabled = localStorage.getItem("my247_sound_enabled") !== "false";
          if (isSoundEnabled) {
            const audio = new Audio("/new-order.mp3");
            audio.play().catch((err) => {
              console.warn("Sound autoplay was blocked or failed:", err);
            });
          }
          // Dispatch custom event to notify other components/pages to update their data (e.g. OrdersPage)
          window.dispatchEvent(new Event("my247_state_update"));
        }
      } catch (err) {
        console.error("Failed to check for new storefront orders:", err);
      }
    };

    // Run first check immediately
    checkNewOrders();

    // Check periodically every 10 seconds
    const intervalId = setInterval(checkNewOrders, 10000);

    return () => clearInterval(intervalId);
  }, []);

  // Poll for new pending reservations to play sound and trigger real-time UI refresh
  useEffect(() => {
    const token = localStorage.getItem("jwt_token");
    if (!token) return;

    const seenResIds = new Set<string>();
    let isInitialFetch = true;

    const checkNewReservations = async () => {
      try {
        const currentToken = localStorage.getItem("jwt_token");
        if (!currentToken) return;

        const res = await fetch("/api/reservations", {
          headers: {
            Authorization: `Bearer ${currentToken}`,
          },
        });
        if (!res.ok) return;

        const data = await res.json();
        if (!Array.isArray(data)) return;

        let hasNewReservation = false;

        data.forEach((booking: any) => {
          if (booking.status === 'Pending' && !seenResIds.has(booking._id)) {
            if (!isInitialFetch) {
              const alreadyPlayed = checkAndMarkSoundPlayed(booking._id);
              if (!alreadyPlayed) {
                hasNewReservation = true;
              }
            } else {
              checkAndMarkSoundPlayed(booking._id);
            }
            seenResIds.add(booking._id);
          }
        });

        isInitialFetch = false;

        if (hasNewReservation) {
          const isSoundEnabled = localStorage.getItem("my247_sound_enabled") !== "false";
          if (isSoundEnabled) {
            const audio = new Audio("/new-order.mp3");
            audio.play().catch((err) => {
              console.warn("Sound autoplay was blocked or failed:", err);
            });
          }
          // Dispatch custom event to notify other components/pages to update their data
          window.dispatchEvent(new Event("my247_state_update"));
        }
      } catch (err) {
        console.error("Failed to check for new storefront reservations:", err);
      }
    };

    checkNewReservations();
    const intervalId = setInterval(checkNewReservations, 10000);
    return () => clearInterval(intervalId);
  }, []);

  useEffect(() => {
    const u = localStorage.getItem("current_user");
    if (u) setCurrentUser(u);

    const cached = localStorage.getItem("website_slug");
    if (cached) setLiveSlug(cached);

    const role = localStorage.getItem("user_role") || "Owner";
    setUserRole(role);

    const plan = localStorage.getItem("my247_plan") || "Basic";
    setIsPremium(plan === "Premium");

    if (role === "Owner") {
      setAllowedModules(DEFAULT_ROLE_PERMISSIONS.Owner);
      setLoadingPermissions(false);
    } else if (role === "Manager") {
      setAllowedModules(DEFAULT_ROLE_PERMISSIONS.Manager);
      setLoadingPermissions(false);
    } else {
      const token = localStorage.getItem("jwt_token");
      if (token) {
        fetch("/api/staff/permissions", {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        })
          .then((r) => r.ok ? r.json() : null)
          .then((data) => {
            if (data) {
              const perms = data[role] || DEFAULT_ROLE_PERMISSIONS[role] || [];
              setAllowedModules(perms);
            } else {
              setAllowedModules(DEFAULT_ROLE_PERMISSIONS[role] || []);
            }
          })
          .catch(() => {
            setAllowedModules(DEFAULT_ROLE_PERMISSIONS[role] || []);
          })
          .finally(() => {
            setLoadingPermissions(false);
          });
      } else {
        setAllowedModules(DEFAULT_ROLE_PERMISSIONS[role] || []);
        setLoadingPermissions(false);
      }
    }

    const token = localStorage.getItem("jwt_token");
    if (token) {
      fetch("/api/website", {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      })
        .then((r) => r.ok ? r.json() : null)
        .then((data) => {
          if (data?.slug) {
            setLiveSlug(data.slug);
            localStorage.setItem("website_slug", data.slug);
          }
        })
        .catch(() => { });
    }

    // Fetch settings from API first to sync database settings to localStorage if logged in
    if (token) {
      fetch("/api/settings", {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      })
        .then((r) => r.ok ? r.json() : null)
        .then((data) => {
          if (data) {
            if (data.unseenReferrals && data.unseenReferrals.length > 0) {
              setUnseenReferrals(data.unseenReferrals);
            }
             if (data.trialStart !== undefined && data.trialStart !== null) {
              localStorage.setItem("my247_trial_start", data.trialStart.toString());
            }
            if (data.welcomeSeen !== undefined) {
              localStorage.setItem("my247_welcome_seen", data.welcomeSeen ? "true" : "false");
            }
            if (data.subscribed !== undefined) {
              localStorage.setItem("my247_subscribed", data.subscribed ? "true" : "false");
            }
            if (data.trialExtended !== undefined) {
              localStorage.setItem("my247_extended", data.trialExtended ? "true" : "false");
            }
            if (data.currency !== undefined) {
              localStorage.setItem("my247_currency", data.currency);
            }
            if (data.demoMode !== undefined) {
              localStorage.setItem("my247_demo_mode", data.demoMode ? "true" : "false");
            }
            if (data.discountApplied !== undefined) {
              localStorage.setItem("my247_discount_applied", data.discountApplied ? "true" : "false");
            }
            if (data.credits !== undefined && data.credits !== null) {
              localStorage.setItem("my247_credits", data.credits.toString());
            }
            if (data.country !== undefined) {
              localStorage.setItem("my247_country", data.country);
            }
            if (data.plan !== undefined) {
              localStorage.setItem("my247_plan", data.plan);
              setIsPremium(data.plan === "Premium");
            }
            if (data.setupFeePaid !== undefined) {
              setSetupFeePaid(data.setupFeePaid);
            }
            if (data.referralCode !== undefined) {
              localStorage.setItem("my247_referral_code", data.referralCode);
            }
            if (data.referralsCount !== undefined) {
              localStorage.setItem("my247_referrals_count", data.referralsCount.toString());
            }
            if (data.businessName) {
              localStorage.setItem("my247_business_name", data.businessName);
              if (!localStorage.getItem("website_slug")) {
                const derivedSlug = data.businessName
                  .toLowerCase()
                  .trim()
                  .replace(/[^a-z0-9\s-]/g, "")
                  .replace(/\s+/g, "-")
                  .replace(/-+/g, "-")
                  .slice(0, 60);
                setLiveSlug(derivedSlug);
              }
            }

            // Sync local React states
            setWelcomeSeen(localStorage.getItem("my247_welcome_seen") === "true");
            setDemoMode(localStorage.getItem("my247_demo_mode") === "true");
            const startVal = localStorage.getItem("my247_trial_start");
            setTrialStart(startVal ? parseInt(startVal) : null);
            setSubscribed(localStorage.getItem("my247_subscribed") === "true");
            setTrialExtended(localStorage.getItem("my247_extended") === "true");
            setBillingCurrency((localStorage.getItem("my247_currency") || "NGN") as "NGN" | "USD");
            setCredits(parseInt(localStorage.getItem("my247_credits") || "250"));
            setCountry(localStorage.getItem("my247_country") || "");
            setReferralCode(localStorage.getItem("my247_referral_code") || "");
            setReferralsCount(parseInt(localStorage.getItem("my247_referrals_count") || "0"));
            setIsPremium(localStorage.getItem("my247_plan") === "Premium");

            window.dispatchEvent(new Event("my247_state_update"));
            window.dispatchEvent(new Event("my247_credits_update"));
          }
        })
        .catch(() => { })
        .finally(() => {
          setLoadingSettings(false);
        });
    } else {
      setLoadingSettings(false);
    }

    // Trial state loads
    const welcome = localStorage.getItem("my247_welcome_seen") === "true";
    setWelcomeSeen(welcome);

    const demo = localStorage.getItem("my247_demo_mode") === "true";
    setDemoMode(demo);

    let startVal = localStorage.getItem("my247_trial_start");
    if (!startVal && welcome) {
      startVal = Date.now().toString();
      localStorage.setItem("my247_trial_start", startVal);
    }
    setTrialStart(startVal ? parseInt(startVal) : null);

    const sub = localStorage.getItem("my247_subscribed") === "true";
    setSubscribed(sub);

    const ext = localStorage.getItem("my247_extended") === "true";
    setTrialExtended(ext);

    const storedCredits = localStorage.getItem("my247_credits");
    setCredits(storedCredits ? parseInt(storedCredits) : 250);

    const storedCurr = localStorage.getItem("my247_currency") || "NGN";
    setBillingCurrency(storedCurr as "NGN" | "USD");

    const storedReferral = localStorage.getItem("my247_referral_code") || "";
    setReferralCode(storedReferral);
    const storedReferralsCount = parseInt(localStorage.getItem("my247_referrals_count") || "0");
    setReferralsCount(storedReferralsCount);

    // Handle redirect success from Stripe/Paystack subscription
    const params = new URLSearchParams(window.location.search);
    const status = params.get("status");
    const pMethod = params.get("payment_method");
    if (status === "success" && pMethod) {
      const pendingSub = localStorage.getItem("my247_pending_subscription");
      const pendingCredits = localStorage.getItem("my247_pending_credits_purchase");
      const pendingPlatformFee = localStorage.getItem("my247_pending_platform_fee_payment");
      const pendingSetupFee = localStorage.getItem("my247_pending_setup_fee_payment");
      if (pendingSub) {
        localStorage.setItem("my247_subscribed", "true");
        localStorage.removeItem("my247_pending_subscription");
        setSubscribed(true);
        syncSettingsToBackend({ subscribed: true, plan: pendingSub });

        // Clean URL parameters
        window.history.replaceState({}, document.title, "/dashboard");
        alert(`Thank you for subscribing to the ${pendingSub} Plan! Your store is now fully activated.`);
      } else if (pendingCredits) {
        const creditsVal = parseInt(pendingCredits);
        const costVal = parseFloat(localStorage.getItem("my247_pending_credits_cost") || "0");
        const currencyVal = localStorage.getItem("my247_pending_credits_currency") || "NGN";

        localStorage.removeItem("my247_pending_credits_purchase");
        localStorage.removeItem("my247_pending_credits_cost");
        localStorage.removeItem("my247_pending_credits_currency");

        const tokenVal = localStorage.getItem("jwt_token");
        fetch("/api/payments/purchase-credits", {
          method: "POST",
          headers: {
            Authorization: `Bearer ${tokenVal}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            credits: creditsVal,
            cost: costVal,
            currency: currencyVal,
            paymentMethod: pMethod,
          }),
        })
          .then((r) => (r.ok ? r.json() : null))
          .then((data) => {
            if (data) {
              localStorage.setItem("my247_credits", data.credits.toString());
              localStorage.setItem("my247_subscribed", "true");
              setSubscribed(true);
              setCredits(data.credits);
              alert(`Success! You have purchased ${creditsVal.toLocaleString()} credits. Your balance is now ${data.credits.toLocaleString()} credits.`);
              window.dispatchEvent(new Event("my247_credits_update"));
              refreshSettings();
            }
          })
          .catch((err) => console.error("Error confirming credit purchase:", err))
          .finally(() => {
            window.history.replaceState({}, document.title, "/dashboard");
          });
      } else if (pendingPlatformFee) {
        const amountUsd = parseFloat(pendingPlatformFee);
        localStorage.removeItem("my247_pending_platform_fee_payment");
        const tokenVal = localStorage.getItem("jwt_token");
        fetch("/api/payments/pay-platform-fee", {
          method: "POST",
          headers: {
            Authorization: `Bearer ${tokenVal}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            amountUsd,
            paymentMethod: pMethod,
          }),
        })
          .then((r) => (r.ok ? r.json() : null))
          .then((data) => {
            if (data) {
              alert(`Success! You have paid $${amountUsd.toFixed(2)} USD towards your annual platform fee.`);
              refreshSettings();
            }
          })
          .catch((err) => console.error("Error confirming platform fee payment:", err))
          .finally(() => {
            window.history.replaceState({}, document.title, "/dashboard");
          });
      } else if (pendingSetupFee) {
        localStorage.removeItem("my247_pending_setup_fee_payment");
        const tokenVal = localStorage.getItem("jwt_token");
        fetch("/api/payments/pay-setup-fee", {
          method: "POST",
          headers: {
            Authorization: `Bearer ${tokenVal}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            paymentMethod: pMethod,
          }),
        })
          .then((r) => (r.ok ? r.json() : null))
          .then((data) => {
            if (data) {
              alert(`Success! Your one-time UK setup fee of £50.00 GBP has been paid.`);
              refreshSettings();
            }
          })
          .catch((err) => console.error("Error confirming setup fee payment:", err))
          .finally(() => {
            window.history.replaceState({}, document.title, "/dashboard");
          });
      }
    }

    const updateChecklist = () => {
      const isDemoActive = localStorage.getItem("my247_demo_mode") === "true";
      const hasAddedProduct = isDemoActive || localStorage.getItem("my247_added_product") === "true";
      const hasCreatedCat = isDemoActive || localStorage.getItem("my247_created_category") === "true";
      const hasPayment = !!localStorage.getItem("bank_name") || isDemoActive;
      const hasPublished = !!localStorage.getItem("website_slug") || isDemoActive;
      setChecklist({
        profile: true,
        product: hasAddedProduct,
        category: hasCreatedCat,
        payment: hasPayment,
        published: hasPublished,
      });
    };
    updateChecklist();

    const openSubscription = () => {
      setShowSubscriptionModal(true);
    };

    window.addEventListener("storage", updateChecklist);
    window.addEventListener("my247_state_update", updateChecklist);
    window.addEventListener("my247_open_subscription", openSubscription);

    return () => {
      window.removeEventListener("storage", updateChecklist);
      window.removeEventListener("my247_state_update", updateChecklist);
      window.removeEventListener("my247_open_subscription", openSubscription);
    };
  }, [welcomeSeen]);

  // Countdown timer effect
  useEffect(() => {
    if (!trialStart) return;

    let modalShown = false;

    const checkTimer = () => {
      const now = Date.now();
      const duration = 48 * 3600 * 1000; // 48 hours
      const elapsed = now - trialStart;
      const remaining = duration - elapsed;

      if (remaining <= 0) {
        setTrialExpired(true);
        setRemainingTimeText("Trial Expired");
        // Auto-show credit purchase trigger if they have no credits and modal hasn't been shown in this effect instance
        if (credits <= 0 && !modalShown) {
          setShowSubscriptionModal(true);
          modalShown = true;
        }
      } else {
        setTrialExpired(false);
        const hrs = Math.floor(remaining / 3600000);
        const mins = Math.floor((remaining % 3600000) / 60000);
        const secs = Math.floor((remaining % 60000) / 1000);
        setRemainingTimeText(`${hrs}h ${mins}m ${secs}s left`);
      }
    };

    checkTimer();
    const interval = setInterval(checkTimer, 1000);
    return () => clearInterval(interval);
  }, [trialStart, credits]);

  const syncSettingsToBackend = (payload: any) => {
    const token = typeof window !== "undefined" ? localStorage.getItem("jwt_token") : null;
    if (!token) return;
    fetch("/api/settings", {
      method: "PUT",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    })
      .then((r) => r.ok ? r.json() : null)
      .catch(() => { });
  };

  const handleDismissReferrals = async () => {
    setUnseenReferrals([]);
    const token = localStorage.getItem("jwt_token");
    if (token) {
      try {
        await fetch("/api/settings/dismiss-referrals", {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        });
      } catch (err) {
        console.error("Failed to dismiss referrals notification", err);
      }
    }
  };

  const signOut = () => {
    localStorage.removeItem("jwt_token");
    localStorage.removeItem("jwt_email");
    localStorage.removeItem("current_user");
    localStorage.removeItem("website_slug");
    localStorage.removeItem("user_role");
    localStorage.removeItem("current_business_id");
    localStorage.removeItem("branch_id");
    router.push("/");
  };

  // Welcome modal handlers
  const handleStartBuilding = () => {
    localStorage.setItem("my247_welcome_seen", "true");
    const start = Date.now().toString();
    localStorage.setItem("my247_trial_start", start);
    setTrialStart(parseInt(start));
    setWelcomeSeen(true);
    syncSettingsToBackend({ welcomeSeen: true, trialStart: parseInt(start) });
    window.dispatchEvent(new Event("my247_state_update"));
    // Auto-launch guided assist mode after welcome
    setTimeout(() => window.dispatchEvent(new Event("my247_start_guided_tour")), 500);
  };



  // Purchase credits checkout action
  const handleBuyCredits = async (creditAmount: number) => {
    if (creditAmount < 5000) {
      alert("Minimum credit purchase is 5,000 credits.");
      return;
    }

    let cost = 0;
    let curr: "NGN" | "USD" | "GBP" = billingCurrency as any;

    if (country === "United Kingdom") {
      curr = "GBP";
      cost = Number((creditAmount / 1500).toFixed(2));
    } else if (billingCurrency === "NGN") {
      cost = creditAmount; // 1 credit = 1 NGN
    } else {
      cost = creditAmount / 1000; // 1 credit = 0.001 USD
    }

    try {
      localStorage.setItem("my247_pending_credits_purchase", creditAmount.toString());
      localStorage.setItem("my247_pending_credits_cost", cost.toString());
      localStorage.setItem("my247_pending_credits_currency", curr);

      const callbackUrl = `${window.location.origin}/dashboard`;
      let email = localStorage.getItem("jwt_email") || "sofia@247food.com";
      if (!email.includes("@")) {
        email = "sofia@247food.com";
      }

      if (curr === "USD" || curr === "GBP") {
        // Stripe checkout session
        const res = await fetch("/api/payments/stripe/session", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            merchantId: "platform", // SaaS Platform Billing
            amount: cost,
            currency: curr,
            email,
            callbackUrl,
          }),
        });

        if (!res.ok) {
          const err = await res.json();
          throw new Error(err.message || "Failed to initialize Stripe checkout.");
        }

        const data = await res.json();
        window.location.href = data.checkoutUrl;
      } else {
        // Paystack checkout session
        const res = await fetch("/api/payments/paystack/initialize", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            merchantId: "platform", // SaaS Platform Billing
            amount: cost,
            email,
            callbackUrl,
          }),
        });

        if (!res.ok) {
          const err = await res.json();
          throw new Error(err.message || "Failed to initialize Paystack checkout.");
        }

        const data = await res.json();
        window.location.href = data.checkoutUrl;
      }
    } catch (err: any) {
      alert(err.message || "Something went wrong initializing your credit checkout. Please try again.");
    }
  };

  const handleCloseSubscription = () => {
    setShowSubscriptionModal(false);
  };

  const handleExtendTrial = () => {
    const currentStart = parseInt(localStorage.getItem("my247_trial_start") || Date.now().toString());
    const newStart = currentStart + 3 * 3600 * 1000;
    localStorage.setItem("my247_trial_start", newStart.toString());
    localStorage.setItem("my247_extended", "true");
    setTrialStart(newStart);
    setTrialExtended(true);
    setTrialExpired(false);
    syncSettingsToBackend({ trialStart: newStart, trialExtended: true });
    alert("Trial extended by 3 hours! Explore the dashboard features freely.");
    window.dispatchEvent(new Event("my247_state_update"));
  };

  // Developer bypass tool for testing expired trial flow
  const forceExpireTrial = () => {
    const startVal = (Date.now() - 49 * 3600 * 1000).toString(); // Set to 49 hours ago
    localStorage.setItem("my247_trial_start", startVal);
    setTrialStart(parseInt(startVal));
    setTrialExpired(true);
    setShowSubscriptionModal(true);
    syncSettingsToBackend({ trialStart: parseInt(startVal) });
    alert("Trial expired! (Developer test mode)");
  };

  const toggleCurrencySetting = (curr: "NGN" | "USD") => {
    setBillingCurrency(curr);
    localStorage.setItem("my247_currency", curr);
    syncSettingsToBackend({ currency: curr });
    window.dispatchEvent(new Event("my247_state_update"));
  };

  // Click outside listener to close share and referral popovers
  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      if (shareRef.current && !shareRef.current.contains(e.target as Node)) {
        setShareOpen(false);
      }
      if (referralRef.current && !referralRef.current.contains(e.target as Node)) {
        setReferralDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, []);

  const handleCopyLink = () => {
    const storeUrl = typeof window !== "undefined" ? `${window.location.protocol}//${window.location.host}/${liveSlug}` : "";
    if (storeUrl) {
      navigator.clipboard.writeText(storeUrl).then(() => {
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      });
    }
  };

  const handleSocialShare = (platform: 'whatsapp' | 'twitter' | 'facebook' | 'email' | 'native') => {
    const storeUrl = typeof window !== "undefined" ? `${window.location.protocol}//${window.location.host}/${liveSlug}` : "";
    if (!storeUrl) return;

    const message = `Check out my restaurant on my247.food! Order hot & fresh meals directly here: ${storeUrl}`;
    
    switch (platform) {
      case 'whatsapp':
        window.open(`https://api.whatsapp.com/send?text=${encodeURIComponent(message)}`, '_blank');
        break;
      case 'twitter':
        window.open(`https://twitter.com/intent/tweet?text=${encodeURIComponent(message)}`, '_blank');
        break;
      case 'facebook':
        window.open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(storeUrl)}`, '_blank');
        break;
      case 'email':
        window.open(`mailto:?subject=${encodeURIComponent("Check out my restaurant website!")}&body=${encodeURIComponent(message)}`, '_self');
        break;
      case 'native':
        if (navigator.share) {
          navigator.share({
            title: 'My Store Website',
            text: 'Order hot & fresh meals directly here:',
            url: storeUrl,
          }).catch(console.error);
        } else {
          handleCopyLink();
        }
        break;
    }
    setShareOpen(false);
  };

  // Calculate setup checklist score
  const checklistCount = Object.values(checklist).filter(Boolean).length;
  const completionPercentage = Math.round((checklistCount / 5) * 100);

  const initials = currentUser.slice(0, 2).toUpperCase();

  const isEditorRoute = pathname !== "/dashboard";
  const isFrozen = false; // Everything is credit based, no trial expiry lock

  return (
    <div className="h-screen w-screen flex overflow-hidden bg-ivory font-sans relative">

      {/* Welcome Screen Choice Overlay (Phase 1) */}
      {!welcomeSeen && (
        <div className="fixed inset-0 bg-bark/85 backdrop-blur-md z-[100] flex items-center justify-center p-4">
          <div className="bg-cream border border-sand/20 rounded-3xl p-8 max-w-sm w-full shadow-2xl text-center space-y-6 animate-fade-in font-sans">
            <div className="w-16 h-16 bg-forest/10 text-forest rounded-2xl flex items-center justify-center mx-auto shadow-md">
              <Sparkles className="w-8 h-8" />
            </div>

            <div className="space-y-2">
              <h2 className="font-serif text-2xl font-bold text-forest">Welcome to my247.food</h2>
              <p className="text-xs font-semibold text-bark/60">Your store setup is complete!</p>
              <p className="text-[11px] text-bark/50 leading-relaxed max-w-xs mx-auto font-light">
                Explore every single feature. Everything is credit-based, and your credits <strong>never expire</strong>.
              </p>
            </div>

            <div className="pt-2">
              <button
                onClick={handleStartBuilding}
                className="w-full bg-forest hover:bg-forest-dark text-cream py-3 px-4 rounded-xl text-xs font-bold uppercase tracking-wider transition-colors shadow-md cursor-pointer"
              >
                Start Building My Store
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Subscription billing modal (Phase 3) */}
      {showSubscriptionModal && (
        <div className="fixed inset-0 bg-bark/80 backdrop-blur-md z-[90] flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-cream border border-sand/20 rounded-3xl p-6 sm:p-8 max-w-xl w-full shadow-2xl space-y-6 animate-fade-in my-8">
            <div className="flex justify-between items-center pb-4 border-b border-sand/10">
              <div>
                <h2 className="font-serif text-2xl font-bold text-forest flex items-center gap-2">
                  <Coins className="w-6 h-6 text-olive animate-pulse" /> Buy Platform Credits
                </h2>
                <p className="text-xs text-bark/50">Purchase credits to run your API requests in real time.</p>
              </div>
              <button
                onClick={handleCloseSubscription}
                className="w-8 h-8 rounded-full bg-ivory hover:bg-ivory-dark border border-sand/20 flex items-center justify-center text-bark/60 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Pay-as-you-go policy alert */}
            <div className="bg-forest/5 border border-forest/15 rounded-2xl p-4 text-xs space-y-2 text-forest animate-pulse">
              <p className="font-bold flex items-center gap-1.5"><Sparkles className="w-4 h-4 text-olive animate-spin" /> Pay-As-You-Go Platform</p>
              <p className="font-light leading-relaxed">
                Credits are only charged when APIs are executed (1 credit per API call). There are no monthly recurring subscriptions, and your purchased credits <strong>never expire</strong>.
              </p>
            </div>

            {/* Currency switcher / UK lock */}
            {country === "United Kingdom" ? (
              <div className="bg-forest/5 border border-forest/15 rounded-2xl p-4 text-xs space-y-1 text-forest text-center">
                <p className="font-bold flex items-center justify-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-olive animate-spin" /> UK Billing Rules
                </p>
                <p className="font-light leading-relaxed">
                  Your store region is locked to the United Kingdom. Billing is processed in <strong>GBP (£)</strong> at a rate of <strong>1,500 credits per £1 GBP</strong>.
                </p>
              </div>
            ) : (
              <div className="flex justify-between items-center bg-ivory border border-sand/15 p-3 rounded-2xl">
                <span className="text-xs font-bold text-forest uppercase tracking-wider">Billing Currency</span>
                <div className="bg-white border border-sand/20 p-1 rounded-xl flex gap-1">
                  <button
                    onClick={() => toggleCurrencySetting("NGN")}
                    className={`px-3 py-1.5 rounded-lg text-[11px] font-bold transition-all ${billingCurrency === "NGN" ? "bg-forest text-cream shadow-sm" : "text-bark/50 hover:text-forest"}`}
                  >
                    Nigeria (₦)
                  </button>
                  <button
                    onClick={() => toggleCurrencySetting("USD")}
                    className={`px-3 py-1.5 rounded-lg text-[11px] font-bold transition-all ${billingCurrency === "USD" ? "bg-forest text-cream shadow-sm" : "text-bark/50 hover:text-forest"}`}
                  >
                    Global ($)
                  </button>
                </div>
              </div>
            )}

            {/* Custom credits input form */}
            <div className="space-y-4">
              <div className="space-y-2">
                <label className="text-xs font-bold text-forest uppercase tracking-wider block">Credits Amount to Purchase</label>
                <div className="relative">
                  <input
                    type="number"
                    min={5000}
                    step={1000}
                    value={customPurchaseCredits}
                    onChange={(e) => setCustomPurchaseCredits(Math.max(0, parseInt(e.target.value) || 0))}
                    placeholder="Enter credits amount (min 5,000)"
                    className="w-full bg-ivory border border-sand/20 rounded-xl pl-4 pr-16 py-3.5 text-sm text-forest font-bold outline-none focus:border-forest/50 transition-colors"
                  />
                  <span className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-bold text-bark/40 uppercase">credits</span>
                </div>
                {customPurchaseCredits < 5000 && (
                  <p className="text-[10px] text-terracotta font-semibold">Minimum purchase is 5,000 credits.</p>
                )}
              </div>

              {/* Price Calculation details */}
              <div className="bg-cream border border-sand/15 rounded-2xl p-4 flex justify-between items-center shadow-sm">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-wider text-bark/40">Total Cost</p>
                  <p className="font-serif text-3xl font-bold text-forest">
                    {country === "United Kingdom"
                      ? `£${(customPurchaseCredits / 1500).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
                      : billingCurrency === "NGN"
                      ? `₦${customPurchaseCredits.toLocaleString()}`
                      : `$${(customPurchaseCredits / 1000).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`}
                  </p>
                </div>
                <div className="text-right text-[10px] text-bark/40 font-medium">
                  <p>Rate: {country === "United Kingdom" ? "£1.00 = 1,500 cr" : billingCurrency === "NGN" ? "₦1,000 = 1,000 cr" : "$1.00 = 1,000 cr"}</p>
                  <p className="mt-0.5">Pay via {country === "United Kingdom" ? "Stripe" : billingCurrency === "NGN" ? "Paystack" : "Stripe"}</p>
                </div>
              </div>
            </div>

            <button
              onClick={() => handleBuyCredits(customPurchaseCredits)}
              disabled={customPurchaseCredits < 5000}
              className="w-full bg-forest hover:bg-forest-dark disabled:opacity-55 disabled:cursor-not-allowed text-cream py-4 rounded-xl text-xs font-bold uppercase tracking-wider transition-all shadow-md cursor-pointer flex items-center justify-center gap-2"
            >
              <CreditCard className="w-4 h-4 animate-bounce" />
              <span>Checkout & Buy Credits</span>
            </button>

            <p className="text-[10px] text-bark/40 text-center">
              All transactions are encrypted and secured. Access will be unlocked immediately upon successful payment confirmation.
            </p>
          </div>
        </div>
      )}


      {/* Mobile Sidebar Overlay Backdrop */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 bg-black/60 z-30 md:hidden animate-fade-in"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      {/* ── Sidebar ───────────────────────────── */}
      <aside
        className={`bg-bark transition-all duration-300 ${
          mobileMenuOpen 
            ? "flex fixed inset-y-0 left-0 z-40 w-56" 
            : "hidden md:flex md:relative"
        } ${collapsed ? "md:w-16" : "md:w-56"} flex-shrink-0 flex flex-col`}
      >
        {/* Logo */}
        <div className="h-16 flex items-center justify-between px-3 border-b border-white/5 flex-shrink-0">
          {(!collapsed || mobileMenuOpen) && (
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-forest flex items-center justify-center">
                <Utensils className="w-3.5 h-3.5 text-cream" />
              </div>
              <span className="font-serif text-lg font-semibold text-cream tracking-wide">247Food</span>
            </div>
          )}
          {collapsed && !mobileMenuOpen && (
            <div className="w-7 h-7 rounded-lg bg-forest flex items-center justify-center mx-auto">
              <Utensils className="w-3.5 h-3.5 text-cream" />
            </div>
          )}
          
          {/* Collapse sidebar button (desktop only) */}
          {!collapsed && (
            <button
              onClick={() => setCollapsed(true)}
              className="w-6 h-6 rounded-md bg-white/5 hover:bg-white/10 hidden md:flex items-center justify-center text-cream/50 transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
            </button>
          )}

          {/* Close drawer button (mobile only) */}
          <button
            onClick={() => setMobileMenuOpen(false)}
            className="w-6 h-6 rounded-md bg-white/5 hover:bg-white/10 flex md:hidden items-center justify-center text-cream/50 transition-colors cursor-pointer"
            title="Close Menu"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Business Switcher Dropdown */}
        {userRole !== "PlatformAdmin" && (
          <div data-tour-id="business-switcher" className="px-3 py-3 border-b border-white/5 flex-shrink-0 relative">
            {collapsed && !mobileMenuOpen ? (
              <button
                onClick={() => setCollapsed(false)}
                className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-cream hover:bg-white/10 transition-colors mx-auto"
                title={currentBusiness?.name || "Switch Business"}
              >
                <Building2 className="w-5 h-5 text-olive" />
              </button>
            ) : (
              <div className="relative">
                <button
                  onClick={() => setBusinessDropdownOpen(!businessDropdownOpen)}
                  className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-left text-cream transition-colors cursor-pointer group"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="w-8 h-8 rounded-lg bg-olive/20 text-olive flex items-center justify-center flex-shrink-0 group-hover:bg-olive/30 transition-colors">
                      <Building2 className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <span className="text-[10px] text-cream/40 uppercase tracking-widest font-bold block">Active Business</span>
                      <span className="text-xs font-bold truncate block text-cream/90">{currentBusiness?.name || "Loading..."}</span>
                    </div>
                  </div>
                  <ChevronDown className="w-3.5 h-3.5 text-cream/40 flex-shrink-0 group-hover:text-cream/75 transition-colors" />
                </button>

                {businessDropdownOpen && (
                  <div className="absolute left-0 mt-2 w-full bg-bark border border-white/10 rounded-xl shadow-2xl z-50 overflow-hidden py-1.5 max-h-60 overflow-y-auto animate-fade-in">
                    <div className="px-3 py-1.5 border-b border-white/5">
                      <span className="text-[9px] text-cream/40 font-bold uppercase tracking-wider font-sans">Switch Business</span>
                    </div>
                    {businesses.map((biz) => {
                      const active = biz._id === currentBusiness?._id;
                      return (
                        <button
                          key={biz._id}
                          onClick={() => selectBusiness(biz)}
                          className={`w-full flex items-center justify-between px-3 py-2 text-xs font-semibold text-left transition-colors cursor-pointer ${
                            active
                              ? "bg-forest text-cream"
                              : "text-cream/70 hover:bg-white/5 hover:text-cream"
                          }`}
                        >
                          <span className="truncate pr-2">{biz.name}</span>
                          {active && <Check className="w-3.5 h-3.5 text-cream" />}
                        </button>
                      );
                    })}
                    <button
                      onClick={() => {
                        setBusinessDropdownOpen(false);
                        setShowAddBusinessModal(true);
                      }}
                      className="w-full flex items-center gap-2 px-3 py-2 text-xs font-bold text-olive hover:bg-white/5 transition-colors cursor-pointer border-t border-white/5 mt-1"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Add New Business</span>
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* Nav Items */}
        <nav data-tour-id="sidebar-nav" className="flex-1 overflow-y-auto py-3 space-y-0.5 px-1.5">
          {!loadingPermissions && NAV.map(({ icon: Icon, label, href }) => {
            if (!isNavAllowed(label, allowedModules, userRole)) return null;
            if (label === "Delivery" && !isPremium) return null;
            const active = href.includes("?tab=")
              ? (pathname === href.split("?")[0] && currentTab === href.split("?tab=")[1])
              : pathname === href;
            return (
              <Link
                key={href}
                href={href}
                onClick={() => setMobileMenuOpen(false)}
                title={collapsed ? label : undefined}
                className={`flex items-center gap-3 px-2.5 py-2 rounded-lg text-xs font-semibold transition-all group ${active
                    ? "bg-forest text-cream shadow-sm"
                    : "text-cream/50 hover:bg-white/5 hover:text-cream"
                  }`}
              >
                <Icon className="w-4 h-4 flex-shrink-0" />
                {(!collapsed || mobileMenuOpen) && <span>{label}</span>}
              </Link>
            );
          })}
        </nav>

        {/* Setup Progress Milestones Checklist Widget (Phase 2) */}
        {(!collapsed || mobileMenuOpen) && !loadingPermissions && userRole !== "PlatformAdmin" && (
          <div data-tour-id="setup-progress" className="mx-3 my-4 p-3 bg-white/5 border border-white/10 rounded-xl space-y-2 flex-shrink-0">
            <div className="flex justify-between items-center text-[10px] uppercase font-bold text-cream/40 tracking-wider">
              <span>Setup Progress</span>
              <span className="text-forest-light font-bold text-xs">{completionPercentage}%</span>
            </div>

            <div className="w-full bg-white/10 h-1.5 rounded-full overflow-hidden">
              <div
                className="bg-forest h-full rounded-full transition-all duration-500"
                style={{ width: `${completionPercentage}%` }}
              />
            </div>

            <p className="text-[9px] text-cream/50 leading-relaxed font-light">
              Your store is <strong className="text-cream">{completionPercentage}%</strong> ready for launch.
            </p>

            <div className="space-y-1 pt-1.5 border-t border-white/5">
              {[
                { key: "profile", label: "Store Profile" },
                { key: "product", label: "Added Product" },
                { key: "category", label: "Created Category" },
                { key: "payment", label: "Connected Payment" },
                { key: "published", label: "Published Store" }
              ].map(item => {
                const checked = checklist[item.key as keyof typeof checklist];
                return (
                  <div key={item.key} className="flex items-center gap-1.5 text-[9px] text-cream/60">
                    <span className={`w-3 h-3 rounded-full flex items-center justify-center border font-bold text-[7px] ${checked
                        ? "bg-forest border-forest text-cream"
                        : "border-white/20 text-transparent"
                      }`}>
                      ✓
                    </span>
                    <span className={checked ? "line-through text-cream/35" : ""}>{item.label}</span>
                  </div>
                );
              })}
            </div>

            {/* Guided Tour Button */}
            <button
              onClick={() => window.dispatchEvent(new Event("my247_start_guided_tour"))}
              className="w-full flex items-center justify-center gap-1.5 mt-2 pt-2 border-t border-white/5 text-[9px] font-bold text-olive hover:text-cream transition-colors cursor-pointer uppercase tracking-wider"
            >
              <Compass className="w-3 h-3" />
              <span>Take Guided Tour</span>
            </button>
          </div>
        )}

        {/* Expand toggle when collapsed (desktop only) */}
        {collapsed && (
          <button
            onClick={() => setCollapsed(false)}
            className="mb-4 mx-auto w-8 h-8 rounded-lg bg-white/5 hover:bg-white/10 hidden md:flex items-center justify-center text-cream/40 transition-colors cursor-pointer"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        )}

        {/* Bottom POS shortcut */}
        {(!collapsed || mobileMenuOpen) && !loadingPermissions && allowedModules.includes("POS") && (
          <div className="p-3 border-t border-white/5 flex-shrink-0">
            <Link
              href="/pos"
              className="flex items-center gap-2.5 px-3 py-2 rounded-lg bg-white/5 hover:bg-white/10 text-cream/60 hover:text-cream text-xs font-semibold transition-all"
            >
              <MonitorSmartphone className="w-4 h-4" />
              <span>Open POS Terminal</span>
              <ExternalLink className="w-3 h-3 ml-auto opacity-50" />
            </Link>
          </div>
        )}
      </aside>

      {/* ── Right Area ────────────────────────── */}
      <div className="flex-1 flex flex-col overflow-hidden">

        {/* Top Header */}
        <header className="h-16 bg-cream border-b border-sand/15 flex items-center justify-between px-4 sm:px-6 flex-shrink-0 z-10">
          <div className="flex items-center gap-3">
            {/* Hamburger Menu Button */}
            <button
              onClick={() => setMobileMenuOpen(true)}
              className="p-2 rounded-lg bg-ivory hover:bg-ivory-dark border border-sand/15 md:hidden text-forest cursor-pointer"
              title="Open Menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="hidden sm:block">
              <p className="text-sm font-semibold text-forest">{greetingPrefix ? `${greetingPrefix}, ${currentUser} 👋` : `Welcome, ${currentUser} 👋`}</p>
              <p className="text-[10px] text-bark/40 font-medium">
                {todayText ? `${todayText} · ${time}` : ""}
              </p>
            </div>
            <div className="sm:hidden">
              <p className="text-xs font-semibold text-forest truncate max-w-[120px]">{currentUser}</p>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            {/* Trial Countdown Widget Disabled */}

            {/* Credits Widget */}
            <div
              data-tour-id="credits-widget"
              onClick={() => setShowSubscriptionModal(true)}
              className={`flex items-center gap-1 px-2 py-1.5 sm:px-3 sm:py-1.5 rounded-lg border text-[10px] sm:text-[11px] font-bold transition-all cursor-pointer select-none ${
                credits <= 0
                  ? "bg-terracotta/10 border-terracotta/30 text-terracotta hover:bg-terracotta/20 animate-pulse"
                  : "bg-forest/10 border-forest/20 text-forest hover:bg-forest/20"
              }`}
              title="Click to buy more credits"
            >
              <Coins className={`w-3.5 h-3.5 animate-pulse ${credits <= 0 ? "text-terracotta" : "text-forest"}`} />
              <span>
                <span className="hidden sm:inline">Credits: </span>
                {credits.toLocaleString()} {credits <= 0 ? "(Recharge)" : ""}
              </span>
            </div>

            {/* Referral Widget */}
            {referralCode && (
              <div ref={referralRef} className="relative">
                <button
                  onClick={() => setReferralDropdownOpen(!referralDropdownOpen)}
                  className="flex items-center gap-1 bg-olive/10 border border-olive/20 text-[10px] sm:text-[11px] font-bold text-olive px-2 py-1.5 sm:px-3 sm:py-1.5 rounded-lg hover:bg-olive/20 transition-all cursor-pointer select-none"
                  title="Refer & Earn Free Credits"
                >
                  <Sparkles className="w-3.5 h-3.5 animate-pulse text-olive" />
                  <span>Refer & Earn</span>
                </button>

                {referralDropdownOpen && (
                  <div className="absolute right-0 top-11 w-72 sm:w-80 bg-cream border border-sand/15 rounded-2xl shadow-xl p-4 sm:p-5 z-50 flex flex-col gap-3 animate-fade-in text-left">
                    <div className="border-b border-sand/10 pb-2">
                      <h4 className="font-serif text-sm font-bold text-forest flex items-center gap-1.5">
                        <Sparkles className="w-4 h-4 text-olive" /> Invite a Merchant
                      </h4>
                      <p className="text-[10px] text-bark/40 font-medium">Get 1,000 free credits for each successful referral.</p>
                    </div>

                    <div className="space-y-1">
                      <label className="text-[9px] font-bold text-forest uppercase tracking-wider block">Your Referral Link</label>
                      <div className="flex gap-2">
                        <input
                          type="text"
                          readOnly
                          value={typeof window !== "undefined" ? `${window.location.origin}/onboarding?ref=${referralCode}` : ""}
                          className="flex-1 bg-ivory border border-sand/20 rounded-xl px-2.5 py-2 text-[11px] text-bark/60 font-semibold outline-none truncate"
                        />
                        <button
                          onClick={() => {
                            navigator.clipboard.writeText(`${window.location.origin}/onboarding?ref=${referralCode}`);
                            setReferralCopied(true);
                            setTimeout(() => setReferralCopied(false), 2000);
                          }}
                          className="bg-forest hover:bg-forest/90 text-cream px-3 py-2 rounded-xl text-[11px] font-bold transition-all cursor-pointer flex-shrink-0"
                        >
                          {referralCopied ? "Copied" : "Copy"}
                        </button>
                      </div>
                    </div>

                    <div className="bg-ivory/50 border border-sand/15 rounded-xl p-2.5 flex justify-between items-center text-[10px]">
                      <div>
                        <p className="text-[8px] font-bold uppercase text-bark/40">Total Referrals</p>
                        <p className="font-serif text-sm font-bold text-forest mt-0.5">{referralsCount}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-[8px] font-bold uppercase text-bark/40">Earned Credits</p>
                        <p className="font-serif text-xs font-bold text-olive mt-0.5">{(referralsCount * 1000).toLocaleString()} cr</p>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Notification Bell (Sound Mute/Unmute toggle for new orders) */}
            <div data-tour-id="notification-bell">
            {notificationsEnabled ? (
              <button
                onClick={() => {
                  setNotificationsEnabled(false);
                  localStorage.setItem("my247_sound_enabled", "false");
                }}
                title="Mute new order alert sounds"
                className="relative w-8 h-8 sm:w-9 sm:h-9 rounded-lg bg-ivory hover:bg-ivory-dark border border-sand/15 flex items-center justify-center transition-colors cursor-pointer"
              >
                <Bell className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-forest" />
                <span className="absolute top-1 right-1 sm:top-1.5 sm:right-1.5 w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full bg-forest border border-cream animate-ping" />
              </button>
            ) : (
              <button
                onClick={() => {
                  setNotificationsEnabled(true);
                  localStorage.setItem("my247_sound_enabled", "true");
                  // Play a quick test sound to confirm unmuting
                  const audio = new Audio("/new-order.mp3");
                  audio.play().catch(() => {});
                }}
                title="Unmute new order alert sounds (plays test ring)"
                className="relative w-8 h-8 sm:w-9 sm:h-9 rounded-lg bg-ivory hover:bg-ivory-dark border border-sand/15 flex items-center justify-center transition-colors cursor-pointer opacity-60 hover:opacity-100"
              >
                <BellOff className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-bark/60" />
              </button>
            )}
            </div>

            {/* What's New / Announcement Button */}
            <button
              onClick={() => window.dispatchEvent(new Event("my247_open_announcements"))}
              title="What's New & Platform Announcements"
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/20 text-amber-800 text-[10px] sm:text-[11px] font-bold transition-all cursor-pointer shadow-xs"
            >
              <Sparkles className="w-3.5 h-3.5 text-amber-600 fill-amber-500 animate-pulse" />
              <span className="hidden sm:inline">What's New</span>
            </button>

            {/* Profile */}
            <div className="relative">
              <button
                onClick={() => setProfileOpen(!profileOpen)}
                className="flex items-center gap-1.5 sm:gap-2 bg-ivory hover:bg-ivory-dark border border-sand/15 rounded-xl px-2 py-1.5 sm:px-3 sm:py-1.5 transition-colors cursor-pointer"
              >
                <div className="w-6 h-6 sm:w-7 sm:h-7 rounded-lg bg-forest text-cream text-[10px] sm:text-xs font-bold flex items-center justify-center">
                  {initials}
                </div>
                <span className="text-xs font-semibold text-forest hidden md:block">{currentUser}</span>
                <ChevronDown className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-bark/40" />
              </button>

              {profileOpen && (
                <div className="absolute right-0 top-12 w-64 bg-cream border border-sand/15 rounded-xl shadow-xl z-50 overflow-hidden">
                  <div className="px-4 py-3 border-b border-sand/10">
                    <p className="text-[10px] text-bark/40 font-medium uppercase tracking-wider">Signed in as</p>
                    <p className="text-xs font-bold text-forest truncate">{currentUser}</p>
                  </div>
                  <Link
                    href={liveSlug ? `/${liveSlug}` : "/dashboard/website"}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => setProfileOpen(false)}
                    className="flex items-start gap-2.5 px-4 py-3 hover:bg-ivory transition-colors group"
                  >
                    <Globe className="w-3.5 h-3.5 text-bark/50 group-hover:text-forest mt-0.5 flex-shrink-0" />
                    <div className="flex-1 min-w-0">
                      <span className="text-xs font-semibold text-bark/70 group-hover:text-forest block">Live Website</span>
                      <span className="text-[10px] text-bark/40 group-hover:text-olive truncate block font-mono">
                        {liveSlug ? `${window.location.host}/${liveSlug}` : "Not published yet"}
                      </span>
                    </div>
                    <ExternalLink className="w-3 h-3 opacity-30 group-hover:opacity-70 mt-0.5 flex-shrink-0" />
                  </Link>
                  <Link
                    href="/pos"
                    onClick={() => setProfileOpen(false)}
                    className="flex items-center gap-2.5 px-4 py-2.5 text-xs text-bark/70 hover:bg-ivory hover:text-forest transition-colors"
                  >
                    <MonitorSmartphone className="w-3.5 h-3.5" /> POS Terminal
                  </Link>
                  <button
                    onClick={handleLogout}
                    className="w-full flex items-center gap-2.5 px-4 py-2.5 text-xs text-terracotta hover:bg-terracotta/5 transition-colors cursor-pointer"
                  >
                    <LogOut className="w-3.5 h-3.5" /> Sign Out
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>



        {/* Out of Credits Alert Banner */}
        {credits <= 0 && !loadingSettings && (
          <div className="bg-terracotta/10 border-b border-terracotta/20 px-6 py-2.5 flex items-center justify-between text-xs text-terracotta flex-shrink-0 animate-pulse">
            <div className="flex items-center gap-2 font-medium">
              <span className="inline-block w-2.5 h-2.5 rounded-full bg-terracotta animate-ping" />
              <span>You have 0 credits remaining. Your APIs are frozen and customers cannot place orders. Please recharge immediately to resume services.</span>
            </div>
            <button
              onClick={() => setShowSubscriptionModal(true)}
              className="bg-terracotta hover:bg-terracotta-dark text-cream font-bold px-3 py-1 rounded-lg text-[10px] uppercase tracking-wider transition-colors cursor-pointer"
            >
              Buy Credits
            </button>
          </div>
        )}

        {/* Page Content */}
        <main className="flex-1 overflow-y-auto">
          {loadingPermissions || loadingSettings ? (
            <div className="flex flex-col items-center justify-center min-h-[50vh] text-bark/40">
              <Loader2 className="w-6 h-6 animate-spin text-olive mb-2" />
              <span className="text-xs font-semibold">Loading dashboard settings...</span>
            </div>
          ) : (
            (() => {
              const activeModule = getModuleForPath(pathname);

              if (activeModule === "Delivery" && !isPremium) {
                return (
                  <div className="relative overflow-hidden bg-cream border border-sand/20 rounded-3xl p-6 sm:p-10 shadow-2xl space-y-8 animate-fade-in max-w-4xl mx-auto my-6 font-sans">
                    <div className="absolute -right-24 -top-24 w-64 h-64 bg-olive/10 rounded-full blur-3xl pointer-events-none" />
                    <div className="absolute -left-24 -bottom-24 w-64 h-64 bg-forest/5 rounded-full blur-3xl pointer-events-none" />

                    <div className="flex justify-center">
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-olive/10 border border-olive/20 text-xs font-bold text-olive uppercase tracking-widest animate-pulse">
                        <Sparkles className="w-3.5 h-3.5" /> Premium Delivery Management
                      </span>
                    </div>

                    <div className="text-center space-y-3 max-w-xl mx-auto">
                      <h2 className="font-serif text-3xl font-bold text-forest leading-tight">Delivery Management Dashboard</h2>
                      <p className="text-xs text-bark/60 leading-relaxed font-medium">
                        Register drivers with custom vehicles, manage driver shifts, assign and track delivery orders in real time, and monitor rider ratings.
                      </p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-w-3xl mx-auto text-left">
                      <div className="bg-white/60 border border-sand/10 rounded-2xl p-4 flex gap-3.5">
                        <div className="w-9 h-9 rounded-xl bg-olive/10 text-olive flex items-center justify-center shrink-0">
                          <Truck className="w-5 h-5" />
                        </div>
                        <div className="space-y-1">
                          <h4 className="text-xs font-bold text-forest">Rider Registry & Vehicles</h4>
                          <p className="text-[10px] text-bark/50 font-medium">Manage e-bikes, motorcycles, and cars. Register drivers, assign shift schedules, and check performance ratings.</p>
                        </div>
                      </div>

                      <div className="bg-white/60 border border-sand/10 rounded-2xl p-4 flex gap-3.5">
                        <div className="w-9 h-9 rounded-xl bg-olive/10 text-olive flex items-center justify-center shrink-0">
                          <ClipboardList className="w-5 h-5" />
                        </div>
                        <div className="space-y-1">
                          <h4 className="text-xs font-bold text-forest">Live Order Assignment</h4>
                          <p className="text-[10px] text-bark/50 font-medium">Assign new deliveries to riders directly from the Live Order Desk, or reassign active runs as needed.</p>
                        </div>
                      </div>
                    </div>

                    <div className="border-t border-sand/10 pt-6 text-center">
                      <p className="text-[11px] text-bark/50 font-medium max-w-md mx-auto">
                        ⚠️ Delivery Management is locked for Basic plans. Contact your platform administrator to request an upgrade to the **Premium** plan today.
                      </p>
                    </div>
                  </div>
                );
              }

              const isAllowed = !activeModule || userRole === "Owner" || allowedModules.includes(activeModule);

              if (!isAllowed) {
                return (
                  <div className="flex flex-col items-center justify-center min-h-[60vh] p-6 text-center">
                    <div className="w-16 h-16 bg-terracotta/10 rounded-full flex items-center justify-center text-terracotta mb-4">
                      <ShieldAlert className="w-8 h-8" />
                    </div>
                    <h2 className="font-serif text-xl font-bold text-forest mb-2">Access Denied</h2>
                    <p className="text-xs text-bark/60 max-w-sm">
                      Your staff account role ({userRole}) is not authorized to access this dashboard panel. Please contact the administrator.
                    </p>
                  </div>
                );
              }

              // UK setup fee enforcer
              if (country === "United Kingdom" && !setupFeePaid && userRole !== "PlatformAdmin") {
                return (
                  <div className="relative min-h-[60vh] flex items-center justify-center p-6">
                    <div className="absolute inset-0 bg-ivory/50 backdrop-blur-sm z-10" />
                    <div className="relative bg-[#fff9e6] border border-[#f0c23a]/40 rounded-2xl p-8 max-w-md shadow-xl text-center z-20 space-y-6 animate-fade-in">
                      <div className="w-14 h-14 bg-terracotta/10 text-terracotta rounded-full flex items-center justify-center mx-auto shadow-sm">
                        <AlertTriangle className="w-6 h-6 text-terracotta animate-pulse" />
                      </div>
                      <div className="space-y-2">
                        <h3 className="font-serif text-xl font-bold text-forest">UK Setup Fee Required</h3>
                        <p className="text-xs text-bark/60 leading-relaxed font-light">
                          To activate and access your store dashboard in the United Kingdom region, a one-time setup fee of <strong>£50.00 GBP</strong> is required.
                        </p>
                      </div>
                      <div className="flex flex-col gap-2 pt-2">
                        <button
                          onClick={handlePayLayoutSetupFee}
                          className="w-full bg-terracotta hover:bg-terracotta/95 text-cream py-3 rounded-xl text-xs font-bold uppercase tracking-wider transition-all shadow-md cursor-pointer flex items-center justify-center gap-1.5"
                        >
                          <CreditCard className="w-4 h-4" />
                          <span>Pay Setup Fee Now</span>
                        </button>
                      </div>
                    </div>
                  </div>
                );
              }

              // Freeze state block (Phase 5)
              if (isFrozen && isEditorRoute) {
                return (
                  <div className="relative min-h-[60vh] flex items-center justify-center p-6">
                    <div className="absolute inset-0 bg-ivory/50 backdrop-blur-sm z-10" />
                    <div className="relative bg-cream border border-sand/15 rounded-2xl p-8 max-w-md shadow-xl text-center z-20 space-y-6 animate-fade-in">
                      <div className="w-14 h-14 bg-terracotta/10 text-terracotta rounded-full flex items-center justify-center mx-auto shadow-sm">
                        <Lock className="w-6 h-6 animate-bounce" />
                      </div>
                      <div className="space-y-2">
                        <h3 className="font-serif text-xl font-bold text-forest">Store Settings Frozen</h3>
                        <p className="text-xs text-bark/60 leading-relaxed font-light">
                          Your 48-hour trial period has ended and you have no remaining credits. Access to editor panels is temporarily restricted until platform credits are purchased.
                        </p>
                      </div>
                      <div className="flex flex-col gap-2 pt-2">
                        <button
                          onClick={() => setShowSubscriptionModal(true)}
                          className="w-full bg-forest hover:bg-forest-dark text-cream py-3 rounded-xl text-xs font-bold uppercase tracking-wider transition-all shadow-md cursor-pointer"
                        >
                          Unlock Store & Buy Credits
                        </button>
                        <Link
                          href="/dashboard"
                          className="text-xs text-bark/50 hover:text-forest underline transition-colors"
                        >
                          Return to Dashboard Home
                        </Link>
                      </div>
                    </div>
                  </div>
                );
              }

              return children;
            })()
          )}
        </main>
      </div>

      {/* Persistent Floating Store Link Bar */}
      {liveSlug && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 md:left-auto md:translate-x-0 md:right-8 z-40 animate-fade-in">
          <div ref={shareRef} className="relative flex items-center gap-2 bg-cream/95 backdrop-blur-md border border-sand/20 px-3.5 py-2 rounded-full shadow-lg">
            
            {/* Store Link Pill */}
            <div className="flex items-center gap-1.5 bg-ivory border border-sand/10 px-3 py-1.5 rounded-full select-all">
              <Globe className="w-3.5 h-3.5 text-forest" />
              <span className="text-xs font-mono font-medium text-forest/80 max-w-[140px] sm:max-w-[180px] truncate">
                {typeof window !== "undefined" ? `${window.location.host}/${liveSlug}` : liveSlug}
              </span>
            </div>

            {/* Actions */}
            <div className="flex items-center gap-2">
              {/* Copy Button */}
              <button
                onClick={handleCopyLink}
                title="Copy link"
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-cream hover:bg-ivory border border-sand/20 text-xs font-semibold text-bark/75 hover:text-forest transition-all duration-200 cursor-pointer"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-forest" /> : <Copy className="w-3.5 h-3.5" />}
                <span className="hidden sm:inline">{copied ? "Copied" : "Copy"}</span>
              </button>

              {/* Open Button */}
              <a
                href={`/${liveSlug}`}
                target="_blank"
                rel="noopener noreferrer"
                title="Open store"
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-cream hover:bg-ivory border border-sand/20 text-xs font-semibold text-bark/75 hover:text-forest transition-all duration-200"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Open</span>
              </a>

              {/* Share Button */}
              <div className="relative">
                <button
                  onClick={() => setShareOpen(!shareOpen)}
                  title="Share store link"
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-cream hover:bg-ivory border border-sand/20 text-xs font-semibold text-bark/75 hover:text-forest transition-all duration-200 cursor-pointer"
                >
                  <Share2 className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Share</span>
                </button>

                {/* Share Dropdown */}
                {shareOpen && (
                  <div className="absolute bottom-11 right-0 bg-cream border border-sand/15 rounded-xl shadow-xl p-2 min-w-[170px] z-50 flex flex-col gap-1.5 animate-fade-in">
                    <p className="text-[9px] text-bark/40 font-bold uppercase tracking-wider px-2 py-0.5 border-b border-sand/5">Share link via</p>
                    
                    <button
                      onClick={() => handleSocialShare('whatsapp')}
                      className="flex items-center gap-2 px-2 py-1.5 rounded-lg text-xs font-semibold text-bark/70 hover:bg-ivory hover:text-forest transition-colors text-left cursor-pointer w-full"
                    >
                      <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 inline-block" /> WhatsApp
                    </button>
                    
                    <button
                      onClick={() => handleSocialShare('twitter')}
                      className="flex items-center gap-2 px-2 py-1.5 rounded-lg text-xs font-semibold text-bark/70 hover:bg-ivory hover:text-forest transition-colors text-left cursor-pointer w-full"
                    >
                      <span className="w-2.5 h-2.5 rounded-full bg-slate-900 inline-block" /> X (formerly Twitter)
                    </button>
                    
                    <button
                      onClick={() => handleSocialShare('facebook')}
                      className="flex items-center gap-2 px-2 py-1.5 rounded-lg text-xs font-semibold text-bark/70 hover:bg-ivory hover:text-forest transition-colors text-left cursor-pointer w-full"
                    >
                      <span className="w-2.5 h-2.5 rounded-full bg-blue-600 inline-block" /> Facebook
                    </button>

                    <button
                      onClick={() => handleSocialShare('email')}
                      className="flex items-center gap-2 px-2 py-1.5 rounded-lg text-xs font-semibold text-bark/70 hover:bg-ivory hover:text-forest transition-colors text-left cursor-pointer w-full"
                    >
                      <span className="w-2.5 h-2.5 rounded-full bg-red-400 inline-block" /> Email
                    </button>

                    <button
                      onClick={() => handleSocialShare('native')}
                      className="flex items-center gap-2 px-2 py-1.5 rounded-lg text-xs font-semibold text-forest hover:bg-forest/10 transition-colors text-left cursor-pointer w-full border-t border-sand/5 pt-1.5"
                    >
                      <Send className="w-3.5 h-3.5" /> More options...
                    </button>
                  </div>
                )}
              </div>
            </div>

          </div>
        </div>
      )}

      {/* Add Business Modal */}
      {showAddBusinessModal && (
        <div className="fixed inset-0 bg-bark/85 backdrop-blur-sm z-[100] flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-cream border border-sand/20 rounded-3xl p-6 sm:p-8 max-w-md w-full shadow-2xl space-y-6 animate-fade-in my-8 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center pb-4 border-b border-sand/10">
              <div>
                <h3 className="font-serif text-xl font-bold text-forest">Add New Business</h3>
                <p className="text-xs text-bark/50">Create another business profile with independent data</p>
              </div>
              <button
                onClick={() => setShowAddBusinessModal(false)}
                className="w-8 h-8 rounded-full bg-ivory hover:bg-ivory-dark border border-sand/20 flex items-center justify-center text-bark/60 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateBusiness} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-forest uppercase tracking-wider">Business Name *</label>
                <input
                  type="text"
                  required
                  value={newBusinessName}
                  onChange={(e) => setNewBusinessName(e.target.value)}
                  placeholder="e.g. Gourmet Bistro"
                  className="w-full bg-ivory border border-sand/20 rounded-xl px-4 py-3 text-xs text-forest focus:outline-none focus:border-forest/50 transition-colors"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-forest uppercase tracking-wider">Phone Number (Optional)</label>
                <input
                  type="text"
                  value={newBusinessPhone}
                  onChange={(e) => setNewBusinessPhone(e.target.value)}
                  placeholder="e.g. +234 80 1234 5678"
                  className="w-full bg-ivory border border-sand/20 rounded-xl px-4 py-3 text-xs text-forest focus:outline-none focus:border-forest/50 transition-colors"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-forest uppercase tracking-wider">Address (Optional)</label>
                <textarea
                  value={newBusinessAddress}
                  onChange={(e) => setNewBusinessAddress(e.target.value)}
                  placeholder="e.g. 12 Marina, Lagos"
                  rows={3}
                  className="w-full bg-ivory border border-sand/20 rounded-xl px-4 py-3 text-xs text-forest focus:outline-none focus:border-forest/50 transition-colors resize-none"
                />
              </div>

              {/* Manager Details Section */}
              <div className="pt-3 border-t border-sand/15 space-y-3">
                <h4 className="text-xs font-bold text-forest uppercase tracking-wider">Business Manager (Optional)</h4>
                
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-forest/70 uppercase tracking-wider">Manager Name</label>
                  <input
                    type="text"
                    value={newManagerName}
                    onChange={(e) => setNewManagerName(e.target.value)}
                    placeholder="e.g. John Doe"
                    className="w-full bg-ivory border border-sand/20 rounded-xl px-4 py-2.5 text-xs text-forest focus:outline-none focus:border-forest/50 transition-colors"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-forest/70 uppercase tracking-wider">Manager Email / Login</label>
                  <input
                    type="email"
                    value={newManagerEmail}
                    onChange={(e) => setNewManagerEmail(e.target.value)}
                    placeholder="e.g. john@business.com"
                    className="w-full bg-ivory border border-sand/20 rounded-xl px-4 py-2.5 text-xs text-forest focus:outline-none focus:border-forest/50 transition-colors"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-forest/70 uppercase tracking-wider">Manager Password</label>
                  <input
                    type="password"
                    value={newManagerPassword}
                    onChange={(e) => setNewManagerPassword(e.target.value)}
                    placeholder="Min 6 characters"
                    className="w-full bg-ivory border border-sand/20 rounded-xl px-4 py-2.5 text-xs text-forest focus:outline-none focus:border-forest/50 transition-colors"
                  />
                </div>
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddBusinessModal(false)}
                  className="flex-1 bg-ivory hover:bg-ivory-dark border border-sand/25 text-forest py-3 rounded-xl text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={creatingBusiness}
                  className="flex-1 bg-forest hover:bg-forest-dark text-cream py-3 rounded-xl text-xs font-bold uppercase tracking-wider transition-colors shadow-md cursor-pointer flex items-center justify-center gap-1.5"
                >
                  {creatingBusiness ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <span>Create Business</span>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}



      {/* Referral Congratulations Modal */}
      {unseenReferrals.length > 0 && (
        <div className="fixed inset-0 bg-bark/80 backdrop-blur-sm z-[120] flex items-center justify-center p-4">
          <div className="bg-cream border border-sand/20 rounded-3xl p-8 max-w-md w-full shadow-2xl text-center space-y-6 animate-fade-in">
            <div className="w-16 h-16 bg-olive/10 text-olive rounded-2xl flex items-center justify-center mx-auto shadow-md relative">
              <Sparkles className="w-8 h-8 text-olive animate-pulse" />
              <div className="absolute -top-1 -right-1 w-4 h-4 bg-terracotta rounded-full animate-ping" />
            </div>

            <div className="space-y-2">
              <h2 className="font-serif text-2xl font-bold text-forest">Referral Bonus Credited!</h2>
              <p className="text-sm font-semibold text-olive">+{(unseenReferrals.length * 1000).toLocaleString()} Free API Credits</p>
              <p className="text-xs text-bark/60 leading-relaxed font-light mt-3">
                Awesome! The following merchant{unseenReferrals.length > 1 ? "s" : ""} you referred signed up successfully:
              </p>
              <div className="my-3 py-2 px-3 bg-ivory rounded-xl border border-sand/15 max-h-24 overflow-y-auto space-y-1">
                {unseenReferrals.map((name, i) => (
                  <p key={i} className="text-xs font-bold text-forest">{name}</p>
                ))}
              </div>
              <p className="text-[11px] text-bark/40 leading-relaxed font-light">
                We've added the referral bonus credits to your balance. Thank you for growing the my247food merchant community!
              </p>
            </div>

            <button
              onClick={handleDismissReferrals}
              className="w-full bg-forest hover:bg-forest-dark text-cream py-3 rounded-xl text-xs font-bold uppercase tracking-wider transition-colors shadow-md cursor-pointer"
            >
              Awesome, Thanks!
            </button>
          </div>
        </div>
      )}

      {/* What's New & Daily Announcements Modal */}
      <AnnouncementModal />

      {/* Guided Assist Mode */}
      <GuidedAssist />
    </div>
  );
}
