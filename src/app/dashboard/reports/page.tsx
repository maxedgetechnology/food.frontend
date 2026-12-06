"use client";

import React, { useState, useEffect, useCallback } from "react";
import {
  BarChart2, TrendingUp, ShoppingBag, RefreshCw,
  Package, Truck, CreditCard, CheckCircle2,
  AlertCircle, Loader2
} from "lucide-react";
import { Snackbar } from "@/components/ui/Snackbar";

type ReportPeriod = "7d" | "30d" | "ytd";

interface TrendPoint { date: string; revenue: number; orders: number; }
interface TopProduct { name: string; qty: number; revenue: number; }
interface Kpis {
  totalRevenue: number; totalOrders: number; aov: number;
  paidOrders: number; heldOrders: number; completionRate: number;
}
interface ReportData {
  period: ReportPeriod;
  since: string;
  kpis: Kpis;
  trend: TrendPoint[];
  topProducts: TopProduct[];
  fulfillment: { delivery: number; pos: number };
}

const API = "/api";
const fmt = (n: number) => {
  const currency = (typeof window !== "undefined" ? localStorage.getItem("my247_currency") : null) || "NGN";
  try {
    return new Intl.NumberFormat("en-NG", { style: "currency", currency }).format(n);
  } catch (e) {
    return new Intl.NumberFormat("en-NG", { style: "currency", currency: "NGN" }).format(n);
  }
};
const fmtShort = (date: string) => {
  const d = new Date(date);
  return d.toLocaleDateString("en-NG", { day: "2-digit", month: "short" });
};

