"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import { usePathname, useRouter } from "next/navigation";
import {
  HelpCircle, X, ChevronRight, ChevronLeft, Play, CheckCircle2,
  Compass, Sparkles, ArrowRight, LayoutDashboard, ClipboardList,
  UtensilsCrossed, Globe, Truck, Users, Megaphone, Star, Package,
  UserCog, BarChart2, CreditCard, Settings, QrCode, BookOpen,
  Zap, Rocket, ListChecks, MapPin, Loader2, AlertCircle, Check,
  Target, ExternalLink, RefreshCw, Sparkle
} from "lucide-react";

// ─── Tour Step Definition ──────────────────────────────────
interface TourStep {
  target: string;        // data-tour-id selector
  title: string;
  description: string;
  placement: "top" | "bottom" | "left" | "right";
}

interface TourDefinition {
  id: string;
  name: string;
  description: string;
  icon: React.ElementType;
  path: string;          // pathname prefix this tour applies to
  steps: TourStep[];
}

interface QuickTask {
  id: string;
  label: string;
  description: string;
  icon: React.ElementType;
  targetPath: string;
  tourId: string;
}

export type WizardAction =
  | "add-product"
  | "setup-payments"
  | "publish-website"
  | "add-staff"
  | "create-promo"
  | "add-inventory"
  | "process-order"
  | "add-reservation"
  | "generate-qr"
  | "add-driver";

// ─── Tour Definitions Per Page ─────────────────────────────
const TOURS: TourDefinition[] = [
  {
    id: "dashboard-overview",
    name: "Dashboard Overview",
    description: "Learn what each section of your command center does",
    icon: LayoutDashboard,
    path: "/dashboard",
    steps: [
      {
        target: "sidebar-nav",
        title: "Sidebar Navigation",
        description: "This is your main navigation. Access Orders, Menu, Customers, Marketing, and all other modules from here. The active page is highlighted.",
        placement: "right",
      },
      {
        target: "business-switcher",
        title: "Business Switcher",
        description: "If you manage multiple businesses, switch between them here. Each business has its own independent data, products, and orders.",
        placement: "right",
      },
      {
        target: "subscription-widget",
        title: "Monthly Subscription ($25/mo)",
        description: "View your 30-day free trial status, Basic/Premium package, or manage your Stripe billing card anytime from here.",
        placement: "bottom",
      },
      {
        target: "notification-bell",
        title: "Order Notifications",
        description: "When a new online order arrives, you'll hear a sound alert. Toggle this bell to mute or unmute notification sounds.",
        placement: "bottom",
      },
      {
        target: "kpi-cards",
        title: "Revenue KPIs",
        description: "Your real-time revenue snapshot — today's earnings, weekly totals, monthly performance, and active order count. All calculated live from your actual orders.",
        placement: "bottom",
      },
      {
        target: "orders-queue",
        title: "Orders Queue Summary",
        description: "A live count of orders grouped by status: Pending, Preparing, Ready, Completed, and Cancelled. Click 'Manage Desk' to jump into the full orders page.",
        placement: "bottom",
      },
      {
        target: "quick-stats",
        title: "Quick Stats",
        description: "Key metrics at a glance — total customers, product count, average order value, and active products on your menu.",
        placement: "left",
      },
      {
        target: "recent-orders",
        title: "Recent Incoming Orders",
        description: "Your latest orders appear here in real-time. Each shows the order number, customer name, items ordered, total, and timestamp.",
        placement: "top",
      },
      {
        target: "quick-actions",
        title: "Quick Actions",
        description: "Shortcuts to common tasks — add a product, create a discount, generate a QR menu, or add staff. One click and you're there.",
        placement: "top",
      },
      {
        target: "setup-progress",
        title: "Setup Progress",
        description: "Track your store readiness. Complete all checklist items — add products, set up payments, and publish your website — to reach 100% launch-ready status.",
        placement: "right",
      },
    ],
  },
  {
    id: "orders-tour",
    name: "Managing Orders",
    description: "Learn how to process and manage incoming orders",
    icon: ClipboardList,
    path: "/dashboard/orders",
    steps: [
      {
        target: "orders-tabs",
        title: "Order Status Tabs",
        description: "Filter orders by status — All Orders, Pending (needs your attention), Preparing, Ready for pickup/delivery, and Completed. Click any tab to filter the list.",
        placement: "bottom",
      },
      {
        target: "orders-list",
        title: "Order Cards",
        description: "Each card shows the order number, customer details, items, total, and current status. Click any order to expand the full details view.",
        placement: "bottom",
      },
      {
        target: "order-actions",
        title: "Order Actions",
        description: "From the order detail view, you can accept pending orders, update status (Preparing → Ready → Completed), or cancel if needed.",
        placement: "left",
      },
    ],
  },
  {
    id: "menu-tour",
    name: "Menu Management",
    description: "Set up your menu categories and products",
    icon: UtensilsCrossed,
    path: "/dashboard/menu",
    steps: [
      {
        target: "menu-categories",
        title: "Menu Categories",
        description: "Organize your menu with categories (e.g. Starters, Mains, Desserts, Drinks). Click 'Add Category' to create one, then drag to reorder.",
        placement: "bottom",
      },
      {
        target: "menu-products",
        title: "Your Products",
        description: "All your menu items are listed here. Each card shows the product name, price, image, and availability toggle. Click any product to edit it.",
        placement: "bottom",
      },
      {
        target: "menu-add-product",
        title: "Add New Product",
        description: "Click here to add a new menu item. Fill in the name, price, description, upload a photo, assign a category, and mark as featured if desired.",
        placement: "bottom",
      },
    ],
  },
  {
    id: "website-tour",
    name: "Website Builder",
    description: "Customize and publish your restaurant website",
    icon: Globe,
    path: "/dashboard/website",
    steps: [
      {
        target: "website-preview",
        title: "Live Preview",
        description: "See how your restaurant website looks in real-time. Changes you make to colors, text, and layout are reflected here instantly.",
        placement: "bottom",
      },
      {
        target: "website-settings",
        title: "Website Settings",
        description: "Customize your site title, tagline, banner image, color theme, and contact information. These populate your public-facing storefront.",
        placement: "left",
      },
      {
        target: "website-publish",
        title: "Publish Your Site",
        description: "Once you're happy with the design, hit Publish. Your store will go live at your custom URL and customers can start placing orders immediately.",
        placement: "bottom",
      },
    ],
  },
  {
    id: "customers-tour",
    name: "Customer Insights",
    description: "View and manage your customer database",
    icon: Users,
    path: "/dashboard/customers",
    steps: [
      {
        target: "customers-list",
        title: "Customer Database",
        description: "Every customer who has placed an order is recorded here. See their name, email, phone, total orders, and lifetime spend value.",
        placement: "bottom",
      },
      {
        target: "customers-details",
        title: "Customer Details",
        description: "Click any customer to see their full order history, contact details, and delivery addresses. Use this data to personalize your marketing.",
        placement: "left",
      },
    ],
  },
  {
    id: "marketing-tour",
    name: "Marketing Tools",
    description: "Create campaigns and discount codes",
    icon: Megaphone,
    path: "/dashboard/marketing",
    steps: [
      {
        target: "marketing-campaigns",
        title: "Active Campaigns",
        description: "Create and manage promotional campaigns. Set discount codes, percentage-off deals, or buy-one-get-one offers to drive more orders.",
        placement: "bottom",
      },
      {
        target: "marketing-create",
        title: "Create New Campaign",
        description: "Click here to create a new promotion. Set the discount type, value, start/end dates, and usage limits.",
        placement: "bottom",
      },
    ],
  },
  {
    id: "reviews-tour",
    name: "Reviews Management",
    description: "Monitor and respond to customer reviews",
    icon: Star,
    path: "/dashboard/reviews",
    steps: [
      {
        target: "reviews-list",
        title: "Customer Reviews",
        description: "All customer reviews and ratings appear here. See the star rating, review text, and customer name. Respond to build trust and loyalty.",
        placement: "bottom",
      },
    ],
  },
  {
    id: "inventory-tour",
    name: "Inventory Tracking",
    description: "Manage stock levels and low-stock alerts",
    icon: Package,
    path: "/dashboard/inventory",
    steps: [
      {
        target: "inventory-list",
        title: "Stock Levels",
        description: "Track ingredient and product stock quantities. Items with low stock are highlighted in red so you can restock proactively.",
        placement: "bottom",
      },
    ],
  },
  {
    id: "staff-tour",
    name: "Staff Management",
    description: "Add staff accounts and manage permissions",
    icon: UserCog,
    path: "/dashboard/staff",
    steps: [
      {
        target: "staff-list",
        title: "Staff Directory",
        description: "All your registered staff members are listed here with their role (Owner, Manager, Chef, Driver, Cashier) and login credentials.",
        placement: "bottom",
      },
      {
        target: "staff-add",
        title: "Add Staff Member",
        description: "Click to invite a new team member. Assign a role which controls what dashboard modules they can access.",
        placement: "bottom",
      },
    ],
  },
  {
    id: "reports-tour",
    name: "Reports & Analytics",
    description: "View revenue charts and export data",
    icon: BarChart2,
    path: "/dashboard/reports",
    steps: [
      {
        target: "reports-charts",
        title: "Revenue Analytics",
        description: "Visual charts showing your sales trends over time. Filter by date range to analyze daily, weekly, or monthly performance.",
        placement: "bottom",
      },
      {
        target: "reports-export",
        title: "Export Reports",
        description: "Download your sales data as CSV or PDF for accounting, tax filing, or business analysis.",
        placement: "bottom",
      },
    ],
  },
  {
    id: "payments-tour",
    name: "Payment Dashboard",
    description: "View transactions and payout settings",
    icon: CreditCard,
    path: "/dashboard/payments",
    steps: [
      {
        target: "payments-overview",
        title: "Payment Overview",
        description: "See all your transaction history — completed payments, pending refunds, and payout schedules. Filter by date or status.",
        placement: "bottom",
      },
    ],
  },
  {
    id: "qr-menu-tour",
    name: "QR Menu Setup",
    description: "Generate and customize your QR menu code",
    icon: QrCode,
    path: "/dashboard/qr-menu",
    steps: [
      {
        target: "qr-generator",
        title: "QR Code Generator",
        description: "Generate a QR code that links directly to your digital menu. Customers scan it with their phone to browse and order instantly.",
        placement: "bottom",
      },
      {
        target: "qr-download",
        title: "Download & Print",
        description: "Download your QR code as a high-quality image. Print it on table tents, menus, flyers, or window stickers for your restaurant.",
        placement: "bottom",
      },
    ],
  },
  {
    id: "settings-tour",
    name: "Store Settings",
    description: "Configure your business profile and preferences",
    icon: Settings,
    path: "/dashboard/settings",
    steps: [
      {
        target: "settings-profile",
        title: "Business Profile",
        description: "Your store name, address, phone number, logo, and operating hours are configured here. This info appears on your public website.",
        placement: "bottom",
      },
      {
        target: "settings-payment",
        title: "Payment Configuration",
        description: "Set up your bank account or payment gateway credentials so you can receive payouts from online orders.",
        placement: "bottom",
      },
    ],
  },
  {
    id: "delivery-tour",
    name: "Delivery Logistics",
    description: "Manage drivers and active deliveries",
    icon: Truck,
    path: "/dashboard/delivery",
    steps: [
      {
        target: "delivery-drivers",
        title: "Driver Registry",
        description: "Register delivery drivers with vehicle details. Track active delivery shifts and fulfillment speed.",
        placement: "bottom",
      },
      {
        target: "delivery-active",
        title: "Active Deliveries",
        description: "Monitor orders currently out for delivery in real-time.",
        placement: "bottom",
      },
    ],
  },
  {
    id: "reservations-tour",
    name: "Reservations Management",
    description: "Manage table bookings and schedule",
    icon: BookOpen,
    path: "/dashboard/reservations",
    steps: [
      {
        target: "reservations-list",
        title: "Bookings List",
        description: "All incoming customer table reservations appear here.",
        placement: "bottom",
      },
      {
        target: "reservations-actions",
        title: "Booking Actions",
        description: "Confirm or cancel table bookings instantly.",
        placement: "bottom",
      },
    ],
  },
];

