"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Utensils,
  ArrowRight,
  XCircle,
  CheckCircle,
  Receipt,
  CreditCard,
  Package,
  Users,
  BarChart3,
  Smile,
  ShieldCheck,
  TrendingDown,
  Zap,
  Rocket,
  Monitor,
  Boxes,
  PieChart,
  LayoutDashboard,
  Check,
  AlertTriangle,
  Menu,
  X,
  ChevronDown,
  Globe
} from "lucide-react";

import { Dialog } from "@/components/ui/Dialog";
import { Snackbar } from "@/components/ui/Snackbar";
import { Button } from "@/components/ui/Button";
import { TextField } from "@/components/ui/TextField";

const countryData = {
  global: {
    regionName: "Global",
    currency: "$",
    profitMargin: "8%",
    labourCost: "30%",
    foodCost: "30%",
    deliveryShare: "30%",
    laborSubhead: "30% of turnover",
    foodSubhead: "30% of restaurant revenue",
    commissionRange: "15–35%",
    orderIncrease: "$2.50",
    compoundText: "thousands of dollars",
    competitorCount: "1,000,000+",
    regionScope: "world",
    reservationOnline: "60%",
    protectText: "Protect Every Dollar",
    protectTitle: "The Restaurant Operating System That Protects Every Dollar.",
    heroSubtitle: "Restaurants operate on an average profit margin of just 8%.",
    totalSpentText: "nearly 60% of every $1 earned",
    primeCost: "60%",
    impactNumber: "+$18,500",
  },
  nigeria: {
    regionName: "Nigeria",
    currency: "₦",
    profitMargin: "12%",
    labourCost: "20%",
    foodCost: "45%",
    deliveryShare: "35%",
    laborSubhead: "20% of turnover",
    foodSubhead: "45% of restaurant revenue",
    commissionRange: "10–30%",
    orderIncrease: "₦2,000",
    compoundText: "millions of Naira",
    competitorCount: "120,000+",
    regionScope: "Nigeria",
    reservationOnline: "45%",
    protectText: "Protect Every Naira",
    protectTitle: "The Restaurant Operating System That Protects Every Naira.",
    heroSubtitle: "Nigerian restaurants operate on an average profit margin of just 12%.",
    totalSpentText: "nearly 65% of every ₦1 earned",
    primeCost: "65%",
    impactNumber: "+₦4,800,000",
  },
  uk: {
    regionName: "UK",
    currency: "£",
    profitMargin: "7.5%",
    labourCost: "31.2%",
    foodCost: "28.9%",
    deliveryShare: "27%",
    laborSubhead: "31.2% of turnover",
    foodSubhead: "29% of restaurant revenue",
    commissionRange: "15–35%",
    orderIncrease: "£2",
    compoundText: "thousands of pounds",
    competitorCount: "89,600+",
    regionScope: "UK",
    reservationOnline: "63%",
    protectText: "Protect Every Pound",
    protectTitle: "The Restaurant Operating System That Protects Every Pound.",
    heroSubtitle: "UK restaurants operate on an average profit margin of just 7.5%.",
    totalSpentText: "nearly 60% of every £1 earned",
    primeCost: "60.1%",
    impactNumber: "+£18,200",
  },
} as const;

const calculatorConfig = {
  global: {
    currency: "$",
    aovMin: 10,
    aovMax: 100,
    aovStep: 1,
    creditPrice: 0.15,
    baseFee: 50,
    legacyPosBase: 300,
    legacyPosRate: 0.02,
    deliveryRate: 0.20,
  },
  uk: {
    currency: "£",
    aovMin: 10,
    aovMax: 100,
    aovStep: 1,
    creditPrice: 0.15,
    baseFee: 50,
    legacyPosBase: 300,
    legacyPosRate: 0.02,
    deliveryRate: 0.20,
  },
  nigeria: {
    currency: "₦",
    aovMin: 5000,
    aovMax: 50000,
    aovStep: 500,
    creditPrice: 100,
    baseFee: 30000,
    legacyPosBase: 150000,
    legacyPosRate: 0.015,
    deliveryRate: 0.15,
  }
} as const;

function AnimatedNumber({ value }: { value: string | number }) {
  const [displayValue, setDisplayValue] = useState("");

  useEffect(() => {
    const valueStr = String(value);
    const match = valueStr.match(/^([^\d\.]*)([\d\.,]+)([^\d\.]*)$/);
    if (!match) {
      setDisplayValue(valueStr);
      return;
    }

    const prefix = match[1];
    const rawNumberStr = match[2];
    const suffix = match[3];

    const hasCommas = rawNumberStr.includes(",");
    const decimalPlaces = (rawNumberStr.split(".")[1] || "").length;
    const endValue = parseFloat(rawNumberStr.replace(/,/g, ""));

    if (isNaN(endValue)) {
      setDisplayValue(valueStr);
      return;
    }

    const duration = 1000;
    const startTime = performance.now();
    let animationFrameId: number;

    const updateNumber = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const easeProgress = 1 - Math.pow(1 - progress, 4);
      const currentValue = easeProgress * endValue;
      
      let formattedNum = currentValue.toFixed(decimalPlaces);
      if (hasCommas) {
        const parts = formattedNum.split(".");
        parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ",");
        formattedNum = parts.join(".");
      }

      setDisplayValue(`${prefix}${formattedNum}${suffix}`);

      if (progress < 1) {
        animationFrameId = requestAnimationFrame(updateNumber);
      } else {
        setDisplayValue(valueStr);
      }
    };

    animationFrameId = requestAnimationFrame(updateNumber);

    return () => {
      cancelAnimationFrame(animationFrameId);
    };
  }, [value]);

  return <span>{displayValue}</span>;
}

