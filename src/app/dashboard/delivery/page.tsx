"use client";

import React, { useState, useEffect } from "react";
import {
  Truck, MapPin, Search, Plus, Ban, Navigation,
  UserCheck, AlertTriangle, Bike, ShieldCheck, Map, Loader2, X, Star, CreditCard, ExternalLink, Trash2, Globe
} from "lucide-react";
import { Snackbar } from "@/components/ui/Snackbar";
import { getCurrencySymbol } from "../../../utils/currency";
import { COUNTRIES, STATES, CITIES } from "../../../utils/locations";

export default function DeliveryPage() {
  const [toastOpen, setToastOpen] = useState(false);
  const [toastMsg, setToastMsg] = useState("");
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<"dispatch" | "rates">("dispatch");

  // Data states
  const [riders, setRiders] = useState<any[]>([]);
  const [orders, setOrders] = useState<any[]>([]);
  const [deliveryRates, setDeliveryRates] = useState<any[]>([]);
  const [currencySymbol, setCurrencySymbol] = useState("$");

  // Modal states
  const [showAddModal, setShowAddModal] = useState(false);
  const [newRiderName, setNewRiderName] = useState("");
  const [newRiderEmail, setNewRiderEmail] = useState("");
  const [newRiderPhone, setNewRiderPhone] = useState("");
  const [newRiderPassword, setNewRiderPassword] = useState("");
  const [newRiderVehicle, setNewRiderVehicle] = useState<"Bicycle" | "E-Bike" | "Motorcycle" | "Car">("E-Bike");

  // Form states for rates
  const [countryId, setCountryId] = useState<number | "">("");
  const [fromStateId, setFromStateId] = useState<number | "">("");
  const [fromCity, setFromCity] = useState("");
  const [toStateId, setToStateId] = useState<number | "">("");
  const [toCity, setToCity] = useState("");
  const [rateVal, setRateVal] = useState("");
  const [ratesSearch, setRatesSearch] = useState("");

  const triggerToast = (msg: string) => {
    setToastMsg(msg);
    setToastOpen(true);
  };

  // Computed state and city lists based on static data
  const statesList = countryId ? STATES.filter(s => s.countryId === countryId) : [];
  const fromCitiesList = fromStateId ? CITIES.filter(c => c.stateId === fromStateId) : [];
  const toCitiesList = toStateId ? CITIES.filter(c => c.stateId === toStateId) : [];

  const handleCountryChange = (cId: number | string) => {
    setCountryId(cId as any);
    setFromStateId("");
    setToStateId("");
    setFromCity("");
    setToCity("");
  };

  const handleFromStateChange = (sId: number | string) => {
    setFromStateId(sId as any);
    setFromCity("");
  };

  const handleToStateChange = (sId: number | string) => {
    setToStateId(sId as any);
    setToCity("");
  };

  const fetchData = async () => {
    const curr = localStorage.getItem("my247_currency") || "NGN";
    setCurrencySymbol(getCurrencySymbol(curr));

    try {
      const token = localStorage.getItem("jwt_token");

      // Fetch riders
      const ridersRes = await fetch("/api/staff", {
        headers: { Authorization: `Bearer ${token}` }
      });
      const ridersData = ridersRes.ok ? await ridersRes.json() : [];
      setRiders(ridersData.filter((s: any) => s.role === "Driver"));

      // Fetch orders
      const ordersRes = await fetch("/api/orders", {
        headers: { Authorization: `Bearer ${token}` }
      });
      const ordersData = ordersRes.ok ? await ordersRes.json() : [];
      setOrders(ordersData);

      // Fetch settings
      const settingsRes = await fetch("/api/settings", {
        headers: { Authorization: `Bearer ${token}` }
      });
      const settingsData = settingsRes.ok ? await settingsRes.json() : {};
      setDeliveryRates(settingsData.deliveryRates || []);

    } catch (err: any) {
      triggerToast(err.message || "Failed to load delivery data");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();

    const handleUpdate = () => {
      fetchData();
    };
    window.addEventListener("storage", handleUpdate);
    window.addEventListener("my247_state_update", handleUpdate);
    return () => {
      window.removeEventListener("storage", handleUpdate);
      window.removeEventListener("my247_state_update", handleUpdate);
    };
  }, []);

  // Actions
  const toggleSuspendRider = async (id: string, currentStatus: string) => {
    try {
      const token = localStorage.getItem("jwt_token");
      const res = await fetch(`/api/staff/${id}/suspend`, {
        method: "PATCH",
        headers: { Authorization: `Bearer ${token}` }
      });
      if (!res.ok) throw new Error("Failed to toggle rider status");
      triggerToast(currentStatus === "Suspended" ? "Rider activated successfully." : "Rider suspended successfully.");
      fetchData();
    } catch (err: any) {
      triggerToast(err.message || "Failed to toggle status");
    }
  };

  const handleAddRider = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newRiderName || !newRiderEmail || !newRiderPhone || !newRiderPassword) {
      triggerToast("Please fill in all fields including the password.");
      return;
    }
    try {
      const token = localStorage.getItem("jwt_token");
      const res = await fetch("/api/staff", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          name: newRiderName,
          email: newRiderEmail,
          phone: newRiderPhone,
          password: newRiderPassword,
          role: "Driver",
          vehicle: newRiderVehicle,
          rating: 5.0
        })
      });
      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.message || "Failed to add rider");
      }
      triggerToast("Rider added successfully.");
      setShowAddModal(false);
      setNewRiderName("");
      setNewRiderEmail("");
      setNewRiderPhone("");
      setNewRiderPassword("");
      fetchData();
    } catch (err: any) {
      triggerToast(err.message || "Failed to add rider");
    }
  };

  const assignRiderToOrder = async (orderId: string, driverId: string | null) => {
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
      if (!res.ok) throw new Error("Failed to assign rider");
      triggerToast(driverId ? "Rider assigned successfully." : "Rider removed from order.");
      fetchData();
    } catch (err: any) {
      triggerToast(err.message || "Failed to assign rider");
    }
  };

  const updateOrderStatus = async (id: string, status: string) => {
    try {
      const token = localStorage.getItem("jwt_token");
      const res = await fetch(`/api/orders/${id}/status`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ status })
      });
      if (!res.ok) throw new Error("Failed to update status");
      triggerToast(`Order status updated to ${status}.`);
      fetchData();
    } catch (err: any) {
      triggerToast(err.message || "Failed to update order status");
    }
  };

  const updateSettingsWithRates = async (rates: any[]) => {
    try {
      const token = localStorage.getItem("jwt_token");
      const res = await fetch("/api/settings", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          deliveryRates: rates
        })
      });
      if (!res.ok) throw new Error("Failed to update delivery rates");
      triggerToast("Delivery rates updated successfully.");
      setDeliveryRates(rates);
    } catch (err: any) {
      triggerToast(err.message || "Failed to save delivery rates");
    }
  };

  const handleAddRate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!countryId || !fromCity || !toCity || !rateVal) {
      triggerToast("Please select country, source/destination cities, and rate value.");
      return;
    }
    const countryName = COUNTRIES.find(c => c.id === countryId)?.name || "";
    const newRateObj = {
      fromCity,
      toCity,
      rate: Number(rateVal),
      country: countryName
    };

    // Add to local state list first, then update database settings
    const updatedRates = [...deliveryRates, newRateObj];
    await updateSettingsWithRates(updatedRates);

    // Reset rate form fields
    setFromStateId("");
    setToStateId("");
    setFromCity("");
    setToCity("");
    setRateVal("");
  };

  const handleDeleteRate = async (index: number) => {
    const updatedRates = deliveryRates.filter((_, idx) => idx !== index);
    await updateSettingsWithRates(updatedRates);
  };

  // Helper to determine active rider status
  const getRiderStatus = (riderId: string, baseStatus: string) => {
    if (baseStatus === "Suspended") return "Suspended";
    const isDelivering = orders.some(o => o.driverId === riderId && o.status === "Out For Delivery");
    return isDelivering ? "Delivering" : "Idle";
  };

  // Filter deliveries
  // Delivery runs: orders with fulfillmentType === "Delivery" that are not completed/cancelled
  const deliveryRuns = orders.filter(o => o.fulfillmentType === "Delivery" && o.status !== "Completed" && o.status !== "Cancelled");

  // Metrics
  const activeDeliveries = orders.filter(o => o.fulfillmentType === "Delivery" && o.status === "Out For Delivery").length;
  const assignedOrders = orders.filter(o => o.fulfillmentType === "Delivery" && o.driverId && o.status !== "Out For Delivery" && o.status !== "Completed" && o.status !== "Cancelled").length;
  const completedDeliveries = orders.filter(o => o.fulfillmentType === "Delivery" && o.status === "Completed").length;

  const filteredRates = deliveryRates.filter(r => 
    r.fromCity.toLowerCase().includes(ratesSearch.toLowerCase()) ||
    r.toCity.toLowerCase().includes(ratesSearch.toLowerCase()) ||
    r.country.toLowerCase().includes(ratesSearch.toLowerCase())
  );

  return (
    <div className="p-6 space-y-6 max-w-[1400px] mx-auto font-sans text-forest">
      
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-serif text-2xl font-semibold text-forest">Delivery Management</h1>
          <p className="text-xs text-bark/50">Manage riders, assign delivery runs, and track orders in real-time.</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-6 border-b border-sand/15">
        <button
          onClick={() => setActiveTab("dispatch")}
          className={`pb-2.5 text-xs font-bold uppercase tracking-wider transition-all border-b-2 cursor-pointer ${
            activeTab === "dispatch" ? "border-forest text-forest" : "border-transparent text-bark/40 hover:text-bark"
          }`}
        >
          Live Dispatch
        </button>
        <button
          onClick={() => setActiveTab("rates")}
          className={`pb-2.5 text-xs font-bold uppercase tracking-wider transition-all border-b-2 cursor-pointer ${
            activeTab === "rates" ? "border-forest text-forest" : "border-transparent text-bark/40 hover:text-bark"
          }`}
        >
          City-to-City Rates Config
        </button>
      </div>

      {loading ? (
        <div className="flex flex-col items-center justify-center min-h-[50vh] text-bark/50">
          <Loader2 className="w-8 h-8 animate-spin text-olive mb-4" />
          <p className="text-sm font-semibold">Loading delivery details...</p>
        </div>
      ) : activeTab === "dispatch" ? (
        <>
          {/* Metrics Row */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-cream border border-sand/15 rounded-xl p-4 flex items-center justify-between shadow-sm">
              <div>
                <p className="text-[10px] uppercase font-bold tracking-wider text-bark/40">Assigned Orders</p>
                <p className="font-serif text-2xl font-bold text-forest mt-1">{assignedOrders}</p>
              </div>
              <div className="w-10 h-10 rounded-lg bg-sand/10 flex items-center justify-center text-forest">
                <Truck className="w-5 h-5" />
              </div>
            </div>

            <div className="bg-cream border border-sand/15 rounded-xl p-4 flex items-center justify-between shadow-sm">
              <div>
                <p className="text-[10px] uppercase font-bold tracking-wider text-bark/40">In Transit</p>
                <p className="font-serif text-2xl font-bold text-olive mt-1">{activeDeliveries}</p>
              </div>
              <div className="w-10 h-10 rounded-lg bg-olive/10 flex items-center justify-center text-olive">
                <Navigation className="w-5 h-5" />
              </div>
            </div>

            <div className="bg-cream border border-sand/15 rounded-xl p-4 flex items-center justify-between shadow-sm">
              <div>
                <p className="text-[10px] uppercase font-bold tracking-wider text-bark/40">Completed Today</p>
                <p className="font-serif text-2xl font-bold text-forest mt-1">{completedDeliveries}</p>
              </div>
              <div className="w-10 h-10 rounded-lg bg-forest/10 flex items-center justify-center text-forest">
                <ShieldCheck className="w-5 h-5" />
              </div>
            </div>
          </div>

          {/* Two Column Layout: Map + Delivery Feed & Rider List */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

            {/* Map Panel (2/3 width) */}
            <div className="lg:col-span-2 space-y-6">
              
              {/* Live Map Panel */}
              <div className="bg-cream border border-sand/15 rounded-2xl p-5 shadow-sm space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-sm font-bold text-forest flex items-center gap-1.5">
                    <Map className="w-4 h-4 text-forest" /> Live Tracking Map
                  </h2>
                  <span className="text-[10px] font-bold text-olive flex items-center gap-1 bg-olive/10 px-2 py-0.5 rounded-full">
                    <span className="w-1.5 h-1.5 bg-olive rounded-full animate-ping" />
                    Live GPS Active
                  </span>
                </div>

                {/* Custom SVG Simulated Map */}
                <div className="relative w-full h-80 bg-ivory border border-sand/20 rounded-xl overflow-hidden shadow-inner">
                  <svg className="absolute inset-0 w-full h-full text-sand/15" xmlns="http://www.w3.org/2000/svg">
                    <line x1="10%" y1="0%" x2="10%" y2="100%" stroke="currentColor" strokeWidth="2" />
                    <line x1="40%" y1="0%" x2="40%" y2="100%" stroke="currentColor" strokeWidth="2" />
                    <line x1="75%" y1="0%" x2="75%" y2="100%" stroke="currentColor" strokeWidth="2" />
                    <line x1="0%" y1="30%" x2="100%" y2="30%" stroke="currentColor" strokeWidth="2" />
                    <line x1="0%" y1="70%" x2="100%" y2="70%" stroke="currentColor" strokeWidth="2" />
                    <path d="M 0 100 Q 300 150, 600 200 T 1200 120" fill="none" stroke="#6B7C5E" strokeWidth="15" strokeOpacity="0.1" />
                  </svg>

                  {/* Restaurant */}
                  <div className="absolute top-[35%] left-[35%] -translate-x-1/2 -translate-y-1/2 flex flex-col items-center">
                    <div className="w-7 h-7 bg-forest text-cream font-bold text-xs rounded-full flex items-center justify-center shadow-lg border border-cream animate-pulse">
                      🏪
                    </div>
                    <span className="text-[9px] font-bold bg-bark text-cream px-1.5 py-0.5 rounded mt-1 shadow">Restaurant</span>
                  </div>

                  {/* Dynamic Riders & Customer pins */}
                  {orders.filter(o => o.fulfillmentType === "Delivery" && o.status === "Out For Delivery").map((run, idx) => {
                    const riderTop = 35 + (idx + 1) * 12;
                    const riderLeft = 35 + (idx + 1) * 15;
                    const custTop = 35 + (idx + 1) * 20;
                    const custLeft = 35 + (idx + 1) * 23;

                    return (
                      <React.Fragment key={run._id}>
                        {/* Rider Pin */}
                        <div 
                          style={{ top: `${riderTop}%`, left: `${riderLeft}%` }}
                          className="absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center z-10"
                        >
                          <div className="w-7 h-7 bg-olive text-cream rounded-full flex items-center justify-center shadow-lg border border-cream animate-bounce">
                            <Bike className="w-3.5 h-3.5" />
                          </div>
                          <span className="text-[8px] font-bold bg-olive text-cream px-1 py-0.5 rounded mt-0.5 shadow whitespace-nowrap">
                            {run.driverName || "Driver"}
                          </span>
                        </div>

                        {/* Customer Pin */}
                        <div 
                          style={{ top: `${custTop}%`, left: `${custLeft}%` }}
                          className="absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center"
                        >
                          <div className="w-7 h-7 bg-terracotta text-cream font-bold text-xs rounded-full flex items-center justify-center shadow-lg border border-cream">
                            📍
                          </div>
                          <span className="text-[8px] font-bold bg-terracotta text-cream px-1 py-0.5 rounded mt-0.5 shadow whitespace-nowrap max-w-[80px] truncate">
                            #{run.orderNumber} {run.customerName || "Customer"}
                          </span>
                        </div>
                      </React.Fragment>
                    );
                  })}

                  {/* Map Controls */}
                  <div className="absolute bottom-3 left-3 bg-cream/95 backdrop-blur-sm border border-sand/20 rounded-lg p-2.5 flex flex-col gap-1 shadow z-20">
                    <p className="text-[9px] font-bold text-forest uppercase tracking-wider">Map Legend</p>
                    <div className="flex items-center gap-1.5 text-[9px] font-semibold text-bark/60">
                      <span className="w-2.5 h-2.5 rounded-full bg-forest block" /> Hub Store
                    </div>
                    <div className="flex items-center gap-1.5 text-[9px] font-semibold text-bark/60">
                      <span className="w-2.5 h-2.5 rounded-full bg-olive block" /> Active Rider
                    </div>
                    <div className="flex items-center gap-1.5 text-[9px] font-semibold text-bark/60">
                      <span className="w-2.5 h-2.5 rounded-full bg-terracotta block" /> Customer Delivery
                    </div>
                  </div>
                </div>
              </div>

              {/* Deliveries Table */}
              <div data-tour-id="delivery-active" className="bg-cream border border-sand/15 rounded-2xl p-5 shadow-sm">
                <h2 className="text-sm font-bold text-forest mb-4">Current Delivery Runs</h2>
                <div className="overflow-x-auto">
                  <table className="w-full text-xs">
                    <thead>
                      <tr className="bg-ivory border-b border-sand/10 text-bark/60">
                        <th className="p-2.5 text-left font-bold uppercase tracking-wider">Order</th>
                        <th className="p-2.5 text-left font-bold uppercase tracking-wider">Customer / Address</th>
                        <th className="p-2.5 text-left font-bold uppercase tracking-wider">Assigned Driver</th>
                        <th className="p-2.5 text-left font-bold uppercase tracking-wider">Status</th>
                        <th className="p-2.5 text-right font-bold uppercase tracking-wider">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-sand/5">
                      {deliveryRuns.map(d => (
                        <tr key={d._id} className="hover:bg-ivory/50 transition-colors">
                          <td className="p-2.5 font-mono font-bold text-forest">#{d.orderNumber}</td>
                          <td className="p-2.5">
                            <p className="font-bold text-forest">{d.customerName || "Online Customer"}</p>
                            <p className="text-[10px] text-bark/50 truncate max-w-[180px]">{d.deliveryAddress || "Standard Delivery Address"}</p>
                          </td>
                          <td className="p-2.5">
                            <select 
                              value={d.driverId || ""} 
                              onChange={e => assignRiderToOrder(d._id, e.target.value || null)}
                              className="bg-white text-xs border border-sand/20 rounded px-2 py-1 font-semibold text-forest outline-none focus:border-olive cursor-pointer"
                            >
                              <option value="">-- Unassigned --</option>
                              {riders.filter(r => r.status !== "Suspended").map(r => (
                                <option key={r._id} value={r._id}>{r.name} ({r.vehicle || "E-Bike"})</option>
                              ))}
                            </select>
                          </td>
                          <td className="p-2.5">
                            <span className={`px-2 py-0.5 rounded text-[9px] font-bold uppercase tracking-wider ${
                              d.status === "Out For Delivery" ? "bg-olive/15 text-olive" :
                              d.status === "Ready" ? "bg-forest/10 text-forest" :
                              "bg-sand/15 text-bark/50"
                            }`}>
                              {d.status}
                            </span>
                          </td>
                          <td className="p-2.5 text-right">
                            {d.driverId && d.status !== "Out For Delivery" && (
                              <button 
                                onClick={() => updateOrderStatus(d._id, "Out For Delivery")}
                                className="bg-forest text-cream text-[9px] uppercase tracking-wider font-bold px-2 py-1 rounded hover:bg-forest-dark cursor-pointer transition-all"
                              >
                                Dispatch Run
                              </button>
                            )}
                            {d.status === "Out For Delivery" && (
                              <button 
                                onClick={() => updateOrderStatus(d._id, "Completed")}
                                className="bg-olive text-cream text-[9px] uppercase tracking-wider font-bold px-2 py-1 rounded hover:bg-olive-light cursor-pointer transition-all"
                              >
                                Mark Delivered
                              </button>
                            )}
                          </td>
                        </tr>
                      ))}
                      {deliveryRuns.length === 0 && (
                        <tr>
                          <td colSpan={5} className="text-center py-8 text-bark/40 font-medium">
                            No active delivery runs found.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>

            {/* Rider List Panel (1/3 width) */}
            <div className="space-y-6">
              <div data-tour-id="delivery-drivers" className="bg-cream border border-sand/15 rounded-2xl p-5 shadow-sm">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-sm font-bold text-forest">Riders Registry</h2>
                  <button 
                    onClick={() => setShowAddModal(true)}
                    className="text-[10px] font-bold uppercase tracking-wider text-forest flex items-center gap-0.5 hover:underline cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" /> Add Rider
                  </button>
                </div>

                <div className="space-y-3">
                  {riders.map(r => {
                    const status = getRiderStatus(r._id, r.status);
                    return (
                      <div key={r._id} className="bg-ivory/50 rounded-xl p-3 border border-sand/10 flex flex-col gap-2">
                        <div className="flex items-start justify-between">
                          <div>
                            <p className="text-xs font-bold text-forest">{r.name}</p>
                            <p className="text-[10px] text-bark/40 font-semibold">{r.phone || "No phone number"}</p>
                          </div>
                          <span className={`px-2 py-0.5 rounded text-[9px] font-bold uppercase tracking-wider ${
                            status === "Delivering" ? "bg-olive/15 text-olive" :
                            status === "Idle" ? "bg-sand/15 text-bark/50" :
                            "bg-terracotta/10 text-terracotta"
                          }`}>
                            {status}
                          </span>
                        </div>

                        <div className="flex items-center justify-between text-[10px] text-bark/50 pt-1 border-t border-sand/5">
                          <span>Vehicle: <strong className="text-bark">{r.vehicle || "E-Bike"}</strong></span>
                          <span className="flex items-center gap-0.5">Rating: <strong className="text-forest flex items-center gap-0.5">{r.rating || 5.0} <Star className="w-2.5 h-2.5 fill-forest text-forest" /></strong></span>
                        </div>

                        <div className="flex justify-end gap-1.5 pt-1.5">
                          <button 
                            onClick={() => toggleSuspendRider(r._id, r.status)}
                            className={`text-[9px] uppercase tracking-wider font-bold px-2 py-1 rounded transition-all cursor-pointer ${
                              r.status === "Suspended"
                                ? "bg-forest/10 text-forest hover:bg-forest/20"
                                : "bg-terracotta/10 text-terracotta hover:bg-terracotta/20"
                            }`}
                          >
                            {r.status === "Suspended" ? "Activate" : "Suspend"}
                          </button>
                        </div>
                      </div>
                    );
                  })}
                  {riders.length === 0 && (
                    <div className="text-center py-8 text-bark/40 font-medium">
                      No riders registered yet.
                    </div>
                  )}
                </div>
              </div>
            </div>

          </div>
        </>
      ) : (
        /* City-to-City Rates Config Tab */
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-fade-in">
          
          {/* Left Form (1/3 width) */}
          <div className="bg-cream border border-sand/15 rounded-2xl p-5 shadow-sm space-y-4">
            <div>
              <h2 className="text-sm font-bold text-forest flex items-center gap-1.5">
                <Globe className="w-4 h-4 text-forest" /> Add Delivery Route Rate
              </h2>
              <p className="text-[10px] text-bark/50">Specify custom shipping rates between locations in Nigeria and the UK.</p>
            </div>

            <form onSubmit={handleAddRate} className="space-y-3.5 text-xs font-semibold">
              <div className="space-y-1">
                <label className="text-bark/70 block">Country Focus</label>
                <select
                  value={countryId}
                  onChange={(e) => handleCountryChange(Number(e.target.value) || "")}
                  className="w-full bg-white border border-sand/20 rounded-lg px-2.5 py-2 outline-none focus:border-olive font-medium text-xs"
                >
                  <option value="">-- Select Country --</option>
                  {COUNTRIES.map(c => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </div>

              {/* Source/From Location */}
              <div className="space-y-3 p-3 bg-ivory/50 rounded-xl border border-sand/10">
                <p className="text-[10px] uppercase font-bold text-forest tracking-wider">From Location (Origin)</p>
                <div className="space-y-1.5">
                  <label className="text-bark/60 text-[10px] block">State / Region</label>
                  <select
                    disabled={!countryId}
                    value={fromStateId}
                    onChange={(e) => handleFromStateChange(Number(e.target.value) || "")}
                    className="w-full bg-white border border-sand/15 rounded-lg px-2 py-1.5 outline-none focus:border-olive font-medium text-[11px]"
                  >
                    <option value="">-- Select State --</option>
                    {statesList.map(s => (
                      <option key={s.id} value={s.id}>{s.name}</option>
                    ))}
                  </select>
                </div>
                <div className="space-y-1.5">
                  <label className="text-bark/60 text-[10px] block">City</label>
                  <select
                    disabled={!fromStateId}
                    value={fromCity}
                    onChange={(e) => setFromCity(e.target.value)}
                    className="w-full bg-white border border-sand/15 rounded-lg px-2 py-1.5 outline-none focus:border-olive font-medium text-[11px]"
                  >
                    <option value="">-- Select City --</option>
                    {fromCitiesList.map(c => (
                      <option key={c.id} value={c.name}>{c.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Destination/To Location */}
              <div className="space-y-3 p-3 bg-ivory/50 rounded-xl border border-sand/10">
                <p className="text-[10px] uppercase font-bold text-forest tracking-wider">To Location (Destination)</p>
                <div className="space-y-1.5">
                  <label className="text-bark/60 text-[10px] block">State / Region</label>
                  <select
                    disabled={!countryId}
                    value={toStateId}
                    onChange={(e) => handleToStateChange(Number(e.target.value) || "")}
                    className="w-full bg-white border border-sand/15 rounded-lg px-2 py-1.5 outline-none focus:border-olive font-medium text-[11px]"
                  >
                    <option value="">-- Select State --</option>
                    {statesList.map(s => (
                      <option key={s.id} value={s.id}>{s.name}</option>
                    ))}
                  </select>
                </div>
                <div className="space-y-1.5">
                  <label className="text-bark/60 text-[10px] block">City</label>
                  <select
                    disabled={!toStateId}
                    value={toCity}
                    onChange={(e) => setToCity(e.target.value)}
                    className="w-full bg-white border border-sand/15 rounded-lg px-2 py-1.5 outline-none focus:border-olive font-medium text-[11px]"
                  >
                    <option value="">-- Select City --</option>
                    {toCitiesList.map(c => (
                      <option key={c.id} value={c.name}>{c.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Rate Value */}
              <div className="space-y-1">
                <label className="text-bark/70 block">Delivery Charge Rate</label>
                <div className="relative">
                  <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-bark/40 font-bold text-xs">{currencySymbol}</span>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    required
                    value={rateVal}
                    onChange={e => setRateVal(e.target.value)}
                    placeholder="0.00"
                    className="w-full bg-white border border-sand/20 rounded-lg pl-7 pr-3 py-2 outline-none focus:border-olive text-xs"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full bg-forest hover:bg-forest-dark text-cream py-2.5 rounded-lg font-bold uppercase tracking-wider transition-colors shadow cursor-pointer text-center"
              >
                Add Rate Route
              </button>
            </form>
          </div>

          {/* Right Table (2/3 width) */}
          <div className="lg:col-span-2 bg-cream border border-sand/15 rounded-2xl p-5 shadow-sm space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <div>
                <h2 className="text-sm font-bold text-forest">Configured Route Rates</h2>
                <p className="text-[10px] text-bark/50">List of all active city-to-city shipping price rules.</p>
              </div>

              <div className="relative max-w-xs">
                <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-bark/30" />
                <input
                  type="text"
                  value={ratesSearch}
                  onChange={e => setRatesSearch(e.target.value)}
                  placeholder="Search routes..."
                  className="bg-white border border-sand/15 rounded-lg pl-8 pr-3 py-1.5 text-xs outline-none focus:border-olive w-full font-medium"
                />
              </div>
            </div>

            <div className="overflow-x-auto border border-sand/10 rounded-xl">
              <table className="w-full text-xs">
                <thead>
                  <tr className="bg-ivory border-b border-sand/10 text-bark/60">
                    <th className="p-3 text-left font-bold uppercase tracking-wider">Country</th>
                    <th className="p-3 text-left font-bold uppercase tracking-wider">From (Origin)</th>
                    <th className="p-3 text-left font-bold uppercase tracking-wider">To (Destination)</th>
                    <th className="p-3 text-right font-bold uppercase tracking-wider">Delivery Rate</th>
                    <th className="p-3 text-center font-bold uppercase tracking-wider">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-sand/5">
                  {filteredRates.map((r, idx) => (
                    <tr key={idx} className="hover:bg-ivory/50 transition-colors">
                      <td className="p-3 font-semibold text-bark/70 flex items-center gap-1.5">
                        <span className="text-[14px]">
                          {r.country === "Nigeria" ? "🇳🇬" : "🇬🇧"}
                        </span>
                        {r.country}
                      </td>
                      <td className="p-3 font-medium text-bark/60">{r.fromCity}</td>
                      <td className="p-3 font-medium text-bark/60">{r.toCity}</td>
                      <td className="p-3 font-bold text-forest text-right">{currencySymbol}{Number(r.rate).toLocaleString(undefined, { minimumFractionDigits: 2 })}</td>
                      <td className="p-3 text-center">
                        <button
                          onClick={() => handleDeleteRate(idx)}
                          className="p-1.5 text-rose-600 hover:bg-rose-50 rounded transition-colors cursor-pointer"
                          title="Delete route rate"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                  {filteredRates.length === 0 && (
                    <tr>
                      <td colSpan={5} className="text-center py-8 text-bark/40 font-medium">
                        No configured route rates found.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

        </div>
      )}

      {/* Add Rider Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-bark/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-cream border border-sand/15 rounded-2xl w-full max-w-md p-6 shadow-2xl space-y-4 animate-fade-in relative text-forest">
            <button 
              onClick={() => setShowAddModal(false)}
              className="absolute right-4 top-4 w-7 h-7 bg-ivory border border-sand/20 rounded-full flex items-center justify-center hover:bg-sand/10 text-bark transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="space-y-1">
              <h3 className="font-serif text-lg font-bold text-forest">Register New Rider</h3>
              <p className="text-[10px] text-bark/50">Create a new delivery driver credential with vehicle information.</p>
            </div>

            <form onSubmit={handleAddRider} className="space-y-3.5 text-xs font-medium">
              <div className="space-y-1">
                <label className="text-bark/70 block">Rider Name</label>
                <input 
                  type="text"
                  required
                  value={newRiderName}
                  onChange={e => setNewRiderName(e.target.value)}
                  placeholder="e.g. Marcus Vance"
                  className="w-full bg-white border border-sand/15 rounded-lg px-3 py-2 outline-none focus:border-olive text-xs"
                />
              </div>

              <div className="space-y-1">
                <label className="text-bark/70 block">Email Address (for login)</label>
                <input 
                  type="email"
                  required
                  value={newRiderEmail}
                  onChange={e => setNewRiderEmail(e.target.value)}
                  placeholder="e.g. marcus@my247food.com"
                  className="w-full bg-white border border-sand/15 rounded-lg px-3 py-2 outline-none focus:border-olive text-xs"
                />
              </div>

              <div className="space-y-1">
                <label className="text-bark/70 block">Phone Number</label>
                <input 
                  type="text"
                  required
                  value={newRiderPhone}
                  onChange={e => setNewRiderPhone(e.target.value)}
                  placeholder="e.g. +44 7911 123456"
                  className="w-full bg-white border border-sand/15 rounded-lg px-3 py-2 outline-none focus:border-olive text-xs"
                />
              </div>

              <div className="space-y-1">
                <label className="text-bark/70 block">Password (for login)</label>
                <input 
                  type="password"
                  required
                  value={newRiderPassword}
                  onChange={e => setNewRiderPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full bg-white border border-sand/15 rounded-lg px-3 py-2 outline-none focus:border-olive text-xs"
                />
              </div>

              <div className="space-y-1">
                <label className="text-bark/70 block">Assigned Vehicle</label>
                <select
                  value={newRiderVehicle}
                  onChange={e => setNewRiderVehicle(e.target.value as any)}
                  className="w-full bg-white border border-sand/15 rounded-lg px-3 py-2 outline-none focus:border-olive text-xs"
                >
                  <option value="Bicycle">Bicycle</option>
                  <option value="E-Bike">E-Bike</option>
                  <option value="Motorcycle">Motorcycle</option>
                  <option value="Car">Car</option>
                </select>
              </div>

              <button 
                type="submit"
                className="w-full bg-forest hover:bg-forest-dark text-cream py-2.5 rounded-lg font-bold uppercase tracking-wider transition-colors shadow mt-2 cursor-pointer"
              >
                Register Rider
              </button>
            </form>
          </div>
        </div>
      )}

      <Snackbar open={toastOpen} message={toastMsg} onClose={() => setToastOpen(false)} />
    </div>
  );
}
