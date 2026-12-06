"use client";

import React, { useState, useEffect, useRef } from "react";
import { 
  QrCode, Download, Printer, Sliders, Check, Copy, Loader2, 
  Settings, Image as ImageIcon, Sparkles, Smartphone, HelpCircle 
} from "lucide-react";
import { Snackbar } from "@/components/ui/Snackbar";

type QRColorTheme = "forest" | "ocean" | "terracotta" | "burgundy" | "dark";

interface ColorPalette {
  name: string;
  primary: string;
  primaryBg: string;
  text: string;
  textMuted: string;
  accent: string;
  qrColor: string;
  primaryHex: string;
  textHex: string;
}

const isImageSrc = (src: string) => {
  if (!src) return false;
  const s = src.trim();
  if (s === "null" || s === "undefined" || s === "") return false;
  return s.startsWith("http://") || s.startsWith("https://") || s.startsWith("data:image/") || s.startsWith("/");
};

const PALETTES: Record<QRColorTheme, ColorPalette> = {
  forest: {
    name: "Forest Green",
    primary: "bg-[#0B4D3A]",
    primaryBg: "bg-[#0B4D3A]/5",
    text: "text-[#0B4D3A]",
    textMuted: "text-[#0B4D3A]/60",
    accent: "border-[#0B4D3A]/20",
    qrColor: "0B4D3A",
    primaryHex: "#0B4D3A",
    textHex: "#0B4D3A"
  },
  ocean: {
    name: "Deep Ocean",
    primary: "bg-[#1E3A8A]",
    primaryBg: "bg-[#1E3A8A]/5",
    text: "text-[#1E3A8A]",
    textMuted: "text-[#1E3A8A]/60",
    accent: "border-[#1E3A8A]/20",
    qrColor: "1E3A8A",
    primaryHex: "#1E3A8A",
    textHex: "#1E3A8A"
  },
  terracotta: {
    name: "Warm Terracotta",
    primary: "bg-[#A24823]",
    primaryBg: "bg-[#A24823]/5",
    text: "text-[#A24823]",
    textMuted: "text-[#A24823]/60",
    accent: "border-[#A24823]/20",
    qrColor: "A24823",
    primaryHex: "#A24823",
    textHex: "#A24823"
  },
  burgundy: {
    name: "Bistro Burgundy",
    primary: "bg-[#4C0519]",
    primaryBg: "bg-[#4C0519]/5",
    text: "text-[#4C0519]",
    textMuted: "text-[#4C0519]/60",
    accent: "border-[#4C0519]/20",
    qrColor: "4C0519",
    primaryHex: "#4C0519",
    textHex: "#4C0519"
  },
  dark: {
    name: "Sleek Charcoal",
    primary: "bg-[#171717]",
    primaryBg: "bg-[#171717]/5",
    text: "text-[#171717]",
    textMuted: "text-[#171717]/60",
    accent: "border-[#171717]/20",
    qrColor: "171717",
    primaryHex: "#171717",
    textHex: "#171717"
  }
};

