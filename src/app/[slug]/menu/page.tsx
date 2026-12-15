"use client";

import React, { useState, Suspense } from "react";
import { useRouter } from "next/navigation";
import { Search, Utensils, Plus } from "lucide-react";
import { useStorefront } from "../StorefrontContext";
import TemplateOneMenu from "../../../components/storefront/templates/templateone/TemplateOneMenu";

const imgUrl = (img: string) => {
  const PLACEHOLDER_IMAGE = "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='400' height='300' viewBox='0 0 24 24' fill='none' stroke='%23cccccc' stroke-width='1.5' stroke-linecap='round' stroke-linejoin='round'><rect width='24' height='24' rx='2' ry='2' fill='%23f9f9f9'/><rect x='3' y='3' width='18' height='18' rx='2' ry='2'/><circle cx='8.5' cy='8.5' r='1.5'/><polyline points='21 15 16 10 5 21'/></svg>";
  if (!img) return PLACEHOLDER_IMAGE;
  return img.startsWith("http")
    ? img
    : `https://images.unsplash.com/${img}?auto=format&fit=crop&w=600&q=80`;
};

export default function StorefrontMenuPage() {
  const router = useRouter();
  const {
    slug,
    config,
    categories,
    products,
    addToCart,
    selectedTheme,
    currencySymbol,
    merchantIsPremium
  } = useStorefront();

  const [activeCategory, setActiveCategory] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");

  if (config?.template === "templateone") {
    return (
      <Suspense fallback={<div className="min-h-screen bg-black" />}>
        <TemplateOneMenu />
      </Suspense>
    );
  }

  // Filtering logic
  const filteredProducts = products.filter((prod) => {
    const matchesCategory = activeCategory === "all" || prod.categoryId === activeCategory;
    const matchesSearch = prod.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          (prod.desc && prod.desc.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchesCategory && matchesSearch;
  });

  return (
    <div className="py-12 max-w-6xl mx-auto px-6 md:px-16 space-y-12">
      {/* Title Header */}
      <div className="text-center space-y-4">
        <span style={{ color: selectedTheme.accent }} className="text-sm font-bold uppercase tracking-wider block">
          Freshly Prepared Daily
        </span>
        <h1 style={{ color: selectedTheme.textForest }} className="font-serif text-4xl md:text-6xl font-bold leading-tight">
          Gourmet Selection Menu
        </h1>
        <p style={{ color: selectedTheme.textMuted }} className="text-sm max-w-md mx-auto leading-relaxed">
          Select from our handcrafted range of items, sourced from local farms and cooked fresh to your door.
        </p>
      </div>

      {/* Search & Categories Bar */}
      <div className="flex flex-col md:flex-row justify-between items-center gap-6 border-b border-gray-100 pb-8">
        {/* Categories list */}
        <div className="flex gap-2 flex-wrap justify-center md:justify-start flex-1">
          <button
            onClick={() => setActiveCategory("all")}
            style={{
              backgroundColor: activeCategory === "all" ? selectedTheme.buttonBg : selectedTheme.cardBg,
              color: activeCategory === "all" ? selectedTheme.buttonText : selectedTheme.textForest,
              borderColor: selectedTheme.border
            }}
            className="px-5 py-2.5 rounded-full text-xs font-bold border transition-all duration-200 cursor-pointer shadow-xs"
          >
            All Platters
          </button>
          {categories.map((c) => (
            <button
              key={c._id}
              onClick={() => setActiveCategory(c._id)}
              style={{
                backgroundColor: activeCategory === c._id ? selectedTheme.buttonBg : selectedTheme.cardBg,
                color: activeCategory === c._id ? selectedTheme.buttonText : selectedTheme.textForest,
                borderColor: selectedTheme.border
              }}
              className="px-5 py-2.5 rounded-full text-xs font-bold border transition-all duration-200 cursor-pointer shadow-xs"
            >
              {c.name}
            </button>
          ))}
        </div>

        {/* Search Input Box */}
        <div className="relative w-full md:max-w-xs shrink-0">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search dishes..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-white border border-[#E1DDD0] rounded-full text-xs focus:outline-none focus:border-[#EAA542] text-[#1A3B32] shadow-xs"
          />
        </div>
      </div>

      {/* Premium Campaigns Banners (New Menu Announcement & Seasonal Specials) */}
      {merchantIsPremium && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 animate-fade-in">
          {/* New Menu Announcement Banner */}
          <div 
            style={{ backgroundColor: selectedTheme.tagBg, borderColor: selectedTheme.border }}
            className="border rounded-[2rem] p-6 shadow-xs flex items-center gap-4 relative overflow-hidden"
          >
            <div className="w-12 h-12 rounded-full bg-emerald-50 border border-emerald-100 flex items-center justify-center text-xl flex-shrink-0">
              🆕
            </div>
            <div className="space-y-1">
              <span style={{ color: selectedTheme.accent }} className="text-[9px] font-bold uppercase tracking-wider block">New menu release</span>
              <h3 style={{ color: selectedTheme.textForest }} className="font-serif text-sm font-bold">Chef's Fresh Additions</h3>
              <p style={{ color: selectedTheme.textMuted }} className="text-xs leading-relaxed opacity-90">
                Try our newly announced seasonal platters today! Save with code <strong className="font-mono text-emerald-600 bg-white border border-emerald-100 px-1.5 py-0.5 rounded text-[10px]">NEWITEMS</strong>.
              </p>
            </div>
          </div>

          {/* Seasonal Promotion Banner */}
          <div 
            style={{ backgroundColor: selectedTheme.cardBg, borderColor: selectedTheme.border }}
            className="border rounded-[2rem] p-6 shadow-xs flex items-center gap-4 relative overflow-hidden"
          >
            <div className="w-12 h-12 rounded-full bg-amber-50 border border-amber-100 flex items-center justify-center text-xl flex-shrink-0">
              🍂
            </div>
            <div className="space-y-1">
              <span style={{ color: selectedTheme.accent }} className="text-[9px] font-bold uppercase tracking-wider block">Seasonal specials</span>
              <h3 style={{ color: selectedTheme.textForest }} className="font-serif text-sm font-bold">Fall Gastronomy Festival</h3>
              <p style={{ color: selectedTheme.textMuted }} className="text-xs leading-relaxed opacity-90">
                Enjoy rich seasonal comfort treats made fresh. Apply code <strong className="font-mono text-[#EAA542] bg-white border border-amber-100 px-1.5 py-0.5 rounded text-[10px]">SEASONAL</strong> on checkout.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Grid Content */}
      {filteredProducts.length === 0 ? (
        <div style={{ backgroundColor: selectedTheme.cardBg, borderColor: selectedTheme.border }} className="text-center py-24 rounded-[2rem] border">
          <Utensils style={{ color: `${selectedTheme.textForest}40` }} className="w-12 h-12 mx-auto mb-4" />
          <p style={{ color: selectedTheme.textMuted }} className="font-serif text-lg font-medium">
            No dishes found matching your criteria.
          </p>
          <button
            onClick={() => { setActiveCategory("all"); setSearchQuery(""); }}
            style={{ color: selectedTheme.accent }}
            className="mt-2 text-xs font-bold hover:underline cursor-pointer"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredProducts.map((prod) => (
            <div
              key={prod._id}
              onClick={() => router.push(`/${slug}/menu/${prod._id}`)}
              style={{ backgroundColor: selectedTheme.cardBg, borderColor: selectedTheme.border }}
              className="rounded-3xl overflow-hidden border shadow-xs hover:shadow-xl transition-all duration-300 flex flex-col group cursor-pointer"
            >
              <div className="h-56 overflow-hidden relative">
                <img
                  src={imgUrl(prod.img)}
                  alt={prod.name}
                  className="w-full h-full object-cover group-hover:scale-103 transition-transform duration-500"
                />
                {prod.featured && (
                  <span
                    style={{ backgroundColor: selectedTheme.accent, color: "#FFF" }}
                    className="absolute top-4 left-4 text-[9px] font-bold tracking-widest uppercase px-3 py-1 rounded-full shadow-sm"
                  >
                    Chef Pick
                  </span>
                )}
              </div>
              <div className="p-6 flex flex-col flex-1">
                <h3 style={{ color: selectedTheme.textForest }} className="font-serif text-xl font-bold mb-2 group-hover:opacity-80 transition-opacity">
                  {prod.name}
                </h3>
                <div className="flex items-center justify-between mt-auto">
                  <span style={{ color: selectedTheme.textForest }} className="text-xl font-bold">{currencySymbol}{prod.price.toFixed(2)}</span>
                  <button
                    onClick={(e) => { e.stopPropagation(); addToCart(prod); }}
                    style={{ backgroundColor: selectedTheme.buttonBg, color: selectedTheme.buttonText }}
                    className="px-5 py-2 rounded-full text-xs font-bold hover:opacity-90 transition-opacity flex items-center gap-1.5 cursor-pointer shadow-sm animate-button"
                  >
                    <Plus className="w-3.5 h-3.5" /> Add
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
