"use client";

import React, { useState, useEffect } from "react";
import { getCurrencySymbol } from "../../utils/currency";
import Link from "next/link";
import {
  TrendingUp, ShoppingBag, Clock, CheckCircle2, XCircle, Users,
  Package, ArrowRight, Plus, Tag, QrCode, UserPlus, AlertCircle,
  Flame, Star, Loader2, RefreshCw
} from "lucide-react";

interface OrderItem {
  name: string;
  qty: number;
  price: number;
}

interface Order {
  _id: string;
  orderNumber: number;
  customerName?: string;
  customerPhone?: string;
  customerEmail?: string;
  items: OrderItem[];
  subtotal: number;
  total: number;
  paymentMethod?: string;
  deliveryAddress?: string;
  status: "Held" | "Preparing" | "Ready" | "Out For Delivery" | "Completed" | "Cancelled";
  createdAt: string;
  fulfillmentType?: string;
  customerNote?: string;
}

interface Product {
  _id: string;
  name: string;
  price: number;
  featured?: boolean;
  img?: string;
  available?: boolean;
}

function StatusChip({ s }: { s: string }) {
  const map: Record<string, string> = {
    Held: "bg-amber-50 text-amber-600",
    Pending: "bg-amber-50 text-amber-600",
    Preparing: "bg-blue-50 text-blue-600",
    Ready: "bg-purple-50 text-purple-600",
    "Out For Delivery": "bg-indigo-50 text-indigo-600",
    Completed: "bg-emerald-50 text-emerald-600",
    Cancelled: "bg-rose-50 text-rose-600",
  };
  const label = s === "Held" ? "Pending" : s;
  return <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md ${map[s] ?? "bg-gray-50 text-gray-600"}`}>{label}</span>;
}

export default function DashboardHome() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [currencySymbol, setCurrencySymbol] = useState("$");

  const loadData = async () => {
    // Currency Switcher
    const curr = localStorage.getItem("my247_currency");
    setCurrencySymbol(getCurrencySymbol(curr));

    try {
      const token = localStorage.getItem("jwt_token");
      const [ordersRes, productsRes] = await Promise.all([
        fetch("/api/orders", { headers: { Authorization: `Bearer ${token}` } }),
        fetch("/api/menu/products", { headers: { Authorization: `Bearer ${token}` } }),
      ]);

      if (ordersRes.ok) {
        const ords = await ordersRes.json();
        setOrders(ords);
      }
      if (productsRes.ok) {
        const prods = await productsRes.json();
        setProducts(prods);
      }
    } catch (_) {
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadData();

    const handleStorageChange = () => {
      const curr = localStorage.getItem("my247_currency");
      setCurrencySymbol(getCurrencySymbol(curr));
      loadData();
    };
    window.addEventListener("storage", handleStorageChange);
    window.addEventListener("my247_state_update", handleStorageChange);
    return () => {
      window.removeEventListener("storage", handleStorageChange);
      window.removeEventListener("my247_state_update", handleStorageChange);
    };
  }, []);

  // --- Real Stats Calculation ---
  // Today's Revenue (Completed / Paid orders placed today)
  const todayStart = new Date();
  todayStart.setHours(0, 0, 0, 0);
  const todayOrders = orders.filter(o => new Date(o.createdAt) >= todayStart);

  const todayRevenue = todayOrders
    .filter(o => o.status === "Completed" || o.status === "Ready" || o.status === "Preparing" || o.status === "Out For Delivery" || o.status === "Held")
    .reduce((sum, o) => sum + o.total, 0);

  // Weekly Revenue
  const weekStart = new Date();
  weekStart.setDate(weekStart.getDate() - 7);
  const weeklyRevenue = orders
    .filter(o => new Date(o.createdAt) >= weekStart && o.status !== "Cancelled")
    .reduce((sum, o) => sum + o.total, 0);

  // Monthly Revenue
  const monthStart = new Date();
  monthStart.setDate(monthStart.getDate() - 30);
  const monthlyRevenue = orders
    .filter(o => new Date(o.createdAt) >= monthStart && o.status !== "Cancelled")
    .reduce((sum, o) => sum + o.total, 0);

  // Active Orders (Held / Pending, Preparing, Ready, Out For Delivery)
  const activeOrdersCount = orders.filter(
    o => o.status === "Held" || o.status === "Preparing" || o.status === "Ready" || o.status === "Out For Delivery"
  ).length;

  const kpis = [
    { label: "Today's Revenue", value: `${currencySymbol}${todayRevenue.toFixed(2)}`, sub: `${todayOrders.length} orders today`, color: "bg-forest", icon: TrendingUp },
    { label: "This Week", value: `${currencySymbol}${weeklyRevenue.toFixed(2)}`, sub: "Last 7 days revenue", color: "bg-olive", icon: TrendingUp },
    { label: "This Month", value: `${currencySymbol}${monthlyRevenue.toFixed(2)}`, sub: "Last 30 days revenue", color: "bg-terracotta", icon: TrendingUp },
    { label: "Active Orders", value: String(activeOrdersCount), sub: `${orders.filter(o => o.status === "Held").length} need attention`, color: "bg-bark", icon: ShoppingBag },
  ];

  const orderStatusesSummary = [
    { label: "Pending", count: orders.filter(o => o.status === "Held").length, color: "text-amber-500", bg: "bg-amber-50", icon: AlertCircle },
    { label: "Preparing", count: orders.filter(o => o.status === "Preparing").length, color: "text-blue-500", bg: "bg-blue-50", icon: Clock },
    { label: "Ready", count: orders.filter(o => o.status === "Ready").length, color: "text-olive", bg: "bg-olive/10", icon: CheckCircle2 },
    { label: "Completed", count: orders.filter(o => o.status === "Completed").length, color: "text-forest", bg: "bg-forest/10", icon: CheckCircle2 },
    { label: "Cancelled", count: orders.filter(o => o.status === "Cancelled").length, color: "text-terracotta", bg: "bg-terracotta/10", icon: XCircle },
  ];

  // Distinct Customer Emails Count
  const uniqueCustomerEmails = Array.from(new Set(orders.map(o => o.customerEmail).filter(Boolean)));
  const totalCustomers = uniqueCustomerEmails.length || 0;

  // Average Order Value
  const nonCancelledOrders = orders.filter(o => o.status !== "Cancelled");
  const avgOrderValue = nonCancelledOrders.length > 0
    ? nonCancelledOrders.reduce((sum, o) => sum + o.total, 0) / nonCancelledOrders.length
    : 0;

  // Top Products
  const popularProducts = products.filter(p => p.featured || p.available !== false).slice(0, 4);

  const recentOrders = orders.slice(0, 7);

  const handleRefresh = () => {
    setRefreshing(true);
    loadData();
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[70vh] text-bark/50">
        <Loader2 className="w-10 h-10 animate-spin text-olive mb-4" />
        <p className="text-sm font-semibold">Loading live sales and orders statistics...</p>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6 max-w-[1400px] mx-auto text-[#1B4235]">

      {/* Title Header with Refresh */}
      <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
        <div>
          <h1 className="font-serif text-2xl font-semibold text-forest">Merchant Command Dashboard</h1>
          <p className="text-xs text-bark/50">Real-time overview of online customer orders, sales metrics, and store operations.</p>
        </div>
        <button
          onClick={handleRefresh}
          disabled={refreshing}
          className="flex items-center gap-1.5 bg-ivory border border-sand/20 hover:bg-sand/10 px-3.5 py-2 rounded-lg text-xs font-bold text-forest cursor-pointer transition-all disabled:opacity-50 sm:self-center self-start"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? "animate-spin" : ""}`} /> Refresh Stats
        </button>
      </div>

      {/* ── KPI Row ───────────────────────────── */}
      <div data-tour-id="kpi-cards" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {kpis.map(({ label, value, sub, color, icon: Icon }) => (
          <div key={label} className="bg-cream rounded-2xl border border-sand/12 p-5 flex flex-col gap-3 shadow-sm hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold uppercase tracking-wider text-bark/50">{label}</span>
              <div className={`w-8 h-8 rounded-lg ${color} flex items-center justify-center`}>
                <Icon className="w-4 h-4 text-cream" />
              </div>
            </div>
            <p className="font-serif text-2xl md:text-3xl font-semibold text-forest">{value}</p>
            <p className="text-[10px] text-olive font-semibold">{sub}</p>
          </div>
        ))}
      </div>

      {/* ── Order Status + Quick Stats ─────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">

        {/* Order Statuses */}
        <div data-tour-id="orders-queue" className="lg:col-span-2 bg-cream rounded-2xl border border-sand/12 p-5 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-bold text-forest">Orders Queue Summary</h2>
            <Link href="/dashboard/orders" className="text-[10px] text-bark/40 hover:text-forest flex items-center gap-1 font-semibold transition-colors">
              Manage Desk <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
          <div className="grid grid-cols-3 sm:grid-cols-5 gap-2 sm:gap-3">
            {orderStatusesSummary.map(({ label, count, color, bg, icon: Icon }) => (
              <div key={label} className={`${bg} rounded-xl p-2.5 sm:p-3 text-center flex flex-col justify-center items-center`}>
                <Icon className={`w-4 h-4 sm:w-5 sm:h-5 ${color} mb-1 sm:mb-1.5`} />
                <p className={`text-base sm:text-xl font-serif font-bold ${color}`}>{count}</p>
                <p className="text-[9px] sm:text-[10px] text-bark/50 font-semibold mt-0.5 truncate w-full">{label}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Quick Stats */}
        <div data-tour-id="quick-stats" className="bg-cream rounded-2xl border border-sand/12 p-5 shadow-sm">
          <h2 className="text-sm font-bold text-forest mb-4">Quick Stats</h2>
          <div className="space-y-3">
            {[
              { label: "Total Customers", value: String(totalCustomers), icon: Users },
              { label: "Total Products", value: String(products.length), icon: Package },
              { label: "Avg Order Value", value: `${currencySymbol}${avgOrderValue.toFixed(2)}`, icon: TrendingUp },
              { label: "Active Products", value: String(products.filter(p => p.available !== false).length), icon: Flame },
            ].map(({ label, value, icon: Icon }) => (
              <div key={label} className="flex items-center justify-between py-1.5 border-b border-sand/8 last:border-0">
                <div className="flex items-center gap-2 text-xs text-bark/60 font-medium">
                  <Icon className="w-3.5 h-3.5 text-olive" />
                  {label}
                </div>
                <span className="text-sm font-bold font-serif text-forest">{value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── Recent Orders ──────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-4">

        {/* Recent Orders */}
        <div data-tour-id="recent-orders" className="lg:col-span-3 bg-cream rounded-2xl border border-sand/12 p-5 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-bold text-forest">Recent Incoming Orders</h2>
            <Link href="/dashboard/orders" className="text-[10px] text-bark/40 hover:text-forest flex items-center gap-1 font-semibold transition-colors">
              Inspect Desk <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
          <div className="space-y-2 max-h-[350px] overflow-y-auto pr-1">
            {recentOrders.length === 0 ? (
              <div className="text-center py-10 text-bark/40">
                No orders placed yet. Open your public restaurant URL to test checkout.
              </div>
            ) : (
              recentOrders.map(o => (
                <div key={o._id} className="flex items-start justify-between gap-2 py-2 border-b border-sand/8 last:border-0">
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="text-[10px] font-mono font-bold text-bark/40">#{o.orderNumber}</span>
                      <StatusChip s={o.status} />
                      {(o as any).isRecurring && (
                        <span className="text-[9px] font-bold uppercase px-1.5 py-0.5 rounded-full bg-purple-100 text-purple-800 border border-purple-200">
                          🔁 {(o as any).recurringFrequency || "Recurring"}
                        </span>
                      )}
                    </div>
                    <p className="text-xs font-semibold text-forest truncate mt-0.5">{o.customerName || "Online Customer"}</p>
                    <p className="text-[10px] text-bark/40 truncate">
                      {o.items.map(i => `${i.qty}x ${i.name}`).join(", ")}
                    </p>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <p className="text-xs font-bold font-serif text-forest">{currencySymbol}{o.total.toFixed(2)}</p>
                    <p className="text-[10px] text-bark/30">
                      {new Date(o.createdAt).toLocaleTimeString("en-NG", { hour: "2-digit", minute: "2-digit" })}
                    </p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Popular Items & Quick Actions */}
        <div className="lg:col-span-2 space-y-4">
          {/* Popular Items */}
          <div className="bg-cream rounded-2xl border border-sand/12 p-5 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-sm font-bold text-forest flex items-center gap-1.5"><Star className="w-4 h-4 text-amber-400" /> Catalog Showcase</h2>
              <Link href="/dashboard/menu" className="text-[10px] text-bark/40 hover:text-forest flex items-center gap-1 font-semibold transition-colors">
                Menu <ArrowRight className="w-3 h-3" />
              </Link>
            </div>
            <div className="space-y-3">
              {popularProducts.length === 0 ? (
                <div className="text-center py-6 text-xs text-bark/40">No menu products listed.</div>
              ) : (
                popularProducts.map((item, i) => (
                  <div key={item._id} className="flex items-center gap-3">
                    <span className="text-[10px] font-mono font-bold text-bark/30 w-4">#{i + 1}</span>
                    <div className="w-10 h-10 rounded-lg overflow-hidden flex-shrink-0">
                      <img
                        src={item.img ? (item.img.startsWith("http") ? item.img : `https://images.unsplash.com/${item.img}?auto=format&fit=crop&q=60&w=80`) : "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=120&q=80"}
                        className="w-full h-full object-cover"
                        alt={item.name}
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-semibold text-forest truncate">{item.name}</p>
                      <p className="text-[10px] text-bark/40">{item.featured ? "Featured Platter" : "Standard Platter"}</p>
                    </div>
                    <span className="text-xs font-bold font-serif text-olive">{currencySymbol}{item.price.toFixed(2)}</span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

      </div>

      {/* ── Quick Actions ─────── */}
      <div data-tour-id="quick-actions" className="bg-cream rounded-2xl border border-sand/12 p-5 shadow-sm">
        <h2 className="text-sm font-bold text-forest mb-4">Quick Actions</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
          {[
            { label: "Add Product", href: "/dashboard/menu", icon: Plus, color: "bg-forest/10 text-forest" },
            { label: "Create Discount", href: "/dashboard/marketing", icon: Tag, color: "bg-olive/10 text-olive" },
            { label: "Create QR Menu", href: "/dashboard/qr-menu", icon: QrCode, color: "bg-terracotta/10 text-terracotta" },
            { label: "Add Staff", href: "/dashboard/staff", icon: UserPlus, color: "bg-bark/10 text-bark" },
          ].map(({ label, href, icon: Icon, color }) => (
            <Link
              key={label}
              href={href}
              className="flex flex-col items-center justify-center gap-2 p-4 bg-ivory hover:bg-ivory-dark rounded-xl border border-sand/10 text-center transition-all group"
            >
              <div className={`w-9 h-9 rounded-lg ${color} flex items-center justify-center`}>
                <Icon className="w-4.5 h-4.5" />
              </div>
              <span className="text-[10px] font-bold text-bark/70 group-hover:text-forest transition-colors leading-tight">{label}</span>
            </Link>
          ))}
        </div>
      </div>

    </div>
  );
}
