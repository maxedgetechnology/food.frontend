"use client";

import React, { useState, useEffect } from "react";
import {
  Calendar, Users, Check, X, Clock, Plus, Search, RefreshCw,
  SlidersHorizontal, Utensils, Trash2, ArrowUpRight, CheckCircle2, ChevronRight,
  ClipboardList
} from "lucide-react";
import { Snackbar } from "@/components/ui/Snackbar";

interface Reservation {
  _id: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  date: string;
  time: string;
  guests: number;
  tableNumber?: number;
  status: "Pending" | "Confirmed" | "Seated" | "Completed" | "Cancelled";
  notes?: string;
  createdAt: string;
}

export default function ReservationsDashboardPage() {
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("All");
  const [dateFilter, setDateFilter] = useState<string>(""); // YYYY-MM-DD

  // Toast State
  const [toastOpen, setToastOpen] = useState(false);
  const [toastMsg, setToastMsg] = useState("");
  const triggerToast = (msg: string) => {
    setToastMsg(msg);
    setToastOpen(true);
  };

  // Modals state
  const [showAddModal, setShowAddModal] = useState(false);
  const [showConfirmModal, setShowConfirmModal] = useState<Reservation | null>(null);

  // Manual booking form state
  const [newBooking, setNewBooking] = useState({
    customerName: "",
    customerEmail: "",
    customerPhone: "",
    date: new Date().toISOString().split("T")[0],
    time: "19:00",
    guests: 2,
    tableNumber: "",
    notes: "",
  });

  // Table confirmation state
  const [assignedTable, setAssignedTable] = useState("");

  const fetchReservations = async () => {
    try {
      const token = localStorage.getItem("jwt_token");
      const res = await fetch("/api/reservations", {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });
      if (!res.ok) throw new Error("Failed to retrieve reservations");
      const data = await res.json();
      setReservations(data);
    } catch (err: any) {
      triggerToast(err.message || "Failed to load reservations");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReservations();
    // Refresh list on state update events
    window.addEventListener("my247_state_update", fetchReservations);
    return () => window.removeEventListener("my247_state_update", fetchReservations);
  }, []);

  // Update Status
  const handleUpdateStatus = async (id: string, newStatus: string, tableNum?: number) => {
    try {
      const token = localStorage.getItem("jwt_token");
      const res = await fetch(`/api/reservations/${id}/status`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          status: newStatus,
          tableNumber: tableNum
        })
      });
      if (!res.ok) throw new Error("Failed to update status");
      const updated = await res.json();
      setReservations(prev => prev.map(r => r._id === id ? updated : r));
      triggerToast(`Reservation status updated to: ${newStatus}`);
      setShowConfirmModal(null);
      setAssignedTable("");
    } catch (err: any) {
      triggerToast(err.message || "Action failed");
    }
  };

  // Delete Reservation
  const handleDeleteReservation = async (id: string) => {
    if (!window.confirm("Are you sure you want to delete this reservation?")) return;
    try {
      const token = localStorage.getItem("jwt_token");
      const res = await fetch(`/api/reservations/${id}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`
        }
      });
      if (!res.ok) throw new Error("Failed to delete reservation");
      setReservations(prev => prev.filter(r => r._id !== id));
      triggerToast("Reservation deleted successfully");
    } catch (err: any) {
      triggerToast(err.message || "Deletion failed");
    }
  };

  // Submit Manual Booking
  const handleAddSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem("jwt_token");
      const payload = {
        ...newBooking,
        guests: Number(newBooking.guests),
        tableNumber: newBooking.tableNumber ? Number(newBooking.tableNumber) : undefined,
      };

      const res = await fetch("/api/reservations", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(payload)
      });
      if (!res.ok) throw new Error("Failed to add manual reservation");
      const added = await res.json();
      setReservations(prev => [added, ...prev]);
      triggerToast("Reservation added successfully!");
      setShowAddModal(false);
      setNewBooking({
        customerName: "",
        customerEmail: "",
        customerPhone: "",
        date: new Date().toISOString().split("T")[0],
        time: "19:00",
        guests: 2,
        tableNumber: "",
        notes: "",
      });
    } catch (err: any) {
      triggerToast(err.message || "Failed to create reservation");
    }
  };

  // Filter Logic
  const filteredReservations = reservations.filter(r => {
    const matchesSearch =
      r.customerName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.customerPhone.includes(searchQuery) ||
      (r.notes && r.notes.toLowerCase().includes(searchQuery.toLowerCase()));

    const matchesStatus = statusFilter === "All" || r.status === statusFilter;
    const matchesDate = !dateFilter || r.date === dateFilter;

    return matchesSearch && matchesStatus && matchesDate;
  });

  // Calculate Metrics
  const todayStr = new Date().toISOString().split("T")[0];
  const stats = {
    total: reservations.length,
    pending: reservations.filter(r => r.status === "Pending").length,
    active: reservations.filter(r => r.status === "Confirmed" || r.status === "Seated").length,
    today: reservations.filter(r => r.date === todayStr).length,
  };

  return (
    <div className="p-6 md:p-8 max-w-7xl mx-auto space-y-8 text-slate-800">
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-serif font-bold text-slate-900 flex items-center gap-2.5">
            <Calendar className="w-8 h-8 text-amber-500" />
            Reservations
          </h1>
          <p className="text-xs text-slate-500 mt-1 leading-relaxed">
            Manage table bookings, assign tables, and monitor customer dining sessions.
          </p>
        </div>

        <button
          onClick={() => setShowAddModal(true)}
          className="flex items-center justify-center gap-2 px-5 py-3 rounded-2xl bg-amber-500 hover:bg-amber-600 active:scale-98 text-white text-xs font-bold shadow-md shadow-amber-500/20 transition-all cursor-pointer"
        >
          <Plus className="w-4 h-4" /> Add Reservation
        </button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: "Total Bookings", val: stats.total, color: "border-slate-200 bg-slate-50/50" },
          { label: "Pending Approval", val: stats.pending, color: "border-amber-200 bg-amber-50/30 text-amber-600" },
          { label: "Confirmed & Seated", val: stats.active, color: "border-emerald-200 bg-emerald-50/30 text-emerald-600" },
          { label: "Today's Bookings", val: stats.today, color: "border-blue-200 bg-blue-50/30 text-blue-600" },
        ].map((item, idx) => (
          <div key={idx} className={`p-5 rounded-2xl border ${item.color} flex flex-col justify-between shadow-xs transition-all`}>
            <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400">{item.label}</span>
            <span className="text-3xl font-serif font-extrabold mt-2 block">{item.val}</span>
          </div>
        ))}
      </div>

      {/* Filters Toolbar */}
      <div className="bg-white/60 border border-slate-100 backdrop-blur-md rounded-2xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-sm">
        <div className="flex flex-1 flex-col sm:flex-row gap-3">
          {/* Search */}
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search by name, phone, or notes..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-amber-500 transition-colors"
            />
          </div>

          {/* Date Selector */}
          <div className="relative">
            <input
              type="date"
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
              className="w-full sm:w-44 px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-amber-500 text-slate-500"
            />
          </div>
        </div>

        {/* Status Filters */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0">
          {["All", "Pending", "Confirmed", "Seated", "Completed", "Cancelled"].map(status => (
            <button
              key={status}
              onClick={() => setStatusFilter(status)}
              className={`px-3 py-2 rounded-xl text-[10px] font-bold tracking-wider uppercase transition-all cursor-pointer ${
                statusFilter === status
                  ? "bg-slate-900 text-white shadow-xs"
                  : "bg-slate-50 hover:bg-slate-100 text-slate-500"
              }`}
            >
              {status}
            </button>
          ))}
        </div>
      </div>

      {/* Main Content Area */}
      {loading ? (
        <div className="py-24 flex items-center justify-center gap-2">
          <RefreshCw className="w-5 h-5 text-amber-500 animate-spin" />
          <span className="text-xs text-slate-500 font-bold">Loading reservations...</span>
        </div>
      ) : filteredReservations.length === 0 ? (
        <div className="border border-dashed border-slate-200 rounded-3xl py-24 text-center space-y-3">
          <div className="text-4xl text-slate-300">📅</div>
          <p className="text-slate-400 text-xs font-semibold">No reservations matches the active filters.</p>
          <button
            onClick={() => { setSearchQuery(""); setStatusFilter("All"); setDateFilter(""); }}
            className="text-[10px] font-bold uppercase tracking-wider text-amber-500 hover:text-amber-600 transition-colors cursor-pointer"
          >
            Clear Filters
          </button>
        </div>
      ) : (
        <div data-tour-id="reservations-list" className="bg-white border border-slate-100 rounded-3xl shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-slate-50/70 border-b border-slate-100 text-slate-400 font-bold text-[10px] uppercase tracking-wider">
                  <th className="px-6 py-4">Customer Details</th>
                  <th className="px-6 py-4">Booking Schedule</th>
                  <th className="px-6 py-4 text-center">Party Size</th>
                  <th className="px-6 py-4 text-center">Table #</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {filteredReservations.map(booking => (
                  <tr key={booking._id} className="hover:bg-slate-50/50 transition-colors group">
                    {/* Customer */}
                    <td className="px-6 py-4 space-y-1">
                      <span className="font-bold text-slate-800 text-xs block">{booking.customerName}</span>
                      <span className="text-slate-400 text-[10px] block">{booking.customerPhone} · {booking.customerEmail}</span>
                      {booking.notes && (
                        <span className="text-[10px] text-amber-600 italic block mt-1">
                          Note: "{booking.notes}"
                        </span>
                      )}
                    </td>

                    {/* Schedule */}
                    <td className="px-6 py-4 space-y-1">
                      <span className="font-semibold text-slate-700 block">
                        {new Date(booking.date).toLocaleDateString("en-NG", { day: "numeric", month: "short", year: "numeric" })}
                      </span>
                      <span className="text-slate-400 text-[10px] flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5 text-slate-300" />
                        {booking.time}
                      </span>
                    </td>

                    {/* Guests */}
                    <td className="px-6 py-4 text-center font-bold text-slate-700">
                      <div className="flex items-center justify-center gap-1">
                        <Users className="w-3.5 h-3.5 text-slate-400" />
                        {booking.guests} {booking.guests === 1 ? "guest" : "guests"}
                      </div>
                    </td>

                    {/* Table Number */}
                    <td className="px-6 py-4 text-center">
                      {booking.tableNumber !== undefined ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-700 font-bold font-mono text-[10px]">
                          <Utensils className="w-3 h-3 text-amber-500" />
                          Table {booking.tableNumber}
                        </span>
                      ) : (
                        <span className="text-slate-400 italic text-[10px]">Unassigned</span>
                      )}
                    </td>

                    {/* Status Badge */}
                    <td className="px-6 py-4">
                      <span className={`inline-block px-2.5 py-1 rounded-full text-[9px] font-bold uppercase tracking-wider ${
                        booking.status === "Pending" ? "bg-amber-100 text-amber-800" :
                        booking.status === "Confirmed" ? "bg-blue-100 text-blue-800" :
                        booking.status === "Seated" ? "bg-emerald-100 text-emerald-800" :
                        booking.status === "Completed" ? "bg-slate-100 text-slate-800" :
                        "bg-red-100 text-red-800"
                      }`}>
                        {booking.status}
                      </span>
                    </td>

                    {/* Actions */}
                    <td className="px-6 py-4 text-right">
                      <div data-tour-id="reservations-actions" className="flex items-center justify-end gap-1">
                        {booking.status === "Pending" && (
                          <button
                            onClick={() => setShowConfirmModal(booking)}
                            title="Confirm Booking"
                            className="p-1.5 rounded-lg border border-slate-100 bg-white hover:bg-slate-50 hover:text-emerald-600 transition-colors cursor-pointer"
                          >
                            <Check className="w-4 h-4 text-emerald-500" />
                          </button>
                        )}

                        {booking.status === "Confirmed" && (
                          <button
                            onClick={() => handleUpdateStatus(booking._id, "Seated")}
                            title="Mark as Seated"
                            className="p-1.5 rounded-lg border border-slate-100 bg-white hover:bg-slate-50 hover:text-emerald-600 transition-colors cursor-pointer text-xs font-bold flex items-center gap-1"
                          >
                            Seated
                          </button>
                        )}

                        {booking.status === "Seated" && (
                          <button
                            onClick={() => handleUpdateStatus(booking._id, "Completed")}
                            title="Mark as Completed"
                            className="p-1.5 rounded-lg border border-slate-100 bg-white hover:bg-slate-50 hover:text-slate-700 transition-colors cursor-pointer text-xs font-bold flex items-center gap-1"
                          >
                            Complete
                          </button>
                        )}

                        {booking.status !== "Cancelled" && booking.status !== "Completed" && (
                          <button
                            onClick={() => handleUpdateStatus(booking._id, "Cancelled")}
                            title="Cancel Booking"
                            className="p-1.5 rounded-lg border border-slate-100 bg-white hover:bg-slate-50 hover:text-red-600 transition-colors cursor-pointer"
                          >
                            <X className="w-4 h-4 text-red-500" />
                          </button>
                        )}

                        <button
                          onClick={() => handleDeleteReservation(booking._id)}
                          title="Delete Reservation"
                          className="p-1.5 rounded-lg border border-slate-100 bg-white hover:bg-slate-50 text-slate-300 hover:text-red-500 transition-colors cursor-pointer opacity-0 group-hover:opacity-100"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* --- CONFIRMATION MODAL (Assign Table) --- */}
      {showConfirmModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-6 max-w-sm w-full border border-slate-100 shadow-2xl space-y-4">
            <div className="space-y-1">
              <h3 className="text-base font-serif font-bold text-slate-900">Confirm Booking</h3>
              <p className="text-[10px] text-slate-500">
                Confirm reservation for **{showConfirmModal.customerName}** (Party of {showConfirmModal.guests}).
              </p>
            </div>

            <div className="space-y-1.5">
              <label className="text-[9px] font-bold uppercase tracking-wider text-slate-400">Assign Table Number</label>
              <input
                type="number"
                placeholder="Enter Table Number (e.g. 5)"
                value={assignedTable}
                onChange={(e) => setAssignedTable(e.target.value)}
                className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-amber-500 text-slate-800"
              />
            </div>

            <div className="flex gap-2 pt-2">
              <button
                onClick={() => setShowConfirmModal(null)}
                className="flex-1 py-2.5 rounded-xl border border-slate-200 text-slate-500 hover:bg-slate-50 text-xs font-bold transition-all cursor-pointer"
              >
                Back
              </button>
              <button
                onClick={() => handleUpdateStatus(showConfirmModal._id, "Confirmed", assignedTable ? Number(assignedTable) : undefined)}
                className="flex-1 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-bold transition-all cursor-pointer shadow-sm shadow-emerald-500/10"
              >
                Confirm Booking
              </button>
            </div>
          </div>
        </div>
      )}

      {/* --- ADD BOOKING MODAL --- */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-[2rem] p-6 max-w-md w-full border border-slate-100 shadow-2xl space-y-5 overflow-y-auto max-h-[90vh]">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-base font-serif font-bold text-slate-900">Add Walk-In / Phone Booking</h3>
              <button onClick={() => setShowAddModal(false)} className="text-slate-400 hover:text-slate-600 text-lg">×</button>
            </div>

            <form onSubmit={handleAddSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[9px] font-bold uppercase tracking-wider text-slate-400">Customer Name</label>
                  <input
                    type="text"
                    required
                    placeholder="Name"
                    value={newBooking.customerName}
                    onChange={(e) => setNewBooking(prev => ({ ...prev, customerName: e.target.value }))}
                    className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-amber-500"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[9px] font-bold uppercase tracking-wider text-slate-400">Customer Phone</label>
                  <input
                    type="tel"
                    required
                    placeholder="Phone"
                    value={newBooking.customerPhone}
                    onChange={(e) => setNewBooking(prev => ({ ...prev, customerPhone: e.target.value }))}
                    className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-amber-500"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[9px] font-bold uppercase tracking-wider text-slate-400">Customer Email</label>
                <input
                  type="email"
                  required
                  placeholder="Email"
                  value={newBooking.customerEmail}
                  onChange={(e) => setNewBooking(prev => ({ ...prev, customerEmail: e.target.value }))}
                  className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-amber-500"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="space-y-1">
                  <label className="text-[9px] font-bold uppercase tracking-wider text-slate-400">Date</label>
                  <input
                    type="date"
                    required
                    value={newBooking.date}
                    onChange={(e) => setNewBooking(prev => ({ ...prev, date: e.target.value }))}
                    className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-amber-500 text-slate-500"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[9px] font-bold uppercase tracking-wider text-slate-400">Time</label>
                  <input
                    type="time"
                    required
                    value={newBooking.time}
                    onChange={(e) => setNewBooking(prev => ({ ...prev, time: e.target.value }))}
                    className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-amber-500 text-slate-500"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[9px] font-bold uppercase tracking-wider text-slate-400">Guests</label>
                  <input
                    type="number"
                    required
                    min="1"
                    value={newBooking.guests}
                    onChange={(e) => setNewBooking(prev => ({ ...prev, guests: Number(e.target.value) }))}
                    className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-amber-500"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[9px] font-bold uppercase tracking-wider text-slate-400">Table Number (Optional)</label>
                <input
                  type="number"
                  placeholder="Assign Table"
                  value={newBooking.tableNumber}
                  onChange={(e) => setNewBooking(prev => ({ ...prev, tableNumber: e.target.value }))}
                  className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-amber-500"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[9px] font-bold uppercase tracking-wider text-slate-400">Special Notes</label>
                <textarea
                  placeholder="Requests, allergies, special seats, etc."
                  value={newBooking.notes}
                  onChange={(e) => setNewBooking(prev => ({ ...prev, notes: e.target.value }))}
                  rows={2}
                  className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-amber-500 resize-none"
                />
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="flex-1 py-3 rounded-xl border border-slate-200 text-slate-500 hover:bg-slate-50 text-xs font-bold transition-all cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-3 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold transition-all cursor-pointer shadow-md shadow-amber-500/20"
                >
                  Save Reservation
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Snackbar notification */}
      <Snackbar open={toastOpen} message={toastMsg} onClose={() => setToastOpen(false)} />
    </div>
  );
}
