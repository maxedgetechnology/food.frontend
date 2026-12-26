"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  MapPin, Phone, Star, ChevronRight, Play, Check, ChevronLeft,
  MessageSquare, Utensils, Mail, CornerDownRight, Plus
} from "lucide-react";
import { useStorefront } from "./StorefrontContext";
import CleanUsersChatPage from "../chat/page";
import TemplateOneHome from "../../components/storefront/templates/templateone/TemplateOneHome";
import MerchantLocationMap, { getGoogleMapsDirectionsUrl } from "../../components/storefront/MerchantLocationMap";

const imgUrl = (img: string) => {
  const PLACEHOLDER_IMAGE = "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='400' height='300' viewBox='0 0 24 24' fill='none' stroke='%23cccccc' stroke-width='1.5' stroke-linecap='round' stroke-linejoin='round'><rect width='24' height='24' rx='2' ry='2' fill='%23f9f9f9'/><rect x='3' y='3' width='18' height='18' rx='2' ry='2'/><circle cx='8.5' cy='8.5' r='1.5'/><polyline points='21 15 16 10 5 21'/></svg>";
  if (!img) return PLACEHOLDER_IMAGE;
  return img.startsWith("http")
    ? img
    : `https://images.unsplash.com/${img}?auto=format&fit=crop&w=600&q=80`;
};