export default function QRMenuPage() {
  const [slug, setSlug] = useState("bistro");
  const [logoImg, setLogoImg] = useState("");
  const [loading, setLoading] = useState(true);

  // Settings
  const [theme, setTheme] = useState<QRColorTheme>("forest");
  const [instructionText, setInstructionText] = useState("Scan to Order & Pay");
  const [subText, setSubText] = useState("View menu, place orders, and make payments directly from your phone.");
  const [includeLogo, setIncludeLogo] = useState(true);

  // QR Designer customizer states
  const [dotsType, setDotsType] = useState<any>("rounded");
  const [dotsColor, setDotsColor] = useState<string>("#0B4D3A");
  const [cornersType, setCornersType] = useState<any>("rounded");
  const [cornersColor, setCornersColor] = useState<string>("#0B4D3A");
  const [cornersDotType, setCornersDotType] = useState<any>("dot");
  const [cornersDotColor, setCornersDotColor] = useState<string>("#0B4D3A");
  const [qrBgColor, setQrBgColor] = useState<string>("#FFFFFF");
  const [logoSize, setLogoSize] = useState<number>(0.3);
  const [logoMargin, setLogoMargin] = useState<number>(6);
  const [cardBgColor, setCardBgColor] = useState<string>("#FFFFFF");
  const [cardTextColor, setCardTextColor] = useState<string>("#111827");

  // App download banner state
  const [includeAppDownload, setIncludeAppDownload] = useState(true);
  const [appDownloadText, setAppDownloadText] = useState("Download our App from the browser when you scan to order!");

  // Export settings
  const [exportFormat, setExportFormat] = useState<"png" | "svg">("png");
  const [exportSize, setExportSize] = useState<number>(1000);

  // Customizer active tab
  const [activeSection, setActiveSection] = useState<"style" | "colors" | "app">("style");

  // Snackbars
  const [toastOpen, setToastOpen] = useState(false);
  const [toastMsg, setToastMsg] = useState("");

  // QR Library Reference
  const [QrCodeStylingClass, setQrCodeStylingClass] = useState<any>(null);
  const previewQrRef = useRef<any>(null);
  const printQrRef = useRef<any>(null);
  const previewContainerRef = useRef<HTMLDivElement>(null);
  const printContainerRef = useRef<HTMLDivElement>(null);

  const triggerToast = (msg: string) => {
    setToastMsg(msg);
    setToastOpen(true);
  };

  // Load website settings and dynamically import QR Library
  useEffect(() => {
    const fetchSettings = async () => {
      setLoading(true);
      try {
        const token = localStorage.getItem("jwt_token");
        const res = await fetch("/api/website", {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json"
          }
        });
        if (res.ok) {
          const data = await res.json();
          setSlug(data.slug || "restaurant");
          setLogoImg(data.logoImg || "");
        }
      } catch (err) {
        console.error("Failed to load settings", err);
      } finally {
        setLoading(false);
      }
    };

    fetchSettings();

    // Client-side import for qr-code-styling wrapped in a state setter updater function
    import("qr-code-styling").then((mod) => {
      setQrCodeStylingClass(() => mod.default);
    });
  }, []);

  const activePalette = PALETTES[theme];

  // Sync color pickers with active theme preset initially
  useEffect(() => {
    const hexColor = `#${activePalette.qrColor}`;
    setDotsColor(hexColor);
    setCornersColor(hexColor);
    setCornersDotColor(hexColor);
    setCardTextColor(activePalette.primaryHex);
    setCardBgColor("#FFFFFF");
  }, [theme]);

  // Storefront URL logic
  const getStorefrontUrl = () => {
    const origin = typeof window !== "undefined" ? window.location.origin : "http://localhost:3000";
    return `${origin}/${slug}`;
  };

  const currentUrl = getStorefrontUrl();

  // Instantiate and update QR Code Styling instances
  useEffect(() => {
    if (!QrCodeStylingClass) return;

    const qrOptions = {
      width: 240,
      height: 240,
      type: "svg" as const,
      data: currentUrl,
      margin: 8,
      dotsOptions: {
        color: dotsColor,
        type: dotsType
      },
      backgroundOptions: {
        color: qrBgColor
      },
      cornersSquareOptions: {
        color: cornersColor,
        type: cornersType
      },
      cornersDotOptions: {
        color: cornersDotColor,
        type: cornersDotType
      },
      image: includeLogo && logoImg && isImageSrc(logoImg) ? logoImg : undefined,
      imageOptions: {
        crossOrigin: logoImg && isImageSrc(logoImg) && (logoImg.startsWith("data:") || logoImg.startsWith("/")) ? undefined : "anonymous",
        hideBackgroundDots: true,
        imageSizeFactor: logoSize,
        margin: logoMargin
      }
    };

    // Update or create preview QR canvas
    if (!previewQrRef.current) {
      previewQrRef.current = new QrCodeStylingClass(qrOptions);
    } else {
      previewQrRef.current.update(qrOptions);
    }

    if (previewContainerRef.current) {
      previewContainerRef.current.innerHTML = "";
      previewQrRef.current.append(previewContainerRef.current);
    }

    // Update or create print QR canvas
    const printOptions = {
      ...qrOptions,
      type: "svg" as const,
      width: 450,
      height: 450,
      margin: 15
    };

    if (!printQrRef.current) {
      printQrRef.current = new QrCodeStylingClass(printOptions);
    } else {
      printQrRef.current.update(printOptions);
    }

    if (printContainerRef.current) {
      printContainerRef.current.innerHTML = "";
      printQrRef.current.append(printContainerRef.current);
    }
  }, [
    QrCodeStylingClass,
    loading,
    currentUrl,
    dotsType,
    dotsColor,
    cornersType,
    cornersColor,
    cornersDotType,
    cornersDotColor,
    qrBgColor,
    includeLogo,
    logoImg,
    logoSize,
    logoMargin
  ]);

  const handleCopyLink = () => {
    navigator.clipboard.writeText(currentUrl);
    triggerToast("Storefront URL copied to clipboard!");
  };

  const handleDownload = () => {
    if (!previewQrRef.current) return;
    previewQrRef.current.download({
      name: `${slug}_storefront_qr`,
      extension: exportFormat,
      width: exportSize
    });
    triggerToast(`Downloading high-resolution ${exportFormat.toUpperCase()} QR (${exportSize}px)...`);
  };

  const handleDownloadFlyer = async () => {
    const cardElement = document.getElementById("flyer-card-preview");
    if (!cardElement) return;

    triggerToast("Generating high-resolution flyer image...");
    try {
      const html2canvas = (await import("html2canvas")).default;
      const canvas = await html2canvas(cardElement, {
        scale: 3.5, // High resolution pixel ratio for printing
        useCORS: true,
        backgroundColor: "#FFFFFF",
        logging: false
      });
      const link = document.createElement("a");
      link.download = `${slug}_tabletop_flyer.png`;
      link.href = canvas.toDataURL("image/png");
      link.click();
      triggerToast("Flyer card stand downloaded successfully!");
    } catch (err) {
      console.error("Failed to generate flyer image", err);
      triggerToast("Failed to export flyer card stand image.");
    }
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="p-4 sm:p-6 max-w-7xl mx-auto space-y-6 font-sans">
      <link 
        href="https://fonts.googleapis.com/css2?family=Outfit:wght@400;500;600;700;800;900&family=Playfair+Display:ital,wght@0,400..900;1,400..900&display=swap" 
        rel="stylesheet" 
      />
      
      {/* CSS Print & Preview Styles block */}
      <style dangerouslySetInnerHTML={{__html: `
        .qr-preview-container canvas, .qr-preview-container svg {
          width: 100% !important;
          height: 100% !important;
          max-width: 100% !important;
          max-height: 100% !important;
          object-fit: contain !important;
        }
        @media print {
          body {
            background: white !important;
            color: black !important;
          }
          #dashboard-layout-sidebar, 
          #dashboard-layout-header, 
          .no-print {
            display: none !important;
          }
          .print-container {
            display: flex !important;
            justify-content: center !important;
            align-items: center !important;
            position: fixed !important;
            inset: 0 !important;
            width: 100vw !important;
            height: 100vh !important;
            z-index: 99999 !important;
            background: white !important;
            padding: 0 !important;
            margin: 0 !important;
          }
          .print-card {
            border: 1px solid #E5E7EB !important;
            box-shadow: none !important;
            width: 105mm !important;
            height: 148mm !important; /* A6 aspect ratio */
            padding: ${includeAppDownload ? "12px 16px" : "24px"} !important;
            display: flex !important;
            flex-direction: column !important;
            justify-content: space-between !important;
            align-items: center !important;
            page-break-inside: avoid !important;
            position: relative !important;
            overflow: hidden !important;
          }
          .print-qr-canvas canvas {
            max-width: 100% !important;
            max-height: 100% !important;
            object-fit: contain !important;
          }
        }
      `}} />

      {/* Header */}
      <div className="flex justify-between items-center no-print">
        <div>
          <h1 className="font-serif text-2xl font-bold text-forest">Storefront QR Designer</h1>
          <p className="text-xs text-bark/50">Style, brand, and design custom tabletop flyers and high-res printouts for storefront ordering.</p>
        </div>
      </div>

      {loading ? (
        <div className="flex flex-col items-center justify-center py-20 text-bark/40 no-print">
          <Loader2 className="w-8 h-8 animate-spin text-olive mb-2" />
          <span className="text-sm font-semibold">Loading Customizer configurations...</span>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start no-print">
          
          {/* Left Column: Customizer Panel (5 Cols) */}
          <div className="lg:col-span-5 space-y-4 order-2 lg:order-1">
            
            {/* Customizer Tabs */}
            <div className="flex bg-cream border border-sand/15 rounded-xl p-1 shadow-sm gap-1 overflow-x-auto scrollbar-none">
              <button
                onClick={() => setActiveSection("style")}
                className={`flex-grow sm:flex-1 py-1.5 sm:py-2 text-[9px] sm:text-[10px] font-bold uppercase tracking-wider rounded-lg transition-all flex items-center justify-center gap-1 cursor-pointer whitespace-nowrap min-w-[70px] ${
                  activeSection === "style" ? "bg-white text-forest shadow-xs" : "text-bark/50 hover:text-bark hover:bg-white/40"
                }`}
              >
                <Sliders className="w-3.5 h-3.5" /> Shapes
              </button>
              <button
                onClick={() => setActiveSection("colors")}
                className={`flex-grow sm:flex-1 py-1.5 sm:py-2 text-[9px] sm:text-[10px] font-bold uppercase tracking-wider rounded-lg transition-all flex items-center justify-center gap-1 cursor-pointer whitespace-nowrap min-w-[100px] ${
                  activeSection === "colors" ? "bg-white text-forest shadow-xs" : "text-bark/50 hover:text-bark hover:bg-white/40"
                }`}
              >
                <Settings className="w-3.5 h-3.5" /> Colors & Logo
              </button>
              <button
                onClick={() => setActiveSection("app")}
                className={`flex-grow sm:flex-1 py-1.5 sm:py-2 text-[9px] sm:text-[10px] font-bold uppercase tracking-wider rounded-lg transition-all flex items-center justify-center gap-1 cursor-pointer whitespace-nowrap min-w-[90px] ${
                  activeSection === "app" ? "bg-white text-forest shadow-xs" : "text-bark/50 hover:text-bark hover:bg-white/40"
                }`}
              >
                <Smartphone className="w-3.5 h-3.5" /> App Callout
              </button>
            </div>

            {/* TAB CONTENT: QR Code Pattern / Shapes */}
            {activeSection === "style" && (
              <div className="bg-cream border border-sand/15 rounded-2xl p-5 shadow-sm space-y-4 animate-fade-in">
                <h3 className="text-xs font-bold text-forest uppercase tracking-wider border-b border-sand/10 pb-2 mb-3">
                  QR Pattern Styles
                </h3>

                {/* Dot Type */}
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-bark/50 uppercase tracking-wider block">QR Code Body Pattern</label>
                  <select
                    value={dotsType}
                    onChange={e => setDotsType(e.target.value)}
                    className="w-full bg-white text-xs rounded-lg border border-sand/15 px-3 py-2 outline-none focus:border-olive font-semibold text-forest cursor-pointer shadow-xs"
                  >
                    <option value="square">Classic Squares (Pixelated)</option>
                    <option value="rounded">Modern Rounded</option>
                    <option value="extra-rounded">Super Rounded Dots</option>
                    <option value="dots">Fine Small Dots</option>
                    <option value="classy">High-End Classy</option>
                    <option value="classy-rounded">Fluid Classy Rounded</option>
                  </select>
                </div>

                {/* Corner Eyes Shape */}
                <div className="space-y-1.5 pt-1">
                  <label className="text-[10px] font-bold text-bark/50 uppercase tracking-wider block">Corner Frame (Outer Eye)</label>
                  <select
                    value={cornersType}
                    onChange={e => setCornersType(e.target.value)}
                    className="w-full bg-white text-xs rounded-lg border border-sand/15 px-3 py-2 outline-none focus:border-olive font-semibold text-forest cursor-pointer shadow-xs"
                  >
                    <option value="square">Sharp Square</option>
                    <option value="dot">Soft Dot</option>
                    <option value="rounded">Elegant Rounded</option>
                    <option value="extra-rounded">Extra Circular</option>
                  </select>
                </div>

                {/* Corner Eyeball Shape */}
                <div className="space-y-1.5 pt-1">
                  <label className="text-[10px] font-bold text-bark/50 uppercase tracking-wider block">Corner Center (Inner Eyeball)</label>
                  <select
                    value={cornersDotType}
                    onChange={e => setCornersDotType(e.target.value)}
                    className="w-full bg-white text-xs rounded-lg border border-sand/15 px-3 py-2 outline-none focus:border-olive font-semibold text-forest cursor-pointer shadow-xs"
                  >
                    <option value="square">Sharp Square</option>
                    <option value="dot">Solid Circle</option>
                    <option value="rounded">Smooth Rounded</option>
                  </select>
                </div>
              </div>
            )}

            {/* TAB CONTENT: Custom Colors & Brand Logo */}
            {activeSection === "colors" && (
              <div className="bg-cream border border-sand/15 rounded-2xl p-5 shadow-sm space-y-4 animate-fade-in">
                <h3 className="text-xs font-bold text-forest uppercase tracking-wider border-b border-sand/10 pb-2 mb-3">
                  Branding Themes & Custom Colors
                </h3>

                {/* Color Theme Quick Presets */}
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-bark/50 uppercase tracking-wider block">Flyer Palette Preset</label>
                  <div className="flex gap-2">
                    {(Object.keys(PALETTES) as QRColorTheme[]).map(pKey => {
                      const pal = PALETTES[pKey];
                      return (
                        <button
                          key={pKey}
                          onClick={() => setTheme(pKey)}
                          className={`w-8 h-8 rounded-full border flex items-center justify-center transition-all cursor-pointer ${
                            theme === pKey ? "border-forest ring-2 ring-forest/20 scale-105" : "border-sand/20 hover:scale-105"
                          }`}
                          style={{ backgroundColor: `#${pal.qrColor}` }}
                          title={pal.name}
                        >
                          {theme === pKey && <Check className="w-4 h-4 text-cream" />}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Individual Color Customizers */}
                <div className="grid grid-cols-2 gap-3 pt-2">
                  <div className="space-y-1.5">
                    <label className="text-[9px] font-bold text-bark/50 uppercase tracking-wider block">QR Pattern Color</label>
                    <div className="flex items-center gap-1.5">
                      <input
                        type="color"
                        value={dotsColor}
                        onChange={e => setDotsColor(e.target.value)}
                        className="w-8 h-8 rounded border border-sand/20 cursor-pointer p-0.5"
                      />
                      <input 
                        type="text" 
                        value={dotsColor.toUpperCase()} 
                        onChange={e => setDotsColor(e.target.value)}
                        className="w-full bg-white text-[10px] rounded border border-sand/15 px-1.5 py-1 text-center font-mono font-bold text-forest uppercase"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[9px] font-bold text-bark/50 uppercase tracking-wider block">Eye Frame Color</label>
                    <div className="flex items-center gap-1.5">
                      <input
                        type="color"
                        value={cornersColor}
                        onChange={e => setCornersColor(e.target.value)}
                        className="w-8 h-8 rounded border border-sand/20 cursor-pointer p-0.5"
                      />
                      <input 
                        type="text" 
                        value={cornersColor.toUpperCase()} 
                        onChange={e => setCornersColor(e.target.value)}
                        className="w-full bg-white text-[10px] rounded border border-sand/15 px-1.5 py-1 text-center font-mono font-bold text-forest uppercase"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[9px] font-bold text-bark/50 uppercase tracking-wider block">Eyeball Color</label>
                    <div className="flex items-center gap-1.5">
                      <input
                        type="color"
                        value={cornersDotColor}
                        onChange={e => setCornersDotColor(e.target.value)}
                        className="w-8 h-8 rounded border border-sand/20 cursor-pointer p-0.5"
                      />
                      <input 
                        type="text" 
                        value={cornersDotColor.toUpperCase()} 
                        onChange={e => setCornersDotColor(e.target.value)}
                        className="w-full bg-white text-[10px] rounded border border-sand/15 px-1.5 py-1 text-center font-mono font-bold text-forest uppercase"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[9px] font-bold text-bark/50 uppercase tracking-wider block">Background Color</label>
                    <div className="flex items-center gap-1.5">
                      <input
                        type="color"
                        value={qrBgColor}
                        onChange={e => setQrBgColor(e.target.value)}
                        className="w-8 h-8 rounded border border-sand/20 cursor-pointer p-0.5"
                      />
                      <input 
                        type="text" 
                        value={qrBgColor.toUpperCase()} 
                        onChange={e => setQrBgColor(e.target.value)}
                        className="w-full bg-white text-[10px] rounded border border-sand/15 px-1.5 py-1 text-center font-mono font-bold text-forest uppercase"
                      />
                    </div>
                  </div>
                </div>

                {/* Flyer Card Colors */}
                <div className="border-t border-sand/10 pt-4 space-y-3">
                  <h4 className="text-[10px] font-bold text-forest uppercase tracking-wider">Flyer Card Design</h4>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1.5">
                      <label className="text-[9px] font-bold text-bark/50 uppercase tracking-wider block">Card Background</label>
                      <div className="flex items-center gap-1.5">
                        <input
                          type="color"
                          value={cardBgColor}
                          onChange={e => setCardBgColor(e.target.value)}
                          className="w-8 h-8 rounded border border-sand/20 cursor-pointer p-0.5"
                        />
                        <input 
                          type="text" 
                          value={cardBgColor.toUpperCase()} 
                          onChange={e => setCardBgColor(e.target.value)}
                          className="w-full bg-white text-[10px] rounded border border-sand/15 px-1.5 py-1 text-center font-mono font-bold text-forest uppercase"
                        />
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-[9px] font-bold text-bark/50 uppercase tracking-wider block">Card Text Color</label>
                      <div className="flex items-center gap-1.5">
                        <input
                          type="color"
                          value={cardTextColor}
                          onChange={e => setCardTextColor(e.target.value)}
                          className="w-8 h-8 rounded border border-sand/20 cursor-pointer p-0.5"
                        />
                        <input 
                          type="text" 
                          value={cardTextColor.toUpperCase()} 
                          onChange={e => setCardTextColor(e.target.value)}
                          className="w-full bg-white text-[10px] rounded border border-sand/15 px-1.5 py-1 text-center font-mono font-bold text-forest uppercase"
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Logo Overlay Customizer */}
                <div className="border-t border-sand/10 pt-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold text-bark/50 uppercase tracking-wider">Embed Brand Logo</span>
                    <button
                      type="button"
                      onClick={() => setIncludeLogo(!includeLogo)}
                      className={`w-10 h-6 rounded-full transition-colors relative cursor-pointer ${
                        includeLogo ? "bg-forest" : "bg-sand/30"
                      }`}
                    >
                      <div className={`w-4 h-4 rounded-full bg-white absolute top-1 transition-all ${
                        includeLogo ? "right-1" : "left-1"
                      }`} />
                    </button>
                  </div>

                  {includeLogo && logoImg && (
                    <div className="space-y-2.5 pt-1 animate-fade-in">
                      <div className="flex items-center gap-2 bg-white/60 p-2 rounded-xl border border-sand/10">
                        {isImageSrc(logoImg) ? (
                          <img src={logoImg} alt="Brand Logo" className="w-10 h-10 object-cover rounded-full border border-sand/10 shadow-xs" />
                        ) : (
                          <div className="w-10 h-10 rounded-full flex items-center justify-center bg-white border border-sand/10 text-lg shadow-xs">
                            {logoImg}
                          </div>
                        )}
                        <div>
                          <p className="text-[10px] font-bold text-forest uppercase">Active Logo</p>
                          <p className="text-[8px] text-bark/40 font-semibold font-mono truncate max-w-[150px]">Using brand logo image</p>
                        </div>
                      </div>
                      <div className="space-y-1">
                        <div className="flex justify-between text-[9px] font-bold text-bark/50 uppercase">
                          <span>Logo Scale</span>
                          <span className="font-mono text-forest">{Math.round(logoSize * 100)}%</span>
                        </div>
                        <input
                          type="range"
                          min="0.15"
                          max="0.45"
                          step="0.05"
                          value={logoSize}
                          onChange={e => setLogoSize(Number(e.target.value))}
                          className="w-full h-1 bg-sand/30 rounded-lg appearance-none cursor-pointer accent-forest"
                        />
                      </div>
                      <div className="space-y-1">
                        <div className="flex justify-between text-[9px] font-bold text-bark/50 uppercase">
                          <span>Clearance Padding</span>
                          <span className="font-mono text-forest">{logoMargin}px</span>
                        </div>
                        <input
                          type="range"
                          min="2"
                          max="12"
                          step="1"
                          value={logoMargin}
                          onChange={e => setLogoMargin(Number(e.target.value))}
                          className="w-full h-1 bg-sand/30 rounded-lg appearance-none cursor-pointer accent-forest"
                        />
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* TAB CONTENT: App Download Promo Callout */}
            {activeSection === "app" && (
              <div className="bg-cream border border-sand/15 rounded-2xl p-5 shadow-sm space-y-4 animate-fade-in">
                <h3 className="text-xs font-bold text-forest uppercase tracking-wider border-b border-sand/10 pb-2 mb-3">
                  App Promotion Options
                </h3>

                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold text-bark/50 uppercase tracking-wider">Include Download App Footer</span>
                  <button
                    type="button"
                    onClick={() => setIncludeAppDownload(!includeAppDownload)}
                    className={`w-10 h-6 rounded-full transition-colors relative cursor-pointer ${
                      includeAppDownload ? "bg-forest" : "bg-sand/30"
                    }`}
                  >
                    <div className={`w-4 h-4 rounded-full bg-white absolute top-1 transition-all ${
                      includeAppDownload ? "right-1" : "left-1"
                    }`} />
                  </button>
                </div>

                {includeAppDownload && (
                  <div className="space-y-2 pt-1 animate-fade-in">
                    <label className="text-[10px] font-bold text-bark/50 uppercase tracking-wider block mb-1">Download Callout text</label>
                    <textarea
                      value={appDownloadText}
                      onChange={e => setAppDownloadText(e.target.value)}
                      placeholder="e.g. Download our App for faster ordering & rewards!"
                      rows={3}
                      className="w-full bg-white text-xs rounded-lg border border-sand/15 px-3 py-2 outline-none focus:border-olive font-semibold text-bark/70 resize-none shadow-xs"
                    />
                    <div className="flex items-center gap-1.5 text-[9px] text-bark/40 font-semibold leading-normal pt-1 bg-white/40 p-2.5 rounded-lg border border-dashed border-sand/15">
                      <HelpCircle className="w-3.5 h-3.5 text-olive shrink-0" />
                      <span>The QR code will direct scanners to your storefront where they can install the App. This message reminds them!</span>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Customizer Headers Custom Text */}
            <div className="bg-cream border border-sand/15 rounded-2xl p-5 shadow-sm space-y-4">
              <h3 className="text-xs font-bold text-forest uppercase tracking-wider border-b border-sand/10 pb-2 mb-2">
                Flyer Headings Text
              </h3>
              <div className="space-y-3">
                <div>
                  <label className="text-[10px] font-bold text-bark/50 uppercase tracking-wider block mb-1">Instruction Title</label>
                  <input
                    value={instructionText}
                    onChange={e => setInstructionText(e.target.value)}
                    placeholder="e.g. Scan to Order"
                    className="w-full bg-white text-xs rounded-lg border border-sand/15 px-3 py-2 outline-none focus:border-olive font-bold text-forest shadow-xs"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold text-bark/50 uppercase tracking-wider block mb-1">Helpful Subtext</label>
                  <textarea
                    value={subText}
                    onChange={e => setSubText(e.target.value)}
                    placeholder="e.g. View menu and order from table"
                    rows={2}
                    className="w-full bg-white text-xs rounded-lg border border-sand/15 px-3 py-2 outline-none focus:border-olive font-semibold text-bark/70 resize-none shadow-xs"
                  />
                </div>
              </div>
            </div>

          </div>

          {/* Right Column: Premium Tabletop Stand Visual Mockup (7 Cols) */}
          <div className="lg:col-span-7 flex flex-col items-center gap-6 order-1 lg:order-2 w-full">
            
            <div className="flex flex-col items-center select-none w-full max-w-[360px] animate-fade-in">
              
              {/* Physical-looking acrylic stand mockup flyer */}
              <div 
                data-tour-id="qr-generator"
                id="flyer-card-preview" 
                className="w-full rounded-2xl flex flex-col items-center justify-between text-center relative overflow-hidden aspect-[1/1.4] transition-all"
                style={{ 
                  backgroundColor: cardBgColor, 
                  border: "1px solid #E5E7EB", 
                  boxShadow: "0 25px 50px -12px rgb(0 0 0 / 0.25)",
                  padding: includeAppDownload ? "12px 16px" : "24px"
                }}
              >
                
                {/* Color Accent Ribbon */}
                <div 
                  className="absolute top-0 inset-x-0 h-4 rounded-t-2xl" 
                  style={{ backgroundColor: activePalette.primaryHex }}
                />

                {/* Brand Branding Area */}
                <div className="space-y-1" style={{ marginTop: includeAppDownload ? "4px" : "16px" }}>
                  {includeLogo && logoImg && isImageSrc(logoImg) ? (
                    <img 
                      src={logoImg} 
                      alt="Brand Logo" 
                      className="w-12 h-12 rounded-full mx-auto object-cover shadow-sm"
                      style={{ border: "1px solid #E5E7EB" }} 
                    />
                  ) : (
                    <div 
                      className="w-10 h-10 rounded-full mx-auto flex items-center justify-center text-white font-extrabold text-sm"
                      style={{ backgroundColor: activePalette.primaryHex, fontFamily: "'Playfair Display', Georgia, serif" }}
                    >
                      {includeLogo && logoImg && logoImg.trim() !== "null" && logoImg.trim() !== "undefined"
                        ? logoImg
                        : slug.slice(0, 1).toUpperCase()}
                    </div>
                  )}
                  <h3 className="capitalize tracking-tight leading-tight text-center break-words max-w-[240px] mx-auto" style={{ color: cardTextColor, fontFamily: "'Playfair Display', Georgia, serif", fontWeight: 900, fontSize: includeAppDownload ? "14px" : "16px" }}>
                    {slug.replace(/-/g, " ")}
                  </h3>
                </div>

                {/* Dynamic Designer QR Canvas Holder */}
                <div 
                  className="relative p-2 rounded-xl flex items-center justify-center aspect-square"
                  style={{ 
                    border: "1px dashed #D1D5DB", 
                    backgroundColor: "#FFFFFF",
                    width: includeAppDownload ? "128px" : "192px",
                    height: includeAppDownload ? "128px" : "192px",
                    margin: includeAppDownload ? "2px 0" : "16px 0"
                  }}
                >
                  <div ref={previewContainerRef} className="w-full h-full flex items-center justify-center qr-preview-container max-w-full max-h-full" />
                </div>

                {/* Storefront scan instructions */}
                <div className="space-y-1 z-10 px-1 mb-1">
                  <span 
                    className="text-[8px] font-bold uppercase tracking-widest px-2.5 py-0.5 rounded-full"
                    style={{ 
                      color: activePalette.textHex, 
                      backgroundColor: "#F3F4F6", 
                      border: `1px solid ${activePalette.primaryHex}33`,
                      fontFamily: "'Outfit', 'Inter', sans-serif"
                    }}
                  >
                    Official Storefront QR
                  </span>
                  <h2 className="pt-1 leading-tight text-center" style={{ color: cardTextColor, fontFamily: "'Playfair Display', Georgia, serif", fontWeight: 900, fontSize: includeAppDownload ? "16px" : "18px" }}>
                    {instructionText}
                  </h2>
                  <p className="leading-tight max-w-[240px] mx-auto text-center" style={{ color: `${cardTextColor}CC`, fontFamily: "'Outfit', 'Inter', sans-serif", fontWeight: 600, fontSize: includeAppDownload ? "8.5px" : "10px" }}>
                    {subText}
                  </p>
                </div>

                {/* Download App block banner */}
                {includeAppDownload && (
                  <div 
                    className="w-full mt-2 pt-2 flex items-center justify-between text-left gap-3"
                    style={{ borderTop: "1px dashed #D1D5DB" }}
                  >
                    <div className="space-y-1 flex-1 min-w-0">
                      <h4 className="uppercase tracking-wider flex items-center gap-1" style={{ color: cardTextColor, fontFamily: "'Outfit', 'Inter', sans-serif", fontWeight: 800, fontSize: includeAppDownload ? "8px" : "9px" }}>
                        <Smartphone className="w-3 h-3 text-olive" style={{ color: activePalette.primaryHex }} /> Get the Mobile App
                      </h4>
                      <p className="leading-tight font-medium line-clamp-2" style={{ color: `${cardTextColor}99`, fontFamily: "'Outfit', 'Inter', sans-serif", fontWeight: 500, fontSize: includeAppDownload ? "7px" : "7.5px" }}>
                        {appDownloadText}
                      </p>
                    </div>
                    <div className="flex gap-1 shrink-0">
                      <div 
                        className="rounded-[3px] px-1 py-0.5 text-[5px] font-bold flex items-center gap-0.5"
                        style={{ backgroundColor: "#000000", color: "#FFFFFF", border: "1px solid #111827", fontFamily: "'Outfit', 'Inter', sans-serif" }}
                      >
                        <span className="text-[4px]"></span> iOS
                      </div>
                      <div 
                        className="rounded-[3px] px-1 py-0.5 text-[5px] font-bold flex items-center gap-0.5"
                        style={{ backgroundColor: "#000000", color: "#FFFFFF", border: "1px solid #111827", fontFamily: "'Outfit', 'Inter', sans-serif" }}
                      >
                        <span className="text-[4px]" style={{ color: "#34A853" }}>▶</span> Android
                      </div>
                    </div>
                  </div>
                )}

              </div>

              {/* Wooden / Acrylic Table Stand base */}
              <div className="w-56 h-3 bg-neutral-800 rounded-lg shadow-lg -mt-1.5 z-20 border-b-2 border-neutral-900" />
              <div className="w-48 h-1 bg-neutral-900/40 rounded-full blur-xs mt-0.5 animate-pulse" />
            </div>

            {/* Quick Actions & High Resolution Exports Panel */}
            <div className="w-full max-w-[360px] bg-cream border border-sand/15 rounded-2xl p-5 space-y-4">
              
              {/* Print/Flyer quick actions */}
              <div className="space-y-3">
                <div className="flex items-center justify-between text-xs border-b border-sand/10 pb-2">
                  <span className="font-semibold text-bark/40">Point-of-Scan Link:</span>
                  <button 
                    onClick={handleCopyLink}
                    className="flex items-center gap-1 text-forest hover:text-forest-dark font-bold cursor-pointer transition-colors"
                  >
                    <Copy className="w-3.5 h-3.5" /> Copy link
                  </button>
                </div>
                <p className="text-[9px] text-bark/60 font-mono break-all bg-white border border-sand/10 rounded-lg px-2 py-1.5 select-all">
                  {currentUrl}
                </p>
                <button 
                  onClick={handlePrint}
                  className="w-full flex items-center justify-center gap-2 bg-olive hover:bg-olive-dark text-cream text-[10px] font-bold uppercase py-3 rounded-lg cursor-pointer transition-all shadow-sm"
                >
                  <Printer className="w-4 h-4" /> Print Flyer Card Stand
                </button>
              </div>

              {/* High Resolution Exporter Customizer */}
              <div className="border-t border-sand/10 pt-4 space-y-3">
                <h4 className="text-[10px] font-bold text-forest uppercase tracking-wider flex items-center gap-1">
                  <Download className="w-3.5 h-3.5 text-olive" /> Export High Resolution File
                </h4>
                
                <div className="grid grid-cols-2 gap-2">
                  <div className="space-y-1">
                    <label className="text-[8px] font-bold text-bark/50 uppercase tracking-wider block">Format</label>
                    <select
                      value={exportFormat}
                      onChange={e => setExportFormat(e.target.value as any)}
                      className="w-full bg-white text-xs rounded-lg border border-sand/15 px-2.5 py-1.5 outline-none font-semibold text-forest cursor-pointer shadow-xs"
                    >
                      <option value="png">PNG (Raster Image)</option>
                      <option value="svg">SVG (Vector Graph)</option>
                    </select>
                  </div>
                  
                  <div className="space-y-1">
                    <label className="text-[8px] font-bold text-bark/50 uppercase tracking-wider block">Resolution Size</label>
                    <select
                      value={exportSize}
                      onChange={e => setExportSize(Number(e.target.value))}
                      className="w-full bg-white text-xs rounded-lg border border-sand/15 px-2.5 py-1.5 outline-none font-semibold text-forest cursor-pointer shadow-xs"
                    >
                      <option value="500">500px (Medium)</option>
                      <option value="1000">1000px (High Resolution)</option>
                      <option value="2000">2000px (Ultra-High print)</option>
                    </select>
                  </div>
                </div>

                <div className="space-y-2.5 pt-1">
                  <button 
                    data-tour-id="qr-download"
                    onClick={handleDownloadFlyer}
                    className="w-full flex items-center justify-center gap-2 bg-forest hover:bg-forest-dark text-cream text-[10px] font-bold uppercase py-3 rounded-lg cursor-pointer transition-all shadow-sm"
                  >
                    <Smartphone className="w-3.5 h-3.5 text-olive" /> Download Stand Flyer Image
                  </button>
                  <button 
                    onClick={handleDownload}
                    className="w-full flex items-center justify-center gap-2 bg-cream hover:bg-sand/10 border border-sand/30 text-forest text-[9px] font-bold uppercase py-2 rounded-lg cursor-pointer transition-all"
                  >
                    <Sparkles className="w-3 h-3 text-olive" /> Download QR Code Only
                  </button>
                </div>
              </div>

            </div>

          </div>

        </div>
      )}

      {/* Hidden Full-screen overlay print target */}
      <div className="print-container hidden">
        <div 
          className="print-card text-center flex flex-col justify-between items-center"
          style={{ backgroundColor: cardBgColor, border: `1px solid #E5E7EB` }}
        >
          
          {/* Color Accent Ribbon */}
          <div 
            className="absolute top-0 inset-x-0 h-4 rounded-t-2xl" 
            style={{ backgroundColor: activePalette.primaryHex }}
          />

          {/* Print Header */}
          <div className="space-y-1" style={{ marginTop: includeAppDownload ? "4px" : "16px" }}>
            {includeLogo && logoImg ? (
              <img src={logoImg} alt="Brand Logo" className="w-12 h-12 rounded-full mx-auto object-cover border border-sand/15" />
            ) : (
              <div 
                className="w-10 h-10 rounded-full mx-auto flex items-center justify-center text-white font-extrabold"
                style={{ backgroundColor: activePalette.primaryHex, fontFamily: "'Playfair Display', Georgia, serif" }}
              >
                {slug.slice(0, 1).toUpperCase()}
              </div>
            )}
            <h2 className="capitalize tracking-tight leading-tight text-center break-words max-w-[280px] mx-auto" style={{ color: cardTextColor, fontFamily: "'Playfair Display', Georgia, serif", fontWeight: 900, fontSize: includeAppDownload ? "18px" : "24px" }}>{slug.replace(/-/g, " ")}</h2>
          </div>

          {/* Print QR Code Wrapper */}
          <div 
            className="relative p-2 rounded-xl flex items-center justify-center aspect-square"
            style={{ 
              border: "1px dashed #D1D5DB", 
              backgroundColor: "#FFFFFF",
              width: includeAppDownload ? "128px" : "192px",
              height: includeAppDownload ? "128px" : "192px",
              margin: includeAppDownload ? "2px 0" : "16px 0"
            }}
          >
            <div ref={printContainerRef} className="w-full h-full flex items-center justify-center print-qr-canvas max-w-full max-h-full" />
          </div>

          {/* Print Flyer stand instructions */}
          <div className="space-y-1 z-10 px-1 mb-1">
            <span 
              className="text-[8px] font-bold uppercase tracking-widest px-2.5 py-0.5 rounded-full"
              style={{ 
                color: activePalette.textHex, 
                backgroundColor: "#F3F4F6", 
                border: `1px solid ${activePalette.primaryHex}33`,
                fontFamily: "'Outfit', 'Inter', sans-serif"
              }}
            >
              Official Storefront QR
            </span>
            <h1 className="pt-1 leading-tight text-center" style={{ color: cardTextColor, fontFamily: "'Playfair Display', Georgia, serif", fontWeight: 900, fontSize: includeAppDownload ? "18px" : "22px" }}>
              {instructionText}
            </h1>
            <p className="leading-tight max-w-[280px] mx-auto text-center" style={{ color: `${cardTextColor}CC`, fontFamily: "'Outfit', 'Inter', sans-serif", fontWeight: 600, fontSize: includeAppDownload ? "9.5px" : "11px" }}>
              {subText}
            </p>
          </div>

          {/* Print App Download block banner */}
          {includeAppDownload && (
            <div 
              className="w-full mt-2 pt-2 flex items-center justify-between text-left gap-3"
              style={{ borderTop: "1px dashed #D1D5DB" }}
            >
              <div className="space-y-1 flex-1 min-w-0">
                <h4 className="uppercase tracking-wider flex items-center gap-1" style={{ color: cardTextColor, fontFamily: "'Outfit', 'Inter', sans-serif", fontWeight: 800, fontSize: includeAppDownload ? "8px" : "9px" }}>
                  <Smartphone className="w-3 h-3 text-olive" style={{ color: activePalette.primaryHex }} /> Get the Mobile App
                </h4>
                <p className="leading-tight font-medium line-clamp-2" style={{ color: `${cardTextColor}99`, fontFamily: "'Outfit', 'Inter', sans-serif", fontWeight: 500, fontSize: includeAppDownload ? "7px" : "7.5px" }}>
                  {appDownloadText}
                </p>
              </div>
              <div className="flex gap-1 shrink-0">
                <div 
                  className="rounded-[3px] px-1 py-0.5 text-[5px] font-bold flex items-center gap-0.5"
                  style={{ backgroundColor: "#000000", color: "#FFFFFF", border: "1px solid #111827", fontFamily: "'Outfit', 'Inter', sans-serif" }}
                >
                  <span className="text-[4px]"></span> iOS
                </div>
                <div 
                  className="rounded-[3px] px-1 py-0.5 text-[5px] font-bold flex items-center gap-0.5"
                  style={{ backgroundColor: "#000000", color: "#FFFFFF", border: "1px solid #111827", fontFamily: "'Outfit', 'Inter', sans-serif" }}
                >
                  <span className="text-[4px]" style={{ color: "#34A853" }}>▶</span> Android
                </div>
              </div>
            </div>
          )}

        </div>
      </div>

      <Snackbar isOpen={toastOpen} message={toastMsg} onClose={() => setToastOpen(false)} />
    </div>
  );
}