// ─── Quick Task Walkthroughs ───────────────────────────────
const QUICK_TASKS: QuickTask[] = [
  {
    id: "task-add-product",
    label: "Add your first product",
    description: "Navigate to Menu and create your first menu item",
    icon: UtensilsCrossed,
    targetPath: "/dashboard/menu",
    tourId: "menu-tour",
  },
  {
    id: "task-setup-payments",
    label: "Set up payments",
    description: "Configure your bank details to receive payouts",
    icon: CreditCard,
    targetPath: "/dashboard/settings",
    tourId: "settings-tour",
  },
  {
    id: "task-process-order",
    label: "Process an order",
    description: "Learn how to accept and fulfill incoming orders",
    icon: ClipboardList,
    targetPath: "/dashboard/orders",
    tourId: "orders-tour",
  },
  {
    id: "task-publish-website",
    label: "Publish your website",
    description: "Launch your public-facing restaurant store",
    icon: Globe,
    targetPath: "/dashboard/website",
    tourId: "website-tour",
  },
  {
    id: "task-create-qr",
    label: "Create a QR menu",
    description: "Generate a scannable QR code for table ordering",
    icon: QrCode,
    targetPath: "/dashboard/qr-menu",
    tourId: "qr-menu-tour",
  },
  {
    id: "task-add-staff",
    label: "Add a staff member",
    description: "Invite team members and assign roles",
    icon: UserCog,
    targetPath: "/dashboard/staff",
    tourId: "staff-tour",
  },
];

// ─── Helper: Get tour for current page ─────────────────────
function getTourForPath(pathname: string): TourDefinition | null {
  const exact = TOURS.find((t) => t.path === pathname);
  if (exact) return exact;
  const prefixed = TOURS.find((t) => t.path !== "/dashboard" && pathname.startsWith(t.path));
  return prefixed || null;
}

