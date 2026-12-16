"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import {
  Utensils,
  ArrowRight,
  Check,
  Copy,
  CheckCircle,
  Receipt,
  CreditCard,
  Package,
  Users,
  BarChart3,
  ChefHat,
  CalendarCheck,
  Globe,
  Monitor,
  MessageCircle,
  Zap,
  TrendingUp,
  Shield,
  Clock,
  DollarSign,
  Star,
  ArrowDown,
  Sparkles,
  HandCoins,
} from "lucide-react";

import { Button } from "@/components/ui/Button";
import { TextField } from "@/components/ui/TextField";
import { Select } from "@/components/ui/Select";
import { Snackbar } from "@/components/ui/Snackbar";

const WHATSAPP_NUMBER = "447462778088";
const WHATSAPP_URL = `https://wa.me/${WHATSAPP_NUMBER}`;

const countryOptions = [
  { value: "", label: "Select your country" },
  { value: "United Kingdom", label: "United Kingdom" },
  { value: "Nigeria", label: "Nigeria" },
  { value: "United States", label: "United States" },
  { value: "Canada", label: "Canada" },
  { value: "Ghana", label: "Ghana" },
  { value: "South Africa", label: "South Africa" },
  { value: "Kenya", label: "Kenya" },
  { value: "India", label: "India" },
  { value: "UAE", label: "United Arab Emirates" },
  { value: "Australia", label: "Australia" },
  { value: "Germany", label: "Germany" },
  { value: "France", label: "France" },
  { value: "Ireland", label: "Ireland" },
  { value: "Netherlands", label: "Netherlands" },
  { value: "Other", label: "Other" },
];

const productFeatures = [
  {
    icon: Receipt,
    title: "Orders & POS",
    desc: "Digital ordering, QR ordering, click & collect, dine-in management. Process orders seamlessly across all channels.",
    color: "bg-olive/10 text-olive",
  },
  {
    icon: CreditCard,
    title: "Payments",
    desc: "Integrated payment processing with real-time transaction tracking and automatic reconciliation.",
    color: "bg-terracotta/10 text-terracotta",
  },
  {
    icon: Package,
    title: "Inventory & Stock",
    desc: "Purchasing, supplier management, recipe costing, waste tracking, and automatic stock counts. Know where every ingredient goes.",
    color: "bg-forest/10 text-forest",
  },
  {
    icon: Users,
    title: "Staff Management",
    desc: "Shift planning, attendance tracking, clock-ins/outs, overtime monitoring, and labour cost % analysis.",
    color: "bg-sand/30 text-bark",
  },
  {
    icon: ChefHat,
    title: "Menu Management",
    desc: "Recipe costing, menu builder, category management, pricing optimization, and allergen tracking.",
    color: "bg-olive/10 text-olive",
  },
  {
    icon: Monitor,
    title: "Kitchen Display",
    desc: "Live kitchen status, smart order routing, performance tracking, and preparation time analytics.",
    color: "bg-terracotta/10 text-terracotta",
  },
  {
    icon: MessageCircle,
    title: "Customer Database",
    desc: "Customer profiles, loyalty programs, marketing automation, email campaigns, and retention analytics.",
    color: "bg-forest/10 text-forest",
  },
  {
    icon: BarChart3,
    title: "Reports & Analytics",
    desc: "100+ operational KPIs: revenue, profit, food cost %, labour %, prime cost, waste, best sellers, and more.",
    color: "bg-sand/30 text-bark",
  },
  {
    icon: CalendarCheck,
    title: "Reservations",
    desc: "Online booking, table management, guest tracking, and capacity optimization for dine-in service.",
    color: "bg-olive/10 text-olive",
  },
  {
    icon: Globe,
    title: "Own Website",
    desc: "Branded restaurant website with direct ordering — zero delivery commissions. Your brand, your customers.",
    color: "bg-terracotta/10 text-terracotta",
  },
  {
    icon: Sparkles,
    title: "Multi-Location",
    desc: "One dashboard across all branches. Compare sales, labour, profit, inventory, and performance across every location.",
    color: "bg-forest/10 text-forest",
  },
];

