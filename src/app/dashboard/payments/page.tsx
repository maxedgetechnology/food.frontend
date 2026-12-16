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

  // Platform Subscription states (Stripe-only USD $25/mo after 30-day free trial)
  const [billingTransactions, setBillingTransactions] = useState<any[]>([]);
  const [loadingBilling, setLoadingBilling] = useState(false);
  const [billingSearch, setBillingSearch] = useState("");
  const [accountPlan, setAccountPlan] = useState<"Basic" | "Premium">("Basic");
  const [subscribed, setSubscribed] = useState<boolean>(false);
  const [cardOnFile, setCardOnFile] = useState<boolean>(false);
  const [hasUsedTrial, setHasUsedTrial] = useState<boolean>(false);
  const [subscriptionStatus, setSubscriptionStatus] = useState<string>("inactive");
  const [trialEndsAt, setTrialEndsAt] = useState<number | null>(null);
  const [subscriptionEndsAt, setSubscriptionEndsAt] = useState<number | null>(null);
  const [startingSub, setStartingSub] = useState(false);
  const [openingPortal, setOpeningPortal] = useState(false);
  const [syncingSub, setSyncingSub] = useState(false);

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
      if (data.plan !== undefined) setAccountPlan(data.plan === "Premium" ? "Premium" : "Basic");
      if (data.subscribed !== undefined) setSubscribed(Boolean(data.subscribed));
      if (data.cardOnFile !== undefined) setCardOnFile(Boolean(data.cardOnFile));
      if (data.hasUsedTrial !== undefined) setHasUsedTrial(Boolean(data.hasUsedTrial));
      if (data.subscriptionStatus !== undefined) setSubscriptionStatus(data.subscriptionStatus || "inactive");
      if (data.trialEndsAt !== undefined) setTrialEndsAt(data.trialEndsAt || null);
      if (data.subscriptionEndsAt !== undefined) setSubscriptionEndsAt(data.subscriptionEndsAt || null);
    } catch { notify("Failed to load payment settings"); }
    finally { setLC(false); }
  }, []);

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

  // Fetch billing transactions and live subscription state when entering billing tab
  useEffect(() => {
    if (tab === "billing") {
      fetchBillingTransactions();
      fetchSettings();
    }
  }, [tab, fetchBillingTransactions, fetchSettings]);

  const handleStartSubscription = async () => {
    setStartingSub(true);
    try {
      const callbackUrl = `${window.location.origin}/dashboard`;
      const email = localStorage.getItem("jwt_email") || "";
      const res = await fetch(`${API}/payments/subscription/checkout`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token()}`,
        },
        body: JSON.stringify({ email, callbackUrl }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to initialize Stripe checkout.");
      window.location.href = data.checkoutUrl;
    } catch (err: any) {
      notify(err.message || "Failed to start Stripe subscription checkout.");
      setStartingSub(false);
    }
  };

  const handleOpenStripePortal = async () => {
    setOpeningPortal(true);
    try {
      const res = await fetch(`${API}/payments/subscription/portal`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token()}`,
        },
        body: JSON.stringify({ returnUrl: window.location.href }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to open Stripe Billing Portal.");
      window.location.href = data.url;
    } catch (err: any) {
      notify(err.message || "Unable to open Stripe Billing Portal.");
      setOpeningPortal(false);
    }
  };

  const handleSyncSubscription = async () => {
    setSyncingSub(true);
    try {
      const res = await fetch(`${API}/payments/subscription/sync`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token()}` },
      });
      if (res.ok) {
        await fetchSettings();
        await fetchBillingTransactions();
        notify("Subscription status synced with Stripe.");
      }
    } catch {
      notify("Could not sync subscription status.");
    } finally {
      setSyncingSub(false);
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

      {/* ══ TAB: PLATFORM SUBSCRIPTION ($25/MO STRIPE USD) ══ */}
      {tab === "billing" && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left panel: Monthly Subscription Card */}
          <div className="space-y-6 lg:col-span-1">
            <div className="bg-cream border border-sand/15 rounded-3xl p-6 shadow-sm space-y-5">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-2xl bg-forest/10 text-forest flex items-center justify-center">
                    <CreditCard className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="text-[10px] uppercase font-bold tracking-wider text-bark/45">
                      Monthly Platform Plan
                    </h3>
                    <p className="font-serif text-3xl font-bold text-forest mt-0.5">
                      $25<span className="text-xs font-sans font-semibold text-bark/50"> /mo USD</span>
                    </p>
                  </div>
                </div>
                <span className="px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-olive/15 text-olive">
                  {accountPlan}
                </span>
              </div>

              <div className="bg-white border border-sand/15 rounded-2xl p-4 space-y-2 text-xs">
                <div className="flex justify-between">
                  <span className="text-bark/55">Subscription Status</span>
                  <span
                    className={`font-bold uppercase text-[11px] ${
                      subscribed ? "text-olive" : "text-terracotta"
                    }`}
                  >
                    {subscriptionStatus === "trialing"
                      ? "30-Day Free Trial"
                      : subscriptionStatus === "active"
                        ? "Active ($25/mo)"
                        : subscriptionStatus === "past_due"
                          ? "Past Due"
                          : "Card Required"}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-bark/55">Account Package</span>
                  <span className="font-bold text-forest">{accountPlan}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-bark/55">Billing Gateway</span>
                  <span className="font-bold text-forest">Stripe (USD)</span>
                </div>
                {(trialEndsAt || subscriptionEndsAt) && (
                  <div className="flex justify-between border-t border-sand/10 pt-2">
                    <span className="text-bark/55">
                      {subscriptionStatus === "trialing" ? "Auto-Debit Starts" : "Next Billing Date"}
                    </span>
                    <span className="font-bold text-forest">
                      {new Date((subscriptionEndsAt || trialEndsAt) as number).toLocaleDateString("en-US", {
                        month: "short",
                        day: "numeric",
                        year: "numeric",
                      })}
                    </span>
                  </div>
                )}
              </div>

              <p className="text-[11px] text-bark/55 leading-relaxed">
                Every merchant gets a <strong>30-day free trial</strong> ($0 due today, card required to activate) followed by automatic <strong>$25.00 USD/month</strong> Stripe billing. Zero setup fees, zero credits, zero per-order commissions.
              </p>

              <div className="space-y-2.5">
                {subscribed && cardOnFile ? (
                  <button
                    onClick={handleOpenStripePortal}
                    disabled={openingPortal}
                    className="w-full bg-forest hover:bg-forest-dark disabled:opacity-60 text-cream py-3 rounded-xl text-xs font-bold uppercase tracking-wider transition-all shadow-md cursor-pointer flex items-center justify-center gap-2"
                  >
                    {openingPortal ? <Loader2 className="w-4 h-4 animate-spin" /> : <CreditCard className="w-4 h-4" />}
                    <span>{openingPortal ? "Opening Stripe..." : "Manage Card / Cancel in Stripe"}</span>
                  </button>
                ) : (
                  <button
                    onClick={handleStartSubscription}
                    disabled={startingSub}
                    className="w-full bg-forest hover:bg-forest-dark disabled:opacity-60 text-cream py-3 rounded-xl text-xs font-bold uppercase tracking-wider transition-all shadow-md cursor-pointer flex items-center justify-center gap-2"
                  >
                    {startingSub ? <Loader2 className="w-4 h-4 animate-spin" /> : <CreditCard className="w-4 h-4" />}
                    <span>
                      {startingSub
                        ? "Redirecting to Stripe..."
                        : !hasUsedTrial
                          ? "Add Card & Start 30-Day Free Trial"
                          : "Subscribe Now — $25/mo USD"}
                    </span>
                  </button>
                )}

                <button
                  onClick={handleSyncSubscription}
                  disabled={syncingSub}
                  className="w-full bg-ivory hover:bg-sand/10 border border-sand/20 text-forest py-2.5 rounded-xl text-[11px] font-bold uppercase tracking-wider transition-all cursor-pointer flex items-center justify-center gap-1.5"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${syncingSub ? "animate-spin" : ""}`} />
                  <span>{syncingSub ? "Syncing with Stripe..." : "Sync Subscription Status"}</span>
                </button>
              </div>
            </div>
          </div>

          {/* Right panel: Subscription Invoice History */}
          <div className="space-y-4 lg:col-span-2">
            <div className="bg-cream border border-sand/15 rounded-3xl p-5 shadow-sm space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h2 className="text-sm font-bold text-forest">Subscription Billing History</h2>
                  <p className="text-[10px] text-bark/45 font-medium mt-0.5">
                    30-day free trial activation and recurring $25.00 USD monthly Stripe charges.
                  </p>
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
                      placeholder="Search invoices..."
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
                  <span className="text-sm font-semibold">Loading billing history…</span>
                </div>
              ) : billingTransactions.length === 0 ? (
                <p className="text-center text-sm text-bark/35 py-14 font-semibold">
                  No subscription billing records yet.
                </p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-xs min-w-[540px]">
                    <thead>
                      <tr className="bg-ivory border-b border-sand/10 text-bark/40">
                        {["Date", "Event", "Amount (USD)", "Description"].map((h) => (
                          <th key={h} className="p-3 text-left font-bold uppercase tracking-wider text-[9px]">{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-sand/5">
                      {billingTransactions
                        .filter(
                          (tx) =>
                            !billingSearch ||
                            tx.description?.toLowerCase().includes(billingSearch.toLowerCase()) ||
                            tx.type?.toLowerCase().includes(billingSearch.toLowerCase()),
                        )
                        .map((tx) => (
                          <tr key={tx._id} className="hover:bg-ivory/60 transition-colors">
                            <td className="p-3 text-bark/45 font-medium">
                              {tx.createdAt ? fmtDate(tx.createdAt) : "—"}
                            </td>
                            <td className="p-3">
                              <span className="px-2 py-0.5 rounded text-[9px] font-bold uppercase tracking-wide bg-olive/10 text-olive">
                                {tx.type?.replace("_", " ")}
                              </span>
                            </td>
                            <td className="p-3 font-bold text-forest">
                              ${Number(tx.cost || 0).toFixed(2)} USD
                            </td>
                            <td className="p-3 text-bark/65 font-medium">
                              {tx.description}
                            </td>
                          </tr>
                        ))}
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
