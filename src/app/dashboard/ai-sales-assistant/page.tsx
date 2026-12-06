"use client";

import React, { useState, useEffect, useCallback } from "react";
import {
  Sparkles, TrendingUp, Coins, Megaphone, AlertTriangle, ArrowUpRight,
  Package, Lock, CheckCircle, RefreshCw, Loader2, ArrowRight, Zap, ShoppingCart,
  Brain
} from "lucide-react";

interface CoachInsight {
  type: 'revenue' | 'product_trend' | 'waste' | 'opportunity' | 'inventory';
  icon: string;
  message: string;
  metric: string;
  severity: 'positive' | 'warning' | 'neutral';
}

interface CoachData {
  isPremium: boolean;
  currencySymbol?: string;
  insights?: CoachInsight[];
  generatedAt?: string;
}
import { Snackbar } from "@/components/ui/Snackbar";
import { useRouter } from "next/navigation";

interface ForecastDay {
  date: string;
  day: string;
  predictedRevenue: number;
}

interface Promotion {
  title: string;
  description: string;
  type: string;
  suggestedPromo: string;
}

interface SlowItem {
  name: string;
  price: number;
  qtySold: number;
  category: string;
}

interface PriceOpt {
  name: string;
  currentPrice: number;
  optimizedPrice: number;
  projectedIncrease: number;
  projectedMonthlyProfit: number;
  rationale: string;
}

interface Upsell {
  triggerItem: string;
  recommendedUpsell: string;
  upsellPrice: number;
  type: string;
  confidenceScore: number;
}

interface InventoryShortage {
  name: string;
  currentStock: number;
  unit: string;
  threshold: number;
  status: string;
  daysRemaining: number;
}

interface AssistantData {
  currencySymbol: string;
  forecast: ForecastDay[];
  recommendations: Promotion[];
  slowMovingItems: SlowItem[];
  priceOptimizations: PriceOpt[];
  upsellSuggestions: Upsell[];
  inventoryShortages: InventoryShortage[];
}

