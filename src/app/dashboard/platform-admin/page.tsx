"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  ShieldAlert, Users, Coins, TrendingUp, CreditCard, Search,
  Loader2, Edit, Check, X, ShieldCheck, Sparkles, Building2,
  Calendar, CheckCircle, ArrowRightLeft, DollarSign, Wallet
} from "lucide-react";

export default function PlatformAdminDashboard() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<"merchants" | "billing" | "analytics">("merchants");

  // Synchronize activeTab with URL query parameter
  useEffect(() => {
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      const tab = params.get("tab");
      if (tab === "merchants" || tab === "billing" || tab === "analytics") {
        setActiveTab(tab);
      }
    }
  }, [router]);

  const handleTabChange = (tab: "merchants" | "billing" | "analytics") => {
    setActiveTab(tab);
    window.history.pushState(null, "", `/dashboard/platform-admin?tab=${tab}`);
  };
  
  // Loading & Data states
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [merchants, setMerchants] = useState<any[]>([]);
  const [billing, setBilling] = useState<any[]>([]);
  const [analytics, setAnalytics] = useState<any>(null);

  // Search & Filter states
  const [merchantSearch, setMerchantSearch] = useState("");
  const [billingSearch, setBillingSearch] = useState("");

  // Edit credits modal state
  const [editingMerchant, setEditingMerchant] = useState<any | null>(null);
  const [newCredits, setNewCredits] = useState<number>(0);
  const [updatingCredits, setUpdatingCredits] = useState(false);

  // Authenticate user is PlatformAdmin
  useEffect(() => {
    const role = localStorage.getItem("user_role");
    if (role !== "PlatformAdmin") {
      router.push("/login");
    }
  }, [router]);

  const fetchData = async () => {
    setLoading(true);
    setError("");
    const token = localStorage.getItem("jwt_token");
    if (!token) {
      setError("No authentication token found. Please sign in again.");
      setLoading(false);
      return;
    }

    try {
      // Fetch all three pieces of data in parallel
      const [merchantsRes, billingRes, analyticsRes] = await Promise.all([
        fetch("/api/platform-admin/merchants", {
          headers: { Authorization: `Bearer ${token}` }
        }),
        fetch("/api/platform-admin/billing", {
          headers: { Authorization: `Bearer ${token}` }
        }),
        fetch("/api/platform-admin/analytics", {
          headers: { Authorization: `Bearer ${token}` }
        })
      ]);

      if (!merchantsRes.ok || !billingRes.ok || !analyticsRes.ok) {
        throw new Error("Failed to load platform data. Please check authorization.");
      }

      const merchantsData = await merchantsRes.json();
      const billingData = await billingRes.json();
      const analyticsData = await analyticsRes.json();

      setMerchants(merchantsData);
      setBilling(billingData);
      setAnalytics(analyticsData);
    } catch (err: any) {
      console.error(err);
      setError(err.message || "An unexpected error occurred while fetching platform data.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleUpdateCreditsSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingMerchant) return;
    setUpdatingCredits(true);

    const token = localStorage.getItem("jwt_token");
    try {
      const res = await fetch(`/api/platform-admin/merchants/${editingMerchant._id}/credits`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ credits: newCredits })
      });

      if (!res.ok) {
        throw new Error("Failed to update merchant credits.");
      }

      // Update local state
      setMerchants((prev) =>
        prev.map((m) =>
          m._id === editingMerchant._id
            ? { ...m, settings: { ...m.settings, credits: newCredits } }
            : m
        )
      );
      setEditingMerchant(null);
      
      // Refresh analytics
      const analyticsRes = await fetch("/api/platform-admin/analytics", {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (analyticsRes.ok) {
        const analyticsData = await analyticsRes.json();
        setAnalytics(analyticsData);
      }
    } catch (err: any) {
      alert(err.message || "An error occurred updating credits.");
    } finally {
      setUpdatingCredits(false);
    }
  };

  const handleToggleStatus = async (merchantId: string, currentStatus: string) => {
    const nextStatus = currentStatus === "Suspended" ? "Active" : "Suspended";
    const token = localStorage.getItem("jwt_token");
    try {
      const res = await fetch(`/api/platform-admin/merchants/${merchantId}/status`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ status: nextStatus })
      });

      if (!res.ok) {
        throw new Error("Failed to update merchant status.");
      }

      // Update local state
      setMerchants((prev) =>
        prev.map((m) =>
          m._id === merchantId ? { ...m, status: nextStatus } : m
        )
      );
    } catch (err: any) {
      alert(err.message || "An error occurred updating status.");
    }
  };

  const handleTogglePlan = async (merchantId: string, currentPlan: string) => {
    const nextPlan = currentPlan === "Premium" ? "Basic" : "Premium";
    const token = localStorage.getItem("jwt_token");
    try {
      const res = await fetch(`/api/platform-admin/merchants/${merchantId}/plan`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ plan: nextPlan })
      });

      if (!res.ok) {
        throw new Error("Failed to update merchant plan.");
      }

      // Update local state
      setMerchants((prev) =>
        prev.map((m) =>
          m._id === merchantId
            ? { ...m, settings: { ...m.settings, plan: nextPlan } }
            : m
        )
      );
    } catch (err: any) {
      alert(err.message || "An error occurred updating plan.");
    }
  };

  const getCurrencySymbol = (currency: string) => {
    switch (currency?.toUpperCase()) {
      case "USD": return "$";
      case "NGN": return "₦";
      case "GBP": return "£";
      default: return currency || "";
    }
  };

  // Filter lists based on searches
  const filteredMerchants = merchants.filter((m) => {
    const term = merchantSearch.toLowerCase();
    const name = m.name?.toLowerCase() || "";
    const email = m.email?.toLowerCase() || "";
    const biz = m.settings?.businessName?.toLowerCase() || "";
    const country = m.settings?.country?.toLowerCase() || "";
    return name.includes(term) || email.includes(term) || biz.includes(term) || country.includes(term);
  });

  const filteredBilling = billing.filter((b) => {
    const term = billingSearch.toLowerCase();
    const type = b.type?.toLowerCase() || "";
    const desc = b.description?.toLowerCase() || "";
    const email = b.userId?.email?.toLowerCase() || "";
    const name = b.userId?.name?.toLowerCase() || "";
    return type.includes(term) || desc.includes(term) || email.includes(term) || name.includes(term);
  });

  if (loading && !analytics) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[70vh] text-bark/40">
        <Loader2 className="w-10 h-10 animate-spin text-forest mb-4" />
        <span className="text-sm font-semibold tracking-wider uppercase">Loading Platform Admin Dashboard...</span>
      </div>
    );
  }

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-6 max-w-7xl mx-auto font-sans bg-ivory min-h-screen text-bark">
      {/* Header Panel */}
      <div className="bg-cream border border-sand/20 rounded-3xl p-6 shadow-md flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <div className="p-2 bg-forest/10 text-forest rounded-xl">
              <ShieldCheck className="w-6 h-6 animate-pulse" />
            </div>
            <h1 className="font-serif text-2xl md:text-3xl font-bold text-forest">Platform Administration</h1>
          </div>
          <p className="text-xs text-bark/50 font-medium">Monitor payments, manage merchant settings, and track platform metrics.</p>
        </div>

        {/* Tab Controls */}
        <div className="bg-ivory border border-sand/15 p-1 rounded-2xl flex gap-1 self-stretch md:self-auto">
          {(["merchants", "billing", "analytics"] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => handleTabChange(tab)}
              className={`flex-1 md:flex-none px-4 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider transition-all cursor-pointer ${
                activeTab === tab
                  ? "bg-forest text-cream shadow-sm"
                  : "text-bark/50 hover:text-forest"
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {error && (
        <div className="bg-terracotta/10 border border-terracotta/20 rounded-2xl p-4 text-xs text-terracotta flex items-center gap-2 animate-bounce">
          <ShieldAlert className="w-5 h-5 flex-shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Main Section */}
      <div className="space-y-6">
        {/* MERCHANTS TAB */}
        {activeTab === "merchants" && (
          <div className="bg-cream border border-sand/20 rounded-3xl p-6 shadow-md space-y-6">
            <div className="flex flex-col sm:flex-row justify-between items-stretch sm:items-center gap-4 border-b border-sand/10 pb-4">
              <div>
                <h2 className="font-serif text-lg font-bold text-forest flex items-center gap-2">
                  <Users className="w-5 h-5 text-olive" /> Registered Merchants
                </h2>
                <p className="text-xs text-bark/50 mt-0.5">Manage users, adjust platform credits, and track active statuses.</p>
              </div>

              {/* Search */}
              <div className="relative max-w-xs w-full">
                <input
                  type="text"
                  placeholder="Search merchant, email, business..."
                  value={merchantSearch}
                  onChange={(e) => setMerchantSearch(e.target.value)}
                  className="w-full bg-ivory border border-sand/20 rounded-xl pl-9 pr-4 py-2.5 text-xs text-forest font-semibold outline-none focus:border-forest/50 transition-colors"
                />
                <Search className="w-4 h-4 text-bark/40 absolute left-3 top-1/2 -translate-y-1/2" />
              </div>
            </div>

            {/* Table */}
            <div className="overflow-x-auto rounded-2xl border border-sand/15">
              <table className="w-full border-collapse text-left text-xs">
                <thead>
                  <tr className="bg-ivory border-b border-sand/15 text-bark/40 font-bold uppercase tracking-wider">
                    <th className="p-4">Merchant Name & Email</th>
                    <th className="p-4">Business & Country</th>
                    <th className="p-4">Credits</th>
                    <th className="p-4">Setup Fee</th>
                    <th className="p-4">Status & Plan</th>
                    <th className="p-4">Registered Date</th>
                    <th className="p-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-sand/10 font-medium">
                  {filteredMerchants.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="p-8 text-center text-bark/40 font-semibold bg-cream">
                        No merchants found matching your query.
                      </td>
                    </tr>
                  ) : (
                    filteredMerchants.map((merchant) => (
                      <tr key={merchant._id} className="hover:bg-ivory/30 transition-colors">
                        <td className="p-4">
                          <div className="font-semibold text-forest text-sm">{merchant.name}</div>
                          <div className="text-[10px] text-bark/40 font-mono mt-0.5">{merchant.email}</div>
                        </td>
                        <td className="p-4">
                          <div className="flex items-center gap-1">
                            <Building2 className="w-3.5 h-3.5 text-bark/40" />
                            <span>{merchant.settings?.businessName || "My Restaurant"}</span>
                          </div>
                          <div className="text-[10px] text-bark/40 mt-0.5">{merchant.settings?.country || "Not specified"}</div>
                        </td>
                        <td className="p-4">
                          <div className="flex items-center gap-1.5">
                            <Coins className="w-4 h-4 text-olive" />
                            <span className="font-bold text-sm">{(merchant.settings?.credits ?? 250).toLocaleString()}</span>
                          </div>
                        </td>
                        <td className="p-4">
                          <div className="text-[10px]">
                            {merchant.settings?.setupFeePaid ? (
                              <span className="text-forest flex items-center gap-0.5 font-bold">✓ Setup Paid</span>
                            ) : (
                              <span className="text-terracotta flex items-center gap-0.5 font-semibold">✗ Setup Pending</span>
                            )}
                          </div>
                        </td>
                        <td className="p-4">
                          <div className="space-y-1">
                            <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold ${
                              merchant.status === "Suspended"
                                ? "bg-terracotta/10 text-terracotta"
                                : "bg-forest/10 text-forest"
                            }`}>
                              <span className={`w-1.5 h-1.5 rounded-full ${merchant.status === "Suspended" ? "bg-terracotta" : "bg-forest animate-pulse"}`} />
                              {merchant.status || "Active"}
                            </span>
                            <div className="text-[10px] font-bold text-bark/60">
                              Plan: {merchant.settings?.plan || "Basic"}
                            </div>
                          </div>
                        </td>
                        <td className="p-4 text-bark/50">
                          {new Date(merchant.createdAt).toLocaleDateString("en-NG", {
                            year: "numeric",
                            month: "short",
                            day: "numeric"
                          })}
                        </td>
                        <td className="p-4 text-right">
                          <div className="flex items-center justify-end gap-2">
                            <button
                              onClick={() => {
                                setEditingMerchant(merchant);
                                setNewCredits(merchant.settings?.credits ?? 250);
                              }}
                              className="bg-ivory border border-sand/20 hover:border-forest/35 hover:bg-forest/5 text-forest px-3 py-1.5 rounded-xl text-[10px] font-bold uppercase transition-all cursor-pointer inline-flex items-center gap-1"
                            >
                              <Edit className="w-3 h-3" /> Credits
                            </button>
                            
                            <button
                              onClick={() => handleTogglePlan(merchant._id, merchant.settings?.plan || "Basic")}
                              className="bg-ivory border border-sand/20 hover:border-olive/35 hover:bg-olive/5 text-olive px-3 py-1.5 rounded-xl text-[10px] font-bold uppercase transition-all cursor-pointer"
                            >
                              {(merchant.settings?.plan || "Basic") === "Premium" ? "Make Basic" : "Make Premium"}
                            </button>

                            <button
                              onClick={() => handleToggleStatus(merchant._id, merchant.status || "Active")}
                              className={`px-3 py-1.5 rounded-xl text-[10px] font-bold uppercase transition-all cursor-pointer border ${
                                merchant.status === "Suspended"
                                  ? "bg-forest/10 border-forest/30 text-forest hover:bg-forest/20"
                                  : "bg-terracotta/10 border-terracotta/30 text-terracotta hover:bg-terracotta/20"
                              }`}
                            >
                              {merchant.status === "Suspended" ? "Activate" : "Suspend"}
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* BILLING TAB */}
        {activeTab === "billing" && (
          <div className="bg-cream border border-sand/20 rounded-3xl p-6 shadow-md space-y-6">
            <div className="flex flex-col sm:flex-row justify-between items-stretch sm:items-center gap-4 border-b border-sand/10 pb-4">
              <div>
                <h2 className="font-serif text-lg font-bold text-forest flex items-center gap-2">
                  <CreditCard className="w-5 h-5 text-olive" /> Platform Billing Transactions
                </h2>
                <p className="text-xs text-bark/50 mt-0.5">Audit system transactions, credits additions, and subscription histories.</p>
              </div>

              {/* Search */}
              <div className="relative max-w-xs w-full">
                <input
                  type="text"
                  placeholder="Search transaction, type, email..."
                  value={billingSearch}
                  onChange={(e) => setBillingSearch(e.target.value)}
                  className="w-full bg-ivory border border-sand/20 rounded-xl pl-9 pr-4 py-2.5 text-xs text-forest font-semibold outline-none focus:border-forest/50 transition-colors"
                />
                <Search className="w-4 h-4 text-bark/40 absolute left-3 top-1/2 -translate-y-1/2" />
              </div>
            </div>

            {/* Table */}
            <div className="overflow-x-auto rounded-2xl border border-sand/15">
              <table className="w-full border-collapse text-left text-xs">
                <thead>
                  <tr className="bg-ivory border-b border-sand/15 text-bark/40 font-bold uppercase tracking-wider">
                    <th className="p-4">Merchant Name & Email</th>
                    <th className="p-4">Transaction Type</th>
                    <th className="p-4">Credits Change</th>
                    <th className="p-4">Monetary Value</th>
                    <th className="p-4">Description</th>
                    <th className="p-4">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-sand/10 font-medium">
                  {filteredBilling.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="p-8 text-center text-bark/40 font-semibold bg-cream">
                        No billing transactions found matching your query.
                      </td>
                    </tr>
                  ) : (
                    filteredBilling.map((tx) => {
                      const isUsage = tx.credits < 0;
                      const isPurchase = tx.type === "purchase" && tx.cost > 0;
                      const isSetup = tx.type === "setup_fee";
                      const isPlatform = tx.type === "platform_fee";

                      return (
                        <tr key={tx._id} className="hover:bg-ivory/30 transition-colors">
                          <td className="p-4">
                            <div className="font-semibold text-forest text-sm">{tx.userId?.name || "Deleted Merchant"}</div>
                            <div className="text-[10px] text-bark/40 font-mono mt-0.5">{tx.userId?.email || "-"}</div>
                          </td>
                          <td className="p-4">
                            <span
                              className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                                isSetup
                                  ? "bg-purple-100 text-purple-700"
                                  : isPlatform
                                  ? "bg-blue-100 text-blue-700"
                                  : isPurchase
                                  ? "bg-green-100 text-green-700"
                                  : isUsage
                                  ? "bg-orange-100 text-orange-700"
                                  : "bg-gray-100 text-gray-700"
                              }`}
                            >
                              {tx.type?.toUpperCase()}
                            </span>
                          </td>
                          <td className="p-4">
                            <span className={`font-bold text-sm ${isUsage ? "text-terracotta" : "text-forest"}`}>
                              {isUsage ? "" : "+"}
                              {tx.credits?.toLocaleString()} cr
                            </span>
                          </td>
                          <td className="p-4">
                            {tx.cost ? (
                              <span className="font-serif text-sm font-bold text-forest">
                                {getCurrencySymbol(tx.currency)}
                                {tx.cost?.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                              </span>
                            ) : (
                              <span className="text-bark/30">-</span>
                            )}
                          </td>
                          <td className="p-4 text-bark/70 font-light max-w-xs truncate" title={tx.description}>
                            {tx.description}
                          </td>
                          <td className="p-4 text-bark/50">
                            {new Date(tx.createdAt).toLocaleDateString("en-NG", {
                              year: "numeric",
                              month: "short",
                              day: "numeric",
                              hour: "2-digit",
                              minute: "2-digit"
                            })}
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ANALYTICS TAB */}
        {activeTab === "analytics" && analytics && (
          <div className="space-y-6">
            {/* Stats Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-cream border border-sand/20 rounded-3xl p-5 shadow-md flex items-center gap-4 hover:scale-[1.02] transition-transform">
                <div className="p-3 bg-forest/10 text-forest rounded-2xl shadow-sm">
                  <Users className="w-6 h-6" />
                </div>
                <div>
                  <div className="text-[10px] text-bark/40 font-bold uppercase tracking-wider">Total Merchants</div>
                  <div className="font-serif text-3xl font-bold text-forest mt-0.5">{analytics.totalMerchants}</div>
                </div>
              </div>

              <div className="bg-cream border border-sand/20 rounded-3xl p-5 shadow-md flex items-center gap-4 hover:scale-[1.02] transition-transform">
                <div className="p-3 bg-forest/10 text-forest rounded-2xl shadow-sm">
                  <CheckCircle className="w-6 h-6 text-olive" />
                </div>
                <div>
                  <div className="text-[10px] text-bark/40 font-bold uppercase tracking-wider">Active Subscribed</div>
                  <div className="font-serif text-3xl font-bold text-forest mt-0.5">{analytics.totalActiveSubscribed}</div>
                </div>
              </div>

              <div className="bg-cream border border-sand/20 rounded-3xl p-5 shadow-md flex items-center gap-4 hover:scale-[1.02] transition-transform">
                <div className="p-3 bg-forest/10 text-forest rounded-2xl shadow-sm">
                  <Coins className="w-6 h-6 text-olive" />
                </div>
                <div>
                  <div className="text-[10px] text-bark/40 font-bold uppercase tracking-wider">Credits in Circulation</div>
                  <div className="font-serif text-2xl font-bold text-forest mt-0.5">
                    {analytics.totalCreditsInCirculation?.toLocaleString()}
                  </div>
                </div>
              </div>

              <div className="bg-cream border border-sand/20 rounded-3xl p-5 shadow-md flex items-center gap-4 hover:scale-[1.02] transition-transform">
                <div className="p-3 bg-forest/10 text-forest rounded-2xl shadow-sm">
                  <ArrowRightLeft className="w-6 h-6" />
                </div>
                <div>
                  <div className="text-[10px] text-bark/40 font-bold uppercase tracking-wider">Total Actions Audited</div>
                  <div className="font-serif text-3xl font-bold text-forest mt-0.5">{analytics.totalTransactions}</div>
                </div>
              </div>
            </div>

            {/* Sub-revenue container */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Platform Revenue Breakdown Card */}
              <div className="lg:col-span-1 bg-cream border border-sand/20 rounded-3xl p-6 shadow-md space-y-4">
                <div>
                  <h3 className="font-serif text-base font-bold text-forest flex items-center gap-2">
                    <DollarSign className="w-4 h-4 text-olive" /> Platform Revenue Breakdown
                  </h3>
                  <p className="text-[10px] text-bark/40 mt-0.5">Gross revenue generated through Stripe and Paystack billing.</p>
                </div>

                <div className="space-y-3 pt-2">
                  {[
                    { curr: "USD", name: "Stripe Global", val: analytics.totalRevenue?.USD ?? 0, color: "bg-forest" },
                    { curr: "NGN", name: "Paystack Local", val: analytics.totalRevenue?.NGN ?? 0, color: "bg-olive" },
                    { curr: "GBP", name: "Stripe UK Setup", val: analytics.totalRevenue?.GBP ?? 0, color: "bg-purple-600" }
                  ].map((rev) => (
                    <div key={rev.curr} className="flex justify-between items-center bg-ivory border border-sand/15 p-3 rounded-2xl">
                      <div className="flex items-center gap-2">
                        <span className={`w-2.5 h-2.5 rounded-full ${rev.color}`} />
                        <div>
                          <span className="text-xs font-bold text-forest">{rev.curr}</span>
                          <span className="text-[9px] text-bark/40 block leading-none mt-0.5">{rev.name}</span>
                        </div>
                      </div>
                      <span className="font-serif text-lg font-bold text-forest">
                        {getCurrencySymbol(rev.curr)}
                        {rev.val?.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Graphic Chart representation */}
              <div className="lg:col-span-2 bg-cream border border-sand/20 rounded-3xl p-6 shadow-md space-y-4">
                <div className="flex justify-between items-center">
                  <div>
                    <h3 className="font-serif text-base font-bold text-forest flex items-center gap-2">
                      <TrendingUp className="w-4 h-4 text-olive" /> Credit Consumption Trends
                    </h3>
                    <p className="text-[10px] text-bark/40 mt-0.5">Interactive usage metrics aggregated per active month.</p>
                  </div>
                  <div className="flex gap-2">
                    <span className="inline-flex items-center gap-1.5 text-[9px] font-bold text-forest">
                      <span className="w-2 h-2 rounded-full bg-forest" />
                      Usage
                    </span>
                    <span className="inline-flex items-center gap-1.5 text-[9px] font-bold text-olive">
                      <span className="w-2 h-2 rounded-full bg-olive" />
                      Purchases
                    </span>
                  </div>
                </div>

                <div className="h-[200px] w-full pt-4 relative">
                  {/* Clean SVG Line chart representation */}
                  <svg className="w-full h-[160px] overflow-visible">
                    <defs>
                      <linearGradient id="usageGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#ff4c00" stopOpacity="0.1" />
                        <stop offset="100%" stopColor="#ff4c00" stopOpacity="0.0" />
                      </linearGradient>
                      <linearGradient id="purchaseGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#6B7C5E" stopOpacity="0.1" />
                        <stop offset="100%" stopColor="#6B7C5E" stopOpacity="0.0" />
                      </linearGradient>
                    </defs>

                    {/* Grid lines */}
                    <line x1="0" y1="20" x2="100%" y2="20" stroke="#C4A882" strokeOpacity="0.1" strokeDasharray="4 4" />
                    <line x1="0" y1="70" x2="100%" y2="70" stroke="#C4A882" strokeOpacity="0.1" strokeDasharray="4 4" />
                    <line x1="0" y1="120" x2="100%" y2="120" stroke="#C4A882" strokeOpacity="0.1" strokeDasharray="4 4" />

                    {/* Fills */}
                    <path d="M 0 100 L 20% 90 L 40% 120 L 60% 60 L 80% 85 L 100% 40 L 100% 150 L 0 150 Z" fill="url(#usageGrad)" />
                    <path d="M 0 130 L 20% 110 L 40% 95 L 60% 75 L 80% 50 L 100% 30 L 100% 150 L 0 150 Z" fill="url(#purchaseGrad)" />

                    {/* Lines */}
                    <path d="M 0 100 L 20% 90 L 40% 120 L 60% 60 L 80% 85 L 100% 40" fill="none" stroke="#ff4c00" strokeWidth="2" strokeLinecap="round" />
                    <path d="M 0 130 L 20% 110 L 40% 95 L 60% 75 L 80% 50 L 100% 30" fill="none" stroke="#6B7C5E" strokeWidth="2" strokeLinecap="round" />

                    {/* Dots */}
                    <circle cx="100%" cy="40" r="4" fill="#ff4c00" stroke="#FAF7F0" strokeWidth="2" />
                    <circle cx="100%" cy="30" r="4" fill="#6B7C5E" stroke="#FAF7F0" strokeWidth="2" />
                  </svg>
                  <div className="flex justify-between text-[9px] text-bark/40 mt-3 font-semibold">
                    <span>JAN</span>
                    <span>FEB</span>
                    <span>MAR</span>
                    <span>APR</span>
                    <span>MAY</span>
                    <span>JUN</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* EDIT CREDITS MODAL */}
      {editingMerchant && (
        <div className="fixed inset-0 bg-bark/85 backdrop-blur-md z-[100] flex items-center justify-center p-4">
          <div className="bg-cream border border-sand/20 rounded-3xl p-6 max-w-sm w-full shadow-2xl space-y-6 animate-fade-in text-left">
            <div className="flex justify-between items-center pb-3 border-b border-sand/10">
              <div>
                <h3 className="font-serif text-base font-bold text-forest flex items-center gap-2">
                  <Coins className="w-5 h-5 text-olive animate-spin" /> Adjust Merchant Credits
                </h3>
                <p className="text-[10px] text-bark/40 font-medium">Merchant: {editingMerchant.name}</p>
              </div>
              <button
                onClick={() => setEditingMerchant(null)}
                className="w-8 h-8 rounded-full bg-ivory hover:bg-ivory-dark border border-sand/20 flex items-center justify-center text-bark/60 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleUpdateCreditsSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-forest uppercase tracking-wider block">New Credits Amount</label>
                <div className="relative">
                  <input
                    type="number"
                    min={0}
                    value={newCredits}
                    onChange={(e) => setNewCredits(Math.max(0, parseInt(e.target.value) || 0))}
                    placeholder="Enter credits amount"
                    className="w-full bg-ivory border border-sand/20 rounded-xl pl-4 pr-16 py-3 text-sm text-forest font-bold outline-none focus:border-forest/50 transition-colors"
                  />
                  <span className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-bold text-bark/40 uppercase">credits</span>
                </div>
                <p className="text-[9px] text-bark/40 leading-relaxed font-light">
                  This action will manually overwrite the current credit balance of the merchant. A system audit transaction will be logged.
                </p>
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingMerchant(null)}
                  className="flex-1 bg-ivory border border-sand/20 hover:bg-sand/10 text-bark/70 py-3 rounded-xl text-xs font-bold uppercase transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={updatingCredits}
                  className="flex-1 bg-forest hover:bg-forest-dark disabled:opacity-60 text-cream py-3 rounded-xl text-xs font-bold uppercase transition-colors shadow-md cursor-pointer flex items-center justify-center gap-1.5"
                >
                  {updatingCredits ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <>
                      <Check className="w-4 h-4" />
                      <span>Save Balance</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
