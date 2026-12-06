"use client";

import React, { useState, useEffect, useCallback } from "react";
import {
  CreditCard, Landmark, Search, Loader2, CheckCircle2,
  Clock, XCircle, Download, RefreshCw, ToggleLeft, ToggleRight,
  ChevronDown, ChevronUp, Eye, EyeOff, Save, ShoppingBag,
  Truck, Banknote, Zap, Coins, Sparkles, ArrowUpRight, ArrowDownLeft,
  AlertTriangle
} from "lucide-react";
import { Snackbar } from "@/components/ui/Snackbar";

const API = "/api";

// ── Types ────────────────────────────────────────────────────────────────────
interface Order {
  _id: string;
  orderNumber: number;
  total: number;
  subtotal: number;
  discount: number;
  status: "Paid" | "Held" | "Voided";
  paymentMethod: string;
  fulfillmentType: string;
  customerName: string;
  customerEmail: string;
  createdAt: string;
  items: { name: string; qty: number; price: number }[];
}

interface GatewayState {
  enabled: boolean;
  [key: string]: any;
}

interface PaymentSettings {
  payOnDelivery: GatewayState;
  bankTransfer: GatewayState & { bankName: string; accountNumber: string; accountName: string; sortCode: string };
  stripe: GatewayState & { publishableKey: string; secretKey: string; webhookSecret: string };
  paystack: GatewayState & { publicKey: string; secretKey: string };
  flutterwave: GatewayState & { publicKey: string; secretKey: string; encryptionKey: string };
  paypal: GatewayState & { clientId: string; clientSecret: string; mode: "sandbox" | "live" };
  payoneer: GatewayState & { accountEmail: string; accountId: string };
}

const defaultSettings: PaymentSettings = {
  payOnDelivery: { enabled: false },
  bankTransfer: { enabled: false, bankName: "", accountNumber: "", accountName: "", sortCode: "" },
  stripe: { enabled: false, publishableKey: "", secretKey: "", webhookSecret: "" },
  paystack: { enabled: false, publicKey: "", secretKey: "" },
  flutterwave: { enabled: false, publicKey: "", secretKey: "", encryptionKey: "" },
  paypal: { enabled: false, clientId: "", clientSecret: "", mode: "sandbox" },
  payoneer: { enabled: false, accountEmail: "", accountId: "" },
};

const fmt = (n: number) => {
  const currency = (typeof window !== "undefined" ? localStorage.getItem("my247_currency") : null) || "NGN";
  try {
    return new Intl.NumberFormat("en-NG", { style: "currency", currency }).format(n);
  } catch (e) {
    return new Intl.NumberFormat("en-NG", { style: "currency", currency: "NGN" }).format(n);
  }
};
const fmtDate = (iso: string) =>
  new Date(iso).toLocaleDateString("en-NG", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });

// ── Subcomponents ────────────────────────────────────────────────────────────

function Toggle({ on, onChange }: { on: boolean; onChange: (v: boolean) => void }) {
  return (
    <button
      type="button"
      onClick={() => onChange(!on)}
      className={`relative w-11 h-6 rounded-full transition-all duration-200 cursor-pointer flex-shrink-0 ${on ? "bg-forest" : "bg-sand/30"}`}
    >
      <span
        className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow-sm transition-all duration-200 ${on ? "translate-x-5" : ""}`}
      />
    </button>
  );
}

function Field({
  label, value, onChange, type = "text", placeholder = "", half = false, secret = false
}: {
  label: string; value: string; onChange: (v: string) => void;
  type?: string; placeholder?: string; half?: boolean; secret?: boolean;
}) {
  const [show, setShow] = useState(false);
  return (
    <div className={half ? "w-full md:w-[calc(50%-0.375rem)]" : "w-full"}>
      <label className="text-[10px] font-bold uppercase tracking-wider text-bark/50 block mb-1">{label}</label>
      <div className="relative">
        <input
          type={secret && !show ? "password" : type}
          value={value}
          onChange={e => onChange(e.target.value)}
          placeholder={placeholder}
          className="w-full bg-ivory border border-sand/20 rounded-lg px-3 py-2 text-sm text-forest font-medium outline-none focus:border-olive focus:ring-1 focus:ring-olive/20 transition-all pr-8"
        />
        {secret && (
          <button type="button" onClick={() => setShow(s => !s)}
            className="absolute right-2.5 top-1/2 -translate-y-1/2 text-bark/30 hover:text-forest transition-colors cursor-pointer">
            {show ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
          </button>
        )}
      </div>
    </div>
  );
}

interface GatewayCardProps {
  id: string; title: string; logo: React.ReactNode; badge?: string;
  description: string; enabled: boolean; onToggle: (v: boolean) => void;
  children?: React.ReactNode;
}
function GatewayCard({ id, title, logo, badge, description, enabled, onToggle, children }: GatewayCardProps) {
  const [open, setOpen] = useState(false);
  return (
    <div className={`border rounded-2xl transition-all ${enabled ? "border-forest/30 bg-cream" : "border-sand/20 bg-white"} shadow-sm`}>
      <div className="flex items-center justify-between px-5 py-4">
        <div className="flex items-center gap-3">
          <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-xl ${enabled ? "bg-forest/10" : "bg-sand/10"}`}>
            {logo}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <p className="text-sm font-bold text-forest">{title}</p>
              {badge && (
                <span className="text-[9px] bg-olive/15 text-olive px-2 py-0.5 rounded-full font-bold uppercase tracking-wider">{badge}</span>
              )}
            </div>
            <p className="text-[10px] text-bark/40 font-medium mt-0.5">{description}</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {enabled && children && (
            <button onClick={() => setOpen(o => !o)}
              className="text-bark/30 hover:text-forest transition-colors cursor-pointer">
              {open ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            </button>
          )}
          <Toggle on={enabled} onChange={v => { onToggle(v); if (v) setOpen(true); }} />
        </div>
      </div>

      {enabled && open && children && (
        <div className="border-t border-sand/15 px-5 py-4 space-y-3 bg-ivory/40 rounded-b-2xl">
          {children}
        </div>
      )}
    </div>
  );
}

