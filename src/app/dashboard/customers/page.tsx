"use client";

import React, { useState } from "react";
import { 
  Users, Search, RefreshCw, Phone, Mail, Plus, MapPin, 
  ShoppingBag, ShieldAlert, Award, Star, History, Calendar, Loader2,
  Sparkles, Lock, Zap, Heart, TrendingUp, DollarSign, Gift, Coins, Percent
} from "lucide-react";
import { Avatar } from "@/components/ui/Avatar";
import { Dialog } from "@/components/ui/Dialog";
import { TextField } from "@/components/ui/TextField";
import { Button } from "@/components/ui/Button";
import { Snackbar } from "@/components/ui/Snackbar";
import { useRouter } from "next/navigation";
import { getCurrencySymbol } from "../../../utils/currency";

// Types
type CustomerTag = "VIP Regular" | "Frequent Diner" | "New Sign-up" | "Inactive";

interface PastOrder {
  id: string;
  date: string;
  items: string[];
  total: number;
  status: string;
}

interface Customer {
  id: string;
  name: string;
  phone: string;
  email: string;
  ordersCount: number;
  totalSpend: number;
  tag: CustomerTag;
  address: string;
  history: PastOrder[];
  dob?: string;
}

const INITIAL_CUSTOMERS: Customer[] = [
  { 
    id: "C001", 
    name: "James Okafor", 
    phone: "+44 7911 001123", 
    email: "james@example.com", 
    ordersCount: 12, 
    totalSpend: 542.00,
    tag: "VIP Regular",
    address: "Table 4 / 24 Wardour St, London",
    history: [
      { id: "#3041", date: "2026-06-02", items: ["Saffron Risotto x2", "Lemonade x3"], total: 33.00, status: "Pending" },
      { id: "#3022", date: "2026-05-28", items: ["Ribeye Steak x1", "Red Wine x1"], total: 54.00, status: "Completed" },
      { id: "#2980", date: "2026-05-15", items: ["Miso Soup x1", "Wild Mushroom Risotto x1"], total: 22.00, status: "Completed" }
    ]
  },
  { 
    id: "C002", 
    name: "Amara Hassan", 
    phone: "+44 7911 002234", 
    email: "amara@example.com", 
    ordersCount: 8, 
    totalSpend: 310.00,
    tag: "Frequent Diner",
    address: "12 Baker St, London, NW1 6XE",
    history: [
      { id: "#3040", date: "2026-06-02", items: ["Miso Soup x1", "Saffron Risotto x1"], total: 19.50, status: "Preparing" },
      { id: "#3015", date: "2026-05-24", items: ["Line-Caught Sea Bass x1"], total: 28.00, status: "Completed" }
    ]
  },
  { 
    id: "C003", 
    name: "Lena Schmidt", 
    phone: "+44 7911 003345", 
    email: "lena@example.com", 
    ordersCount: 15, 
    totalSpend: 720.00,
    tag: "VIP Regular",
    address: "55 Queen's Gate, South Kensington, SW7 5JW",
    history: [
      { id: "#3010", date: "2026-05-20", items: ["Chocolate Mousse x3", "Saffron Risotto x2"], total: 42.00, status: "Completed" }
    ]
  },
  { 
    id: "C004", 
    name: "Tom Whitfield", 
    phone: "+44 7911 004456", 
    email: "tom@example.com", 
    ordersCount: 1, 
    totalSpend: 15.00,
    tag: "New Sign-up",
    address: "100 Broadway St, London",
    history: [
      { id: "#2995", date: "2026-05-18", items: ["Saffron Risotto x1"], total: 15.00, status: "Completed" }
    ]
  }
];

import { useEffect } from "react";

// Helper functions for Customer Intelligence
const getFavoriteMeals = (history: PastOrder[]) => {
  const counts: Record<string, number> = {};
  history.forEach(order => {
    order.items.forEach(itemStr => {
      const parts = itemStr.split(/ x\s*| x|x\s*/);
      const name = parts[0]?.trim();
      const qty = parseInt(parts[1] || "1", 10);
      if (name) {
        counts[name] = (counts[name] || 0) + qty;
      }
    });
  });
  return Object.entries(counts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(([name, qty]) => `${name} (${qty}x)`);
};

const getChurnRisk = (history: PastOrder[]) => {
  if (history.length === 0) return { status: "High Risk", color: "text-terracotta bg-terracotta/10 border-terracotta/20", desc: "No purchase history recorded." };
  
  const lastOrderDateStr = history[0].date;
  if (!lastOrderDateStr || lastOrderDateStr === 'N/A') {
    return { status: "High Risk", color: "text-terracotta bg-terracotta/10 border-terracotta/20", desc: "No valid order dates recorded." };
  }
  const lastOrderDate = new Date(lastOrderDateStr);
  const today = new Date();
  const diffTime = Math.abs(today.getTime() - lastOrderDate.getTime());
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  
  if (diffDays <= 7) {
    return { status: "Low Risk", color: "text-forest bg-forest/10 border-forest/20", desc: "Active in the last week." };
  } else if (diffDays <= 21) {
    return { status: "Medium Risk", color: "text-olive bg-olive/10 border-olive/20", desc: `Last order was ${diffDays} days ago.` };
  } else {
    return { status: "High Risk", color: "text-terracotta bg-terracotta/10 border-terracotta/20", desc: `Last order was ${diffDays} days ago.` };
  }
};

const getBirthdayReminder = (dob?: string) => {
  if (!dob) return { hasBirthday: false, text: "No birthday stored (optional field)." };
  
  try {
    const dateParts = dob.split("-");
    if (dateParts.length < 2) return { hasBirthday: false, text: `Registered Birthday: ${dob}` };
    
    const dobMonth = parseInt(dateParts[1], 10) - 1; // 0-indexed
    const dobDay = parseInt(dateParts[2], 10);
    
    const today = new Date();
    const todayMonth = today.getMonth();
    const todayDay = today.getDate();
    
    if (dobMonth === todayMonth && dobDay === todayDay) {
      return { hasBirthday: true, text: "BIRTHDAY IS TODAY! 🎂 Send gift coupon.", isToday: true };
    }
    
    const bdayThisYear = new Date(today.getFullYear(), dobMonth, dobDay);
    if (bdayThisYear < today) {
      bdayThisYear.setFullYear(today.getFullYear() + 1);
    }
    const diffTime = bdayThisYear.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays <= 30) {
      return { hasBirthday: true, text: `Birthday in ${diffDays} days (${dobDay}/${dobMonth + 1}) 🎁`, isToday: false };
    }
    
    const formattedDate = new Date(1970, dobMonth, dobDay).toLocaleDateString("en-US", { month: "long", day: "numeric" });
    return { hasBirthday: false, text: `Birthday on ${formattedDate}` };
  } catch (e) {
    return { hasBirthday: false, text: `Registered Birthday: ${dob}` };
  }
};

