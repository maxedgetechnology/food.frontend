"use client";

import React, { useState } from "react";
import { Calendar, Users, Clock, User, Phone, Mail, FileText, CheckCircle2, ChevronRight, ArrowLeft } from "lucide-react";
import { useStorefront } from "../StorefrontContext";
import Link from "next/link";

export default function StorefrontBookingPage() {
  const { config, selectedTheme, slug } = useStorefront();

  // Form Fields State
  const [formData, setFormData] = useState({
    customerName: "",
    customerEmail: "",
    customerPhone: "",
    date: new Date().toISOString().split("T")[0],
    time: "19:00",
    guests: 2,
    notes: "",
  });

  const [loading, setLoading] = useState(false);
  const [successData, setSuccessData] = useState<any>(null);
  const [errorMsg, setErrorMsg] = useState("");

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!config?.userId) {
      setErrorMsg("Unable to retrieve restaurant settings. Please try again.");
      return;
    }
    setLoading(true);
    setErrorMsg("");

    try {
      const payload = {
        ...formData,
        guests: Number(formData.guests),
        merchantId: config.userId,
        businessId: (config as any).businessId || undefined,
      };

      const res = await fetch("/api/reservations/public", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.message || "Failed to submit booking request.");
      }

      const confirmedBooking = await res.json();
      setSuccessData(confirmedBooking);
    } catch (err: any) {
      setErrorMsg(err.message || "Something went wrong. Please check your connection.");
    } finally {
      setLoading(false);
    }
  };

  const todayStr = new Date().toISOString().split("T")[0];

  return (
    <div className="py-12 max-w-4xl mx-auto px-6 md:px-12 space-y-12">
      {/* Back to Home Link */}
      <Link
        href={`/${slug}`}
        style={{ color: selectedTheme.textMuted }}
        className="inline-flex items-center gap-1.5 text-xs font-semibold hover:opacity-85 transition-opacity"
      >
        <ArrowLeft className="w-3.5 h-3.5" /> Back to home
      </Link>

      {successData ? (
        /* SUCCESS SCREEN */
        <div
          style={{ borderColor: selectedTheme.border, backgroundColor: selectedTheme.cardBg }}
          className="border rounded-[2.5rem] p-8 md:p-12 text-center max-w-xl mx-auto space-y-6 shadow-2xl animate-fade-in"
        >
          <div className="mx-auto w-16 h-16 rounded-full bg-emerald-50 border border-emerald-100 flex items-center justify-center text-emerald-500">
            <CheckCircle2 className="w-10 h-10 animate-bounce" />
          </div>

          <div className="space-y-2">
            <h2 style={{ color: selectedTheme.textForest }} className="font-serif text-3xl font-bold">
              Booking Received!
            </h2>
            <p style={{ color: selectedTheme.textMuted }} className="text-xs leading-relaxed max-w-sm mx-auto">
              Your table reservation is now **Pending Approval**. We will notify you once staff confirms your booking.
            </p>
          </div>

          {/* Details Ticket */}
          <div className="border border-dashed border-[#E1DDD0] rounded-2xl p-6 text-left space-y-4 bg-slate-50/50">
            <div className="flex justify-between items-center text-xs border-b border-dashed border-[#E1DDD0] pb-3">
              <span className="text-slate-400 font-bold uppercase tracking-wider">Reservation details</span>
              <span className="font-bold text-slate-800">Pending</span>
            </div>

            <div className="grid grid-cols-2 gap-4 text-xs">
              <div>
                <span className="text-slate-400 block font-semibold">Name</span>
                <span style={{ color: selectedTheme.textForest }} className="font-bold block mt-0.5">{successData.customerName}</span>
              </div>
              <div>
                <span className="text-slate-400 block font-semibold">Phone</span>
                <span style={{ color: selectedTheme.textForest }} className="font-bold block mt-0.5">{successData.customerPhone}</span>
              </div>
              <div>
                <span className="text-slate-400 block font-semibold">Date</span>
                <span style={{ color: selectedTheme.textForest }} className="font-bold block mt-0.5">
                  {new Date(successData.date).toLocaleDateString("en-NG", { day: "numeric", month: "short", year: "numeric" })}
                </span>
              </div>
              <div>
                <span className="text-slate-400 block font-semibold">Time</span>
                <span style={{ color: selectedTheme.textForest }} className="font-bold block mt-0.5">{successData.time}</span>
              </div>
            </div>

            <div className="border-t border-dashed border-[#E1DDD0] pt-3 flex items-center justify-between text-xs">
              <span className="text-slate-400 font-semibold">Guests</span>
              <span style={{ color: selectedTheme.textForest }} className="font-extrabold flex items-center gap-1">
                <Users className="w-3.5 h-3.5 text-slate-400" />
                {successData.guests} {successData.guests === 1 ? "Person" : "People"}
              </span>
            </div>
          </div>

          <Link
            href={`/${slug}`}
            style={{ backgroundColor: selectedTheme.buttonBg, color: selectedTheme.buttonText }}
            className="inline-block px-8 py-3.5 rounded-xl text-xs font-bold uppercase tracking-wider hover:opacity-90 transition-all shadow-md cursor-pointer"
          >
            Continue Browsing 🛍️
          </Link>
        </div>
      ) : (
        /* BOOKING FORM */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Intro Text */}
          <div className="lg:col-span-5 space-y-6 lg:sticky lg:top-24">
            <div className="space-y-3">
              <span style={{ color: selectedTheme.accent }} className="text-xs font-bold uppercase tracking-wider block">
                Reserve a Table
              </span>
              <h1 style={{ color: selectedTheme.textForest }} className="font-serif text-4xl md:text-5xl font-bold leading-tight">
                Secure Your Dining Spot
              </h1>
              <p style={{ color: selectedTheme.textMuted }} className="text-xs leading-relaxed">
                Skip the wait and reserve your dining space. Tell us how many guests are arriving, pick your preferred date and time, and leave any requests for our kitchen staff.
              </p>
            </div>

            {/* Quick Guidelines */}
            <div className="space-y-4 text-xs">
              <div className="flex gap-3">
                <div className="w-8 h-8 rounded-lg bg-[#EAA542]/10 flex items-center justify-center text-[#EAA542] shrink-0 mt-0.5">
                  <Clock className="w-4 h-4" />
                </div>
                <div>
                  <span className="font-bold text-slate-800 block">Flexible Dining Hours</span>
                  <span className="text-slate-400 text-[10px]">Enter any preferred time. Our hosts will coordinate slots.</span>
                </div>
              </div>

              <div className="flex gap-3">
                <div className="w-8 h-8 rounded-lg bg-[#EAA542]/10 flex items-center justify-center text-[#EAA542] shrink-0 mt-0.5">
                  <Users className="w-4 h-4" />
                </div>
                <div>
                  <span className="font-bold text-slate-800 block">Table Allocation</span>
                  <span className="text-slate-400 text-[10px]">Our restaurant team will manually match and assign the best available table for your party.</span>
                </div>
              </div>
            </div>
          </div>

          {/* Form Card */}
          <div className="lg:col-span-7">
            <div
              style={{ borderColor: selectedTheme.border, backgroundColor: selectedTheme.cardBg }}
              className="border rounded-[2.5rem] p-8 md:p-10 shadow-lg space-y-6"
            >
              <h3 style={{ color: selectedTheme.textForest }} className="font-serif text-2xl font-bold">
                Table Reservation Form
              </h3>

              {errorMsg && (
                <div className="bg-red-50 border border-red-200 text-red-700 text-xs font-semibold rounded-xl p-3.5 text-center">
                  ⚠️ {errorMsg}
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4">
                {/* Name */}
                <div className="space-y-1">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                    <User className="w-3.5 h-3.5 text-slate-300" /> Full Name
                  </label>
                  <input
                    type="text"
                    name="customerName"
                    required
                    placeholder="John Doe"
                    value={formData.customerName}
                    onChange={handleChange}
                    className="w-full px-4 py-3 bg-white border border-[#E1DDD0] rounded-xl text-xs focus:outline-none focus:border-[#EAA542] text-slate-800"
                  />
                </div>

                {/* Email and Phone */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                      <Mail className="w-3.5 h-3.5 text-slate-300" /> Email Address
                    </label>
                    <input
                      type="email"
                      name="customerEmail"
                      required
                      placeholder="you@example.com"
                      value={formData.customerEmail}
                      onChange={handleChange}
                      className="w-full px-4 py-3 bg-white border border-[#E1DDD0] rounded-xl text-xs focus:outline-none focus:border-[#EAA542] text-slate-800"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                      <Phone className="w-3.5 h-3.5 text-slate-300" /> Phone Number
                    </label>
                    <input
                      type="tel"
                      name="customerPhone"
                      required
                      placeholder="(000) 000-0000"
                      value={formData.customerPhone}
                      onChange={handleChange}
                      className="w-full px-4 py-3 bg-white border border-[#E1DDD0] rounded-xl text-xs focus:outline-none focus:border-[#EAA542] text-slate-800"
                    />
                  </div>
                </div>

                {/* Date, Time, Guests */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5 text-slate-300" /> Date
                    </label>
                    <input
                      type="date"
                      name="date"
                      required
                      min={todayStr}
                      value={formData.date}
                      onChange={handleChange}
                      className="w-full px-4 py-3 bg-white border border-[#E1DDD0] rounded-xl text-xs focus:outline-none focus:border-[#EAA542] text-slate-800"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-slate-300" /> Time
                    </label>
                    <input
                      type="time"
                      name="time"
                      required
                      value={formData.time}
                      onChange={handleChange}
                      className="w-full px-4 py-3 bg-white border border-[#E1DDD0] rounded-xl text-xs focus:outline-none focus:border-[#EAA542] text-slate-800"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                      <Users className="w-3.5 h-3.5 text-slate-300" /> Guests
                    </label>
                    <input
                      type="number"
                      name="guests"
                      required
                      min="1"
                      placeholder="Guests"
                      value={formData.guests}
                      onChange={handleChange}
                      className="w-full px-4 py-3 bg-white border border-[#E1DDD0] rounded-xl text-xs focus:outline-none focus:border-[#EAA542] text-slate-800"
                    />
                  </div>
                </div>

                {/* Special Requests */}
                <div className="space-y-1">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                    <FileText className="w-3.5 h-3.5 text-slate-300" /> Notes / Special Requests
                  </label>
                  <textarea
                    name="notes"
                    placeholder="Allergies, high chair, window seat, special occasion details, etc."
                    value={formData.notes}
                    onChange={handleChange}
                    rows={3}
                    className="w-full px-4 py-3 bg-white border border-[#E1DDD0] rounded-xl text-xs focus:outline-none focus:border-[#EAA542] resize-none text-slate-800"
                  />
                </div>

                {/* Submit Button */}
                <button
                  type="submit"
                  disabled={loading}
                  style={{ backgroundColor: selectedTheme.buttonBg, color: selectedTheme.buttonText }}
                  className="w-full py-4 rounded-xl text-xs font-bold uppercase tracking-wider hover:opacity-90 disabled:opacity-50 transition-all flex items-center justify-center gap-2 shadow-md cursor-pointer mt-4"
                >
                  {loading ? "Submitting Request..." : "Request Reservation ✉️"}
                  {!loading && <ChevronRight className="w-4 h-4" />}
                </button>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