// ── Main Page ────────────────────────────────────────────────────────────────
export default function PaymentsPage() {
  const [tab, setTab] = useState<"transactions" | "settings" | "billing">("transactions");
  const [orders, setOrders] = useState<Order[]>([]);
  const [loadingOrders, setLO] = useState(true);
  const [search, setSearch] = useState("");
  const [settings, setSettings] = useState<PaymentSettings>(defaultSettings);
  const [loadingCfg, setLC] = useState(true);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState({ open: false, msg: "" });

  // Billing states
  const [billingTransactions, setBillingTransactions] = useState<any[]>([]);
  const [loadingBilling, setLoadingBilling] = useState(false);
  const [credits, setCredits] = useState<number>(250);
  const [customPurchaseCredits, setCustomPurchaseCredits] = useState<number>(5000);
  const [purchaseCurrency, setPurchaseCurrency] = useState<"NGN" | "USD" | "GBP">("USD");
  const [billingSearch, setBillingSearch] = useState("");
  const [referralCode, setReferralCode] = useState<string>("");
  const [referralsCount, setReferralsCount] = useState<number>(0);
  const [country, setCountry] = useState<string>("");
  const [platformFeeAnnualPaid, setPlatformFeeAnnualPaid] = useState<number>(0);
  const [platformFeeAnnualDueDate, setPlatformFeeAnnualDueDate] = useState<number | null>(null);
  const [setupFeePaid, setSetupFeePaid] = useState<boolean>(true);
  const [platformFeeAmountToPayUsd, setPlatformFeeAmountToPayUsd] = useState<number>(50);

  const notify = (msg: string) => setToast({ open: true, msg });
  const token = () => localStorage.getItem("jwt_token") || "";

  // Fetch orders as transaction ledger
  const fetchOrders = useCallback(async () => {
    setLO(true);
    try {
      const res = await fetch(`${API}/orders`, { headers: { Authorization: `Bearer ${token()}` } });
      if (!res.ok) throw new Error();
      setOrders(await res.json());
    } catch { notify("Failed to load transactions"); }
    finally { setLO(false); }
  }, []);

  // Fetch payment settings
  const fetchSettings = useCallback(async () => {
    setLC(true);
    try {
      const res = await fetch(`${API}/settings`, { headers: { Authorization: `Bearer ${token()}` } });
      if (!res.ok) throw new Error();
      const data = await res.json();
      setSettings(s => ({
        payOnDelivery: data.payOnDelivery ?? s.payOnDelivery,
        bankTransfer: data.bankTransfer ?? s.bankTransfer,
        stripe: data.stripe ?? s.stripe,
        paystack: data.paystack ?? s.paystack,
        flutterwave: data.flutterwave ?? s.flutterwave,
        paypal: data.paypal ?? s.paypal,
        payoneer: data.payoneer ?? s.payoneer,
      }));
      if (data.country !== undefined) {
        setCountry(data.country);
        localStorage.setItem("my247_country", data.country);
      }
      if (data.platformFeeAnnualPaid !== undefined) setPlatformFeeAnnualPaid(data.platformFeeAnnualPaid);
      if (data.platformFeeAnnualDueDate !== undefined) setPlatformFeeAnnualDueDate(data.platformFeeAnnualDueDate);
      if (data.setupFeePaid !== undefined) setSetupFeePaid(data.setupFeePaid);
    } catch { notify("Failed to load payment settings"); }
    finally { setLC(false); }
  }, []);

  useEffect(() => {
    if (country === "United Kingdom") {
      setPurchaseCurrency("GBP");
    } else if (country === "Nigeria") {
      setPurchaseCurrency("NGN");
    } else {
      setPurchaseCurrency("USD");
    }
  }, [country]);

  useEffect(() => { fetchOrders(); fetchSettings(); }, [fetchOrders, fetchSettings]);

  // Fetch billing transactions log
  const fetchBillingTransactions = useCallback(async () => {
    setLoadingBilling(true);
    try {
      const res = await fetch(`${API}/payments/transactions`, {
        headers: { Authorization: `Bearer ${token()}` }
      });
      if (res.ok) {
        setBillingTransactions(await res.json());
      }
    } catch {
      notify("Failed to load billing transactions");
    } finally {
      setLoadingBilling(false);
    }
  }, []);

  // Sync credits with local storage event updates
  useEffect(() => {
    const syncCredits = () => {
      const val = localStorage.getItem("my247_credits");
      if (val) setCredits(parseInt(val));
    };
    syncCredits();
    window.addEventListener("my247_credits_update", syncCredits);
    return () => window.removeEventListener("my247_credits_update", syncCredits);
  }, []);

  // Fetch billing transactions and settings credits count when entering billing tab
  useEffect(() => {
    if (tab === "billing") {
      fetchBillingTransactions();
      fetch(`${API}/settings`, { headers: { Authorization: `Bearer ${token()}` } })
        .then((r) => (r.ok ? r.json() : null))
        .then((data) => {
          if (data) {
            if (data.credits !== undefined) {
              setCredits(data.credits);
              localStorage.setItem("my247_credits", data.credits.toString());
              window.dispatchEvent(new Event("my247_credits_update"));
            }
            if (data.referralCode) {
              setReferralCode(data.referralCode);
            }
            if (data.referralsCount !== undefined) {
              setReferralsCount(data.referralsCount);
            }
            if (data.country !== undefined) {
              setCountry(data.country);
              localStorage.setItem("my247_country", data.country);
            }
            if (data.platformFeeAnnualPaid !== undefined) {
              setPlatformFeeAnnualPaid(data.platformFeeAnnualPaid);
            }
            if (data.platformFeeAnnualDueDate !== undefined) {
              setPlatformFeeAnnualDueDate(data.platformFeeAnnualDueDate);
            }
            if (data.setupFeePaid !== undefined) {
              setSetupFeePaid(data.setupFeePaid);
            }
          }
        })
        .catch(() => {});
    }
  }, [tab, fetchBillingTransactions]);

  const handleBuyCredits = async (creditAmount: number, currency: "NGN" | "USD" | "GBP") => {
    if (creditAmount < 5000) {
      alert("Minimum credit purchase is 5,000 credits.");
      return;
    }

    let cost = 0;
    if (currency === "NGN") {
      cost = creditAmount; // 1 credit = 1 NGN
    } else if (currency === "GBP") {
      cost = Number((creditAmount / 1500).toFixed(2)); // 1500 credits = 1 GBP
    } else {
      cost = creditAmount / 1000; // 1000 credits = 1 USD
    }

    try {
      localStorage.setItem("my247_pending_credits_purchase", creditAmount.toString());
      localStorage.setItem("my247_pending_credits_cost", cost.toString());
      localStorage.setItem("my247_pending_credits_currency", currency);

      const callbackUrl = `${window.location.origin}/dashboard`;
      let email = localStorage.getItem("jwt_email") || "sofia@247food.com";
      if (!email.includes("@")) {
        email = "sofia@247food.com";
      }

      if (currency === "USD" || currency === "GBP") {
        const res = await fetch("/api/payments/stripe/session", {
          method: "POST",
          headers: { 
            "Content-Type": "application/json",
            "Authorization": `Bearer ${token()}`,
          },
          body: JSON.stringify({
            merchantId: "platform",
            amount: cost,
            currency: currency,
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
        const res = await fetch("/api/payments/paystack/initialize", {
          method: "POST",
          headers: { 
            "Content-Type": "application/json",
            "Authorization": `Bearer ${token()}`,
          },
          body: JSON.stringify({
            merchantId: "platform",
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

  const handlePaySetupFee = async () => {
    try {
      localStorage.setItem("my247_pending_setup_fee_payment", "true");
      
      const callbackUrl = `${window.location.origin}/dashboard`;
      let email = localStorage.getItem("jwt_email") || "sofia@247food.com";
      if (!email.includes("@")) {
        email = "sofia@247food.com";
      }

      const res = await fetch("/api/payments/stripe/setup-fee-session", {
        method: "POST",
        headers: { 
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token()}`,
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

  const handlePayPlatformFee = async (amountUsd: number) => {
    if (amountUsd <= 0) {
      alert("Please enter a valid amount.");
      return;
    }
    try {
      localStorage.setItem("my247_pending_platform_fee_payment", amountUsd.toString());
      
      const callbackUrl = `${window.location.origin}/dashboard`;
      let email = localStorage.getItem("jwt_email") || "sofia@247food.com";
      if (!email.includes("@")) {
        email = "sofia@247food.com";
      }

      const res = await fetch("/api/payments/stripe/platform-fee-session", {
        method: "POST",
        headers: { 
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token()}`,
        },
        body: JSON.stringify({
          amountUsd,
          email,
          callbackUrl,
        }),
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.message || "Failed to initialize Stripe platform fee payment.");
      }

      const data = await res.json();
      window.location.href = data.checkoutUrl;
    } catch (err: any) {
      alert(err.message || "An error occurred while initiating platform fee payment.");
    }
  };

  const saveSettings = async () => {
    setSaving(true);
    try {
      const res = await fetch(`${API}/settings`, {
        method: "PUT",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token()}` },
        body: JSON.stringify(settings),
      });
      if (!res.ok) throw new Error();
      notify("Payment settings saved successfully!");
    } catch { notify("Failed to save settings"); }
    finally { setSaving(false); }
  };

  const patchGateway = (key: keyof PaymentSettings, patch: Partial<any>) =>
    setSettings(s => ({ ...s, [key]: { ...s[key], ...patch } }));

  // ── Transactions derived state ────────────────────────────────────────
  const filtered = orders.filter(o =>
    !search ||
    `#${o.orderNumber}`.includes(search) ||
    (o.customerName || "").toLowerCase().includes(search.toLowerCase()) ||
    (o.customerEmail || "").toLowerCase().includes(search.toLowerCase()) ||
    (o.paymentMethod || "").toLowerCase().includes(search.toLowerCase())
  );

  const totalRevenue = orders.filter(o => o.status === "Paid").reduce((s, o) => s + o.total, 0);
  const pendingAmount = orders.filter(o => o.status === "Held").reduce((s, o) => s + o.total, 0);
  const paidCount = orders.filter(o => o.status === "Paid").length;

  const statusBadge = (s: string) => {
    if (s === "Paid") return "bg-olive/10 text-olive";
    if (s === "Voided") return "bg-terracotta/10 text-terracotta";
    return "bg-bark/10 text-bark/60";
  };

  return (
    <div className="p-6 space-y-6 max-w-[1400px] mx-auto font-sans">

      {/* ── Header ── */}
      <div className="flex flex-col md:flex-row justify-between md:items-center gap-4">
        <div>
          <h1 className="font-serif text-2xl font-semibold text-forest flex items-center gap-2">
            <CreditCard className="w-6 h-6 text-olive" /> Payments
          </h1>
          <p className="text-xs text-bark/50 mt-0.5">
            View all order transactions and configure payment gateways for your storefront.
          </p>
        </div>

        {tab === "transactions" && (
          <button
            onClick={() => notify("Exporting transaction ledger as CSV…")}
            className="flex items-center gap-1.5 bg-ivory border border-sand/20 hover:bg-sand/10 text-forest text-xs font-bold uppercase tracking-wider px-4 py-2.5 rounded-xl cursor-pointer transition-all shadow-sm"
          >
            <Download className="w-4 h-4 text-olive" /> Export
          </button>
        )}
      </div>

      {/* ── KPI row (always visible) ── */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[
          { label: "Total Revenue", value: fmt(totalRevenue), sub: `${paidCount} paid orders`, icon: <CheckCircle2 className="w-5 h-5" />, color: "text-forest", bg: "bg-forest/8" },
          { label: "Held / Pending", value: fmt(pendingAmount), sub: "awaiting fulfillment", icon: <Clock className="w-5 h-5" />, color: "text-bark/60", bg: "bg-bark/5" },
          { label: "All Transactions", value: String(orders.length), sub: "in database", icon: <Landmark className="w-5 h-5" />, color: "text-olive", bg: "bg-olive/8" },
        ].map(c => (
          <div key={c.label} className="bg-cream border border-sand/15 rounded-2xl p-4 shadow-sm flex items-center gap-4">
            <div className={`w-11 h-11 rounded-xl ${c.bg} ${c.color} flex items-center justify-center flex-shrink-0`}>{c.icon}</div>
            <div>
              <p className="text-[10px] uppercase font-bold tracking-wider text-bark/40">{c.label}</p>
              <p className={`font-serif text-2xl font-bold ${c.color} leading-tight`}>{c.value}</p>
              <p className="text-[10px] text-bark/40 font-semibold mt-0.5">{c.sub}</p>
            </div>
          </div>
        ))}
      </div>

      {/* ── Tabs ── */}
      <div className="flex gap-1.5 bg-ivory border border-sand/15 rounded-xl p-1.5 w-fit">
        {(["transactions", "settings", "billing"] as const).map(t => (
          <button key={t} onClick={() => setTab(t)}
            className={`px-5 py-2 rounded-lg text-xs font-bold uppercase tracking-wider transition-all cursor-pointer ${tab === t ? "bg-forest text-cream shadow-sm" : "text-bark/50 hover:text-forest"}`}>
            {t === "transactions" ? "Transactions" : t === "settings" ? "Payment Settings" : "Billing & Credits"}
          </button>
        ))}
      </div>

      {/* ══ TAB: TRANSACTIONS ══ */}
      {tab === "transactions" && (
        <div data-tour-id="payments-overview" className="bg-cream border border-sand/15 rounded-2xl p-5 shadow-sm space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <h2 className="text-sm font-bold text-forest">Order Transaction Ledger</h2>
            <div className="flex items-center gap-2">
              <button onClick={fetchOrders} className="p-2 rounded-xl border border-sand/15 bg-ivory hover:bg-sand/10 text-bark/40 hover:text-forest cursor-pointer transition-all">
                <RefreshCw className={`w-3.5 h-3.5 ${loadingOrders ? "animate-spin" : ""}`} />
              </button>
              <div className="relative w-52">
                <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-bark/30" />
                <input type="text" placeholder="Search order, customer…" value={search}
                  onChange={e => setSearch(e.target.value)}
                  className="w-full bg-ivory rounded-lg pl-8 pr-3 py-1.5 text-xs border border-sand/15 outline-none focus:border-olive transition-all" />
              </div>
            </div>
          </div>

          {loadingOrders ? (
            <div className="flex items-center justify-center py-16 text-bark/30">
              <Loader2 className="w-6 h-6 animate-spin mr-2" />
              <span className="text-sm font-semibold">Loading transactions…</span>
            </div>
          ) : filtered.length === 0 ? (
            <p className="text-center text-sm text-bark/30 py-14 font-semibold">No transactions found</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-xs min-w-[700px]">
                <thead>
                  <tr className="bg-ivory border-b border-sand/10 text-bark/40">
                    {["Order #", "Customer", "Items", "Method", "Amount", "Status", "Date"].map(h => (
                      <th key={h} className="p-3 text-left font-bold uppercase tracking-wider text-[10px]">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-sand/5">
                  {filtered.map(o => (
                    <tr key={o._id} className="hover:bg-ivory/60 transition-colors">
                      <td className="p-3 font-mono font-bold text-forest">#{o.orderNumber}</td>
                      <td className="p-3">
                        <p className="font-semibold text-bark/80 truncate max-w-[120px]">{o.customerName || "Walk-in"}</p>
                        {o.customerEmail && <p className="text-bark/35 truncate max-w-[120px]">{o.customerEmail}</p>}
                      </td>
                      <td className="p-3 text-bark/50">
                        {o.items.slice(0, 2).map(i => `${i.name} ×${i.qty}`).join(", ")}
                        {o.items.length > 2 && <span className="text-bark/30"> +{o.items.length - 2} more</span>}
                      </td>
                      <td className="p-3">
                        <span className="bg-sand/10 text-bark/60 px-2 py-0.5 rounded text-[9px] font-bold uppercase">
                          {o.paymentMethod || "Card"}
                        </span>
                      </td>
                      <td className="p-3 font-serif font-bold text-forest">{fmt(o.total || 0)}</td>
                      <td className="p-3">
                        <span className={`px-2 py-0.5 rounded text-[9px] font-bold uppercase ${statusBadge(o.status)}`}>
                          {o.status}
                        </span>
                      </td>
                      <td className="p-3 text-bark/35 font-medium">{o.createdAt ? fmtDate(o.createdAt) : "—"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* ══ TAB: PAYMENT SETTINGS ══ */}
      {tab === "settings" && (
        <div className="space-y-5">
          {loadingCfg ? (
            <div className="flex items-center justify-center py-16 text-bark/30">
              <Loader2 className="w-6 h-6 animate-spin mr-2" />
              <span className="text-sm font-semibold">Loading settings…</span>
            </div>
          ) : (
            <>
              {/* ── Pay on Delivery ── */}
              <GatewayCard
                id="pod"
                title="Pay on Delivery"
                logo={<Truck className="w-5 h-5 text-bark/60" />}
                description="Customers pay cash or card when the order arrives at their door."
                enabled={settings.payOnDelivery.enabled}
                onToggle={v => patchGateway("payOnDelivery", { enabled: v })}
              />

              {/* ── Bank Transfer ── */}
              <GatewayCard
                id="bank"
                title="Bank / Account Transfer"
                logo={<Landmark className="w-5 h-5 text-bark/60" />}
                description="Display your bank details so customers can pay by direct transfer."
                enabled={settings.bankTransfer.enabled}
                onToggle={v => patchGateway("bankTransfer", { enabled: v })}
              >
                <div className="flex flex-wrap gap-3">
                  <Field label="Bank Name" value={settings.bankTransfer.bankName} onChange={v => patchGateway("bankTransfer", { bankName: v })} placeholder="e.g. Barclays" half />
                  <Field label="Account Name" value={settings.bankTransfer.accountName} onChange={v => patchGateway("bankTransfer", { accountName: v })} placeholder="e.g. Sofia Kitchen Ltd" half />
                  <Field label="Account Number" value={settings.bankTransfer.accountNumber} onChange={v => patchGateway("bankTransfer", { accountNumber: v })} placeholder="12345678" half />
                  <Field label="Sort Code" value={settings.bankTransfer.sortCode} onChange={v => patchGateway("bankTransfer", { sortCode: v })} placeholder="12-34-56" half />
                </div>
              </GatewayCard>

              {/* ── Stripe ── */}
              <GatewayCard
                id="stripe"
                title="Stripe"
                logo={<span className="text-[18px] font-black text-[#635bff]">S</span>}
                badge="Popular"
                description="Accept cards, Apple Pay, Google Pay and more via Stripe."
                enabled={settings.stripe.enabled}
                onToggle={v => patchGateway("stripe", { enabled: v })}
              >
                <div className="flex flex-wrap gap-3">
                  <Field label="Publishable Key" value={settings.stripe.publishableKey} onChange={v => patchGateway("stripe", { publishableKey: v })} placeholder="pk_live_..." />
                  <Field label="Secret Key" value={settings.stripe.secretKey} onChange={v => patchGateway("stripe", { secretKey: v })} placeholder="sk_live_..." secret />
                  <Field label="Webhook Secret" value={settings.stripe.webhookSecret} onChange={v => patchGateway("stripe", { webhookSecret: v })} placeholder="whsec_..." secret />
                </div>
              </GatewayCard>

              {/* ── Paystack ── */}
              <GatewayCard
                id="paystack"
                title="Paystack"
                logo={<span className="text-[18px] font-black text-[#00c3f7]">P</span>}
                badge="Africa"
                description="Best-in-class payment gateway for Nigerian and African markets."
                enabled={settings.paystack.enabled}
                onToggle={v => patchGateway("paystack", { enabled: v })}
              >
                <div className="flex flex-wrap gap-3">
                  <Field label="Public Key" value={settings.paystack.publicKey} onChange={v => patchGateway("paystack", { publicKey: v })} placeholder="pk_live_..." half />
                  <Field label="Secret Key" value={settings.paystack.secretKey} onChange={v => patchGateway("paystack", { secretKey: v })} placeholder="sk_live_..." half secret />
                </div>
              </GatewayCard>

              {/* ── Flutterwave ── */}
              <GatewayCard
                id="flutterwave"
                title="Flutterwave"
                logo={<span className="text-[18px] font-black text-[#f5a623]">F</span>}
                badge="Africa"
                description="Multi-currency payments across Africa with cards, bank, USSD and mobile money."
                enabled={settings.flutterwave.enabled}
                onToggle={v => patchGateway("flutterwave", { enabled: v })}
              >
                <div className="flex flex-wrap gap-3">
                  <Field label="Public Key" value={settings.flutterwave.publicKey} onChange={v => patchGateway("flutterwave", { publicKey: v })} placeholder="FLWPUBK-..." half />
                  <Field label="Secret Key" value={settings.flutterwave.secretKey} onChange={v => patchGateway("flutterwave", { secretKey: v })} placeholder="FLWSECK-..." half secret />
                  <Field label="Encryption Key" value={settings.flutterwave.encryptionKey} onChange={v => patchGateway("flutterwave", { encryptionKey: v })} placeholder="Encryption key..." secret />
                </div>
              </GatewayCard>

              {/* ── PayPal ── */}
              <GatewayCard
                id="paypal"
                title="PayPal"
                logo={<span className="text-[18px] font-black text-[#003087]">P</span>}
                description="Accept PayPal, Pay Later, and Venmo in 200+ markets worldwide."
                enabled={settings.paypal.enabled}
                onToggle={v => patchGateway("paypal", { enabled: v })}
              >
                <div className="flex flex-wrap gap-3">
                  <Field label="Client ID" value={settings.paypal.clientId} onChange={v => patchGateway("paypal", { clientId: v })} placeholder="AXXx..." half />
                  <Field label="Client Secret" value={settings.paypal.clientSecret} onChange={v => patchGateway("paypal", { clientSecret: v })} placeholder="EXXx..." half secret />
                  <div className="w-full">
                    <label className="text-[10px] font-bold uppercase tracking-wider text-bark/50 block mb-1">Mode</label>
                    <div className="flex gap-2">
                      {(["sandbox", "live"] as const).map(m => (
                        <button key={m} type="button"
                          onClick={() => patchGateway("paypal", { mode: m })}
                          className={`px-4 py-1.5 rounded-lg text-xs font-bold uppercase border transition-all cursor-pointer ${settings.paypal.mode === m ? "bg-forest text-cream border-forest" : "bg-white border-sand/20 text-bark/50 hover:border-forest/30"}`}>
                          {m}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </GatewayCard>

              {/* ── Payoneer ── */}
              <GatewayCard
                id="payoneer"
                title="Payoneer"
                logo={<span className="text-[18px] font-black text-[#ff4800]">P</span>}
                description="Receive global payments and settlements via Payoneer."
                enabled={settings.payoneer.enabled}
                onToggle={v => patchGateway("payoneer", { enabled: v })}
              >
                <div className="flex flex-wrap gap-3">
                  <Field label="Account Email" value={settings.payoneer.accountEmail} onChange={v => patchGateway("payoneer", { accountEmail: v })} placeholder="payments@yourrestaurant.com" half />
                  <Field label="Account ID" value={settings.payoneer.accountId} onChange={v => patchGateway("payoneer", { accountId: v })} placeholder="Payoneer Account ID" half />
                </div>
              </GatewayCard>

              {/* ── Save Button ── */}
              <div className="flex justify-end pt-2">
                <button onClick={saveSettings} disabled={saving}
                  className="flex items-center gap-2 bg-forest hover:bg-forest/90 text-cream font-bold text-sm px-6 py-3 rounded-xl cursor-pointer transition-all shadow-md disabled:opacity-60">
                  {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                  {saving ? "Saving…" : "Save Payment Settings"}
                </button>
              </div>
            </>
          )}
        </div>
      )}

      {/* ══ TAB: BILLING & CREDITS ══ */}
      {tab === "billing" && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left panel: Balance & Buy Credits */}
          <div className="space-y-6 lg:col-span-1">
            {/* Balance Overview Card */}
            <div className="bg-cream border border-sand/15 rounded-3xl p-6 shadow-sm flex flex-col justify-between space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-forest/10 text-forest flex items-center justify-center">
                  <Coins className="w-6 h-6 animate-pulse" />
                </div>
                <div>
                  <h3 className="text-xs uppercase font-bold tracking-wider text-bark/40">Credit Balance</h3>
                  <p className="font-serif text-3xl font-bold text-forest mt-0.5">{credits.toLocaleString()}</p>
                </div>
              </div>
              <div className="text-[11px] text-bark/50 leading-relaxed pt-2 border-t border-sand/10">
                <p className="flex items-center gap-1.5 font-semibold text-forest"><Sparkles className="w-3.5 h-3.5 text-olive" /> Pay-as-you-go Plan</p>
                <p className="mt-1 font-light">We charge <strong>1 credit per API call</strong>. Credits do not expire.</p>
              </div>
            </div>

            {/* UK setup fee card */}
            {country === "United Kingdom" && !setupFeePaid && (
              <div className="bg-[#fff9e6] border border-[#f0c23a]/40 rounded-3xl p-6 shadow-sm space-y-4 animate-fade-in">
                <div className="border-b border-[#f0c23a]/20 pb-3">
                  <h3 className="font-serif text-sm font-bold text-forest flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4 text-terracotta animate-pulse" /> UK Setup Fee Required
                  </h3>
                  <p className="text-[10px] text-bark/60 font-medium">To activate your store in the UK, a one-time setup fee is required.</p>
                </div>
                <div className="flex justify-between items-center bg-white/60 p-3 rounded-xl text-xs font-bold">
                  <div>
                    <p className="text-[9px] font-bold uppercase text-bark/40">Amount Due</p>
                    <p className="font-serif text-base font-bold text-forest mt-0.5">£50.00 GBP</p>
                  </div>
                  <div className="text-right text-[9px] text-bark/40 font-medium leading-normal">
                    <p>One-Time Payment</p>
                    <p>Gateway: Stripe</p>
                  </div>
                </div>
                <button
                  onClick={handlePaySetupFee}
                  className="w-full bg-terracotta hover:bg-terracotta/95 text-cream py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider transition-all shadow-md cursor-pointer flex items-center justify-center gap-1.5"
                >
                  <CreditCard className="w-4 h-4" />
                  <span>Pay Setup Fee Now</span>
                </button>
              </div>
            )}

            {/* UK platform fee card */}
            {country === "United Kingdom" && (
              <div className="bg-white border border-sand/20 rounded-3xl p-6 shadow-sm space-y-4 animate-fade-in">
                <div className="border-b border-sand/10 pb-3">
                  <h3 className="font-serif text-sm font-bold text-forest flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-olive" /> Annual Platform Fee
                  </h3>
                  <p className="text-[10px] text-bark/40 font-medium">UK merchants pay an annual platform fee of $50.00 USD (equivalent in GBP). You can pay this bit-by-bit at any time during the year.</p>
                </div>
                
                <div className="space-y-2">
                  <div className="flex justify-between text-xs font-bold text-forest">
                    <span>Platform Fee Progress</span>
                    <span>${platformFeeAnnualPaid.toFixed(2)} / $50.00 USD</span>
                  </div>
                  <div className="w-full bg-ivory rounded-full h-2 overflow-hidden border border-sand/10">
                    <div className="bg-olive h-2 rounded-full transition-all duration-500" style={{ width: `${Math.min(100, (platformFeeAnnualPaid / 50) * 100)}%` }} />
                  </div>
                  {platformFeeAnnualDueDate && (
                    <p className="text-[9px] text-bark/40 font-semibold">
                      Current period ends on: {new Date(platformFeeAnnualDueDate).toLocaleDateString()}
                    </p>
                  )}
                </div>

                {platformFeeAnnualPaid < 50 && (
                  <div className="pt-2 space-y-3">
                    <div className="space-y-1">
                      <label className="text-[9px] font-bold text-forest uppercase tracking-wider block">Contribution Amount ($ USD)</label>
                      <div className="relative">
                        <input
                          type="number"
                          min={5}
                          max={50 - platformFeeAnnualPaid}
                          step={5}
                          value={platformFeeAmountToPayUsd}
                          onChange={(e) => setPlatformFeeAmountToPayUsd(Math.max(5, Math.min(50 - platformFeeAnnualPaid, parseInt(e.target.value) || 0)))}
                          className="w-full bg-ivory border border-sand/20 rounded-xl pl-4 pr-16 py-2 text-xs text-forest font-bold outline-none focus:border-forest/50 transition-colors"
                        />
                        <span className="absolute right-4 top-1/2 -translate-y-1/2 text-[10px] font-bold text-bark/40 uppercase">USD</span>
                      </div>
                      <p className="text-[9px] text-bark/40 leading-normal">
                        GBP Cost: £{Number((platformFeeAmountToPayUsd / 1.5).toFixed(2))} GBP
                      </p>
                    </div>
                    <button
                      onClick={() => handlePayPlatformFee(platformFeeAmountToPayUsd)}
                      className="w-full bg-forest hover:bg-forest/90 text-cream py-2 rounded-xl text-xs font-bold uppercase tracking-wider transition-all shadow-md cursor-pointer flex items-center justify-center gap-1.5"
                    >
                      <CreditCard className="w-4 h-4" />
                      <span>Pay Contribution</span>
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* Buy Credits Card */}
            <div className="bg-white border border-sand/20 rounded-3xl p-6 shadow-sm space-y-5 animate-fade-in">
              <div className="border-b border-sand/10 pb-3">
                <h3 className="font-serif text-lg font-bold text-forest">Purchase Credits</h3>
                <p className="text-[11px] text-bark/40 font-medium">Buy credits instantly to support API operations.</p>
              </div>

              {/* Currency switcher */}
              {country === "United Kingdom" ? (
                <div className="flex justify-between items-center bg-ivory border border-sand/15 p-2.5 rounded-xl">
                  <span className="text-[11px] font-bold text-forest uppercase tracking-wider">Currency</span>
                  <span className="text-xs font-bold text-forest">£ GBP</span>
                </div>
              ) : (
                <div className="flex justify-between items-center bg-ivory border border-sand/15 p-2.5 rounded-xl">
                  <span className="text-[11px] font-bold text-forest uppercase tracking-wider">Currency</span>
                  <div className="bg-white border border-sand/20 p-0.5 rounded-lg flex gap-0.5">
                    <button
                      onClick={() => setPurchaseCurrency("NGN")}
                      className={`px-3 py-1.5 rounded-md text-[10px] font-bold transition-all ${purchaseCurrency === "NGN" ? "bg-forest text-cream shadow-sm" : "text-bark/50 hover:text-forest"}`}
                    >
                      ₦ NGN
                    </button>
                    <button
                      onClick={() => setPurchaseCurrency("USD")}
                      className={`px-3 py-1.5 rounded-md text-[10px] font-bold transition-all ${purchaseCurrency === "USD" ? "bg-forest text-cream shadow-sm" : "text-bark/50 hover:text-forest"}`}
                    >
                      $ USD
                    </button>
                  </div>
                </div>
              )}

              {/* Input */}
              <div className="space-y-2">
                <label className="text-[10px] font-bold text-forest uppercase tracking-wider block">Credits to Buy</label>
                <div className="relative">
                  <input
                    type="number"
                    min={5000}
                    step={1000}
                    value={customPurchaseCredits}
                    onChange={(e) => setCustomPurchaseCredits(Math.max(0, parseInt(e.target.value) || 0))}
                    className="w-full bg-ivory border border-sand/20 rounded-xl pl-4 pr-16 py-3 text-xs text-forest font-bold outline-none focus:border-forest/50 transition-colors animate-pulse"
                  />
                  <span className="absolute right-4 top-1/2 -translate-y-1/2 text-[10px] font-bold text-bark/40 uppercase">credits</span>
                </div>
                {customPurchaseCredits < 5000 && (
                  <p className="text-[9px] text-terracotta font-bold">Minimum purchase: 5,000 credits.</p>
                )}
              </div>

              {/* Cost Calculation */}
              <div className="bg-ivory/50 border border-sand/15 rounded-xl p-3.5 flex justify-between items-center text-xs">
                <div>
                  <p className="text-[9px] font-bold uppercase text-bark/40">Total Cost</p>
                  <p className="font-serif text-xl font-bold text-forest mt-0.5">
                    {purchaseCurrency === "NGN"
                      ? `₦${customPurchaseCredits.toLocaleString()}`
                      : purchaseCurrency === "GBP"
                      ? `£${(customPurchaseCredits / 1500).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
                      : `$${(customPurchaseCredits / 1000).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`}
                  </p>
                </div>
                <div className="text-right text-[9px] text-bark/40 font-medium leading-normal animate-pulse">
                  <p>Rate: {purchaseCurrency === "NGN" ? "₦1 = 1 cr" : purchaseCurrency === "GBP" ? "£1 = 1,500 cr" : "$1 = 1,000 cr"}</p>
                  <p>Gate: {purchaseCurrency === "NGN" ? "Paystack" : "Stripe"}</p>
                </div>
              </div>

              <button
                onClick={() => handleBuyCredits(customPurchaseCredits, purchaseCurrency)}
                disabled={customPurchaseCredits < 5000}
                className="w-full bg-forest hover:bg-forest-dark disabled:opacity-55 disabled:cursor-not-allowed text-cream py-3 rounded-xl text-xs font-bold uppercase tracking-wider transition-all shadow-md cursor-pointer flex items-center justify-center gap-1.5"
              >
                <CreditCard className="w-4 h-4 animate-bounce" />
                <span>Buy Credits Now</span>
              </button>
            </div>

            {/* Referral Card */}
            {referralCode && (
              <div className="bg-white border border-sand/20 rounded-3xl p-6 shadow-sm space-y-4 animate-fade-in">
                <div className="border-b border-sand/10 pb-3">
                  <h3 className="font-serif text-lg font-bold text-forest flex items-center gap-2">
                    <Sparkles className="w-5 h-5 text-olive animate-pulse" /> Refer a Merchant
                  </h3>
                  <p className="text-[11px] text-bark/40 font-medium">Get 1,000 free credits for each successful referral.</p>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-forest uppercase tracking-wider block">Your Referral Link</label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      readOnly
                      value={typeof window !== "undefined" ? `${window.location.origin}/onboarding?ref=${referralCode}` : ""}
                      className="flex-1 bg-ivory border border-sand/20 rounded-xl px-3 py-2.5 text-xs text-bark/60 font-semibold outline-none truncate"
                    />
                    <button
                      onClick={() => {
                        navigator.clipboard.writeText(`${window.location.origin}/onboarding?ref=${referralCode}`);
                        notify("Referral link copied to clipboard!");
                      }}
                      className="bg-forest hover:bg-forest/90 text-cream px-3 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer"
                    >
                      Copy
                    </button>
                  </div>
                </div>

                <div className="bg-ivory/50 border border-sand/15 rounded-xl p-3.5 flex justify-between items-center text-xs">
                  <div>
                    <p className="text-[9px] font-bold uppercase text-bark/40">Total Referrals</p>
                    <p className="font-serif text-xl font-bold text-forest mt-0.5">{referralsCount}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-[9px] font-bold uppercase text-bark/40">Earned Credits</p>
                    <p className="font-serif text-base font-bold text-olive mt-0.5">{(referralsCount * 1000).toLocaleString()}</p>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Right panel: Billing history table */}
          <div className="space-y-4 lg:col-span-2">
            <div className="bg-cream border border-sand/15 rounded-3xl p-5 shadow-sm space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h2 className="text-sm font-bold text-forest">Credit Transaction Ledger</h2>
                  <p className="text-[10px] text-bark/40 font-medium mt-0.5">Log of credit additions and API call deductions.</p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={fetchBillingTransactions}
                    className="p-2 rounded-xl border border-sand/15 bg-ivory hover:bg-sand/10 text-bark/40 hover:text-forest cursor-pointer transition-all"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${loadingBilling ? "animate-spin" : ""}`} />
                  </button>
                  <div className="relative w-48">
                    <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-bark/30" />
                    <input
                      type="text"
                      placeholder="Search ledger..."
                      value={billingSearch}
                      onChange={(e) => setBillingSearch(e.target.value)}
                      className="w-full bg-ivory rounded-lg pl-8 pr-3 py-1.5 text-xs border border-sand/15 outline-none focus:border-olive transition-all"
                    />
                  </div>
                </div>
              </div>

              {loadingBilling ? (
                <div className="flex items-center justify-center py-16 text-bark/30">
                  <Loader2 className="w-6 h-6 animate-spin mr-2" />
                  <span className="text-sm font-semibold">Loading transactions…</span>
                </div>
              ) : billingTransactions.length === 0 ? (
                <p className="text-center text-sm text-bark/30 py-14 font-semibold">No credit logs available</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-xs min-w-[600px]">
                    <thead>
                      <tr className="bg-ivory border-b border-sand/10 text-bark/40">
                        {["Date", "Type", "Change", "Cost", "Description"].map((h) => (
                          <th key={h} className="p-3 text-left font-bold uppercase tracking-wider text-[9px]">{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-sand/5">
                      {billingTransactions
                        .filter(tx => !billingSearch || tx.description?.toLowerCase().includes(billingSearch.toLowerCase()) || tx.type?.toLowerCase().includes(billingSearch.toLowerCase()))
                        .map((tx) => {
                          const isCredit = tx.type === "purchase" || tx.type === "referral";
                          return (
                            <tr key={tx._id} className="hover:bg-ivory/60 transition-colors">
                              <td className="p-3 text-bark/35 font-medium">{tx.createdAt ? fmtDate(tx.createdAt) : "—"}</td>
                              <td className="p-3">
                                <span className={`px-2 py-0.5 rounded text-[8px] font-bold uppercase tracking-wide flex items-center gap-1 w-fit ${
                                  isCredit ? "bg-olive/10 text-olive" : "bg-terracotta/10 text-terracotta"
                                }`}>
                                  {isCredit ? <ArrowDownLeft className="w-2.5 h-2.5 text-olive" /> : <ArrowUpRight className="w-2.5 h-2.5 text-terracotta" />}
                                  {tx.type}
                                </span>
                              </td>
                              <td className={`p-3 font-bold ${isCredit ? "text-olive" : "text-terracotta"}`}>
                                {isCredit ? "+" : "-"}{Math.abs(tx.credits).toLocaleString()}
                              </td>
                              <td className="p-3 font-semibold text-bark/60">
                                {isCredit && tx.amount
                                  ? tx.currency === "NGN"
                                    ? `₦${tx.amount.toLocaleString()}`
                                    : `$${tx.amount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
                                  : "—"}
                              </td>
                              <td className="p-3 text-bark/50 font-medium max-w-[200px] truncate" title={tx.description}>
                                {tx.description}
                              </td>
                            </tr>
                          );
                        })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      <Snackbar isOpen={toast.open} message={toast.msg} onClose={() => setToast(t => ({ ...t, open: false }))} autoHideDuration={4000} />
    </div>
  );
}