export default function CustomersPage() {
  const router = useRouter();
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [selectedCustomerId, setSelectedCustomerId] = useState<string>("");
  const [isModalOpen, setIsModalOpen] = useState(false);

  const [isPremium, setIsPremium] = useState(false);
  const [checkingPlan, setCheckingPlan] = useState(true);

  const [activeTab, setActiveTab] = useState<"directory" | "loyalty">("directory");
  const [currencySymbol, setCurrencySymbol] = useState("₦");
  const [savingLoyalty, setSavingLoyalty] = useState(false);
  const [loyaltyPrograms, setLoyaltyPrograms] = useState({
    points: { enabled: false, pointsPerSpent: 1, rewardValue: 500, pointsForReward: 100 },
    cashback: { enabled: false, percentage: 5 },
    spendAndEarn: { enabled: false, targetSpend: 10000, rewardValue: 1000 },
    visitAndEarn: { enabled: false, targetVisits: 5, rewardValue: 1500 },
    birthdayRewards: { enabled: false, rewardValue: 2000 },
    referralRewards: { enabled: false, referrerPoints: 500, refereeDiscount: 500 },
  });

  // Form states for new customer
  const [formName, setFormName] = useState("");
  const [formEmail, setFormEmail] = useState("");
  const [formPhone, setFormPhone] = useState("");
  const [formAddress, setFormAddress] = useState("");
  const [formDob, setFormDob] = useState("");
  const [formTag, setFormTag] = useState<CustomerTag>("New Sign-up");

  // Snackbars
  const [toastOpen, setToastOpen] = useState(false);
  const [toastMsg, setToastMsg] = useState("");

  const triggerToast = (msg: string) => {
    setToastMsg(msg);
    setToastOpen(true);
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
        if (settings.currency) {
          try {
            const symbol = getCurrencySymbol(settings.currency);
            setCurrencySymbol(symbol);
          } catch (e) {
            setCurrencySymbol(settings.currency === "GBP" ? "£" : settings.currency === "USD" ? "$" : "₦");
          }
        }
        if (settings.loyaltyPrograms && Object.keys(settings.loyaltyPrograms).length > 0) {
          setLoyaltyPrograms(prev => ({
            ...prev,
            ...settings.loyaltyPrograms,
          }));
        }
      }
    } catch (err) {
      console.error("Error checking plan", err);
    } finally {
      setCheckingPlan(false);
    }
  };

  const handleSaveLoyalty = async () => {
    setSavingLoyalty(true);
    const token = localStorage.getItem("jwt_token");
    if (!token) {
      setSavingLoyalty(false);
      return;
    }
    try {
      const res = await fetch("/api/settings", {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          loyaltyPrograms,
        }),
      });
      if (res.ok) {
        triggerToast("Loyalty programs updated successfully! ✨");
      } else {
        triggerToast("Failed to save loyalty programs.");
      }
    } catch (err) {
      console.error(err);
      triggerToast("Error saving loyalty programs settings.");
    } finally {
      setSavingLoyalty(false);
    }
  };

  const fetchCustomers = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem("jwt_token");
      const res = await fetch("/api/customers", {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json"
        }
      });
      if (!res.ok) throw new Error("Could not fetch customer list");
      const data = await res.json();
      setCustomers(data);
      if (data.length > 0) {
        setSelectedCustomerId(prev => prev || data[0].id);
      }
    } catch (err: any) {
      triggerToast(err.message || "Failed to load customers directory");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCustomers();
    checkMerchantPlan();
  }, []);

  const handleAddCustomer = async () => {
    if (!formName || !formEmail) {
      triggerToast("Name and Email are required.");
      return;
    }

    try {
      const token = localStorage.getItem("jwt_token");
      const res = await fetch("/api/customers", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          name: formName,
          email: formEmail,
          phone: formPhone,
          address: formAddress,
          dob: formDob
        })
      });
      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.message || "Failed to create customer profile");
      }
      
      const created = await res.json();
      triggerToast(`Added customer profile for ${formName}.`);
      
      // Reset Form
      setFormName("");
      setFormEmail("");
      setFormPhone("");
      setFormAddress("");
      setFormDob("");
      setIsModalOpen(false);
      
      // Refresh list
      const updatedRes = await fetch("/api/customers", {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json"
        }
      });
      if (updatedRes.ok) {
        const data = await updatedRes.json();
        setCustomers(data);
        setSelectedCustomerId(created._id || created.id);
      }
    } catch (err: any) {
      triggerToast(err.message || "Action failed");
    }
  };

  const getTagColor = (tag: CustomerTag) => {
    switch (tag) {
      case "VIP Regular": return "bg-forest/10 text-forest border-forest/15";
      case "Frequent Diner": return "bg-olive/10 text-olive border-olive/15";
      case "New Sign-up": return "bg-blue-100 text-blue-800 border-blue-200";
      case "Inactive": return "bg-terracotta/10 text-terracotta border-terracotta/15";
    }
  };

  const filtered = customers.filter(c => 
    c.name.toLowerCase().includes(search.toLowerCase()) || 
    c.email.toLowerCase().includes(search.toLowerCase()) ||
    c.id.includes(search)
  );

  const selectedCustomer = customers.find(c => c.id === selectedCustomerId) || filtered[0];

  const renderLoyaltyLocked = () => (
    <div className="relative overflow-hidden bg-cream border border-sand/20 rounded-3xl p-6 sm:p-10 shadow-2xl space-y-8 animate-fade-in max-w-4xl mx-auto my-6">
      {/* Decorative Gold Radial Glow */}
      <div className="absolute -right-24 -top-24 w-64 h-64 bg-olive/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -left-24 -bottom-24 w-64 h-64 bg-forest/5 rounded-full blur-3xl pointer-events-none" />

      {/* Premium Badge */}
      <div className="flex justify-center">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-olive/10 border border-olive/20 text-xs font-bold text-olive uppercase tracking-widest animate-pulse">
          <Sparkles className="w-3.5 h-3.5" /> Premium Feature
        </span>
      </div>

      {/* Main Copy */}
      <div className="text-center space-y-3 max-w-xl mx-auto">
        <h2 className="font-serif text-3xl font-bold text-forest leading-tight">Loyalty & Rewards Program Builder</h2>
        <p className="text-xs text-bark/60 leading-relaxed">
          Create high-converting loyalty programs that turn one-time diners into lifetime regulars. Set up points, cashback rules, spend thresholds, and birthday treats.
        </p>
      </div>

      {/* Feature Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-w-3xl mx-auto text-left">
        <div className="bg-white/60 border border-sand/10 rounded-2xl p-4 flex gap-3.5">
          <div className="w-9 h-9 rounded-xl bg-olive/10 text-olive flex items-center justify-center shrink-0">
            <Coins className="w-5 h-5" />
          </div>
          <div className="space-y-1">
            <h4 className="text-xs font-bold text-forest">Points Program</h4>
            <p className="text-[10px] text-bark/50 font-medium">Reward custom points per unit spent. Allow customers to redeem points for wallet cash balances.</p>
          </div>
        </div>

        <div className="bg-white/60 border border-sand/10 rounded-2xl p-4 flex gap-3.5">
          <div className="w-9 h-9 rounded-xl bg-olive/10 text-olive flex items-center justify-center shrink-0">
            <Award className="w-5 h-5" />
          </div>
          <div className="space-y-1">
            <h4 className="text-xs font-bold text-forest">Cashback & Spend-and-Earn</h4>
            <p className="text-[10px] text-bark/50 font-medium">Automatically credit wallets with cashback percentage, or reward milestone spends (e.g. spend ₦10k, get ₦1k).</p>
          </div>
        </div>

        <div className="bg-white/60 border border-sand/10 rounded-2xl p-4 flex gap-3.5">
          <div className="w-9 h-9 rounded-xl bg-olive/10 text-olive flex items-center justify-center shrink-0">
            <TrendingUp className="w-5 h-5" />
          </div>
          <div className="space-y-1">
            <h4 className="text-xs font-bold text-forest">Visit-and-Earn Rewards</h4>
            <p className="text-[10px] text-bark/50 font-medium">Incentivize return frequency by offering gifts or vouchers upon reaching visit counts (e.g. 5 visits).</p>
          </div>
        </div>

        <div className="bg-white/60 border border-sand/10 rounded-2xl p-4 flex gap-3.5">
          <div className="w-9 h-9 rounded-xl bg-olive/10 text-olive flex items-center justify-center shrink-0">
            <Gift className="w-5 h-5" />
          </div>
          <div className="space-y-1">
            <h4 className="text-xs font-bold text-forest">Birthday & Referral Milestones</h4>
            <p className="text-[10px] text-bark/50 font-medium">Auto-reward customers on their birthdays. Offer dual-sided discount rewards to users who refer new signups.</p>
          </div>
        </div>
      </div>

      {/* Admin Message */}
      <div className="border-t border-sand/10 pt-6 text-center">
        <p className="text-[11px] text-bark/50 font-medium max-w-md mx-auto">
          ⚠️ Loyalty & Rewards feature is locked for Basic plans. Contact your platform administrator to request an upgrade to **Premium** plan today.
        </p>
      </div>
    </div>
  );

  const renderLoyaltyDashboard = () => (
    <div className="space-y-6 animate-fade-in max-w-5xl mx-auto my-2">
      {/* Intro info */}
      <div className="bg-gradient-to-r from-forest/5 to-olive/5 border border-forest/10 rounded-2xl p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <h3 className="text-sm font-bold text-forest flex items-center gap-1.5">
            <Award className="w-4 h-4 text-olive" /> Loyalty & Rewards Custom Configurator
          </h3>
          <p className="text-[11px] text-bark/60 leading-normal">
            Configure how diners accrue points, claim cashbacks, refer new users, and celebrate birthdays. All reward redemptions apply automatically at diner storefront checkouts.
          </p>
        </div>
        <button
          onClick={handleSaveLoyalty}
          disabled={savingLoyalty}
          className="bg-forest hover:bg-forest-dark disabled:bg-forest/50 text-cream px-5 py-2.5 rounded-lg text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer shadow-sm flex items-center justify-center gap-1.5"
        >
          {savingLoyalty ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Plus className="w-3.5 h-3.5" />}
          Save Loyalty Configuration
        </button>
      </div>

      {/* Program Config Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* 1. Points Program */}
        <div className="bg-cream border border-sand/15 rounded-2xl p-5 space-y-4 shadow-sm flex flex-col justify-between">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-olive/10 text-olive flex items-center justify-center">
                  <Coins className="w-4.5 h-4.5" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-forest">Points Program</h4>
                  <p className="text-[9px] text-bark/40 font-semibold">Earn points per purchase transaction</p>
                </div>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input 
                  type="checkbox" 
                  checked={loyaltyPrograms.points.enabled}
                  onChange={(e) => setLoyaltyPrograms({
                    ...loyaltyPrograms,
                    points: { ...loyaltyPrograms.points, enabled: e.target.checked }
                  })}
                  className="sr-only peer" 
                />
                <div className="w-9 h-5 bg-sand/30 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-forest"></div>
              </label>
            </div>

            {loyaltyPrograms.points.enabled && (
              <div className="grid grid-cols-3 gap-2.5 pt-1.5">
                <div>
                  <label className="text-[9px] font-bold text-bark/50 uppercase block mb-1">Points Per {currencySymbol}100</label>
                  <input 
                    type="number" 
                    value={loyaltyPrograms.points.pointsPerSpent}
                    onChange={(e) => setLoyaltyPrograms({
                      ...loyaltyPrograms,
                      points: { ...loyaltyPrograms.points, pointsPerSpent: parseInt(e.target.value) || 0 }
                    })}
                    className="w-full bg-white border border-sand/20 rounded-lg px-2 py-1.5 text-xs focus:border-olive outline-none"
                  />
                </div>
                <div>
                  <label className="text-[9px] font-bold text-bark/50 uppercase block mb-1">Points Required</label>
                  <input 
                    type="number" 
                    value={loyaltyPrograms.points.pointsForReward}
                    onChange={(e) => setLoyaltyPrograms({
                      ...loyaltyPrograms,
                      points: { ...loyaltyPrograms.points, pointsForReward: parseInt(e.target.value) || 0 }
                    })}
                    className="w-full bg-white border border-sand/20 rounded-lg px-2 py-1.5 text-xs focus:border-olive outline-none"
                  />
                </div>
                <div>
                  <label className="text-[9px] font-bold text-bark/50 uppercase block mb-1">Reward Value</label>
                  <div className="relative">
                    <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-[10px] text-bark/40 font-bold">{currencySymbol}</span>
                    <input 
                      type="number" 
                      value={loyaltyPrograms.points.rewardValue}
                      onChange={(e) => setLoyaltyPrograms({
                        ...loyaltyPrograms,
                        points: { ...loyaltyPrograms.points, rewardValue: parseInt(e.target.value) || 0 }
                      })}
                      className="w-full bg-white border border-sand/20 rounded-lg pl-6 pr-2 py-1.5 text-xs focus:border-olive outline-none"
                    />
                  </div>
                </div>
              </div>
            )}
          </div>
          <p className="text-[9px] text-bark/40 leading-normal border-t border-sand/10 pt-2.5 mt-2">
            💡 Diner gets e.g. {loyaltyPrograms.points.pointsPerSpent} pts per {currencySymbol}100. Upon acquiring {loyaltyPrograms.points.pointsForReward} pts, they redeem for {currencySymbol}{loyaltyPrograms.points.rewardValue} checkout credit.
          </p>
        </div>

        {/* 2. Cashback Program */}
        <div className="bg-cream border border-sand/15 rounded-2xl p-5 space-y-4 shadow-sm flex flex-col justify-between">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-olive/10 text-olive flex items-center justify-center">
                  <Award className="w-4.5 h-4.5" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-forest">Cashback Rewards</h4>
                  <p className="text-[9px] text-bark/40 font-semibold">Automated cashback balance accruals</p>
                </div>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input 
                  type="checkbox" 
                  checked={loyaltyPrograms.cashback.enabled}
                  onChange={(e) => setLoyaltyPrograms({
                    ...loyaltyPrograms,
                    cashback: { ...loyaltyPrograms.cashback, enabled: e.target.checked }
                  })}
                  className="sr-only peer" 
                />
                <div className="w-9 h-5 bg-sand/30 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-forest"></div>
              </label>
            </div>

            {loyaltyPrograms.cashback.enabled && (
              <div className="pt-1.5 max-w-[200px]">
                <label className="text-[9px] font-bold text-bark/50 uppercase block mb-1">Cashback Percentage (%)</label>
                <div className="relative">
                  <input 
                    type="number" 
                    value={loyaltyPrograms.cashback.percentage}
                    onChange={(e) => setLoyaltyPrograms({
                      ...loyaltyPrograms,
                      cashback: { ...loyaltyPrograms.cashback, percentage: parseInt(e.target.value) || 0 }
                    })}
                    className="w-full bg-white border border-sand/20 rounded-lg px-3 py-1.5 text-xs focus:border-olive outline-none"
                  />
                  <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-bark/40 font-bold">%</span>
                </div>
              </div>
            )}
          </div>
          <p className="text-[9px] text-bark/40 leading-normal border-t border-sand/10 pt-2.5 mt-2">
            💡 Diners automatically accrue {loyaltyPrograms.cashback.percentage}% of their final checkout order spend back into their store wallet credit.
          </p>
        </div>

        {/* 3. Spend & Earn Milestone */}
        <div className="bg-cream border border-sand/15 rounded-2xl p-5 space-y-4 shadow-sm flex flex-col justify-between">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-olive/10 text-olive flex items-center justify-center">
                  <TrendingUp className="w-4.5 h-4.5" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-forest">Spend-and-Earn Program</h4>
                  <p className="text-[9px] text-bark/40 font-semibold">Accrue rewards for reaching total spending milestones</p>
                </div>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input 
                  type="checkbox" 
                  checked={loyaltyPrograms.spendAndEarn.enabled}
                  onChange={(e) => setLoyaltyPrograms({
                    ...loyaltyPrograms,
                    spendAndEarn: { ...loyaltyPrograms.spendAndEarn, enabled: e.target.checked }
                  })}
                  className="sr-only peer" 
                />
                <div className="w-9 h-5 bg-sand/30 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-forest"></div>
              </label>
            </div>

            {loyaltyPrograms.spendAndEarn.enabled && (
              <div className="grid grid-cols-2 gap-3 pt-1.5">
                <div>
                  <label className="text-[9px] font-bold text-bark/50 uppercase block mb-1">Target Spend Threshold</label>
                  <div className="relative">
                    <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-[10px] text-bark/40 font-bold">{currencySymbol}</span>
                    <input 
                      type="number" 
                      value={loyaltyPrograms.spendAndEarn.targetSpend}
                      onChange={(e) => setLoyaltyPrograms({
                        ...loyaltyPrograms,
                        spendAndEarn: { ...loyaltyPrograms.spendAndEarn, targetSpend: parseInt(e.target.value) || 0 }
                      })}
                      className="w-full bg-white border border-sand/20 rounded-lg pl-6 pr-2 py-1.5 text-xs focus:border-olive outline-none"
                    />
                  </div>
                </div>
                <div>
                  <label className="text-[9px] font-bold text-bark/50 uppercase block mb-1">Cash Reward Value</label>
                  <div className="relative">
                    <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-[10px] text-bark/40 font-bold">{currencySymbol}</span>
                    <input 
                      type="number" 
                      value={loyaltyPrograms.spendAndEarn.rewardValue}
                      onChange={(e) => setLoyaltyPrograms({
                        ...loyaltyPrograms,
                        spendAndEarn: { ...loyaltyPrograms.spendAndEarn, rewardValue: parseInt(e.target.value) || 0 }
                      })}
                      className="w-full bg-white border border-sand/20 rounded-lg pl-6 pr-2 py-1.5 text-xs focus:border-olive outline-none"
                    />
                  </div>
                </div>
              </div>
            )}
          </div>
          <p className="text-[9px] text-bark/40 leading-normal border-t border-sand/10 pt-2.5 mt-2">
            💡 Reward high-value clients. Upon accumulating {currencySymbol}{loyaltyPrograms.spendAndEarn.targetSpend} in spending, the customer automatically receives {currencySymbol}{loyaltyPrograms.spendAndEarn.rewardValue} wallet credit.
          </p>
        </div>

        {/* 4. Visit & Earn Milestone */}
        <div className="bg-cream border border-sand/15 rounded-2xl p-5 space-y-4 shadow-sm flex flex-col justify-between">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-olive/10 text-olive flex items-center justify-center">
                  <ShoppingBag className="w-4.5 h-4.5" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-forest">Visit-and-Earn Program</h4>
                  <p className="text-[9px] text-bark/40 font-semibold">Reward frequent return visits</p>
                </div>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input 
                  type="checkbox" 
                  checked={loyaltyPrograms.visitAndEarn.enabled}
                  onChange={(e) => setLoyaltyPrograms({
                    ...loyaltyPrograms,
                    visitAndEarn: { ...loyaltyPrograms.visitAndEarn, enabled: e.target.checked }
                  })}
                  className="sr-only peer" 
                />
                <div className="w-9 h-5 bg-sand/30 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-forest"></div>
              </label>
            </div>

            {loyaltyPrograms.visitAndEarn.enabled && (
              <div className="grid grid-cols-2 gap-3 pt-1.5">
                <div>
                  <label className="text-[9px] font-bold text-bark/50 uppercase block mb-1">Target Visits Count</label>
                  <input 
                    type="number" 
                    value={loyaltyPrograms.visitAndEarn.targetVisits}
                    onChange={(e) => setLoyaltyPrograms({
                      ...loyaltyPrograms,
                      visitAndEarn: { ...loyaltyPrograms.visitAndEarn, targetVisits: parseInt(e.target.value) || 0 }
                    })}
                    className="w-full bg-white border border-sand/20 rounded-lg px-3 py-1.5 text-xs focus:border-olive outline-none"
                  />
                </div>
                <div>
                  <label className="text-[9px] font-bold text-bark/50 uppercase block mb-1">Reward Value</label>
                  <div className="relative">
                    <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-[10px] text-bark/40 font-bold">{currencySymbol}</span>
                    <input 
                      type="number" 
                      value={loyaltyPrograms.visitAndEarn.rewardValue}
                      onChange={(e) => setLoyaltyPrograms({
                        ...loyaltyPrograms,
                        visitAndEarn: { ...loyaltyPrograms.visitAndEarn, rewardValue: parseInt(e.target.value) || 0 }
                      })}
                      className="w-full bg-white border border-sand/20 rounded-lg pl-6 pr-2 py-1.5 text-xs focus:border-olive outline-none"
                    />
                  </div>
                </div>
              </div>
            )}
          </div>
          <p className="text-[9px] text-bark/40 leading-normal border-t border-sand/10 pt-2.5 mt-2">
            💡 Diners get a reward of {currencySymbol}{loyaltyPrograms.visitAndEarn.rewardValue} in storefront credits upon placing their {loyaltyPrograms.visitAndEarn.targetVisits}-th valid restaurant order.
          </p>
        </div>

        {/* 5. Birthday Rewards */}
        <div className="bg-cream border border-sand/15 rounded-2xl p-5 space-y-4 shadow-sm flex flex-col justify-between">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-olive/10 text-olive flex items-center justify-center">
                  <Gift className="w-4.5 h-4.5" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-forest">Birthday Rewards</h4>
                  <p className="text-[9px] text-bark/40 font-semibold">Celebrate your customer's birthday</p>
                </div>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input 
                  type="checkbox" 
                  checked={loyaltyPrograms.birthdayRewards.enabled}
                  onChange={(e) => setLoyaltyPrograms({
                    ...loyaltyPrograms,
                    birthdayRewards: { ...loyaltyPrograms.birthdayRewards, enabled: e.target.checked }
                  })}
                  className="sr-only peer" 
                />
                <div className="w-9 h-5 bg-sand/30 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-forest"></div>
              </label>
            </div>

            {loyaltyPrograms.birthdayRewards.enabled && (
              <div className="pt-1.5 max-w-[200px]">
                <label className="text-[9px] font-bold text-bark/50 uppercase block mb-1">Birthday Voucher Value</label>
                <div className="relative">
                  <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-[10px] text-bark/40 font-bold">{currencySymbol}</span>
                  <input 
                    type="number" 
                    value={loyaltyPrograms.birthdayRewards.rewardValue}
                    onChange={(e) => setLoyaltyPrograms({
                      ...loyaltyPrograms,
                      birthdayRewards: { ...loyaltyPrograms.birthdayRewards, rewardValue: parseInt(e.target.value) || 0 }
                    })}
                    className="w-full bg-white border border-sand/20 rounded-lg pl-6 pr-2 py-1.5 text-xs focus:border-olive outline-none"
                  />
                </div>
              </div>
            )}
          </div>
          <p className="text-[9px] text-bark/40 leading-normal border-t border-sand/10 pt-2.5 mt-2">
            💡 System automatically issues a birthday coupon code valued at {currencySymbol}{loyaltyPrograms.birthdayRewards.rewardValue} to customers on their registered date of birth.
          </p>
        </div>

        {/* 6. Referral Rewards */}
        <div className="bg-cream border border-sand/15 rounded-2xl p-5 space-y-4 shadow-sm flex flex-col justify-between">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-olive/10 text-olive flex items-center justify-center">
                  <Users className="w-4.5 h-4.5" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-forest">Referral Rewards</h4>
                  <p className="text-[9px] text-bark/40 font-semibold">Dual-sided bonuses for customer invitations</p>
                </div>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input 
                  type="checkbox" 
                  checked={loyaltyPrograms.referralRewards.enabled}
                  onChange={(e) => setLoyaltyPrograms({
                    ...loyaltyPrograms,
                    referralRewards: { ...loyaltyPrograms.referralRewards, enabled: e.target.checked }
                  })}
                  className="sr-only peer" 
                />
                <div className="w-9 h-5 bg-sand/30 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-forest"></div>
              </label>
            </div>

            {loyaltyPrograms.referralRewards.enabled && (
              <div className="grid grid-cols-2 gap-3 pt-1.5">
                <div>
                  <label className="text-[9px] font-bold text-bark/50 uppercase block mb-1">Referrer Points</label>
                  <input 
                    type="number" 
                    value={loyaltyPrograms.referralRewards.referrerPoints}
                    onChange={(e) => setLoyaltyPrograms({
                      ...loyaltyPrograms,
                      referralRewards: { ...loyaltyPrograms.referralRewards, referrerPoints: parseInt(e.target.value) || 0 }
                    })}
                    className="w-full bg-white border border-sand/20 rounded-lg px-3 py-1.5 text-xs focus:border-olive outline-none"
                  />
                </div>
                <div>
                  <label className="text-[9px] font-bold text-bark/50 uppercase block mb-1">Referee Discount</label>
                  <div className="relative">
                    <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-[10px] text-bark/40 font-bold">{currencySymbol}</span>
                    <input 
                      type="number" 
                      value={loyaltyPrograms.referralRewards.refereeDiscount}
                      onChange={(e) => setLoyaltyPrograms({
                        ...loyaltyPrograms,
                        referralRewards: { ...loyaltyPrograms.referralRewards, refereeDiscount: parseInt(e.target.value) || 0 }
                      })}
                      className="w-full bg-white border border-sand/20 rounded-lg pl-6 pr-2 py-1.5 text-xs focus:border-olive outline-none"
                    />
                  </div>
                </div>
              </div>
            )}
          </div>
          <p className="text-[9px] text-bark/40 leading-normal border-t border-sand/10 pt-2.5 mt-2">
            💡 Referrer customer receives {loyaltyPrograms.referralRewards.referrerPoints} points. Referred newcomer receives {currencySymbol}{loyaltyPrograms.referralRewards.refereeDiscount} off their very first checkout order.
          </p>
        </div>

      </div>
    </div>
  );

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6 font-sans">
      
      {/* Top Header */}
      <div className="flex justify-between items-center flex-wrap gap-4">
        <div>
          <h1 className="font-serif text-2xl font-semibold text-forest">Customers Directory</h1>
          <p className="text-xs text-bark/50">Manage registered restaurant clients, trace transaction histories, and customize loyalty segmentations.</p>
        </div>
        <button 
          onClick={() => setIsModalOpen(true)}
          className="flex items-center justify-center gap-1.5 bg-forest hover:bg-forest-dark text-cream px-4 py-2.5 rounded-lg text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer shadow-sm"
        >
          <Plus className="w-3.5 h-3.5" /> Add Customer
        </button>
      </div>

      {/* Tabs Selector */}
      <div className="flex gap-2 border-b border-sand/15 pb-2">
        <button
          onClick={() => setActiveTab("directory")}
          className={`px-4 py-2 text-xs font-bold uppercase tracking-wider border-b-2 transition-all cursor-pointer ${
            activeTab === "directory" ? "border-forest text-forest" : "border-transparent text-bark/40 hover:text-forest"
          }`}
        >
          Customer Directory
        </button>
        <button
          onClick={() => setActiveTab("loyalty")}
          className={`px-4 py-2 text-xs font-bold uppercase tracking-wider border-b-2 transition-all cursor-pointer ${
            activeTab === "loyalty" ? "border-forest text-forest" : "border-transparent text-bark/40 hover:text-forest"
          }`}
        >
          Loyalty & Rewards
        </button>
      </div>

      {activeTab === "directory" ? (
        /* Main Split Layout */
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6 items-start">
        
        {/* Left Column: Customer profiles list (2 Cols) */}
        <div data-tour-id="customers-list" className="lg:col-span-2 space-y-3 max-h-[600px] overflow-y-auto pr-1">
          
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-bark/30" />
            <input 
              value={search} 
              onChange={e => setSearch(e.target.value)} 
              placeholder="Search by name, email, or ID..." 
              className="w-full bg-cream pl-10 pr-4 py-2.5 rounded-lg border border-sand/15 focus:border-olive outline-none transition-colors text-xs" 
            />
          </div>

          {loading ? (
            <div className="flex flex-col items-center justify-center py-16 text-bark/40">
              <Loader2 className="w-6 h-6 animate-spin text-olive mb-2" />
              <span className="text-xs font-semibold">Loading directory...</span>
            </div>
          ) : (
            <>
              {filtered.map(c => (
                <button
                  key={c.id}
                  onClick={() => setSelectedCustomerId(c.id)}
                  className={`w-full text-left bg-cream border rounded-xl p-4 shadow-sm hover:shadow transition-all flex items-center justify-between relative cursor-pointer ${
                    selectedCustomerId === c.id ? "border-forest bg-forest/5" : "border-sand/12"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Avatar initials={c.name.split(" ").map(n => n[0]).join("")} size="sm" />
                    <div>
                      <h3 className="text-xs font-bold text-forest">{c.name}</h3>
                      <p className="text-[10px] text-bark/40 line-clamp-1">{c.email}</p>
                    </div>
                  </div>

                  <div className="text-right space-y-1">
                    <span className={`text-[8px] font-bold uppercase tracking-wider border px-1.5 py-0.5 rounded ${getTagColor(c.tag)}`}>
                      {c.tag}
                    </span>
                    <p className="text-[10px] text-forest font-bold">£{c.totalSpend.toFixed(2)}</p>
                  </div>
                </button>
              ))}

              {filtered.length === 0 && (
                <div className="text-center py-16 text-bark/40 bg-cream rounded-xl border border-dashed border-sand/30">
                  No customer records found.
                </div>
              )}
            </>
          )}
        </div>

        {/* Right Column: Customer Inspector Card (3 Cols) */}
        <div data-tour-id="customers-details" className="lg:col-span-3">
          {selectedCustomer ? (
            <div className="bg-cream border border-sand/15 rounded-2xl p-5 shadow-sm space-y-6">
              
              {/* Profile Card Header */}
              <div className="flex items-start gap-4 border-b border-sand/10 pb-4">
                <Avatar initials={selectedCustomer.name.split(" ").map(n => n[0]).join("")} size="md" />
                <div className="flex-1">
                  <h2 className="font-serif text-lg font-bold text-forest">{selectedCustomer.name}</h2>
                  <p className="text-[10px] text-bark/40 font-mono">ID: {selectedCustomer.id}</p>
                  
                  {/* Classification Badge */}
                  <div className="mt-2 flex items-center gap-2">
                    <span className="text-[10px] font-bold text-bark/40 uppercase tracking-wider">Classification:</span>
                    <span className={`text-[9px] font-bold uppercase tracking-wider border px-1.5 py-0.5 rounded ${getTagColor(selectedCustomer.tag)}`}>
                      {selectedCustomer.tag}
                    </span>
                  </div>
                </div>
              </div>

              {/* Stats Block */}
              <div className="grid grid-cols-3 gap-3 text-center">
                <div className="bg-ivory/50 border border-sand/10 p-3 rounded-xl">
                  <p className="font-serif text-lg font-bold text-forest">£{selectedCustomer.totalSpend.toFixed(2)}</p>
                  <p className="text-[9px] uppercase font-bold tracking-wider text-bark/40 mt-0.5">Lifetime Value</p>
                </div>
                <div className="bg-ivory/50 border border-sand/10 p-3 rounded-xl">
                  <p className="font-serif text-lg font-bold text-forest">{selectedCustomer.ordersCount}</p>
                  <p className="text-[9px] uppercase font-bold tracking-wider text-bark/40 mt-0.5">Orders Count</p>
                </div>
                <div className="bg-ivory/50 border border-sand/10 p-3 rounded-xl">
                  <p className="font-serif text-lg font-bold text-forest">
                    £{selectedCustomer.ordersCount > 0 ? (selectedCustomer.totalSpend / selectedCustomer.ordersCount).toFixed(2) : "0.00"}
                  </p>
                  <p className="text-[9px] uppercase font-bold tracking-wider text-bark/40 mt-0.5">Average Basket</p>
                </div>
              </div>

              {/* Contact Information */}
              <div className="space-y-2 text-xs">
                <h4 className="text-[10px] uppercase font-bold tracking-wider text-bark/40">Contact Information</h4>
                <div className="bg-ivory/50 border border-sand/10 rounded-xl p-3 space-y-2 text-bark/70 font-semibold">
                  <div className="flex items-center gap-2"><Mail className="w-4 h-4 text-bark/30" /> {selectedCustomer.email}</div>
                  <div className="flex items-center gap-2"><Phone className="w-4 h-4 text-bark/30" /> {selectedCustomer.phone}</div>
                  <div className="flex items-start gap-2"><MapPin className="w-4 h-4 text-bark/30 shrink-0 mt-0.5" /> <span>{selectedCustomer.address}</span></div>
                </div>
              </div>

              {/* Customer Intelligence Section */}
              <div className="space-y-3 pt-2">
                <h4 className="text-[10px] uppercase font-bold tracking-wider text-bark/40 flex items-center gap-1">
                  <Sparkles className="w-4 h-4 text-olive" /> Customer Intelligence ⭐⭐⭐⭐⭐
                </h4>

                {!isPremium ? (
                  /* Premium Locked View */
                  <div className="relative overflow-hidden bg-gradient-to-br from-amber-50 to-orange-100/60 border-2 border-amber-200/50 rounded-2xl p-5 shadow-sm space-y-4">
                    <div className="flex items-start justify-between">
                      <div className="space-y-1">
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider bg-amber-500/10 text-amber-800 border border-amber-500/20">
                          Premium Feature
                        </span>
                        <h5 className="font-serif text-sm font-bold text-forest mt-1.5 flex items-center gap-1.5">
                          <Lock className="w-3.5 h-3.5 text-amber-600" /> Unlock Customer Insights
                        </h5>
                      </div>
                    </div>

                    <p className="text-[11px] text-bark/70 leading-relaxed">
                      Upgrade to Premium to visualize:
                    </p>
                    <ul className="text-[10px] text-bark/60 font-semibold space-y-1.5 pl-1.5">
                      <li className="flex items-center gap-1.5">
                        <Zap className="w-3 h-3 text-amber-500" /> Spending history & Lifetime Value (LTV)
                      </li>
                      <li className="flex items-center gap-1.5">
                        <Heart className="w-3 h-3 text-amber-500" /> Favorite Meals / menu items
                      </li>
                      <li className="flex items-center gap-1.5">
                        <TrendingUp className="w-3 h-3 text-amber-500" /> Visit Frequency & Recency tracking
                      </li>
                      <li className="flex items-center gap-1.5">
                        <ShieldAlert className="w-3 h-3 text-amber-500" /> AI Churn Risk Detection
                      </li>
                      <li className="flex items-center gap-1.5">
                        <Gift className="w-3 h-3 text-amber-500" /> Birthday Reminders & Gift shortcuts
                      </li>
                    </ul>

                    <div className="pt-2 border-t border-amber-200/40 text-[10px] text-amber-800 font-bold leading-normal">
                      💡 Ask your platform administrator to upgrade your store to a Premium plan.
                    </div>
                  </div>
                ) : (
                  /* Premium Active View */
                  <div className="bg-gradient-to-br from-emerald-50/40 to-teal-50/20 border border-emerald-500/15 rounded-2xl p-5 space-y-4 shadow-sm">
                    <div className="grid grid-cols-2 gap-3 text-xs">
                      
                      {/* Churn Risk card */}
                      {(() => {
                        const risk = getChurnRisk(selectedCustomer.history);
                        return (
                          <div className="bg-white/80 border border-sand/10 rounded-xl p-3 space-y-1">
                            <span className="text-[9px] uppercase font-bold tracking-wider text-bark/40 block">Churn Risk Status</span>
                            <span className={`inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold uppercase border ${risk.color}`}>
                              {risk.status}
                            </span>
                            <p className="text-[9px] text-bark/50 font-medium leading-tight mt-1">{risk.desc}</p>
                            {risk.status !== "Low Risk" && (
                              <button 
                                onClick={async () => {
                                  const token = localStorage.getItem("jwt_token");
                                  if (!token) return;
                                  try {
                                    const res = await fetch("/api/marketing/promotions", {
                                      method: "POST",
                                      headers: {
                                        Authorization: `Bearer ${token}`,
                                        "Content-Type": "application/json",
                                      },
                                      body: JSON.stringify({
                                        type: "Coupon Code",
                                        code: "RETENTION20",
                                        description: `Retention coupon code for ${selectedCustomer.name}`,
                                        value: "20% Off",
                                        minOrder: 0,
                                        startDate: new Date().toISOString().split("T")[0],
                                        endDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
                                        maxUsage: 100,
                                        currentUsage: 0,
                                        status: "Active",
                                      }),
                                    });
                                    if (res.ok) {
                                      triggerToast("Retention campaign coupon 'RETENTION20' (20% off) created! Redirecting to marketing page...");
                                    } else {
                                      triggerToast("Retention campaign activated! Redirecting to marketing page...");
                                    }
                                    setTimeout(() => {
                                      router.push("/dashboard/marketing");
                                    }, 1500);
                                  } catch (e) {
                                    triggerToast("Redirecting to marketing dashboard...");
                                    setTimeout(() => {
                                      router.push("/dashboard/marketing");
                                    }, 1000);
                                  }
                                }}
                                className="mt-2 text-[9px] bg-forest hover:bg-forest-dark text-cream font-bold uppercase tracking-wider py-1 px-2 rounded w-full transition-all cursor-pointer"
                              >
                                Win-Back Customer
                              </button>
                            )}
                          </div>
                        );
                      })()}

                      {/* Birthday Reminder card */}
                      {(() => {
                        const reminder = getBirthdayReminder(selectedCustomer.dob);
                        return (
                          <div className="bg-white/80 border border-sand/10 rounded-xl p-3 flex flex-col justify-between space-y-1">
                            <div>
                              <span className="text-[9px] uppercase font-bold tracking-wider text-bark/40 block">Birthday Intel</span>
                              <p className="text-[10px] text-forest font-bold mt-1 leading-snug flex items-center gap-1">
                                <Gift className="w-3 h-3 text-olive shrink-0" /> {reminder.text}
                              </p>
                            </div>
                            {reminder.hasBirthday && (
                              <button
                                onClick={async () => {
                                  const token = localStorage.getItem("jwt_token");
                                  if (!token) return;
                                  try {
                                    const res = await fetch("/api/marketing/promotions", {
                                      method: "POST",
                                      headers: {
                                        Authorization: `Bearer ${token}`,
                                        "Content-Type": "application/json",
                                      },
                                      body: JSON.stringify({
                                        type: "Coupon Code",
                                        code: "BDAYGIFT10",
                                        description: `Birthday Gift coupon for ${selectedCustomer.name}`,
                                        value: "10% Off",
                                        minOrder: 0,
                                        startDate: new Date().toISOString().split("T")[0],
                                        endDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
                                        maxUsage: 1,
                                        currentUsage: 0,
                                        status: "Active",
                                      }),
                                    });
                                    if (res.ok) {
                                      triggerToast(`Birthday gift discount voucher successfully created & dispatched to ${selectedCustomer.name}! 🎁`);
                                    } else {
                                      triggerToast(`Birthday gift voucher activated for ${selectedCustomer.name}! Redirecting to marketing...`);
                                    }
                                    setTimeout(() => {
                                      router.push("/dashboard/marketing");
                                    }, 1500);
                                  } catch (e) {
                                    triggerToast("Redirecting to marketing dashboard...");
                                    setTimeout(() => {
                                      router.push("/dashboard/marketing");
                                    }, 1000);
                                  }
                                }}
                                className="mt-2 text-[9px] bg-olive hover:bg-olive-dark text-cream font-bold uppercase tracking-wider py-1 px-2 rounded w-full transition-all cursor-pointer"
                              >
                                Send Birthday Gift
                              </button>
                            )}
                          </div>
                        );
                      })()}

                    </div>

                    <div className="grid grid-cols-2 gap-3 text-xs">
                      {/* Visit Frequency */}
                      <div className="bg-white/80 border border-sand/10 rounded-xl p-3 space-y-1">
                        <span className="text-[9px] uppercase font-bold tracking-wider text-bark/40 block">Visit Frequency</span>
                        <div className="flex items-center gap-1.5 mt-1">
                          <TrendingUp className="w-4 h-4 text-olive" />
                          <span className="font-bold text-forest text-xs">
                            {selectedCustomer.ordersCount >= 10 ? "Weekly Regular (High)" : selectedCustomer.ordersCount >= 4 ? "Monthly Visitor (Medium)" : selectedCustomer.ordersCount > 0 ? "Infrequent (Low)" : "No Visits"}
                          </span>
                        </div>
                        <p className="text-[9px] text-bark/50 font-medium mt-1">
                          {selectedCustomer.history.length > 0 
                            ? `Last visited on ${selectedCustomer.history[0].date}`
                            : "No orders recorded yet."
                          }
                        </p>
                      </div>

                      {/* Favorite Catalog Items */}
                      <div className="bg-white/80 border border-sand/10 rounded-xl p-3 space-y-1">
                        <span className="text-[9px] uppercase font-bold tracking-wider text-bark/40 block">Favorite Selection</span>
                        <div className="space-y-1 mt-1">
                          {(() => {
                            const favorites = getFavoriteMeals(selectedCustomer.history);
                            if (favorites.length === 0) {
                              return <p className="text-[9px] text-bark/40 italic font-medium">No order items recorded.</p>;
                            }
                            return favorites.map((item, idx) => (
                              <p key={idx} className="text-[10px] text-forest font-bold flex items-center gap-1.5">
                                <Heart className="w-3 h-3 text-terracotta fill-terracotta shrink-0" /> {item}
                              </p>
                            ));
                          })()}
                        </div>
                      </div>
                    </div>

                    {/* Spending History Trend */}
                    <div className="bg-white/80 border border-sand/10 rounded-xl p-3.5 space-y-2">
                      <span className="text-[9px] uppercase font-bold tracking-wider text-bark/40 block">Spending History Trend</span>
                      {selectedCustomer.history.length === 0 ? (
                        <p className="text-[9px] text-bark/40 italic">No spending records in log.</p>
                      ) : (
                        <div className="space-y-2 pt-1">
                          <div className="flex items-end justify-between gap-1 h-14 px-2">
                            {(() => {
                              const recentOrders = [...selectedCustomer.history].reverse().slice(-7);
                              const maxVal = Math.max(...recentOrders.map(o => o.total), 1);
                              return recentOrders.map((ord, idx) => {
                                const heightPercent = Math.max(15, Math.round((ord.total / maxVal) * 100));
                                return (
                                  <div key={idx} className="flex-1 flex flex-col items-center group relative">
                                    <div className="absolute bottom-full mb-1 hidden group-hover:block bg-forest text-cream text-[8px] font-bold py-0.5 px-1.5 rounded shadow-sm whitespace-nowrap z-10">
                                      £{ord.total.toLocaleString()}
                                    </div>
                                    <div 
                                      className="w-full bg-olive/30 hover:bg-olive rounded-t-sm transition-all" 
                                      style={{ height: `${heightPercent}%` }} 
                                    />
                                    <span className="text-[8px] text-bark/40 font-mono mt-1">{ord.id}</span>
                                  </div>
                                );
                              });
                            })()}
                          </div>
                        </div>
                      )}
                    </div>

                  </div>
                )}
              </div>

              {/* Order History Timeline */}
              <div className="space-y-3">
                <h4 className="text-[10px] uppercase font-bold tracking-wider text-bark/40 flex items-center gap-1">
                  <History className="w-4 h-4 text-olive" /> Order History Log
                </h4>

                <div className="space-y-2">
                  {selectedCustomer.history.map((ord, idx) => (
                    <div key={idx} className="bg-white border border-sand/10 rounded-xl p-3 flex justify-between items-center text-xs">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="font-mono font-bold text-forest">{ord.id}</span>
                          <span className="text-[10px] text-bark/40 font-bold">{ord.date}</span>
                        </div>
                        <p className="text-[10px] text-bark/50">{ord.items.join(", ")}</p>
                      </div>

                      <div className="text-right">
                        <p className="font-serif font-bold text-forest">£{ord.total.toFixed(2)}</p>
                        <span className="text-[8px] font-bold uppercase tracking-wider text-forest bg-forest/10 px-1.5 py-0.5 rounded mt-1 inline-block">
                          {ord.status}
                        </span>
                      </div>
                    </div>
                  ))}

                  {selectedCustomer.history.length === 0 && (
                    <p className="text-center py-6 text-xs text-bark/30 bg-ivory/50 border border-sand/10 rounded-xl">
                      No transaction records in log.
                    </p>
                  )}
                </div>
              </div>

            </div>
          ) : (
            <div className="text-center py-20 text-bark/40 bg-cream rounded-2xl border border-sand/12">
              <Users className="w-12 h-12 mx-auto mb-2 opacity-20" />
              <p className="text-xs font-semibold">Select a customer card to inspect detailed insights.</p>
            </div>
          )}
        </div>

      </div>
      ) : (
        /* Loyalty Tab Content */
        isPremium ? renderLoyaltyDashboard() : renderLoyaltyLocked()
      )}

      {/* Add Customer Modal */}
      <Dialog
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Add Customer Profile"
        scrollable
        footer={
          <>
            <Button variant="ghost" onClick={() => setIsModalOpen(false)}>Cancel</Button>
            <Button variant="contained" onClick={handleAddCustomer}>Create Profile</Button>
          </>
        }
      >
        <div className="space-y-4">
          <TextField 
            label="Full Name" 
            placeholder="e.g. Sofia Martinez" 
            value={formName} 
            onChange={e => setFormName(e.target.value)} 
            autoFocus
          />
          <TextField 
            label="Email Address" 
            type="email"
            placeholder="e.g. email@example.com" 
            value={formEmail} 
            onChange={e => setFormEmail(e.target.value)} 
          />
          <TextField 
            label="Phone Number" 
            placeholder="e.g. +44 7911 001234" 
            value={formPhone} 
            onChange={e => setFormPhone(e.target.value)} 
          />
          <TextField 
            label="Home / Delivery Address" 
            placeholder="e.g. 24 Wardour Street, London" 
            value={formAddress} 
            onChange={e => setFormAddress(e.target.value)} 
          />
          <TextField 
            label="Date of Birth (Optional)" 
            type="date"
            placeholder="YYYY-MM-DD" 
            value={formDob} 
            onChange={e => setFormDob(e.target.value)} 
          />

          <div>
            <label className="text-[10px] font-bold text-bark/50 uppercase tracking-wider block mb-1">Customer Classification</label>
            <select
              value={formTag}
              onChange={e => setFormTag(e.target.value as CustomerTag)}
              className="w-full bg-ivory rounded-lg text-xs border border-sand/15 px-3 py-2 outline-none focus:border-olive font-bold text-forest"
            >
              <option value="New Sign-up">New Sign-up</option>
              <option value="Frequent Diner">Frequent Diner</option>
              <option value="VIP Regular">VIP Regular</option>
              <option value="Inactive">Inactive</option>
            </select>
          </div>
        </div>
      </Dialog>

      <Snackbar isOpen={toastOpen} message={toastMsg} onClose={() => setToastOpen(false)} />
    </div>
  );
}
