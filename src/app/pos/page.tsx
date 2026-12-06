"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  MapPin,
  Clock,
  LayoutGrid,
  Printer,
  Armchair,
  PauseCircle,
  Pause,
  MessageSquare,
  Percent,
  XCircle,
  Search as SearchIcon,
  Trash2,
  UtensilsCrossed,
  CreditCard,
  Split,
  Plus,
  X,
  Check,
  Loader2,
  ShoppingCart,
  ArrowLeft,
  Upload,
  Image as ImageIcon,
} from "lucide-react";
import "./pos.css";
import { Dialog } from "@/components/ui/Dialog";
import { Snackbar } from "@/components/ui/Snackbar";
import { Button } from "@/components/ui/Button";
import { TextField } from "@/components/ui/TextField";
import { Avatar } from "@/components/ui/Avatar";
import { getCurrencySymbol } from "../../utils/currency";

// ==================
// Preferences / Modifiers
// ==================
const modifierOptions = [
  "No modifications",
  "Rare",
  "Medium Rare",
  "Medium",
  "Medium Well",
  "Well Done",
  "No onions",
  "No garlic",
  "Gluten-free",
  "Dairy-free",
  "Vegan",
  "Nut-free",
];

// ==================
// Types
// ==================
interface OrderItem {
  id: string;
  name: string;
  price: number;
  qty: number;
  mods: string[];
  note: string;
}

interface HeldOrder {
  _id: string;
  orderNumber: number;
  tableNum: number;
  guestCount: number;
  items: OrderItem[];
  subtotal: number;
  discount: number;
  serviceCharge: number;
  tip: number;
  total: number;
  paymentMethod: string;
  createdAt: string;
}

interface TableMapInfo {
  num: number;
  seats: number;
  status: "occupied" | "available" | "reserved" | "dirty";
}

const initialTables: TableMapInfo[] = [
  { num: 1, seats: 4, status: "occupied" },
  { num: 2, seats: 2, status: "occupied" },
  { num: 3, seats: 4, status: "available" },
  { num: 4, seats: 2, status: "occupied" },
  { num: 5, seats: 6, status: "reserved" },
  { num: 6, seats: 4, status: "available" },
  { num: 7, seats: 8, status: "occupied" },
  { num: 8, seats: 8, status: "available" },
  { num: 9, seats: 8, status: "dirty" },
  { num: 10, seats: 6, status: "available" },
  { num: 11, seats: 2, status: "available" },
  { num: 12, seats: 4, status: "occupied" },
];