const sellingPoints = [
  {
    problem: "Paying for 9+ separate tools (POS, inventory, scheduling, delivery, etc.)",
    solution: "One unified platform — 1 login, 1 dashboard, 1 source of truth",
    impact: "Massive cost reduction and zero integration headaches",
  },
  {
    problem: "Food cost drifting upward without visibility into waste or supplier pricing",
    solution: "End-to-end tracking from supplier purchase order to plate, with waste monitoring",
    impact: "Reduce food cost by 1-3% — worth thousands in annual savings",
  },
  {
    problem: "Labour schedules based on guesswork, leading to over-staffing or poor service",
    solution: "Data-driven shift planning tied to actual sales patterns and demand forecasts",
    impact: "Cut labour costs while improving service quality",
  },
  {
    problem: "Paying 15-35% commission on every delivery order to third-party apps",
    solution: "Restaurants get their own branded website with direct online ordering",
    impact: "Every direct order keeps 100% of the margin — no commission fees",
  },
  {
    problem: "Slow table turnover reducing capacity without adding seats",
    solution: "Digital ordering, kitchen display systems, and integrated POS speed up service",
    impact: "Serve more customers from the same dining room — up to 15 minutes per table cycle",
  },
  {
    problem: "Waiting until month-end to know if the business is profitable",
    solution: "Real-time financial dashboard with 100+ KPIs updating live every day",
    impact: "Make decisions today based on data — not gut feeling",
  },
];