export default function StorefrontHomePage() {
  const params = useParams();
  const rawSlug = typeof params?.slug === "string" ? params.slug : Array.isArray(params?.slug) ? params.slug[0] : "";
  const slugLower = rawSlug.toLowerCase();
  const RESERVED_SLUGS = ["chat", "dashboard", "pos", "support", "login", "onboarding", "site", "api", "design-system", "api-debug", "apply", "features"];

  if (slugLower && RESERVED_SLUGS.includes(slugLower)) {
    if (slugLower === "chat") {
      return <CleanUsersChatPage />;
    }
    if (typeof window !== "undefined") {
      window.location.href = `/${slugLower}`;
    }
    return null;
  }

  const {
    slug,
    config,
    paymentSettings,
    products,
    reviews,
    addToCart,
    selectedTheme,
    setReviewModalOpen,
    currencySymbol
  } = useStorefront();

  const [showVideo, setShowVideo] = useState(false);

  // Local contact form states
  const [contactNameInput, setContactNameInput] = useState("");
  const [contactEmailInput, setContactEmailInput] = useState("");
  const [contactMessageInput, setContactMessageInput] = useState("");
  const [contactSuccess, setContactSuccess] = useState(false);

  if (config?.template === "templateone") {
    return <TemplateOneHome />;
  }

  const restaurantName = paymentSettings?.businessName || config?.metaTitle?.split("|")[0]?.trim() || config?.slug || "Tasty Bites";

  // Dynamic reviews rating calc
  const avgRating = reviews.length > 0
    ? (reviews.reduce((acc, r) => acc + r.rating, 0) / reviews.length).toFixed(1)
    : "4.9";
  const reviewsCount = reviews.length > 0 ? `${reviews.length}` : "2.4k";

  // Filter featured items or take first 3 as highlights
  const featuredCreations = products.filter((p) => p.featured === true);
  const displayHighlightProducts = featuredCreations.length > 0
    ? featuredCreations.slice(0, 3)
    : products.slice(0, 3);

  return (
    <div className="space-y-1">
      {/* --- HERO SECTION --- */}
      <section className="relative min-h-[90vh] pt-12 pb-20 px-6 md:px-16 flex flex-col items-center justify-center text-center overflow-hidden">
        {config?.coverImg && (
          <div className="absolute inset-0 z-0">
            <img 
              src={config.coverImg} 
              alt="Store Cover Wallpaper" 
              className="w-full h-full object-cover" 
            />
            <div 
              className="absolute inset-0"
              style={{
                background: `linear-gradient(to bottom, ${selectedTheme.bg}F2, ${selectedTheme.bg}E6)`
              }}
            />
          </div>
        )}

        <div
          style={{ backgroundColor: selectedTheme.tagBg, borderColor: selectedTheme.border }}
          className="relative z-10 inline-flex items-center gap-2 px-4 py-2 rounded-full border mb-6 shadow-sm animate-fade-in"
        >
          <span style={{ color: selectedTheme.textForest }} className="text-xs font-semibold flex items-center gap-1.5">
            ⭐ Loved by {reviewsCount} customer{reviews.length !== 1 ? "s" : ""} with {avgRating} rating
          </span>
        </div>

        <h1
          style={{ color: selectedTheme.textForest }}
          className="relative z-10 font-serif text-5xl md:text-7xl font-bold tracking-tight max-w-4xl leading-[1.1] mb-8"
        >
          {config?.heroTitle || "Welcome to Food Heaven Where Flavor Meets Excellence!"}
        </h1>

        <p style={{ color: selectedTheme.textMuted }} className="relative z-10 text-sm md:text-base max-w-xl mx-auto mb-10 leading-relaxed">
          {config?.heroSubtitle || "Freshly cooked farm-to-table culinary creations delivered straight to your home."}
        </p>

        <Link
          href={`/${slug}/menu`}
          style={{ backgroundColor: selectedTheme.buttonBg, color: selectedTheme.buttonText }}
          className="relative z-10 px-8 py-3.5 rounded-full text-sm font-bold hover:opacity-90 hover:scale-105 transition-all shadow-lg flex items-center gap-2 mb-12 cursor-pointer"
        >
          View Menu 🍔
        </Link>


      </section>

      {/* --- SECTION 7.5: CUSTOMER REVIEWS FEED --- */}
      <section style={{ borderTopColor: selectedTheme.border }} className="px-6 md:px-16 py-20 border-t">
        <div className="max-w-6xl mx-auto space-y-12">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6">
            <div>
              <span style={{ color: selectedTheme.textForest }} className="text-[10px] font-bold uppercase tracking-wider block mb-1">Feedback & Ratings</span>
              <h2 style={{ color: selectedTheme.textForest }} className="font-serif text-3xl md:text-4xl font-bold">What Our Diners Say</h2>
              <p style={{ color: selectedTheme.textMuted }} className="text-xs max-w-md mt-1">Real reviews and experiences shared by our valued customers.</p>
            </div>
            <button
              onClick={() => setReviewModalOpen(true)}
              style={{ backgroundColor: selectedTheme.buttonBg, color: selectedTheme.buttonText }}
              className="px-6 py-3 rounded-full text-xs font-bold hover:opacity-90 transition-all shadow-md cursor-pointer flex items-center gap-2"
            >
              Write a Review ✍️
            </button>
          </div>

          {reviews.length === 0 ? (
            <div style={{ borderColor: selectedTheme.border }} className="text-center py-16 text-xs border border-dashed rounded-3xl opacity-70">
              <MessageSquare className="w-8 h-8 mx-auto mb-3 opacity-40" />
              No reviews featured yet. Be the first to write one!
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {reviews.slice(0, 3).map((r) => {
                const initials = r.customerName.slice(0, 2).toUpperCase();
                return (
                  <div
                    key={r._id}
                    style={{ backgroundColor: selectedTheme.cardBg, borderColor: selectedTheme.border }}
                    className="border rounded-[2rem] p-6 shadow-sm flex flex-col justify-between gap-4"
                  >
                    <div className="space-y-3">
                      <div className="flex justify-between items-center text-xs">
                        <div className="flex gap-0.5">
                          {[1, 2, 3, 4, 5].map((num) => (
                            <Star
                              key={num}
                              className={`w-3.5 h-3.5 ${num <= r.rating ? "text-amber-500 fill-amber-500" : "text-gray-200"
                                }`}
                            />
                          ))}
                        </div>
                        <span style={{ color: selectedTheme.textMuted }} className="text-[10px] font-semibold">
                          {new Date(r.createdAt).toLocaleDateString("en-NG", { day: "numeric", month: "short", year: "numeric" })}
                        </span>
                      </div>

                      <p style={{ color: selectedTheme.textForest }} className="text-xs italic leading-relaxed">
                        "{r.comment}"
                      </p>
                    </div>

                    <div className="space-y-3 pt-3 border-t border-gray-100">
                      <div className="flex items-center gap-3">
                        <div style={{ backgroundColor: selectedTheme.tagBg, color: selectedTheme.textForest }} className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold">
                          {initials}
                        </div>
                        <div>
                          <span style={{ color: selectedTheme.textForest }} className="text-xs font-bold block">{r.customerName}</span>
                          <span style={{ color: selectedTheme.textMuted }} className="text-[10px]">Verified Diner</span>
                        </div>
                      </div>

                      {r.replyText && (
                        <div style={{ backgroundColor: selectedTheme.tagBg }} className="rounded-2xl p-3 flex gap-2 items-start mt-2">
                          <CornerDownRight className="w-3.5 h-3.5 mt-0.5 shrink-0" style={{ color: selectedTheme.textForest }} />
                          <div className="space-y-0.5">
                            <span style={{ color: selectedTheme.textForest }} className="text-[9px] font-bold uppercase tracking-wider block">Owner's Response</span>
                            <p style={{ color: selectedTheme.textForest }} className="text-[11px] leading-relaxed italic opacity-85">
                              "{r.replyText}"
                            </p>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* --- ABOUT TEASER --- */}
      <section
        style={{ borderTopColor: selectedTheme.border }}
        className="px-6 md:px-16 py-24 border-t max-w-6xl mx-auto scroll-mt-20 text-[#1A3B32]"
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
          <div className="space-y-6">
            <span
              style={{ backgroundColor: selectedTheme.tagBg, color: selectedTheme.textForest }}
              className="inline-block px-3 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider"
            >
              Our Story
            </span>
            <h2 style={{ color: selectedTheme.textForest }} className="font-serif text-3xl md:text-5xl font-bold leading-tight">
              Crafting Exceptional Culinary Moments
            </h2>
            <p style={{ color: selectedTheme.textMuted }} className="text-sm leading-relaxed">
              At <strong className="font-bold text-[#1A3B32]">{restaurantName}</strong>, we believe dining is more than just nourishment – it is a shared story. Every plate represents our chefs' dedication to culinary excellence.
            </p>
            <Link
              href={`/${slug}/about`}
              style={{ color: selectedTheme.accent }}
              className="font-bold text-xs uppercase tracking-wider flex items-center gap-1 hover:underline"
            >
              Read More About Our Story <ChevronRight className="w-4 h-4" />
            </Link>
          </div>

          <div
            style={{ borderColor: selectedTheme.border }}
            className="border rounded-[2.5rem] p-8 md:p-10 bg-white/50 space-y-6 shadow-sm relative overflow-hidden flex flex-col justify-between min-h-[300px]"
          >
            <div className="space-y-4">
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#7A8A85]">Our Philosophy</span>
              <h3 style={{ color: selectedTheme.textForest }} className="font-serif text-2xl font-bold">
                "Cook with passion, serve with pride, share with love."
              </h3>
              <p style={{ color: selectedTheme.textMuted }} className="text-xs leading-relaxed">
                From slow-roasted details to handcrafted dressings, our kitchen treats cooking as a labor of love.
              </p>
            </div>
            <div className="flex items-center gap-4 border-t border-[#E1DDD0] pt-6 mt-6">
              <div className="w-12 h-12 rounded-full bg-[#EAA542]/10 flex items-center justify-center text-[#EAA542] text-lg font-serif font-bold">
                {restaurantName.slice(0, 1)}
              </div>
              <div>
                <span className="block text-xs font-bold text-[#1A3B32]">{restaurantName} Team</span>
                <span className="block text-[10px] text-[#7A8A85]">Local Gastronomy Specialists</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* --- CONTACT SECTION --- */}
      <section
        style={{ borderTopColor: selectedTheme.border }}
        className="px-6 md:px-16 py-24 border-t max-w-6xl mx-auto text-[#1A3B32]"
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
          <div className="space-y-6">
            <span
              style={{ backgroundColor: selectedTheme.tagBg, color: selectedTheme.textForest }}
              className="inline-block px-3 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider"
            >
              Get In Touch
            </span>
            <h2 style={{ color: selectedTheme.textForest }} className="font-serif text-3xl md:text-5xl font-bold leading-tight">
              We'd Love To Hear From You
            </h2>
            <p style={{ color: selectedTheme.textMuted }} className="text-sm leading-relaxed">
              Have questions, feedback, or need help with a custom catering order? Reach out directly using our details.
            </p>

            <div className="space-y-4 pt-4 text-sm">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#EAA542]/10 flex items-center justify-center text-[#EAA542] shrink-0">
                  <Phone className="w-5 h-5" />
                </div>
                <div>
                  <span className="text-[10px] text-[#7A8A85] block font-bold uppercase tracking-wider">Phone</span>
                  <span className="font-bold text-[#1A3B32]">{paymentSettings?.phone || "(000)-123-456"}</span>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#EAA542]/10 flex items-center justify-center text-[#EAA542] shrink-0">
                  <Mail className="w-5 h-5" />
                </div>
                <div>
                  <span className="text-[10px] text-[#7A8A85] block font-bold uppercase tracking-wider">Email Support</span>
                  <span className="font-bold text-[#1A3B32]">{paymentSettings?.email || "hello@tastybites.com"}</span>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#EAA542]/10 flex items-center justify-center text-[#EAA542] shrink-0 mt-0.5">
                  <MapPin className="w-5 h-5" />
                </div>
                <div>
                  <span className="text-[10px] text-[#7A8A85] block font-bold uppercase tracking-wider">Address</span>
                  {paymentSettings?.address ? (
                    <a
                      href={getGoogleMapsDirectionsUrl(paymentSettings.address)}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{ color: selectedTheme.textForest }}
                      className="font-bold hover:underline block"
                    >
                      {paymentSettings.address}
                      <span style={{ color: selectedTheme.accent }} className="block text-[11px] font-bold mt-0.5">
                        Get Directions in Google Maps →
                      </span>
                    </a>
                  ) : (
                    <span className="font-bold text-[#1A3B32]">123 Food Street, Phoenix, AZ 85001</span>
                  )}
                </div>
              </div>
            </div>
          </div>

          <div
            style={{ borderColor: selectedTheme.border }}
            className="border rounded-[2.5rem] p-8 md:p-10 bg-white/50 space-y-6 shadow-sm"
          >
            <h3 style={{ color: selectedTheme.textForest }} className="font-serif text-2xl font-bold">
              Send a Message
            </h3>
            {contactSuccess ? (
              <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-2xl p-4 text-xs font-bold text-center">
                ✨ Thank you! Your message was submitted successfully.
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
                    className="w-full px-4 py-3 bg-white border border-[#E1DDD0] rounded-xl text-xs focus:outline-none focus:border-[#EAA542]"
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
                    className="w-full px-4 py-3 bg-white border border-[#E1DDD0] rounded-xl text-xs focus:outline-none focus:border-[#EAA542]"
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
                    className="w-full px-4 py-3 bg-white border border-[#E1DDD0] rounded-xl text-xs focus:outline-none focus:border-[#EAA542] resize-none"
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
      </section>

      {/* --- INTERACTIVE MERCHANT LOCATION MAP --- */}
      {paymentSettings?.address && (
        <section className="px-6 md:px-16 pb-16 max-w-6xl mx-auto">
          <MerchantLocationMap
            restaurantName={restaurantName}
            address={paymentSettings.address}
            phone={paymentSettings.phone}
            variant="classic"
            selectedTheme={selectedTheme}
          />
        </section>
      )}

      {/* --- CTA BOOKING --- */}
      <section style={{ borderTopColor: selectedTheme.border }} className="px-6 md:px-16 py-20 text-center border-t">
        <div className="max-w-xl mx-auto space-y-6">
          <div
            style={{ backgroundColor: selectedTheme.tagBg, color: selectedTheme.textForest }}
            className="inline-flex items-center justify-center w-12 h-12 rounded-full mb-2"
          >
            <Utensils className="w-6 h-6" />
          </div>
          <h2 style={{ color: selectedTheme.textForest }} className="font-serif text-3xl md:text-5xl font-bold">
            Don't Wait – Order Now!
          </h2>
          <p style={{ color: selectedTheme.textMuted }} className="text-sm leading-relaxed">
            Schedule a time to run through our experience. Nothing like stories of food stories cooked fresh.
          </p>
          <Link
            href={`/${slug}/menu`}
            style={{ backgroundColor: selectedTheme.buttonBg, color: selectedTheme.buttonText }}
            className="inline-flex px-8 py-3.5 rounded-full text-sm font-bold hover:opacity-90 transition-all shadow-lg items-center gap-2 mx-auto cursor-pointer"
          >
            Order Now 🍔
          </Link>
        </div>
      </section>
    </div>
  );
}
