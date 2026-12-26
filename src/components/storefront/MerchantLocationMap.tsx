"use client";

import React from "react";
import { MapPin, Navigation, Phone, Clock, ExternalLink } from "lucide-react";

export function getGoogleMapsDirectionsUrl(address?: string | null): string {
  const clean = (address || "").trim();
  if (!clean) return "https://www.google.com/maps";
  // Omitting `origin` instructs Google Maps to route automatically from the visitor's current location
  return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(clean)}`;
}

export function getGoogleMapsEmbedUrl(address?: string | null): string {
  const clean = (address || "").trim();
  return `https://maps.google.com/maps?q=${encodeURIComponent(clean)}&t=&z=16&ie=UTF8&iwloc=&output=embed`;
}

interface MerchantLocationMapProps {
  restaurantName: string;
  address?: string;
  phone?: string;
  hoursLabel?: string;
  variant?: "templateone" | "classic";
  accentColor?: string;
  selectedTheme?: {
    cardBg?: string;
    border?: string;
    textForest?: string;
    textMuted?: string;
    buttonBg?: string;
    buttonText?: string;
    accent?: string;
    tagBg?: string;
  };
  compact?: boolean;
}

export default function MerchantLocationMap({
  restaurantName,
  address,
  phone,
  hoursLabel,
  variant = "classic",
  accentColor = "#D71920",
  selectedTheme,
  compact = false,
}: MerchantLocationMapProps) {
  const cleanAddress = (address || "").trim();
  if (!cleanAddress) return null;

  const directionsUrl = getGoogleMapsDirectionsUrl(cleanAddress);
  const embedUrl = getGoogleMapsEmbedUrl(cleanAddress);

  if (variant === "templateone") {
    return (
      <section
        id="location"
        className={`${compact ? "py-10" : "py-20 sm:py-24"} bg-black border-t border-white/10`}
      >
        <div className={compact ? "" : "max-w-7xl mx-auto px-4 sm:px-6 lg:px-8"}>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
            {/* Left: Address & Directions Card */}
            <div className="lg:col-span-5 rounded-3xl bg-white/[0.03] border border-[#F4BC20]/30 p-7 sm:p-9 flex flex-col justify-between gap-6">
              <div className="space-y-4">
                <span className="inline-flex items-center gap-2 text-[11px] font-extrabold uppercase tracking-[0.22em] text-[#F4BC20]">
                  <MapPin className="w-3.5 h-3.5" />
                  <span>Find Our Kitchen</span>
                </span>
                <h2
                  className="text-3xl sm:text-4xl font-bold text-white leading-tight"
                  style={{ fontFamily: '"Playfair Display", Georgia, serif' }}
                >
                  Visit {restaurantName}
                </h2>
                <p className="text-sm text-white/70 leading-relaxed">
                  Tap below to launch Google Maps turn-by-turn directions directly from your current location to our door.
                </p>

                <div className="space-y-3.5 pt-2 text-sm">
                  <a
                    href={directionsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-start gap-3 p-3.5 rounded-2xl bg-black/70 border border-white/10 hover:border-[#F4BC20]/60 transition-colors group"
                  >
                    <MapPin
                      className="w-5 h-5 mt-0.5 shrink-0"
                      style={{ color: accentColor }}
                    />
                    <div className="min-w-0">
                      <span className="block text-[10px] font-bold uppercase tracking-widest text-[#F4BC20]">
                        Shop Address
                      </span>
                      <span className="text-white font-semibold group-hover:text-[#F4BC20] transition-colors">
                        {cleanAddress}
                      </span>
                    </div>
                  </a>

                  {hoursLabel && (
                    <div className="flex items-center gap-3 px-3.5 py-2.5 rounded-2xl bg-black/40 border border-white/10 text-white/80">
                      <Clock className="w-4 h-4 text-[#F4BC20] shrink-0" />
                      <span className="text-xs sm:text-sm font-medium">{hoursLabel}</span>
                    </div>
                  )}

                  {phone && (
                    <a
                      href={`tel:${phone}`}
                      className="flex items-center gap-3 px-3.5 py-2.5 rounded-2xl bg-black/40 border border-white/10 hover:border-[#F4BC20]/50 text-white/80 hover:text-[#F4BC20] transition-colors"
                    >
                      <Phone className="w-4 h-4 text-[#F4BC20] shrink-0" />
                      <span className="text-xs sm:text-sm font-semibold">{phone}</span>
                    </a>
                  )}
                </div>
              </div>

              <a
                href={directionsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full inline-flex items-center justify-center gap-2.5 px-6 py-4 rounded-2xl text-white text-xs font-extrabold uppercase tracking-widest hover:opacity-90 transition-all shadow-lg"
                style={{
                  backgroundColor: accentColor,
                  boxShadow: `0 14px 32px -8px ${accentColor}99`,
                }}
              >
                <Navigation className="w-4 h-4" />
                <span>Get Directions on Google Maps</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>

            {/* Right: Interactive Embedded Google Map */}
            <div className="lg:col-span-7 rounded-3xl overflow-hidden border border-[#F4BC20]/35 bg-neutral-950 min-h-[340px] sm:min-h-[420px] relative shadow-[0_24px_70px_rgba(0,0,0,0.85)]">
              <iframe
                title={`${restaurantName} — Location Map`}
                src={embedUrl}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                className="w-full h-full min-h-[340px] sm:min-h-[420px] border-0"
                allowFullScreen
              />
            </div>
          </div>
        </div>
      </section>
    );
  }

  // Classic / Default Theme Variant
  const textPrimary = selectedTheme?.textForest || "#1A3B32";
  const textMuted = selectedTheme?.textMuted || "#7A8A85";
  const cardBg = selectedTheme?.cardBg || "#FFFFFF";
  const borderColor = selectedTheme?.border || "#E1DDD0";
  const buttonBg = selectedTheme?.buttonBg || "#1A3B32";
  const buttonText = selectedTheme?.buttonText || "#FFFFFF";
  const accent = selectedTheme?.accent || "#EAA542";

  return (
    <div
      style={{ backgroundColor: cardBg, borderColor }}
      className="border rounded-[2.5rem] overflow-hidden shadow-sm"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12">
        <div className="lg:col-span-5 p-7 sm:p-9 flex flex-col justify-between gap-6">
          <div className="space-y-3">
            <span
              style={{ color: accent }}
              className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider"
            >
              <MapPin className="w-3.5 h-3.5" />
              Location &amp; Directions
            </span>
            <h3
              style={{ color: textPrimary }}
              className="font-serif text-2xl sm:text-3xl font-bold leading-tight"
            >
              Find {restaurantName}
            </h3>
            <a
              href={directionsUrl}
              target="_blank"
              rel="noopener noreferrer"
              style={{ color: textPrimary }}
              className="block text-sm font-semibold hover:underline"
            >
              {cleanAddress}
            </a>
            <p style={{ color: textMuted }} className="text-xs leading-relaxed">
              Open Google Maps to get step-by-step walking, driving, or transit directions from your current location.
            </p>
          </div>

          <a
            href={directionsUrl}
            target="_blank"
            rel="noopener noreferrer"
            style={{ backgroundColor: buttonBg, color: buttonText }}
            className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-2xl text-xs font-bold uppercase tracking-wider hover:opacity-90 transition-all shadow-sm"
          >
            <Navigation className="w-4 h-4" />
            <span>Get Directions</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>

        <div className="lg:col-span-7 min-h-[300px] sm:min-h-[360px] bg-black/5">
          <iframe
            title={`${restaurantName} — Location Map`}
            src={embedUrl}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            className="w-full h-full min-h-[300px] sm:min-h-[360px] border-0"
            allowFullScreen
          />
        </div>
      </div>
    </div>
  );
}