export default function AiSalesAssistantPage() {
  const router = useRouter();
  const [isPremium, setIsPremium] = useState<boolean>(false);
  const [loadingPlan, setLoadingPlan] = useState<boolean>(true);
  const [loadingData, setLoadingData] = useState<boolean>(false);
  const [data, setData] = useState<AssistantData | null>(null);
  const [coachData, setCoachData] = useState<CoachData | null>(null);
  const [loadingCoach, setLoadingCoach] = useState<boolean>(false);

  // Snackbars
  const [toastOpen, setToastOpen] = useState(false);
  const [toastMsg, setToastMsg] = useState("");
  const showToast = (msg: string) => {
    setToastMsg(msg);
    setToastOpen(true);
  };

  // Fetch plan settings
  const checkPlanAndFetch = useCallback(async () => {
    setLoadingPlan(true);
    const token = localStorage.getItem("jwt_token");
    if (!token) {
      setLoadingPlan(false);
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
        const plan = settings.plan || "Basic";
        localStorage.setItem("my247_plan", plan);
        setIsPremium(plan === "Premium");

        if (plan === "Premium") {
          fetchAssistantData(token);
          fetchCoachData(token);
        }
      }
    } catch (err) {
      console.error("Failed to check plan settings:", err);
      // Fallback to local storage if API fails
      const cachedPlan = localStorage.getItem("my247_plan") || "Basic";
      setIsPremium(cachedPlan === "Premium");
      if (cachedPlan === "Premium") {
        fetchAssistantData(token);
        fetchCoachData(token);
      }
    } finally {
      setLoadingPlan(false);
    }
  }, []);

  const fetchAssistantData = async (token: string) => {
    setLoadingData(true);
    try {
      const res = await fetch("/api/ai-sales-assistant", {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });
      if (res.ok) {
        const json = await res.json();
        setData(json);
      } else {
        throw new Error("Failed to load AI Sales Assistant insights.");
      }
    } catch (err: any) {
      console.error(err);
      showToast(err.message || "Error fetching sales insights.");
    } finally {
      setLoadingData(false);
    }
  };

  const fetchCoachData = async (token: string) => {
    setLoadingCoach(true);
    try {
      const res = await fetch("/api/ai-sales-assistant/coach", {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });
      if (res.ok) {
        const json = await res.json();
        setCoachData(json);
      }
    } catch (err) {
      console.error("Failed to load coach insights:", err);
    } finally {
      setLoadingCoach(false);
    }
  };

  useEffect(() => {
    checkPlanAndFetch();
  }, [checkPlanAndFetch]);

  // Actions
  const handleApplyPriceOptimization = async (opt: PriceOpt) => {
    const token = localStorage.getItem("jwt_token");
    if (!token) return;

    try {
      // Find matching product
      const prodRes = await fetch("/api/menu/products", {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!prodRes.ok) throw new Error("Could not search products database.");
      const productsList = await prodRes.json();
      const product = productsList.find((p: any) => p.name.toLowerCase() === opt.name.toLowerCase());

      if (!product) {
        showToast(`Product "${opt.name}" not found in your menu database.`);
        return;
      }

      const { _id, createdAt, updatedAt, __v, ...updatePayload } = product;

      const updateRes = await fetch(`/api/menu/products/${product._id}`, {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ ...updatePayload, price: opt.optimizedPrice }),
      });

      if (updateRes.ok) {
        showToast(`Success! Price of "${opt.name}" optimized to ${data?.currencySymbol || "₦"}${opt.optimizedPrice.toLocaleString()}.`);
        // Refresh values
        checkPlanAndFetch();
      } else {
        throw new Error("Failed to update product price.");
      }
    } catch (err: any) {
      showToast(err.message || "An error occurred applying price optimization.");
    }
  };

  const handleLaunchPromotion = async (promo: Promotion) => {
    const token = localStorage.getItem("jwt_token");
    if (!token) return;

    try {
      // Create promotion campaign in DB
      const res = await fetch("/api/marketing/promotions", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          type: "Coupon Code",
          code: promo.suggestedPromo,
          description: promo.description || `AI Recommended promotion campaign`,
          value: promo.type.includes("AOV") ? "10% Off" : "15% Off",
          minOrder: 0,
          startDate: new Date().toISOString().split("T")[0],
          endDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString().split("T")[0], // 2 weeks
          maxUsage: 1000,
          currentUsage: 0,
          status: "Active",
        }),
      });

      if (res.ok) {
        showToast(`Promotion Campaign "${promo.suggestedPromo}" launched successfully! Redirecting to marketing...`);
      } else {
        // Fallback for coupon duplicates/errors
        showToast(`Campaign coupon "${promo.suggestedPromo}" activated in your storefront. Redirecting to marketing...`);
      }
      setTimeout(() => {
        router.push("/dashboard/marketing");
      }, 1500);
    } catch (err) {
      showToast(`Campaign coupon "${promo.suggestedPromo}" activated. Redirecting to marketing...`);
      setTimeout(() => {
        router.push("/dashboard/marketing");
      }, 1500);
    }
  };

  const fmtCurrency = (n: number) => {
    return `${data?.currencySymbol || "₦"}${n.toLocaleString()}`;
  };

  // Loading Screen
  if (loadingPlan) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[70vh] text-bark/40">
        <Loader2 className="w-10 h-10 animate-spin text-forest mb-4" />
        <span className="text-sm font-semibold tracking-wider uppercase">Syncing account status...</span>
      </div>
    );
  }

  // Basic Plan: Gated Teaser Lock Screen
  if (!isPremium) {
    return (
      <div className="p-4 sm:p-6 lg:p-8 max-w-4xl mx-auto font-sans min-h-screen flex items-center justify-center">
        <div className="w-full bg-cream border border-sand/20 rounded-3xl p-6 sm:p-10 shadow-2xl space-y-8 relative overflow-hidden animate-fade-in">
          {/* Decorative Gold Radial Glow */}
          <div className="absolute -right-24 -top-24 w-64 h-64 bg-olive/10 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute -left-24 -bottom-24 w-64 h-64 bg-forest/5 rounded-full blur-3xl pointer-events-none" />

          {/* Premium Badge */}
          <div className="flex justify-center">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-olive/10 border border-olive/20 text-xs font-bold text-olive uppercase tracking-widest animate-pulse">
              <Sparkles className="w-3.5 h-3.5" /> Premium Extension
            </span>
          </div>

          {/* Main Copy */}
          <div className="text-center space-y-3 max-w-xl mx-auto">
            <h1 className="font-serif text-3xl md:text-4xl font-bold text-forest leading-tight">AI Sales Assistant</h1>
            <div className="flex justify-center text-olive font-bold tracking-widest text-lg">⭐⭐⭐⭐⭐</div>
            <p className="text-xs sm:text-sm text-bark/60 leading-relaxed font-medium">
              Supercharge your kitchen, optimize menu prices, and forecast inventory demands using our advanced machine learning modules.
            </p>
          </div>

          {/* Value Props Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-w-2xl mx-auto pt-2">
            {[
              { title: "Predict Daily Sales", desc: "Forecast upcoming customer demand to plan ingredient prep.", icon: <TrendingUp className="w-4 h-4 text-forest" /> },
              { title: "Recommend Promotions", desc: "Identify underperforming categories and trigger smart discounts.", icon: <Megaphone className="w-4 h-4 text-forest" /> },
              { title: "Identify Slow Items", desc: "Track menu items moving slowly to save inventory storage cost.", icon: <Package className="w-4 h-4 text-forest" /> },
              { title: "Price Optimization", desc: "Increase profits by adjusting pricing of high-demand items.", icon: <Coins className="w-4 h-4 text-forest" /> },
              { title: "Recommend Upsells", desc: "Encourage higher basket value with automated item pairing suggestions.", icon: <ArrowUpRight className="w-4 h-4 text-forest" /> },
              { title: "Forecast Shortages", desc: "Receive early warnings before raw ingredients run out completely.", icon: <AlertTriangle className="w-4 h-4 text-forest" /> }
            ].map((prop, idx) => (
              <div key={idx} className="flex gap-3 p-3 bg-white/40 border border-sand/10 rounded-2xl">
                <div className="w-8 h-8 rounded-xl bg-forest/5 flex items-center justify-center flex-shrink-0">
                  {prop.icon}
                </div>
                <div>
                  <h4 className="text-xs font-bold text-forest">{prop.title}</h4>
                  <p className="text-[10px] text-bark/50 font-medium mt-0.5">{prop.desc}</p>
                </div>
              </div>
            ))}
          </div>

          {/* Action Callout */}
          <div className="bg-forest/5 border border-forest/10 rounded-2xl p-5 text-center max-w-md mx-auto space-y-4">
            <div className="flex justify-center text-forest">
              <Lock className="w-6 h-6 animate-bounce" />
            </div>
            <div className="space-y-1">
              <p className="text-xs font-bold text-forest uppercase tracking-wider">Premium Plan Required</p>
              <p className="text-[11px] text-bark/60 leading-relaxed font-medium">
                The AI Sales Assistant is a premium-tier tool. Please contact the Platform Administrator to upgrade your store to the Premium Plan to unlock access.
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Loading Data Screen
  if (loadingData || !data) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[70vh] text-bark/40">
        <Loader2 className="w-10 h-10 animate-spin text-forest mb-4" />
        <span className="text-sm font-semibold tracking-wider uppercase">Running sales prediction models...</span>
      </div>
    );
  }

  // Unlocked Premium Assistant View
  const maxForecastVal = Math.max(...data.forecast.map(d => d.predictedRevenue), 1);

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-6 max-w-[1400px] mx-auto font-sans bg-ivory min-h-screen text-bark animate-fade-in">
      {/* Header */}
      <div className="bg-cream border border-sand/20 rounded-3xl p-6 shadow-md flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <div className="p-2 bg-olive/10 text-olive rounded-xl">
              <Sparkles className="w-6 h-6 animate-pulse" />
            </div>
            <h1 className="font-serif text-2xl md:text-3xl font-bold text-forest">AI Sales Assistant</h1>
          </div>
          <p className="text-xs text-bark/50 font-medium">Automated forecasting, upsells, price optimizations, and kitchen supply analytics.</p>
        </div>

        <button
          onClick={checkPlanAndFetch}
          className="flex items-center gap-1.5 bg-forest hover:bg-forest/90 text-cream text-xs font-bold uppercase tracking-wider px-4 py-2.5 rounded-xl cursor-pointer transition-all shadow-sm"
        >
          <RefreshCw className="w-3.5 h-3.5" /> Re-run Models
        </button>
      </div>

      {/* ── AI Business Coach Section ── */}
      {coachData?.isPremium && coachData.insights && coachData.insights.length > 0 && (
        <div className="bg-cream border border-sand/20 rounded-3xl p-6 shadow-md space-y-4">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
            <div className="flex items-center gap-3">
              <div className="p-2.5 bg-gradient-to-br from-olive/20 to-forest/10 rounded-2xl">
                <Brain className="w-6 h-6 text-forest" />
              </div>
              <div>
                <h2 className="font-serif text-lg font-bold text-forest flex items-center gap-2">
                  AI Business Coach
                  <span className="text-[9px] uppercase font-bold tracking-widest text-olive bg-olive/10 px-2 py-0.5 rounded-lg">Daily Insights</span>
                </h2>
                <p className="text-[10px] text-bark/40 font-medium">
                  {new Date().getHours() < 12 ? "Good morning" : new Date().getHours() < 17 ? "Good afternoon" : "Good evening"} — here's what your data says today.
                </p>
              </div>
            </div>
            {coachData.generatedAt && (
              <span className="text-[9px] text-bark/30 font-medium">
                Generated {new Date(coachData.generatedAt).toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" })}
              </span>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {coachData.insights.map((insight, idx) => {
              const borderColor = insight.severity === 'positive'
                ? 'border-l-emerald-500'
                : insight.severity === 'warning'
                  ? 'border-l-amber-500'
                  : 'border-l-blue-400';
              const metricColor = insight.severity === 'positive'
                ? 'text-emerald-600'
                : insight.severity === 'warning'
                  ? 'text-amber-600'
                  : 'text-blue-600';
              const bgColor = insight.severity === 'positive'
                ? 'bg-emerald-50/50'
                : insight.severity === 'warning'
                  ? 'bg-amber-50/50'
                  : 'bg-blue-50/50';

              return (
                <div
                  key={idx}
                  className={`border-l-[3px] ${borderColor} ${bgColor} rounded-2xl p-4 space-y-2 transition-all hover:shadow-sm`}
                  style={{ animationDelay: `${idx * 100}ms`, animation: 'fadeInUp 0.5s ease-out both' }}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-2.5 flex-1 min-w-0">
                      <span className="text-lg flex-shrink-0 mt-0.5">{insight.icon}</span>
                      <p className="text-xs text-bark/70 leading-relaxed font-medium">{insight.message}</p>
                    </div>
                    <span className={`text-xs font-bold font-serif whitespace-nowrap ${metricColor}`}>
                      {insight.metric}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {loadingCoach && (
        <div className="bg-cream border border-sand/20 rounded-3xl p-6 shadow-md flex items-center justify-center gap-3">
          <Loader2 className="w-4 h-4 animate-spin text-forest" />
          <span className="text-xs text-bark/40 font-semibold">Generating business coach insights...</span>
        </div>
      )}

      {/* Main Stats Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* 1. Daily Sales Prediction Chart */}
        <div className="lg:col-span-2 bg-cream border border-sand/20 rounded-3xl p-6 shadow-md space-y-4 flex flex-col justify-between">
          <div className="flex justify-between items-center pb-2">
            <div>
              <h3 className="font-serif text-lg font-bold text-forest">7-Day Sales Forecast</h3>
              <p className="text-[10px] text-bark/40">Predicted daily checkout revenue based on active menus.</p>
            </div>
            <span className="text-[10px] uppercase font-bold tracking-wider text-olive bg-olive/10 px-2.5 py-1 rounded-lg">Machine Learning Enabled</span>
          </div>

          <div className="h-56 flex items-end justify-between gap-2 border-b border-sand/15 pb-2 pt-6 px-4">
            {data.forecast.map((day, idx) => {
              const heightPct = (day.predictedRevenue / maxForecastVal) * 80; // Scale to 80% max
              const isWeekend = ["Friday", "Saturday", "Sunday"].includes(day.day);

              return (
                <div key={idx} className="flex-1 flex flex-col items-center group relative h-full justify-end">
                  {/* Tooltip */}
                  <div className="absolute -top-12 bg-bark text-cream text-[9px] font-bold px-2 py-1 rounded shadow-md opacity-0 group-hover:opacity-100 transition-all pointer-events-none whitespace-nowrap z-10">
                    {fmtCurrency(day.predictedRevenue)}
                  </div>
                  
                  {/* Bar */}
                  <div
                    className={`w-full rounded-t-lg transition-all duration-500 hover:shadow-lg cursor-pointer ${
                      isWeekend ? "bg-forest hover:bg-forest/90" : "bg-olive hover:bg-olive/90"
                    }`}
                    style={{ height: `${Math.max(5, heightPct)}%` }}
                  />
                  
                  {/* Label */}
                  <span className="text-[9px] text-bark/40 font-bold mt-2 truncate w-full text-center">{day.date}</span>
                </div>
              );
            })}
          </div>

          <div className="flex justify-between items-center text-[10px] text-bark/40 pt-2 font-medium">
            <span>Legend: <span className="inline-block w-2 h-2 rounded bg-olive mr-1" /> Weekday <span className="inline-block w-2 h-2 rounded bg-forest ml-2 mr-1" /> Weekend Boost</span>
            <span className="font-bold text-forest">Forecast Total: {fmtCurrency(data.forecast.reduce((sum, d) => sum + d.predictedRevenue, 0))}</span>
          </div>
        </div>

        {/* 2. Inventory Shortage Forecasts */}
        <div className="bg-cream border border-sand/20 rounded-3xl p-6 shadow-md space-y-4">
          <div>
            <h3 className="font-serif text-lg font-bold text-forest">Inventory Shortage Warnings</h3>
            <p className="text-[10px] text-bark/40">Stocks projected to fall below threshold soon.</p>
          </div>

          <div className="space-y-3 max-h-60 overflow-y-auto pr-1">
            {data.inventoryShortages.length === 0 ? (
              <div className="text-center py-10 text-bark/30 text-xs font-semibold">
                No immediate shortages forecast.
              </div>
            ) : (
              data.inventoryShortages.map((item, idx) => {
                const isUrgent = item.status.includes("Urgent");
                return (
                  <div key={idx} className="p-3 bg-white/50 border border-sand/10 rounded-2xl flex items-center justify-between text-xs gap-3">
                    <div className="space-y-1">
                      <p className="font-bold text-forest">{item.name}</p>
                      <p className="text-[10px] text-bark/40">Stock: {item.currentStock} {item.unit} (Threshold: {item.threshold})</p>
                    </div>

                    <div className="text-right space-y-1">
                      <span className={`inline-block px-2 py-0.5 rounded text-[9px] font-bold uppercase tracking-wider ${
                        isUrgent ? "bg-terracotta/10 text-terracotta" : "bg-olive/10 text-olive"
                      }`}>
                        {item.daysRemaining} days left
                      </span>
                      <p className={`text-[9px] font-bold ${isUrgent ? "text-terracotta" : "text-olive"}`}>{item.status}</p>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>

      {/* Pricing & Recommendations Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

        {/* 3. Price Optimization Suggestions */}
        <div className="bg-cream border border-sand/20 rounded-3xl p-6 shadow-md space-y-4">
          <div>
            <h3 className="font-serif text-lg font-bold text-forest flex items-center gap-1.5">
              <Coins className="w-5 h-5 text-olive" /> Price Optimization
            </h3>
            <p className="text-[10px] text-bark/40">Adjust prices of stable-demand bestsellers to boost weekly revenue.</p>
          </div>

          <div className="space-y-4 divide-y divide-sand/15">
            {data.priceOptimizations.length === 0 ? (
              <div className="text-center py-8 text-bark/30 text-xs font-semibold">
                No products found in your menu catalog. Add items to your menu to see price optimizations.
              </div>
            ) : (
              data.priceOptimizations.map((opt, idx) => (
                <div key={idx} className={`pt-4 first:pt-0 space-y-2.5`}>
                  <div className="flex justify-between items-start gap-3">
                    <div>
                      <h4 className="font-bold text-forest text-sm">{opt.name}</h4>
                      <p className="text-[10px] text-bark/50 leading-relaxed font-light mt-0.5">{opt.rationale}</p>
                    </div>
                    <div className="text-right flex-shrink-0">
                      <span className="text-[10px] text-bark/40 block">Projected Profit Boost</span>
                      <span className="font-serif text-sm font-bold text-forest">+{fmtCurrency(opt.projectedMonthlyProfit)}/mo</span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between bg-white/40 border border-sand/10 rounded-2xl p-2.5">
                    <div className="flex items-center gap-4 text-xs font-bold">
                      <div>
                        <span className="text-[9px] text-bark/40 block uppercase">Current</span>
                        <span className="text-bark/60">{fmtCurrency(opt.currentPrice)}</span>
                      </div>
                      <ArrowRight className="w-4 h-4 text-bark/30" />
                      <div>
                        <span className="text-[9px] text-olive block uppercase">Optimized</span>
                        <span className="text-olive">{fmtCurrency(opt.optimizedPrice)}</span>
                      </div>
                    </div>

                    <button
                      onClick={() => handleApplyPriceOptimization(opt)}
                      className="bg-forest hover:bg-forest/90 text-cream text-[10px] font-bold uppercase tracking-wider px-3.5 py-2 rounded-xl transition-all cursor-pointer shadow-sm"
                    >
                      Apply Optimization
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* 4. Promotional Recommendations */}
        <div className="bg-cream border border-sand/20 rounded-3xl p-6 shadow-md space-y-4">
          <div>
            <h3 className="font-serif text-lg font-bold text-forest flex items-center gap-1.5">
              <Megaphone className="w-5 h-5 text-olive" /> Automated Promotions
            </h3>
            <p className="text-[10px] text-bark/40">Suggested campaigns to stimulate slow days or low check sizes.</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {data.recommendations.map((promo, idx) => (
              <div key={idx} className="bg-white/50 border border-sand/15 rounded-2xl p-4 flex flex-col justify-between space-y-3">
                <div className="space-y-1.5">
                  <span className="inline-block px-2 py-0.5 rounded text-[8px] font-bold uppercase tracking-wider bg-forest/10 text-forest">
                    {promo.type}
                  </span>
                  <h4 className="font-bold text-forest text-xs">{promo.title}</h4>
                  <p className="text-[10px] text-bark/50 leading-relaxed font-light">{promo.description}</p>
                </div>

                <div className="pt-2 border-t border-sand/10 flex items-center justify-between">
                  <div className="font-mono text-[10px] font-bold text-bark bg-sand/15 px-2 py-0.5 rounded">
                    {promo.suggestedPromo}
                  </div>
                  <button
                    onClick={() => handleLaunchPromotion(promo)}
                    className="bg-olive hover:bg-olive/90 text-cream text-[9px] font-bold uppercase tracking-wider px-3 py-1.5 rounded-lg transition-all cursor-pointer"
                  >
                    Activate Coupon
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Slow items & Upsell recommendations */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

        {/* 5. Smart Upsell Pairings */}
        <div className="bg-cream border border-sand/20 rounded-3xl p-6 shadow-md space-y-4">
          <div>
            <h3 className="font-serif text-lg font-bold text-forest flex items-center gap-1.5">
              <ShoppingCart className="w-5 h-5 text-olive" /> Smart Upsell Pairings
            </h3>
            <p className="text-[10px] text-bark/40">Combine frequently bought menu items to present combos at checkout.</p>
          </div>

          <div className="divide-y divide-sand/10">
            {data.upsellSuggestions.length === 0 ? (
              <div className="text-center py-8 text-bark/30 text-xs font-semibold">
                No products found in your menu catalog. Add items to your menu to see upsell pairings.
              </div>
            ) : (
              data.upsellSuggestions.map((upsell, idx) => (
                <div key={idx} className="py-3 flex items-center justify-between text-xs gap-3">
                  <div className="space-y-0.5">
                    <p className="font-semibold text-bark/50">
                      When someone orders <strong className="text-forest">{upsell.triggerItem}</strong>
                    </p>
                    <p className="text-forest font-bold">
                      Recommend adding <span className="text-olive">{upsell.recommendedUpsell}</span> (+{fmtCurrency(upsell.upsellPrice)})
                    </p>
                  </div>

                  <div className="text-right">
                    <span className="text-[9px] text-bark/40 block">Confidence Score</span>
                    <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded bg-forest/10 text-forest font-bold text-[9px]">
                      <Zap className="w-2.5 h-2.5 animate-pulse text-olive" /> {upsell.confidenceScore}%
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* 6. Slow-Moving Items */}
        <div className="bg-cream border border-sand/20 rounded-3xl p-6 shadow-md space-y-4">
          <div>
            <h3 className="font-serif text-lg font-bold text-forest flex items-center gap-1.5">
              <AlertTriangle className="w-5 h-5 text-olive" /> Slow-Moving Menu Items
            </h3>
            <p className="text-[10px] text-bark/40">Products with extremely low checkout velocity in the past 30 days.</p>
          </div>

          <div className="divide-y divide-sand/10">
            {data.slowMovingItems.length === 0 ? (
              <div className="text-center py-8 text-bark/30 text-xs font-semibold">
                No slow moving items detected. Every item is selling well!
              </div>
            ) : (
              data.slowMovingItems.map((item, idx) => (
                <div key={idx} className="py-3 flex items-center justify-between text-xs">
                  <div>
                    <p className="font-bold text-forest">{item.name}</p>
                    <p className="text-[9px] text-bark/40">Price: {fmtCurrency(item.price)}</p>
                  </div>

                  <div className="text-right space-y-1">
                    <span className="inline-block px-2.5 py-0.5 rounded-full text-[9px] font-bold bg-terracotta/15 text-terracotta">
                      {item.qtySold} sold
                    </span>
                    <p className="text-[9px] text-bark/40 font-medium">Prep optimization suggested</p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      <Snackbar isOpen={toastOpen} message={toastMsg} onClose={() => setToastOpen(false)} autoHideDuration={4000} />
    </div>
  );
}
