"use client";

import React, { useState } from "react";
import { Phone, Mail, MapPin, Clock, Navigation } from "lucide-react";
import { useStorefront } from "../StorefrontContext";
import MerchantLocationMap, { getGoogleMapsDirectionsUrl } from "../../../components/storefront/MerchantLocationMap";

export default function StorefrontContactPage() {
  const { config, paymentSettings, selectedTheme } = useStorefront();
  const restaurantName =
    paymentSettings?.businessName ||
    config?.metaTitle?.split("|")[0]?.trim() ||
    config?.slug ||
    "Our Kitchen";
  const isTemplateOne = config?.template === "templateone";

  // Local contact form states
  const [contactNameInput, setContactNameInput] = useState("");
  const [contactEmailInput, setContactEmailInput] = useState("");
  const [contactMessageInput, setContactMessageInput] = useState("");
  const [contactSuccess, setContactSuccess] = useState(false);

  return (
    <div style={{ color: selectedTheme.textForest }} className="py-12 max-w-6xl mx-auto px-6 md:px-16 space-y-16">
      {/* Header Banner */}
      <div className="text-center space-y-4">
        <span style={{ color: selectedTheme.accent }} className="text-sm font-bold uppercase tracking-wider block">
          Get in Touch
        </span>
        <h1 style={{ color: selectedTheme.textForest }} className="font-serif text-4xl md:text-6xl font-bold leading-tight">
          We'd Love To Hear From You
        </h1>
        <p style={{ color: selectedTheme.textMuted }} className="text-sm max-w-md mx-auto leading-relaxed">
          Reach out for catering orders, group bookings, or custom inquiries.
        </p>
      </div>

      {/* Main Form & Details Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
        {/* Contact details */}
        <div className="space-y-8">
          <div className="space-y-4">
            <h2 style={{ color: selectedTheme.textForest }} className="font-serif text-2xl font-bold">
              Contact Information
            </h2>
            <p style={{ color: selectedTheme.textMuted }} className="text-sm leading-relaxed">
              Have questions, feedback, or need help? Reach out directly using our details, or leave us a message.
            </p>
          </div>

          <div className="space-y-5 text-sm">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#EAA542]/10 flex items-center justify-center text-[#EAA542] shrink-0">
                <Phone className="w-5 h-5" />
              </div>
              <div>
                <span style={{ color: selectedTheme.textMuted }} className="text-[10px] block font-bold uppercase tracking-wider">Phone</span>
                <span style={{ color: selectedTheme.textForest }} className="font-bold">{paymentSettings?.phone || "(000)-123-456"}</span>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#EAA542]/10 flex items-center justify-center text-[#EAA542] shrink-0">
                <Mail className="w-5 h-5" />
              </div>
              <div>
                <span style={{ color: selectedTheme.textMuted }} className="text-[10px] block font-bold uppercase tracking-wider">Email Support</span>
                <span style={{ color: selectedTheme.textForest }} className="font-bold">{paymentSettings?.email || "hello@tastybites.com"}</span>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#EAA542]/10 flex items-center justify-center text-[#EAA542] shrink-0 mt-0.5">
                <MapPin className="w-5 h-5" />
              </div>
              <div>
                <span style={{ color: selectedTheme.textMuted }} className="text-[10px] block font-bold uppercase tracking-wider">Address</span>
                {paymentSettings?.address ? (
                  <a
                    href={getGoogleMapsDirectionsUrl(paymentSettings.address)}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{ color: selectedTheme.textForest }}
                    className="font-bold hover:underline block"
                    title="Get directions from your current location in Google Maps"
                  >
                    <span>{paymentSettings.address}</span>
                    <span
                      style={{ color: selectedTheme.accent }}
                      className="inline-flex items-center gap-1 text-[11px] font-bold mt-1"
                    >
                      <Navigation className="w-3 h-3" />
                      Get Directions on Google Maps →
                    </span>
                  </a>
                ) : (
                  <span style={{ color: selectedTheme.textForest }} className="font-bold">123 Food Street, Phoenix, AZ 85001</span>
                )}
              </div>
            </div>

            <div style={{ borderColor: selectedTheme.border }} className="flex items-start gap-3 border-t pt-5">
              <div className="w-10 h-10 rounded-xl bg-[#EAA542]/10 flex items-center justify-center text-[#EAA542] shrink-0 mt-0.5">
                <Clock className="w-5 h-5" />
              </div>
              <div>
                <span style={{ color: selectedTheme.textMuted }} className="text-[10px] block font-bold uppercase tracking-wider">Opening Hours</span>
                <span style={{ color: selectedTheme.textForest }} className="font-bold block">Monday - Friday: 08:00 AM - 10:00 PM</span>
                <span style={{ color: selectedTheme.textForest }} className="font-bold block">Saturday - Sunday: 10:00 AM - 11:00 PM</span>
              </div>
            </div>
          </div>
        </div>

        {/* Contact Message Form */}
        <div
          style={{ backgroundColor: selectedTheme.cardBg, borderColor: selectedTheme.border }}
          className="border rounded-[2.5rem] p-8 md:p-10 space-y-6 shadow-xs"
        >
          <h3 style={{ color: selectedTheme.textForest }} className="font-serif text-2xl font-bold">
            Send a Message
          </h3>
          {contactSuccess ? (
            <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-2xl p-4 text-xs font-bold text-center">
              ✨ Thank you! Your message was submitted successfully. We will get back to you shortly.
            </div>
          ) : (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                setContactSuccess(true);
                setContactNameInput("");
                setContactEmailInput("");
                setContactMessageInput("");
                setTimeout(() => setContactSuccess(false), 5000);
              }}
              className="space-y-4"
            >
              <div className="space-y-1">
                <label className="text-[10px] font-bold uppercase tracking-wider text-[#7A8A85]">Your Name</label>
                <input
                  type="text"
                  required
                  placeholder="Name"
                  value={contactNameInput}
                  onChange={(e) => setContactNameInput(e.target.value)}
                  className="w-full px-4 py-3 bg-white border border-[#E1DDD0] rounded-xl text-xs focus:outline-none focus:border-[#EAA542] text-[#1A3B32]"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-bold uppercase tracking-wider text-[#7A8A85]">Your Email</label>
                <input
                  type="email"
                  required
                  placeholder="you@example.com"
                  value={contactEmailInput}
                  onChange={(e) => setContactEmailInput(e.target.value)}
                  className="w-full px-4 py-3 bg-white border border-[#E1DDD0] rounded-xl text-xs focus:outline-none focus:border-[#EAA542] text-[#1A3B32]"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-bold uppercase tracking-wider text-[#7A8A85]">Message</label>
                <textarea
                  required
                  placeholder="How can we help you?"
                  rows={4}
                  value={contactMessageInput}
                  onChange={(e) => setContactMessageInput(e.target.value)}
                  className="w-full px-4 py-3 bg-white border border-[#E1DDD0] rounded-xl text-xs focus:outline-none focus:border-[#EAA542] resize-none text-[#1A3B32]"
                />
              </div>
              <button
                type="submit"
                style={{ backgroundColor: selectedTheme.buttonBg, color: selectedTheme.buttonText }}
                className="w-full py-3.5 rounded-xl text-xs font-bold hover:opacity-90 transition-all uppercase tracking-wider shadow-sm cursor-pointer"
              >
                Send Message ✉️
              </button>
            </form>
          )}
        </div>
      </div>

      {/* Interactive Storefront Location Map */}
      {paymentSettings?.address && (
        <MerchantLocationMap
          restaurantName={restaurantName}
          address={paymentSettings.address}
          phone={paymentSettings.phone}
          variant={isTemplateOne ? "templateone" : "classic"}
          accentColor={config?.primaryColor || "#D71920"}
          selectedTheme={selectedTheme}
          compact
        />
      )}
    </div>
  );
}