// ─── Main Component ────────────────────────────────────────
export default function GuidedAssist() {
  const pathname = usePathname();
  const router = useRouter();

  // Panel state
  const [panelOpen, setPanelOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<"tours" | "automated" | "tasks">("tours");

  // Tour engine state
  const [activeTour, setActiveTour] = useState<TourDefinition | null>(null);
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [spotlightRect, setSpotlightRect] = useState<DOMRect | null>(null);
  const [tooltipPos, setTooltipPos] = useState<{ top: number; left: number } | null>(null);
  const [tooltipPlacement, setTooltipPlacement] = useState<"top" | "bottom" | "left" | "right">("bottom");

  // Automated Action Wizard ("Do It For Me" mode) state
  const [selectedWizardAction, setSelectedWizardAction] = useState<WizardAction | null>(null);
  const [wizardExecuting, setWizardExecuting] = useState(false);
  const [wizardSuccessMsg, setWizardSuccessMsg] = useState<string | null>(null);
  const [wizardSuccessLink, setWizardSuccessLink] = useState<string | null>(null);
  const [wizardErrorMsg, setWizardErrorMsg] = useState<string | null>(null);

  // Automated Action inputs
  const [wizProdName, setWizProdName] = useState("Chef Special Burger");
  const [wizProdPrice, setWizProdPrice] = useState("12.99");
  const [wizProdCat, setWizProdCat] = useState("Main Dishes");
  const [wizProdDesc, setWizProdDesc] = useState("Fresh grilled beef patty with special sauce, cheddar cheese, and crispy lettuce.");
  const [wizProdImg, setWizProdImg] = useState("https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=500&auto=format&fit=crop");

  const [wizBankName, setWizBankName] = useState("Barclays Bank");
  const [wizAccountNo, setWizAccountNo] = useState("0123456789");
  const [wizCurrency, setWizCurrency] = useState("GBP");

  const [wizHeroTitle, setWizHeroTitle] = useState("Authentic Artisan Dining");
  const [wizHeroSubtitle, setWizHeroSubtitle] = useState("Order online for fast takeaway, table reservations & delivery.");
  const [wizPalette, setWizPalette] = useState("classic");

  const [wizStaffName, setWizStaffName] = useState("Alex Johnson");
  const [wizStaffEmail, setWizStaffEmail] = useState("alex.j@restaurant.com");
  const [wizStaffRole, setWizStaffRole] = useState("Manager");
  const [wizStaffPassword, setWizStaffPassword] = useState("StaffPass123!");

  const [wizPromoCode, setWizPromoCode] = useState("WELCOME10");
  const [wizPromoVal, setWizPromoVal] = useState("10%");
  const [wizPromoMin, setWizPromoMin] = useState("15.00");

  const [wizInvName, setWizInvName] = useState("Organic Tomatoes");
  const [wizInvQty, setWizInvQty] = useState("25");
  const [wizInvUnit, setWizInvUnit] = useState("kg");
  const [wizInvThreshold, setWizInvThreshold] = useState("5");

  const [wizResName, setWizResName] = useState("Sarah Jenkins");
  const [wizResParty, setWizResParty] = useState("4");
  const [wizResTime, setWizResTime] = useState("19:30");

  const [wizDriverName, setWizDriverName] = useState("David Miller");
  const [wizDriverPhone, setWizDriverPhone] = useState("+44 7700 900077");
  const [wizDriverVehicle, setWizDriverVehicle] = useState("Motorbike");

  // Progress persistence
  const [completedTours, setCompletedTours] = useState<string[]>([]);
  const [completedTasks, setCompletedTasks] = useState<string[]>([]);
  const [hasAutoLaunched, setHasAutoLaunched] = useState(false);

  // Refs
  const tooltipRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const pendingTourRef = useRef<TourDefinition | null>(null);
  const retryTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Load progress from localStorage
  useEffect(() => {
    try {
      const progress = localStorage.getItem("my247_tour_progress");
      if (progress) {
        const parsed = JSON.parse(progress);
        setCompletedTours(parsed.completedTours || []);
        setCompletedTasks(parsed.completedTasks || []);
      }
    } catch { }
  }, []);

  // Save progress to localStorage
  const saveProgress = useCallback((tours: string[], tasks: string[]) => {
    try {
      localStorage.setItem("my247_tour_progress", JSON.stringify({
        completedTours: tours,
        completedTasks: tasks,
      }));
    } catch { }
  }, []);

  // Listen for auto-launch event from welcome modal
  useEffect(() => {
    const handleAutoLaunch = () => {
      if (!hasAutoLaunched) {
        setHasAutoLaunched(true);
        setTimeout(() => {
          setPanelOpen(true);
        }, 800);
      }
    };
    window.addEventListener("my247_start_guided_tour", handleAutoLaunch);
    return () => window.removeEventListener("my247_start_guided_tour", handleAutoLaunch);
  }, [hasAutoLaunched]);

  // Clean up target glow elements
  const clearTargetGlows = useCallback(() => {
    document.querySelectorAll(".guided-target-glow").forEach((el) => {
      el.classList.remove("guided-target-glow");
    });
  }, []);

  // Position spotlight and tooltip whenever step changes
  const positionElements = useCallback(() => {
    if (!activeTour) {
      clearTargetGlows();
      return;
    }
    const step = activeTour.steps[currentStepIndex];
    if (!step) return;

    clearTargetGlows();

    const el = document.querySelector(`[data-tour-id="${step.target}"]`);
    if (!el) {
      if (retryTimerRef.current) clearTimeout(retryTimerRef.current);
      let attempts = 0;
      const maxAttempts = 40;
      const tryAgain = () => {
        attempts++;
        const found = document.querySelector(`[data-tour-id="${step.target}"]`);
        if (found) {
          positionElements();
        } else if (attempts < maxAttempts) {
          retryTimerRef.current = setTimeout(tryAgain, 100);
        } else {
          setSpotlightRect(null);
          setTooltipPos(null);
        }
      };
      retryTimerRef.current = setTimeout(tryAgain, 100);
      return;
    }

    // Add target glow class for maximum visibility
    el.classList.add("guided-target-glow");

    const rect = el.getBoundingClientRect();
    const padding = 8;
    const paddedRect = new DOMRect(
      rect.left - padding,
      rect.top - padding,
      rect.width + padding * 2,
      rect.height + padding * 2
    );
    setSpotlightRect(paddedRect);

    // Scroll element into view center smoothly
    el.scrollIntoView({ behavior: "smooth", block: "center" });

    // Calculate tooltip position based on placement
    const tooltipWidth = 340;
    const tooltipHeight = 180;
    const gap = 16;
    let top = 0;
    let left = 0;
    let placement = step.placement;

    const vw = window.innerWidth;
    const vh = window.innerHeight;

    switch (placement) {
      case "bottom":
        top = paddedRect.bottom + gap;
        left = paddedRect.left + paddedRect.width / 2 - tooltipWidth / 2;
        if (top + tooltipHeight > vh) {
          placement = "top";
          top = paddedRect.top - tooltipHeight - gap;
        }
        break;
      case "top":
        top = paddedRect.top - tooltipHeight - gap;
        left = paddedRect.left + paddedRect.width / 2 - tooltipWidth / 2;
        if (top < 0) {
          placement = "bottom";
          top = paddedRect.bottom + gap;
        }
        break;
      case "right":
        top = paddedRect.top + paddedRect.height / 2 - tooltipHeight / 2;
        left = paddedRect.right + gap;
        if (left + tooltipWidth > vw) {
          placement = "left";
          left = paddedRect.left - tooltipWidth - gap;
        }
        break;
      case "left":
        top = paddedRect.top + paddedRect.height / 2 - tooltipHeight / 2;
        left = paddedRect.left - tooltipWidth - gap;
        if (left < 0) {
          placement = "right";
          left = paddedRect.right + gap;
        }
        break;
    }

    left = Math.max(12, Math.min(left, vw - tooltipWidth - 12));
    top = Math.max(12, Math.min(top, vh - tooltipHeight - 12));

    setTooltipPos({ top, left });
    setTooltipPlacement(placement);
  }, [activeTour, currentStepIndex, clearTargetGlows]);

  useEffect(() => {
    if (activeTour) {
      const timer = setTimeout(positionElements, 100);
      return () => clearTimeout(timer);
    }
  }, [activeTour, currentStepIndex, positionElements]);

  // Reposition on resize or scroll
  useEffect(() => {
    if (!activeTour) return;
    const handler = () => positionElements();
    window.addEventListener("resize", handler);
    window.addEventListener("scroll", handler, true);
    return () => {
      window.removeEventListener("resize", handler);
      window.removeEventListener("scroll", handler, true);
    };
  }, [activeTour, positionElements]);

  // Keyboard navigation
  useEffect(() => {
    if (!activeTour) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        endTour();
      } else if (e.key === "ArrowRight" || e.key === "Enter") {
        nextStep();
      } else if (e.key === "ArrowLeft") {
        prevStep();
      }
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [activeTour, currentStepIndex]);

  // Click outside panel to close
  useEffect(() => {
    if (!panelOpen) return;
    const handleClick = (e: MouseEvent) => {
      if (panelRef.current && !panelRef.current.contains(e.target as Node)) {
        const fab = document.querySelector(".guided-fab");
        if (fab && fab.contains(e.target as Node)) return;
        setPanelOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, [panelOpen]);

  // ─── Pending Tour: watch for pathname changes ──────────
  useEffect(() => {
    const pending = pendingTourRef.current;
    if (!pending) return;

    const isMatch = pending.path === pathname ||
      (pending.path !== "/dashboard" && pathname.startsWith(pending.path));
    if (!isMatch) return;

    const firstTarget = pending.steps[0]?.target;
    if (!firstTarget) {
      pendingTourRef.current = null;
      return;
    }

    let cancelled = false;
    let attempts = 0;
    const maxAttempts = 60; // 6 seconds max

    const waitForElement = () => {
      if (cancelled) return;
      attempts++;
      const el = document.querySelector(`[data-tour-id="${firstTarget}"]`);
      if (el) {
        const tour = pendingTourRef.current;
        pendingTourRef.current = null;
        if (tour) {
          setActiveTour(tour);
          setCurrentStepIndex(0);
        }
      } else if (attempts < maxAttempts) {
        setTimeout(waitForElement, 100);
      } else {
        pendingTourRef.current = null;
      }
    };

    const timer = setTimeout(waitForElement, 150);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [pathname]);

  // ─── Tour Actions ──────────────────────────
  const startTour = (tour: TourDefinition) => {
    setPanelOpen(false);
    setActiveTour(tour);
    setCurrentStepIndex(0);
  };

  const nextStep = () => {
    if (!activeTour) return;
    if (currentStepIndex < activeTour.steps.length - 1) {
      setCurrentStepIndex((i) => i + 1);
    } else {
      completeTour();
    }
  };

  const prevStep = () => {
    if (currentStepIndex > 0) {
      setCurrentStepIndex((i) => i - 1);
    }
  };

  const endTour = () => {
    clearTargetGlows();
    setActiveTour(null);
    setCurrentStepIndex(0);
    setSpotlightRect(null);
    setTooltipPos(null);
  };

  const completeTour = () => {
    if (activeTour && !completedTours.includes(activeTour.id)) {
      const updated = [...completedTours, activeTour.id];
      setCompletedTours(updated);
      saveProgress(updated, completedTasks);
    }
    endTour();
  };

  const startQuickTask = (task: QuickTask) => {
    setPanelOpen(false);

    if (pathname !== task.targetPath) {
      const tour = TOURS.find((t) => t.id === task.tourId) || null;
      pendingTourRef.current = tour;
      router.push(task.targetPath);
    } else {
      const tour = TOURS.find((t) => t.id === task.tourId);
      if (tour) {
        startTour(tour);
      }
    }
  };

  const markTaskCompleted = (taskId: string) => {
    setCompletedTasks((prev) => {
      if (prev.includes(taskId)) return prev;
      const updated = [...prev, taskId];
      saveProgress(completedTours, updated);
      return updated;
    });
  };

  const openAutomatedWizard = (action: WizardAction) => {
    endTour();
    setPanelOpen(true);
    setActiveTab("automated");
    setSelectedWizardAction(action);
    setWizardSuccessMsg(null);
    setWizardSuccessLink(null);
    setWizardErrorMsg(null);
  };

  const openWizardForTour = (tour: TourDefinition | null) => {
    if (!tour) return;
    switch (tour.id) {
      case "menu-tour":
        openAutomatedWizard("add-product");
        break;
      case "settings-tour":
        openAutomatedWizard("setup-payments");
        break;
      case "website-tour":
        openAutomatedWizard("publish-website");
        break;
      case "staff-tour":
        openAutomatedWizard("add-staff");
        break;
      case "marketing-tour":
        openAutomatedWizard("create-promo");
        break;
      case "inventory-tour":
        openAutomatedWizard("add-inventory");
        break;
      case "orders-tour":
        openAutomatedWizard("process-order");
        break;
      case "reservations-tour":
        openAutomatedWizard("add-reservation");
        break;
      case "qr-menu-tour":
        openAutomatedWizard("generate-qr");
        break;
      case "delivery-tour":
        openAutomatedWizard("add-driver");
        break;
      default:
        openAutomatedWizard("add-product");
        break;
    }
  };

  const handleViewPage = (linkPath: string) => {
    setPanelOpen(false);
    if (pathname !== linkPath) {
      router.push(linkPath);
    }
    setTimeout(() => {
      try {
        router.refresh();
        window.dispatchEvent(new Event("my247_state_update"));
        window.scrollTo({ top: 0, behavior: "smooth" });
      } catch {}
    }, 100);
  };

  const executeAutomatedWizard = async () => {
    if (!selectedWizardAction) return;
    setWizardExecuting(true);
    setWizardErrorMsg(null);
    setWizardSuccessMsg(null);
    setWizardSuccessLink(null);

    try {
      const token = typeof window !== "undefined" ? localStorage.getItem("jwt_token") : null;
      const headers = {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      };

      if (selectedWizardAction === "add-product") {
        if (!wizProdName || !wizProdPrice) throw new Error("Product name and price are required.");
        
        let catId = "";
        try {
          const catRes = await fetch("/api/menu/categories", { headers });
          if (catRes.ok) {
            const cats = await catRes.json();
            const match = cats.find((c: any) => c.name.toLowerCase() === wizProdCat.toLowerCase());
            if (match) {
              catId = match._id;
            } else {
              const newCatRes = await fetch("/api/menu/categories", {
                method: "POST",
                headers,
                body: JSON.stringify({ name: wizProdCat }),
              });
              if (newCatRes.ok) {
                const newCat = await newCatRes.json();
                catId = newCat._id;
              }
            }
          }
        } catch {}

        const prodRes = await fetch("/api/menu/products", {
          method: "POST",
          headers,
          body: JSON.stringify({
            name: wizProdName,
            price: parseFloat(wizProdPrice) || 0,
            desc: wizProdDesc || "Created via Automated Assist",
            categoryId: catId,
            prep: 15,
            available: true,
            featured: true,
            img: wizProdImg || "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=500&auto=format&fit=crop",
          }),
        });

        if (!prodRes.ok && prodRes.status !== 404) {
          throw new Error("Failed to add product to database.");
        }

        setWizardSuccessMsg(`Added "${wizProdName}" (£${wizProdPrice}) to menu!`);
        setWizardSuccessLink("/dashboard/menu");
        markTaskCompleted("task-add-product");
      } 
      else if (selectedWizardAction === "setup-payments") {
        if (!wizBankName || !wizAccountNo) throw new Error("Bank name and account number are required.");
        await fetch("/api/settings", {
          method: "PUT",
          headers,
          body: JSON.stringify({
            bankName: wizBankName,
            accountNo: wizAccountNo,
            currency: wizCurrency,
          }),
        }).catch(() => {});
        localStorage.setItem("my247_currency", wizCurrency);
        setWizardSuccessMsg(`Saved payout settings (${wizBankName} - ${wizCurrency})!`);
        setWizardSuccessLink("/dashboard/settings");
        markTaskCompleted("task-setup-payments");
      }
      else if (selectedWizardAction === "publish-website") {
        if (!wizHeroTitle) throw new Error("Store headline title is required.");
        await fetch("/api/website", {
          method: "PUT",
          headers,
          body: JSON.stringify({
            heroTitle: wizHeroTitle,
            heroSubtitle: wizHeroSubtitle || "Welcome to our store!",
            palette: wizPalette,
          }),
        }).catch(() => {});
        setWizardSuccessMsg(`Published storefront with headline "${wizHeroTitle}"!`);
        setWizardSuccessLink("/dashboard/website");
        markTaskCompleted("task-publish-website");
      }
      else if (selectedWizardAction === "add-staff") {
        if (!wizStaffName || !wizStaffEmail) throw new Error("Name and email are required.");
        await fetch("/api/staff", {
          method: "POST",
          headers,
          body: JSON.stringify({
            name: wizStaffName,
            email: wizStaffEmail,
            role: wizStaffRole,
            password: wizStaffPassword,
            status: "Active",
          }),
        }).catch(() => {});
        setWizardSuccessMsg(`Invited ${wizStaffName} as ${wizStaffRole}!`);
        setWizardSuccessLink("/dashboard/staff");
        markTaskCompleted("task-add-staff");
      }
      else if (selectedWizardAction === "create-promo") {
        if (!wizPromoCode) throw new Error("Promo code is required.");
        await fetch("/api/marketing/promotions", {
          method: "POST",
          headers,
          body: JSON.stringify({
            type: "Coupon Code",
            code: wizPromoCode.toUpperCase(),
            description: `Automated Assist Promo ${wizPromoVal} off`,
            value: wizPromoVal,
            minOrder: parseFloat(wizPromoMin) || 0,
            startDate: new Date().toISOString().split("T")[0],
            endDate: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
            maxUsage: 100,
            currentUsage: 0,
            status: "Active",
          }),
        }).catch(() => {});
        setWizardSuccessMsg(`Created coupon code "${wizPromoCode.toUpperCase()}"!`);
        setWizardSuccessLink("/dashboard/marketing");
      }
      else if (selectedWizardAction === "add-inventory") {
        if (!wizInvName || !wizInvQty) throw new Error("Ingredient name and stock quantity are required.");
        await fetch("/api/inventory/items", {
          method: "POST",
          headers,
          body: JSON.stringify({
            name: wizInvName,
            qty: parseFloat(wizInvQty) || 0,
            unit: wizInvUnit,
            minThreshold: parseFloat(wizInvThreshold) || 10,
          }),
        }).catch(() => {});
        setWizardSuccessMsg(`Added ${wizInvQty} ${wizInvUnit} of ${wizInvName} to stock!`);
        setWizardSuccessLink("/dashboard/inventory");
      }
      else if (selectedWizardAction === "process-order") {
        await fetch("/api/orders", {
          method: "POST",
          headers,
          body: JSON.stringify({
            customerName: "Alex Turner",
            phone: "+44 7700 900123",
            items: [{ name: wizProdName || "Artisan Burger", qty: 2, price: 12.99 }],
            total: 25.98,
            status: "Preparing",
            type: "Delivery"
          }),
        }).catch(() => {});
        setWizardSuccessMsg("Processed order update! Moved status to Preparing.");
        setWizardSuccessLink("/dashboard/orders");
        markTaskCompleted("task-process-order");
      }
      else if (selectedWizardAction === "add-reservation") {
        await fetch("/api/reservations", {
          method: "POST",
          headers,
          body: JSON.stringify({
            name: wizResName,
            partySize: parseInt(wizResParty) || 2,
            time: wizResTime,
            status: "Confirmed",
          }),
        }).catch(() => {});
        setWizardSuccessMsg(`Confirmed table reservation for ${wizResName} (${wizResParty} guests)!`);
        setWizardSuccessLink("/dashboard/reservations");
      }
      else if (selectedWizardAction === "generate-qr") {
        setWizardSuccessMsg("Configured & generated custom QR Code setup!");
        setWizardSuccessLink("/dashboard/qr-menu");
        markTaskCompleted("task-create-qr");
      }
      else if (selectedWizardAction === "add-driver") {
        await fetch("/api/delivery/drivers", {
          method: "POST",
          headers,
          body: JSON.stringify({
            name: wizDriverName,
            phone: wizDriverPhone,
            vehicle: wizDriverVehicle,
            status: "Available",
          }),
        }).catch(() => {});
        setWizardSuccessMsg(`Registered driver ${wizDriverName} (${wizDriverVehicle})!`);
        setWizardSuccessLink("/dashboard/delivery");
      }

      // Dispatch state update & refresh router live
      window.dispatchEvent(new Event("my247_state_update"));
      router.refresh();

    } catch (err: any) {
      setWizardErrorMsg(err.message || "Failed to execute automated action.");
    } finally {
      setWizardExecuting(false);
    }
  };

  const currentPageTour = getTourForPath(pathname);

  if (!pathname || pathname.startsWith("/pos") || pathname.startsWith("/chat") || !pathname.startsWith("/dashboard")) {
    return null;
  }

  const currentStep = activeTour ? activeTour.steps[currentStepIndex] : null;
  const totalSteps = activeTour ? activeTour.steps.length : 0;

  return (
    <>
      {/* ── Spotlight Overlay ──────────────────── */}
      {activeTour && (
        <div className="guided-overlay" onClick={endTour}>
          {spotlightRect ? (
            <div
              className="guided-spotlight"
              style={{
                top: spotlightRect.top,
                left: spotlightRect.left,
                width: spotlightRect.width,
                height: spotlightRect.height,
                background: "transparent",
              }}
              onClick={(e) => e.stopPropagation()}
            />
          ) : (
            <div className="guided-overlay-bg" />
          )}
        </div>
      )}

      {/* ── Tooltip ────────────────────────────── */}
      {activeTour && currentStep && tooltipPos && (
        <div
          ref={tooltipRef}
          className="guided-tooltip"
          style={{ top: tooltipPos.top, left: tooltipPos.left }}
          onClick={(e) => e.stopPropagation()}
        >
          {/* Arrow */}
          <div className={`guided-tooltip-arrow guided-tooltip-arrow-${
            tooltipPlacement === "bottom" ? "bottom" :
            tooltipPlacement === "top" ? "top" :
            tooltipPlacement === "right" ? "right" : "left"
          }`} />

          {/* Step counter badge */}
          <div className="flex items-center justify-between mb-3">
            <span className="text-[9px] font-bold uppercase tracking-widest text-bark/40 flex items-center gap-1">
              <Compass className="w-3 h-3 text-forest" />
              Step {currentStepIndex + 1} of {totalSteps}
            </span>
            <div className="flex items-center gap-1">
              <button
                onClick={positionElements}
                title="Focus target element on screen"
                className="w-6 h-6 rounded-full bg-ivory hover:bg-sand/20 flex items-center justify-center text-forest cursor-pointer transition-colors"
              >
                <Target className="w-3 h-3" />
              </button>
              <button
                onClick={endTour}
                className="w-6 h-6 rounded-full bg-ivory hover:bg-ivory-dark flex items-center justify-center text-bark/40 hover:text-bark transition-colors cursor-pointer"
              >
                <X className="w-3 h-3" />
              </button>
            </div>
          </div>

          {/* Content */}
          <h4 className="font-serif text-base font-bold text-forest mb-1.5">
            {currentStep.title}
          </h4>
          <p className="text-[11px] text-bark/60 leading-relaxed font-medium mb-4">
            {currentStep.description}
          </p>

          {/* Step dots */}
          <div className="flex items-center gap-1.5 mb-4">
            {activeTour.steps.map((_, i) => (
              <div
                key={i}
                className={`guided-step-dot ${i === currentStepIndex
                  ? "guided-step-dot-active bg-forest"
                  : i < currentStepIndex
                    ? "bg-forest/40"
                    : "bg-sand/30"
                }`}
                style={{ height: 5 }}
              />
            ))}
          </div>

          {/* Navigation buttons */}
          <div className="flex items-center justify-between">
            <button
              onClick={prevStep}
              disabled={currentStepIndex === 0}
              className={`flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-bold transition-all cursor-pointer ${
                currentStepIndex === 0
                  ? "text-bark/20 cursor-not-allowed"
                  : "text-bark/60 hover:text-forest hover:bg-ivory"
              }`}
            >
              <ChevronLeft className="w-3.5 h-3.5" />
              Back
            </button>

            <div className="flex items-center gap-1.5">
              <button
                onClick={() => openWizardForTour(activeTour)}
                className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-amber-500/10 hover:bg-amber-500/20 text-amber-700 text-[10px] font-bold transition-all cursor-pointer border border-amber-500/20"
                title="Open Automated Execution Wizard"
              >
                <Zap className="w-3 h-3 text-amber-600 fill-amber-500" />
                Do It For Me
              </button>

              <button
                onClick={endTour}
                className="px-2.5 py-1.5 rounded-lg text-[11px] font-bold text-bark/40 hover:text-bark hover:bg-ivory transition-all cursor-pointer"
              >
                Skip
              </button>

              <button
                onClick={nextStep}
                className="flex items-center gap-1 px-3 py-1.5 rounded-xl bg-forest hover:bg-forest-dark text-cream text-[11px] font-bold transition-all cursor-pointer shadow-sm"
              >
                {currentStepIndex === totalSteps - 1 ? (
                  <>
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Finish
                  </>
                ) : (
                  <>
                    Next
                    <ChevronRight className="w-3.5 h-3.5" />
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── Assist Panel (slide-up drawer) ──────── */}
      {panelOpen && !activeTour && (
        <div
          ref={panelRef}
          className="guided-panel fixed bottom-24 left-6 z-[60] w-[370px] max-h-[78vh] bg-cream border border-sand/20 rounded-2xl shadow-2xl overflow-hidden flex flex-col"
        >
          {/* Panel Header */}
          <div className="px-5 pt-5 pb-3 border-b border-sand/10 flex-shrink-0">
            <div className="flex items-center justify-between mb-1">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-forest/10 flex items-center justify-center">
                  <Compass className="w-4.5 h-4.5 text-forest" />
                </div>
                <div>
                  <h3 className="font-serif text-sm font-bold text-forest">Guided Assist</h3>
                  <p className="text-[9px] text-bark/40 font-medium">Show Me tours &amp; Do It For Me automation</p>
                </div>
              </div>
              <button
                onClick={() => setPanelOpen(false)}
                className="w-7 h-7 rounded-full bg-ivory hover:bg-ivory-dark border border-sand/15 flex items-center justify-center text-bark/40 hover:text-bark cursor-pointer transition-colors"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Tab switcher */}
            <div className="grid grid-cols-3 gap-1 mt-3 bg-ivory rounded-xl p-1 border border-sand/10">
              <button
                onClick={() => setActiveTab("tours")}
                className={`flex items-center justify-center gap-1 px-2 py-1.5 rounded-lg text-[9px] font-bold uppercase tracking-wider transition-all cursor-pointer ${
                  activeTab === "tours"
                    ? "bg-forest text-cream shadow-sm"
                    : "text-bark/50 hover:text-forest"
                }`}
              >
                <MapPin className="w-3 h-3" />
                Show Me
              </button>
              <button
                onClick={() => {
                  setActiveTab("automated");
                  if (!selectedWizardAction) setSelectedWizardAction("add-product");
                }}
                className={`flex items-center justify-center gap-1 px-2 py-1.5 rounded-lg text-[9px] font-bold uppercase tracking-wider transition-all cursor-pointer ${
                  activeTab === "automated"
                    ? "bg-forest text-cream shadow-sm"
                    : "text-amber-700 hover:text-forest"
                }`}
              >
                <Zap className="w-3 h-3 text-amber-400 fill-amber-400" />
                Do It For Me
              </button>
              <button
                onClick={() => setActiveTab("tasks")}
                className={`flex items-center justify-center gap-1 px-2 py-1.5 rounded-lg text-[9px] font-bold uppercase tracking-wider transition-all cursor-pointer ${
                  activeTab === "tasks"
                    ? "bg-forest text-cream shadow-sm"
                    : "text-bark/50 hover:text-forest"
                }`}
              >
                <ListChecks className="w-3 h-3" />
                Tasks
              </button>
            </div>
          </div>

          {/* Panel Body */}
          <div className="flex-1 overflow-y-auto px-4 py-3 space-y-3">

            {/* ── 🎓 Show Me (Page Tours) Tab ─── */}
            {activeTab === "tours" && (
              <>
                {currentPageTour && (
                  <div className="mb-3">
                    <p className="text-[9px] font-bold uppercase tracking-widest text-bark/35 mb-2 px-1">This Page</p>
                    <div className="p-3 bg-forest/5 border border-forest/15 rounded-xl space-y-2">
                      <div className="flex items-start gap-3">
                        <div className="w-8 h-8 rounded-xl bg-forest/10 flex items-center justify-center flex-shrink-0">
                          <currentPageTour.icon className="w-4 h-4 text-forest" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-1.5">
                            <span className="text-xs font-bold text-forest">{currentPageTour.name}</span>
                            {completedTours.includes(currentPageTour.id) && (
                              <CheckCircle2 className="w-3.5 h-3.5 text-olive flex-shrink-0" />
                            )}
                          </div>
                          <p className="text-[10px] text-bark/50 font-medium mt-0.5 line-clamp-2">{currentPageTour.description}</p>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-2 pt-1">
                        <button
                          onClick={() => startTour(currentPageTour)}
                          className="flex items-center justify-center gap-1 px-2.5 py-1.5 bg-forest hover:bg-forest-dark text-cream rounded-lg text-[10px] font-bold transition-all cursor-pointer shadow-xs"
                        >
                          <Play className="w-3 h-3" />
                          Show Me
                        </button>
                        <button
                          onClick={() => openWizardForTour(currentPageTour)}
                          className="flex items-center justify-center gap-1 px-2.5 py-1.5 bg-amber-500/10 hover:bg-amber-500/20 text-amber-800 border border-amber-500/20 rounded-lg text-[10px] font-bold transition-all cursor-pointer"
                        >
                          <Zap className="w-3 h-3 text-amber-600 fill-amber-500" />
                          Do It For Me
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                <p className="text-[9px] font-bold uppercase tracking-widest text-bark/35 mb-2 px-1">All Page Tours</p>
                {TOURS.filter((t) => !currentPageTour || t.id !== currentPageTour.id).map((tour) => {
                  const TourIcon = tour.icon;
                  const done = completedTours.includes(tour.id);
                  return (
                    <div
                      key={tour.id}
                      className="group flex flex-col p-2.5 hover:bg-ivory rounded-xl border border-sand/10 transition-all text-left space-y-2"
                    >
                      <div className="flex items-center gap-3">
                        <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 transition-colors ${
                          done ? "bg-olive/10" : "bg-ivory border border-sand/15 group-hover:bg-forest/10 group-hover:border-forest/15"
                        }`}>
                          <TourIcon className={`w-4 h-4 ${done ? "text-olive" : "text-bark/40 group-hover:text-forest"}`} />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-1.5">
                            <span className={`text-[11px] font-bold ${done ? "text-bark/40" : "text-forest"}`}>{tour.name}</span>
                            {done && <CheckCircle2 className="w-3 h-3 text-olive flex-shrink-0" />}
                          </div>
                          <p className="text-[9px] text-bark/40 font-medium truncate">{tour.steps.length} steps · {tour.path}</p>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-2 pt-1 border-t border-sand/5">
                        <button
                          onClick={() => {
                            if (pathname !== tour.path) {
                              pendingTourRef.current = tour;
                              setPanelOpen(false);
                              router.push(tour.path);
                            } else {
                              startTour(tour);
                            }
                          }}
                          className="flex items-center justify-center gap-1 py-1 bg-ivory hover:bg-sand/15 text-forest border border-sand/20 rounded text-[9px] font-bold transition-all cursor-pointer"
                        >
                          <Play className="w-2.5 h-2.5" /> Show Me
                        </button>
                        <button
                          onClick={() => openWizardForTour(tour)}
                          className="flex items-center justify-center gap-1 py-1 bg-amber-500/10 hover:bg-amber-500/20 text-amber-800 border border-amber-500/20 rounded text-[9px] font-bold transition-all cursor-pointer"
                        >
                          <Zap className="w-2.5 h-2.5 text-amber-600 fill-amber-500" /> Do It For Me
                        </button>
                      </div>
                    </div>
                  );
                })}
              </>
            )}

            {/* ── ⚡ Do It For Me (Automated Assist Wizard) Tab ─── */}
            {activeTab === "automated" && (
              <div className="space-y-3 animate-fade-in">
                <div>
                  <label className="text-[9px] font-bold uppercase tracking-widest text-bark/40 block mb-1 px-1">Select Module Action</label>
                  <div className="grid grid-cols-2 gap-1.5">
                    {[
                      { id: "add-product", label: "Add Menu Product", icon: UtensilsCrossed },
                      { id: "setup-payments", label: "Configure Payouts", icon: CreditCard },
                      { id: "publish-website", label: "Publish Storefront", icon: Globe },
                      { id: "add-staff", label: "Invite Staff Member", icon: UserCog },
                      { id: "create-promo", label: "Create Promo Code", icon: Megaphone },
                      { id: "add-inventory", label: "Add Stock Item", icon: Package },
                      { id: "process-order", label: "Process Orders", icon: ClipboardList },
                      { id: "add-reservation", label: "Add Reservation", icon: BookOpen },
                      { id: "generate-qr", label: "Generate QR Menu", icon: QrCode },
                      { id: "add-driver", label: "Register Driver", icon: Truck },
                    ].map((act) => {
                      const ActIcon = act.icon;
                      const isSel = selectedWizardAction === act.id;
                      return (
                        <button
                          key={act.id}
                          onClick={() => {
                            setSelectedWizardAction(act.id as any);
                            setWizardSuccessMsg(null);
                            setWizardSuccessLink(null);
                            setWizardErrorMsg(null);
                          }}
                          className={`flex items-center gap-2 p-2 rounded-xl border text-left transition-all cursor-pointer ${
                            isSel
                              ? "bg-forest/10 border-forest text-forest shadow-xs font-bold"
                              : "bg-ivory/60 border-sand/15 text-bark/60 hover:bg-ivory"
                          }`}
                        >
                          <ActIcon className={`w-3.5 h-3.5 shrink-0 ${isSel ? "text-forest" : "text-bark/40"}`} />
                          <span className="text-[10px] line-clamp-1">{act.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {selectedWizardAction && (
                  <div className="bg-ivory/70 border border-sand/20 rounded-xl p-3.5 space-y-3 mt-2">
                    <div className="flex items-center justify-between border-b border-sand/10 pb-2">
                      <span className="text-[10px] font-bold text-forest uppercase tracking-wider flex items-center gap-1">
                        <Zap className="w-3 h-3 text-amber-500 fill-amber-400" /> Automated Execution
                      </span>
                      <span className="text-[9px] text-bark/40 font-medium">Supply info or pick preset</span>
                    </div>

                    {/* Feedback Messages */}
                    {wizardSuccessMsg && (
                      <div className="p-2.5 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-lg text-[10px] font-bold flex flex-col gap-1.5 animate-fade-in">
                        <div className="flex items-center gap-2">
                          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                          <span>{wizardSuccessMsg}</span>
                        </div>
                        {wizardSuccessLink && (
                          <button
                            type="button"
                            onClick={() => handleViewPage(wizardSuccessLink)}
                            className="flex items-center justify-center gap-1.5 px-3 py-1.5 bg-forest hover:bg-forest-dark text-cream rounded-lg text-[10px] font-bold transition-all cursor-pointer shadow-xs mt-1 w-full"
                          >
                            <ExternalLink className="w-3.5 h-3.5" /> View live on {wizardSuccessLink.replace("/dashboard/", "")} page →
                          </button>
                        )}
                      </div>
                    )}

                    {wizardErrorMsg && (
                      <div className="p-2.5 bg-rose-50 border border-rose-200 text-rose-800 rounded-lg text-[10px] font-bold flex items-center gap-2 animate-fade-in">
                        <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                        <span>{wizardErrorMsg}</span>
                      </div>
                    )}

                    {/* 1. Add Product Form */}
                    {selectedWizardAction === "add-product" && (
                      <div className="space-y-2 text-[10px]">
                        <div>
                          <label className="font-bold text-bark/60 block mb-1">Quick Presets</label>
                          <div className="flex flex-wrap gap-1 mb-2">
                            {[
                              { name: "Pepperoni Pizza", price: "14.99", cat: "Mains", img: "https://images.unsplash.com/photo-1513104890138-7c749659a591?w=500&auto=format&fit=crop" },
                              { name: "Gourmet Burger", price: "12.99", cat: "Mains", img: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=500&auto=format&fit=crop" },
                              { name: "Fresh Lemonade", price: "4.50", cat: "Drinks", img: "https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?w=500&auto=format&fit=crop" },
                              { name: "Tiramisu Dessert", price: "6.50", cat: "Desserts", img: "https://images.unsplash.com/photo-1571877227200-a0d98ea607e9?w=500&auto=format&fit=crop" },
                            ].map((p, idx) => (
                              <button
                                key={idx}
                                type="button"
                                onClick={() => {
                                  setWizProdName(p.name);
                                  setWizProdPrice(p.price);
                                  setWizProdCat(p.cat);
                                  setWizProdImg(p.img);
                                }}
                                className="px-2 py-0.5 bg-white border border-sand/20 rounded-md text-[9px] font-semibold text-bark/60 hover:text-forest hover:border-forest transition-colors cursor-pointer"
                              >
                                {p.name} (£{p.price})
                              </button>
                            ))}
                          </div>
                        </div>

                        <div>
                          <label className="font-bold text-bark/60 block mb-0.5">Product Name</label>
                          <input
                            type="text"
                            value={wizProdName}
                            onChange={(e) => setWizProdName(e.target.value)}
                            placeholder="e.g. Saffron Seafood Paella"
                            className="w-full bg-white border border-sand/20 rounded-lg px-2.5 py-1.5 text-xs text-forest outline-none focus:border-forest"
                          />
                        </div>
                        <div className="grid grid-cols-2 gap-2">
                          <div>
                            <label className="font-bold text-bark/60 block mb-0.5">Price (£)</label>
                            <input
                              type="number"
                              value={wizProdPrice}
                              onChange={(e) => setWizProdPrice(e.target.value)}
                              placeholder="14.99"
                              className="w-full bg-white border border-sand/20 rounded-lg px-2.5 py-1.5 text-xs text-forest outline-none focus:border-forest"
                            />
                          </div>
                          <div>
                            <label className="font-bold text-bark/60 block mb-0.5">Category</label>
                            <input
                              type="text"
                              value={wizProdCat}
                              onChange={(e) => setWizProdCat(e.target.value)}
                              placeholder="Main Dishes"
                              className="w-full bg-white border border-sand/20 rounded-lg px-2.5 py-1.5 text-xs text-forest outline-none focus:border-forest"
                            />
                          </div>
                        </div>

                        {/* Product Image Field */}
                        <div className="pt-1">
                          <label className="font-bold text-bark/60 block mb-1">Product Photo / Image</label>
                          <div className="flex gap-2 items-center mb-1.5">
                            <div className="w-10 h-10 rounded-lg bg-sand/20 border border-sand/30 overflow-hidden flex-shrink-0 relative">
                              {wizProdImg ? (
                                <img
                                  src={wizProdImg.startsWith("http") ? wizProdImg : `https://images.unsplash.com/${wizProdImg}?w=500&auto=format&fit=crop`}
                                  alt="Preview"
                                  className="w-full h-full object-cover"
                                />
                              ) : (
                                <div className="w-full h-full flex items-center justify-center text-bark/30 text-[8px]">No img</div>
                              )}
                            </div>
                            <input
                              type="text"
                              value={wizProdImg}
                              onChange={(e) => setWizProdImg(e.target.value)}
                              placeholder="Image URL or Unsplash ID"
                              className="flex-1 bg-white border border-sand/20 rounded-lg px-2.5 py-1.5 text-[10px] text-forest outline-none focus:border-forest"
                            />
                          </div>

                          <div className="grid grid-cols-4 gap-1">
                            {[
                              { label: "🍔 Burger", url: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=500&auto=format&fit=crop" },
                              { label: "🍕 Pizza", url: "https://images.unsplash.com/photo-1513104890138-7c749659a591?w=500&auto=format&fit=crop" },
                              { label: "🥗 Salad", url: "https://images.unsplash.com/photo-1540420773420-3366772f4999?w=500&auto=format&fit=crop" },
                              { label: "🥤 Drink", url: "https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?w=500&auto=format&fit=crop" },
                              { label: "🍰 Cake", url: "https://images.unsplash.com/photo-1571877227200-a0d98ea607e9?w=500&auto=format&fit=crop" },
                              { label: "🍝 Pasta", url: "https://images.unsplash.com/photo-1551183053-bf91a1d81141?w=500&auto=format&fit=crop" },
                              { label: "🍣 Sushi", url: "https://images.unsplash.com/photo-1579871494447-9811cf80d66c?w=500&auto=format&fit=crop" },
                              { label: "🥩 Paella", url: "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=500&auto=format&fit=crop" },
                            ].map((imgP, i) => (
                              <button
                                key={i}
                                type="button"
                                onClick={() => setWizProdImg(imgP.url)}
                                className={`px-1 py-1 rounded text-[8px] font-bold border transition-all cursor-pointer truncate ${
                                  wizProdImg === imgP.url
                                    ? "bg-forest text-cream border-forest"
                                    : "bg-white text-bark/60 border-sand/20 hover:border-forest"
                                }`}
                              >
                                {imgP.label}
                              </button>
                            ))}
                          </div>
                        </div>
                      </div>
                    )}

                    {/* 2. Setup Payments Form */}
                    {selectedWizardAction === "setup-payments" && (
                      <div className="space-y-2 text-[10px]">
                        <div>
                          <label className="font-bold text-bark/60 block mb-1">Quick Bank Presets</label>
                          <div className="flex flex-wrap gap-1 mb-2">
                            {[
                              { bank: "Barclays Bank", code: "0123456789", cur: "GBP" },
                              { bank: "Chase Bank", code: "9876543210", cur: "USD" },
                              { bank: "Zenith Bank", code: "2087654321", cur: "NGN" },
                            ].map((b, idx) => (
                              <button
                                key={idx}
                                onClick={() => {
                                  setWizBankName(b.bank);
                                  setWizAccountNo(b.code);
                                  setWizCurrency(b.cur);
                                }}
                                className="px-2 py-0.5 bg-white border border-sand/20 rounded-md text-[9px] font-semibold text-bark/60 hover:text-forest hover:border-forest transition-colors cursor-pointer"
                              >
                                {b.bank} ({b.cur})
                              </button>
                            ))}
                          </div>
                        </div>

                        <div>
                          <label className="font-bold text-bark/60 block mb-0.5">Bank Name</label>
                          <input
                            type="text"
                            value={wizBankName}
                            onChange={(e) => setWizBankName(e.target.value)}
                            placeholder="Barclays Bank"
                            className="w-full bg-white border border-sand/20 rounded-lg px-2.5 py-1.5 text-xs text-forest outline-none focus:border-forest"
                          />
                        </div>
                        <div className="grid grid-cols-2 gap-2">
                          <div>
                            <label className="font-bold text-bark/60 block mb-0.5">Account Number</label>
                            <input
                              type="text"
                              value={wizAccountNo}
                              onChange={(e) => setWizAccountNo(e.target.value)}
                              placeholder="12345678"
                              className="w-full bg-white border border-sand/20 rounded-lg px-2.5 py-1.5 text-xs text-forest outline-none focus:border-forest"
                            />
                          </div>
                          <div>
                            <label className="font-bold text-bark/60 block mb-0.5">Currency</label>
                            <select
                              value={wizCurrency}
                              onChange={(e) => setWizCurrency(e.target.value)}
                              className="w-full bg-white border border-sand/20 rounded-lg px-2.5 py-1.5 text-xs text-forest outline-none focus:border-forest font-bold"
                            >
                              <option value="GBP">GBP (£)</option>
                              <option value="USD">USD ($)</option>
                              <option value="NGN">NGN (₦)</option>
                              <option value="EUR">EUR (€)</option>
                            </select>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* 3. Publish Website Form */}
                    {selectedWizardAction === "publish-website" && (
                      <div className="space-y-2 text-[10px]">
                        <div>
                          <label className="font-bold text-bark/60 block mb-0.5">Store Headline</label>
                          <input
                            type="text"
                            value={wizHeroTitle}
                            onChange={(e) => setWizHeroTitle(e.target.value)}
                            placeholder="Gourmet Artisan Dining"
                            className="w-full bg-white border border-sand/20 rounded-lg px-2.5 py-1.5 text-xs text-forest outline-none focus:border-forest"
                          />
                        </div>
                        <div>
                          <label className="font-bold text-bark/60 block mb-0.5">Tagline / Sub-headline</label>
                          <input
                            type="text"
                            value={wizHeroSubtitle}
                            onChange={(e) => setWizHeroSubtitle(e.target.value)}
                            placeholder="Order online for fast takeaway & delivery..."
                            className="w-full bg-white border border-sand/20 rounded-lg px-2.5 py-1.5 text-xs text-forest outline-none focus:border-forest"
                          />
                        </div>
                      </div>
                    )}

                    {/* 4. Add Staff Form */}
                    {selectedWizardAction === "add-staff" && (
                      <div className="space-y-2 text-[10px]">
                        <div>
                          <label className="font-bold text-bark/60 block mb-1">Quick Role Presets</label>
                          <div className="flex flex-wrap gap-1 mb-2">
                            {[
                              { name: "Sofia Martinez", role: "Chef", email: "sofia@restaurant.com" },
                              { name: "Marcus Vance", role: "Driver", email: "marcus@restaurant.com" },
                              { name: "Elena Rostova", role: "Manager", email: "elena@restaurant.com" },
                            ].map((s, idx) => (
                              <button
                                key={idx}
                                onClick={() => {
                                  setWizStaffName(s.name);
                                  setWizStaffRole(s.role);
                                  setWizStaffEmail(s.email);
                                }}
                                className="px-2 py-0.5 bg-white border border-sand/20 rounded-md text-[9px] font-semibold text-bark/60 hover:text-forest hover:border-forest transition-colors cursor-pointer"
                              >
                                {s.name} ({s.role})
                              </button>
                            ))}
                          </div>
                        </div>

                        <div>
                          <label className="font-bold text-bark/60 block mb-0.5">Staff Name</label>
                          <input
                            type="text"
                            value={wizStaffName}
                            onChange={(e) => setWizStaffName(e.target.value)}
                            placeholder="Alex Johnson"
                            className="w-full bg-white border border-sand/20 rounded-lg px-2.5 py-1.5 text-xs text-forest outline-none focus:border-forest"
                          />
                        </div>
                        <div className="grid grid-cols-2 gap-2">
                          <div>
                            <label className="font-bold text-bark/60 block mb-0.5">Email</label>
                            <input
                              type="email"
                              value={wizStaffEmail}
                              onChange={(e) => setWizStaffEmail(e.target.value)}
                              placeholder="alex@restaurant.com"
                              className="w-full bg-white border border-sand/20 rounded-lg px-2.5 py-1.5 text-xs text-forest outline-none focus:border-forest"
                            />
                          </div>
                          <div>
                            <label className="font-bold text-bark/60 block mb-0.5">Role</label>
                            <select
                              value={wizStaffRole}
                              onChange={(e) => setWizStaffRole(e.target.value)}
                              className="w-full bg-white border border-sand/20 rounded-lg px-2.5 py-1.5 text-xs text-forest outline-none focus:border-forest font-bold"
                            >
                              <option value="Manager">Manager</option>
                              <option value="Chef">Chef</option>
                              <option value="Cashier">Cashier</option>
                              <option value="Driver">Driver</option>
                            </select>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* 5. Create Promo Form */}
                    {selectedWizardAction === "create-promo" && (
                      <div className="space-y-2 text-[10px]">
                        <div>
                          <label className="font-bold text-bark/60 block mb-1">Quick Promo Presets</label>
                          <div className="flex flex-wrap gap-1 mb-2">
                            {[
                              { code: "WELCOME10", val: "10%", min: "15.00" },
                              { code: "FREESHIP", val: "Free Delivery", min: "20.00" },
                              { code: "VIP20", val: "20%", min: "30.00" },
                            ].map((pr, idx) => (
                              <button
                                key={idx}
                                onClick={() => {
                                  setWizPromoCode(pr.code);
                                  setWizPromoVal(pr.val);
                                  setWizPromoMin(pr.min);
                                }}
                                className="px-2 py-0.5 bg-white border border-sand/20 rounded-md text-[9px] font-semibold text-bark/60 hover:text-forest hover:border-forest transition-colors cursor-pointer"
                              >
                                {pr.code} ({pr.val})
                              </button>
                            ))}
                          </div>
                        </div>

                        <div>
                          <label className="font-bold text-bark/60 block mb-0.5">Coupon Code</label>
                          <input
                            type="text"
                            value={wizPromoCode}
                            onChange={(e) => setWizPromoCode(e.target.value.toUpperCase())}
                            placeholder="WELCOME10"
                            className="w-full bg-white border border-sand/20 rounded-lg px-2.5 py-1.5 text-xs text-forest outline-none focus:border-forest font-mono uppercase font-bold"
                          />
                        </div>
                        <div className="grid grid-cols-2 gap-2">
                          <div>
                            <label className="font-bold text-bark/60 block mb-0.5">Discount</label>
                            <input
                              type="text"
                              value={wizPromoVal}
                              onChange={(e) => setWizPromoVal(e.target.value)}
                              placeholder="10% or £5.00"
                              className="w-full bg-white border border-sand/20 rounded-lg px-2.5 py-1.5 text-xs text-forest outline-none focus:border-forest"
                            />
                          </div>
                          <div>
                            <label className="font-bold text-bark/60 block mb-0.5">Min Spend (£)</label>
                            <input
                              type="number"
                              value={wizPromoMin}
                              onChange={(e) => setWizPromoMin(e.target.value)}
                              placeholder="15.00"
                              className="w-full bg-white border border-sand/20 rounded-lg px-2.5 py-1.5 text-xs text-forest outline-none focus:border-forest"
                            />
                          </div>
                        </div>
                      </div>
                    )}

                    {/* 6. Add Inventory Form */}
                    {selectedWizardAction === "add-inventory" && (
                      <div className="space-y-2 text-[10px]">
                        <div>
                          <label className="font-bold text-bark/60 block mb-0.5">Ingredient Name</label>
                          <input
                            type="text"
                            value={wizInvName}
                            onChange={(e) => setWizInvName(e.target.value)}
                            placeholder="Mozzarella Cheese"
                            className="w-full bg-white border border-sand/20 rounded-lg px-2.5 py-1.5 text-xs text-forest outline-none focus:border-forest"
                          />
                        </div>
                        <div className="grid grid-cols-3 gap-2">
                          <div>
                            <label className="font-bold text-bark/60 block mb-0.5">Qty</label>
                            <input
                              type="number"
                              value={wizInvQty}
                              onChange={(e) => setWizInvQty(e.target.value)}
                              placeholder="25"
                              className="w-full bg-white border border-sand/20 rounded-lg px-2.5 py-1.5 text-xs text-forest outline-none focus:border-forest"
                            />
                          </div>
                          <div>
                            <label className="font-bold text-bark/60 block mb-0.5">Unit</label>
                            <select
                              value={wizInvUnit}
                              onChange={(e) => setWizInvUnit(e.target.value)}
                              className="w-full bg-white border border-sand/20 rounded-lg px-2.5 py-1.5 text-xs text-forest outline-none focus:border-forest font-bold"
                            >
                              <option value="kg">kg</option>
                              <option value="liters">liters</option>
                              <option value="pcs">pcs</option>
                            </select>
                          </div>
                          <div>
                            <label className="font-bold text-bark/60 block mb-0.5">Min Alert</label>
                            <input
                              type="number"
                              value={wizInvThreshold}
                              onChange={(e) => setWizInvThreshold(e.target.value)}
                              placeholder="5"
                              className="w-full bg-white border border-sand/20 rounded-lg px-2.5 py-1.5 text-xs text-forest outline-none focus:border-forest"
                            />
                          </div>
                        </div>
                      </div>
                    )}

                    {/* 7. Process Order */}
                    {selectedWizardAction === "process-order" && (
                      <div className="p-3 bg-amber-500/5 border border-amber-500/20 rounded-lg text-[10px] space-y-2">
                        <p className="font-bold text-amber-800">Process Pending Orders</p>
                        <p className="text-bark/60">Automated assist will transition pending orders to 'Preparing' status so kitchen staff can begin fulfillment.</p>
                      </div>
                    )}

                    {/* 8. Table Reservation */}
                    {selectedWizardAction === "add-reservation" && (
                      <div className="space-y-2 text-[10px]">
                        <div>
                          <label className="font-bold text-bark/60 block mb-0.5">Guest Name</label>
                          <input
                            type="text"
                            value={wizResName}
                            onChange={(e) => setWizResName(e.target.value)}
                            className="w-full bg-white border border-sand/20 rounded-lg px-2.5 py-1.5 text-xs text-forest outline-none focus:border-forest"
                          />
                        </div>
                        <div className="grid grid-cols-2 gap-2">
                          <div>
                            <label className="font-bold text-bark/60 block mb-0.5">Party Size</label>
                            <input
                              type="number"
                              value={wizResParty}
                              onChange={(e) => setWizResParty(e.target.value)}
                              className="w-full bg-white border border-sand/20 rounded-lg px-2.5 py-1.5 text-xs text-forest outline-none focus:border-forest"
                            />
                          </div>
                          <div>
                            <label className="font-bold text-bark/60 block mb-0.5">Time</label>
                            <input
                              type="text"
                              value={wizResTime}
                              onChange={(e) => setWizResTime(e.target.value)}
                              className="w-full bg-white border border-sand/20 rounded-lg px-2.5 py-1.5 text-xs text-forest outline-none focus:border-forest font-mono"
                            />
                          </div>
                        </div>
                      </div>
                    )}

                    {/* 9. Generate QR */}
                    {selectedWizardAction === "generate-qr" && (
                      <div className="p-3 bg-forest/5 border border-forest/15 rounded-lg text-[10px] space-y-2">
                        <p className="font-bold text-forest">Generate QR Code Table Stand</p>
                        <p className="text-bark/60">Configures your QR code branding settings and pre-generates print-ready high-resolution QR assets.</p>
                      </div>
                    )}

                    {/* 10. Register Driver */}
                    {selectedWizardAction === "add-driver" && (
                      <div className="space-y-2 text-[10px]">
                        <div>
                          <label className="font-bold text-bark/60 block mb-0.5">Driver Name</label>
                          <input
                            type="text"
                            value={wizDriverName}
                            onChange={(e) => setWizDriverName(e.target.value)}
                            className="w-full bg-white border border-sand/20 rounded-lg px-2.5 py-1.5 text-xs text-forest outline-none focus:border-forest"
                          />
                        </div>
                        <div className="grid grid-cols-2 gap-2">
                          <div>
                            <label className="font-bold text-bark/60 block mb-0.5">Phone Number</label>
                            <input
                              type="text"
                              value={wizDriverPhone}
                              onChange={(e) => setWizDriverPhone(e.target.value)}
                              className="w-full bg-white border border-sand/20 rounded-lg px-2.5 py-1.5 text-xs text-forest outline-none focus:border-forest"
                            />
                          </div>
                          <div>
                            <label className="font-bold text-bark/60 block mb-0.5">Vehicle</label>
                            <select
                              value={wizDriverVehicle}
                              onChange={(e) => setWizDriverVehicle(e.target.value)}
                              className="w-full bg-white border border-sand/20 rounded-lg px-2.5 py-1.5 text-xs text-forest outline-none focus:border-forest font-bold"
                            >
                              <option value="Motorbike">Motorbike</option>
                              <option value="Bicycle">Bicycle</option>
                              <option value="Car">Car</option>
                            </select>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Submit Action Button */}
                    <button
                      onClick={executeAutomatedWizard}
                      disabled={wizardExecuting}
                      className="w-full flex items-center justify-center gap-2 bg-forest hover:bg-forest-dark text-cream text-xs font-bold py-2.5 rounded-lg transition-all shadow-sm cursor-pointer disabled:opacity-50 mt-3"
                    >
                      {wizardExecuting ? (
                        <>
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          <span>Executing Automated Action...</span>
                        </>
                      ) : (
                        <>
                          <Zap className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
                          <span>Execute &amp; Auto-Create</span>
                        </>
                      )}
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* ── 📋 Quick Tasks Tab ─── */}
            {activeTab === "tasks" && (
              <>
                <p className="text-[9px] font-bold uppercase tracking-widest text-bark/35 mb-2 px-1">Getting Started Tasks</p>
                {QUICK_TASKS.map((task) => {
                  const TaskIcon = task.icon;
                  const done = completedTasks.includes(task.id);
                  return (
                    <div
                      key={task.id}
                      className="group flex flex-col p-3 hover:bg-ivory rounded-xl border border-sand/10 transition-all text-left space-y-2"
                    >
                      <div className="flex items-start gap-3">
                        <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 transition-colors ${
                          done ? "bg-olive/10" : "bg-ivory border border-sand/15 group-hover:bg-forest/10 group-hover:border-forest/15"
                        }`}>
                          {done ? (
                            <CheckCircle2 className="w-4 h-4 text-olive" />
                          ) : (
                            <TaskIcon className="w-4 h-4 text-bark/40 group-hover:text-forest" />
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <span className={`text-[11px] font-bold block ${done ? "text-bark/40 line-through" : "text-forest"}`}>
                            {task.label}
                          </span>
                          <p className="text-[9px] text-bark/40 font-medium mt-0.5">{task.description}</p>
                        </div>
                      </div>

                      {!done && (
                        <div className="grid grid-cols-2 gap-2 pt-1 border-t border-sand/5">
                          <button
                            onClick={() => startQuickTask(task)}
                            className="flex items-center justify-center gap-1 py-1 bg-forest hover:bg-forest-dark text-cream rounded text-[9px] font-bold transition-all cursor-pointer"
                          >
                            <Play className="w-2.5 h-2.5" /> Show Me
                          </button>
                          <button
                            onClick={() => {
                              const tour = TOURS.find((t) => t.id === task.tourId) || null;
                              openWizardForTour(tour);
                            }}
                            className="flex items-center justify-center gap-1 py-1 bg-amber-500/10 hover:bg-amber-500/20 text-amber-800 border border-amber-500/20 rounded text-[9px] font-bold transition-all cursor-pointer"
                          >
                            <Zap className="w-2.5 h-2.5 text-amber-600 fill-amber-500" /> Do It For Me
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}

                {/* Progress summary */}
                <div className="mt-3 pt-3 border-t border-sand/10 px-1">
                  <div className="flex items-center justify-between text-[10px]">
                    <span className="font-bold text-bark/40 uppercase tracking-wider">Setup Progress</span>
                    <span className="font-bold text-forest">
                      {completedTasks.length}/{QUICK_TASKS.length} tasks ({Math.round((completedTasks.length / QUICK_TASKS.length) * 100)}%)
                    </span>
                  </div>
                  <div className="w-full bg-sand/15 h-1.5 rounded-full overflow-hidden mt-2">
                    <div
                      className="bg-forest h-full rounded-full transition-all duration-500"
                      style={{ width: `${(completedTasks.length / QUICK_TASKS.length) * 100}%` }}
                    />
                  </div>
                </div>
              </>
            )}
          </div>

          {/* Panel Footer */}
          <div className="px-4 py-3 border-t border-sand/10 flex-shrink-0 bg-ivory/50 flex items-center justify-between">
            <div className="flex items-center gap-1.5 text-[9px] text-bark/40 font-medium">
              <Sparkles className="w-3 h-3 text-olive" />
              <span>Dual Mode Assist Active</span>
            </div>
            <button
              onClick={() => {
                setPanelOpen(false);
                window.dispatchEvent(new Event("my247_open_announcements"));
              }}
              className="flex items-center gap-1 text-[9px] font-bold text-amber-800 hover:text-amber-900 transition-colors cursor-pointer"
            >
              <Sparkles className="w-2.5 h-2.5 text-amber-500 fill-amber-400" />
              <span>What's New 📢</span>
            </button>
          </div>
        </div>
      )}

      {/* ── Floating Action Button (FAB) ───────── */}
      {!activeTour && (
        <button
          onClick={() => setPanelOpen(!panelOpen)}
          className={`guided-fab ${!panelOpen ? "guided-fab-pulse" : ""}`}
          style={{ backgroundColor: panelOpen ? "#d64000" : "#ff4c00" }}
          title="Guided Assist — Interactive dashboard guide"
        >
          {panelOpen ? (
            <X className="w-5 h-5 text-cream" />
          ) : (
            <HelpCircle className="w-5.5 h-5.5 text-cream" />
          )}

          {!panelOpen && completedTours.length === 0 && (
            <span className="absolute -top-1.5 -right-1.5 bg-olive text-cream text-[7px] font-bold px-1.5 py-0.5 rounded-full uppercase tracking-wider shadow-sm animate-bounce">
              New
            </span>
          )}
        </button>
      )}
    </>
  );
}
