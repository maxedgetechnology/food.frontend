"use client";

import React from "react";
import { Utensils, Star, Heart, Award } from "lucide-react";
import { useStorefront } from "../StorefrontContext";

export default function StorefrontAboutPage() {
  const { config, paymentSettings, reviews, selectedTheme } = useStorefront();

  const restaurantName = paymentSettings?.businessName || config?.metaTitle?.split("|")[0]?.trim() || config?.slug || "Tasty Bites";

  const avgRating = reviews.length > 0
    ? (reviews.reduce((acc, r) => acc + r.rating, 0) / reviews.length).toFixed(1)
    : "4.9";

  return (
    <div style={{ color: selectedTheme.textForest }} className="py-12 max-w-6xl mx-auto px-6 md:px-16 space-y-16">
      {/* Header Banner */}
      <div className="text-center space-y-4">
        <span style={{ color: selectedTheme.accent }} className="text-sm font-bold uppercase tracking-wider block">
          Our Heritage & Passion
        </span>
        <h1 style={{ color: selectedTheme.textForest }} className="font-serif text-4xl md:text-6xl font-bold leading-tight">
          About {restaurantName}
        </h1>
        <p style={{ color: selectedTheme.textMuted }} className="text-sm max-w-lg mx-auto leading-relaxed">
          Crafting exceptional culinary moments through locally-sourced farm fresh ingredients and expert craftsmanship.
        </p>
      </div>

      {/* Main Story Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
        <div className="space-y-6">
          <h2 style={{ color: selectedTheme.textForest }} className="font-serif text-3xl font-bold leading-tight">
            How We Started Our Culinary Journey
          </h2>
          <p style={{ color: selectedTheme.textMuted }} className="text-sm leading-relaxed">
            At <strong className="font-bold">{restaurantName}</strong>, dining is more than just nourishment – it is a shared story. Every plate represents our chefs' dedication to culinary excellence, combining traditional flavor profiles with modern cooking styling.
          </p>
          <p style={{ color: selectedTheme.textMuted }} className="text-sm leading-relaxed">
            We started with a simple belief: that everyone deserves access to high-quality, gourmet meals prepped with passion and care. By sourcing our fresh ingredients daily from premium local farms, we guarantee every bite is as vibrant and flavorful as nature intended.
          </p>

          <div className="grid grid-cols-2 gap-6 pt-4">
            <div style={{ borderColor: selectedTheme.border }} className="border-l-4 pl-4 space-y-1">
              <span className="block text-2xl font-serif font-bold text-[#EAA542]">100%</span>
              <span className="text-[10px] uppercase font-bold text-[#7A8A85] tracking-wider block">Fresh Ingredients</span>
            </div>
            <div style={{ borderColor: selectedTheme.border }} className="border-l-4 pl-4 space-y-1">
              <span className="block text-2xl font-serif font-bold text-[#EAA542]">{avgRating} / 5</span>
              <span className="text-[10px] uppercase font-bold text-[#7A8A85] tracking-wider block">Customer Rating</span>
            </div>
          </div>
        </div>

        {/* Visual Showcase Box */}
        <div style={{ backgroundColor: selectedTheme.cardBg, borderColor: selectedTheme.border }} className="border rounded-[2.5rem] p-8 md:p-10 space-y-6 shadow-xs relative overflow-hidden flex flex-col justify-between min-h-[350px]">
          <div className="space-y-4">
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#7A8A85] block">Our Philosophy</span>
            <h3 style={{ color: selectedTheme.textForest }} className="font-serif text-2xl font-bold italic leading-relaxed">
              "Cook with passion, serve with pride, share with love."
            </h3>
            <p style={{ color: selectedTheme.textMuted }} className="text-xs leading-relaxed">
              From slow-roasted details to handcrafted dressings, our kitchen treats cooking as a labor of love. We take care of the details so you can take care of the dining.
            </p>
          </div>
          <div className="flex items-center gap-4 border-t border-[#E1DDD0] pt-6 mt-6">
            <div className="w-12 h-12 rounded-full bg-[#EAA542]/10 flex items-center justify-center text-[#EAA542] text-lg font-serif font-bold">
              {restaurantName.slice(0, 1)}
            </div>
            <div>
              <span style={{ color: selectedTheme.textForest }} className="block text-xs font-bold">{restaurantName} Culinary Team</span>
              <span className="block text-[10px] text-[#7A8A85]">Local Gastronomy Specialists</span>
            </div>
          </div>
        </div>
      </div>

      {/* Core Values Section */}
      <div className="space-y-12">
        <h2 style={{ color: selectedTheme.textForest }} className="font-serif text-3xl font-bold text-center">
          Our Four Pillars of Service
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[
            {
              title: "Premium Sourcing",
              desc: "100% organic farm fresh elements collected from local micro-farms.",
              icon: <Utensils className="w-5 h-5" />
            },
            {
              title: "Expert Craftsmanship",
              desc: "Gourmet dishes created by award winning master chefs.",
              icon: <Award className="w-5 h-5" />
            },
            {
              title: "Speedy Delivery",
              desc: "Carefully packaged hot fulfillment right to your doorstep in 30 minutes.",
              icon: <Heart className="w-5 h-5" />
            },
            {
              title: "Loved by Diners",
              desc: "Consistent 5-star ratings and loyal repeating community of food lovers.",
              icon: <Star className="w-5 h-5" />
            }
          ].map((val, idx) => (
            <div
              key={idx}
              style={{ backgroundColor: selectedTheme.cardBg, borderColor: selectedTheme.border }}
              className="p-8 border rounded-[2rem] shadow-xs flex flex-col justify-between gap-4"
            >
              <div
                style={{ backgroundColor: selectedTheme.tagBg, color: selectedTheme.textForest }}
                className="w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0"
              >
                {val.icon}
              </div>
              <div className="space-y-1.5 mt-4">
                <h3 style={{ color: selectedTheme.textForest }} className="font-serif text-lg font-bold">{val.title}</h3>
                <p style={{ color: selectedTheme.textMuted }} className="text-xs leading-relaxed">{val.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