export default function LandingPage() {
  const router = useRouter();

  // Auto-redirect logged-in users to dashboard
  useEffect(() => {
    const token = localStorage.getItem("jwt_token");
    if (token) {
      const role = localStorage.getItem("user_role");
      const redirectPath = role === "PlatformAdmin" ? "/dashboard/platform-admin" : "/dashboard";
      router.replace(redirectPath);
    }
  }, [router]);

  const [isScrolled, setIsScrolled] = useState(false);
  const [demoOpen, setDemoOpen] = useState(false);
  const [successToast, setSuccessToast] = useState(false);
  const [toastMsg, setToastMsg] = useState("");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Country Selector state
  const [selectedCountry, setSelectedCountry] = useState("global");
  const [countryDropdownOpen, setCountryDropdownOpen] = useState(false);

  // ROI Calculator state
  const [monthlyOrders, setMonthlyOrders] = useState(2000);
  const [aov, setAov] = useState(30);
  const [compareOption, setCompareOption] = useState<"delivery" | "pos">("delivery");

  // Adjust default AOV on country switch
  useEffect(() => {
    if (selectedCountry === "nigeria") {
      setAov(15000);
    } else {
      setAov(30);
    }
  }, [selectedCountry]);

  const countries = [
    { code: "global", label: "Global", flagType: "icon" },
    { code: "nigeria", label: "Nigeria", flagType: "flag", flagCode: "ng" },
    { code: "uk", label: "UK", flagType: "flag", flagCode: "gb" },
  ] as const;

  const currentCountry = countries.find((c) => c.code === selectedCountry) || countries[0];

  const renderFlag = (c: typeof countries[number], className = "w-4.5 h-3.5") => {
    if (c.flagType === "icon") {
      return <Globe className="w-3.5 h-3.5 text-forest/70" />;
    }
    return (
      <img
        src={`https://flagcdn.com/${c.flagCode}.svg`}
        className={`${className} object-cover rounded-sm shadow-[0_0_1px_rgba(0,0,0,0.3)]`}
        alt={c.label}
      />
    );
  };

  // Form Fields
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [restaurantName, setRestaurantName] = useState("");
  const [loading, setLoading] = useState(false);

  // Handle header blur/shadow on scroll
  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 20) {
        setIsScrolled(true);
      } else {
        setIsScrolled(false);
      }
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Intersection Observer for fade-up animations
  useEffect(() => {
    const observerOptions = {
      root: null,
      rootMargin: "0px",
      threshold: 0.1,
    };

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
        }
      });
    }, observerOptions);

    const elements = document.querySelectorAll(".fade-up");
    elements.forEach((el) => observer.observe(el));

    return () => {
      elements.forEach((el) => observer.unobserve(el));
    };
  }, []);

  const handleDemoSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading) return;

    setLoading(true);

    const whatsappMessage = `Hi! I would like to request a demo for my247food.\n\nName: ${fullName}\nEmail: ${email}\nPhone: ${phone}\nRestaurant Name: ${restaurantName}`;
    const whatsappUrl = `https://api.whatsapp.com/send?phone=447462778088&text=${encodeURIComponent(whatsappMessage)}`;

    try {
      await fetch("/api/demo-requests", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          fullName,
          email,
          phone,
          restaurantName,
        }),
      });
    } catch (err) {
      console.error("Failed to store demo request, proceeding to WhatsApp", err);
    } finally {
      setLoading(false);
      setDemoOpen(false);
      setFullName("");
      setEmail("");
      setPhone("");
      setRestaurantName("");
      window.open(whatsappUrl, "_blank");
    }
  };

  return (
    <div className="bg-ivory text-forest font-sans overflow-x-hidden min-h-screen">
      {/* Header */}
      <header
        className={`fixed top-0 left-0 right-0 z-50 h-20 flex items-center justify-between px-6 md:px-12 transition-all duration-300 ${
          isScrolled
            ? "bg-cream/95 shadow-md backdrop-blur-md border-b border-sand/10"
            : "bg-cream/80 backdrop-blur-sm border-b border-transparent"
        }`}
      >
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-forest text-cream flex items-center justify-center">
            <Utensils className="w-4 h-4" />
          </div>
          <span className="font-serif text-2xl font-semibold text-forest tracking-wide">247Food</span>
        </div>

        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center gap-8">
          <Link href="/features" className="text-sm font-medium text-forest hover:text-forest-dark transition-colors flex items-center gap-1 font-semibold">
            Features & Benefits ⚡
          </Link>
          <a href="#use-cases" className="text-sm font-medium text-bark/70 hover:text-forest transition-colors">
            Use Cases
          </a>
          <Link href="/design-system" className="text-sm font-medium text-olive hover:text-forest transition-colors bg-olive/5 px-3 py-1 rounded-md">
            Design Catalog 🧪
          </Link>
          <div className="flex items-center gap-3">
            {/* Country Selector Dropdown */}
            <div className="relative">
              <button
                onClick={() => setCountryDropdownOpen(!countryDropdownOpen)}
                className="flex items-center gap-2 px-3 py-1.5 rounded-full border border-sand/20 hover:border-olive/50 bg-cream/50 hover:bg-cream text-forest text-xs font-semibold uppercase tracking-[.08em] transition-all duration-200 active:scale-95 cursor-pointer shadow-sm"
              >
                <span className="flex items-center justify-center shrink-0 w-5 h-4">{renderFlag(currentCountry)}</span>
                <span>{currentCountry.label}</span>
                <ChevronDown className={`w-3.5 h-3.5 text-bark/60 transition-transform duration-200 ${countryDropdownOpen ? "rotate-180" : ""}`} />
              </button>

              {countryDropdownOpen && (
                <>
                  <div 
                    className="fixed inset-0 z-40" 
                    onClick={() => setCountryDropdownOpen(false)} 
                  />
                  <div className="absolute right-0 mt-2 w-40 bg-white/95 backdrop-blur-md border border-sand/20 rounded-2xl shadow-xl py-1.5 z-50 animate-fade-in origin-top-right transform transition-all duration-200">
                    {countries.map((c) => (
                      <button
                        key={c.code}
                        onClick={() => {
                          setSelectedCountry(c.code);
                          setCountryDropdownOpen(false);
                          triggerToast(`Switched region to ${c.label}`);
                        }}
                        className={`w-full flex items-center justify-between px-4 py-2 text-left text-xs uppercase tracking-wider font-medium hover:bg-olive/10 transition-colors cursor-pointer ${
                          selectedCountry === c.code ? "text-olive font-semibold bg-olive/5" : "text-forest/80"
                        }`}
                      >
                        <div className="flex items-center gap-2.5">
                          <span className="flex items-center justify-center shrink-0 w-5 h-4">{renderFlag(c)}</span>
                          <span>{c.label}</span>
                        </div>
                        {selectedCountry === c.code && (
                          <Check className="w-3.5 h-3.5 text-olive" />
                        )}
                      </button>
                    ))}
                  </div>
                </>
              )}
            </div>

            <Link href="/login" className="text-forest text-xs uppercase tracking-[.12em] font-medium px-5 py-2.5 rounded-full hover:bg-forest/5 transition-colors">
              Log In
            </Link>
            <Button variant="contained" size="sm" onClick={() => setDemoOpen(true)}>
              Book a Demo
            </Button>
          </div>
        </nav>

        {/* Mobile Menu Icon */}
        <div className="md:hidden flex items-center gap-3">
          <Link href="/design-system" className="text-xs font-medium text-olive bg-olive/5 px-2.5 py-1 rounded-md">
            Catalog
          </Link>
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="w-9 h-9 rounded-lg flex items-center justify-center hover:bg-forest/5 transition-colors"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </header>

      {/* Mobile Drawer Navigation */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 top-20 z-40 bg-cream/95 flex flex-col p-6 space-y-4 border-t border-sand/10 animate-fade-in md:hidden">
          {/* Mobile Region Selector */}
          <div className="py-2 border-b border-sand/5">
            <span className="text-[10px] uppercase tracking-[.15em] text-bark/50 font-semibold block mb-2.5">Select Region</span>
            <div className="grid grid-cols-3 gap-2">
              {countries.map((c) => (
                <button
                  key={c.code}
                  onClick={() => {
                    setSelectedCountry(c.code);
                    triggerToast(`Switched region to ${c.label}`);
                  }}
                  className={`flex items-center justify-center gap-2 py-2.5 px-2 rounded-xl border text-xs font-semibold uppercase tracking-[.05em] transition-all duration-200 active:scale-95 cursor-pointer ${
                    selectedCountry === c.code
                      ? "bg-olive text-cream border-olive shadow-sm"
                      : "bg-cream/40 text-forest border-sand/25 hover:border-olive/30"
                  }`}
                >
                  <span className="flex items-center justify-center shrink-0 w-5 h-4">{renderFlag(c)}</span>
                  <span>{c.label}</span>
                </button>
              ))}
            </div>
          </div>

          <Link
            href="/features"
            onClick={() => setMobileMenuOpen(false)}
            className="text-lg font-medium text-forest py-2 border-b border-sand/5 flex items-center justify-between"
          >
            <span>Features & Benefits Flashcards</span>
            <span className="text-xs bg-forest/10 text-forest px-2 py-0.5 rounded-full font-bold">Interactive</span>
          </Link>
          <a
            href="#use-cases"
            onClick={() => setMobileMenuOpen(false)}
            className="text-lg font-medium text-forest py-2 border-b border-sand/5"
          >
            Use Cases
          </a>
          <Link
            href="/design-system"
            onClick={() => setMobileMenuOpen(false)}
            className="text-lg font-medium text-olive py-2 border-b border-sand/5"
          >
            Design System Catalog 🧪
          </Link>
          <div className="pt-4 flex flex-col gap-3">
            <Link
              href="/login"
              onClick={() => setMobileMenuOpen(false)}
              className="w-full text-center text-forest text-xs uppercase tracking-[.12em] font-medium py-3 rounded-xl border border-sand/15"
            >
              Log In
            </Link>
            <Button variant="contained" className="w-full" size="sm" onClick={() => { setMobileMenuOpen(false); setDemoOpen(true); }}>
              Book a Demo
            </Button>
          </div>
        </div>
      )}

      {/* Hero Section */}
      <section className="relative pt-32 pb-24 md:pt-40 md:pb-36 px-6 md:px-12 min-h-[95vh] flex items-center bg-ivory overflow-hidden">
        {/* Decorative elements */}
        <div className="absolute top-0 right-0 -mr-64 -mt-64 w-[600px] h-[600px] rounded-full bg-olive/5 filter blur-3xl" />
        <div className="absolute bottom-0 left-0 -ml-64 -mb-64 w-[600px] h-[600px] rounded-full bg-terracotta/5 filter blur-3xl" />

        <div className="max-w-7xl mx-auto w-full relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-16 items-center">
            
            {/* Left Column: Context copy */}
            <div className="lg:col-span-7 fade-up">
              <span className="inline-flex items-center gap-2 text-[10px] uppercase tracking-[.25em] font-bold bg-olive/10 text-olive px-3.5 py-2 rounded-full mb-6">
                <span className="w-2 h-2 rounded-full bg-olive animate-ping" />
                Restaurant Operating System
              </span>

              <h1 className="font-serif text-4xl md:text-5xl lg:text-6xl font-medium text-forest leading-[1.1] tracking-tight mb-6">
                {countryData[selectedCountry as keyof typeof countryData].protectTitle}
              </h1>

              <p className="text-xl font-medium text-olive mb-6">
                {countryData[selectedCountry as keyof typeof countryData].heroSubtitle}
              </p>

              <p className="text-base text-bark/80 leading-relaxed mb-8 max-w-xl">
                When your profit margins are that thin, every leakage directly threatens your viability. <strong>my247.food</strong> provides the unified operational control you need to secure your revenue, automate labor scheduling, and minimize food cost waste.
              </p>

              <div className="flex flex-wrap items-center gap-4 mb-8">
                <button
                  onClick={() => setDemoOpen(true)}
                  className="bg-forest text-cream text-sm uppercase tracking-[.12em] font-medium px-8 py-4 rounded-full hover:bg-forest-dark hover:shadow-xl hover:-translate-y-0.5 transition-all shadow-lg active:scale-[.97] flex items-center gap-2 cursor-pointer"
                >
                  Request a Demo <ArrowRight className="w-4 h-4" />
                </button>
              </div>

              {/* Trust indicator */}
              <div className="flex items-center gap-4 pt-4 border-t border-sand/15">
                <div className="flex -space-x-2">
                  <div className="w-8 h-8 rounded-full bg-olive/35 border-2 border-white flex items-center justify-center text-[10px] font-bold text-forest">A</div>
                  <div className="w-8 h-8 rounded-full bg-terracotta/35 border-2 border-white flex items-center justify-center text-[10px] font-bold text-white">B</div>
                  <div className="w-8 h-8 rounded-full bg-sand/35 border-2 border-white flex items-center justify-center text-[10px] font-bold text-forest">C</div>
                </div>
                <p className="text-xs text-bark/60">
                  Trusted by operators across {countryData[selectedCountry as keyof typeof countryData].regionScope === "world" ? "global regions" : `the ${countryData[selectedCountry as keyof typeof countryData].regionScope}`}.
                </p>
              </div>
            </div>

            {/* Right Column: Visual Margin & Cost Breakdown Card */}
            <div className="lg:col-span-5 fade-up delay-200">
              <div className="bg-white border border-sand/20 rounded-3xl p-8 shadow-2xl relative overflow-hidden backdrop-blur-md">
                <div className="absolute top-0 right-0 w-24 h-24 bg-terracotta/5 rounded-full filter blur-xl" />
                
                {/* Margin Spotlight */}
                <div className="flex items-center justify-between border-b border-sand/10 pb-6 mb-6">
                  <div>
                    <span className="text-[10px] uppercase tracking-widest text-bark/50 font-bold mb-1 block">Restaurant Margin Reality</span>
                    <h3 className="font-serif text-5xl md:text-6xl font-medium text-terracotta">
                      <AnimatedNumber value={countryData[selectedCountry as keyof typeof countryData].profitMargin} />
                    </h3>
                    <p className="text-xs text-bark/70 mt-1">Average net profit margin</p>
                  </div>
                  <div className="w-16 h-16 rounded-full border-4 border-dashed border-terracotta/30 flex items-center justify-center text-xs font-serif text-terracotta font-semibold animate-[spin_40s_linear_infinite]">
                    <AnimatedNumber value={countryData[selectedCountry as keyof typeof countryData].profitMargin} />
                  </div>
                </div>

                {/* Leakage List */}
                <p className="text-xs uppercase tracking-wider text-forest/40 font-bold mb-4">Every Single Leak Cuts Your Margin</p>
                <div className="space-y-4">
                  {[
                    { label: "Wasted Food Ingredients", desc: <span>Food takes ~<AnimatedNumber value={countryData[selectedCountry as keyof typeof countryData].foodCost} /> of your revenue</span>, icon: "🍅", color: "text-terracotta bg-terracotta/10" },
                    { label: "Labor Inefficiencies", desc: <span>Labor takes ~<AnimatedNumber value={countryData[selectedCountry as keyof typeof countryData].labourCost} /> of your turnover</span>, icon: "⏰", color: "text-olive bg-olive/10" },
                    { label: "High Delivery Fees", desc: <span>Delivery takes ~<AnimatedNumber value={countryData[selectedCountry as keyof typeof countryData].deliveryShare} /> of order share</span>, icon: "🛵", color: "text-forest bg-forest/10" },
                  ].map((leak, idx) => (
                    <div key={idx} className="flex gap-4 items-start p-3 rounded-2xl border border-sand/5 hover:border-sand/15 hover:bg-cream/20 transition-all duration-300">
                      <span className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 text-lg ${leak.color}`}>{leak.icon}</span>
                      <div>
                        <h4 className="text-xs font-bold text-forest">{leak.label}</h4>
                        <div className="text-[11px] text-bark/60 mt-0.5">{leak.desc}</div>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Compound callout */}
                <div className="bg-ivory border border-sand/15 rounded-2xl p-4 mt-6 text-center">
                  <p className="text-xs text-forest/80 font-medium">
                    Combined Cost: <strong className="text-forest text-sm font-bold"><AnimatedNumber value={countryData[selectedCountry as keyof typeof countryData].primeCost} /></strong> of total revenue before rent & taxes.
                  </p>
                </div>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* Metrics & Opportunities Section */}
      <section className="py-24 bg-forest text-cream relative overflow-hidden">
        <div className="absolute top-0 right-0 -mr-32 -mt-32 w-96 h-96 bg-olive rounded-full mix-blend-multiply filter blur-3xl opacity-15" />
        <div className="absolute bottom-0 left-0 -ml-32 -mb-32 w-96 h-96 bg-terracotta rounded-full mix-blend-multiply filter blur-3xl opacity-15" />

        <div className="max-w-7xl mx-auto px-6 md:px-12 relative z-10">
          <div className="text-center max-w-3xl mx-auto mb-20 fade-up">
            <span className="text-[10px] uppercase tracking-[.3em] text-sand font-bold mb-4 block">Metrics That Determine Success</span>
            <h2 className="font-serif text-4xl md:text-5xl font-medium mb-6">
              Built to Improve the Numbers That Matter.
            </h2>
            <p className="text-cream/70 text-sm max-w-xl mx-auto">
              You can't manage what you don't measure. 247Food keeps your benchmark metrics visible, actionable, and optimized in real-time.
            </p>
          </div>

          {/* Large Stat Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 mb-20 fade-up">
            {[
              {
                value: countryData[selectedCountry as keyof typeof countryData].labourCost,
                label: "Average labour cost",
                desc: `Benchmark standard: ~30%`,
              },
              {
                value: countryData[selectedCountry as keyof typeof countryData].foodCost,
                label: "Average food cost",
                desc: `Benchmark standard: ~28%`,
              },
              {
                value: countryData[selectedCountry as keyof typeof countryData].deliveryShare,
                label: "Delivery & Takeaway Share",
                desc: "Percentage of total orders",
              },
              {
                value: countryData[selectedCountry as keyof typeof countryData].profitMargin,
                label: "Average net profit margin",
                desc: "Your remaining margin safety",
              }
            ].map((stat, idx) => (
              <div key={idx} className="bg-white/5 border border-white/10 rounded-3xl p-8 text-center backdrop-blur-sm hover:bg-white/[0.08] hover:border-sand/40 hover:-translate-y-1.5 transition-all duration-500 group relative">
                {/* Glow effect */}
                <div className="absolute inset-0 bg-gradient-to-b from-white/[0.03] to-transparent opacity-0 group-hover:opacity-100 transition-opacity rounded-3xl" />
                
                <p className="text-6xl md:text-7xl font-serif font-light tracking-tight mb-4 group-hover:scale-105 transition-transform duration-500 bg-gradient-to-br bg-clip-text text-transparent from-sand to-sand/80">
                  <AnimatedNumber value={stat.value} />
                </p>
                <h4 className="text-xs uppercase tracking-[.15em] text-cream font-bold mb-2">{stat.label}</h4>
                <p className="text-[11px] text-cream/55">{stat.desc}</p>
              </div>
            ))}
          </div>

          <div className="text-center max-w-3xl mx-auto mb-20 fade-up">
            <p className="text-lg md:text-xl text-sand font-medium leading-relaxed italic">
              "Nearly {countryData[selectedCountry as keyof typeof countryData].totalSpentText} spent on labour and food before rent, utilities, insurance, marketing or taxes."
            </p>
          </div>

          {/* Redesigned 1% Calculator Board */}
          <div className="bg-forest-dark border border-white/15 rounded-3xl p-8 md:p-14 shadow-2xl relative overflow-hidden fade-up">
            <div className="absolute top-0 right-0 -mr-20 -mt-20 w-80 h-80 bg-olive rounded-full mix-blend-overlay filter blur-3xl opacity-10" />
            
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center relative z-10">
              <div className="lg:col-span-7">
                <span className="text-[10px] uppercase tracking-[.25em] text-sand font-bold mb-3 block">Cumulative Power</span>
                <h3 className="font-serif text-3xl md:text-4xl text-cream mb-6">Every 1% Realized Matters.</h3>
                <p className="text-sm text-cream/70 leading-relaxed mb-8 max-w-lg">
                  A single percentage point feels small on a spreadsheet. But when applied daily across your entire operational surface, the gains compound dramatically.
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {[
                    { title: "Reduce Food Cost by 1%", desc: "Smart waste & recipe tracking" },
                    { title: "Reduce Labour Cost by 1%", desc: "Precise shift planning vs sales data" },
                    { title: "Serve just 5 more tables daily", desc: "Shaving minutes off table turnaround" },
                    { title: <span>Increase average order by <AnimatedNumber value={countryData[selectedCountry as keyof typeof countryData].orderIncrease} /></span>, desc: "Upselling & seamless QR orders" }
                  ].map((item, idx) => (
                    <div key={idx} className="bg-white/5 border border-white/5 p-4 rounded-2xl flex gap-3">
                      <CheckCircle className="w-5 h-5 text-sand shrink-0 mt-0.5" />
                      <div>
                        <h4 className="text-xs font-bold text-cream">{item.title}</h4>
                        <p className="text-[11px] text-cream/60 mt-0.5">{item.desc}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="lg:col-span-5 bg-gradient-to-br from-olive/20 to-olive/5 border border-sand/30 rounded-3xl p-8 text-center relative overflow-hidden">
                <p className="text-[10px] uppercase tracking-[.2em] text-sand font-bold mb-4">THE COMPOUND EFFECT</p>
                
                <span className="text-6xl md:text-7xl font-serif text-sand font-medium block mb-3">
                  <AnimatedNumber value={countryData[selectedCountry as keyof typeof countryData].impactNumber} />
                </span>
                <p className="text-xs text-cream/80 font-bold uppercase tracking-wider mb-6">
                  In Additional Annual Profit
                </p>
                
                <div className="h-px bg-sand/20 mb-6" />
                
                <p className="text-xs text-cream/60 leading-relaxed">
                  These small improvements compound into {countryData[selectedCountry as keyof typeof countryData].compoundText} saved for the average {countryData[selectedCountry as keyof typeof countryData].regionName} restaurant.
                </p>
              </div>
            </div>
          </div>

        </div>
      </section>

      {/* Solution Explorer Section */}
      <section className="py-24 bg-cream relative">
        <div className="max-w-7xl mx-auto px-6 md:px-12 text-center fade-up">
          <span className="text-[10px] uppercase tracking-[.3em] text-sand font-semibold mb-4 block">The Solution</span>
          <h2 className="font-serif text-4xl md:text-5xl font-medium text-forest mb-6">One system. Total control.</h2>
          <p className="text-lg text-bark/70 max-w-2xl mx-auto mb-16">
            We bring everything together so you can run your business with clarity.
          </p>

          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            <button
              onClick={() => triggerToast("Exploring Orders POS")}
              className="bg-white border border-sand/15 rounded-2xl p-6 hover:shadow-lg transition-all hover:-translate-y-1 group text-center cursor-pointer"
            >
              <div className="w-12 h-12 rounded-full bg-olive/10 flex items-center justify-center mx-auto mb-4 group-hover:bg-olive transition-colors">
                <Receipt className="w-5 h-5 text-olive group-hover:text-white transition-colors" />
              </div>
              <p className="font-medium text-forest">Orders</p>
            </button>
            <button
              onClick={() => triggerToast("Exploring Payment Terminals")}
              className="bg-white border border-sand/15 rounded-2xl p-6 hover:shadow-lg transition-all hover:-translate-y-1 group text-center cursor-pointer"
            >
              <div className="w-12 h-12 rounded-full bg-terracotta/10 flex items-center justify-center mx-auto mb-4 group-hover:bg-terracotta transition-colors">
                <CreditCard className="w-5 h-5 text-terracotta group-hover:text-white transition-colors" />
              </div>
              <p className="font-medium text-forest">Payments</p>
            </button>
            <button
              onClick={() => triggerToast("Exploring Stock Tracking")}
              className="bg-white border border-sand/15 rounded-2xl p-6 hover:shadow-lg transition-all hover:-translate-y-1 group text-center cursor-pointer"
            >
              <div className="w-12 h-12 rounded-full bg-forest/10 flex items-center justify-center mx-auto mb-4 group-hover:bg-forest transition-colors">
                <Package className="w-5 h-5 text-forest group-hover:text-white transition-colors" />
              </div>
              <p className="font-medium text-forest">Inventory</p>
            </button>
            <button
              onClick={() => triggerToast("Exploring Staff Roster")}
              className="bg-white border border-sand/15 rounded-2xl p-6 hover:shadow-lg transition-all hover:-translate-y-1 group text-center cursor-pointer"
            >
              <div className="w-12 h-12 rounded-full bg-sand/20 flex items-center justify-center mx-auto mb-4 group-hover:bg-sand transition-colors">
                <Users className="w-5 h-5 text-bark group-hover:text-white transition-colors" />
              </div>
              <p className="font-medium text-forest">Staff</p>
            </button>
            <button
              onClick={() => triggerToast("Exploring Daily Revenue Reports")}
              className="bg-white border border-sand/15 rounded-2xl p-6 hover:shadow-lg transition-all hover:-translate-y-1 group col-span-2 md:col-span-1 text-center cursor-pointer"
            >
              <div className="w-12 h-12 rounded-full bg-olive/10 flex items-center justify-center mx-auto mb-4 group-hover:bg-olive transition-colors">
                <BarChart3 className="w-5 h-5 text-olive group-hover:text-white transition-colors" />
              </div>
              <p className="font-medium text-forest">Reports</p>
            </button>
          </div>

          <div className="mt-8 flex items-center justify-center gap-4">
            <div className="h-px bg-sand/30 w-12" />
            <p className="font-serif text-xl italic text-olive">All in one place.</p>
            <div className="h-px bg-sand/30 w-12" />
          </div>
        </div>
      </section>

      {/* Features & Cost Management Section */}
      <section id="features" className="py-24 bg-cream border-t border-sand/15">
        <div className="max-w-7xl mx-auto px-6 md:px-12">
          <div className="mb-20 md:text-center fade-up">
            <span className="text-[10px] uppercase tracking-[.3em] text-sand font-semibold mb-4 block">Features</span>
            <h2 className="font-serif text-4xl md:text-5xl font-medium text-forest mb-6">Built to Control Your Margins.</h2>
          </div>

          <div className="space-y-32">
            {/* Feature 1: Labour Costs */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center fade-up">
              <div className="order-2 lg:order-1 relative">
                <div className="aspect-square md:aspect-[4/3] rounded-3xl overflow-hidden shadow-xl border border-sand/10">
                  <img
                    src="https://images.unsplash.com/photo-1552566626-52f8b828add9?auto=format&fit=crop&q=80&w=2070"
                    className="w-full h-full object-cover"
                    alt="Staff Scheduling"
                  />
                </div>
                {/* Floating card */}
                <div className="absolute -bottom-6 -right-6 bg-white p-6 rounded-2xl shadow-2xl border border-sand/10 max-w-[240px]">
                  <p className="text-[10px] uppercase tracking-wider text-bark/50 font-bold mb-1">Labour Cost</p>
                  <p className="text-4xl md:text-5xl font-bold font-serif text-forest mb-1">
                    <AnimatedNumber value={countryData[selectedCountry as keyof typeof countryData].labourCost} />
                  </p>
                  <p className="text-xs text-bark/70">Average of turnover</p>
                </div>
              </div>
              <div className="order-1 lg:order-2 lg:pl-10">
                <span className="inline-block text-[10px] uppercase tracking-widest font-bold bg-olive/15 text-olive px-3 py-1 rounded-full mb-4">
                  Controllable Expense
                </span>
                <h3 className="font-serif text-3xl md:text-4xl font-medium text-forest mb-4">
                  Labour Costs Are Your Largest Controllable Expense.
                </h3>
                <p className="text-sm font-medium text-olive/80 mb-6 uppercase tracking-wider">
                  Average {countryData[selectedCountry as keyof typeof countryData].regionName} restaurant labour cost: <AnimatedNumber value={countryData[selectedCountry as keyof typeof countryData].labourCost} /> of turnover
                </p>
                <p className="text-base text-bark/70 leading-relaxed mb-6">
                  Poor scheduling doesn't just waste wages. It increases overtime, creates idle staff, reduces service quality, and lowers profit.
                </p>
                <p className="text-xs uppercase tracking-wider text-forest/40 font-bold mb-3">my247.food automatically gives managers complete visibility across:</p>
                <div className="flex flex-wrap gap-2 mb-6">
                  {["Shift planning", "Attendance", "Clock-ins", "Overtime", "Labour %", "Sales vs Labour", "Productivity"].map((item) => (
                    <span key={item} className="inline-flex items-center gap-1.5 bg-white border border-sand/20 text-forest text-xs font-medium px-3 py-1.5 rounded-full">
                      <Check className="w-3.5 h-3.5 text-olive" /> {item}
                    </span>
                  ))}
                </div>
                <p className="font-serif text-lg italic text-olive">
                  Build schedules around demand—not guesswork.
                </p>
              </div>
            </div>

            {/* Feature 2: Food Cost */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center fade-up">
              <div className="lg:pr-10">
                <span className="inline-block text-[10px] uppercase tracking-widest font-bold bg-terracotta/15 text-terracotta px-3 py-1 rounded-full mb-4">
                  Profitability Driver
                </span>
                <h3 className="font-serif text-3xl md:text-4xl font-medium text-forest mb-4">
                  Food Cost Can Make Or Break Profitability.
                </h3>
                <p className="text-sm font-medium text-terracotta/80 mb-6 uppercase tracking-wider">
                  Food typically represents almost <AnimatedNumber value={countryData[selectedCountry as keyof typeof countryData].foodCost} /> of restaurant revenue
                </p>
                <p className="text-base text-bark/70 leading-relaxed mb-6">
                  One missing delivery. One forgotten stock count. One over-order. One spoilage event. One pricing mistake. They all reduce profit.
                </p>
                <p className="text-xs uppercase tracking-wider text-forest/40 font-bold mb-3">my247.food connects:</p>
                <div className="flex flex-wrap gap-2 mb-6">
                  {["Purchasing", "Suppliers", "Recipes", "Inventory", "Kitchen", "Sales", "Waste Tracking"].map((item) => (
                    <span key={item} className="inline-flex items-center gap-1.5 bg-white border border-sand/20 text-forest text-xs font-medium px-3 py-1.5 rounded-full">
                      <Check className="w-3.5 h-3.5 text-terracotta" /> {item}
                    </span>
                  ))}
                </div>
                <p className="font-serif text-lg italic text-terracotta">
                  Know exactly where every ingredient goes. Before it becomes expensive.
                </p>
              </div>
              <div className="relative">
                <div className="aspect-square md:aspect-[4/3] rounded-3xl overflow-hidden shadow-xl border border-sand/10">
                  <img
                    src="https://images.unsplash.com/photo-1600565193348-f74bd3c7ccdf?auto=format&fit=crop&q=80&w=2070"
                    className="w-full h-full object-cover"
                    alt="Chef organizing ingredients"
                  />
                </div>
                {/* Floating card */}
                <div className="absolute -bottom-6 -left-6 bg-white p-6 rounded-2xl shadow-2xl border border-sand/10 max-w-[240px]">
                  <p className="text-[10px] uppercase tracking-wider text-bark/50 font-bold mb-1">Food Cost Ratio</p>
                  <p className="text-4xl md:text-5xl font-bold font-serif text-terracotta mb-1">
                    <AnimatedNumber value={countryData[selectedCountry as keyof typeof countryData].foodCost} />
                  </p>
                  <p className="text-xs text-bark/70">Average of revenue</p>
                </div>
              </div>
            </div>

            {/* Feature 3: Delivery commission costs */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center fade-up">
              <div className="order-2 lg:order-1 relative">
                <div className="aspect-square md:aspect-[4/3] rounded-3xl overflow-hidden shadow-xl border border-sand/10">
                  <img
                    src="https://images.unsplash.com/photo-1526367790999-0150786686a2?auto=format&fit=crop&q=80&w=2071"
                    className="w-full h-full object-cover"
                    alt="Delivery Fulfillment"
                  />
                </div>
                {/* Floating card */}
                <div className="absolute -bottom-6 -right-6 bg-white p-6 rounded-2xl shadow-2xl border border-sand/10 max-w-[240px]">
                  <p className="text-[10px] uppercase tracking-wider text-bark/50 font-bold mb-1">Delivery Commission</p>
                  <p className="text-4xl md:text-5xl font-bold font-serif text-forest mb-1">
                    {countryData[selectedCountry as keyof typeof countryData].commissionRange}
                  </p>
                  <p className="text-xs text-bark/70">Charged by platforms</p>
                </div>
              </div>
              <div className="order-1 lg:order-2 lg:pl-10">
                <span className="inline-block text-[10px] uppercase tracking-widest font-bold bg-olive/15 text-olive px-3 py-1 rounded-full mb-4">
                  Margin Protection
                </span>
                <h3 className="font-serif text-3xl md:text-4xl font-medium text-forest mb-4">
                  Delivery Is Growing. So Are Commission Costs.
                </h3>
                <p className="text-sm font-medium text-olive/80 mb-6 uppercase tracking-wider">
                  Delivery now represents approximately <AnimatedNumber value={countryData[selectedCountry as keyof typeof countryData].deliveryShare} /> of restaurant revenue
                </p>
                <p className="text-base text-bark/70 leading-relaxed mb-6">
                  Yet delivery platforms can charge {countryData[selectedCountry as keyof typeof countryData].commissionRange} commission on every order. my247.food helps restaurants build stronger direct customer relationships through:
                </p>
                <div className="flex flex-wrap gap-2 mb-6">
                  {["QR Ordering", "Click & Collect", "Customer Loyalty", "Own Website Ordering", "Marketing Automation", "Customer Database"].map((item) => (
                    <span key={item} className="inline-flex items-center gap-1.5 bg-white border border-sand/20 text-forest text-xs font-medium px-3 py-1.5 rounded-full">
                      <Check className="w-3.5 h-3.5 text-olive" /> {item}
                    </span>
                  ))}
                </div>
                <p className="font-serif text-lg italic text-olive">
                  Every direct order protects more of your margin.
                </p>
              </div>
            </div>

            {/* Feature 4: Table turnover / Minute capacity */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center fade-up">
              <div className="lg:pr-10">
                <span className="inline-block text-[10px] uppercase tracking-widest font-bold bg-terracotta/15 text-terracotta px-3 py-1 rounded-full mb-4">
                  Seat Capacity
                </span>
                <h3 className="font-serif text-3xl md:text-4xl font-medium text-forest mb-4">
                  Every Minute Saved Creates Capacity.
                </h3>
                <p className="text-base text-bark/70 leading-relaxed mb-6">
                  A table occupied for 90 minutes instead of 75 minutes can mean serving significantly more customers during peak service without increasing rent. my247.food speeds up operations through:
                </p>
                <div className="flex flex-wrap gap-2 mb-6">
                  {["Digital Ordering", "Kitchen Display Systems", "Integrated POS", "Live Kitchen Status", "Table Management"].map((item) => (
                    <span key={item} className="inline-flex items-center gap-1.5 bg-white border border-sand/20 text-forest text-xs font-medium px-3 py-1.5 rounded-full">
                      <Check className="w-3.5 h-3.5 text-terracotta" /> {item}
                    </span>
                  ))}
                </div>
                <p className="font-serif text-lg italic text-terracotta">
                  Faster operations. Higher throughput. More revenue from the same dining room.
                </p>
              </div>
              <div className="relative">
                <div className="aspect-square md:aspect-[4/3] rounded-3xl overflow-hidden shadow-xl border border-sand/10">
                  <img
                    src="https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&q=80&w=1974"
                    className="w-full h-full object-cover"
                    alt="Active Dining Room"
                  />
                </div>
                {/* Floating card */}
                <div className="absolute -bottom-6 -left-6 bg-white p-6 rounded-2xl shadow-2xl border border-sand/10 max-w-[240px]">
                  <p className="text-[10px] uppercase tracking-wider text-bark/50 font-bold mb-1">Table Turnover</p>
                  <p className="text-4xl md:text-5xl font-bold font-serif text-terracotta mb-1">
                    -15 mins
                  </p>
                  <p className="text-xs text-bark/70">Average table cycle time</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Consolidation & Operations Grid Section */}
      <section className="py-24 bg-forest text-cream relative overflow-hidden">
        <div className="absolute inset-0 opacity-5" style={{ backgroundImage: 'url("data:image/svg+xml,%3Csvg width=\'60\' height=\'60\' viewBox=\'0 0 60 60\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Cpath d=\'M54 48c-2 0-3 1-4 2v4c1 1 2 2 4 2s3-1 4-2v-4c-1-1-2-2-4-2zm-42 0c-2 0-3 1-4 2v4c1 1 2 2 4 2s3-1 4-2v-4c-1-1-2-2-4-2z\' fill=\'%23ffffff\' fill-opacity=\'1\' fill-rule=\'evenodd\'/%3E%3C/svg%3E")' }} />
        <div className="max-w-7xl mx-auto px-6 md:px-12 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            
            {/* Column 1: Stop Managing Different Systems */}
            <div className="bg-white/5 border border-white/10 rounded-3xl p-8 flex flex-col justify-between hover:bg-white/[0.08] transition-all duration-300 backdrop-blur-sm">
              <div>
                <span className="text-[10px] uppercase tracking-wider text-sand font-bold mb-4 block">Unified Infrastructure</span>
                <h4 className="font-serif text-2xl font-medium mb-4">Stop Managing Different Systems.</h4>
                <p className="text-sm text-cream/70 leading-relaxed mb-6">
                  Most restaurants use POS, Inventory, Staff Scheduling, Reservations, Delivery Apps, Accounting, Customer Database, Reporting, and Payments. Nine different systems. Nine subscriptions. Nine logins. Nine disconnected data sources.
                </p>
              </div>
              <div className="bg-forest-dark p-6 rounded-2xl border border-white/5 mt-4">
                <p className="text-xs uppercase tracking-wider text-sand font-bold mb-2">my247.food replaces them with:</p>
                <ul className="space-y-1.5 text-xs text-cream/90 font-medium">
                  <li>• One Platform.</li>
                  <li>• One Login.</li>
                  <li>• One Dashboard.</li>
                  <li>• One Source of Truth.</li>
                </ul>
              </div>
            </div>

            {/* Column 2: Managers Should Run Restaurants */}
            <div className="bg-white/5 border border-white/10 rounded-3xl p-8 flex flex-col justify-between hover:bg-white/[0.08] transition-all duration-300 backdrop-blur-sm">
              <div>
                <span className="text-[10px] uppercase tracking-wider text-sand font-bold mb-4 block">Efficiency First</span>
                <h4 className="font-serif text-2xl font-medium mb-4">Your Managers Should Run Restaurants. Not Spreadsheets.</h4>
                <p className="text-sm text-cream/70 leading-relaxed mb-6">
                  Reduce manual administration. Reduce stock counting. Reduce paperwork. Reduce reconciliation. Reduce reporting time. Automate the work that doesn't generate revenue.
                </p>
              </div>
              <div className="bg-forest-dark p-6 rounded-2xl border border-white/5 mt-4">
                <p className="text-xs uppercase tracking-wider text-sand font-bold mb-2">Focus your team where it matters:</p>
                <ul className="space-y-1.5 text-xs text-cream/90 font-medium">
                  <li>• Customers.</li>
                  <li>• Food.</li>
                  <li>• Service.</li>
                  <li>• Growth.</li>
                </ul>
              </div>
            </div>

            {/* Column 3: Multi-Location Dashboard */}
            <div className="bg-white/5 border border-white/10 rounded-3xl p-8 flex flex-col justify-between hover:bg-white/[0.08] transition-all duration-300 backdrop-blur-sm">
              <div>
                <span className="text-[10px] uppercase tracking-wider text-sand font-bold mb-4 block">Multi-location Scale</span>
                <h4 className="font-serif text-2xl font-medium mb-4">Every Location. One Dashboard.</h4>
                <p className="text-sm text-cream/70 leading-relaxed mb-6">
                  Whether you operate 1 Restaurant, 5 Restaurants, 25 Restaurants, or 100+ Locations, my247.food gives leadership one live operational view across every branch. Compare Sales, Labour, Profit, Inventory, Waste, Staff Performance, and Location Rankings.
                </p>
              </div>
              <div className="bg-forest-dark p-6 rounded-2xl border border-white/5 mt-4">
                <p className="text-xs uppercase tracking-wider text-sand font-bold mb-2">Real-time Visibility:</p>
                <p className="text-xs text-cream/90 font-medium leading-relaxed">
                  Compare performance and control costs across all sites without waiting for end-of-month reports.
                </p>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* Real-time metrics section */}
      <section className="py-24 bg-cream relative">
        <div className="max-w-5xl mx-auto px-6 md:px-12 text-center fade-up">
          <span className="text-[10px] uppercase tracking-[.3em] text-sand font-semibold mb-4 block">Data-Driven Insights</span>
          <h2 className="font-serif text-4xl md:text-5xl font-medium text-forest mb-6">Know Your Restaurant In Real Time.</h2>
          <p className="text-lg text-bark/70 max-w-2xl mx-auto mb-12">
            Don't wait until month-end. Know today.
          </p>

          <div className="flex flex-wrap justify-center gap-3 mb-10 max-w-4xl mx-auto">
            {[
              "Revenue", "Profit", "Gross Margin", "Food Cost %", "Labour %", "Prime Cost", 
              "Best Sellers", "Slow Sellers", "Waste", "Stock Value", "Cash Flow", "Customer Spend"
            ].map((metric) => (
              <span key={metric} className="bg-white border border-sand/20 text-forest text-sm font-semibold uppercase tracking-[.05em] px-5 py-3 rounded-full shadow-sm">
                {metric}
              </span>
            ))}
          </div>

          <div className="mt-8 flex items-center justify-center gap-4">
            <div className="h-px bg-sand/30 w-12" />
            <p className="font-serif text-xl italic text-olive">Everything updates live. Every decision becomes data-driven.</p>
            <div className="h-px bg-sand/30 w-12" />
          </div>
        </div>
      </section>

      {/* Failure Hook & KPIs Section */}
      <section className="py-24 bg-ivory relative border-t border-b border-sand/15">
        <div className="max-w-7xl mx-auto px-6 md:px-12">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-start">
            
            {/* Failure Hook */}
            <div className="fade-up lg:sticky lg:top-24">
              <span className="text-[10px] uppercase tracking-widest text-terracotta font-bold block mb-4">Financial Reality</span>
              <h3 className="font-serif text-3xl md:text-4xl font-medium text-forest mb-6 leading-tight">
                Restaurants Don't Fail Because They Lack Customers.<br />
                <em className="text-terracotta italic not-serif block mt-2">They Fail Because They Lose Control Of Their Numbers.</em>
              </h3>
              <p className="text-lg text-bark/85 leading-relaxed mb-8">
                Food costs drift. Labour increases. Waste grows. Margins disappear. The businesses that survive are the ones that measure everything.
              </p>
              <div className="bg-cream border border-sand/15 p-6 rounded-2xl">
                <p className="text-forest text-base font-serif italic">
                  "my247.food was built for operators who want complete financial visibility."
                </p>
              </div>
            </div>

            {/* KPI grid */}
            <div className="bg-white border border-sand/12 rounded-3xl p-8 md:p-10 fade-up shadow-sm">
              <span className="text-[10px] uppercase tracking-widest text-olive font-bold block mb-4">Operational Metrics</span>
              <h3 className="font-serif text-2xl font-medium text-forest mb-2">Built Around Restaurant KPIs.</h3>
              <p className="text-sm text-bark/60 mb-8">Monitor over 100+ operational metrics, including:</p>
              <div className="grid grid-cols-2 gap-4">
                {[
                  "Revenue", "Gross Profit", "Net Sales", "Prime Cost", "Food Cost %", 
                  "Labour %", "Inventory Turnover", "Waste %", "Stock Variance", "Average Order Value", 
                  "Revenue Per Seat", "Revenue Per Hour", "Customer Frequency", "Staff Productivity", 
                  "Sales Per Employee", "Order Completion Time", "Table Turnover", "Kitchen Performance", 
                  "Delivery Performance", "Branch Performance"
                ].map((kpi) => (
                  <div key={kpi} className="flex items-center gap-2 border-b border-sand/10 pb-2">
                    <Check className="w-3.5 h-3.5 text-olive shrink-0" />
                    <span className="text-xs text-forest/90 font-medium">{kpi}</span>
                  </div>
                ))}
              </div>
              <p className="text-xs text-bark/50 font-bold uppercase tracking-wider text-center mt-8">
                Know what happened • Know why it happened • Know what to improve next
              </p>
            </div>

          </div>
        </div>
      </section>

      {/* Benchmarking Section */}
      <section className="py-24 bg-forest text-cream">
        <div className="max-w-7xl mx-auto px-6 md:px-12 text-center">
          <span className="text-[10px] uppercase tracking-[.3em] text-sand font-bold mb-4 block opacity-80">
            Industry Benchmarks
          </span>
          <h2 className="font-serif text-4xl md:text-5xl font-medium text-cream mb-16">
            The Numbers Speak For Themselves.
          </h2>

          <div className="grid grid-cols-2 md:grid-cols-5 gap-6 mb-16">
            <div className="fade-up bg-white/5 border border-white/5 rounded-2xl p-6 backdrop-blur-sm hover:bg-white/[0.08] hover:-translate-y-1.5 hover:border-white/20 hover:shadow-lg transition-all duration-300">
              <p className="text-4xl md:text-5xl font-serif text-sand font-medium mb-3">
                <AnimatedNumber value={countryData[selectedCountry as keyof typeof countryData].labourCost} />
              </p>
              <p className="text-xs text-cream/70 leading-relaxed">Average labour cost benchmark</p>
            </div>
            <div className="fade-up delay-100 bg-white/5 border border-white/5 rounded-2xl p-6 backdrop-blur-sm hover:bg-white/[0.08] hover:-translate-y-1.5 hover:border-white/20 hover:shadow-lg transition-all duration-300">
              <p className="text-4xl md:text-5xl font-serif text-sand font-medium mb-3">
                <AnimatedNumber value={countryData[selectedCountry as keyof typeof countryData].foodCost} />
              </p>
              <p className="text-xs text-cream/70 leading-relaxed">Average food cost benchmark</p>
            </div>
            <div className="fade-up delay-200 bg-white/5 border border-white/5 rounded-2xl p-6 backdrop-blur-sm hover:bg-white/[0.08] hover:-translate-y-1.5 hover:border-white/20 hover:shadow-lg transition-all duration-300">
              <p className="text-4xl md:text-5xl font-serif text-terracotta font-medium mb-3">
                <AnimatedNumber value="38%" />
              </p>
              <p className="text-xs text-cream/70 leading-relaxed">Annual hospitality staff turnover</p>
            </div>
            <div className="fade-up delay-300 bg-white/5 border border-white/5 rounded-2xl p-6 backdrop-blur-sm hover:bg-white/[0.08] hover:-translate-y-1.5 hover:border-white/20 hover:shadow-lg transition-all duration-300">
              <p className="text-4xl md:text-5xl font-serif text-sand font-medium mb-3">
                <AnimatedNumber value={countryData[selectedCountry as keyof typeof countryData].reservationOnline} />
              </p>
              <p className="text-xs text-cream/70 leading-relaxed">Booked online in the {countryData[selectedCountry as keyof typeof countryData].regionScope}</p>
            </div>
            <div className="fade-up delay-400 col-span-2 md:col-span-1 bg-white/5 border border-white/5 rounded-2xl p-6 backdrop-blur-sm hover:bg-white/[0.08] hover:-translate-y-1.5 hover:border-white/20 hover:shadow-lg transition-all duration-300">
              <p className="text-4xl md:text-5xl font-serif text-sand font-medium mb-3">
                <AnimatedNumber value={countryData[selectedCountry as keyof typeof countryData].competitorCount} />
              </p>
              <p className="text-xs text-cream/70 leading-relaxed">Restaurants across the {countryData[selectedCountry as keyof typeof countryData].regionScope}</p>
            </div>
          </div>

          <p className="font-serif text-xl italic text-sand max-w-2xl mx-auto">
            "The restaurants that win are the ones that operate smarter—not just harder."
          </p>
        </div>
      </section>

      {/* ROI Calculator Section */}
      <section className="py-24 bg-cream border-t border-sand/15 relative overflow-hidden">
        {/* Background blobs */}
        <div className="absolute top-0 left-0 -ml-24 -mt-24 w-80 h-80 bg-olive rounded-full mix-blend-multiply filter blur-3xl opacity-5" />
        <div className="absolute bottom-0 right-0 -mr-24 -mb-24 w-80 h-80 bg-terracotta rounded-full mix-blend-multiply filter blur-3xl opacity-5" />

        <div className="max-w-7xl mx-auto px-6 md:px-12 relative z-10">
          <div className="text-center max-w-3xl mx-auto mb-16 fade-up">
            <span className="text-[10px] uppercase tracking-[.3em] text-olive font-bold mb-4 block">
              ROI Calculator
            </span>
            <h2 className="font-serif text-4xl md:text-5xl font-medium text-forest mb-6">
              Calculate Your Real Savings.
            </h2>
            <p className="text-lg text-bark/70 leading-relaxed">
              Compare your current operational costs with our transparent, usage-based credit model. Only pay for what you process.
            </p>
          </div>

          {/* Interactive Calculator Box */}
          {(() => {
            const cfg = calculatorConfig[selectedCountry as keyof typeof calculatorConfig] || calculatorConfig.global;
            
            // Calculations
            const currentCost = compareOption === "delivery"
              ? monthlyOrders * aov * cfg.deliveryRate
              : cfg.legacyPosBase + (monthlyOrders * aov * cfg.legacyPosRate);

            const my247Cost = cfg.baseFee + (monthlyOrders * cfg.creditPrice);
            const savings = Math.max(0, currentCost - my247Cost);
            const roi = my247Cost > 0 ? (savings / my247Cost) * 100 : 0;

            return (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch fade-up">
                {/* Inputs Panel */}
                <div className="lg:col-span-7 bg-white/80 border border-sand/15 rounded-3xl p-8 md:p-10 shadow-lg backdrop-blur-sm flex flex-col justify-between">
                  <div>
                    <h3 className="font-serif text-2xl font-medium text-forest mb-6">Configure Your Volume</h3>
                    
                    {/* Compare option toggle selector */}
                    <div className="mb-8">
                      <label className="text-[10px] uppercase tracking-wider text-bark/60 font-bold block mb-3">
                        Compare Against
                      </label>
                      <div className="bg-cream p-1.5 rounded-xl border border-sand/15 grid grid-cols-2 gap-1.5">
                        <button
                          type="button"
                          onClick={() => setCompareOption("delivery")}
                          className={`py-3 rounded-lg text-xs uppercase tracking-wider font-semibold transition-all cursor-pointer ${
                            compareOption === "delivery"
                              ? "bg-forest text-cream shadow-md"
                              : "text-forest/70 hover:text-forest"
                          }`}
                        >
                          Delivery Apps ({Math.round(cfg.deliveryRate * 100)}% Fee)
                        </button>
                        <button
                          type="button"
                          onClick={() => setCompareOption("pos")}
                          className={`py-3 rounded-lg text-xs uppercase tracking-wider font-semibold transition-all cursor-pointer ${
                            compareOption === "pos"
                              ? "bg-forest text-cream shadow-md"
                              : "text-forest/70 hover:text-forest"
                          }`}
                        >
                          Legacy POS & Subscriptions
                        </button>
                      </div>
                    </div>

                    {/* Monthly Orders Slider */}
                    <div className="mb-8">
                      <div className="flex items-center justify-between mb-3">
                        <label className="text-[10px] uppercase tracking-wider text-bark/60 font-bold">
                          Monthly Orders
                        </label>
                        <span className="text-sm font-semibold text-forest font-mono bg-cream px-3 py-1 rounded-md border border-sand/10">
                          {monthlyOrders.toLocaleString()} orders
                        </span>
                      </div>
                      <input
                        type="range"
                        min="100"
                        max="10000"
                        step="100"
                        value={monthlyOrders}
                        onChange={(e) => setMonthlyOrders(Number(e.target.value))}
                        className="w-full h-1.5 bg-sand/20 rounded-lg appearance-none cursor-pointer accent-forest focus:outline-none"
                      />
                      <div className="flex justify-between text-[10px] text-bark/40 font-semibold mt-2">
                        <span>100</span>
                        <span>5,000</span>
                        <span>10,000</span>
                      </div>
                    </div>

                    {/* AOV Slider */}
                    <div className="mb-6">
                      <div className="flex items-center justify-between mb-3">
                        <label className="text-[10px] uppercase tracking-wider text-bark/60 font-bold">
                          Average Order Value (AOV)
                        </label>
                        <span className="text-sm font-semibold text-forest font-mono bg-cream px-3 py-1 rounded-md border border-sand/10">
                          {cfg.currency}{aov.toLocaleString()}
                        </span>
                      </div>
                      <input
                        type="range"
                        min={cfg.aovMin}
                        max={cfg.aovMax}
                        step={cfg.aovStep}
                        value={aov}
                        onChange={(e) => setAov(Number(e.target.value))}
                        className="w-full h-1.5 bg-sand/20 rounded-lg appearance-none cursor-pointer accent-forest focus:outline-none"
                      />
                      <div className="flex justify-between text-[10px] text-bark/40 font-semibold mt-2">
                        <span>{cfg.currency}{cfg.aovMin.toLocaleString()}</span>
                        <span>{cfg.currency}{Math.round((cfg.aovMin + cfg.aovMax) / 2).toLocaleString()}</span>
                        <span>{cfg.currency}{cfg.aovMax.toLocaleString()}</span>
                      </div>
                    </div>
                  </div>

                  <div className="mt-8 pt-6 border-t border-sand/15 flex items-center justify-between text-xs text-bark/50">
                    <div className="flex items-center gap-1.5">
                      <div className="w-1.5 h-1.5 rounded-full bg-forest animate-pulse" />
                      <span>Credit pricing: 1 Order = 1 Credit ({cfg.currency}{cfg.creditPrice} / credit)</span>
                    </div>
                    <span>No contracts. Zero fixed subscriptions.</span>
                  </div>
                </div>

                {/* Savings Panel */}
                <div className="lg:col-span-5 bg-forest text-cream rounded-3xl p-8 md:p-10 flex flex-col justify-between border border-white/5 relative overflow-hidden shadow-2xl">
                  <div className="absolute top-0 right-0 w-72 h-72 bg-olive rounded-full mix-blend-screen filter blur-3xl opacity-10 -mr-24 -mt-24" />
                  <div className="absolute bottom-0 left-0 w-72 h-72 bg-terracotta rounded-full mix-blend-screen filter blur-3xl opacity-10 -ml-24 -mb-24" />

                  <div className="relative z-10">
                    <span className="text-[10px] uppercase tracking-widest text-sand font-bold block mb-8">
                      Estimated ROI & Savings
                    </span>
                    
                    <p className="text-xs text-cream/60 uppercase tracking-wider font-semibold mb-2">Monthly Savings</p>
                    <div className="text-5xl md:text-6xl font-serif font-bold text-sand tracking-tight mb-2">
                      <AnimatedNumber value={`${cfg.currency}${Math.round(savings).toLocaleString()}`} />
                    </div>
                    <p className="text-xs text-cream/50 mb-8">
                      Equivalent to <strong className="text-cream font-semibold font-mono">{cfg.currency}{Math.round(savings * 12).toLocaleString()}</strong> saved annually
                    </p>

                    <div className="space-y-4 pt-6 border-t border-white/10">
                      <div className="flex justify-between items-center text-sm">
                        <span className="text-cream/70">Current Operational Cost:</span>
                        <span className="font-semibold text-cream/90">{cfg.currency}{Math.round(currentCost).toLocaleString()}</span>
                      </div>
                      <div className="flex justify-between items-center text-sm">
                        <span className="text-cream/70">my247.food Cost ({monthlyOrders.toLocaleString()} Credits):</span>
                        <span className="font-semibold text-sand">{cfg.currency}{Math.round(my247Cost).toLocaleString()}</span>
                      </div>
                    </div>
                  </div>

                  <div className="mt-12 pt-6 border-t border-white/10 relative z-10 flex items-center justify-between">
                    <div>
                      <p className="text-[10px] text-cream/40 uppercase tracking-widest font-semibold mb-1">Calculated ROI</p>
                      <p className="text-3xl font-serif font-bold text-sand">
                        <AnimatedNumber value={`${Math.round(roi)}%`} />
                      </p>
                    </div>
                    <button
                      onClick={() => setDemoOpen(true)}
                      className="bg-sand text-forest text-xs uppercase tracking-wider font-bold px-6 py-3.5 rounded-full hover:bg-white hover:scale-105 active:scale-95 transition-all shadow-md cursor-pointer"
                    >
                      Lock in savings
                    </button>
                  </div>
                </div>
              </div>
            );
          })()}
        </div>
      </section>

      {/* Final CTA */}
      <section className="py-24 bg-ivory">
        <div className="max-w-5xl mx-auto px-6 md:px-12">
          <div className="bg-olive rounded-3xl p-10 md:p-16 text-center relative overflow-hidden shadow-2xl fade-up">
            <div className="absolute top-0 left-0 w-full h-full overflow-hidden opacity-20 mix-blend-overlay">
              <img
                src="https://images.unsplash.com/photo-1550966871-3ed3cdb5ed0c?auto=format&fit=crop&q=80&w=2070"
                className="w-full h-full object-cover blur-sm"
                alt=""
              />
            </div>

            <div className="relative z-10">
              <h2 className="font-serif text-4xl md:text-5xl font-medium text-cream mb-6">
                Run A More Profitable Restaurant.
              </h2>
              
              <div className="flex flex-wrap justify-center gap-4 mb-8">
                {["Reduce Costs", "Increase Revenue", countryData[selectedCountry as keyof typeof countryData].protectText, "Make Better Decisions", "Scale With Confidence"].map((item) => (
                  <span key={item} className="inline-flex items-center gap-1.5 bg-cream/10 border border-white/10 text-cream text-xs uppercase tracking-wider font-semibold px-4 py-2 rounded-full">
                    <Check className="w-3.5 h-3.5 text-sand" /> {item}
                  </span>
                ))}
              </div>

              <p className="text-xl text-cream/90 mb-10 max-w-2xl mx-auto">
                All from one intelligent Restaurant Operating System: <strong>my247.food</strong>
              </p>

              <div className="flex flex-wrap items-center justify-center gap-4">
                <button
                  onClick={() => setDemoOpen(true)}
                  className="bg-forest text-cream text-sm uppercase tracking-[.12em] font-medium px-8 py-4 rounded-full hover:bg-forest-dark transition-all shadow-lg hover:shadow-xl active:scale-[.97] cursor-pointer"
                >
                  Request a Demo
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-forest text-cream py-12 border-t border-white/10">
        <div className="max-w-7xl mx-auto px-6 md:px-12 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-cream/10 flex items-center justify-center">
              <Utensils className="w-4 h-4" />
            </div>
            <span className="font-serif text-xl font-semibold tracking-wide">247Food</span>
          </div>

          <p className="text-xs text-cream/60 tracking-wider uppercase font-medium">
            Simple tools. Better decisions. Stronger business.
          </p>

          <div className="text-sm text-cream/40">
            &copy; 2026 247Food. All rights reserved.
          </div>
        </div>
      </footer>

      {/* Book a Demo Dialog */}
      <Dialog
        isOpen={demoOpen}
        onClose={() => setDemoOpen(false)}
        title="Book a Demo"
        footer={
          <Button
            type="submit"
            form="demo-form"
            variant="contained"
            className="w-full"
            size="sm"
            loading={loading}
          >
            Request Demo
          </Button>
        }
      >
        <div className="space-y-4">
          <p className="text-bark/70 text-xs leading-relaxed">
            See how 247Food can bring clarity and control to your restaurant. Fill out the form and our team will be in touch.
          </p>
          <form id="demo-form" onSubmit={handleDemoSubmit} className="space-y-3">
            <TextField
              label="Full Name"
              placeholder="Jane Doe"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              required
              disabled={loading}
            />
            <TextField
              label="Work Email"
              type="email"
              placeholder="jane@restaurant.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              disabled={loading}
            />
            <TextField
              label="Phone Number"
              type="tel"
              placeholder="+1 (555) 123-4567"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              required
              disabled={loading}
            />
            <TextField
              label="Restaurant Name"
              placeholder="The Local Kitchen"
              value={restaurantName}
              onChange={(e) => setRestaurantName(e.target.value)}
              required
              disabled={loading}
            />
          </form>
        </div>
      </Dialog>

      {/* Toast Notification */}
      <Snackbar
        isOpen={successToast}
        message={toastMsg}
        onClose={() => setSuccessToast(false)}
      />
    </div>
  );

  function triggerToast(msg: string) {
    setToastMsg(msg);
    setSuccessToast(true);
  }
}
