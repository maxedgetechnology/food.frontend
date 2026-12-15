"use client";

import React, { useState, useEffect } from "react";
import { 
  Save, Upload, Globe, Eye, Monitor, Smartphone, Loader2, AlertCircle,
  Sparkles, Check, RotateCcw, Flame
} from "lucide-react";
import { TextField } from "@/components/ui/TextField";
import { Button } from "@/components/ui/Button";
import { Snackbar } from "@/components/ui/Snackbar";
import {
  STOREFRONT_TEMPLATES,
  StorefrontTemplateId,
  normalizeTemplateId,
  buildDefaultTemplateOneContent,
} from "@/components/storefront/templates/themeRegistry";

const isImageSrc = (src: string) => {
  if (!src) return false;
  const s = src.trim();
  if (s === "null" || s === "undefined" || s === "") return false;
  return s.startsWith("http://") || s.startsWith("https://") || s.startsWith("data:image/") || s.startsWith("/");
};

const getContrastColor = (hexColor: string) => {
  if (!hexColor || hexColor.length < 6) return "text-white";
  const hex = hexColor.replace("#", "");
  const r = parseInt(hex.substring(0, 2), 16);
  const g = parseInt(hex.substring(2, 4), 16);
  const b = parseInt(hex.substring(4, 6), 16);
  const yiq = (r * 299 + g * 587 + b * 114) / 1000;
  return yiq >= 128 ? "text-neutral-900" : "text-white";
};

type ThemePalette = "classic" | "warm" | "dark";
type PreviewDevice = "mobile" | "desktop";

interface WebsiteConfigState {
  heroTitle: string;
  heroSubtitle: string;
  coverImg: string;
  logoImg: string;
  palette: ThemePalette;
  fontFamily: string;
  subdomain: string;
  customDomain: string;
  metaTitle: string;
  metaDesc: string;
  keywords: string;
  slug: string;
  primaryColor: string;
  pwaAcronym: string;
  template: StorefrontTemplateId;
  themeContent: Record<string, any>;
}

