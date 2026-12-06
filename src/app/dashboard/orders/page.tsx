"use client";

import React, { useState, useEffect } from "react";
import { getCurrencySymbol } from "../../../utils/currency";
import {
  Search, RefreshCw, X, Clock,
  Truck, ShoppingBag, Phone, MapPin, Loader2, Repeat, Calendar
} from "lucide-react";
import { Snackbar } from "@/components/ui/Snackbar";

// Types
type OrderStatus = "Held" | "Preparing" | "Ready" | "Out For Delivery" | "Completed" | "Cancelled" | "Paid";
type OrderType = "Dine-In" | "Delivery" | "Pickup";

interface OrderItem {
  name: string;
  qty: number;
  price: number;
  mods?: string[];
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
  status: OrderStatus;
  createdAt: string;
  fulfillmentType?: OrderType;
  customerNote?: string;
  driverId?: string | null;
  driverName?: string;
  isRecurring?: boolean;
  recurringFrequency?: "daily" | "weekly" | "monthly" | null;
  recurringStartDate?: string;
  recurringDeliveryTime?: string;
  recurringStatus?: "active" | "paused" | "cancelled";
  recurringNextDate?: string;
}

export default function OrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null);
  const [currencySymbol, setCurrencySymbol] = useState("$");
  const [drivers, setDrivers] = useState<any[]>([]);
  const [isPremium, setIsPremium] = useState(false);

  // UI filter tabs mapping:
  // "Pending" in UI corresponds to database status "Held"
  const [activeTab, setActiveTab] = useState<"All" | "Recurring" | "Pending" | "Paid" | "Preparing" | "Ready" | "Out For Delivery" | "Completed" | "Cancelled">("All");
  const [activeType, setActiveType] = useState<"All" | OrderType>("All");

  // Snackbars
  const [toastOpen, setToastOpen] = useState(false);
  const [toastMsg, setToastMsg] = useState("");

  const triggerToast = (msg: string) => {
    setToastMsg(msg);
    setToastOpen(true);
  };

  const fetchOrders = async () => {
    const curr = localStorage.getItem("my247_currency");
    setCurrencySymbol(getCurrencySymbol(curr));

    try {
      const token = localStorage.getItem("jwt_token");
      const res = await fetch("/api/orders", {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });
      if (!res.ok) throw new Error("Failed to load orders");
      const data = await res.json();
      setOrders(data);
      if (data.length > 0 && !selectedOrderId) {
        setSelectedOrderId(data[0]._id);
      }
    } catch (err: any) {
      triggerToast(err.message || "Could not retrieve orders");
    } finally {
      setLoading(false);
    }
  };

  const fetchDrivers = async () => {
    try {
      const token = localStorage.getItem("jwt_token");
      const res = await fetch("/api/staff", {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });
      if (!res.ok) throw new Error("Failed to load staff");
      const data = await res.json();
      const activeDrivers = data.filter((s: any) => s.role === "Driver" && s.status === "Active");
      setDrivers(activeDrivers);
    } catch (err) {
      console.error(err);
    }
  };

  const handleAssignDriver = async (orderId: string, driverId: string | null) => {
    try {
      const token = localStorage.getItem("jwt_token");
      const res = await fetch(`/api/orders/${orderId}/driver`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ driverId })
      });
      if (!res.ok) throw new Error("Failed to assign driver");
      triggerToast(driverId ? "Driver assigned successfully." : "Driver unassigned successfully.");
      fetchOrders();
    } catch (err: any) {
      triggerToast(err.message || "Failed to assign driver");
    }
  };

  const handleUpdateRecurringStatus = async (orderId: string, recurringStatus: "active" | "paused" | "cancelled") => {
    try {
      const token = localStorage.getItem("jwt_token");
      const res = await fetch(`/api/orders/${orderId}/recurring-status`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ recurringStatus })
      });
      if (!res.ok) throw new Error("Failed to update recurring status");
      triggerToast(`Recurring schedule set to ${recurringStatus}.`);
      fetchOrders();
    } catch (err: any) {
      triggerToast(err.message || "Failed to update recurring status");
    }
  };

  useEffect(() => {
    fetchOrders();

    const plan = localStorage.getItem("my247_plan") || "Basic";
    const premium = plan === "Premium";
    setIsPremium(premium);
    if (premium) {
      fetchDrivers();
    }

    const handleStorageChange = () => {
      const curr = localStorage.getItem("my247_currency");
      setCurrencySymbol(getCurrencySymbol(curr));
      fetchOrders();
      const newPlan = localStorage.getItem("my247_plan") || "Basic";
      const newPremium = newPlan === "Premium";
      setIsPremium(newPremium);
      if (newPremium) {
        fetchDrivers();
      }
    };
    window.addEventListener("storage", handleStorageChange);
    window.addEventListener("my247_state_update", handleStorageChange);
    return () => {
      window.removeEventListener("storage", handleStorageChange);
      window.removeEventListener("my247_state_update", handleStorageChange);
    };
  }, []);

  // Filter Logic
  const filteredOrders = orders.filter(o => {
    const custName = o.customerName || "Online Customer";
    const ordNumStr = `#${o.orderNumber}`;
    const textMatch = custName.toLowerCase().includes(search.toLowerCase()) || ordNumStr.includes(search);

    let tabMatch = true;
    if (activeTab === "Recurring") {
      tabMatch = !!o.isRecurring;
    } else if (activeTab === "Pending") {
      tabMatch = o.status === "Held";
    } else if (activeTab === "Paid") {
      tabMatch = o.status === "Paid";
    } else if (activeTab !== "All") {
      tabMatch = o.status === activeTab;
    }

    const typeMatch = activeType === "All" || o.fulfillmentType === activeType;
    return textMatch && tabMatch && typeMatch;
  });

  const selectedOrder = orders.find(o => o._id === selectedOrderId) || filteredOrders[0];

  const transitionStatus = async (id: string, nextStatus: string) => {

    try {
      const token = localStorage.getItem("jwt_token");
      const res = await fetch(`/api/orders/${id}/status`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ status: nextStatus })
      });

      if (!res.ok) throw new Error("Failed to update status");

      triggerToast(`Order status updated successfully.`);
      fetchOrders();
    } catch (err: any) {
      triggerToast(err.message || "Failed to update status");
    }
  };

  const getNextStatusLabel = (status: OrderStatus): string => {
    switch (status) {
      case "Held": return "Accept Order";
      case "Preparing": return "Mark Ready";
      case "Ready": return "Dispatch Delivery";
      case "Out For Delivery": return "Mark Completed";
      default: return "";
    }
  };

  const getNextStatusVal = (status: OrderStatus): OrderStatus | null => {
    switch (status) {
      case "Held": return "Preparing";
      case "Preparing": return "Ready";
      case "Ready": return "Out For Delivery";
      case "Out For Delivery": return "Completed";
      default: return null;
    }
  };

  const getStatusColor = (status: OrderStatus) => {
    switch (status) {
      case "Held": return "bg-amber-100 text-amber-800 border-amber-200";
      case "Paid": return "bg-emerald-100 text-emerald-800 border-emerald-200";
      case "Preparing": return "bg-blue-100 text-blue-800 border-blue-200";
      case "Ready": return "bg-purple-100 text-purple-800 border-purple-200";
      case "Out For Delivery": return "bg-indigo-100 text-indigo-800 border-indigo-200";
      case "Completed": return "bg-emerald-100 text-emerald-800 border-emerald-200";
      case "Cancelled": return "bg-rose-100 text-rose-800 border-rose-200";
      default: return "bg-gray-100 text-gray-800 border-gray-200";
    }
  };

  const formatTime = (isoString: string) => {
    try {
      const date = new Date(isoString);
      const diffMs = Date.now() - date.getTime();
      const diffMins = Math.floor(diffMs / 60000);
      if (diffMins < 1) return "Just now";
      if (diffMins < 60) return `${diffMins}m ago`;
      const diffHrs = Math.floor(diffMins / 60);
      if (diffHrs < 24) return `${diffHrs}h ago`;
      return date.toLocaleDateString("en-NG", { day: "numeric", month: "short" });
    } catch (_) {
      return "Recently";
    }
  };

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6 font-sans">

      {/* Top Header */}
      <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
        <div>
          <h1 className="font-serif text-2xl font-semibold text-forest">Live Order Desk</h1>
          <p className="text-xs text-bark/50">Manage incoming checkout orders, dispatch drivers, and track kitchen preparations.</p>
        </div>
        <button
          onClick={() => { triggerToast("Syncing with storefront..."); fetchOrders(); }}
          className="flex items-center gap-1.5 bg-ivory border border-sand/20 hover:bg-sand/10 px-3.5 py-2 rounded-lg text-xs font-bold text-forest cursor-pointer transition-colors sm:self-center self-start"
        >
          <RefreshCw className="w-3.5 h-3.5" /> Check Updates
        </button>
      </div>

      {loading ? (
        <div className="flex flex-col items-center justify-center min-h-[50vh] text-bark/50">
          <Loader2 className="w-8 h-8 animate-spin text-olive mb-4" />
          <p className="text-sm font-semibold">Loading live orders feed...</p>
        </div>
      ) : (
        <>
          {/* Filter Tabs Bar */}
          <div data-tour-id="orders-tabs" className="bg-cream border border-sand/15 rounded-xl p-3 shadow-sm flex flex-col md:flex-row justify-between gap-3">

            {/* Status filters */}
            <div className="flex flex-wrap gap-1.5">
              {(["All", "Recurring", "Pending", "Paid", "Preparing", "Ready", "Out For Delivery", "Completed", "Cancelled"] as const).map(tab => {
                const count = tab === "All"
                  ? orders.length
                  : tab === "Recurring"
                    ? orders.filter(o => o.isRecurring).length
                    : tab === "Pending"
                    ? orders.filter(o => o.status === "Held").length
                    : tab === "Paid"
                      ? orders.filter(o => o.status === "Paid").length
                      : orders.filter(o => o.status === tab).length;

                return (
                  <button
                    key={tab}
                    onClick={() => setActiveTab(tab)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold uppercase transition-all cursor-pointer ${activeTab === tab
                        ? "bg-forest text-cream shadow-sm"
                        : "text-bark/50 hover:text-forest"
                      }`}
                  >
                    {tab === "Recurring" ? "🔁 Recurring" : tab} <span className="text-[10px] ml-0.5 opacity-60">({count})</span>
                  </button>
                );
              })}
            </div>

            {/* Dine-In / Delivery Toggle */}
            <div className="flex items-center gap-1 bg-ivory rounded-lg p-0.5 border border-sand/10">
              {(["All", "Delivery", "Pickup", "Dine-In"] as const).map(type => (
                <button
                  key={type}
                  onClick={() => setActiveType(type)}
                  className={`px-3 py-1 rounded text-[10px] font-bold uppercase transition-all cursor-pointer ${activeType === type ? "bg-white text-forest shadow-sm" : "text-bark/40 hover:text-forest"
                    }`}
                >
                  {type}
                </button>
              ))}
            </div>

          </div>

          {/* Main Split Layout */}
          <div className="grid grid-cols-1 lg:grid-cols-5 gap-6 items-start">

            {/* Left Col: Order list cards (2 Cols) */}
            <div data-tour-id="orders-list" className="lg:col-span-2 space-y-3 max-h-[650px] overflow-y-auto pr-1">

              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-bark/30" />
                <input
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                  placeholder="Search by customer name or ID..."
                  className="w-full bg-cream pl-10 pr-4 py-2.5 rounded-lg border border-sand/15 focus:border-olive outline-none transition-colors text-xs"
                />
              </div>

              {filteredOrders.map(o => (
                <button
                  key={o._id}
                  onClick={() => setSelectedOrderId(o._id)}
                  className={`w-full text-left bg-cream border rounded-xl p-4 shadow-sm hover:shadow transition-all flex flex-col gap-2 relative cursor-pointer ${selectedOrderId === o._id ? "border-forest bg-forest/5" : "border-sand/12"
                    }`}
                >
                  <div className="flex justify-between items-center w-full">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="font-mono text-xs font-bold text-forest">#{o.orderNumber}</span>
                      {o.isRecurring && (
                        <span className="text-[9px] font-bold uppercase px-2 py-0.5 rounded-full bg-purple-100 text-purple-800 border border-purple-200 flex items-center gap-0.5">
                          <Repeat className="w-2.5 h-2.5" /> {o.recurringFrequency || "Recurring"}
                        </span>
                      )}
                    </div>
                    <span className={`text-[9px] font-bold uppercase border px-2 py-0.5 rounded-full ${getStatusColor(o.status)}`}>
                      {o.status === "Held" ? "Pending" : o.status === "Paid" ? "Paid (POS)" : o.status}
                    </span>
                  </div>

                  <div>
                    <p className="text-xs font-bold text-forest">{o.customerName || "Online Customer"}</p>
                    <p className="text-[10px] text-bark/50 mt-0.5 line-clamp-1">
                      {o.items.map(i => `${i.qty}x ${i.name}`).join(", ")}
                    </p>
                    {o.isRecurring && o.recurringStartDate && (
                      <p className="text-[9px] font-semibold text-purple-700 mt-1 flex items-center gap-1">
                        <Calendar className="w-3 h-3 text-purple-500" />
                        <span>Repeats {o.recurringFrequency} from {o.recurringStartDate}</span>
                        {o.recurringDeliveryTime && <span>({o.recurringDeliveryTime})</span>}
                      </p>
                    )}
                  </div>

                  <div className="flex justify-between items-center border-t border-sand/5 pt-2 mt-1 text-[10px] font-bold text-bark/40">
                    <span className="flex items-center gap-0.5"><Clock className="w-3.5 h-3.5" /> {formatTime(o.createdAt)}</span>
                    <span className="font-serif text-sm font-bold text-forest">{currencySymbol}{o.total.toFixed(2)}</span>
                  </div>
                </button>
              ))}

              {filteredOrders.length === 0 && (
                <div className="text-center py-16 text-bark/40 bg-cream rounded-xl border border-dashed border-sand/30">
                  No orders found matching filters.
                </div>
              )}
            </div>

            {/* Right Col: Details Inspector View (3 Cols) */}
            <div className="lg:col-span-3">
              {selectedOrder ? (
                <div className="bg-cream border border-sand/15 rounded-2xl p-5 shadow-sm space-y-5 text-[#1B4235]">

                  {/* Top Banner details */}
                  <div className="flex justify-between items-start border-b border-sand/10 pb-4">
                    <div>
                      <h2 className="font-serif text-lg font-bold text-forest flex items-center gap-2">
                        Order Details <span className="font-mono font-normal text-xs text-bark/45">#{selectedOrder.orderNumber}</span>
                      </h2>
                      <p className="text-[10px] text-bark/50 font-semibold uppercase mt-0.5 tracking-wider">
                        Source: <strong className="text-olive">{selectedOrder.fulfillmentType || "Delivery"}</strong>
                      </p>
                    </div>

                    <div data-tour-id="order-actions" className="flex gap-2">
                      {getNextStatusVal(selectedOrder.status) && (
                        <button
                          onClick={() => transitionStatus(selectedOrder._id, getNextStatusVal(selectedOrder.status)!)}
                          className="bg-forest hover:bg-forest-dark text-cream text-[10px] font-bold uppercase tracking-wider px-3.5 py-1.5 rounded-lg cursor-pointer transition-colors shadow-sm"
                        >
                          {getNextStatusLabel(selectedOrder.status)}
                        </button>
                      )}
                      {selectedOrder.status !== "Completed" && selectedOrder.status !== "Cancelled" && (
                        <button
                          onClick={() => transitionStatus(selectedOrder._id, "Cancelled")}
                          className="bg-rose-100 hover:bg-rose-200 text-rose-800 border border-rose-200 text-[10px] font-bold uppercase tracking-wider px-3.5 py-1.5 rounded-lg cursor-pointer transition-colors"
                        >
                          Cancel Order
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Grid with customer details */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                    <div className="space-y-2">
                      <p className="text-[9px] font-bold text-bark/40 uppercase tracking-wider">Customer Contact</p>
                      <div className="space-y-1 text-bark/70 font-semibold">
                        <p className="text-forest text-sm font-bold">{selectedOrder.customerName || "Online Customer"}</p>
                        {selectedOrder.customerPhone && (
                          <div className="flex items-center gap-1.5"><Phone className="w-3.5 h-3.5 text-bark/30" /> {selectedOrder.customerPhone}</div>
                        )}
                        {selectedOrder.customerEmail && (
                          <div className="text-[10px] text-bark/40 font-mono mt-0.5">{selectedOrder.customerEmail}</div>
                        )}
                      </div>
                    </div>

                    {selectedOrder.deliveryAddress && (
                      <div className="space-y-2">
                        <p className="text-[9px] font-bold text-bark/40 uppercase tracking-wider">Fulfillment Address</p>
                        <div className="flex items-start gap-1.5 text-bark/70 font-semibold">
                          <MapPin className="w-4 h-4 text-bark/30 shrink-0 mt-0.5" />
                          <span>{selectedOrder.deliveryAddress}</span>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Recurring Schedule Details (if isRecurring) */}
                  {selectedOrder.isRecurring && (
                    <div className="bg-purple-50/70 border border-purple-200/70 rounded-xl p-4 space-y-3 font-sans text-xs">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-purple-900 uppercase tracking-wider text-[10px] flex items-center gap-1.5">
                          <Repeat className="w-3.5 h-3.5 text-purple-600" /> Recurring Order Schedule ({selectedOrder.recurringFrequency || "Weekly"})
                        </span>
                        <span className={`px-2.5 py-0.5 rounded-full text-[9px] font-bold uppercase ${
                          selectedOrder.recurringStatus === "paused"
                            ? "bg-amber-100 text-amber-800 border border-amber-200"
                            : selectedOrder.recurringStatus === "cancelled"
                            ? "bg-rose-100 text-rose-800 border border-rose-200"
                            : "bg-emerald-100 text-emerald-800 border border-emerald-200"
                        }`}>
                          {selectedOrder.recurringStatus || "Active"}
                        </span>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px] bg-white/80 p-3 rounded-lg border border-purple-100">
                        <div>
                          <p className="text-[9px] uppercase tracking-wider text-bark/40 font-bold">Start Date</p>
                          <p className="font-semibold text-forest mt-0.5">{selectedOrder.recurringStartDate || "Immediate"}</p>
                        </div>
                        <div>
                          <p className="text-[9px] uppercase tracking-wider text-bark/40 font-bold">Delivery Time Slot</p>
                          <p className="font-semibold text-forest mt-0.5">{selectedOrder.recurringDeliveryTime || "12:00 PM"}</p>
                        </div>
                        {selectedOrder.recurringNextDate && (
                          <div className="sm:col-span-2 pt-1 border-t border-purple-50">
                            <p className="text-[9px] uppercase tracking-wider text-bark/40 font-bold">Next Scheduled Run</p>
                            <p className="font-semibold text-purple-700 mt-0.5">
                              {new Date(selectedOrder.recurringNextDate).toLocaleDateString("en-NG", {
                                weekday: "long",
                                year: "numeric",
                                month: "short",
                                day: "numeric",
                              })}
                            </p>
                          </div>
                        )}
                      </div>

                      {/* Schedule Actions */}
                      <div className="flex items-center justify-between pt-1">
                        <span className="text-[10px] text-bark/50 font-semibold">Schedule Actions:</span>
                        <div className="flex gap-1.5">
                          {selectedOrder.recurringStatus !== "paused" && selectedOrder.recurringStatus !== "cancelled" && (
                            <button
                              onClick={() => handleUpdateRecurringStatus(selectedOrder._id, "paused")}
                              className="px-2.5 py-1 bg-amber-100 hover:bg-amber-200 text-amber-800 rounded-lg text-[10px] font-bold transition-colors cursor-pointer"
                            >
                              Pause Schedule
                            </button>
                          )}
                          {selectedOrder.recurringStatus === "paused" && (
                            <button
                              onClick={() => handleUpdateRecurringStatus(selectedOrder._id, "active")}
                              className="px-2.5 py-1 bg-emerald-100 hover:bg-emerald-200 text-emerald-800 rounded-lg text-[10px] font-bold transition-colors cursor-pointer"
                            >
                              Resume Schedule
                            </button>
                          )}
                          {selectedOrder.recurringStatus !== "cancelled" && (
                            <button
                              onClick={() => handleUpdateRecurringStatus(selectedOrder._id, "cancelled")}
                              className="px-2.5 py-1 bg-rose-100 hover:bg-rose-200 text-rose-800 rounded-lg text-[10px] font-bold transition-colors cursor-pointer"
                            >
                              Cancel Schedule
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Rider Assignment (Premium Only) */}
                  {isPremium && selectedOrder.fulfillmentType === "Delivery" && (
                    <div className="bg-sand/5 border border-sand/20 rounded-xl p-3.5 space-y-3 font-sans text-xs">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-forest uppercase tracking-wider text-[9px] flex items-center gap-1.5">
                          <Truck className="w-3.5 h-3.5 text-olive" /> Rider Assignment
                        </span>
                        {selectedOrder.driverName ? (
                          <span className="px-2 py-0.5 rounded-full text-[9px] font-bold bg-olive/10 text-olive">
                            Assigned: {selectedOrder.driverName}
                          </span>
                        ) : (
                          <span className="px-2 py-0.5 rounded-full text-[9px] font-bold bg-amber-500/10 text-amber-600">
                            Unassigned
                          </span>
                        )}
                      </div>

                      <div className="flex gap-2">
                        <select
                          value={selectedOrder.driverId || ""}
                          onChange={(e) => handleAssignDriver(selectedOrder._id, e.target.value || null)}
                          className="flex-1 bg-white border border-sand/15 rounded-lg px-2.5 py-2 text-xs font-semibold outline-none focus:border-olive"
                        >
                          <option value="">-- Select Rider / Driver --</option>
                          {drivers.map(d => (
                            <option key={d._id} value={d._id}>{d.name} ({d.vehicle || 'No vehicle'})</option>
                          ))}
                        </select>
                        {selectedOrder.driverId && (
                          <button
                            onClick={() => handleAssignDriver(selectedOrder._id, null)}
                            className="px-3 py-2 bg-rose-100 hover:bg-rose-200 text-rose-800 rounded-lg text-xs font-bold transition-all"
                          >
                            Remove
                          </button>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Items Breakdown Table */}
                  <div className="space-y-2">
                    <p className="text-[9px] font-bold text-bark/40 uppercase tracking-wider">Order Items</p>
                    <div className="bg-ivory/50 border border-sand/10 rounded-xl p-3 space-y-2">
                      {selectedOrder.items.map((item, i) => (
                        <div key={i} className="flex justify-between items-start border-b border-sand/5 pb-2 last:border-b-0 last:pb-0 text-xs text-bark/70 font-semibold">
                          <div className="space-y-0.5">
                            <div className="flex gap-2">
                              <span className="text-forest font-bold">{item.qty}x</span>
                              <span>{item.name}</span>
                            </div>
                            {item.mods && item.mods.length > 0 && (
                              <div className="text-[10px] text-bark/50 font-normal pl-6 space-y-0.5">
                                {item.mods.map((mod: string, idx: number) => (
                                  <span key={idx} className="block italic">• {mod}</span>
                                ))}
                              </div>
                            )}
                          </div>
                          <span className="text-forest font-bold">{currencySymbol}{(item.qty * item.price).toFixed(2)}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Notes */}
                  {selectedOrder.customerNote && (
                    <div className="bg-amber-50 rounded-xl p-3 border border-amber-200/50 space-y-1">
                      <p className="text-[9px] font-bold text-amber-800 uppercase tracking-wider flex items-center gap-1">
                        ⚠️ Customer Notes
                      </p>
                      <p className="text-xs text-amber-700 font-semibold">{selectedOrder.customerNote}</p>
                    </div>
                  )}

                  {/* Payment Summary */}
                  <div className="border-t border-sand/10 pt-4 space-y-2">
                    <div className="flex justify-between text-xs text-bark/50 font-semibold">
                      <span>Subtotal</span>
                      <span>{currencySymbol}{selectedOrder.subtotal.toFixed(2)}</span>
                    </div>

                    <div className="flex justify-between items-center border-t border-sand/5 pt-2 text-sm font-serif">
                      <div className="flex items-center gap-1.5 font-sans text-xs">
                        <span className="text-[10px] uppercase font-bold text-bark/40">Mode:</span>
                        <span className="px-2 py-0.5 rounded text-[9px] font-bold uppercase tracking-wider bg-forest/10 text-forest">
                          {selectedOrder.paymentMethod || "Pay on Delivery"}
                        </span>
                      </div>
                      <div className="flex gap-1 items-baseline font-bold text-forest">
                        <span className="text-xs font-sans">Total</span>
                        <span>{currencySymbol}{selectedOrder.total.toFixed(2)}</span>
                      </div>
                    </div>
                  </div>

                </div>
              ) : (
                <div className="text-center py-20 text-bark/40 bg-cream rounded-2xl border border-sand/12">
                  <ShoppingBag className="w-12 h-12 mx-auto mb-2 opacity-20" />
                  <p className="text-xs font-semibold">Select an order card to inspect live details.</p>
                </div>
              )}
            </div>

          </div>
        </>
      )}

      <Snackbar open={toastOpen} message={toastMsg} onClose={() => setToastOpen(false)} />
    </div>
  );
}