export default function ReportsPage() {
  const [period, setPeriod] = useState<ReportPeriod>("7d");
  const [data, setData] = useState<ReportData | null>(null);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<"sales" | "products" | "fulfillment">("sales");
  const [toastOpen, setToastOpen] = useState(false);
  const [toastMsg, setToastMsg] = useState("");

  const triggerToast = (msg: string) => { setToastMsg(msg); setToastOpen(true); };

  const fetchReports = useCallback(async (p: ReportPeriod) => {
    setLoading(true);
    try {
      const token = localStorage.getItem("jwt_token");
      const res = await fetch(`${API}/orders/reports?period=${p}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error("Failed to load report data");
      const json = await res.json();
      setData(json);
    } catch (e: any) {
      triggerToast(e.message || "Could not load reports");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchReports(period);
  }, [period, fetchReports]);

  // Derived chart values
  const maxRevenue = data
    ? Math.max(...data.trend.map(t => t.revenue), 1)
    : 1;

  const completionPct = data?.kpis.completionRate ?? 0;
  const cancellationPct = 100 - completionPct;
  const r = 50;
  const circ = 2 * Math.PI * r;            // ≈ 314
  const completedDash = (completionPct / 100) * circ;
  const cancelledDash = (cancellationPct / 100) * circ;

  const totalFulfillment = (data?.fulfillment.delivery ?? 0) + (data?.fulfillment.pos ?? 0);

  const periodLabel: Record<ReportPeriod, string> = {
    "7d": "Last 7 Days",
    "30d": "Last 30 Days",
    "ytd": "Year to Date",
  };

  return (
    <div className="p-6 space-y-6 max-w-[1400px] mx-auto font-sans">

      {/* ── Header ── */}
      <div className="flex flex-col md:flex-row justify-between md:items-center gap-4">
        <div>
          <h1 className="font-serif text-2xl font-semibold text-forest flex items-center gap-2">
            <BarChart2 className="w-6 h-6 text-olive" />
            Reports &amp; Analytics
          </h1>
          <p className="text-xs text-bark/50 mt-0.5">
            Live metrics from your order database — revenue, products, and delivery performance.
          </p>
        </div>

        <div className="flex gap-2 items-center">
          <button
            onClick={() => fetchReports(period)}
            className="flex items-center gap-2 px-3.5 py-2 rounded-xl border border-sand/20 bg-ivory hover:bg-sand/10 text-forest text-xs font-bold uppercase tracking-wider transition-all cursor-pointer shadow-sm"
            title="Refresh analytics data"
          >
            <RefreshCw className={`w-3.5 h-3.5 text-olive ${loading ? "animate-spin" : ""}`} />
            Refresh
          </button>
        </div>
      </div>

      {/* ── Filters ── */}
      <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-3 bg-cream border border-sand/15 rounded-xl p-3 shadow-sm">
        <div className="flex flex-wrap gap-1.5">
          {(["sales", "products", "fulfillment"] as const).map(t => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold uppercase tracking-wider transition-all cursor-pointer ${
                tab === t ? "bg-forest text-cream shadow-sm" : "text-bark/50 hover:text-forest"
              }`}
            >
              {t}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-1.5 bg-ivory rounded-lg p-0.5 border border-sand/10">
          {(["7d", "30d", "ytd"] as const).map(p => (
            <button
              key={p}
              onClick={() => setPeriod(p)}
              className={`px-3 py-1 rounded text-[10px] font-bold uppercase transition-all cursor-pointer ${
                period === p ? "bg-white text-forest shadow-sm" : "text-bark/40 hover:text-forest"
              }`}
            >
              {periodLabel[p]}
            </button>
          ))}
        </div>
      </div>

      {/* ── Loading skeleton ── */}
      {loading && (
        <div className="flex items-center justify-center py-24 text-bark/30">
          <Loader2 className="w-8 h-8 animate-spin mr-3 text-olive" />
          <span className="text-sm font-semibold">Loading {periodLabel[period]} analytics…</span>
        </div>
      )}

      {/* ── Analytics Tabs ── */}
      {!loading && data && (
        <>
          {/* ── KPI Cards ── */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              {
                label: "Gross Revenue",
                value: fmt(data.kpis.totalRevenue),
                sub: `${data.kpis.totalOrders} orders`,
                icon: <TrendingUp className="w-5 h-5" />,
                accent: "text-forest",
                bg: "bg-forest/5",
              },
              {
                label: "Avg. Order Value",
                value: fmt(data.kpis.aov),
                sub: "per basket",
                icon: <ShoppingBag className="w-5 h-5" />,
                accent: "text-olive",
                bg: "bg-olive/5",
              },
              {
                label: "Completion Rate",
                value: `${data.kpis.completionRate}%`,
                sub: `${data.kpis.paidOrders} paid orders`,
                icon: <CheckCircle2 className="w-5 h-5" />,
                accent: "text-forest",
                bg: "bg-forest/5",
              },
              {
                label: "Held / Pending",
                value: String(data.kpis.heldOrders),
                sub: "awaiting action",
                icon: <AlertCircle className="w-5 h-5" />,
                accent: "text-terracotta",
                bg: "bg-terracotta/5",
              },
            ].map(card => (
              <div key={card.label} className="bg-cream border border-sand/15 rounded-2xl p-4 shadow-sm space-y-2">
                <div className={`w-9 h-9 rounded-xl ${card.bg} ${card.accent} flex items-center justify-center`}>
                  {card.icon}
                </div>
                <div>
                  <p className="text-[10px] uppercase font-bold tracking-wider text-bark/40">{card.label}</p>
                  <p className={`font-serif text-2xl font-bold ${card.accent} leading-tight`}>{card.value}</p>
                  <p className="text-[10px] text-bark/40 font-semibold mt-0.5">{card.sub}</p>
                </div>
              </div>
            ))}
          </div>

          {/* ── Tab: Sales ── */}
          {tab === "sales" && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

              {/* Revenue bar chart */}
              <div data-tour-id="reports-charts" className="lg:col-span-2 bg-cream border border-sand/15 rounded-2xl p-5 shadow-sm space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-serif text-lg font-semibold text-forest">Daily Revenue Trend</h3>
                  <span className="text-[10px] uppercase tracking-wider font-bold text-bark/30">{periodLabel[period]}</span>
                </div>

                {data.trend.every(t => t.revenue === 0) ? (
                  <div className="h-48 flex items-center justify-center text-bark/30 text-xs font-semibold">
                    No orders recorded in this period
                  </div>
                ) : (
                  <>
                    <div className="h-48 flex items-end justify-between gap-1 pt-6 border-b border-sand/10 px-2">
                      {data.trend.map((point, i) => {
                        const pct = Math.max((point.revenue / maxRevenue) * 100, point.revenue > 0 ? 3 : 0);
                        return (
                          <div
                            key={i}
                            className="flex-1 flex flex-col items-center group relative"
                            style={{ height: "100%" }}
                          >
                            <div
                              className="w-full bg-forest/20 rounded-t-md transition-all duration-500 hover:bg-forest cursor-pointer relative group-hover:shadow-md"
                              style={{ height: `${pct}%`, minHeight: point.revenue > 0 ? "4px" : "0" }}
                            >
                              {/* Tooltip */}
                              <div className="absolute -top-16 left-1/2 -translate-x-1/2 bg-bark text-cream text-[9px] font-bold px-2 py-1.5 rounded-lg shadow-lg opacity-0 group-hover:opacity-100 transition-all whitespace-nowrap z-10 pointer-events-none">
                                {fmt(point.revenue)}<br />
                                <span className="font-normal opacity-70">{point.orders} orders</span>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                    <div className="flex justify-between text-[9px] text-bark/30 px-2 font-bold overflow-hidden">
                      {data.trend.map((point, i) => (
                        <span key={i} className="flex-1 text-center truncate">{fmtShort(point.date)}</span>
                      ))}
                    </div>
                  </>
                )}
              </div>

              {/* Order completion donut */}
              <div className="bg-cream border border-sand/15 rounded-2xl p-5 shadow-sm space-y-4">
                <h3 className="font-serif text-lg font-semibold text-forest">Order Status</h3>

                <div className="flex justify-center py-2">
                  <svg className="w-36 h-36 transform -rotate-90" viewBox="0 0 128 128">
                    <circle cx="64" cy="64" r={r} fill="transparent" stroke="#E1DDD0" strokeWidth="14" />
                    {completedDash > 0 && (
                      <circle
                        cx="64" cy="64" r={r}
                        fill="transparent" stroke="#1B4235" strokeWidth="14"
                        strokeDasharray={`${completedDash} ${circ}`}
                        className="transition-all duration-700"
                      />
                    )}
                    {cancelledDash > 0 && (
                      <circle
                        cx="64" cy="64" r={r}
                        fill="transparent" stroke="#B85D4F" strokeWidth="14"
                        strokeDasharray={`${cancelledDash} ${circ}`}
                        strokeDashoffset={-completedDash}
                        className="transition-all duration-700"
                      />
                    )}
                  </svg>
                </div>

                {data.kpis.totalOrders === 0 ? (
                  <p className="text-xs text-bark/30 text-center font-semibold">No orders yet</p>
                ) : (
                  <div className="space-y-2.5 text-xs font-semibold">
                    <div className="flex justify-between items-center">
                      <div className="flex items-center gap-1.5">
                        <span className="w-3 h-3 rounded-full bg-forest" />
                        Paid / Completed
                      </div>
                      <span className="text-forest font-bold">{data.kpis.completionRate}%</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <div className="flex items-center gap-1.5">
                        <span className="w-3 h-3 rounded-full bg-terracotta" />
                        Held / Pending
                      </div>
                      <span className="text-terracotta font-bold">
                        {data.kpis.totalOrders > 0
                          ? Math.round((data.kpis.heldOrders / data.kpis.totalOrders) * 1000) / 10
                          : 0}%
                      </span>
                    </div>
                    <div className="pt-3 border-t border-sand/10 flex justify-between text-bark/40">
                      <span>Total orders</span>
                      <span className="font-bold text-forest">{data.kpis.totalOrders}</span>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ── Tab: Products ── */}
          {tab === "products" && (
            <div className="bg-cream border border-sand/15 rounded-2xl p-5 shadow-sm space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-serif text-lg font-semibold text-forest flex items-center gap-2">
                  <Package className="w-5 h-5 text-olive" /> Best-Selling Items
                </h3>
                <span className="text-[10px] uppercase tracking-wider font-bold text-bark/30">{periodLabel[period]}</span>
              </div>

              {data.topProducts.length === 0 ? (
                <p className="text-sm text-bark/30 text-center py-12 font-semibold">
                  No product sales data in this period
                </p>
              ) : (
                <>
                  {/* Column headers */}
                  <div className="grid grid-cols-12 text-[10px] uppercase tracking-wider text-bark/30 font-bold border-b border-sand/10 pb-2">
                    <span className="col-span-1">#</span>
                    <span className="col-span-5">Item</span>
                    <span className="col-span-3 text-right">Qty Sold</span>
                    <span className="col-span-3 text-right">Revenue</span>
                  </div>

                  <div className="divide-y divide-sand/8">
                    {data.topProducts.map((p, i) => {
                      const maxQty = data.topProducts[0].qty;
                      const barPct = Math.round((p.qty / maxQty) * 100);
                      return (
                        <div key={p.name} className="grid grid-cols-12 py-3 items-center text-xs gap-2">
                          <span className="col-span-1 font-mono text-bark/30 font-bold">
                            {String(i + 1).padStart(2, "0")}
                          </span>
                          <div className="col-span-5 space-y-1">
                            <span className="font-bold text-forest">{p.name}</span>
                            <div className="w-full bg-sand/15 h-1 rounded-full overflow-hidden">
                              <div
                                className="bg-olive h-1 rounded-full transition-all duration-500"
                                style={{ width: `${barPct}%` }}
                              />
                            </div>
                          </div>
                          <span className="col-span-3 text-right font-semibold text-bark/60">
                            {p.qty} <span className="text-bark/30">units</span>
                          </span>
                          <span className="col-span-3 text-right font-bold text-olive">
                            {fmt(p.revenue)}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </>
              )}
            </div>
          )}

          {/* ── Tab: Fulfillment ── */}
          {tab === "fulfillment" && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

              {/* Channel split */}
              <div className="bg-cream border border-sand/15 rounded-2xl p-5 shadow-sm space-y-4">
                <h3 className="font-serif text-lg font-semibold text-forest flex items-center gap-2">
                  <Truck className="w-5 h-5 text-olive" /> Fulfillment Channel
                </h3>

                {totalFulfillment === 0 ? (
                  <p className="text-sm text-bark/30 text-center py-10 font-semibold">No data</p>
                ) : (
                  <div className="space-y-4 pt-2">
                    {[
                      {
                        label: "Online Delivery",
                        count: data.fulfillment.delivery,
                        color: "bg-forest",
                        icon: <Truck className="w-4 h-4" />,
                      },
                      {
                        label: "POS / Walk-in",
                        count: data.fulfillment.pos,
                        color: "bg-olive",
                        icon: <CreditCard className="w-4 h-4" />,
                      },
                    ].map(ch => {
                      const pct = totalFulfillment > 0
                        ? Math.round((ch.count / totalFulfillment) * 100)
                        : 0;
                      return (
                        <div key={ch.label} className="space-y-2">
                          <div className="flex items-center justify-between text-xs font-bold">
                            <div className="flex items-center gap-2 text-forest">
                              {ch.icon} {ch.label}
                            </div>
                            <div className="flex items-center gap-2">
                              <span className="text-bark/40">{ch.count} orders</span>
                              <span className="text-forest">{pct}%</span>
                            </div>
                          </div>
                          <div className="w-full bg-sand/15 h-2 rounded-full overflow-hidden">
                            <div
                              className={`${ch.color} h-2 rounded-full transition-all duration-700`}
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}

                    <div className="pt-3 border-t border-sand/10 flex justify-between text-xs text-bark/40 font-semibold">
                      <span>Total orders analysed</span>
                      <span className="font-bold text-forest">{totalFulfillment}</span>
                    </div>
                  </div>
                )}
              </div>

              {/* Period summary card */}
              <div className="bg-cream border border-sand/15 rounded-2xl p-5 shadow-sm space-y-4">
                <h3 className="font-serif text-lg font-semibold text-forest">Period Summary</h3>
                <div className="space-y-3 pt-1">
                  {[
                    { label: "Period", value: periodLabel[period] },
                    { label: "From", value: new Date(data.since).toLocaleDateString("en-NG", { day: "2-digit", month: "long", year: "numeric" }) },
                    { label: "Gross Revenue", value: fmt(data.kpis.totalRevenue) },
                    { label: "Total Orders", value: String(data.kpis.totalOrders) },
                    { label: "Avg Order Value", value: fmt(data.kpis.aov) },
                    { label: "Completion Rate", value: `${data.kpis.completionRate}%` },
                  ].map(row => (
                    <div key={row.label} className="flex justify-between text-xs border-b border-sand/8 pb-2 last:border-0">
                      <span className="text-bark/40 font-semibold">{row.label}</span>
                      <span className="text-forest font-bold">{row.value}</span>
                    </div>
                  ))}
                </div>
              </div>

            </div>
          )}
        </>
      )}

      <Snackbar isOpen={toastOpen} message={toastMsg} onClose={() => setToastOpen(false)} autoHideDuration={4000} />
    </div>
  );
}
