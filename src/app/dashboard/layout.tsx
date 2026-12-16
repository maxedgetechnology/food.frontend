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

      return response;
    };
    return () => {
      window.fetch = originalFetch;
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

  // Platform Subscription & Package state (Stripe-only USD $25/mo after 30-day free trial)
  const [welcomeSeen, setWelcomeSeen] = useState(true);
  const [demoMode, setDemoMode] = useState(false);
  const [subscribed, setSubscribed] = useState(false);
  const [cardOnFile, setCardOnFile] = useState(false);
  const [hasUsedTrial, setHasUsedTrial] = useState(false);
  const [subscriptionStatus, setSubscriptionStatus] = useState<string>("inactive");
  const [trialEndsAt, setTrialEndsAt] = useState<number | null>(null);
  const [subscriptionEndsAt, setSubscriptionEndsAt] = useState<number | null>(null);
  const [accountPlan, setAccountPlan] = useState<"Basic" | "Premium">("Basic");
  const [isPremium, setIsPremium] = useState(false);

  // Subscription modal states
  const [showSubscriptionModal, setShowSubscriptionModal] = useState(false);
  const [startingCheckout, setStartingCheckout] = useState(false);
  const [openingPortal, setOpeningPortal] = useState(false);
  const [country, setCountry] = useState<string>("");

  const handleStartSubscriptionCheckout = async () => {
    setStartingCheckout(true);
    try {
      const callbackUrl = `${window.location.origin}/dashboard`;
      const email = localStorage.getItem("jwt_email") || "";
      const tokenVal = localStorage.getItem("jwt_token");

      const res = await fetch("/api/payments/subscription/checkout", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${tokenVal}`,
        },
        body: JSON.stringify({ email, callbackUrl }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || "Failed to initialize Stripe subscription checkout.");
      }

      window.location.href = data.checkoutUrl;
    } catch (err: any) {
      alert(err.message || "Unable to start Stripe checkout. Please try again.");
      setStartingCheckout(false);
    }
  };

  const handleOpenBillingPortal = async () => {
    setOpeningPortal(true);
    try {
      const tokenVal = localStorage.getItem("jwt_token");
      const res = await fetch("/api/payments/subscription/portal", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${tokenVal}`,
        },
        body: JSON.stringify({ returnUrl: window.location.href }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || "Failed to open Stripe Billing Portal.");
      }
      window.location.href = data.url;
    } catch (err: any) {
      alert(err.message || "Unable to open Stripe Billing Portal.");
      setOpeningPortal(false);
    }
  };

  const [copied, setCopied] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);
  const shareRef = useRef<HTMLDivElement>(null);

  // Setup Progress Checklist
  const [checklist, setChecklist] = useState({
    profile: true,
    product: false,
    category: false,
    payment: false,
    published: false,
  });

  const applySettingsPayload = useCallback((data: any) => {
    if (!data) return;
    if (data.country !== undefined) {
      setCountry(data.country);
      localStorage.setItem("my247_country", data.country);
    }
    if (data.currency !== undefined) {
      localStorage.setItem("my247_currency", data.currency);
    }
    if (data.welcomeSeen !== undefined) {
      setWelcomeSeen(Boolean(data.welcomeSeen));
      localStorage.setItem("my247_welcome_seen", data.welcomeSeen ? "true" : "false");
    }
    if (data.demoMode !== undefined) {
      setDemoMode(Boolean(data.demoMode));
      localStorage.setItem("my247_demo_mode", data.demoMode ? "true" : "false");
    }
    const normalizedPlan: "Basic" | "Premium" = data.plan === "Premium" ? "Premium" : "Basic";
    setAccountPlan(normalizedPlan);
    setIsPremium(normalizedPlan === "Premium");
    localStorage.setItem("my247_plan", normalizedPlan);

    if (data.subscribed !== undefined) {
      setSubscribed(Boolean(data.subscribed));
      localStorage.setItem("my247_subscribed", data.subscribed ? "true" : "false");
    }
    if (data.cardOnFile !== undefined) setCardOnFile(Boolean(data.cardOnFile));
    if (data.hasUsedTrial !== undefined) setHasUsedTrial(Boolean(data.hasUsedTrial));
    if (data.subscriptionStatus !== undefined) setSubscriptionStatus(data.subscriptionStatus || "inactive");
    if (data.trialEndsAt !== undefined) setTrialEndsAt(data.trialEndsAt || null);
    if (data.subscriptionEndsAt !== undefined) setSubscriptionEndsAt(data.subscriptionEndsAt || null);
  }, []);

  const refreshSettings = useCallback(() => {
    const tokenVal = localStorage.getItem("jwt_token");
    if (!tokenVal) return;
    fetch("/api/settings", {
      headers: {
        Authorization: `Bearer ${tokenVal}`,
        "Content-Type": "application/json",
      },
    })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => applySettingsPayload(data))
      .catch(() => {});
  }, [applySettingsPayload]);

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

    // Fetch settings from API first to sync database settings
    if (token) {
      fetch("/api/settings", {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      })
        .then((r) => (r.ok ? r.json() : null))
        .then((data) => {
          if (data) {
            applySettingsPayload(data);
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
            window.dispatchEvent(new Event("my247_state_update"));
          }
        })
        .catch(() => {})
        .finally(() => {
          setLoadingSettings(false);
        });
    } else {
      setLoadingSettings(false);
    }

    const welcome = localStorage.getItem("my247_welcome_seen") === "true";
    setWelcomeSeen(welcome);
    setDemoMode(localStorage.getItem("my247_demo_mode") === "true");
    setSubscribed(localStorage.getItem("my247_subscribed") === "true");
    const cachedPlan = localStorage.getItem("my247_plan") === "Premium" ? "Premium" : "Basic";
    setAccountPlan(cachedPlan);
    setIsPremium(cachedPlan === "Premium");

    // Handle Stripe redirect success for $25/month subscription (30-day free trial)
    const params = new URLSearchParams(window.location.search);
    const status = params.get("status");
    const sessionId = params.get("session_id");
    if (status === "success" && sessionId && token) {
      fetch("/api/payments/subscription/confirm", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ sessionId }),
      })
        .then((r) => (r.ok ? r.json() : null))
        .then((data) => {
          if (data) {
            applySettingsPayload(data);
            setShowSubscriptionModal(false);
            alert(
              data.subscriptionStatus === "trialing"
                ? "Account activated! Your 30-day free trial has started ($0.00 charged today). After 30 days, your card will be auto-billed $25/month."
                : "Subscription active! Your account is now activated at $25/month.",
            );
          }
        })
        .catch((err) => console.error("Error confirming Stripe subscription:", err))
        .finally(() => {
          window.history.replaceState({}, document.title, window.location.pathname);
        });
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
  }, [welcomeSeen, applySettingsPayload]);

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
      .then((r) => (r.ok ? r.json() : null))
      .catch(() => {});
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

  // Welcome modal handler
  const handleStartBuilding = () => {
    localStorage.setItem("my247_welcome_seen", "true");
    setWelcomeSeen(true);
    syncSettingsToBackend({ welcomeSeen: true });
    window.dispatchEvent(new Event("my247_state_update"));
    setTimeout(() => window.dispatchEvent(new Event("my247_start_guided_tour")), 500);
  };

  const handleCloseSubscription = () => {
    setShowSubscriptionModal(false);
  };

  // Click outside listener to close share popover
  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      if (shareRef.current && !shareRef.current.contains(e.target as Node)) {
        setShareOpen(false);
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

  const trialDaysLeft = trialEndsAt
    ? Math.max(0, Math.ceil((trialEndsAt - Date.now()) / (24 * 60 * 60 * 1000)))
    : 0;

  return (
    <div className="h-screen w-screen flex overflow-hidden bg-ivory font-sans relative">

      {/* Welcome Screen Choice Overlay */}
      {!welcomeSeen && subscribed && (
        <div className="fixed inset-0 bg-bark/85 backdrop-blur-md z-[100] flex items-center justify-center p-4">
          <div className="bg-cream border border-sand/20 rounded-3xl p-8 max-w-sm w-full shadow-2xl text-center space-y-6 animate-fade-in font-sans">
            <div className="w-16 h-16 bg-forest/10 text-forest rounded-2xl flex items-center justify-center mx-auto shadow-md">
              <Sparkles className="w-8 h-8" />
            </div>

            <div className="space-y-2">
              <h2 className="font-serif text-2xl font-bold text-forest">Welcome to my247.food</h2>
              <p className="text-xs font-semibold text-bark/60">Your {accountPlan} store is ready!</p>
              <p className="text-[11px] text-bark/50 leading-relaxed max-w-xs mx-auto font-light">
                Enjoy unlimited orders, zero setup fees, and full platform access on your <strong>$25/month</strong> plan.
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

      {/* Monthly Subscription Modal ($25/mo Stripe USD + 30-Day Free Trial) */}
      {showSubscriptionModal && (
        <div className="fixed inset-0 bg-bark/80 backdrop-blur-md z-[90] flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-cream border border-sand/20 rounded-3xl p-6 sm:p-8 max-w-lg w-full shadow-2xl space-y-6 animate-fade-in my-8">
            <div className="flex justify-between items-center pb-4 border-b border-sand/10">
              <div>
                <h2 className="font-serif text-2xl font-bold text-forest flex items-center gap-2">
                  <CreditCard className="w-6 h-6 text-olive" /> Platform Subscription
                </h2>
                <p className="text-xs text-bark/55">
                  Account Package: <strong className="text-forest">{accountPlan}</strong> · Billed in USD via Stripe
                </p>
              </div>
              <button
                onClick={handleCloseSubscription}
                className="w-8 h-8 rounded-full bg-ivory hover:bg-ivory-dark border border-sand/20 flex items-center justify-center text-bark/60 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="bg-white border border-sand/20 rounded-2xl p-5 space-y-4">
              <div className="flex items-baseline justify-between">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-olive">
                    {!hasUsedTrial ? "30-Day Free Trial Included" : "Monthly Platform Plan"}
                  </span>
                  <div className="flex items-baseline gap-1 mt-1">
                    <span className="font-serif text-4xl font-bold text-forest">$25</span>
                    <span className="text-xs text-bark/55 font-semibold">/ month USD</span>
                  </div>
                </div>
                <span className="px-3 py-1 rounded-full text-[10px] font-bold uppercase bg-forest/10 text-forest">
                  {accountPlan} Package
                </span>
              </div>

              <ul className="space-y-2 text-xs text-bark/75 border-t border-sand/10 pt-3">
                <li>• <strong>$0.00 charged today</strong> — full 30-day free trial for new accounts</li>
                <li>• Card required upfront via Stripe; auto-debited <strong>$25.00 USD/month</strong> after 30 days</li>
                <li>• Zero setup fees, zero credits, zero per-order commissions</li>
                <li>• Cancel or update your card anytime in one click</li>
              </ul>

              {subscribed && subscriptionEndsAt && (
                <div className="bg-ivory rounded-xl p-3 text-xs text-forest flex items-center justify-between">
                  <span className="font-semibold">
                    {subscriptionStatus === "trialing" ? "Free Trial Ends (First $25 Charge)" : "Next Auto-Billing Date"}
                  </span>
                  <span className="font-bold">
                    {new Date(subscriptionEndsAt).toLocaleDateString("en-US", {
                      month: "short",
                      day: "numeric",
                      year: "numeric",
                    })}
                  </span>
                </div>
              )}
            </div>

            {subscribed && cardOnFile ? (
              <button
                onClick={handleOpenBillingPortal}
                disabled={openingPortal}
                className="w-full bg-forest hover:bg-forest-dark disabled:opacity-60 text-cream py-3.5 rounded-xl text-xs font-bold uppercase tracking-wider transition-all shadow-md cursor-pointer flex items-center justify-center gap-2"
              >
                {openingPortal ? <Loader2 className="w-4 h-4 animate-spin" /> : <CreditCard className="w-4 h-4" />}
                <span>{openingPortal ? "Opening Stripe Portal..." : "Manage Card / Cancel in Stripe"}</span>
              </button>
            ) : (
              <button
                onClick={handleStartSubscriptionCheckout}
                disabled={startingCheckout}
                className="w-full bg-forest hover:bg-forest-dark disabled:opacity-60 text-cream py-4 rounded-xl text-xs font-bold uppercase tracking-wider transition-all shadow-md cursor-pointer flex items-center justify-center gap-2"
              >
                {startingCheckout ? <Loader2 className="w-4 h-4 animate-spin" /> : <CreditCard className="w-4 h-4" />}
                <span>
                  {startingCheckout
                    ? "Redirecting to Stripe..."
                    : !hasUsedTrial
                      ? "Add Card & Start 30-Day Free Trial ($0 Today)"
                      : "Subscribe Now — $25/month via Stripe"}
                </span>
              </button>
            )}

            <p className="text-[10px] text-bark/45 text-center">
              Payments are securely processed in USD by Stripe. We never store your card details on our servers.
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
            {/* Package & Monthly Subscription Status Pill */}
            <div
              data-tour-id="subscription-widget"
              onClick={() => setShowSubscriptionModal(true)}
              className={`flex items-center gap-1.5 px-2.5 py-1.5 sm:px-3 sm:py-1.5 rounded-lg border text-[10px] sm:text-[11px] font-bold transition-all cursor-pointer select-none ${
                !subscribed
                  ? "bg-terracotta/10 border-terracotta/30 text-terracotta hover:bg-terracotta/20"
                  : subscriptionStatus === "trialing"
                    ? "bg-olive/10 border-olive/30 text-olive hover:bg-olive/20"
                    : "bg-forest/10 border-forest/20 text-forest hover:bg-forest/20"
              }`}
              title="Manage your $25/month subscription"
            >
              <CreditCard className="w-3.5 h-3.5 shrink-0" />
              <span>
                {!subscribed
                  ? "Activate ($0 Trial)"
                  : subscriptionStatus === "trialing"
                    ? `Trial · ${trialDaysLeft}d left`
                    : "$25/mo Active"}
              </span>
              <span className="hidden md:inline px-1.5 py-0.5 rounded bg-black/5 text-[9px] uppercase tracking-wider">
                {accountPlan}
              </span>
            </div>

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



        {/* Past Due Alert Banner */}
        {subscriptionStatus === "past_due" && !loadingSettings && userRole !== "PlatformAdmin" && (
          <div className="bg-terracotta/10 border-b border-terracotta/20 px-6 py-2.5 flex items-center justify-between text-xs text-terracotta flex-shrink-0">
            <div className="flex items-center gap-2 font-medium">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span>Your $25/month Stripe payment failed. Please update your card to keep your dashboard active.</span>
            </div>
            <button
              onClick={handleOpenBillingPortal}
              className="bg-terracotta hover:bg-terracotta-dark text-cream font-bold px-3 py-1 rounded-lg text-[10px] uppercase tracking-wider transition-colors cursor-pointer"
            >
              Update Card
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

              // Card-Required Account Activation Gate (30-Day Free Trial -> $25/mo auto-billed via Stripe)
              if (!subscribed && userRole !== "PlatformAdmin") {
                const isPastDue = subscriptionStatus === "past_due";
                return (
                  <div className="relative min-h-[70vh] flex items-center justify-center p-6">
                    <div className="relative bg-cream border border-sand/25 rounded-3xl p-8 max-w-lg w-full shadow-2xl text-center space-y-6 animate-fade-in">
                      <div className="w-16 h-16 bg-forest/10 text-forest rounded-2xl flex items-center justify-center mx-auto shadow-sm">
                        <CreditCard className="w-8 h-8" />
                      </div>
                      <div className="space-y-2">
                        <span className="inline-block px-3 py-1 rounded-full bg-olive/10 text-olive text-[10px] font-bold uppercase tracking-widest">
                          {accountPlan} Package · Stripe USD Billing
                        </span>
                        <h3 className="font-serif text-2xl font-bold text-forest">
                          {isPastDue
                            ? "Update Your Card to Restore Access"
                            : !hasUsedTrial
                              ? "Activate Your Account — 30-Day Free Trial"
                              : "Renew Your $25/Month Subscription"}
                        </h3>
                        <p className="text-xs text-bark/65 leading-relaxed max-w-md mx-auto">
                          {isPastDue
                            ? "Your $25.00 USD monthly auto-debit could not be completed. Update your payment card in Stripe to immediately unlock your dashboard."
                            : !hasUsedTrial
                              ? "A valid debit or credit card is required to activate your store. You pay $0.00 today for 30 days free—after 30 days, your card is automatically billed $25.00 USD/month. Cancel anytime."
                              : "Subscribe at $25.00 USD/month via Stripe to reactivate your store dashboard with unlimited orders and zero setup fees."}
                        </p>
                      </div>

                      <div className="bg-white border border-sand/15 rounded-2xl p-4 text-left space-y-2 text-xs text-bark/75">
                        <div className="flex justify-between font-bold text-forest border-b border-sand/10 pb-2">
                          <span>Due Today</span>
                          <span>{!hasUsedTrial && !isPastDue ? "$0.00 USD" : "$25.00 USD"}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>After 30-Day Free Trial</span>
                          <span className="font-bold text-forest">$25.00 USD / month</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Setup Fees &amp; Order Credits</span>
                          <span className="font-bold text-olive">$0 (None)</span>
                        </div>
                      </div>

                      <div className="flex flex-col gap-3 pt-1">
                        {isPastDue && cardOnFile ? (
                          <button
                            onClick={handleOpenBillingPortal}
                            disabled={openingPortal}
                            className="w-full bg-forest hover:bg-forest-dark disabled:opacity-60 text-cream py-3.5 rounded-xl text-xs font-bold uppercase tracking-wider transition-all shadow-md cursor-pointer flex items-center justify-center gap-2"
                          >
                            {openingPortal ? <Loader2 className="w-4 h-4 animate-spin" /> : <CreditCard className="w-4 h-4" />}
                            <span>{openingPortal ? "Opening Stripe..." : "Update Card in Stripe"}</span>
                          </button>
                        ) : (
                          <button
                            onClick={handleStartSubscriptionCheckout}
                            disabled={startingCheckout}
                            className="w-full bg-forest hover:bg-forest-dark disabled:opacity-60 text-cream py-3.5 rounded-xl text-xs font-bold uppercase tracking-wider transition-all shadow-md cursor-pointer flex items-center justify-center gap-2"
                          >
                            {startingCheckout ? <Loader2 className="w-4 h-4 animate-spin" /> : <CreditCard className="w-4 h-4" />}
                            <span>
                              {startingCheckout
                                ? "Redirecting to Stripe..."
                                : !hasUsedTrial
                                  ? "Add Card & Start 30-Day Free Trial"
                                  : "Subscribe Now — $25/month"}
                            </span>
                          </button>
                        )}
                        <button
                          onClick={signOut}
                          className="text-[11px] font-semibold text-bark/50 hover:text-forest transition-colors cursor-pointer"
                        >
                          Sign out of {currentUser}
                        </button>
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



      {/* What's New & Daily Announcements Modal */}
      <AnnouncementModal />

      {/* Guided Assist Mode */}
      <GuidedAssist />
    </div>
  );
}