export default function WebsitePage() {
  const [toastOpen, setToastOpen] = useState(false);
  const [toastMsg, setToastMsg] = useState("");
  const [device, setDevice] = useState<PreviewDevice>("mobile");
  
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  // Form states
  const [heroTitle, setHeroTitle] = useState("");
  const [heroSubtitle, setHeroSubtitle] = useState("");
  const [coverImg, setCoverImg] = useState("");
  const [logoImg, setLogoImg] = useState("");
  const [palette, setPalette] = useState<ThemePalette>("classic");
  const [fontFamily, setFontFamily] = useState("Playfair Display");
  const [subdomain, setSubdomain] = useState("");
  const [customDomain, setCustomDomain] = useState("");
  const [metaTitle, setMetaTitle] = useState("");
  const [metaDesc, setMetaDesc] = useState("");
  const [keywords, setKeywords] = useState("");
  const [slug, setSlug] = useState("");
  const [primaryColor, setPrimaryColor] = useState("");
  const [pwaAcronym, setPwaAcronym] = useState("");
  const [template, setTemplate] = useState<StorefrontTemplateId>("classic");
  const [themeContent, setThemeContent] = useState<Record<string, any>>({});

  // Baseline saved configuration to detect unsaved changes
  const [savedConfig, setSavedConfig] = useState<WebsiteConfigState | null>(null);

  // Business Details from Settings Page (for preview & auto-filling template copy)
  const [businessName, setBusinessName] = useState("Le Bistro");
  const [businessAddress, setBusinessAddress] = useState("");
  const [businessPhone, setBusinessPhone] = useState("");
  const [businessOpenTime, setBusinessOpenTime] = useState("");
  const [businessCloseTime, setBusinessCloseTime] = useState("");
  const [verifyingDns, setVerifyingDns] = useState(false);
  const [dnsStatus, setDnsStatus] = useState<{ verified: boolean; message: string } | null>(null);

  const handleVerifyDns = async () => {
    const clean = customDomain.trim();
    if (!clean) {
      setDnsStatus({ verified: false, message: "Enter a custom domain first." });
      return;
    }
    setVerifyingDns(true);
    setDnsStatus(null);
    try {
      const res = await fetch(`/api/website/verify-dns?domain=${encodeURIComponent(clean)}`, {
        headers: getHeaders(),
      });
      const data = await res.json();
      if (data.verified) {
        setDnsStatus({ verified: true, message: `DNS verified for ${clean}!` });
      } else {
        setDnsStatus({
          verified: false,
          message: data.error || "DNS records do not point to My247Food yet.",
        });
      }
    } catch (err: any) {
      setDnsStatus({ verified: false, message: err.message || "DNS verification failed." });
    } finally {
      setVerifyingDns(false);
    }
  };

  const updateThemeField = (field: string, value: any) => {
    setThemeContent((prev) => ({ ...prev, [field]: value }));
  };

  const updateCraftPillar = (index: number, key: "title" | "description", value: string) => {
    setThemeContent((prev) => {
      const defaults = buildDefaultTemplateOneContent({
        restaurantName: businessName,
        address: businessAddress,
        phone: businessPhone,
        openTime: businessOpenTime,
        closeTime: businessCloseTime,
      }).craftPillars;
      const existing = Array.isArray(prev.craftPillars) && prev.craftPillars.length === 3
        ? prev.craftPillars.map((p: any) => ({ ...p }))
        : defaults.map((p) => ({ ...p }));
      existing[index] = { ...existing[index], [key]: value };
      return { ...prev, craftPillars: existing };
    });
  };

  const handleApplyTemplateDefaults = () => {
    const defaults = buildDefaultTemplateOneContent({
      restaurantName: businessName,
      address: businessAddress,
      phone: businessPhone,
      openTime: businessOpenTime,
      closeTime: businessCloseTime,
    });
    setThemeContent(defaults);
    triggerToast("Populated Template One text from your business profile. Click 'Publish Live' to save.");
  };

  const triggerToast = (msg: string) => {
    setToastMsg(msg);
    setToastOpen(true);
  };

  // Helper: Get JWT Headers
  const getHeaders = () => {
    const token = typeof window !== "undefined" ? localStorage.getItem("jwt_token") : null;
    return {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${token}`,
    };
  };

  // Fetch settings & website config on mount
  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const headers = getHeaders();

        // 1. Fetch website config
        const webRes = await fetch("/api/website", { headers });
        if (!webRes.ok) throw new Error("Failed to load website configuration");
        const webData = await webRes.json();

        const initialConfig: WebsiteConfigState = {
          heroTitle: webData.heroTitle ?? "",
          heroSubtitle: webData.heroSubtitle ?? "",
          coverImg: webData.coverImg ?? "",
          logoImg: webData.logoImg ?? "",
          palette: webData.palette ?? "classic",
          fontFamily: webData.fontFamily ?? "Playfair Display",
          subdomain: webData.subdomain ?? "",
          customDomain: webData.customDomain ?? "",
          metaTitle: webData.metaTitle ?? "",
          metaDesc: webData.metaDesc ?? "",
          keywords: webData.keywords ?? "",
          slug: webData.slug ?? "",
          primaryColor: webData.primaryColor ?? "",
          pwaAcronym: webData.pwaAcronym ?? "",
          template: normalizeTemplateId(webData.template),
          themeContent: webData.themeContent && typeof webData.themeContent === "object" ? webData.themeContent : {},
        };

        setHeroTitle(initialConfig.heroTitle);
        setHeroSubtitle(initialConfig.heroSubtitle);
        setCoverImg(initialConfig.coverImg);
        setLogoImg(initialConfig.logoImg);
        setPalette(initialConfig.palette);
        setFontFamily(initialConfig.fontFamily);
        setSubdomain(initialConfig.subdomain);
        setCustomDomain(initialConfig.customDomain);
        setMetaTitle(initialConfig.metaTitle);
        setMetaDesc(initialConfig.metaDesc);
        setKeywords(initialConfig.keywords);
        setSlug(initialConfig.slug);
        setPrimaryColor(initialConfig.primaryColor);
        setPwaAcronym(initialConfig.pwaAcronym);
        setTemplate(initialConfig.template);
        setThemeContent(initialConfig.themeContent);

        setSavedConfig(initialConfig);

        // 2. Fetch business details from settings (fail silently if errors)
        try {
          const settingsRes = await fetch("/api/settings", { headers });
          if (settingsRes.ok) {
            const settingsData = await settingsRes.json();
            if (settingsData.businessName) setBusinessName(settingsData.businessName);
            if (settingsData.address) setBusinessAddress(settingsData.address);
            if (settingsData.phone) setBusinessPhone(settingsData.phone);
            if (settingsData.openTime) setBusinessOpenTime(settingsData.openTime);
            if (settingsData.closeTime) setBusinessCloseTime(settingsData.closeTime);
          }
        } catch (e) {
          console.error("Settings load failed", e);
        }

      } catch (err: any) {
        triggerToast(err.message || "Error loading settings");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const hasChanges = Boolean(
    savedConfig && (
      heroTitle !== savedConfig.heroTitle ||
      heroSubtitle !== savedConfig.heroSubtitle ||
      coverImg !== savedConfig.coverImg ||
      logoImg !== savedConfig.logoImg ||
      palette !== savedConfig.palette ||
      fontFamily !== savedConfig.fontFamily ||
      subdomain !== savedConfig.subdomain ||
      customDomain !== savedConfig.customDomain ||
      metaTitle !== savedConfig.metaTitle ||
      metaDesc !== savedConfig.metaDesc ||
      keywords !== savedConfig.keywords ||
      slug !== savedConfig.slug ||
      primaryColor !== savedConfig.primaryColor ||
      pwaAcronym !== savedConfig.pwaAcronym ||
      template !== savedConfig.template ||
      JSON.stringify(themeContent) !== JSON.stringify(savedConfig.themeContent)
    )
  );

  // Save/Publish Live
  const handleSave = async () => {
    if (!hasChanges) return;

    setSaving(true);
    try {
      const headers = getHeaders();
      const payload = {
        heroTitle,
        heroSubtitle,
        coverImg,
        logoImg,
        palette,
        fontFamily,
        subdomain,
        customDomain,
        metaTitle,
        metaDesc,
        keywords,
        slug,
        primaryColor,
        pwaAcronym,
        template,
        themeContent,
      };

      const res = await fetch("/api/website", {
        method: "PUT",
        headers,
        body: JSON.stringify(payload),
      });

      if (!res.ok) throw new Error("Failed to update website settings");

      const saved = await res.json();
      // Cache the slug so the sidebar Live Website link updates immediately
      if (saved?.slug) {
        localStorage.setItem("website_slug", saved.slug);
      }

      const updatedConfig: WebsiteConfigState = {
        heroTitle: saved?.heroTitle ?? heroTitle,
        heroSubtitle: saved?.heroSubtitle ?? heroSubtitle,
        coverImg: saved?.coverImg ?? coverImg,
        logoImg: saved?.logoImg ?? logoImg,
        palette: saved?.palette ?? palette,
        fontFamily: saved?.fontFamily ?? fontFamily,
        subdomain: saved?.subdomain ?? subdomain,
        customDomain: saved?.customDomain ?? customDomain,
        metaTitle: saved?.metaTitle ?? metaTitle,
        metaDesc: saved?.metaDesc ?? metaDesc,
        keywords: saved?.keywords ?? keywords,
        slug: saved?.slug ?? slug,
        primaryColor: saved?.primaryColor ?? primaryColor,
        pwaAcronym: saved?.pwaAcronym ?? pwaAcronym,
        template: normalizeTemplateId(saved?.template ?? template),
        themeContent: saved?.themeContent && typeof saved.themeContent === "object" ? saved.themeContent : themeContent,
      };

      setHeroTitle(updatedConfig.heroTitle);
      setHeroSubtitle(updatedConfig.heroSubtitle);
      setCoverImg(updatedConfig.coverImg);
      setLogoImg(updatedConfig.logoImg);
      setPalette(updatedConfig.palette);
      setFontFamily(updatedConfig.fontFamily);
      setSubdomain(updatedConfig.subdomain);
      setCustomDomain(updatedConfig.customDomain);
      setMetaTitle(updatedConfig.metaTitle);
      setMetaDesc(updatedConfig.metaDesc);
      setKeywords(updatedConfig.keywords);
      setSlug(updatedConfig.slug);
      setPrimaryColor(updatedConfig.primaryColor);
      setPwaAcronym(updatedConfig.pwaAcronym);
      setTemplate(updatedConfig.template);
      setThemeContent(updatedConfig.themeContent);

      setSavedConfig(updatedConfig);

      const liveUrl = updatedConfig.slug ? `${window.location.origin}/${updatedConfig.slug}` : "your site";
      triggerToast(`Published! Live at ${liveUrl}`);
    } catch (err: any) {
      triggerToast(err.message || "Error saving website settings");
    } finally {
      setSaving(false);
    }
  };

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setLogoImg(reader.result as string);
        triggerToast("Logo loaded! Click 'Publish Live' to save changes.");
      };
      reader.readAsDataURL(file);
    }
  };

  const handleCoverUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setCoverImg(reader.result as string);
        triggerToast("Cover wallpaper loaded! Click 'Publish Live' to save changes.");
      };
      reader.readAsDataURL(file);
    }
  };

  // Preview styling mapping based on palette selection
  const getPaletteColors = (selected: ThemePalette) => {
    switch (selected) {
      case "warm":
        return {
          bg: "bg-[#FFFBF5]",
          headerBg: "bg-[#F7EFE5]",
          textForest: "text-[#674188]",
          textMuted: "text-[#C3ACD0]",
          buttonBg: "bg-[#674188]",
          buttonText: "text-white",
          border: "border-[#E2BFB3]",
        };
      case "dark":
        return {
          bg: "bg-[#0F172A]",
          headerBg: "bg-[#1E293B]",
          textForest: "text-[#F8FAFC]",
          textMuted: "text-[#94A3B8]",
          buttonBg: "bg-[#10B981]",
          buttonText: "text-white",
          border: "border-[#334155]",
        };
      case "classic":
      default:
        return {
          bg: "bg-[#FAF9F5]",
          headerBg: "bg-[#F3EFE0]",
          textForest: "text-[#1B4235]",
          textMuted: "text-[#7A8A85]",
          buttonBg: "bg-[#1B4235]",
          buttonText: "text-[#FAF9F5]",
          border: "border-[#E1DDD0]",
        };
    }
  };

  const colors = getPaletteColors(palette);

  return (
    <div className="p-6 space-y-6 max-w-[1500px] mx-auto font-sans">
      
      {/* Top Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-serif text-2xl font-semibold text-forest">Website Builder</h1>
          <p className="text-xs text-bark/50">Design your public-facing storefront, configure custom domains, and tune SEO meta tags.</p>
        </div>
        <div data-tour-id="website-publish" className="flex items-center gap-3">
          {hasChanges && (
            <span className="text-xs text-amber-600 font-medium hidden sm:inline-flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse" />
              Unsaved changes
            </span>
          )}
          <Button 
            variant="contained" 
            size="md" 
            startIcon={saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />} 
            onClick={handleSave}
            disabled={loading || saving || !hasChanges}
            title={!hasChanges ? "No changes to publish" : "Publish changes live"}
          >
            {saving ? "Publishing..." : "Publish Live"}
          </Button>
        </div>
      </div>

      {loading && (
        <div className="flex flex-col items-center justify-center min-h-[50vh] text-bark/50">
          <Loader2 className="w-8 h-8 animate-spin text-olive mb-4" />
          <p className="text-sm font-semibold">Loading website configurations...</p>
        </div>
      )}

      {/* Grid container */}
      {!loading && (
        <div className="grid grid-cols-1 xl:grid-cols-5 gap-6 items-start">
          
          {/* Left Side: Editor Form (3 Cols) */}
          <div data-tour-id="website-settings" className="xl:col-span-3 space-y-6">

            {/* Section 0: Storefront Template Selector */}
            <section className="bg-cream rounded-2xl border border-sand/15 p-5 shadow-sm space-y-4">
              <div className="flex items-center justify-between border-b border-sand/10 pb-2">
                <h2 className="text-sm font-bold text-forest uppercase tracking-wider flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-forest" /> Storefront Theme Template
                </h2>
                <span className="text-[10px] font-bold text-bark/55 uppercase tracking-wider">
                  {STOREFRONT_TEMPLATES.find((t) => t.id === template)?.name}
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {STOREFRONT_TEMPLATES.map((tpl) => {
                  const isSelected = template === tpl.id;
                  return (
                    <button
                      key={tpl.id}
                      type="button"
                      disabled={saving}
                      onClick={() => {
                        setTemplate(tpl.id);
                        if (tpl.id === "templateone") {
                          if (!primaryColor) setPrimaryColor(tpl.defaultPrimaryColor);
                          setPalette("dark");
                        }
                      }}
                      className={`text-left rounded-2xl border p-4 transition-all cursor-pointer relative ${
                        isSelected
                          ? "border-forest bg-forest/5 ring-2 ring-forest/15"
                          : "border-sand/20 bg-ivory hover:border-sand/50"
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2 mb-3">
                        <div className="flex items-center gap-1.5">
                          {tpl.swatches.map((hex, i) => (
                            <span
                              key={i}
                              className="w-4 h-4 rounded-full border border-black/15 shadow-xs"
                              style={{ backgroundColor: hex }}
                            />
                          ))}
                        </div>
                        {isSelected && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-forest text-white text-[9px] font-bold uppercase tracking-wider">
                            <Check className="w-3 h-3" /> Active
                          </span>
                        )}
                      </div>

                      <h3 className="font-serif text-base font-bold text-forest">
                        {tpl.name}
                      </h3>
                      <p className="text-[10px] font-bold uppercase tracking-wider text-bark/50 mt-0.5">
                        {tpl.tagline}
                      </p>
                      <p className="text-xs text-bark/70 leading-relaxed mt-2">
                        {tpl.description}
                      </p>

                      <div className="flex flex-wrap gap-1.5 mt-3">
                        {tpl.badges.map((badge) => (
                          <span
                            key={badge}
                            className="px-2 py-0.5 rounded-md bg-white/80 border border-sand/20 text-[9px] font-bold text-bark/70 uppercase tracking-wider"
                          >
                            {badge}
                          </span>
                        ))}
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>
            
            {/* Section 1: Hero Banner */}
            <section className="bg-cream rounded-2xl border border-sand/15 p-5 shadow-sm space-y-4">
              <h2 className="text-sm font-bold text-forest uppercase tracking-wider border-b border-sand/10 pb-2">Hero Banner</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-4">
                  <TextField label="Headline" value={heroTitle} onChange={e => setHeroTitle(e.target.value)} disabled={saving} />
                  <TextField label="Sub-headline / Description" type="textarea" rows={3} value={heroSubtitle} onChange={e => setHeroSubtitle(e.target.value)} disabled={saving} />
                </div>
                
                <div className="space-y-4">
                  <div>
                    <label className="text-[10px] font-bold text-bark/50 uppercase tracking-wider block mb-1">Cover Wallpaper URL</label>
                    <div className="flex gap-2">
                      <input 
                        type="text" 
                        value={coverImg} 
                        onChange={e => setCoverImg(e.target.value)} 
                        disabled={saving}
                        className="flex-1 bg-ivory rounded-lg text-xs border border-sand/15 px-3 py-2 outline-none focus:border-olive" 
                      />
                      <input 
                        type="file" 
                        id="cover-upload" 
                        className="hidden" 
                        accept="image/*" 
                        onChange={handleCoverUpload} 
                        disabled={saving}
                      />
                      <button 
                        type="button"
                        onClick={() => document.getElementById("cover-upload")?.click()} 
                        disabled={saving} 
                        className="bg-ivory border border-sand/20 hover:bg-sand/10 px-3 rounded-lg text-xs font-bold text-forest cursor-pointer flex items-center justify-center"
                      >
                        <Upload className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className="text-[10px] font-bold text-bark/50 uppercase tracking-wider block mb-1">Brand Logo URL</label>
                    <div className="flex gap-2">
                      <input 
                        type="text" 
                        value={logoImg} 
                        onChange={e => setLogoImg(e.target.value)} 
                        disabled={saving}
                        className="flex-1 bg-ivory rounded-lg text-xs border border-sand/15 px-3 py-2 outline-none focus:border-olive" 
                      />
                      <input 
                        type="file" 
                        id="logo-upload" 
                        className="hidden" 
                        accept="image/*" 
                        onChange={handleLogoUpload} 
                        disabled={saving}
                      />
                      <button 
                        type="button"
                        onClick={() => document.getElementById("logo-upload")?.click()} 
                        disabled={saving} 
                        className="bg-ivory border border-sand/20 hover:bg-sand/10 px-3 rounded-lg text-xs font-bold text-forest cursor-pointer flex items-center justify-center"
                      >
                        <Upload className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* Section 2: Theme Settings */}
            <section className="bg-cream rounded-2xl border border-sand/15 p-5 shadow-sm space-y-4">
              <h2 className="text-sm font-bold text-forest uppercase tracking-wider border-b border-sand/10 pb-2">Theme Aesthetics</h2>
              
              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  
                  {/* Palette Selectors */}
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold text-bark/50 uppercase tracking-wider block">Color Palette</label>
                    <div className="grid grid-cols-3 gap-2">
                      <button 
                        onClick={() => setPalette("classic")}
                        disabled={saving}
                        className={`p-3 rounded-xl border text-center transition-all cursor-pointer ${
                          palette === "classic" ? "border-forest bg-forest/5 text-forest" : "border-sand/20 bg-ivory text-bark/60 hover:bg-ivory-dark"
                        }`}
                      >
                        <div className="flex justify-center gap-1 mb-1.5">
                          <span className="w-3 h-3 rounded-full bg-[#FAF9F5] border border-sand/30" />
                          <span className="w-3 h-3 rounded-full bg-[#1B4235]" />
                          <span className="w-3 h-3 rounded-full bg-[#7A8A85]" />
                        </div>
                        <span className="text-[10px] font-bold uppercase tracking-wider block">Classic</span>
                      </button>

                      <button 
                        onClick={() => setPalette("warm")}
                        disabled={saving}
                        className={`p-3 rounded-xl border text-center transition-all cursor-pointer ${
                          palette === "warm" ? "border-[#674188] bg-[#674188]/5 text-[#674188]" : "border-sand/20 bg-ivory text-bark/60 hover:bg-ivory-dark"
                        }`}
                      >
                        <div className="flex justify-center gap-1 mb-1.5">
                          <span className="w-3 h-3 rounded-full bg-[#FFFBF5] border border-sand/30" />
                          <span className="w-3 h-3 rounded-full bg-[#674188]" />
                          <span className="w-3 h-3 rounded-full bg-[#C3ACD0]" />
                        </div>
                        <span className="text-[10px] font-bold uppercase tracking-wider block">Warm Sunset</span>
                      </button>

                      <button 
                        onClick={() => setPalette("dark")}
                        disabled={saving}
                        className={`p-3 rounded-xl border text-center transition-all cursor-pointer ${
                          palette === "dark" ? "border-[#10B981] bg-[#10B981]/5 text-[#10B981]" : "border-sand/20 bg-ivory text-bark/60 hover:bg-ivory-dark"
                        }`}
                      >
                        <div className="flex justify-center gap-1 mb-1.5">
                          <span className="w-3 h-3 rounded-full bg-[#0F172A]" />
                          <span className="w-3 h-3 rounded-full bg-[#10B981]" />
                          <span className="w-3 h-3 rounded-full bg-[#94A3B8]" />
                        </div>
                        <span className="text-[10px] font-bold uppercase tracking-wider block">Midnight Dark</span>
                      </button>
                    </div>
                  </div>

                  {/* Font Options */}
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold text-bark/50 uppercase tracking-wider block">Typography Family</label>
                    <div className="grid grid-cols-2 gap-2">
                      {["Playfair Display", "Outfit", "Inter", "Lora"].map(f => (
                        <button 
                          key={f}
                          onClick={() => setFontFamily(f)}
                          disabled={saving}
                          className={`py-2 px-3 rounded-lg border text-xs font-semibold text-center cursor-pointer transition-all ${
                            fontFamily === f ? "border-forest bg-forest/5 text-forest" : "border-sand/20 bg-ivory text-bark/60 hover:bg-ivory-dark"
                          }`}
                          style={{ fontFamily: f }}
                        >
                          {f}
                        </button>
                      ))}
                    </div>
                  </div>

                </div>

                {/* Brand Color Selector */}
                <div className="space-y-2 pt-2 border-t border-sand/10">
                  <div className="flex items-center justify-between">
                    <label className="text-[10px] font-bold text-bark/50 uppercase tracking-wider block">Brand Primary Color</label>
                    {primaryColor && (
                      <button 
                        type="button" 
                        onClick={() => setPrimaryColor("")}
                        className="text-[9px] font-bold text-red-500 hover:text-red-700 uppercase tracking-wider transition-colors cursor-pointer"
                      >
                        Reset to theme default
                      </button>
                    )}
                  </div>
                  <div className="flex flex-wrap items-center gap-3 bg-ivory rounded-xl p-3 border border-sand/15">
                    {/* Custom Color Input Wrapper */}
                    <div className="flex items-center gap-2 bg-white rounded-lg border border-sand/15 px-2 py-1.5 shadow-sm">
                      <div className="relative w-6 h-6 rounded-md overflow-hidden border border-sand/30 cursor-pointer">
                        <input
                          type="color"
                          value={primaryColor || "#1B4235"}
                          onChange={e => setPrimaryColor(e.target.value)}
                          disabled={saving}
                          className="absolute inset-0 w-full h-full p-0 border-0 cursor-pointer scale-150"
                        />
                      </div>
                      <input
                        type="text"
                        value={primaryColor}
                        placeholder="e.g. #1B4235"
                        onChange={e => setPrimaryColor(e.target.value)}
                        disabled={saving}
                        className="w-20 bg-transparent text-xs outline-none font-mono text-forest"
                      />
                    </div>

                    <div className="h-6 w-[1px] bg-sand/20" />

                    {/* Presets */}
                    <div className="flex gap-2">
                      {[
                        { name: "Forest", hex: "#1B4235" },
                        { name: "Sunset Orange", hex: "#EA580C" },
                        { name: "Royal Purple", hex: "#674188" },
                        { name: "Teal", hex: "#0D9488" },
                        { name: "Ocean Blue", hex: "#0284C7" },
                        { name: "Rose Red", hex: "#E11D48" },
                        { name: "Chic Black", hex: "#171717" }
                      ].map(preset => (
                        <button
                          key={preset.hex}
                          type="button"
                          disabled={saving}
                          onClick={() => setPrimaryColor(preset.hex)}
                          className={`w-6 h-6 rounded-full border transition-all hover:scale-110 cursor-pointer ${
                            primaryColor === preset.hex ? "border-forest scale-110 ring-2 ring-forest/20" : "border-transparent"
                          }`}
                          style={{ backgroundColor: preset.hex }}
                          title={preset.name}
                        />
                      ))}
                    </div>
                  </div>
                </div>

              </div>
            </section>

            {/* Section 2B: Template One Text & Section Customization */}
            {template === "templateone" && (
              <section className="bg-cream rounded-2xl border border-sand/15 p-5 shadow-sm space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-sand/10 pb-2">
                  <div>
                    <h2 className="text-sm font-bold text-forest uppercase tracking-wider flex items-center gap-1.5">
                      <Flame className="w-4 h-4 text-[#D71920]" /> Obsidian &amp; Gold — Text Customization
                    </h2>
                    <p className="text-[11px] text-bark/55 mt-0.5">
                      Customize every banner, headline, marquee, spotlight offer, and craft pillar on your storefront.
                    </p>
                  </div>
                  <button
                    type="button"
                    disabled={saving}
                    onClick={handleApplyTemplateDefaults}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-ivory border border-sand/25 hover:bg-sand/10 text-[10px] font-bold uppercase tracking-wider text-forest cursor-pointer"
                  >
                    <RotateCcw className="w-3 h-3" /> Auto-Fill from Profile
                  </button>
                </div>

                {/* Top Bar & Hero Copy */}
                <div className="space-y-3">
                  <h3 className="text-[10px] font-bold text-bark/55 uppercase tracking-wider">Top Bar &amp; Hero Copy</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <TextField
                      label="Top Announcement Bar"
                      placeholder="e.g. Takeaway · Catering · Corporate Orders"
                      value={themeContent.announcementText ?? ""}
                      onChange={(e) => updateThemeField("announcementText", e.target.value)}
                      disabled={saving}
                    />
                    <TextField
                      label="Brand Crest Tagline"
                      placeholder="e.g. Nigerian Takeaway & Catering"
                      value={themeContent.brandTagline ?? ""}
                      onChange={(e) => updateThemeField("brandTagline", e.target.value)}
                      disabled={saving}
                    />
                    <TextField
                      label="Hero Eyebrow Badge"
                      placeholder="e.g. 111A East Street, London SE17 • Takeaway & Catering"
                      value={themeContent.heroBadge ?? ""}
                      onChange={(e) => updateThemeField("heroBadge", e.target.value)}
                      disabled={saving}
                    />
                    <TextField
                      label="Hero Gold Accent Line"
                      placeholder="e.g. Cooked with Soul."
                      value={themeContent.heroTitleAccent ?? ""}
                      onChange={(e) => updateThemeField("heroTitleAccent", e.target.value)}
                      disabled={saving}
                    />
                    <TextField
                      label="Primary CTA Button Label"
                      placeholder="e.g. Explore Our Menu"
                      value={themeContent.heroCtaPrimary ?? ""}
                      onChange={(e) => updateThemeField("heroCtaPrimary", e.target.value)}
                      disabled={saving}
                    />
                    <TextField
                      label="Opening Hours Label"
                      placeholder="e.g. Kitchen Live: 09:00 AM – 10:00 PM"
                      value={themeContent.hoursLabel ?? ""}
                      onChange={(e) => updateThemeField("hoursLabel", e.target.value)}
                      disabled={saving}
                    />
                  </div>
                </div>

                {/* Marquee Ticker */}
                <div className="space-y-2 pt-3 border-t border-sand/10">
                  <TextField
                    label="Gold Marquee Strip Items (one item per line)"
                    type="textarea"
                    rows={3}
                    placeholder={"Freshly Prepared Daily\nAuthentic Signatures\nTakeaway · Catering · Corporate Orders"}
                    value={
                      Array.isArray(themeContent.marqueeItems)
                        ? themeContent.marqueeItems.join("\n")
                        : ""
                    }
                    onChange={(e) =>
                      updateThemeField(
                        "marqueeItems",
                        e.target.value
                          .split("\n")
                          .map((line) => line.trim())
                          .filter(Boolean),
                      )
                    }
                    disabled={saving}
                  />
                </div>

                {/* Section Headings */}
                <div className="space-y-3 pt-3 border-t border-sand/10">
                  <h3 className="text-[10px] font-bold text-bark/55 uppercase tracking-wider">Menu &amp; Section Headings</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <TextField
                      label="Categories Section Heading"
                      placeholder="e.g. What Are You Craving Today?"
                      value={themeContent.categoriesHeading ?? ""}
                      onChange={(e) => updateThemeField("categoriesHeading", e.target.value)}
                      disabled={saving}
                    />
                    <TextField
                      label="Signatures Section Heading"
                      placeholder="e.g. Kitchen Signatures"
                      value={themeContent.signaturesHeading ?? ""}
                      onChange={(e) => updateThemeField("signaturesHeading", e.target.value)}
                      disabled={saving}
                    />
                    <TextField
                      label="Menu Page Title"
                      placeholder="e.g. Our Authentic Menu"
                      value={themeContent.menuBannerTitle ?? ""}
                      onChange={(e) => updateThemeField("menuBannerTitle", e.target.value)}
                      disabled={saving}
                    />
                    <TextField
                      label="Menu Live Badge"
                      placeholder="e.g. Kitchen Firing Live"
                      value={themeContent.menuBannerBadge ?? ""}
                      onChange={(e) => updateThemeField("menuBannerBadge", e.target.value)}
                      disabled={saving}
                    />
                  </div>
                  <TextField
                    label="Menu Page Subtitle"
                    type="textarea"
                    rows={2}
                    placeholder="Short intro displayed at the top of the Menu page"
                    value={themeContent.menuBannerSubtitle ?? ""}
                    onChange={(e) => updateThemeField("menuBannerSubtitle", e.target.value)}
                    disabled={saving}
                  />
                </div>

                {/* Spotlight Feature Banner */}
                <div className="space-y-3 pt-3 border-t border-sand/10">
                  <h3 className="text-[10px] font-bold text-bark/55 uppercase tracking-wider">Spotlight / Catering Feature Box</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <TextField
                      label="Spotlight Badge"
                      placeholder="e.g. Catering & Corporate Orders"
                      value={themeContent.spotlightBadge ?? ""}
                      onChange={(e) => updateThemeField("spotlightBadge", e.target.value)}
                      disabled={saving}
                    />
                    <TextField
                      label="Spotlight Price / Offer Label"
                      placeholder="e.g. From £5"
                      value={themeContent.spotlightPriceLabel ?? ""}
                      onChange={(e) => updateThemeField("spotlightPriceLabel", e.target.value)}
                      disabled={saving}
                    />
                    <TextField
                      label="Spotlight Heading"
                      placeholder="e.g. Bringing Authentic Flavour to Your Events"
                      value={themeContent.spotlightTitle ?? ""}
                      onChange={(e) => updateThemeField("spotlightTitle", e.target.value)}
                      disabled={saving}
                    />
                    <TextField
                      label="Secondary Button Label"
                      placeholder="e.g. WhatsApp 07375 108594"
                      value={themeContent.spotlightCtaSecondary ?? ""}
                      onChange={(e) => updateThemeField("spotlightCtaSecondary", e.target.value)}
                      disabled={saving}
                    />
                  </div>
                  <TextField
                    label="Spotlight Description"
                    type="textarea"
                    rows={2}
                    value={themeContent.spotlightDesc ?? ""}
                    onChange={(e) => updateThemeField("spotlightDesc", e.target.value)}
                    disabled={saving}
                  />
                  <TextField
                    label="Spotlight Highlights (up to 4 lines)"
                    type="textarea"
                    rows={3}
                    value={
                      Array.isArray(themeContent.spotlightHighlights)
                        ? themeContent.spotlightHighlights.join("\n")
                        : ""
                    }
                    onChange={(e) =>
                      updateThemeField(
                        "spotlightHighlights",
                        e.target.value
                          .split("\n")
                          .map((line) => line.trim())
                          .filter(Boolean),
                      )
                    }
                    disabled={saving}
                  />
                </div>

                {/* Our Craft Pillars */}
                <div className="space-y-3 pt-3 border-t border-sand/10">
                  <h3 className="text-[10px] font-bold text-bark/55 uppercase tracking-wider">Our Craft — 3 Brand Pillars</h3>
                  <TextField
                    label="Craft Section Heading"
                    placeholder="e.g. Why Every Dish Tastes Like Home"
                    value={themeContent.craftHeading ?? ""}
                    onChange={(e) => updateThemeField("craftHeading", e.target.value)}
                    disabled={saving}
                  />
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    {[0, 1, 2].map((idx) => {
                      const pillar = Array.isArray(themeContent.craftPillars)
                        ? themeContent.craftPillars[idx] || {}
                        : {};
                      return (
                        <div key={idx} className="p-3 rounded-xl bg-ivory/70 border border-sand/15 space-y-2">
                          <span className="text-[9px] font-bold uppercase tracking-wider text-bark/45">
                            Pillar {idx + 1}
                          </span>
                          <TextField
                            label="Title"
                            value={pillar.title ?? ""}
                            onChange={(e) => updateCraftPillar(idx, "title", e.target.value)}
                            disabled={saving}
                          />
                          <TextField
                            label="Description"
                            type="textarea"
                            rows={2}
                            value={pillar.description ?? ""}
                            onChange={(e) => updateCraftPillar(idx, "description", e.target.value)}
                            disabled={saving}
                          />
                        </div>
                      );
                    })}
                  </div>
                  <TextField
                    label="Footer Brand Tagline"
                    type="textarea"
                    rows={2}
                    value={themeContent.footerTagline ?? ""}
                    onChange={(e) => updateThemeField("footerTagline", e.target.value)}
                    disabled={saving}
                  />
                </div>
              </section>
            )}

            {/* Section 3: Domain Management */}
            <section className="bg-cream rounded-2xl border border-sand/15 p-5 shadow-sm space-y-4">
              <h2 className="text-sm font-bold text-forest uppercase tracking-wider border-b border-sand/10 pb-2 flex items-center gap-1.5">
                <Globe className="w-4 h-4 text-forest" /> Domain Configuration
              </h2>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <TextField label="Free Subdomain" value={subdomain} onChange={e => setSubdomain(e.target.value)} disabled={saving} endAdornment={<span className="text-[10px] font-bold text-forest bg-forest/10 px-2 py-0.5 rounded">Active</span>} />
                  <div className="space-y-2">
                    <TextField
                      label="Connect Custom Domain"
                      placeholder="e.g. myrestaurant.com"
                      value={customDomain}
                      onChange={e => { setCustomDomain(e.target.value); setDnsStatus(null); }}
                      disabled={saving}
                      endAdornment={
                        <button
                          type="button"
                          onClick={handleVerifyDns}
                          disabled={verifyingDns || !customDomain.trim()}
                          className="text-[10px] font-bold text-forest bg-forest/10 hover:bg-forest/20 px-2.5 py-1 rounded cursor-pointer disabled:opacity-40"
                        >
                          {verifyingDns ? "Checking..." : "Verify DNS"}
                        </button>
                      }
                    />
                    {dnsStatus && (
                      <p className={`text-[10px] font-semibold ${dnsStatus.verified ? "text-emerald-700" : "text-amber-700"}`}>
                        {dnsStatus.message}
                      </p>
                    )}
                  </div>
                  <TextField 
                    label="Website URL Slug" 
                    placeholder="e.g. gourmet-bistro" 
                    value={slug} 
                    onChange={e => setSlug(e.target.value)} 
                    disabled={saving} 
                    endAdornment={
                      <span className="text-[10px] text-bark/45 font-mono">
                        /{slug || "slug"}
                      </span>
                    }
                  />
                </div>

                {/* DNS Instructions Panel */}
                <div className="bg-ivory/50 rounded-xl p-3 border border-sand/10 space-y-3">
                  <h3 className="text-[10px] font-bold text-forest uppercase tracking-wider flex items-center gap-1">
                    <AlertCircle className="w-3.5 h-3.5 text-olive" /> DNS Setup Guide
                  </h3>
                  <p className="text-[10px] text-bark/55 leading-relaxed">
                    Map your custom domain using real DNS records (GoDaddy, Namecheap, Cloudflare) so your storefront renders natively on mobile &amp; desktop:
                  </p>
                  <div className="space-y-1.5 text-[9px] font-mono text-bark/70">
                    <div className="flex justify-between border-b border-sand/5 pb-1">
                      <span>Type: <strong>A</strong></span>
                      <span>Host: <strong>@</strong></span>
                      <span>Points: <strong>76.76.21.21</strong></span>
                    </div>
                    <div className="flex justify-between">
                      <span>Type: <strong>CNAME</strong></span>
                      <span>Host: <strong>www</strong></span>
                      <span>Points: <strong>www.my247.food</strong></span>
                    </div>
                  </div>
                  <div className="rounded-lg bg-amber-50 border border-amber-200 p-2.5 text-[10px] text-amber-900 leading-relaxed">
                    <strong>Avoid Registrar Frame Forwarding / Domain Masking:</strong> HTML <code>&lt;frameset&gt;</code> masking strips mobile viewport scaling and breaks responsiveness &amp; checkout. Always use real <strong>CNAME / A</strong> DNS records (or a direct 301 redirect).
                  </div>
                </div>
              </div>
            </section>

            {/* Section 4: SEO Settings */}
            <section className="bg-cream rounded-2xl border border-sand/15 p-5 shadow-sm space-y-4">
              <h2 className="text-sm font-bold text-forest uppercase tracking-wider border-b border-sand/10 pb-2">Search Engine Optimization (SEO)</h2>
              <div className="space-y-4">
                <TextField label="Meta Title" value={metaTitle} onChange={e => setMetaTitle(e.target.value)} disabled={saving} maxLength={60} endAdornment={<span className="text-[9px] text-bark/30">{metaTitle.length}/60</span>} />
                <TextField label="Meta Description" type="textarea" rows={2} value={metaDesc} onChange={e => setMetaDesc(e.target.value)} disabled={saving} maxLength={160} endAdornment={<span className="text-[9px] text-bark/30">{metaDesc.length}/160</span>} />
                <TextField label="Focus Keywords (comma separated)" value={keywords} onChange={e => setKeywords(e.target.value)} disabled={saving} />
              </div>
            </section>

            {/* Section 5: PWA & Mobile App Settings */}
            <section className="bg-cream rounded-2xl border border-sand/15 p-5 shadow-sm space-y-4">
              <div className="flex items-center justify-between border-b border-sand/10 pb-2">
                <h2 className="text-sm font-bold text-forest uppercase tracking-wider flex items-center gap-1.5">
                  <Smartphone className="w-4 h-4 text-forest" /> Mobile App & PWA Branding
                </h2>
                <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full">
                  Instant Install
                </span>
              </div>
              <div className="space-y-4">
                <TextField
                  label="Store Acronym / App Short Name"
                  placeholder="e.g. TB, LB, MPK"
                  value={pwaAcronym}
                  onChange={e => setPwaAcronym(e.target.value.toUpperCase())}
                  disabled={saving}
                  maxLength={10}
                  endAdornment={<span className="text-[9px] text-bark/40 font-mono">{pwaAcronym.length}/10</span>}
                />
                <p className="text-[10px] text-bark/60 leading-relaxed">
                  The acronym is displayed on customer phone home screens under your app icon and in browser install prompts. If left empty, an acronym is automatically derived from your store name.
                </p>
                <div className="bg-ivory/50 rounded-xl p-3 border border-sand/15 flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-forest text-cream font-bold font-mono text-sm flex items-center justify-center shadow-xs">
                    {pwaAcronym || businessName.slice(0, 2).toUpperCase() || "APP"}
                  </div>
                  <div>
                    <p className="text-xs font-bold text-forest">
                      {businessName} {pwaAcronym ? `(${pwaAcronym})` : ""}
                    </p>
                    <p className="text-[10px] text-bark/50">
                      App Label: <strong>{pwaAcronym || businessName.slice(0, 4).toUpperCase()}</strong>
                    </p>
                  </div>
                </div>
              </div>
            </section>

          </div>

          {/* Right Side: Visual Device Preview (2 Cols) */}
          <div data-tour-id="website-preview" className="xl:col-span-2 space-y-4 xl:sticky xl:top-6">
            <div className="flex items-center justify-between bg-cream border border-sand/15 rounded-xl px-4 py-2.5 shadow-sm">
              <span className="text-xs font-bold text-forest flex items-center gap-1.5"><Eye className="w-4 h-4 text-forest" /> Live Preview</span>
              <div className="flex gap-1.5 bg-ivory rounded-lg p-0.5 border border-sand/10">
                <button 
                  onClick={() => setDevice("mobile")}
                  className={`p-1.5 rounded transition-all cursor-pointer ${device === "mobile" ? "bg-white text-forest shadow-sm" : "text-bark/40 hover:text-forest"}`}
                >
                  <Smartphone className="w-3.5 h-3.5" />
                </button>
                <button 
                  onClick={() => setDevice("desktop")}
                  className={`p-1.5 rounded transition-all cursor-pointer ${device === "desktop" ? "bg-white text-forest shadow-sm" : "text-bark/40 hover:text-forest"}`}
                >
                  <Monitor className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Preview Container Frame */}
            <div className="flex justify-center">
              <div className={`transition-all duration-300 w-full bg-[#1A1A1A] p-3 rounded-[32px] border-4 border-neutral-800 shadow-xl ${
                device === "mobile" ? "max-w-[340px] h-[580px]" : "max-w-full h-[400px]"
              } overflow-hidden flex flex-col relative`}>
                
                {/* Device Notch/Top-bar */}
                {device === "mobile" && (
                  <div className="w-24 h-4 bg-neutral-800 rounded-b-xl mx-auto absolute top-0 left-1/2 -translate-x-1/2 z-20 flex items-center justify-center">
                    <span className="w-2.5 h-2.5 bg-neutral-900 rounded-full" />
                  </div>
                )}

                {/* Website Mock Contents */}
                {template === "templateone" ? (
                  <div className="w-full h-full bg-black text-white overflow-y-auto overflow-x-hidden flex flex-col relative font-sans text-xs scrollbar-none pt-4">
                    {/* Top VIP Bar */}
                    <div className="px-3 py-1.5 bg-black border-b border-[#F4BC20]/25 text-[8px] text-[#F4BC20] uppercase tracking-wider truncate text-center">
                      {themeContent.announcementText || `Order direct from ${businessName}`}
                    </div>

                    {/* Obsidian Glass Navbar */}
                    <header className="px-3 py-2 flex items-center justify-between border-b border-white/10 bg-black/90">
                      <div className="flex items-center gap-1.5 min-w-0">
                        <div className="w-5 h-5 rounded-md border border-[#F4BC20]/60 flex items-center justify-center shrink-0">
                          <Flame className="w-3 h-3" style={{ color: primaryColor || "#D71920" }} />
                        </div>
                        <div className="min-w-0">
                          <span className="font-serif font-bold text-[10px] text-white block leading-none truncate">
                            {businessName}
                          </span>
                          <span className="text-[7px] uppercase tracking-widest text-[#F4BC20]/80 block truncate">
                            {themeContent.brandTagline || "Authentic Kitchen"}
                          </span>
                        </div>
                      </div>
                      <span
                        className="px-2 py-1 rounded-md text-[8px] font-bold uppercase text-white shrink-0"
                        style={{ backgroundColor: primaryColor || "#D71920" }}
                      >
                        Order
                      </span>
                    </header>

                    {/* Hero Stage */}
                    <div className="relative p-4 space-y-2.5 bg-gradient-to-b from-[#D71920]/15 via-black to-black">
                      <span className="inline-block px-2 py-0.5 rounded-full border border-[#F4BC20]/40 text-[7px] font-bold uppercase tracking-wider text-[#F4BC20]">
                        {themeContent.heroBadge || "Cooked Fresh Daily"}
                      </span>
                      <h3 className="font-serif text-base font-extrabold text-white leading-tight">
                        {heroTitle || businessName}
                        {themeContent.heroTitleAccent && (
                          <span className="block italic text-[#F4BC20]">
                            {themeContent.heroTitleAccent}
                          </span>
                        )}
                      </h3>
                      <p className="text-[9px] text-white/70 line-clamp-2 leading-relaxed">
                        {heroSubtitle || "Freshly prepared dishes cooked to order."}
                      </p>
                      <div className="rounded-xl overflow-hidden border border-[#F4BC20]/40 h-24 relative bg-neutral-900">
                        {coverImg && (
                          <img src={coverImg} alt="Cover" className="w-full h-full object-cover" />
                        )}
                        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
                        <span className="absolute bottom-2 left-2 text-[8px] font-bold uppercase tracking-wider text-[#F4BC20]">
                          Featured Dish
                        </span>
                      </div>
                    </div>

                    {/* Gold Marquee Strip */}
                    <div className="bg-[#F4BC20] text-black px-3 py-1.5 text-[8px] font-extrabold uppercase tracking-widest truncate">
                      {Array.isArray(themeContent.marqueeItems) && themeContent.marqueeItems.length > 0
                        ? themeContent.marqueeItems.join("  •  ")
                        : `${businessName}  •  Fresh Daily  •  Order Direct`}
                    </div>

                    {/* Preview Cards */}
                    <div className="p-3.5 space-y-2.5 flex-1">
                      <p className="text-[9px] font-extrabold uppercase tracking-widest text-[#F4BC20]">
                        {themeContent.signaturesHeading || "Signature Dishes"}
                      </p>
                      <div className="grid grid-cols-2 gap-2">
                        {[
                          { name: "Signature Dish 1", price: "£10.00" },
                          { name: "Signature Dish 2", price: "£12.00" },
                        ].map((item, i) => (
                          <div key={i} className="p-2 rounded-xl bg-white/[0.04] border border-white/10">
                            <p className="font-serif text-[9px] font-bold text-white truncate">{item.name}</p>
                            <div className="flex items-center justify-between mt-1.5">
                              <span className="text-[9px] font-extrabold text-[#F4BC20]">{item.price}</span>
                              <span
                                className="px-1.5 py-0.5 rounded text-[7px] font-bold text-white"
                                style={{ backgroundColor: primaryColor || "#D71920" }}
                              >
                                + Add
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    <footer className="p-2.5 text-center text-[8px] text-white/40 border-t border-[#F4BC20]/20 bg-black">
                      © {new Date().getFullYear()} {businessName}
                    </footer>
                  </div>
                ) : (
                <div className={`w-full h-full ${colors.bg} overflow-y-auto overflow-x-hidden flex flex-col relative font-sans text-xs scrollbar-none pt-4`}>
                  
                  {/* Navbar */}
                  <header className={`px-3 py-2 flex items-center justify-between border-b ${colors.border} ${colors.headerBg}`}>
                    <div className="flex items-center gap-1.5">
                      {isImageSrc(logoImg) ? (
                        <img src={logoImg} alt="Logo" className="w-5 h-5 rounded-full object-cover border border-sand/20" />
                      ) : (
                        <div
                          className={`w-5 h-5 rounded-full flex items-center justify-center font-serif text-[10px] font-bold ${colors.buttonBg} ${colors.buttonText}`}
                          style={primaryColor ? { backgroundColor: primaryColor, color: getContrastColor(primaryColor) === "text-white" ? "#FFFFFF" : "#171717" } : {}}
                        >
                          {logoImg && logoImg.trim() !== "null" && logoImg.trim() !== "undefined"
                            ? logoImg
                            : businessName.slice(0, 1)}
                        </div>
                      )}
                      <span className="font-serif font-bold text-[10px]" style={primaryColor ? { color: primaryColor } : {}}>{businessName}</span>
                    </div>
                    <nav className="flex gap-2 text-[9px] font-bold text-bark/60">
                      <span>Menu</span>
                      <span>Reviews</span>
                      <span>Location</span>
                    </nav>
                  </header>

                  {/* Cover Hero Banner */}
                  <div className="relative w-full h-36 bg-neutral-900 overflow-hidden flex items-center justify-center">
                    {coverImg && <img src={coverImg} alt="Cover" className="absolute inset-0 w-full h-full object-cover opacity-50" />}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/75 to-transparent" />
                    <div className="relative z-10 text-center px-4 space-y-1">
                      <h3 className="text-white font-bold leading-tight drop-shadow-md text-sm" style={{ fontFamily }}>
                        {heroTitle || "Headline Title"}
                      </h3>
                      <p className="text-white/80 text-[9px] line-clamp-2 max-w-[240px] mx-auto">
                        {heroSubtitle || "Subtitle placeholder text."}
                      </p>
                    </div>
                  </div>

                  {/* Mock Website Menu Items Section */}
                  <div className="p-4 space-y-3 flex-1">
                    <h4 className={`text-[10px] font-bold uppercase tracking-wider border-b ${colors.border} pb-1`} style={primaryColor ? { color: primaryColor } : {}}>Top Sellers</h4>
                    <div className="space-y-2">
                      {[
                        { name: "Prime Filet Mignon", price: "£24.00" },
                        { name: "Crispy Szechuan Calamari", price: "£14.50" },
                      ].map((item, i) => (
                        <div key={i} className={`flex justify-between items-center p-2 rounded-lg bg-white/40 border ${colors.border}`}>
                          <div>
                            <p className="font-bold text-[10px]" style={primaryColor ? { color: primaryColor } : {}}>{item.name}</p>
                            <p className="text-[8px] text-bark/40">House specialty</p>
                          </div>
                          <span className="font-bold" style={primaryColor ? { color: primaryColor } : {}}>{item.price}</span>
                        </div>
                      ))}
                    </div>

                    <div className="pt-2 text-center">
                      <button 
                        className={`w-full py-2 rounded-lg font-bold text-[9px] uppercase tracking-wider shadow-sm transition-all ${colors.buttonBg} ${colors.buttonText}`}
                        style={primaryColor ? { backgroundColor: primaryColor, color: getContrastColor(primaryColor) === "text-white" ? "#FFFFFF" : "#171717" } : {}}
                      >
                        Place Order Online
                      </button>
                    </div>
                  </div>

                  {/* Footer info */}
                  <footer className={`p-3 text-center text-[8px] text-bark/40 border-t ${colors.border} ${colors.headerBg}`}>
                    <p>© {new Date().getFullYear()} {businessName}. Powered by 247Food</p>
                  </footer>

                </div>
                )}

              </div>
            </div>

          </div>

        </div>
      )}

      <Snackbar open={toastOpen} message={toastMsg} onClose={() => setToastOpen(false)} />
    </div>
  );
}