export default function ApplyPage() {
  // Form state
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [country, setCountry] = useState("");
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [workCode, setWorkCode] = useState("");
  const [copied, setCopied] = useState(false);
  const [toastOpen, setToastOpen] = useState(false);
  const [toastMsg, setToastMsg] = useState("");
  const [isScrolled, setIsScrolled] = useState(false);

  const formRef = useRef<HTMLDivElement>(null);

  // Scroll handler for header
  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 20);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Intersection Observer for fade-up animations
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("visible");
          }
        });
      },
      { threshold: 0.1 }
    );

    const elements = document.querySelectorAll(".fade-up");
    elements.forEach((el) => observer.observe(el));
    return () => elements.forEach((el) => observer.unobserve(el));
  }, []);

  const scrollToForm = () => {
    formRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading) return;

    if (!fullName || !email || !phone || !country) {
      setToastMsg("Please fill in all fields.");
      setToastOpen(true);
      return;
    }

    setLoading(true);

    try {
      const res = await fetch("/api/affiliates", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ fullName, email, phone, country }),
      });

      const data = await res.json().catch(() => ({}));
      if (res.ok && data && data.workCode) {
        setWorkCode(data.workCode);
        setSubmitted(true);
      } else {
        const errorMsg = data.message || "Failed to submit application. Please check your connection and try again.";
        setToastMsg(Array.isArray(errorMsg) ? errorMsg.join(", ") : errorMsg);
        setToastOpen(true);
      }
    } catch (err: any) {
      console.error("Database submission error:", err);
      setToastMsg("Could not connect to database server. Please try again or contact WhatsApp support.");
      setToastOpen(true);
    } finally {
      setLoading(false);
    }
  };

  const copyCode = async () => {
    try {
      await navigator.clipboard.writeText(workCode);
      setCopied(true);
      setToastMsg("Work code copied to clipboard!");
      setToastOpen(true);
      setTimeout(() => setCopied(false), 3000);
    } catch {
      setToastMsg("Failed to copy. Please select and copy manually.");
      setToastOpen(true);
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
        <Link href="/" className="flex items-center gap-3 group">
          <div className="w-8 h-8 rounded-lg bg-forest text-cream flex items-center justify-center">
            <Utensils className="w-4 h-4" />
          </div>
          <span className="font-serif text-2xl font-semibold text-forest tracking-wide">247Food</span>
        </Link>

        <div className="flex items-center gap-4">
          <a
            href={`${WHATSAPP_URL}?text=${encodeURIComponent("Hi! I have a question about the 247Food partner program.")}`}
            target="_blank"
            rel="noopener noreferrer"
            className="hidden md:inline-flex items-center gap-2 text-xs font-medium text-bark/70 hover:text-forest transition-colors"
          >
            <MessageCircle className="w-4 h-4" />
            Support
          </a>
          <Link href="/" className="text-forest text-xs uppercase tracking-[.12em] font-medium px-5 py-2.5 rounded-full hover:bg-forest/5 transition-colors">
            Home
          </Link>
          <Button variant="contained" size="sm" onClick={scrollToForm}>
            Apply Now
          </Button>
        </div>
      </header>

      {/* ===================== SECTION 1: Hero ===================== */}
      <section className="relative pt-32 pb-20 md:pt-44 md:pb-28 px-6 md:px-12 min-h-[85vh] flex items-center bg-ivory overflow-hidden">
        {/* Decorative blobs */}
        <div className="absolute top-0 right-0 -mr-64 -mt-64 w-[600px] h-[600px] rounded-full bg-olive/5 filter blur-3xl" />
        <div className="absolute bottom-0 left-0 -ml-64 -mb-64 w-[600px] h-[600px] rounded-full bg-terracotta/5 filter blur-3xl" />

        <div className="max-w-7xl mx-auto w-full relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-16 items-center">
            <div className="lg:col-span-7 fade-up">
              <span className="inline-flex items-center gap-2 text-[10px] uppercase tracking-[.25em] font-bold bg-olive/10 text-olive px-3.5 py-2 rounded-full mb-6">
                <span className="w-2 h-2 rounded-full bg-olive animate-ping" />
                Partner Program
              </span>

              <h1 className="font-serif text-4xl md:text-5xl lg:text-6xl font-medium text-forest leading-[1.1] tracking-tight mb-6">
                Become a 247Food
                <br />
                <span className="text-terracotta">Sales Partner.</span>
              </h1>

              <p className="text-xl font-medium text-olive mb-4">
                Help restaurants run smarter. Earn 20% on every deal you close.
              </p>

              <p className="text-base text-bark/80 leading-relaxed mb-8 max-w-xl">
                247Food is a complete Restaurant Operating System that replaces 9+ tools restaurants currently pay for. We need passionate sales partners across the globe to help us reach restaurants that need this.
              </p>

              <div className="flex flex-wrap items-center gap-4 mb-8">
                <button
                  onClick={scrollToForm}
                  className="bg-forest text-cream text-sm uppercase tracking-[.12em] font-medium px-8 py-4 rounded-full hover:bg-forest-dark hover:shadow-xl hover:-translate-y-0.5 transition-all shadow-lg active:scale-[.97] flex items-center gap-2 cursor-pointer"
                >
                  Apply Now <ArrowRight className="w-4 h-4" />
                </button>
                <a href="#product" className="text-forest text-sm uppercase tracking-[.12em] font-medium px-6 py-4 rounded-full border border-forest/15 hover:bg-forest/5 transition-all flex items-center gap-2 cursor-pointer">
                  Learn the Product <ArrowDown className="w-4 h-4" />
                </a>
              </div>
            </div>

            {/* Commission card */}
            <div className="lg:col-span-5 fade-up">
              <div className="bg-white border border-sand/20 rounded-3xl p-8 shadow-2xl relative overflow-hidden backdrop-blur-md">
                <div className="absolute top-0 right-0 w-32 h-32 bg-terracotta/5 rounded-full filter blur-xl" />
                <div className="absolute bottom-0 left-0 w-24 h-24 bg-olive/5 rounded-full filter blur-xl" />

                <div className="relative z-10 text-center">
                  <div className="w-20 h-20 rounded-full bg-forest/10 flex items-center justify-center mx-auto mb-6">
                    <HandCoins className="w-10 h-10 text-forest" />
                  </div>
                  <span className="text-[10px] uppercase tracking-[.25em] text-bark/50 font-bold block mb-2">Your Commission</span>
                  <p className="text-7xl md:text-8xl font-serif font-bold text-forest mb-2">20%</p>
                  <p className="text-sm text-bark/70 mb-6">of every deal you close</p>

                  <div className="h-px bg-sand/15 mb-6" />

                  <div className="space-y-3 text-left">
                    {[
                      "No upfront cost to join",
                      "Work from anywhere in the world",
                      "Your unique work code tracks every referral",
                      "Support from the 247Food team via WhatsApp",
                    ].map((item) => (
                      <div key={item} className="flex items-start gap-2.5">
                        <Check className="w-4 h-4 text-olive shrink-0 mt-0.5" />
                        <span className="text-sm text-bark/80">{item}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ===================== SECTION 2: What is 247Food? ===================== */}
      <section id="product" className="py-24 bg-forest text-cream relative overflow-hidden">
        <div className="absolute top-0 right-0 -mr-32 -mt-32 w-96 h-96 bg-olive rounded-full mix-blend-multiply filter blur-3xl opacity-15" />
        <div className="absolute bottom-0 left-0 -ml-32 -mb-32 w-96 h-96 bg-terracotta rounded-full mix-blend-multiply filter blur-3xl opacity-15" />

        <div className="max-w-7xl mx-auto px-6 md:px-12 relative z-10">
          <div className="text-center max-w-3xl mx-auto mb-16 fade-up">
            <span className="text-[10px] uppercase tracking-[.3em] text-sand font-bold mb-4 block">What You&apos;re Selling</span>
            <h2 className="font-serif text-4xl md:text-5xl font-medium mb-6">
              What Is 247Food?
            </h2>
            <p className="text-cream/80 text-lg leading-relaxed">
              247Food is a <strong className="text-sand">Restaurant Operating System</strong> — a single platform that replaces 9+ separate tools restaurants currently pay for. One login. One dashboard. One source of truth.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-16 fade-up">
            {[
              {
                stat: "8%",
                label: "Average profit margin",
                desc: "Restaurants operate on razor-thin margins",
              },
              {
                stat: "~60%",
                label: "Revenue consumed by costs",
                desc: "Food, labour, and delivery eat most of the revenue",
              },
              {
                stat: "9+",
                label: "Tools replaced by 247Food",
                desc: "POS, inventory, scheduling, delivery, reports & more",
              },
            ].map((item) => (
              <div key={item.label} className="bg-white/5 border border-white/10 rounded-3xl p-8 text-center backdrop-blur-sm hover:bg-white/[0.08] hover:border-sand/40 hover:-translate-y-1 transition-all duration-500">
                <p className="text-5xl md:text-6xl font-serif font-light tracking-tight mb-3 bg-gradient-to-br bg-clip-text text-transparent from-sand to-sand/80">
                  {item.stat}
                </p>
                <h4 className="text-xs uppercase tracking-[.15em] text-cream font-bold mb-2">{item.label}</h4>
                <p className="text-[11px] text-cream/55">{item.desc}</p>
              </div>
            ))}
          </div>

          <div className="text-center fade-up">
            <p className="text-lg md:text-xl text-sand font-medium leading-relaxed italic max-w-3xl mx-auto">
              &quot;Restaurants don&apos;t fail because they lack customers. They fail because they lose control of their numbers. 247Food gives them that control.&quot;
            </p>
          </div>
        </div>
      </section>

      {/* ===================== SECTION 3: Product Features ===================== */}
      <section className="py-24 bg-cream border-t border-sand/15">
        <div className="max-w-7xl mx-auto px-6 md:px-12">
          <div className="text-center mb-16 fade-up">
            <span className="text-[10px] uppercase tracking-[.3em] text-sand font-semibold mb-4 block">Product Features</span>
            <h2 className="font-serif text-4xl md:text-5xl font-medium text-forest mb-6">Everything You&apos;ll Be Selling.</h2>
            <p className="text-lg text-bark/70 max-w-2xl mx-auto">
              Learn these features so you can confidently explain how 247Food solves real restaurant problems.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 fade-up">
            {productFeatures.map((feature) => {
              const Icon = feature.icon;
              return (
                <div
                  key={feature.title}
                  className="bg-white border border-sand/15 rounded-2xl p-6 hover:shadow-lg transition-all hover:-translate-y-1 group"
                >
                  <div className={`w-12 h-12 rounded-xl ${feature.color} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="font-medium text-forest text-base mb-2">{feature.title}</h3>
                  <p className="text-sm text-bark/65 leading-relaxed">{feature.desc}</p>
                </div>
              );
            })}
          </div>

          <div className="mt-10 flex items-center justify-center gap-4 fade-up">
            <div className="h-px bg-sand/30 w-12" />
            <p className="font-serif text-xl italic text-olive">All in one platform. One subscription.</p>
            <div className="h-px bg-sand/30 w-12" />
          </div>
        </div>
      </section>

      {/* ===================== SECTION 4: Selling Points / Talking Points ===================== */}
      <section className="py-24 bg-ivory border-t border-sand/15">
        <div className="max-w-7xl mx-auto px-6 md:px-12">
          <div className="text-center mb-16 fade-up">
            <span className="text-[10px] uppercase tracking-[.3em] text-sand font-semibold mb-4 block">Your Sales Playbook</span>
            <h2 className="font-serif text-4xl md:text-5xl font-medium text-forest mb-6">Key Talking Points.</h2>
            <p className="text-lg text-bark/70 max-w-2xl mx-auto">
              Use these problem → solution → impact angles when talking to restaurant owners and managers.
            </p>
          </div>

          <div className="space-y-4 fade-up">
            {sellingPoints.map((point, idx) => (
              <div key={idx} className="bg-white border border-sand/15 rounded-2xl overflow-hidden">
                <div className="grid grid-cols-1 md:grid-cols-3">
                  {/* Problem */}
                  <div className="p-6 border-b md:border-b-0 md:border-r border-sand/10">
                    <span className="text-[10px] uppercase tracking-widest text-terracotta font-bold block mb-3 flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-terracotta/30" />
                      The Problem
                    </span>
                    <p className="text-sm text-bark/80 leading-relaxed">{point.problem}</p>
                  </div>
                  {/* Solution */}
                  <div className="p-6 border-b md:border-b-0 md:border-r border-sand/10">
                    <span className="text-[10px] uppercase tracking-widest text-olive font-bold block mb-3 flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-olive/30" />
                      247Food Solution
                    </span>
                    <p className="text-sm text-bark/80 leading-relaxed">{point.solution}</p>
                  </div>
                  {/* Impact */}
                  <div className="p-6 bg-olive/3">
                    <span className="text-[10px] uppercase tracking-widest text-forest font-bold block mb-3 flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-forest/30" />
                      The Impact
                    </span>
                    <p className="text-sm text-forest font-medium leading-relaxed">{point.impact}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ===================== SECTION 5: Pricing Model ===================== */}
      <section className="py-24 bg-forest text-cream relative overflow-hidden">
        <div className="absolute inset-0 opacity-5" style={{ backgroundImage: 'url("data:image/svg+xml,%3Csvg width=\'60\' height=\'60\' viewBox=\'0 0 60 60\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Cpath d=\'M54 48c-2 0-3 1-4 2v4c1 1 2 2 4 2s3-1 4-2v-4c-1-1-2-2-4-2zm-42 0c-2 0-3 1-4 2v4c1 1 2 2 4 2s3-1 4-2v-4c-1-1-2-2-4-2z\' fill=\'%23ffffff\' fill-opacity=\'1\' fill-rule=\'evenodd\'/%3E%3C/svg%3E")' }} />

        <div className="max-w-7xl mx-auto px-6 md:px-12 relative z-10">
          <div className="text-center max-w-3xl mx-auto mb-16 fade-up">
            <span className="text-[10px] uppercase tracking-[.3em] text-sand font-bold mb-4 block">Pricing Knowledge</span>
            <h2 className="font-serif text-4xl md:text-5xl font-medium mb-6">How To Talk About Pricing.</h2>
            <p className="text-cream/70 text-sm max-w-xl mx-auto">
              247Food uses a simple, transparent $25/month subscription with a 30-day free trial (card required to activate). Zero setup fees and zero order commissions.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 fade-up">
            {/* Flat monthly subscription */}
            <div className="bg-white/5 border border-white/10 rounded-3xl p-8 backdrop-blur-sm hover:bg-white/[0.08] transition-all duration-300">
              <div className="w-14 h-14 rounded-2xl bg-sand/20 flex items-center justify-center mb-6">
                <Zap className="w-7 h-7 text-sand" />
              </div>
              <h4 className="font-serif text-2xl font-medium mb-4">$25/Month Flat Plan</h4>
              <p className="text-sm text-cream/70 leading-relaxed mb-6">
                Start with a full 30-day free trial ($0 charged today, card required via Stripe to activate), then $25/month USD auto-billed. Unlimited orders and zero setup fees.
              </p>
              <div className="bg-forest-dark p-4 rounded-2xl border border-white/5">
                <p className="text-xs text-sand font-bold uppercase tracking-wider mb-2">Key Points:</p>
                <ul className="space-y-1.5 text-xs text-cream/90">
                  <li>• 30-day free trial (card required to activate)</li>
                  <li>• Flat $25/month USD via Stripe after trial</li>
                  <li>• Zero setup fees &amp; zero per-order credits</li>
                  <li>• Cancel anytime — no contracts</li>
                </ul>
              </div>
            </div>

            {/* vs Delivery Apps */}
            <div className="bg-white/5 border border-white/10 rounded-3xl p-8 backdrop-blur-sm hover:bg-white/[0.08] transition-all duration-300">
              <div className="w-14 h-14 rounded-2xl bg-terracotta/20 flex items-center justify-center mb-6">
                <TrendingUp className="w-7 h-7 text-terracotta" />
              </div>
              <h4 className="font-serif text-2xl font-medium mb-4">vs. Delivery Apps</h4>
              <p className="text-sm text-cream/70 leading-relaxed mb-6">
                Delivery platforms charge 15-35% commission on every order. With 247Food, restaurants build their own direct ordering — keeping 100% of their margin.
              </p>
              <div className="bg-forest-dark p-4 rounded-2xl border border-white/5">
                <p className="text-xs text-sand font-bold uppercase tracking-wider mb-2">Savings Example:</p>
                <p className="text-xs text-cream/90">2,000 orders/month at £25 AOV:</p>
                <p className="text-xs text-cream/90 mt-1">Delivery App: <span className="text-terracotta font-bold">£10,000/mo</span> in commission</p>
                <p className="text-xs text-cream/90">247Food: <span className="text-sand font-bold">$25/mo</span> flat total</p>
              </div>
            </div>

            {/* vs Legacy POS */}
            <div className="bg-white/5 border border-white/10 rounded-3xl p-8 backdrop-blur-sm hover:bg-white/[0.08] transition-all duration-300">
              <div className="w-14 h-14 rounded-2xl bg-olive/20 flex items-center justify-center mb-6">
                <Shield className="w-7 h-7 text-olive-light" />
              </div>
              <h4 className="font-serif text-2xl font-medium mb-4">vs. Legacy POS</h4>
              <p className="text-sm text-cream/70 leading-relaxed mb-6">
                Traditional POS systems charge £200-500/month fixed fees plus per-transaction charges, and they only handle payments — not inventory, staff, or reporting.
              </p>
              <div className="bg-forest-dark p-4 rounded-2xl border border-white/5">
                <p className="text-xs text-sand font-bold uppercase tracking-wider mb-2">247Food Advantage:</p>
                <ul className="space-y-1.5 text-xs text-cream/90">
                  <li>• All-in-one — replaces POS + 8 other tools</li>
                  <li>• Flat $25/month — unlimited orders, zero commissions</li>
                  <li>• No hardware lock-in</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ===================== SECTION 6: Commission & Earnings ===================== */}
      <section className="py-24 bg-cream relative">
        <div className="max-w-5xl mx-auto px-6 md:px-12">
          <div className="bg-olive rounded-3xl p-10 md:p-16 text-center relative overflow-hidden shadow-2xl fade-up">
            <div className="absolute top-0 left-0 w-full h-full overflow-hidden opacity-20 mix-blend-overlay">
              <div className="absolute inset-0 bg-gradient-to-br from-olive-light/30 to-transparent" />
            </div>

            <div className="relative z-10">
              <span className="text-[10px] uppercase tracking-[.3em] text-cream/60 font-bold mb-6 block">Your Earnings</span>
              <h2 className="font-serif text-4xl md:text-5xl font-medium text-cream mb-4">
                Earn <span className="text-sand">20%</span> Of Every Deal.
              </h2>
              <p className="text-lg text-cream/85 max-w-2xl mx-auto mb-10">
                When a restaurant you refer signs up and starts using 247Food, you earn 20% of the deal value. Your unique work code tracks every referral and conversion.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-10 max-w-3xl mx-auto">
                {[
                  { label: "Small Restaurant", deal: "£600/yr", earning: "£120" },
                  { label: "Medium Restaurant", deal: "£1,800/yr", earning: "£360" },
                  { label: "Multi-Location Chain", deal: "£6,000/yr", earning: "£1,200" },
                ].map((example) => (
                  <div key={example.label} className="bg-cream/10 border border-white/10 rounded-2xl p-6 backdrop-blur-sm">
                    <p className="text-[10px] uppercase tracking-wider text-cream/50 font-bold mb-2">{example.label}</p>
                    <p className="text-xs text-cream/70 mb-1">Deal value: {example.deal}</p>
                    <p className="text-2xl font-serif font-bold text-sand">{example.earning}</p>
                    <p className="text-[10px] text-cream/50 uppercase tracking-wider mt-1">Your earnings</p>
                  </div>
                ))}
              </div>

              <div className="flex flex-wrap justify-center gap-3">
                {[
                  "No cap on earnings",
                  "Track every referral",
                  "Paid on conversion",
                  "Global reach",
                ].map((tag) => (
                  <span key={tag} className="inline-flex items-center gap-1.5 bg-cream/10 border border-white/10 text-cream text-xs uppercase tracking-wider font-semibold px-4 py-2 rounded-full">
                    <Check className="w-3.5 h-3.5 text-sand" /> {tag}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ===================== SECTION 7: How It Works ===================== */}
      <section className="py-24 bg-ivory border-t border-sand/15">
        <div className="max-w-5xl mx-auto px-6 md:px-12">
          <div className="text-center mb-16 fade-up">
            <span className="text-[10px] uppercase tracking-[.3em] text-sand font-semibold mb-4 block">Getting Started</span>
            <h2 className="font-serif text-4xl md:text-5xl font-medium text-forest mb-6">How It Works.</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 fade-up">
            {[
              {
                step: "01",
                title: "Apply",
                desc: "Fill out the form below and receive your unique work code instantly. It takes 30 seconds.",
                icon: Star,
                color: "bg-olive/10 text-olive",
              },
              {
                step: "02",
                title: "Pitch",
                desc: "Use the product knowledge on this page to talk to restaurant owners and managers. Share how 247Food solves their problems.",
                icon: MessageCircle,
                color: "bg-terracotta/10 text-terracotta",
              },
              {
                step: "03",
                title: "Earn",
                desc: "When they sign up using your work code, you earn 20% commission on the deal. No cap on earnings.",
                icon: DollarSign,
                color: "bg-forest/10 text-forest",
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.step} className="bg-white border border-sand/15 rounded-3xl p-8 text-center hover:shadow-lg transition-all hover:-translate-y-1 group relative">
                  <span className="absolute top-6 right-6 text-7xl font-serif font-bold text-sand/10 leading-none select-none">{item.step}</span>
                  <div className={`w-16 h-16 rounded-2xl ${item.color} flex items-center justify-center mx-auto mb-6 group-hover:scale-110 transition-transform`}>
                    <Icon className="w-7 h-7" />
                  </div>
                  <h3 className="font-serif text-2xl font-medium text-forest mb-3">{item.title}</h3>
                  <p className="text-sm text-bark/70 leading-relaxed">{item.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ===================== SECTION 8 & 9: Application Form / Success ===================== */}
      <section className="py-24 bg-cream border-t border-sand/15 relative overflow-hidden" ref={formRef}>
        {/* Background blobs */}
        <div className="absolute top-0 left-0 -ml-24 -mt-24 w-80 h-80 bg-olive rounded-full mix-blend-multiply filter blur-3xl opacity-5" />
        <div className="absolute bottom-0 right-0 -mr-24 -mb-24 w-80 h-80 bg-terracotta rounded-full mix-blend-multiply filter blur-3xl opacity-5" />

        <div className="max-w-2xl mx-auto px-6 md:px-12 relative z-10">
          {!submitted ? (
            /* ---- APPLICATION FORM ---- */
            <div className="fade-up">
              <div className="text-center mb-10">
                <span className="text-[10px] uppercase tracking-[.3em] text-sand font-semibold mb-4 block">Apply Now</span>
                <h2 className="font-serif text-4xl md:text-5xl font-medium text-forest mb-4">Join the Partner Program.</h2>
                <p className="text-bark/70">Fill in your details and get your unique work code instantly.</p>
              </div>

              <div className="bg-white/80 border border-sand/15 rounded-3xl p-8 md:p-10 shadow-lg backdrop-blur-sm">
                <form id="apply-form" onSubmit={handleSubmit} className="space-y-5">
                  <TextField
                    label="Full Name"
                    placeholder="John Doe"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    required
                    disabled={loading}
                  />
                  <TextField
                    label="Email Address"
                    type="email"
                    placeholder="john@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    disabled={loading}
                  />
                  <TextField
                    label="Phone Number"
                    type="tel"
                    placeholder="+44 7xxx xxx xxx"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    required
                    disabled={loading}
                  />
                  <Select
                    label="Country"
                    options={countryOptions}
                    value={country}
                    onChange={(e) => setCountry(e.target.value)}
                    required
                    disabled={loading}
                  />

                  <div className="pt-2">
                    <Button
                      type="submit"
                      variant="contained"
                      className="w-full"
                      size="md"
                      loading={loading}
                    >
                      Submit Application
                    </Button>
                  </div>
                </form>

                {/* WhatsApp Support */}
                <div className="mt-8 pt-6 border-t border-sand/10 text-center">
                  <p className="text-xs text-bark/50 mb-3">Have questions before applying?</p>
                  <a
                    href={`${WHATSAPP_URL}?text=${encodeURIComponent("Hi! I'm interested in becoming a 247Food sales partner. Can you tell me more?")}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 text-sm font-medium text-forest hover:text-olive transition-colors"
                  >
                    <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
                    </svg>
                    Chat with us on WhatsApp
                  </a>
                  <p className="text-[11px] text-bark/40 mt-2">+44 7462 778088</p>
                </div>
              </div>
            </div>
          ) : (
            /* ---- SUCCESS STATE ---- */
            <div className="fade-up">
              <div className="bg-white/80 border border-sand/15 rounded-3xl p-8 md:p-12 shadow-lg backdrop-blur-sm text-center">
                {/* Animated checkmark */}
                <div className="w-20 h-20 rounded-full bg-olive/10 flex items-center justify-center mx-auto mb-6 animate-[bounceIn_0.5s_ease-out]">
                  <CheckCircle className="w-10 h-10 text-olive" />
                </div>

                <h2 className="font-serif text-3xl md:text-4xl font-medium text-forest mb-3">
                  Welcome Aboard! 🎉
                </h2>
                <p className="text-bark/70 mb-8 max-w-md mx-auto">
                  Your application has been submitted successfully. Here&apos;s your unique work code.
                </p>

                {/* Work Code Display */}
                <div className="bg-ivory border-2 border-dashed border-forest/20 rounded-2xl p-6 md:p-8 mb-6 relative group">
                  <span className="text-[10px] uppercase tracking-[.25em] text-bark/50 font-bold block mb-3">Your Work Code</span>
                  <p className="text-4xl md:text-5xl font-mono font-bold text-forest tracking-[.15em] select-all">
                    {workCode}
                  </p>
                  <button
                    onClick={copyCode}
                    className="mt-4 inline-flex items-center gap-2 bg-forest text-cream text-xs uppercase tracking-wider font-semibold px-5 py-2.5 rounded-full hover:bg-forest-dark transition-all active:scale-95 cursor-pointer"
                  >
                    {copied ? (
                      <>
                        <CheckCircle className="w-3.5 h-3.5" />
                        Copied!
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        Copy Code
                      </>
                    )}
                  </button>
                </div>

                {/* Instructions */}
                <div className="space-y-4 text-left bg-cream/50 border border-sand/15 rounded-2xl p-6 mb-8">
                  <div className="flex items-start gap-3">
                    <div className="w-8 h-8 rounded-full bg-olive/10 flex items-center justify-center shrink-0 mt-0.5">
                      <span className="text-xs font-bold text-olive">1</span>
                    </div>
                    <div>
                      <p className="text-sm font-medium text-forest">Use this code when requesting demos</p>
                      <p className="text-xs text-bark/60 mt-0.5">Share your work code with restaurants so their demo requests are tracked to you.</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <div className="w-8 h-8 rounded-full bg-terracotta/10 flex items-center justify-center shrink-0 mt-0.5">
                      <span className="text-xs font-bold text-terracotta">2</span>
                    </div>
                    <div>
                      <p className="text-sm font-medium text-forest">Earn 20% on every closed deal</p>
                      <p className="text-xs text-bark/60 mt-0.5">For every restaurant that signs up through your referral, you earn 20% of the deal value.</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <div className="w-8 h-8 rounded-full bg-forest/10 flex items-center justify-center shrink-0 mt-0.5">
                      <span className="text-xs font-bold text-forest">3</span>
                    </div>
                    <div>
                      <p className="text-sm font-medium text-forest">Scroll up to learn the product</p>
                      <p className="text-xs text-bark/60 mt-0.5">Review the features, pricing, and selling points above so you can pitch confidently.</p>
                    </div>
                  </div>
                </div>

                {/* WhatsApp + Home */}
                <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                  <a
                    href={`${WHATSAPP_URL}?text=${encodeURIComponent(`Hi! I just joined the 247Food partner program. My work code is ${workCode}. I'd like to get started!`)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 bg-forest text-cream text-xs uppercase tracking-wider font-semibold px-6 py-3 rounded-full hover:bg-forest-dark transition-all active:scale-95 cursor-pointer"
                  >
                    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
                    </svg>
                    Chat on WhatsApp
                  </a>
                  <Link
                    href="/"
                    className="text-forest text-xs uppercase tracking-[.12em] font-medium px-6 py-3 rounded-full border border-forest/15 hover:bg-forest/5 transition-all"
                  >
                    Back to Home
                  </Link>
                </div>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* ===================== SECTION 10: Footer ===================== */}
      <footer className="bg-forest text-cream py-12 border-t border-white/10">
        <div className="max-w-7xl mx-auto px-6 md:px-12 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-cream/10 flex items-center justify-center">
              <Utensils className="w-4 h-4" />
            </div>
            <span className="font-serif text-xl font-semibold tracking-wide">247Food</span>
          </div>

          <div className="flex items-center gap-6">
            <a
              href={`${WHATSAPP_URL}?text=${encodeURIComponent("Hi! I have a question about the 247Food partner program.")}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 text-xs text-cream/60 hover:text-cream transition-colors"
            >
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
                <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
              </svg>
              +44 7462 778088
            </a>
          </div>

          <div className="text-sm text-cream/40">
            &copy; 2026 247Food. All rights reserved.
          </div>
        </div>
      </footer>

      {/* Toast Notification */}
      <Snackbar
        isOpen={toastOpen}
        message={toastMsg}
        onClose={() => setToastOpen(false)}
      />

      {/* Bounce-in keyframe for success checkmark */}
      <style>{`
        @keyframes bounceIn {
          0% { transform: scale(0.3); opacity: 0; }
          50% { transform: scale(1.1); }
          70% { transform: scale(0.9); }
          100% { transform: scale(1); opacity: 1; }
        }
      `}</style>
    </div>
  );
}