export default function POSPage() {
  const router = useRouter();

  // ==================
  // State
  // ==================
  const [clockTime, setClockTime] = useState("");
  const [currentUser, setCurrentUser] = useState("Sofia");
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<"menu" | "ticket">("menu");

  // Live Menu and Categories States
  const [categories, setCategories] = useState<{ _id: string; name: string }[]>([]);
  const [products, setProducts] = useState<{
    _id: string;
    name: string;
    price: number;
    img: string;
    desc: string;
    categoryId: string;
  }[]>([]);
  const [activeCategoryId, setActiveCategoryId] = useState<string>("");
  const [loading, setLoading] = useState(false);
  const [businessName, setBusinessName] = useState("TERRA Kitchen");
  const [currencySymbol, setCurrencySymbol] = useState("£");

  // Orders State
  const [currentOrder, setCurrentOrder] = useState<OrderItem[]>([]);
  const [heldOrders, setHeldOrders] = useState<HeldOrder[]>([]);
  const [recalledOrderId, setRecalledOrderId] = useState<string | null>(null);

  const [searchQuery, setSearchQuery] = useState("");
  const [orderNumber, setOrderNumber] = useState(1001);
  const [currentTableNum, setCurrentTableNum] = useState(4);
  const [guestCount, setGuestCount] = useState(2);

  // Modals & UI states
  const [tableMapOpen, setTableMapOpen] = useState(false);
  const [modifierModalOpen, setModifierModalOpen] = useState(false);
  const [paymentModalOpen, setPaymentModalOpen] = useState(false);
  const [heldModalOpen, setHeldModalOpen] = useState(false);
  const [quickAddModalOpen, setQuickAddModalOpen] = useState(false);

  // Quick Add Product State
  const [quickAddForm, setQuickAddForm] = useState({
    name: "",
    price: "",
    img: "",
    categoryId: "",
    addToTicket: true,
  });
  const [quickAddSaving, setQuickAddSaving] = useState(false);

  // Toast / Snackbar
  const [snackbarOpen, setSnackbarOpen] = useState(false);
  const [snackbarMsg, setSnackbarMsg] = useState("");

  // Modifiers specific states
  const [pendingItem, setPendingItem] = useState<{
    id: string;
    name: string;
    price: number;
    img: string;
    desc: string;
  } | null>(null);
  const [selectedMods, setSelectedMods] = useState<string[]>(["No modifications"]);
  const [pendingNote, setPendingNote] = useState("");

  // Payment specific states
  const [payMode, setPayMode] = useState<"full" | "split">("full");
  const [payMethod, setPayMethod] = useState("Card");
  const [tipPercent, setTipPercent] = useState<number>(10); // in percent
  const [customTipVal, setCustomTipVal] = useState("");
  const [cashReceived, setCashReceived] = useState<number>(0);

  // Helper: Get JWT Headers
  const getHeaders = () => {
    const token = typeof window !== "undefined" ? localStorage.getItem("jwt_token") : null;
    const businessId = typeof window !== "undefined" ? localStorage.getItem("current_business_id") : null;
    return {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${token}`,
      ...(businessId ? {
        "x-business-id": businessId,
        "x-branch-id": businessId,
      } : {}),
    };
  };

  // Live Clock effect
  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setClockTime(
        now.toLocaleTimeString("en-NG", {
          hour: "2-digit",
          minute: "2-digit",
        })
      );
    };
    updateTime();
    const interval = setInterval(updateTime, 30000);
    return () => clearInterval(interval);
  }, []);

  // Fetch POS Data on Mount / Auth check
  useEffect(() => {
    const token = localStorage.getItem("jwt_token");
    if (!token) {
      router.push("/login");
      return;
    }
    const role = localStorage.getItem("user_role") || "Owner";
    if (role !== "Owner") {
      fetch("/api/staff/permissions", {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      })
        .then((r) => r.ok ? r.json() : null)
        .then((data) => {
          const DEFAULT_ROLE_PERMISSIONS: Record<string, string[]> = {
            Owner: ["POS", "Orders", "Menu", "Delivery", "Customers", "Marketing", "Inventory", "Staff", "Reports", "Payments", "Settings"],
            Manager: ["POS", "Orders", "Menu", "Delivery", "Customers", "Marketing", "Inventory", "Staff"],
            Chef: ["Orders", "Menu", "Inventory"],
            Driver: ["Delivery"],
            Cashier: ["POS", "Orders"],
          };
          const perms = data ? (data[role] || DEFAULT_ROLE_PERMISSIONS[role] || []) : (DEFAULT_ROLE_PERMISSIONS[role] || []);
          if (!perms.includes("POS")) {
            router.push("/dashboard");
          }
        })
        .catch(() => { });
    }
    const userStr = localStorage.getItem("user");
    if (userStr) {
      try {
        const u = JSON.parse(userStr);
        setCurrentUser(u.name || "Sofia");
      } catch (e) {
        // Fallback
      }
    }
    fetchPOSData();
  }, [router]);

  const fetchPOSData = async () => {
    setLoading(true);
    try {
      const headers = getHeaders();

      // Fetch categories
      const catRes = await fetch("/api/menu/categories", { headers });
      if (!catRes.ok) throw new Error("Failed to fetch categories");
      const catData = await catRes.json();
      setCategories(catData);
      if (catData.length > 0) {
        const firstCatId = typeof catData[0]._id === "object" ? (catData[0]._id as any).toString() : String(catData[0]._id);
        setActiveCategoryId(firstCatId);
      }

      // Fetch products
      const prodRes = await fetch("/api/menu/products", { headers });
      if (!prodRes.ok) throw new Error("Failed to fetch products");
      const prodData = await prodRes.json();
      const availableProds = prodData.filter((p: any) => p.available !== false);
      setProducts(availableProds);

      // Fetch settings for restaurant name and currency
      try {
        const localCurr = localStorage.getItem("current_currency") || localStorage.getItem("currency");
        if (localCurr) {
          setCurrencySymbol(getCurrencySymbol(localCurr));
        }
        const setRes = await fetch("/api/settings", { headers });
        if (setRes.ok) {
          const setData = await setRes.json();
          if (setData.businessName) {
            setBusinessName(setData.businessName);
          }
          if (setData.currency) {
            setCurrencySymbol(getCurrencySymbol(setData.currency));
          }
        }
      } catch (e) {
        console.error("Failed to fetch settings name", e);
      }

      // Fetch held orders & order sequence
      await fetchHeldOrders();
      await fetchNextOrderNumber();

    } catch (err: any) {
      triggerToast(err.message || "Error loading POS data");
    } finally {
      setLoading(false);
    }
  };

  const fetchHeldOrders = async () => {
    try {
      const headers = getHeaders();
      const heldRes = await fetch("/api/orders/held", { headers });
      if (!heldRes.ok) throw new Error("Failed to fetch held orders");
      const heldData = await heldRes.json();
      setHeldOrders(heldData);
    } catch (err: any) {
      console.error(err);
    }
  };

  const fetchNextOrderNumber = async () => {
    try {
      const headers = getHeaders();
      const seqRes = await fetch("/api/orders/next-number", { headers });
      if (!seqRes.ok) throw new Error("Failed to fetch next order number");
      const seqData = await seqRes.json();
      setOrderNumber(seqData.nextOrderNumber);
    } catch (err: any) {
      console.error(err);
    }
  };

  // Image Safe URL
  const getImgUrl = (img: string) => {
    const PLACEHOLDER_IMAGE = "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='400' height='300' viewBox='0 0 24 24' fill='none' stroke='%232c3e2e' stroke-width='1.5' stroke-linecap='round' stroke-linejoin='round'><rect width='24' height='24' rx='4' fill='%23f4f1ea'/><circle cx='12' cy='12' r='5' fill='%23e2ddd3'/><path d='M12 9v6M9 12h6' stroke='%232c3e2e' stroke-width='1.5'/></svg>";
    if (!img) return PLACEHOLDER_IMAGE;
    if (img.startsWith("http") || img.startsWith("data:")) return img;
    return img;
  };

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

  // Toast helper
  const triggerToast = (msg: string) => {
    setSnackbarMsg(msg);
    setSnackbarOpen(true);
  };

  // Quick Add Product File Upload Handler
  const handleImageFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      triggerToast("Image size must be less than 5MB");
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setQuickAddForm((prev) => ({ ...prev, img: reader.result as string }));
      }
    };
    reader.readAsDataURL(file);
  };

  // Quick Add Product Submission Handler
  const handleSaveQuickProduct = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();

    if (!quickAddForm.name.trim()) {
      triggerToast("Please enter a product name");
      return;
    }

    const numericPrice = parseFloat(quickAddForm.price);
    if (isNaN(numericPrice) || numericPrice < 0) {
      triggerToast("Please enter a valid price");
      return;
    }

    setQuickAddSaving(true);
    try {
      const headers = getHeaders();

      // Find selected or active category
      const targetCatId =
        quickAddForm.categoryId ||
        activeCategoryId ||
        (categories[0]
          ? typeof categories[0]._id === "object"
            ? (categories[0]._id as any).toString()
            : String(categories[0]._id)
          : undefined);

      const payload = {
        name: quickAddForm.name.trim(),
        price: numericPrice,
        img: quickAddForm.img || "",
        categoryId: targetCatId,
        available: true,
      };

      const res = await fetch("/api/menu/products", {
        method: "POST",
        headers,
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.message || "Failed to create quick product");
      }

      const createdProduct = await res.json();

      // Update POS products state
      setProducts((prev) => [createdProduct, ...prev]);

      // Automatically add to active ticket if checked
      if (quickAddForm.addToTicket) {
        setCurrentOrder((prev) => [
          ...prev,
          {
            id: createdProduct._id,
            name: createdProduct.name,
            price: createdProduct.price,
            qty: 1,
            mods: [],
            note: "",
          },
        ]);
        triggerToast(`Product "${createdProduct.name}" created and added to order!`);
      } else {
        triggerToast(`Product "${createdProduct.name}" created!`);
      }

      // Reset & close modal
      setQuickAddForm({
        name: "",
        price: "",
        img: "",
        categoryId: "",
        addToTicket: true,
      });
      setQuickAddModalOpen(false);
    } catch (err: any) {
      triggerToast(err.message || "Error creating quick product");
    } finally {
      setQuickAddSaving(false);
    }
  };

  // Calculations
  const calculateSubtotal = () => {
    return currentOrder.reduce((sum, item) => sum + item.price * item.qty, 0);
  };

  const [hasDiscount, setHasDiscount] = useState(false);

  const getSubtotal = calculateSubtotal();
  const discountAmount = hasDiscount ? getSubtotal * 0.1 : 0;
  const afterDiscount = getSubtotal - discountAmount;
  const serviceCharge = afterDiscount * 0.125;

  const getTipAmount = () => {
    if (tipPercent === -1) {
      return parseFloat(customTipVal) || 0;
    }
    return afterDiscount * (tipPercent / 100);
  };

  const tipAmount = getTipAmount();
  const totalAmount = afterDiscount + serviceCharge + tipAmount;

  const changeDue = Math.max(0, cashReceived - totalAmount);

  // Menu Search / Filtering
  const getFilteredItems = () => {
    if (!searchQuery.trim()) {
      return products.filter((p) => {
        const pCatId = typeof p.categoryId === "object" && (p.categoryId as any)?._id
          ? (p.categoryId as any)._id.toString()
          : String(p.categoryId || "");
        return pCatId === activeCategoryId;
      });
    }
    const q = searchQuery.toLowerCase();
    return products.filter(
      (item) =>
        item.name.toLowerCase().includes(q) ||
        (item.desc && item.desc.toLowerCase().includes(q))
    );
  };

  // Add Item Dialog Trigger
  const handleItemClick = (item: any) => {
    setPendingItem({
      id: item._id,
      name: item.name,
      price: item.price,
      img: item.img,
      desc: item.desc,
    });
    setSelectedMods(["No modifications"]);
    setPendingNote("");
    setModifierModalOpen(true);
  };

  // Modifier Actions
  const toggleModChip = (mod: string) => {
    if (mod === "No modifications") {
      setSelectedMods(["No modifications"]);
    } else {
      setSelectedMods((prev) => {
        const filtered = prev.filter((m) => m !== "No modifications");
        if (filtered.includes(mod)) {
          const next = filtered.filter((m) => m !== mod);
          return next.length === 0 ? ["No modifications"] : next;
        } else {
          return [...filtered, mod];
        }
      });
    }
  };

  const handleConfirmModifier = () => {
    if (!pendingItem) return;
    const finalMods = selectedMods.filter((m) => m !== "No modifications");

    setCurrentOrder((prev) => {
      const existingIdx = prev.findIndex(
        (o) =>
          o.id === pendingItem.id &&
          JSON.stringify(o.mods) === JSON.stringify(finalMods) &&
          o.note === pendingNote.trim()
      );

      if (existingIdx > -1) {
        const updated = [...prev];
        updated[existingIdx].qty += 1;
        return updated;
      } else {
        return [
          ...prev,
          {
            id: pendingItem.id,
            name: pendingItem.name,
            price: pendingItem.price,
            qty: 1,
            mods: finalMods,
            note: pendingNote.trim(),
          },
        ];
      }
    });

    triggerToast(`${pendingItem.name} added`);
    setModifierModalOpen(false);
    setPendingItem(null);
  };

  // Basket quantity updates
  const updateQty = (index: number, delta: number) => {
    setCurrentOrder((prev) => {
      const updated = [...prev];
      updated[index].qty += delta;
      if (updated[index].qty <= 0) {
        updated.splice(index, 1);
      }
      return updated;
    });
  };

  const removeItem = (index: number) => {
    const item = currentOrder[index];
    setCurrentOrder((prev) => prev.filter((_, idx) => idx !== index));
    triggerToast(`${item.name} removed`);
  };

  const handleClearOrder = () => {
    if (!currentOrder.length) return;
    setCurrentOrder([]);
    setHasDiscount(false);
    setRecalledOrderId(null);
    triggerToast("Order cleared");
  };

  const handleVoidLastItem = () => {
    if (!currentOrder.length) return;
    const lastItem = currentOrder[currentOrder.length - 1];
    setCurrentOrder((prev) => prev.slice(0, -1));
    triggerToast(`${lastItem.name} voided`);
  };

  const handleDiscountToggle = () => {
    if (!currentOrder.length) {
      triggerToast("Add items first");
      return;
    }
    setHasDiscount((prev) => {
      const next = !prev;
      triggerToast(next ? "10% staff discount applied" : "Discount removed");
      return next;
    });
  };

  // Hold Ticket Action
  const handleHoldOrder = async () => {
    if (!currentOrder.length) {
      triggerToast("Nothing to hold");
      return;
    }
    try {
      const headers = getHeaders();
      const payload = {
        recalledOrderId,
        orderNumber,
        tableNum: currentTableNum,
        guestCount,
        items: currentOrder,
        subtotal: getSubtotal,
        discount: discountAmount,
        serviceCharge,
        tip: tipAmount,
        total: totalAmount,
        status: "Held",
        cashierName: currentUser,
      };

      const res = await fetch("/api/orders", {
        method: "POST",
        headers,
        body: JSON.stringify(payload),
      });

      if (!res.ok) throw new Error("Failed to hold order");

      setCurrentOrder([]);
      setHasDiscount(false);
      setRecalledOrderId(null);
      triggerToast("Order held");

      await fetchHeldOrders();
      await fetchNextOrderNumber();

    } catch (err: any) {
      triggerToast(err.message || "Error holding order");
    }
  };

  // Recall Held Ticket
  const handleRecallHeld = (idx: number) => {
    const held = heldOrders[idx];
    setCurrentOrder(held.items || []);
    setCurrentTableNum(held.tableNum);
    setGuestCount(held.guestCount);
    setOrderNumber(held.orderNumber);
    setHasDiscount(held.discount > 0);
    setRecalledOrderId(held._id);
    setHeldModalOpen(false);
    triggerToast(`Order #${held.orderNumber} recalled`);
  };

  // Delete Held Ticket
  const handleDeleteHeld = async (idx: number, e: React.MouseEvent) => {
    e.stopPropagation();
    const held = heldOrders[idx];
    try {
      const headers = getHeaders();
      const res = await fetch(`/api/orders/${held._id}`, {
        method: "DELETE",
        headers,
      });
      if (!res.ok) throw new Error("Failed to delete held order");

      setHeldOrders((prev) => prev.filter((_, i) => i !== idx));
      if (recalledOrderId === held._id) {
        setRecalledOrderId(null);
        setCurrentOrder([]);
      }
      triggerToast("Held order deleted");
    } catch (err: any) {
      triggerToast(err.message || "Error deleting held order");
    }
  };

  // Payment confirmation
  const handleOpenPayment = (mode: "full" | "split") => {
    setPayMode(mode);
    setCashReceived(0);
    setPayMethod("Card");
    setTipPercent(10);
    setCustomTipVal("");
    setPaymentModalOpen(true);
  };

  const handleConfirmPayment = async () => {
    try {
      const headers = getHeaders();
      const payload = {
        recalledOrderId,
        orderNumber,
        tableNum: currentTableNum,
        guestCount,
        items: currentOrder,
        subtotal: getSubtotal,
        discount: discountAmount,
        serviceCharge,
        tip: tipAmount,
        total: totalAmount,
        paymentMethod: payMethod,
        status: "Paid",
        cashierName: currentUser,
      };

      const res = await fetch("/api/orders", {
        method: "POST",
        headers,
        body: JSON.stringify(payload),
      });

      if (!res.ok) throw new Error("Failed to process payment");

      setPaymentModalOpen(false);
      setCurrentOrder([]);
      setHasDiscount(false);
      setRecalledOrderId(null);
      triggerToast(`Payment completed — Order #${orderNumber} closed`);

      await fetchHeldOrders();
      await fetchNextOrderNumber();

    } catch (err: any) {
      triggerToast(err.message || "Error processing payment");
    }
  };

  // Table selector
  const handleSelectTable = (num: number) => {
    setCurrentTableNum(num);
    const tableInfo = initialTables.find((t) => t.num === num);
    if (tableInfo) {
      setGuestCount(tableInfo.seats);
    }
    setTableMapOpen(false);
    triggerToast(`Switched to Table ${num}`);
  };

  return (
    <div className="bg-ivory text-forest font-sans flex flex-col h-screen overflow-hidden">
      {/* Top Bar */}
      <header className="h-14 bg-cream border-b border-sand/15 flex items-center justify-between px-4 md:px-6 flex-shrink-0 z-30">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <span className="font-serif text-lg font-bold text-forest tracking-wide">
              {businessName}
            </span>
          </div>
          <div className="hidden sm:flex items-center gap-2 bg-ivory rounded-lg px-3 py-1.5 border border-sand/12">
            <MapPin className="w-3.5 h-3.5 text-olive" />
            <span className="text-xs text-bark/70">Main Dining Room</span>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="hidden md:flex items-center gap-1.5 text-xs text-bark/50">
            <Clock className="w-3.5 h-3.5" />
            <span>{clockTime || "12:00"}</span>
          </div>

          <Button
            variant="ghost"
            size="xs"
            onClick={() => setTableMapOpen(true)}
            className="flex items-center gap-1.5 text-bark/60 hover:text-forest"
          >
            <LayoutGrid className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Tables</span>
          </Button>

          <Button
            variant="ghost"
            size="xs"
            onClick={() => triggerToast(`Order #${orderNumber} sent to kitchen`)}
            className="flex items-center gap-1.5 text-bark/60 hover:text-forest"
          >
            <Printer className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Print</span>
          </Button>

          <div className="w-px h-5 bg-sand/20" />

          <div className="relative">
            <button
              onClick={() => setProfileMenuOpen(!profileMenuOpen)}
              className="flex items-center gap-2 hover:bg-sand/5 px-2 py-1.5 rounded-lg transition-colors cursor-pointer select-none"
            >
              <Avatar initials={currentUser.charAt(0).toUpperCase()} size="sm" status="online" />
              <span className="text-xs text-bark/70 hidden sm:inline">{currentUser}</span>
            </button>

            {profileMenuOpen && (
              <>
                <div
                  className="fixed inset-0 z-45"
                  onClick={() => setProfileMenuOpen(false)}
                />
                <div className="absolute right-0 mt-1.5 w-44 bg-cream border border-sand/15 rounded-xl shadow-lg py-1.5 z-50 animate-fade-in text-left">
                  <div className="px-3 py-1.5 border-b border-sand/10 text-[10px] uppercase tracking-wider text-bark/40 font-medium">
                    Signed in as <span className="block text-xs font-semibold text-forest mt-0.5 normal-case tracking-normal">{currentUser}</span>
                  </div>
                  <button
                    onClick={() => {
                      setProfileMenuOpen(false);
                      router.push("/dashboard/menu");
                    }}
                    className="w-full text-left px-3 py-2 text-xs text-bark/70 hover:bg-forest/5 hover:text-forest transition-colors cursor-pointer"
                  >
                    Menu Dashboard
                  </button>
                  <button
                    onClick={handleLogout}
                    className="w-full text-left px-3 py-2 text-xs text-terracotta hover:bg-terracotta/5 transition-colors cursor-pointer border-t border-sand/5"
                  >
                    Sign Out
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <div className="flex-1 flex overflow-hidden pos-container">

        {loading && (
          <div className="flex-1 flex flex-col items-center justify-center text-bark/50">
            <Loader2 className="w-8 h-8 animate-spin text-olive mb-4" />
            <p className="text-sm font-semibold">Syncing Point of Sale...</p>
          </div>
        )}

        {/* Left: Menu Panel */}
        {!loading && (
          <div className={`flex-1 flex-col min-h-0 min-w-0 ${activeTab === "menu" ? "flex" : "hidden"} lg:flex`}>
            {/* Table Selector Bar */}
            <div className="flex items-center gap-3 px-4 md:px-6 py-3 bg-cream/50 border-b border-sand/10 flex-shrink-0">
              <div className="flex items-center gap-2">
                <Armchair className="w-3.5 h-3.5 text-olive" />
                <span className="text-xs font-semibold text-forest">
                  Table {currentTableNum}
                </span>
                <span className="text-[10px] bg-olive/10 text-olive px-1.5 py-0.5 rounded-full font-medium">
                  {guestCount} guests
                </span>
              </div>
              <div className="flex-1" />
              {heldOrders.length > 0 && (
                <div
                  className="flex items-center gap-1.5 text-xs text-terracotta cursor-pointer hover:text-terracotta-dark font-medium held-badge"
                  onClick={() => setHeldModalOpen(true)}
                >
                  <PauseCircle className="w-3.5 h-3.5" />
                  <span>{heldOrders.length} held</span>
                </div>
              )}
              <span className="text-[10px] text-bark/30 font-mono">
                Order #{orderNumber}
              </span>
            </div>

            {/* Category Tabs & Quick Add Action */}
            <div className="flex items-center justify-between px-4 md:px-6 py-2 flex-shrink-0 border-b border-sand/10 bg-cream/20">
              <div className="flex gap-1.5 overflow-x-auto scrollbar-none flex-1 py-1">
                {categories.map((cat) => {
                  const catIdStr = typeof cat._id === "object" ? (cat._id as any).toString() : String(cat._id);
                  return (
                    <button
                      key={catIdStr}
                      className={`cat-tab text-[11px] uppercase tracking-[.15em] font-semibold px-4 py-2 rounded-lg whitespace-nowrap cursor-pointer ${activeCategoryId === catIdStr && !searchQuery
                          ? "active"
                          : "text-bark/50 hover:text-forest"
                        }`}
                      onClick={() => {
                        setSearchQuery("");
                        setActiveCategoryId(catIdStr);
                      }}
                    >
                      {cat.name}
                    </button>
                  );
                })}
              </div>
              <button
                onClick={() => {
                  setQuickAddForm((prev) => ({
                    ...prev,
                    name: searchQuery,
                    categoryId: activeCategoryId || "",
                  }));
                  setQuickAddModalOpen(true);
                }}
                className="flex items-center gap-1.5 bg-forest text-cream hover:bg-forest-dark text-xs font-semibold px-3 py-2 rounded-lg shadow-sm whitespace-nowrap ml-3 cursor-pointer transition-all flex-shrink-0"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Quick Add Product</span>
              </button>
            </div>

            {/* Menu Grid */}
            <div className="flex-1 overflow-y-auto px-4 md:px-6 pb-4">
              <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
                {getFilteredItems().map((item) => (
                  <div
                    key={item._id}
                    className="menu-item bg-cream border border-sand/10 rounded-xl overflow-hidden flex flex-col justify-between cursor-pointer"
                    onClick={() => handleItemClick(item)}
                  >
                    <div className="aspect-[4/3] overflow-hidden bg-sand/8">
                      <img
                        src={getImgUrl(item.img)}
                        alt={item.name}
                        className="w-full h-full object-cover"
                        loading="lazy"
                      />
                    </div>
                    <div className="p-3">
                      <div className="flex items-start justify-between gap-2">
                        <h4 className="font-serif text-sm font-semibold text-forest leading-snug">
                          {item.name}
                        </h4>
                        <span className="font-serif text-sm font-bold text-forest whitespace-nowrap">
                          £{item.price}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}

                {getFilteredItems().length === 0 && (
                  <div className="col-span-full py-12 text-center">
                    <p className="text-bark/30 text-sm">No items found</p>
                  </div>
                )}
              </div>
            </div>

            {/* Quick Actions Bar */}
            <div className="flex items-center gap-2 px-4 md:px-6 py-3 bg-cream border-t border-sand/15 flex-shrink-0">
              <Button
                variant="ghost"
                size="xs"
                onClick={handleHoldOrder}
                className="action-btn text-bark/50 flex items-center gap-1.5 font-bold uppercase tracking-wider"
              >
                <Pause className="w-3.5 h-3.5" /> <span className="hidden sm:inline">Hold</span>
              </Button>
              <Button
                variant="ghost"
                size="xs"
                onClick={() =>
                  triggerToast("Use modifier panel to add notes per item")
                }
                className="action-btn text-bark/50 flex items-center gap-1.5 font-bold uppercase tracking-wider"
              >
                <MessageSquare className="w-3.5 h-3.5" /> <span className="hidden sm:inline">Note</span>
              </Button>
              <Button
                variant="ghost"
                size="xs"
                onClick={handleDiscountToggle}
                className={`action-btn flex items-center gap-1.5 font-bold uppercase tracking-wider ${hasDiscount ? "text-olive font-semibold bg-olive/5" : "text-bark/50"
                  }`}
              >
                <Percent className="w-3.5 h-3.5" /> <span className="hidden sm:inline">Discount</span>
              </Button>
              <div className="flex-1" />
              <Button
                variant="ghost"
                size="xs"
                onClick={handleVoidLastItem}
                className="action-btn text-terracotta hover:bg-terracotta/5 flex items-center gap-1.5 font-bold uppercase tracking-wider"
              >
                <XCircle className="w-3.5 h-3.5" /> <span className="hidden sm:inline">Void</span>
              </Button>
            </div>
          </div>
        )}

        {/* Right: Order Ticket Panel */}
        {!loading && (
          <div className={`bg-cream flex-col flex-shrink-0 w-full lg:w-80 xl:w-96 lg:border-l border-sand/15 min-h-0 h-full lg:h-auto ${activeTab === "ticket" ? "flex" : "hidden"} lg:flex`}>
            {/* Header */}
            <div className="px-5 py-4 border-b border-sand/10">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => setActiveTab("menu")}
                    className="lg:hidden p-1.5 rounded-lg hover:bg-sand/10 text-bark/60 transition-colors cursor-pointer"
                    title="Back to menu"
                  >
                    <ArrowLeft className="w-4 h-4 text-forest" />
                  </button>
                  <div>
                    <h2 className="font-serif text-lg font-semibold text-forest">
                      Current Order
                    </h2>
                    <p className="text-[11px] text-bark/40 mt-0.5">
                      Table {currentTableNum} · {guestCount} guests · {currentUser}
                    </p>
                  </div>
                </div>
                <Button
                  variant="ghost"
                  size="xs"
                  onClick={handleClearOrder}
                  className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-ivory-dark"
                  title="Clear order"
                >
                  <Trash2 className="w-4 h-4 text-bark/30" />
                </Button>
              </div>

              {/* Quick add / Search input */}
              <div className="relative flex items-center bg-ivory rounded-lg border border-sand/12 px-3 py-1.5 focus-within:border-forest/30 gap-2">
                <SearchIcon className="w-3.5 h-3.5 text-bark/25 flex-shrink-0" />
                <input
                  type="text"
                  placeholder="Search or quick add item..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="bg-transparent text-xs text-forest placeholder-bark/30 outline-none w-full border-none p-0"
                />
                {searchQuery ? (
                  <button
                    onClick={() => setSearchQuery("")}
                    className="text-bark/30 hover:text-forest"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                ) : (
                  <button
                    onClick={() => {
                      setQuickAddForm((prev) => ({
                        ...prev,
                        name: searchQuery,
                        categoryId: activeCategoryId || "",
                      }));
                      setQuickAddModalOpen(true);
                    }}
                    className="flex items-center gap-1 text-[11px] font-semibold text-olive hover:text-olive-dark bg-olive/10 hover:bg-olive/15 px-2 py-1 rounded-md transition-colors whitespace-nowrap cursor-pointer"
                    title="Quick Add Product"
                  >
                    <Plus className="w-3 h-3" />
                    <span>Quick Add</span>
                  </button>
                )}
              </div>
            </div>

            {/* Cart items list */}
            <div className="flex-1 overflow-y-auto px-5 py-3">
              {currentOrder.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full text-center py-12">
                  <div className="w-14 h-14 rounded-2xl bg-ivory-dark flex items-center justify-center mb-4">
                    <UtensilsCrossed className="w-6 h-6 text-sand" />
                  </div>
                  <p className="font-serif text-base text-bark/40 mb-1">
                    No items yet
                  </p>
                  <p className="text-[11px] text-bark/25">
                    Tap items from the menu to begin
                  </p>
                </div>
              ) : (
                <div className="space-y-1.5">
                  {currentOrder.map((item, idx) => (
                    <div
                      key={`${item.id}-${idx}`}
                      className="order-item flex items-start gap-2.5 p-2 rounded-lg hover:bg-ivory/50 transition-colors group"
                    >
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2">
                          <p className="text-sm font-semibold text-forest leading-snug">
                            {item.name}
                          </p>
                          <button
                            onClick={() => removeItem(idx)}
                            className="opacity-0 group-hover:opacity-100 w-5 h-5 rounded flex items-center justify-center hover:bg-terracotta/10 transition-all flex-shrink-0 cursor-pointer"
                          >
                            <X className="w-3 h-3 text-terracotta/60" />
                          </button>
                        </div>
                        {item.mods.length > 0 && (
                          <p className="text-[10px] text-olive mt-0.5 font-medium">
                            {item.mods.join(" · ")}
                          </p>
                        )}
                        {item.note && (
                          <p className="text-[10px] text-bark/45 mt-0.5 italic">
                            {item.note}
                          </p>
                        )}
                      </div>
                      <div className="flex flex-col items-end gap-1 flex-shrink-0">
                        <span className="text-xs font-semibold text-forest">
                          £{(item.price * item.qty).toFixed(2)}
                        </span>
                        <div className="flex items-center gap-1 mt-0.5">
                          <button
                            onClick={() => updateQty(idx, -1)}
                            className="qty-btn w-6 h-6 rounded bg-ivory border border-sand/15 flex items-center justify-center text-bark/50 text-xs font-semibold cursor-pointer"
                          >
                            −
                          </button>
                          <span className="w-5 text-center text-xs font-semibold text-forest">
                            {item.qty}
                          </span>
                          <button
                            onClick={() => updateQty(idx, 1)}
                            className="qty-btn w-6 h-6 rounded bg-ivory border border-sand/15 flex items-center justify-center text-bark/50 text-xs font-semibold cursor-pointer"
                          >
                            +
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Totals */}
            {currentOrder.length > 0 && (
              <div className="px-5 py-4 border-t border-sand/10 bg-cream/80">
                <div className="space-y-1.5 mb-3">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-bark/50 font-medium">Subtotal</span>
                    <span className="text-forest font-semibold">
                      £{getSubtotal.toFixed(2)}
                    </span>
                  </div>
                  {hasDiscount && (
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-olive font-semibold">
                        Discount (10%)
                      </span>
                      <span className="text-olive font-bold">
                        -£{discountAmount.toFixed(2)}
                      </span>
                    </div>
                  )}
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-bark/50 font-medium">
                      Service (12.5%)
                    </span>
                    <span className="text-forest font-semibold">
                      £{serviceCharge.toFixed(2)}
                    </span>
                  </div>
                  <div className="h-px bg-sand/15 my-2" />
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-semibold text-forest">Total</span>
                    <span className="font-serif text-2xl font-bold text-forest">
                      £{totalAmount.toFixed(2)}
                    </span>
                  </div>
                </div>

                {/* Payment Buttons */}
                <div className="flex gap-2 mt-4">
                  <Button
                    variant="contained"
                    className="flex-1 py-3 bg-forest text-cream font-bold"
                    onClick={() => handleOpenPayment("full")}
                    icon={<CreditCard className="w-4 h-4" />}
                  >
                    Pay Full
                  </Button>
                  <Button
                    variant="outlined"
                    className="py-3 px-4 border border-sand/35 hover:bg-sand-light/10 text-forest font-bold"
                    onClick={() => handleOpenPayment("split")}
                    icon={<Split className="w-4 h-4" />}
                  >
                    Split
                  </Button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* ==================
          Table Map Modal
         ================== */}
      <Dialog
        isOpen={tableMapOpen}
        onClose={() => setTableMapOpen(false)}
        title="Floor Plan"
        className="max-w-4xl"
      >
        <div className="flex flex-col h-[70vh]">
          <div className="pb-3 border-b border-sand/10">
            <p className="text-xs text-bark/40">
              Main Dining Room · 4 occupied, 8 available
            </p>
          </div>

          {/* Legend */}
          <div className="flex items-center gap-5 py-3 border-b border-sand/8 flex-shrink-0">
            <span className="flex items-center gap-1.5 text-[10px] text-bark/50">
              <span className="w-3 h-3 rounded bg-olive/20 border border-olive/30" />{" "}
              Available
            </span>
            <span className="flex items-center gap-1.5 text-[10px] text-bark/50">
              <span className="w-3 h-3 rounded bg-forest border border-forest" />{" "}
              Occupied
            </span>
            <span className="flex items-center gap-1.5 text-[10px] text-bark/50">
              <span className="w-3 h-3 rounded bg-terracotta/20 border border-terracotta/30" />{" "}
              Reserved
            </span>
            <span className="flex items-center gap-1.5 text-[10px] text-bark/50">
              <span className="w-3 h-3 rounded bg-sand/20 border border-sand/30" />{" "}
              Dirty
            </span>
          </div>

          {/* Table Grid layout */}
          <div className="flex-1 overflow-y-auto py-6">
            <div className="max-w-2xl mx-auto">
              <p className="text-[9px] uppercase tracking-[0.25em] text-sand font-bold mb-3">
                — Window Side —
              </p>
              <div className="flex flex-wrap gap-4 mb-8">
                {initialTables.slice(0, 6).map((tbl) => {
                  const isCurrent = tbl.num === currentTableNum;
                  let colorClass = "bg-olive/15 border-olive/25 text-olive";
                  if (tbl.status === "occupied") {
                    colorClass = "bg-forest border-forest text-cream";
                  } else if (tbl.status === "reserved") {
                    colorClass = "bg-terracotta/12 border-terracotta/20 text-terracotta";
                  } else if (tbl.status === "dirty") {
                    colorClass = "bg-sand/15 border-sand/25 text-bark/40";
                  }

                  return (
                    <div
                      key={tbl.num}
                      onClick={() => handleSelectTable(tbl.num)}
                      className={`table-dot w-20 h-20 rounded-xl flex flex-col items-center justify-center cursor-pointer border-2 shadow-sm relative ${colorClass} ${isCurrent
                          ? "ring-2 ring-terracotta/40 ring-offset-2 ring-offset-ivory"
                          : ""
                        }`}
                    >
                      <span className="font-serif text-lg font-bold">
                        {tbl.num}
                      </span>
                      <span className="text-[8px] uppercase tracking-wider opacity-70">
                        {tbl.seats} seats
                      </span>
                      {isCurrent && (
                        <span className="absolute -top-1 -right-1 w-4 h-4 bg-terracotta rounded-full text-[8px] text-cream font-bold flex items-center justify-center">
                          ✓
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>

              <p className="text-[9px] uppercase tracking-[0.25em] text-sand font-bold mb-3">
                — Centre —
              </p>
              <div className="flex flex-wrap gap-4 mb-8">
                {initialTables.slice(6, 10).map((tbl) => {
                  const isCurrent = tbl.num === currentTableNum;
                  let colorClass = "bg-olive/15 border-olive/25 text-olive";
                  if (tbl.status === "occupied") {
                    colorClass = "bg-forest border-forest text-cream";
                  } else if (tbl.status === "reserved") {
                    colorClass = "bg-terracotta/12 border-terracotta/20 text-terracotta";
                  } else if (tbl.status === "dirty") {
                    colorClass = "bg-sand/15 border-sand/25 text-bark/40";
                  }

                  return (
                    <div
                      key={tbl.num}
                      onClick={() => handleSelectTable(tbl.num)}
                      className={`table-dot w-24 h-24 rounded-xl flex flex-col items-center justify-center cursor-pointer border-2 shadow-sm relative ${colorClass} ${isCurrent
                          ? "ring-2 ring-terracotta/40 ring-offset-2 ring-offset-ivory"
                          : ""
                        }`}
                    >
                      <span className="font-serif text-xl font-bold">
                        {tbl.num}
                      </span>
                      <span className="text-[8px] uppercase tracking-wider opacity-70">
                        {tbl.seats} seats
                      </span>
                      {isCurrent && (
                        <span className="absolute -top-1 -right-1 w-4 h-4 bg-terracotta rounded-full text-[8px] text-cream font-bold flex items-center justify-center">
                          ✓
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>

              <p className="text-[9px] uppercase tracking-[0.25em] text-sand font-bold mb-3">
                — Garden Terrace —
              </p>
              <div className="flex flex-wrap gap-4">
                {initialTables.slice(10, 12).map((tbl) => {
                  const isCurrent = tbl.num === currentTableNum;
                  let colorClass = "bg-olive/15 border-olive/25 text-olive";
                  if (tbl.status === "occupied") {
                    colorClass = "bg-forest border-forest text-cream";
                  } else if (tbl.status === "reserved") {
                    colorClass = "bg-terracotta/12 border-terracotta/20 text-terracotta";
                  } else if (tbl.status === "dirty") {
                    colorClass = "bg-sand/15 border-sand/25 text-bark/40";
                  }

                  return (
                    <div
                      key={tbl.num}
                      onClick={() => handleSelectTable(tbl.num)}
                      className={`table-dot w-20 h-20 rounded-xl flex flex-col items-center justify-center cursor-pointer border-2 shadow-sm relative ${colorClass} ${isCurrent
                          ? "ring-2 ring-terracotta/40 ring-offset-2 ring-offset-ivory"
                          : ""
                        }`}
                    >
                      <span className="font-serif text-lg font-bold">
                        {tbl.num}
                      </span>
                      <span className="text-[8px] uppercase tracking-wider opacity-70">
                        {tbl.seats} seats
                      </span>
                      {isCurrent && (
                        <span className="absolute -top-1 -right-1 w-4 h-4 bg-terracotta rounded-full text-[8px] text-cream font-bold flex items-center justify-center">
                          ✓
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </Dialog>

      {/* ==================
          Modifier Modal
         ================== */}
      <Dialog
        isOpen={modifierModalOpen}
        onClose={() => setModifierModalOpen(false)}
        title={pendingItem?.name || "Item Modifications"}
      >
        <div className="space-y-4">
          <div>
            <p className="text-xs text-bark/50">
              Base Price: £{pendingItem?.price.toFixed(2)}
            </p>
          </div>

          <div>
            <p className="text-[10px] uppercase tracking-[0.2em] text-bark/40 font-semibold mb-2">
              Preferences
            </p>
            <div className="flex flex-wrap gap-1.5">
              {modifierOptions.map((mod) => {
                const isSelected = selectedMods.includes(mod);
                return (
                  <button
                    key={mod}
                    onClick={() => toggleModChip(mod)}
                    className={`modifier-chip text-[11px] px-3 py-1.5 rounded-full border border-sand/20 bg-white/40 font-medium ${isSelected
                        ? "selected"
                        : "text-bark/50 hover:border-sand/40"
                      }`}
                  >
                    {mod}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <TextField
              label="Special Instructions"
              type="textarea"
              placeholder="e.g. no onions, extra sauce..."
              value={pendingNote}
              onChange={(e) => setPendingNote(e.target.value)}
              rows={2}
            />
          </div>

          <div className="pt-2">
            <Button
              variant="contained"
              className="w-full py-3 font-semibold"
              onClick={handleConfirmModifier}
              icon={<Plus className="w-4 h-4" />}
            >
              Add to Order
            </Button>
          </div>
        </div>
      </Dialog>

      {/* ==================
          Held Orders Modal
         ================== */}
      <Dialog
        isOpen={heldModalOpen}
        onClose={() => setHeldModalOpen(false)}
        title="Held Orders"
      >
        <div className="space-y-3 max-h-[50vh] overflow-y-auto py-2">
          {heldOrders.length === 0 ? (
            <p className="text-center text-bark/30 text-sm py-4">
              No held orders
            </p>
          ) : (
            heldOrders.map((held, idx) => (
              <div
                key={held._id}
                onClick={() => handleRecallHeld(idx)}
                className="flex items-center gap-3 p-3 rounded-xl bg-ivory border border-sand/12 cursor-pointer hover:border-sand/25 transition-colors"
              >
                <div className="w-9 h-9 rounded-lg bg-sand/10 flex items-center justify-center flex-shrink-0">
                  <PauseCircle className="w-5 h-5 text-sand" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-semibold text-forest">
                    Table {held.tableNum} · {held.items?.length || 0} items
                  </p>
                  <p className="text-[10px] text-bark/40 font-medium mt-0.5">
                    Order #{held.orderNumber} · Held at {new Date(held.createdAt).toLocaleTimeString("en-NG", { hour: "2-digit", minute: "2-digit" })} · £{held.total.toFixed(2)}
                  </p>
                </div>
                <button
                  className="w-7 h-7 rounded-lg hover:bg-terracotta/10 flex items-center justify-center transition-colors cursor-pointer"
                  onClick={(e) => handleDeleteHeld(idx, e)}
                >
                  <Trash2 className="w-4 h-4 text-terracotta/60" />
                </button>
              </div>
            ))
          )}
        </div>
      </Dialog>

      {/* ==================
          Payment Modal
         ================== */}
      <Dialog
        isOpen={paymentModalOpen}
        onClose={() => setPaymentModalOpen(false)}
        title={payMode === "split" ? "Split Payment" : "Payment"}
      >
        <div className="space-y-5">
          <div className="text-center bg-ivory/30 p-4 rounded-xl border border-sand/10">
            <p className="text-xs text-bark/40 mb-1">
              {payMode === "split" ? "Amount per person (Split half)" : "Total amount"}
            </p>
            <p className="font-serif text-3xl font-bold text-forest">
              £{(payMode === "split" ? totalAmount / 2 : totalAmount).toFixed(2)}
            </p>
          </div>

          <div>
            <p className="text-[10px] uppercase tracking-[0.2em] text-bark/40 font-semibold mb-2">
              Payment Method
            </p>
            <div className="grid grid-cols-2 gap-2.5">
              {["Card", "Cash", "Apple Pay", "Room"].map((method) => {
                const isSelected = payMethod === method;
                return (
                  <div
                    key={method}
                    onClick={() => setPayMethod(method)}
                    className={`pay-method flex items-center gap-3 p-3.5 rounded-xl border border-sand/15 bg-white/40 cursor-pointer ${isSelected ? "selected" : ""
                      }`}
                  >
                    <div className="pay-dot w-4 h-4 rounded-full border-2 border-sand/30 flex items-center justify-center flex-shrink-0" />
                    <div className="flex flex-col">
                      <span className="text-xs font-semibold text-forest">
                        {method}
                      </span>
                      <span className="text-[10px] text-bark/35 font-medium leading-none mt-0.5">
                        {method === "Card"
                          ? "Contactless"
                          : method === "Cash"
                            ? "Exact/change"
                            : method === "Apple Pay"
                              ? "Tap to pay"
                              : "Charge to room"}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div>
            <p className="text-[10px] uppercase tracking-[0.2em] text-bark/40 font-semibold mb-2">
              Add Tip
            </p>
            <div className="flex gap-2">
              {[0, 10, 12.5, 15].map((pct) => {
                const isSelected = tipPercent === pct;
                return (
                  <button
                    key={pct}
                    onClick={() => {
                      setTipPercent(pct);
                      setCustomTipVal("");
                    }}
                    className={`flex-1 text-xs py-2.5 rounded-lg border font-medium transition-all cursor-pointer ${isSelected
                        ? "border-olive bg-olive/5 text-olive"
                        : "border-sand/15 text-bark/50 hover:border-olive hover:text-olive"
                      }`}
                  >
                    {pct === 0 ? "None" : `${pct}%`}
                  </button>
                );
              })}
              <button
                onClick={() => setTipPercent(-1)}
                className={`flex-1 text-xs py-2.5 rounded-lg border font-medium transition-all cursor-pointer ${tipPercent === -1
                    ? "border-olive bg-olive/5 text-olive"
                    : "border-sand/15 text-bark/50 hover:border-olive hover:text-olive"
                  }`}
              >
                Custom
              </button>
            </div>

            {tipPercent === -1 && (
              <div className="mt-3">
                <TextField
                  type="number"
                  startAdornment="£"
                  placeholder="0.00"
                  value={customTipVal}
                  onChange={(e) => setCustomTipVal(e.target.value)}
                />
              </div>
            )}
          </div>

          {/* Cash input details */}
          {payMethod === "Cash" && (
            <div className="bg-cream/40 p-4 rounded-xl border border-sand/10 space-y-3">
              <p className="text-[10px] uppercase tracking-[0.2em] text-bark/40 font-semibold">
                Cash Received
              </p>
              <div className="grid grid-cols-3 gap-2">
                {[10, 20, 50, 100].map((amt) => (
                  <button
                    key={amt}
                    onClick={() => setCashReceived(amt)}
                    className="num-key py-2 rounded-lg bg-ivory border border-sand/12 text-xs font-semibold text-forest cursor-pointer"
                  >
                    £{amt}
                  </button>
                ))}
                <button
                  onClick={() => setCashReceived(totalAmount)}
                  className="num-key col-span-2 py-2 rounded-lg bg-ivory border border-sand/12 text-xs font-semibold text-forest cursor-pointer"
                >
                  Exact Amount
                </button>
              </div>

              <div className="flex items-center justify-between p-3 rounded-lg bg-ivory border border-sand/12">
                <span className="text-xs text-bark/40 font-medium">
                  Change due
                </span>
                <span className="font-serif text-lg font-bold text-forest">
                  £{changeDue.toFixed(2)}
                </span>
              </div>
            </div>
          )}

          <div className="pt-2">
            <Button
              variant="contained"
              className="w-full py-4 font-bold text-cream bg-forest"
              onClick={handleConfirmPayment}
              icon={<Check className="w-4 h-4" />}
            >
              Confirm Payment
            </Button>
          </div>
        </div>
      </Dialog>

      {/* ==================
          Quick Add Product Modal
         ================== */}
      <Dialog
        isOpen={quickAddModalOpen}
        onClose={() => setQuickAddModalOpen(false)}
        title="Quick Add Product"
      >
        <form onSubmit={handleSaveQuickProduct} className="space-y-4 text-left pt-1">
          <p className="text-xs text-bark/60 -mt-2 mb-2">
            Create a missing product instantly. Required: Name, Amount, Image.
          </p>

          <div>
            <label className="block text-xs font-semibold text-forest mb-1">
              Product Name *
            </label>
            <TextField
              placeholder="e.g. Special Pepper Soup"
              value={quickAddForm.name}
              onChange={(e) => setQuickAddForm({ ...quickAddForm, name: e.target.value })}
              autoFocus
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-forest mb-1">
                Amount / Price ({currencySymbol}) *
              </label>
              <TextField
                type="number"
                step="0.01"
                placeholder="0.00"
                startAdornment={currencySymbol}
                value={quickAddForm.price}
                onChange={(e) => setQuickAddForm({ ...quickAddForm, price: e.target.value })}
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-forest mb-1">
                Category
              </label>
              <select
                value={quickAddForm.categoryId}
                onChange={(e) => setQuickAddForm({ ...quickAddForm, categoryId: e.target.value })}
                className="w-full bg-ivory border border-sand/15 rounded-lg px-3 py-2 text-xs text-forest outline-none focus:border-forest/30 font-sans h-[38px]"
              >
                <option value="">Default Category</option>
                {categories.map((c) => {
                  const cId = typeof c._id === 'object' ? (c._id as any).toString() : String(c._id);
                  return (
                    <option key={cId} value={cId}>
                      {c.name}
                    </option>
                  );
                })}
              </select>
            </div>
          </div>

          {/* Image Upload & Presets */}
          <div>
            <label className="block text-xs font-semibold text-forest mb-1">
              Product Image *
            </label>
            
            <div className="border-2 border-dashed border-sand/20 hover:border-olive/40 rounded-xl p-3 bg-ivory/50 text-center transition-colors relative">
              {quickAddForm.img ? (
                <div className="relative inline-block w-full max-h-36 overflow-hidden rounded-lg">
                  <img src={getImgUrl(quickAddForm.img)} alt="Preview" className="w-full h-32 object-cover rounded-lg" />
                  <button
                    type="button"
                    onClick={() => setQuickAddForm({ ...quickAddForm, img: "" })}
                    className="absolute top-2 right-2 bg-forest/80 text-cream p-1.5 rounded-full hover:bg-forest transition-colors cursor-pointer"
                    title="Remove image"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              ) : (
                <label className="cursor-pointer flex flex-col items-center justify-center py-3">
                  <Upload className="w-6 h-6 text-bark/30 mb-1.5" />
                  <span className="text-xs font-semibold text-forest">Click to upload product image</span>
                  <span className="text-[10px] text-bark/40 mt-0.5">PNG, JPG, WEBP up to 5MB</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageFileUpload}
                    className="hidden"
                  />
                </label>
              )}
            </div>
          </div>

          {/* Ticket Auto-Add Checkbox */}
          <label className="flex items-center gap-2 cursor-pointer pt-1">
            <input
              type="checkbox"
              checked={quickAddForm.addToTicket}
              onChange={(e) => setQuickAddForm({ ...quickAddForm, addToTicket: e.target.checked })}
              className="rounded text-olive focus:ring-olive w-4 h-4 cursor-pointer"
            />
            <span className="text-xs text-forest font-medium">Add 1 unit to current ticket immediately</span>
          </label>

          <div className="pt-3 flex items-center justify-end gap-2 border-t border-sand/10">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setQuickAddModalOpen(false)}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="contained"
              size="sm"
              disabled={quickAddSaving}
              className="bg-forest text-cream font-bold"
              icon={quickAddSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
            >
              {quickAddSaving ? "Saving..." : "Save Product"}
            </Button>
          </div>
        </form>
      </Dialog>

      {/* ==================
          Toast / SnackBar
         ================== */}
      <Snackbar
        open={snackbarOpen}
        message={snackbarMsg}
        onClose={() => setSnackbarOpen(false)}
      />

      {/* Bottom Navigation for Mobile/Tablet */}
      <div className="bottom-nav-bar lg:hidden h-28 pb-10 border-t border-sand/15 flex items-center justify-around px-4 z-40 select-none flex-shrink-0">
        <button
          onClick={() => setActiveTab("menu")}
          className={`bottom-nav-btn flex flex-col items-center justify-center gap-1 flex-1 py-1 text-center cursor-pointer ${
            activeTab === "menu" ? "text-forest font-semibold" : "text-bark/40"
          }`}
        >
          <UtensilsCrossed className="w-5 h-5 mx-auto" />
          <span className="text-[10px] tracking-wider uppercase font-medium">Menu</span>
        </button>
        
        <button
          onClick={() => setActiveTab("ticket")}
          className={`bottom-nav-btn flex flex-col items-center justify-center gap-1 flex-1 py-1 text-center cursor-pointer relative ${
            activeTab === "ticket" ? "text-forest font-semibold" : "text-bark/40"
          }`}
        >
          <div className="relative inline-block mx-auto">
            <ShoppingCart className="w-5 h-5" />
            {currentOrder.length > 0 && (
              <span className="absolute -top-1.5 -right-2 bg-forest text-cream text-[9px] font-bold w-4.5 h-4.5 rounded-full flex items-center justify-center ring-2 ring-cream">
                {currentOrder.reduce((sum, item) => sum + item.qty, 0)}
              </span>
            )}
          </div>
          <span className="text-[10px] tracking-wider uppercase font-medium">
            Order {currentOrder.length > 0 ? `· £${totalAmount.toFixed(2)}` : ""}
          </span>
        </button>
      </div>
    </div>
  );
}
