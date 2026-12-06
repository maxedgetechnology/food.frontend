"use client";

import React from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Clock, Flame, Activity, Plus, ShieldAlert, Sparkles, Check } from "lucide-react";
import { useStorefront } from "../../StorefrontContext";

const imgUrl = (img: string) => {
  const PLACEHOLDER_IMAGE = "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='400' height='300' viewBox='0 0 24 24' fill='none' stroke='%23cccccc' stroke-width='1.5' stroke-linecap='round' stroke-linejoin='round'><rect width='24' height='24' rx='2' ry='2' fill='%23f9f9f9'/><rect x='3' y='3' width='18' height='18' rx='2' ry='2'/><circle cx='8.5' cy='8.5' r='1.5'/><polyline points='21 15 16 10 5 21'/></svg>";
  if (!img) return PLACEHOLDER_IMAGE;
  return img.startsWith("http")
    ? img
    : `https://images.unsplash.com/${img}?auto=format&fit=crop&w=600&q=80`;
};

export default function StorefrontProductDetailsPage() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;

  const {
    slug,
    categories,
    products,
    addToCart,
    selectedTheme,
    currencySymbol,
    loading,
    merchantIsPremium
  } = useStorefront();

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen text-bark/50">
        <div className="w-10 h-10 border-4 border-olive border-t-transparent rounded-full animate-spin mb-4" />
        <p className="text-xs font-bold uppercase tracking-widest animate-pulse">Assembling Details...</p>
      </div>
    );
  }

  const product = products.find((p) => p._id === id);

  if (!product) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-bark/50">
        <div className="w-16 h-16 rounded-full bg-red-50 flex items-center justify-center text-red-500 mb-6">
          <ShieldAlert className="w-8 h-8" />
        </div>
        <h2 className="font-serif text-2xl font-bold mb-2">Platter Not Found</h2>
        <p className="text-sm max-w-xs text-center mb-6">The culinary creation you are looking for might have been retired or renamed.</p>
        <Link 
          href={`/${slug}/menu`} 
          className="px-6 py-2.5 rounded-full text-xs font-bold uppercase tracking-wider transition-all hover:scale-105"
          style={{ backgroundColor: selectedTheme.buttonBg, color: selectedTheme.buttonText }}
        >
          Return to Menu
        </Link>
      </div>
    );
  }

  const categoryName = categories.find((c) => c._id === product.categoryId)?.name || "Gourmet Platter";

  // Option Selections State (maps option group index -> choice index array)
  const [selectedChoices, setSelectedChoices] = React.useState<Record<number, number[]>>({});

  React.useEffect(() => {
    if (product && product.options) {
      const initial: Record<number, number[]> = {};
      product.options.forEach((group: any, groupIdx: number) => {
        if (group.required && !group.multiSelect && group.choices.length > 0) {
          initial[groupIdx] = [0]; // default to first option choice
        }
      });
      setSelectedChoices(initial);
    }
  }, [product]);

  const handleSelectChoice = (groupIdx: number, choiceIdx: number, multiSelect: boolean) => {
    setSelectedChoices((prev) => {
      const current = prev[groupIdx] || [];
      if (multiSelect) {
        if (current.includes(choiceIdx)) {
          return {
            ...prev,
            [groupIdx]: current.filter((idx) => idx !== choiceIdx),
          };
        } else {
          return {
            ...prev,
            [groupIdx]: [...current, choiceIdx],
          };
        }
      } else {
        return {
          ...prev,
          [groupIdx]: [choiceIdx],
        };
      }
    });
  };

  let extraPrice = 0;
  if (product && product.options) {
    product.options.forEach((group: any, groupIdx: number) => {
      const selectedIndices = selectedChoices[groupIdx] || [];
      selectedIndices.forEach((choiceIdx) => {
        const choice = group.choices[choiceIdx];
        if (choice) {
          extraPrice += choice.extraPrice || 0;
        }
      });
    });
  }
  const finalUnitPrice = product.price + extraPrice;

  return (
    <div className="min-h-screen pb-24 font-sans">
      
      {/* Top Banner Area with Back button */}
      <div className="max-w-7xl mx-auto px-6 md:px-12 pt-8 pb-4 space-y-4">
        <Link 
          href={`/${slug}/menu`}
          style={{ borderColor: selectedTheme.border, color: selectedTheme.textForest }}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full border text-xs font-bold hover:bg-black/5 hover:-translate-x-1 transition-all shadow-xs"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Gourmet Menu
        </Link>

        {/* Premium Campaigns Banners (New Menu Announcement & Seasonal Specials) */}
        {merchantIsPremium && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 animate-fade-in pt-2">
            {/* New Menu Announcement Banner */}
            <div 
              style={{ backgroundColor: selectedTheme.tagBg, borderColor: selectedTheme.border }}
              className="border rounded-2xl p-4 shadow-xs flex items-center gap-3 relative overflow-hidden"
            >
              <div className="w-10 h-10 rounded-full bg-emerald-50 border border-emerald-100 flex items-center justify-center text-lg flex-shrink-0">
                🆕
              </div>
              <div className="space-y-0.5">
                <span style={{ color: selectedTheme.accent }} className="text-[8px] font-bold uppercase tracking-wider block">New menu release</span>
                <h3 style={{ color: selectedTheme.textForest }} className="font-serif text-xs font-bold">Chef's Fresh Additions</h3>
                <p style={{ color: selectedTheme.textMuted }} className="text-[10px] leading-relaxed opacity-90">
                  Try our newly announced seasonal platters today! Save with code <strong className="font-mono text-emerald-600 bg-white border border-emerald-100 px-1 py-0.25 rounded text-[9px]">NEWITEMS</strong>.
                </p>
              </div>
            </div>

            {/* Seasonal Promotion Banner */}
            <div 
              style={{ backgroundColor: selectedTheme.cardBg, borderColor: selectedTheme.border }}
              className="border rounded-2xl p-4 shadow-xs flex items-center gap-3 relative overflow-hidden"
            >
              <div className="w-10 h-10 rounded-full bg-amber-50 border border-amber-100 flex items-center justify-center text-lg flex-shrink-0">
                🍂
              </div>
              <div className="space-y-0.5">
                <span style={{ color: selectedTheme.accent }} className="text-[8px] font-bold uppercase tracking-wider block">Seasonal specials</span>
                <h3 style={{ color: selectedTheme.textForest }} className="font-serif text-xs font-bold">Fall Gastronomy Festival</h3>
                <p style={{ color: selectedTheme.textMuted }} className="text-[10px] leading-relaxed opacity-90">
                  Enjoy seasonal comfort treats made fresh. Apply code <strong className="font-mono text-[#EAA542] bg-white border border-amber-100 px-1 py-0.25 rounded text-[9px]">SEASONAL</strong> on checkout.
                </p>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Main Split Layout */}
      <div className="max-w-7xl mx-auto px-6 md:px-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16">
          
          {/* LEFT COLUMN: Pinned/Sticky Image Card */}
          <div className="lg:col-span-6">
            <div className="lg:sticky lg:top-24 space-y-6">
              <div 
                style={{ borderColor: selectedTheme.border }}
                className="relative overflow-hidden rounded-[2.5rem] border shadow-xl bg-gray-50 aspect-4/3 lg:aspect-square"
              >
                <img 
                  src={imgUrl(product.img)} 
                  alt={product.name}
                  className="w-full h-full object-cover hover:scale-102 transition-transform duration-700"
                />
                
                {/* Floating Indicators */}
                {product.featured && (
                  <div 
                    style={{ backgroundColor: selectedTheme.accent }}
                    className="absolute top-6 left-6 inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-[10px] font-extrabold tracking-widest uppercase text-white shadow-lg animate-pulse"
                  >
                    <Sparkles className="w-3.5 h-3.5" /> Chef Recommendation
                  </div>
                )}

                {product.available === false && (
                  <div className="absolute inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center">
                    <span className="bg-red-600 text-white text-xs font-bold uppercase tracking-widest px-6 py-3 rounded-full shadow-lg">
                      Sold Out Today
                    </span>
                  </div>
                )}
              </div>

              {/* Quick Info Badges Below Image */}
              <div className="grid grid-cols-3 gap-3">
                <div 
                  style={{ backgroundColor: selectedTheme.tagBg, borderColor: selectedTheme.border }}
                  className="border rounded-2xl p-4 text-center space-y-1"
                >
                  <span style={{ color: selectedTheme.textMuted }} className="text-[10px] font-bold uppercase tracking-wider block">Prep Time</span>
                  <span style={{ color: selectedTheme.textForest }} className="text-sm font-extrabold">{product.prep || "20"} Mins</span>
                </div>
                <div 
                  style={{ backgroundColor: selectedTheme.tagBg, borderColor: selectedTheme.border }}
                  className="border rounded-2xl p-4 text-center space-y-1"
                >
                  <span style={{ color: selectedTheme.textMuted }} className="text-[10px] font-bold uppercase tracking-wider block">Spice Level</span>
                  <span style={{ color: selectedTheme.textForest }} className="text-sm font-extrabold capitalize">{product.spiceLevel || "None"}</span>
                </div>
                <div 
                  style={{ backgroundColor: selectedTheme.tagBg, borderColor: selectedTheme.border }}
                  className="border rounded-2xl p-4 text-center space-y-1"
                >
                  <span style={{ color: selectedTheme.textMuted }} className="text-[10px] font-bold uppercase tracking-wider block">Serving Size</span>
                  <span style={{ color: selectedTheme.textForest }} className="text-sm font-extrabold truncate">{product.servingSize || "1 Portion"}</span>
                </div>
              </div>
            </div>
          </div>

          {/* RIGHT COLUMN: Details & Action Flow */}
          <div className="lg:col-span-6 space-y-8">
            
            {/* Header info */}
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <span 
                  style={{ color: selectedTheme.accent, borderColor: `${selectedTheme.accent}40` }}
                  className="text-[10px] font-extrabold uppercase tracking-widest border px-3 py-1 rounded-full bg-orange-50/10"
                >
                  {categoryName}
                </span>
                {product.available !== false && (
                  <span className="text-[10px] font-extrabold text-emerald-600 uppercase tracking-widest flex items-center gap-1">
                    <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-ping" /> Freshly Available
                  </span>
                )}
              </div>

              <h1 
                style={{ color: selectedTheme.textForest }}
                className="font-serif text-4xl md:text-5xl font-extrabold tracking-tight leading-tight"
              >
                {product.name}
              </h1>

              <div className="flex items-baseline gap-2">
                <span style={{ color: selectedTheme.textForest }} className="text-3xl font-extrabold">
                  {currencySymbol}{product.price.toFixed(2)}
                </span>
                <span style={{ color: selectedTheme.textMuted }} className="text-xs">excl. local delivery fee</span>
              </div>
            </div>

            {/* Description Card */}
            <div 
              style={{ backgroundColor: selectedTheme.cardBg, borderColor: selectedTheme.border }}
              className="border rounded-3xl p-6 md:p-8 space-y-4 shadow-sm"
            >
              <h3 style={{ color: selectedTheme.textForest }} className="font-serif text-lg font-bold">Culinary Profile</h3>
              <p style={{ color: selectedTheme.textMuted }} className="text-sm leading-relaxed whitespace-pre-line">
                {product.desc || "Prepared fresh using locally sourced premium kitchen ingredients."}
              </p>
            </div>

            {/* Dietary & Spice details */}
            {(((product.dietaryLabels?.length ?? 0) > 0) || (product.spiceLevel && product.spiceLevel !== "None")) && (
              <div className="space-y-3">
                <h4 style={{ color: selectedTheme.textForest }} className="text-xs font-extrabold uppercase tracking-wider">Dietary Preferences</h4>
                <div className="flex flex-wrap gap-2 items-center">
                  
                  {/* Spice indicator */}
                  {product.spiceLevel && product.spiceLevel !== "None" && (
                    <div className="inline-flex items-center gap-1.5 bg-orange-50 border border-orange-200/50 px-3.5 py-1.5 rounded-full shadow-xs">
                      <div className="flex">
                        {Array.from({ length: 
                          product.spiceLevel === "Mild" ? 1 :
                          product.spiceLevel === "Medium" ? 2 :
                          product.spiceLevel === "Hot" ? 3 : 4
                        }).map((_, i) => (
                          <Flame key={i} className="w-3.5 h-3.5 fill-orange-500 text-orange-500" />
                        ))}
                      </div>
                      <span className="text-[10px] font-extrabold text-orange-700 capitalize">{product.spiceLevel} Heat</span>
                    </div>
                  )}

                  {/* Dietary labels */}
                  {product.dietaryLabels?.map((lbl: string, idx: number) => (
                    <span 
                      key={idx}
                      style={{ backgroundColor: selectedTheme.tagBg, color: selectedTheme.textForest, borderColor: selectedTheme.border }}
                      className="inline-flex items-center gap-1 text-[10px] font-bold border px-3.5 py-1.5 rounded-full shadow-xs"
                    >
                      <Check className="w-3 h-3 text-emerald-600" /> {lbl}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Allergen Warning Banner */}
            {product.allergens && product.allergens.length > 0 && (
              <div className="bg-red-50/60 border border-red-200/60 rounded-3xl p-6 flex items-start gap-4">
                <div className="bg-red-100 text-red-700 p-2.5 rounded-2xl flex-shrink-0">
                  <ShieldAlert className="w-5 h-5" />
                </div>
                <div className="space-y-1">
                  <h4 className="text-xs font-extrabold text-red-800 uppercase tracking-wider">Food Allergen Warning</h4>
                  <p className="text-xs font-medium text-red-700/90 leading-relaxed">
                    This recipe contains: <span className="font-extrabold underline">{product.allergens.join(", ")}</span>. Please notify our kitchen on checkout if you have any severe hypersensitivity or food intolerances.
                  </p>
                </div>
              </div>
            )}

            {/* Ingredients Section */}
            {product.ingredients && product.ingredients.length > 0 && (
              <div className="space-y-3">
                <h4 style={{ color: selectedTheme.textForest }} className="text-xs font-extrabold uppercase tracking-wider">Premium Ingredients</h4>
                <div className="flex flex-wrap gap-2">
                  {product.ingredients.map((ing: string, idx: number) => (
                    <span 
                      key={idx}
                      style={{ borderColor: selectedTheme.border, color: selectedTheme.textMuted }}
                      className="text-xs font-semibold border px-3.5 py-2 rounded-2xl bg-white/50 hover:bg-white transition-colors"
                    >
                      {ing}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Nutrition Facts Label */}
            {product.nutritionalInfo && (
              <div className="space-y-4 border-t border-dashed pt-8">
                <h4 style={{ color: selectedTheme.textForest }} className="text-xs font-extrabold uppercase tracking-wider flex items-center gap-2">
                  <Activity className="w-4 h-4" /> FDA Style Nutrition Information
                </h4>
                
                <div 
                  style={{ borderColor: selectedTheme.border }}
                  className="border-2 p-6 bg-white font-mono text-xs text-black max-w-md rounded-none shadow-md"
                >
                  <div className="flex justify-between border-b-8 border-black pb-1 font-serif text-3xl font-extrabold uppercase tracking-tighter leading-none">
                    <span>Nutrition Facts</span>
                  </div>
                  
                  <div className="flex justify-between border-b border-black py-1 font-sans text-xs">
                    <span>Serving Size</span>
                    <span className="font-extrabold">{product.nutritionalInfo.servingSize || product.servingSize || "1 serving"}</span>
                  </div>
                  
                  <div className="flex justify-between items-end border-b-4 border-black py-1.5 font-sans text-sm">
                    <span className="font-bold">Amount Per Serving</span>
                  </div>

                  <div className="flex justify-between items-baseline border-b-2 border-black py-1 text-lg font-bold">
                    <span>Calories</span>
                    <span className="text-2xl font-extrabold">{product.nutritionalInfo.calories || 0}</span>
                  </div>

                  <div className="grid grid-cols-2 gap-x-6 gap-y-1.5 mt-3 font-semibold text-[11px] leading-tight">
                    <div className="flex justify-between border-b border-gray-200 pb-1">
                      <span>Total Fat</span>
                      <span className="font-extrabold">{product.nutritionalInfo.fat || "0g"}</span>
                    </div>
                    <div className="flex justify-between border-b border-gray-200 pb-1">
                      <span>Sugars</span>
                      <span className="font-extrabold">{product.nutritionalInfo.sugar || "0g"}</span>
                    </div>
                    <div className="flex justify-between border-b border-gray-200 pb-1">
                      <span>Sodium</span>
                      <span className="font-extrabold">{product.nutritionalInfo.sodium || "0mg"}</span>
                    </div>
                    <div className="flex justify-between border-b border-gray-200 pb-1">
                      <span>Carbs</span>
                      <span className="font-extrabold">{product.nutritionalInfo.carbs || "0g"}</span>
                    </div>
                    <div className="flex justify-between border-b border-gray-200 pb-1">
                      <span>Fiber</span>
                      <span className="font-extrabold">{product.nutritionalInfo.fiber || "0g"}</span>
                    </div>
                    <div className="flex justify-between border-b border-gray-200 pb-1">
                      <span>Protein</span>
                      <span className="font-extrabold">{product.nutritionalInfo.protein || "0g"}</span>
                    </div>
                  </div>
                  
                  <p className="text-[8px] leading-relaxed text-gray-500 mt-4 font-sans font-medium italic">
                    * The % Daily Value (DV) tells you how much a nutrient in a serving of food contributes to a daily diet. 2,000 calories a day is used for general nutrition advice.
                  </p>
                </div>
              </div>
            )}

            {/* Custom Options and Add-ons */}
            {product.options && product.options.length > 0 && (
              <div className="space-y-6 border-t border-dashed pt-8">
                <h4 style={{ color: selectedTheme.textForest }} className="text-xs font-extrabold uppercase tracking-wider">
                  Customize Your Meal
                </h4>
                <div className="space-y-5">
                  {product.options.map((group: any, groupIdx: number) => {
                    const selectedIndices = selectedChoices[groupIdx] || [];
                    return (
                      <div 
                        key={groupIdx} 
                        style={{ backgroundColor: selectedTheme.cardBg, borderColor: selectedTheme.border }}
                        className="border rounded-3xl p-5 space-y-3"
                      >
                        <div className="flex justify-between items-baseline">
                          <span style={{ color: selectedTheme.textForest }} className="text-xs font-extrabold uppercase tracking-wider block">
                            {group.name}
                          </span>
                          <span className="text-[10px] font-bold uppercase tracking-wider">
                            {group.required ? (
                              <span className="text-red-500 font-extrabold">(Required)</span>
                            ) : (
                              <span style={{ color: selectedTheme.textMuted }}>(Optional)</span>
                            )}
                          </span>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          {group.choices.map((choice: any, choiceIdx: number) => {
                            const isSelected = selectedIndices.includes(choiceIdx);
                            return (
                              <button
                                key={choiceIdx}
                                type="button"
                                onClick={() => handleSelectChoice(groupIdx, choiceIdx, group.multiSelect)}
                                style={{
                                  borderColor: isSelected ? selectedTheme.accent : selectedTheme.border,
                                }}
                                className={`w-full flex items-center justify-between p-3.5 rounded-2xl border text-left transition-all ${
                                  isSelected ? "bg-white/80 shadow-xs" : "hover:bg-white/40"
                                }`}
                              >
                                <div className="flex items-center gap-3">
                                  <div 
                                    style={{
                                      borderColor: isSelected ? selectedTheme.accent : "#C7C2B4",
                                      backgroundColor: isSelected ? selectedTheme.accent : "transparent"
                                    }}
                                    className={`w-4 h-4 flex items-center justify-center shrink-0 border ${
                                      group.multiSelect ? "rounded" : "rounded-full"
                                    }`}
                                  >
                                    {isSelected && <Check className="w-2.5 h-2.5 text-white stroke-[3px]" />}
                                  </div>
                                  <span style={{ color: selectedTheme.textForest }} className="text-xs font-bold">
                                    {choice.name}
                                  </span>
                                </div>
                                {choice.extraPrice > 0 && (
                                  <span style={{ color: selectedTheme.accent }} className="text-xs font-extrabold">
                                    +{currencySymbol}{choice.extraPrice.toFixed(2)}
                                  </span>
                                )}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Sticky/Fixed-style Checkout Action Bar */}
            <div className="border-t border-gray-100 pt-8">
              <button
                disabled={product.available === false}
                onClick={() => {
                  // Check required option groups
                  if (product.options) {
                    for (let i = 0; i < product.options.length; i++) {
                      const group = product.options[i];
                      const selected = selectedChoices[i] || [];
                      if (group.required && selected.length === 0) {
                        alert(`Please select an option for: ${group.name}`);
                        return;
                      }
                    }
                  }

                  // Build selected options descriptions list
                  const selectedOptionsList: string[] = [];
                  if (product.options) {
                    product.options.forEach((group: any, groupIdx: number) => {
                      const selected = selectedChoices[groupIdx] || [];
                      selected.forEach((choiceIdx) => {
                        const choice = group.choices[choiceIdx];
                        if (choice) {
                          const priceSuffix = choice.extraPrice > 0 ? ` (+${currencySymbol}${choice.extraPrice.toFixed(2)})` : "";
                          selectedOptionsList.push(`${group.name}: ${choice.name}${priceSuffix}`);
                        }
                      });
                    });
                  }

                  addToCart({
                    ...product,
                    selectedOptions: selectedOptionsList,
                    priceOverride: finalUnitPrice,
                  });
                  router.push(`/${slug}/menu`);
                }}
                style={{ backgroundColor: selectedTheme.buttonBg, color: selectedTheme.buttonText }}
                className="w-full py-4.5 rounded-full text-sm font-bold uppercase tracking-wider hover:opacity-90 hover:scale-[1.01] active:scale-99 transition-all shadow-lg flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Plus className="w-5 h-5" /> Add to Order Cart — {currencySymbol}{finalUnitPrice.toFixed(2)}
              </button>
            </div>

          </div>

        </div>
      </div>
    </div>
  );
}
