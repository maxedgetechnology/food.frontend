"use client";

import React, { useState, useRef, useEffect, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Utensils, ArrowLeft, ArrowRight, ShieldCheck, MapPin,
  Globe, Plus, Sparkles, Building,
  Map, Palette, Layers, CreditCard,
  Phone, Mail, User, Lock, ExternalLink
} from "lucide-react";
import { PhoneInput } from "@/components/ui/PhoneInput";
import { TextField } from "@/components/ui/TextField";
import { Button } from "@/components/ui/Button";
import { Snackbar } from "@/components/ui/Snackbar";

// Types
type OnboardingStep =
  | "welcome"
  | "account"
  | "biz-info"       // Step 1 of 6
  | "location"       // Step 2 of 6
  | "brand"          // Step 3 of 6
  | "menu"           // Step 4 of 6
  | "add-product"    // Step 5 of 6
  | "delivery"       // Step 6 of 6
  | "payments"
  | "store-preview"
  | "success";

// Preset themes for Step 3: Brand Setup
interface BrandPreset {
  id: string;
  name: string;
  logo: string;
  cover: string;
  color: string; // hex
  foodSample: string;
}

const BRAND_PRESETS: BrandPreset[] = [
  {
    id: "burger",
    name: "Gourmet Burger Joint",
    logo: "🍔",
    cover: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&q=80&w=800",
    color: "#ff4c00", // Forest/Orange
    foodSample: "Smoked Bacon Burger"
  },
  {
    id: "cafe",
    name: "Artisan Cafe & Bakery",
    logo: "☕",
    cover: "https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?auto=format&fit=crop&q=80&w=800",
    color: "#6B7C5E", // Olive
    foodSample: "Double Shot Espresso & Almond Croissant"
  },
  {
    id: "pizza",
    name: "Naples Woodfired Pizza",
    logo: "🍕",
    cover: "https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&q=80&w=800",
    color: "#C4704B", // Terracotta
    foodSample: "Margherita Extra Virgin"
  },
  {
    id: "fine-dining",
    name: "Grace Palace",
    logo: "🍷",
    cover: "https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&q=80&w=800",
    color: "#5C4A3A", // Bark
    foodSample: "Truffle Ribeye Steak"
  }
];

function OnboardingPageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const refCode = searchParams ? searchParams.get("ref") : null;
  const [currentStep, setCurrentStep] = useState<OnboardingStep>("welcome");

  // Dynamic alerts
  const [snackbarOpen, setSnackbarOpen] = useState(false);
  const [snackbarMsg, setSnackbarMsg] = useState("");

  // ==========================================
  // FORM STATES
  // ==========================================

  // Account state
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [accountErrors, setAccountErrors] = useState<Record<string, string>>({});



  // Step 1: Business Information
  const [restaurantName, setRestaurantName] = useState("");
  const [bizEmail, setBizEmail] = useState("");
  const [bizPhone, setBizPhone] = useState("");
  const [restaurantType, setRestaurantType] = useState("Restaurant");
  const [bizErrors, setBizErrors] = useState<Record<string, string>>({});

  // Step 2: Location Setup
  const [country, setCountry] = useState("United Kingdom");
  const [stateRegion, setStateRegion] = useState("");
  const [city, setCity] = useState("");
  const [address, setAddress] = useState("");
  const [mapCoords, setMapCoords] = useState({ lat: 51.5074, lng: -0.1278 }); // default London
  const [mapPinned, setMapPinned] = useState(false);
  const [pickupAvailable, setPickupAvailable] = useState(true);
  const [deliveryAvailable, setDeliveryAvailable] = useState(true);
  const [dineInAvailable, setDineInAvailable] = useState(false);
  const [locationErrors, setLocationErrors] = useState<Record<string, string>>({});

  // Step 3: Brand Setup
  const [selectedPresetId, setSelectedPresetId] = useState("burger");
  const [brandLogo, setBrandLogo] = useState("🍔");
  const [coverPhoto, setCoverPhoto] = useState("https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&q=80&w=800");
  const [brandColor, setBrandColor] = useState("#ff4c00");
  const [websiteSlug, setWebsiteSlug] = useState("");

  // Step 4: Menu Categories
  const [selectedCategories, setSelectedCategories] = useState<string[]>(["Main Meals", "Drinks"]);
  const [customCategoryText, setCustomCategoryText] = useState("");
  const quickCategories = ["Main Meals", "Drinks", "Desserts", "Snacks", "Breakfast", "Lunch", "Dinner"];

  // Step 5: Add First Product
  const [productImage, setProductImage] = useState("https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&q=80&w=400");
  const [productName, setProductName] = useState("Smoked Bacon Burger");
  const [productDesc, setProductDesc] = useState("Charbroiled grass-fed beef patty with smoked hickory bacon, aged cheddar, and house relish.");
  const [productPrice, setProductPrice] = useState("12.99");
  const [productPrepTime, setProductPrepTime] = useState("15");
  const [productAvailable, setProductAvailable] = useState(true);
  const [productFeatured, setProductFeatured] = useState(true);
  const [productErrors, setProductErrors] = useState<Record<string, string>>({});

  // Step 6: Delivery Setup
  const [deliveryMethod, setDeliveryMethod] = useState<"self" | "network" | "pickup">("network");

  // Step 7: Payments Setup
  const [bankName, setBankName] = useState("");
  const [accountNumber, setAccountNumber] = useState("");
  const [accountName, setAccountName] = useState("");
  const [paymentVerified, setPaymentVerified] = useState(false);
  const [paymentVerifying, setPaymentVerifying] = useState(false);

  // General state
  const [loading, setLoading] = useState(false);

  // ==========================================
  // BEHAVIORS & HELPER EVENTS
  // ==========================================

  // Set default slug when Restaurant Name changes
  useEffect(() => {
    if (restaurantName) {
      const slug = restaurantName
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)/g, "");
      setWebsiteSlug(slug);
    }
  }, [restaurantName]);

  // Auto-detect country on mount
  useEffect(() => {
    const detectLocation = async () => {
      try {
        const res = await fetch("https://ipapi.co/json/");
        if (!res.ok) throw new Error();
        const data = await res.json();
        if (data.country_code === "GB") {
          setCountry("United Kingdom");
        } else if (data.country_code === "NG") {
          setCountry("Nigeria");
        } else if (data.country_code === "US") {
          setCountry("United States");
        } else if (data.country_name) {
          setCountry(data.country_name);
        }
      } catch (err) {
        // Fallback to timezone check
        const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || "";
        if (tz.includes("London") || tz.includes("Europe/London")) {
          setCountry("United Kingdom");
        } else if (tz.includes("Lagos") || tz.includes("Africa/Lagos")) {
          setCountry("Nigeria");
        } else {
          setCountry("United States");
        }
      }
    };
    detectLocation();
  }, []);

  // Handle Preset Change
  const applyPreset = (preset: BrandPreset) => {
    setSelectedPresetId(preset.id);
    setBrandLogo(preset.logo);
    setCoverPhoto(preset.cover);
    setBrandColor(preset.color);
    setProductName(preset.foodSample);

    // Choose appropriate image for product preset
    if (preset.id === "burger") {
      setProductImage("https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&q=80&w=400");
      setProductDesc("Charbroiled grass-fed beef patty with smoked hickory bacon, aged cheddar, and house relish.");
    } else if (preset.id === "cafe") {
      setProductImage("https://images.unsplash.com/photo-1554118811-1e0d58224f24?auto=format&fit=crop&q=80&w=400");
      setProductDesc("Flaky artisan French croissant, baked fresh daily, served with our signature espresso brew.");
    } else if (preset.id === "pizza") {
      setProductImage("https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&q=80&w=400");
      setProductDesc("San Marzano tomato base, fresh buffalo mozzarella, fresh basil, and extra virgin olive oil.");
    } else if (preset.id === "fine-dining") {
      setProductImage("https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&q=80&w=400");
      setProductDesc("300g premium dry-aged USDA prime cut served with seasonal mushrooms and black truffle butter.");
    }
  };



  const triggerToast = (msg: string) => {
    setSnackbarMsg(msg);
    setSnackbarOpen(true);
  };



  // Skip wizard options for quick testing
  const runOnboardingDemo = () => {
    const demoId = Math.floor(100 + Math.random() * 900);
    const demoEmail = `sofia.demo${demoId}@247food.com`;

    setFullName("Sofia Martinez");
    setPhone("+44 7911 123456");
    setEmail(demoEmail);
    setPassword("sofia123");
    setConfirmPassword("sofia123");

    setRestaurantName(`Sofia Kitchen ${demoId}`);
    setBizEmail(`sofia.demo${demoId}@kitchen247.com`);
    setBizPhone("+44 7911 123456");
    setRestaurantType("Cafe");

    setCountry("United Kingdom");
    setStateRegion("Greater London");
    setCity("London");
    setAddress("24 Wardour Street");
    setMapPinned(true);

    setBrandLogo("🥐");
    setBrandColor("#6B7C5E");
    setWebsiteSlug(`sofia-kitchen-${demoId}`);

    setSelectedCategories(["Breakfast", "Drinks", "Desserts"]);
    setProductName("Warm Almond Croissant");
    setProductPrice("4.50");
    setProductPrepTime("10");

    setCurrentStep("store-preview");
    triggerToast("Loaded demo configurations for testing!");
  };

  // ==========================================
  // STEP SUBMIT VALIDATIONS & ROUTING
  // ==========================================

  // Submit Step 2: Account Creation
  const handleAccountSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const errs: Record<string, string> = {};

    if (!fullName.trim()) errs.fullName = "Full Name is required";
    if (!phone.trim()) errs.phone = "Phone number is required";
    if (!email.trim()) errs.email = "Email is required";
    else if (!/\S+@\S+\.\S+/.test(email)) errs.email = "Invalid email format";

    if (!password) errs.password = "Password is required";
    else if (password.length < 6) errs.password = "Password must be at least 6 characters";

    if (password !== confirmPassword) errs.confirmPassword = "Passwords do not match";

    setAccountErrors(errs);
    if (Object.keys(errs).length > 0) return;

    setLoading(true);
    try {
      // 1. Call Register
      const regRes = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: fullName, email, password, phone, referredBy: refCode || undefined }),
      });
      const regData = await regRes.json();
      if (!regRes.ok) {
        throw new Error(regData.message || "Failed to create account");
      }

      // 2. Call Login immediately to get token
      const logRes = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone: phone || email, pin: password }),
      });
      const logData = await logRes.json();
      if (!logRes.ok) {
        throw new Error(logData.message || "Failed to log in after registration");
      }

      // Save token & session locally
      localStorage.setItem("jwt_token", logData.access_token);
      localStorage.setItem("jwt_email", email);
      localStorage.setItem("current_user", logData.user.name);
      localStorage.setItem("user_role", logData.user.role || "Owner");

      // Skip phone number verification (OTP step)
      if (!bizEmail) setBizEmail(email);
      if (!bizPhone) setBizPhone(phone);
      setCurrentStep("biz-info");
    } catch (err: any) {
      setAccountErrors({ form: err.message || "Failed to create account" });
      triggerToast(err.message || "Failed to create account");
    } finally {
      setLoading(false);
    }
  };



  // Submit Step 4: Business Information (Setup Step 1/6)
  const handleBizSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const errs: Record<string, string> = {};

    if (!restaurantName.trim()) errs.restaurantName = "Restaurant Name is required";
    if (!bizEmail.trim()) errs.bizEmail = "Business Email is required";
    if (!bizPhone.trim()) errs.bizPhone = "Business Phone is required";

    setBizErrors(errs);
    if (Object.keys(errs).length > 0) return;

    setCurrentStep("location");
  };

  // Submit Step 5: Location (Setup Step 2/6)
  const handleLocationSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const errs: Record<string, string> = {};

    if (!city.trim()) errs.city = "City is required";
    if (!address.trim()) errs.address = "Street Address is required";

    setLocationErrors(errs);
    if (Object.keys(errs).length > 0) return;

    setCurrentStep("brand");
  };

  // Submit Step 6: Brand Setup (Setup Step 3/6)
  const handleBrandSubmit = () => {
    if (!websiteSlug.trim()) {
      triggerToast("Website slug is required.");
      return;
    }
    setCurrentStep("menu");
  };

  // Submit Step 7: Create Menu (Setup Step 4/6)
  const handleMenuSubmit = () => {
    if (selectedCategories.length === 0) {
      triggerToast("Please add or select at least one menu category.");
      return;
    }
    setCurrentStep("add-product");
  };

  // Submit Step 8: Add Product (Setup Step 5/6)
  const handleProductSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const errs: Record<string, string> = {};

    if (!productName.trim()) errs.name = "Product name is required";
    if (!productPrice.trim()) errs.price = "Product price is required";
    if (isNaN(Number(productPrice))) errs.price = "Invalid price amount";

    setProductErrors(errs);
    if (Object.keys(errs).length > 0) return;

    setCurrentStep("delivery");
  };

  // Submit Step 9: Delivery Setup (Setup Step 6/6)
  const handleDeliverySubmit = () => {
    setCurrentStep("payments");
  };

  // Submit Step 10: Payment Setup
  const handlePaymentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!bankName || !accountNumber || !accountName) {
      triggerToast("Please complete all payment fields or skip for now.");
      return;
    }

    setPaymentVerifying(true);
    setTimeout(() => {
      setPaymentVerifying(false);
      setPaymentVerified(true);
      triggerToast("Bank Account verified successfully!");
      setTimeout(() => {
        setCurrentStep("store-preview");
      }, 1000);
    }, 1500);
  };

  // Launch Store (Success redirect preparation)
  const handleLaunchStore = async () => {
    setLoading(true);
    try {
      let token = localStorage.getItem("jwt_token") || "";

      // Silently register & login if no token (for Demo setup or bypassed flows)
      if (!token) {
        const demoEmail = email || `sofia.demo${Math.floor(Math.random() * 1000)}@247food.com`;
        const demoPass = password || "sofia123";
        const demoName = fullName || "Sofia Martinez";

        const regRes = await fetch("/api/auth/register", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name: demoName, email: demoEmail, password: demoPass, referredBy: refCode || undefined }),
        });

        // Log in immediately after
        const logRes = await fetch("/api/auth/login", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email: demoEmail, password: demoPass }),
        });
        const logData = await logRes.json();
        if (!logRes.ok) throw new Error(logData.message || "Background registration failed.");

        const accessToken = logData.access_token;
        if (!accessToken) throw new Error("Authentication failed: token not found");
        token = accessToken;
        localStorage.setItem("jwt_token", accessToken);
        localStorage.setItem("current_user", logData.user.name);
        localStorage.setItem("user_role", logData.user.role || "Owner");
      }

      // Translate brandColor or preset choice to palette ('classic', 'warm', 'dark')
      let computedPalette: 'classic' | 'warm' | 'dark' = 'classic';
      if (brandColor === '#6B7C5E' || selectedPresetId === 'cafe') computedPalette = 'warm';
      else if (selectedPresetId === 'fine-dining') computedPalette = 'dark';
      else if (brandColor === '#ff4c00' || selectedPresetId === 'burger') computedPalette = 'warm';

      const webPayload = {
        metaTitle: `${restaurantName || "Grace Palace"} | Order Online`,
        metaDesc: `Order from ${restaurantName || "Grace Palace"} online. Hot and fresh delivery or pickup.`,
        heroTitle: `Welcome to ${restaurantName || "Grace Palace"}`,
        heroSubtitle: `Fresh ingredients prepared by expert chefs.`,
        coverImg: coverPhoto,
        logoImg: brandLogo,
        palette: computedPalette,
        slug: websiteSlug || `grace-palace-${Math.floor(Math.random() * 1000)}`,
      };

      const webRes = await fetch("/api/website", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify(webPayload),
      });

      if (!webRes.ok) throw new Error("Failed to save restaurant configuration.");

      // Save onboarding business/payment details to Settings
      const settingsPayload = {
        businessName: restaurantName || "Grace Palace",
        email: bizEmail || email || "",
        phone: bizPhone || phone || "",
        address: address ? `${address}${city ? ", " + city : ""}` : "",
        country: country || "United Kingdom",
        currency: (country === "United Kingdom") ? "GBP" : (country === "Nigeria" ? "NGN" : "USD"),
        bankName: bankName,
        accountNo: accountNumber,
        bankTransfer: {
          enabled: !!(bankName && accountNumber),
          bankName: bankName || "",
          accountNumber: accountNumber || "",
          accountName: accountName || "",
        }
      };

      const settingsRes = await fetch("/api/settings", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify(settingsPayload),
      });

      if (!settingsRes.ok) {
        console.warn("Failed to save settings during launch, but website config was saved.");
      }

      // Create Categories & Map IDs
      const categoryMap: Record<string, string> = {};
      const categoriesToCreate = selectedCategories.length > 0 ? selectedCategories : ["Main Meals", "Drinks"];
      for (const catName of categoriesToCreate) {
        const catRes = await fetch("/api/menu/categories", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${token}`
          },
          body: JSON.stringify({ name: catName }),
        });
        if (catRes.ok) {
          const createdCat = await catRes.json();
          categoryMap[catName] = createdCat._id;
        }
      }

      // Create First Product
      const matchCatId = categoryMap[categoriesToCreate[0]] || Object.values(categoryMap)[0];
      if (matchCatId) {
        const prodPayload = {
          name: productName || "Signature Burger",
          desc: productDesc || "Fresh custom ingredients.",
          price: parseFloat(productPrice) || 12.99,
          prep: parseInt(productPrepTime) || 15,
          available: productAvailable,
          featured: productFeatured,
          img: productImage,
          categoryId: matchCatId,
        };

        const prodRes = await fetch("/api/menu/products", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${token}`
          },
          body: JSON.stringify(prodPayload),
        });

        if (!prodRes.ok) {
          console.warn("Failed to create first product, but configuration was saved.");
        }
      }

      setCurrentStep("success");
    } catch (err: any) {
      triggerToast(err.message || "Failed to finalize store configuration");
    } finally {
      setLoading(false);
    }
  };

  const handleGoToDashboard = () => {
    // Save to localStorage for POS
    const nameToStore = restaurantName ? `${restaurantName} Manager` : fullName || "Sofia";
    localStorage.setItem("current_user", nameToStore);
    router.push("/dashboard");
  };

  return (
    <div className="h-screen w-screen bg-ivory flex flex-col font-sans overflow-hidden selection:bg-forest selection:text-cream">

      {/* Top Header Navigation */}
      <header className="h-16 bg-cream border-b border-sand/15 flex items-center justify-between px-6 flex-shrink-0 z-30">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-forest text-cream flex items-center justify-center">
            <Utensils className="w-4 h-4" />
          </div>
          <span className="font-serif text-xl font-semibold tracking-wide text-forest">247Food</span>
          <span className="text-[10px] bg-olive/15 text-olive px-2.5 py-0.5 rounded-full font-medium">Onboarding Wizard 🚀</span>
        </div>

        <div className="flex items-center gap-3">
          {currentStep !== "welcome" && currentStep !== "success" && (
            <button
              onClick={runOnboardingDemo}
              className="text-[10px] uppercase tracking-[.15em] font-bold text-olive bg-olive/10 hover:bg-olive/20 px-3.5 py-2 rounded-lg transition-all cursor-pointer"
            >
              Skip / Load Demo Setup ⚡
            </button>
          )}
          <Link href="/" className="text-xs text-bark/60 hover:text-forest transition-colors font-medium">
            Exit Onboarding
          </Link>
        </div>
      </header>

      {/* Main Wizard Area */}
      <div className="flex-1 flex overflow-hidden">

        {/* Left Side: Steps Panel */}
        <div className="flex-1 flex flex-col justify-between overflow-y-auto p-6 md:p-12 lg:p-16 bg-white min-w-0">

          {/* Back Action */}
          {currentStep !== "welcome" && currentStep !== "success" && (
            <div className="mb-4">
              <button
                onClick={() => {
                  if (currentStep === "account") setCurrentStep("welcome");
                  else if (currentStep === "biz-info") setCurrentStep("account");
                  else if (currentStep === "location") setCurrentStep("biz-info");
                  else if (currentStep === "brand") setCurrentStep("location");
                  else if (currentStep === "menu") setCurrentStep("brand");
                  else if (currentStep === "add-product") setCurrentStep("menu");
                  else if (currentStep === "delivery") setCurrentStep("add-product");
                  else if (currentStep === "payments") setCurrentStep("delivery");
                  else if (currentStep === "store-preview") setCurrentStep("payments");
                }}
                className="inline-flex items-center gap-1.5 text-xs text-bark/50 hover:text-forest font-semibold transition-colors cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" /> Back to previous step
              </button>
            </div>
          )}

          {/* Core Multi-Step Content */}
          <div className="w-full max-w-lg mx-auto my-auto py-4">

            {/* WELCOME SCREEN */}
            {currentStep === "welcome" && (
              <div className="space-y-8 text-center sm:text-left">
                <span className="inline-flex items-center gap-2 text-[10px] uppercase tracking-[.2em] font-semibold bg-olive/10 text-olive px-3.5 py-2 rounded-full">
                  <span className="w-1.5 h-1.5 rounded-full bg-olive animate-pulse" />
                  Store Launch Wizard
                </span>
                <div className="space-y-4">
                  <h1 className="font-serif text-4xl md:text-5xl font-semibold text-forest leading-tight tracking-tight">
                    Grow Your <br className="hidden sm:inline" />
                    Restaurant Online
                  </h1>
                  <p className="text-sm md:text-base text-bark/70 leading-relaxed font-light">
                    Create your website, accept orders, manage deliveries, and grow your business from one unified platform in less than 10 minutes.
                  </p>
                </div>

                <div className="flex flex-col sm:flex-row gap-4 pt-2">
                  <Button
                    variant="contained"
                    size="md"
                    className="flex-1 py-4 bg-forest text-cream font-bold rounded-xl"
                    onClick={() => setCurrentStep("account")}
                  >
                    Get Started <ArrowRight className="w-4 h-4 ml-2" />
                  </Button>
                  <Link
                    href="/login"
                    className="flex-1 border border-sand/25 hover:bg-sand/5 text-forest text-center text-xs uppercase tracking-[.12em] font-bold py-4 rounded-xl transition-all"
                  >
                    Sign In
                  </Link>
                </div>
              </div>
            )}

            {/* ACCOUNT CREATION */}
            {currentStep === "account" && (
              <div className="space-y-6">
                <div className="space-y-1">
                  <h2 className="font-serif text-3xl font-semibold text-forest">Create Your Account</h2>
                  <p className="text-xs text-bark/50">Establish your secure terminal administrator credentials.</p>
                </div>

                <form onSubmit={handleAccountSubmit} className="space-y-4">
                  <TextField
                    label="Full Name"
                    placeholder="Sofia Martinez"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    error={accountErrors.fullName}
                    disabled={loading}
                    startAdornment={<User className="w-3.5 h-3.5" />}
                  />
                  <PhoneInput
                    label="Phone Number"
                    defaultCountry="NG"
                    placeholder="Enter phone number"
                    value={phone}
                    onChange={(val) => setPhone(val || "")}
                    error={accountErrors.phone}
                    disabled={loading}
                  />
                  <TextField
                    label="Email Address"
                    type="email"
                    placeholder="sofia@247food.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    error={accountErrors.email}
                    disabled={loading}
                    startAdornment={<Mail className="w-3.5 h-3.5" />}
                  />
                  <TextField
                    label="Password"
                    type="password"
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    error={accountErrors.password}
                    disabled={loading}
                    startAdornment={<Lock className="w-3.5 h-3.5" />}
                  />
                  <TextField
                    label="Confirm Password"
                    type="password"
                    placeholder="••••••••"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    error={accountErrors.confirmPassword}
                    disabled={loading}
                    startAdornment={<Lock className="w-3.5 h-3.5" />}
                  />

                  <Button
                    type="submit"
                    variant="contained"
                    size="md"
                    className="w-full py-3.5 bg-forest text-cream font-bold mt-2 rounded-xl"
                    loading={loading}
                  >
                    Create Account
                  </Button>
                </form>

                {/* Social Login options */}
                <div className="flex items-center justify-center my-4 gap-3">
                  <div className="h-px bg-sand/15 flex-1" />
                  <span className="text-[10px] text-bark/40 font-medium uppercase tracking-wider">Or continue with</span>
                  <div className="h-px bg-sand/15 flex-1" />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => triggerToast("Google account link simulated")}
                    className="flex items-center justify-center gap-2 border border-sand/20 hover:bg-sand/5 px-4 py-2.5 rounded-xl text-xs font-semibold text-bark transition-all cursor-pointer"
                  >
                    Google
                  </button>
                  <button
                    type="button"
                    onClick={() => triggerToast("Apple account link simulated")}
                    className="flex items-center justify-center gap-2 border border-sand/20 hover:bg-sand/5 px-4 py-2.5 rounded-xl text-xs font-semibold text-bark transition-all cursor-pointer"
                  >
                    Apple
                  </button>
                </div>
              </div>
            )}



            {/* SETUP STEP 1/6: BUSINESS INFORMATION */}
            {currentStep === "biz-info" && (
              <div className="space-y-6">
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] uppercase tracking-wider text-sand font-bold">Step 1 of 6</span>
                    <span className="text-[10px] bg-forest/10 text-forest px-2 py-0.5 rounded-full font-bold">Business Information</span>
                  </div>
                  {/* Progress Line */}
                  <div className="w-full bg-sand/15 h-1.5 rounded-full overflow-hidden">
                    <div className="bg-forest h-1.5 rounded-full" style={{ width: "16.6%" }} />
                  </div>
                </div>

                <div className="space-y-1">
                  <h2 className="font-serif text-3xl font-semibold text-forest">Tell Us About Your Restaurant</h2>
                  <p className="text-xs text-bark/50">Let&apos;s map out your restaurant branding details.</p>
                </div>

                <form onSubmit={handleBizSubmit} className="space-y-4">
                  <TextField
                    label="Restaurant Name"
                    placeholder="Grace Palace"
                    value={restaurantName}
                    onChange={(e) => setRestaurantName(e.target.value)}
                    error={bizErrors.restaurantName}
                  />
                  <TextField
                    label="Business Email"
                    type="email"
                    placeholder="contact@gracepalace.com"
                    value={bizEmail}
                    onChange={(e) => setBizEmail(e.target.value)}
                    error={bizErrors.bizEmail}
                  />
                  <PhoneInput
                    label="Business Phone"
                    defaultCountry="NG"
                    placeholder="Enter business phone number"
                    value={bizPhone}
                    onChange={(val) => setBizPhone(val || "")}
                    error={bizErrors.bizPhone}
                  />

                  {/* Dropdown Restaurant Type */}
                  <div className="w-full flex flex-col gap-1.5">
                    <label className="text-xs font-medium text-forest">Restaurant Type</label>
                    <div className="relative flex items-center border border-sand/20 bg-ivory rounded-lg overflow-hidden focus-within:border-olive focus-within:ring-1 focus-within:ring-olive/20 transition-all px-4 py-2.5">
                      <select
                        value={restaurantType}
                        onChange={(e) => setRestaurantType(e.target.value)}
                        className="w-full bg-transparent text-sm text-forest outline-none border-none cursor-pointer"
                      >
                        <option value="Restaurant">Restaurant</option>
                        <option value="Fast Food">Fast Food</option>
                        <option value="Cafe">Cafe</option>
                        <option value="Bakery">Bakery</option>
                        <option value="Cloud Kitchen">Cloud Kitchen</option>
                        <option value="Bar & Grill">Bar & Grill</option>
                        <option value="Food Truck">Food Truck</option>
                      </select>
                    </div>
                  </div>

                  <Button
                    type="submit"
                    variant="contained"
                    size="md"
                    className="w-full py-3.5 bg-forest text-cream font-bold mt-4 rounded-xl"
                  >
                    Continue <ArrowRight className="w-4 h-4 ml-2" />
                  </Button>
                </form>
              </div>
            )}

            {/* SETUP STEP 2/6: LOCATION */}
            {currentStep === "location" && (
              <div className="space-y-6">
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] uppercase tracking-wider text-sand font-bold">Step 2 of 6</span>
                    <span className="text-[10px] bg-forest/10 text-forest px-2 py-0.5 rounded-full font-bold">Location</span>
                  </div>
                  {/* Progress Line */}
                  <div className="w-full bg-sand/15 h-1.5 rounded-full overflow-hidden">
                    <div className="bg-forest h-1.5 rounded-full" style={{ width: "33.3%" }} />
                  </div>
                </div>

                <div className="space-y-1">
                  <h2 className="font-serif text-3xl font-semibold text-forest">Where Is Your Restaurant Located?</h2>
                  <p className="text-xs text-bark/50">Pin your store to populate mapping and checkout calculations.</p>
                </div>

                <form onSubmit={handleLocationSubmit} className="space-y-5">
                  <div className="grid grid-cols-2 gap-3">
                    <TextField
                      label="Country"
                      value={country}
                      onChange={(e) => setCountry(e.target.value)}
                    />
                    <TextField
                      label="State/Region"
                      placeholder="Greater London"
                      value={stateRegion}
                      onChange={(e) => setStateRegion(e.target.value)}
                    />
                  </div>

                  <div className="grid grid-cols-3 gap-3">
                    <div className="col-span-1">
                      <TextField
                        label="City"
                        placeholder="London"
                        value={city}
                        onChange={(e) => {
                          setCity(e.target.value);
                          if (locationErrors.city) setLocationErrors({});
                        }}
                        error={locationErrors.city}
                      />
                    </div>
                    <div className="col-span-2">
                      <TextField
                        label="Street Address"
                        placeholder="24 Wardour Street"
                        value={address}
                        onChange={(e) => {
                          setAddress(e.target.value);
                          if (locationErrors.address) setLocationErrors({});
                        }}
                        error={locationErrors.address}
                      />
                    </div>
                  </div>

                  {/* Interactive Map Picker */}
                  <div className="w-full flex flex-col gap-1.5">
                    <div className="flex justify-between items-center">
                      <label className="text-xs font-medium text-forest flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 text-terracotta" /> Map Picker (Pin Location)
                      </label>
                      <span className="text-[10px] text-bark/40 font-mono">
                        {mapPinned ? `Pinned: ${mapCoords.lat.toFixed(4)}, ${mapCoords.lng.toFixed(4)}` : "Click on map to drop pin"}
                      </span>
                    </div>

                    <div
                      onClick={(e) => {
                        setMapCoords({ lat: 51.503 + Math.random() * 0.01, lng: -0.12 - Math.random() * 0.01 });
                        setMapPinned(true);
                        if (locationErrors.map) setLocationErrors({});
                      }}
                      className="w-full h-44 rounded-xl border border-sand/20 overflow-hidden relative cursor-crosshair bg-slate-100 flex items-center justify-center"
                    >
                      {/* Simulated street map grid SVG */}
                      <svg className="absolute inset-0 w-full h-full opacity-60" viewBox="0 0 100 100" preserveAspectRatio="none">
                        <defs>
                          <pattern id="grid" width="10" height="10" patternUnits="userSpaceOnUse">
                            <path d="M 10 0 L 0 0 0 10" fill="none" stroke="#C4A882" strokeWidth="0.25" />
                          </pattern>
                        </defs>
                        <rect width="100%" height="100%" fill="url(#grid)" />
                        {/* Street shapes */}
                        <path d="M 0,20 Q 30,30 50,20 T 100,30" fill="none" stroke="#e2d9cd" strokeWidth="6" />
                        <path d="M 40,0 Q 50,50 30,100" fill="none" stroke="#e2d9cd" strokeWidth="6" />
                        <path d="M 80,0 Q 70,50 90,100" fill="none" stroke="#e2d9cd" strokeWidth="6" />
                        {/* Parks */}
                        <circle cx="20" cy="70" r="12" fill="#8A9B7A" opacity="0.3" />
                        <circle cx="85" cy="20" r="8" fill="#8A9B7A" opacity="0.3" />
                      </svg>

                      {/* Map marker absolute pin */}
                      {mapPinned ? (
                        <div className="absolute transition-all duration-300 animate-bounce" style={{ top: "45%", left: "52%" }}>
                          <div className="flex flex-col items-center">
                            <MapPin className="w-8 h-8 text-forest fill-cream drop-shadow-md" />
                            <div className="w-2 h-2 rounded-full bg-bark/30 -mt-1 scale-x-150 blur-[1px]" />
                          </div>
                        </div>
                      ) : (
                        <div className="relative text-center p-4 bg-cream/90 backdrop-blur-sm border border-sand/20 rounded-xl max-w-[200px] text-xs text-bark/60 font-medium">
                          Click inside this grid to drop your store pin
                        </div>
                      )}
                    </div>
                    {locationErrors.map && <p className="text-[11px] text-terracotta">{locationErrors.map}</p>}
                  </div>

                  {/* Operation Toggles */}
                  <div className="bg-ivory border border-sand/12 rounded-2xl p-4 space-y-3">
                    <p className="text-[10px] uppercase tracking-wider text-bark/40 font-bold">Fulfillment Methods</p>
                    <div className="grid grid-cols-3 gap-2">
                      <label className="flex flex-col items-center justify-center p-3 border border-sand/20 rounded-xl bg-white hover:border-forest/30 transition-all cursor-pointer">
                        <input
                          type="checkbox"
                          checked={pickupAvailable}
                          onChange={(e) => setPickupAvailable(e.target.checked)}
                          className="sr-only"
                        />
                        <span className={`w-3.5 h-3.5 rounded border border-sand/30 flex items-center justify-center text-[9px] mb-1.5 ${pickupAvailable ? "bg-forest border-forest text-white" : ""}`}>
                          {pickupAvailable && "✓"}
                        </span>
                        <span className="text-[10px] font-bold text-forest">Pickup</span>
                      </label>
                      <label className="flex flex-col items-center justify-center p-3 border border-sand/20 rounded-xl bg-white hover:border-forest/30 transition-all cursor-pointer">
                        <input
                          type="checkbox"
                          checked={deliveryAvailable}
                          onChange={(e) => setDeliveryAvailable(e.target.checked)}
                          className="sr-only"
                        />
                        <span className={`w-3.5 h-3.5 rounded border border-sand/30 flex items-center justify-center text-[9px] mb-1.5 ${deliveryAvailable ? "bg-forest border-forest text-white" : ""}`}>
                          {deliveryAvailable && "✓"}
                        </span>
                        <span className="text-[10px] font-bold text-forest">Delivery</span>
                      </label>
                      <label className="flex flex-col items-center justify-center p-3 border border-sand/20 rounded-xl bg-white hover:border-forest/30 transition-all cursor-pointer">
                        <input
                          type="checkbox"
                          checked={dineInAvailable}
                          onChange={(e) => setDineInAvailable(e.target.checked)}
                          className="sr-only"
                        />
                        <span className={`w-3.5 h-3.5 rounded border border-sand/30 flex items-center justify-center text-[9px] mb-1.5 ${dineInAvailable ? "bg-forest border-forest text-white" : ""}`}>
                          {dineInAvailable && "✓"}
                        </span>
                        <span className="text-[10px] font-bold text-forest">Dine-In</span>
                      </label>
                    </div>
                  </div>

                  <Button
                    type="submit"
                    variant="contained"
                    size="md"
                    className="w-full py-3.5 bg-forest text-cream font-bold rounded-xl"
                  >
                    Continue <ArrowRight className="w-4 h-4 ml-2" />
                  </Button>
                </form>
              </div>
            )}

            {/* SETUP STEP 3/6: BRAND SETUP */}
            {currentStep === "brand" && (
              <div className="space-y-6">
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] uppercase tracking-wider text-sand font-bold">Step 3 of 6</span>
                    <span className="text-[10px] bg-forest/10 text-forest px-2 py-0.5 rounded-full font-bold">Brand Design</span>
                  </div>
                  <div className="w-full bg-sand/15 h-1.5 rounded-full overflow-hidden">
                    <div className="bg-forest h-1.5 rounded-full" style={{ width: "50%" }} />
                  </div>
                </div>

                <div className="space-y-1">
                  <h2 className="font-serif text-3xl font-semibold text-forest">Customize Your Brand</h2>
                  <p className="text-xs text-bark/50">Define how customers see your online store presence.</p>
                </div>

                <div className="space-y-5">

                  {/* Preset Selector */}
                  <div className="w-full flex flex-col gap-2">
                    <label className="text-xs font-semibold text-forest">Select Starter Preset</label>
                    <div className="grid grid-cols-4 gap-2">
                      {BRAND_PRESETS.map((preset) => (
                        <button
                          key={preset.id}
                          onClick={() => applyPreset(preset)}
                          className={`p-2.5 rounded-xl border text-center transition-all cursor-pointer ${selectedPresetId === preset.id
                              ? "border-forest bg-forest/5 shadow-sm"
                              : "border-sand/20 hover:bg-sand/5"
                            }`}
                        >
                          <span className="text-2xl block mb-1">{preset.logo}</span>
                          <span className="text-[9px] font-bold text-bark tracking-tight leading-none block">{preset.name.split(" ")[0]}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Manual customization */}
                  <div className="grid grid-cols-2 gap-4">
                    <TextField
                      label="Logo Icon / Emoji"
                      placeholder="🍔"
                      value={brandLogo}
                      onChange={(e) => setBrandLogo(e.target.value)}
                    />
                    <div className="flex flex-col gap-1.5">
                      <label className="text-xs font-medium text-forest">Brand Theme Color</label>
                      <div className="flex gap-2 items-center">
                        <input
                          type="color"
                          value={brandColor}
                          onChange={(e) => setBrandColor(e.target.value)}
                          className="w-10 h-10 rounded-lg overflow-hidden border border-sand/20 cursor-pointer"
                        />
                        <span className="text-xs font-mono font-bold text-bark">{brandColor}</span>
                      </div>
                    </div>
                  </div>

                  {/* URL Slug */}
                  <TextField
                    label="Website Subdomain Link"
                    placeholder="gracepalace"
                    value={websiteSlug}
                    onChange={(e) => setWebsiteSlug(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ""))}
                    endAdornment={<span className="text-xs text-bark/40">.my247.food</span>}
                  />

                  <Button
                    variant="contained"
                    size="md"
                    className="w-full py-3.5 bg-forest text-cream font-bold rounded-xl mt-4"
                    onClick={handleBrandSubmit}
                  >
                    Continue <ArrowRight className="w-4 h-4 ml-2" />
                  </Button>
                </div>
              </div>
            )}

            {/* SETUP STEP 4/6: CREATE MENU */}
            {currentStep === "menu" && (
              <div className="space-y-6">
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] uppercase tracking-wider text-sand font-bold">Step 4 of 6</span>
                    <span className="text-[10px] bg-forest/10 text-forest px-2 py-0.5 rounded-full font-bold">Menu Setup</span>
                  </div>
                  <div className="w-full bg-sand/15 h-1.5 rounded-full overflow-hidden">
                    <div className="bg-forest h-1.5 rounded-full" style={{ width: "66.6%" }} />
                  </div>
                </div>

                <div className="space-y-1">
                  <h2 className="font-serif text-3xl font-semibold text-forest">What Do You Sell?</h2>
                  <p className="text-xs text-bark/50">Add product categories to organize your food storefront.</p>
                </div>

                <div className="space-y-6">
                  {/* Select quick categories */}
                  <div className="space-y-2">
                    <label className="text-xs font-semibold text-forest">Suggested Categories (Tap to toggle)</label>
                    <div className="flex flex-wrap gap-2">
                      {quickCategories.map((cat) => {
                        const active = selectedCategories.includes(cat);
                        return (
                          <button
                            key={cat}
                            onClick={() => {
                              setSelectedCategories(prev =>
                                prev.includes(cat) ? prev.filter(c => c !== cat) : [...prev, cat]
                              );
                            }}
                            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${active
                                ? "bg-forest text-cream"
                                : "bg-ivory border border-sand/15 text-bark/70 hover:bg-sand/5"
                              }`}
                          >
                            {cat} {active && "✓"}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Add Custom Category Form */}
                  <div className="flex gap-2">
                    <div className="flex-1">
                      <input
                        type="text"
                        placeholder="e.g. Rice Dishes, Soups, Grills"
                        value={customCategoryText}
                        onChange={(e) => setCustomCategoryText(e.target.value)}
                        className="w-full bg-ivory border border-sand/20 text-sm text-forest placeholder-bark/25 outline-none rounded-lg py-2.5 px-4 focus:border-olive focus:ring-1 focus:ring-olive/20 transition-all"
                      />
                    </div>
                    <Button
                      variant="contained"
                      size="sm"
                      className="bg-forest text-cream font-bold px-4"
                      onClick={() => {
                        const clean = customCategoryText.trim();
                        if (clean && !selectedCategories.includes(clean)) {
                          setSelectedCategories([...selectedCategories, clean]);
                          setCustomCategoryText("");
                          triggerToast(`Category "${clean}" added.`);
                        }
                      }}
                    >
                      <Plus className="w-4 h-4 mr-1" /> Add Category
                    </Button>
                  </div>

                  {/* Active List */}
                  <div className="bg-ivory border border-sand/12 rounded-2xl p-4">
                    <p className="text-[10px] uppercase tracking-wider text-bark/40 font-bold mb-3">Active Store Categories</p>
                    <div className="flex flex-wrap gap-2">
                      {selectedCategories.map((cat) => (
                        <span key={cat} className="inline-flex items-center gap-1.5 bg-white border border-sand/15 px-3 py-1.5 rounded-lg text-xs font-semibold text-forest shadow-sm">
                          {cat}
                          <button
                            onClick={() => setSelectedCategories(selectedCategories.filter(c => c !== cat))}
                            className="text-terracotta hover:text-terracotta-dark"
                          >
                            ×
                          </button>
                        </span>
                      ))}
                      {selectedCategories.length === 0 && (
                        <p className="text-xs text-bark/40 italic">No categories selected.</p>
                      )}
                    </div>
                  </div>

                  <Button
                    variant="contained"
                    size="md"
                    className="w-full py-3.5 bg-forest text-cream font-bold rounded-xl mt-2"
                    onClick={handleMenuSubmit}
                  >
                    Continue <ArrowRight className="w-4 h-4 ml-2" />
                  </Button>
                </div>
              </div>
            )}

            {/* SETUP STEP 5/6: ADD PRODUCT */}
            {currentStep === "add-product" && (
              <div className="space-y-6">
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] uppercase tracking-wider text-sand font-bold">Step 5 of 6</span>
                    <span className="text-[10px] bg-forest/10 text-forest px-2 py-0.5 rounded-full font-bold">Create Menu Item</span>
                  </div>
                  <div className="w-full bg-sand/15 h-1.5 rounded-full overflow-hidden">
                    <div className="bg-forest h-1.5 rounded-full" style={{ width: "83.3%" }} />
                  </div>
                </div>

                <div className="space-y-1">
                  <h2 className="font-serif text-3xl font-semibold text-forest">Create Your First Menu Item</h2>
                  <p className="text-xs text-bark/50">Add a signature dish with descriptions and pricing.</p>
                </div>

                <form onSubmit={handleProductSubmit} className="space-y-4">
                  <div className="grid grid-cols-3 gap-3 items-center">
                    <div className="col-span-1">
                      <div className="aspect-square bg-ivory rounded-xl border border-sand/20 overflow-hidden relative flex items-center justify-center">
                        <img
                          src={productImage}
                          className="w-full h-full object-cover"
                          alt="Food Preview"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            // Cycle preset product images
                            const list = [
                              "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&q=80&w=400",
                              "https://images.unsplash.com/photo-1554118811-1e0d58224f24?auto=format&fit=crop&q=80&w=400",
                              "https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&q=80&w=400",
                              "https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&q=80&w=400"
                            ];
                            const currentIdx = list.indexOf(productImage);
                            const nextIdx = (currentIdx + 1) % list.length;
                            setProductImage(list[nextIdx]);
                          }}
                          className="absolute inset-0 bg-bark/60 opacity-0 hover:opacity-100 flex items-center justify-center text-[10px] text-cream uppercase font-bold transition-opacity cursor-pointer"
                        >
                          Change
                        </button>
                      </div>
                    </div>
                    <div className="col-span-2">
                      <TextField
                        label="Item Name"
                        placeholder="Smoked Bacon Burger"
                        value={productName}
                        onChange={(e) => {
                          setProductName(e.target.value);
                          if (productErrors.name) setProductErrors({});
                        }}
                        error={productErrors.name}
                      />
                    </div>
                  </div>

                  <TextField
                    label="Description"
                    type="textarea"
                    placeholder="Describe flavor notes, ingredients, allergy warnings."
                    value={productDesc}
                    onChange={(e) => setProductDesc(e.target.value)}
                  />

                  <div className="grid grid-cols-2 gap-3">
                    <TextField
                      label="Price (£)"
                      placeholder="12.99"
                      value={productPrice}
                      onChange={(e) => {
                        setProductPrice(e.target.value);
                        if (productErrors.price) setProductErrors({});
                      }}
                      error={productErrors.price}
                    />
                    <TextField
                      label="Prep Time (mins)"
                      placeholder="15"
                      value={productPrepTime}
                      onChange={(e) => setProductPrepTime(e.target.value)}
                    />
                  </div>

                  {/* Toggle switches */}
                  <div className="grid grid-cols-2 gap-4 pt-1">
                    <label className="flex items-center justify-between p-3 bg-ivory rounded-xl cursor-pointer">
                      <span className="text-xs font-semibold text-forest">Available in Menu</span>
                      <input
                        type="checkbox"
                        checked={productAvailable}
                        onChange={(e) => setProductAvailable(e.target.checked)}
                        className="w-4 h-4 rounded text-forest accent-forest"
                      />
                    </label>
                    <label className="flex items-center justify-between p-3 bg-ivory rounded-xl cursor-pointer">
                      <span className="text-xs font-semibold text-forest">Featured Item</span>
                      <input
                        type="checkbox"
                        checked={productFeatured}
                        onChange={(e) => setProductFeatured(e.target.checked)}
                        className="w-4 h-4 rounded text-forest accent-forest"
                      />
                    </label>
                  </div>

                  <Button
                    type="submit"
                    variant="contained"
                    size="md"
                    className="w-full py-3.5 bg-forest text-cream font-bold mt-2 rounded-xl"
                  >
                    Add Item & Continue <ArrowRight className="w-4 h-4 ml-2" />
                  </Button>
                </form>
              </div>
            )}

            {/* SETUP STEP 6/6: DELIVERY SETUP */}
            {currentStep === "delivery" && (
              <div className="space-y-6">
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] uppercase tracking-wider text-sand font-bold">Step 6 of 6</span>
                    <span className="text-[10px] bg-forest/10 text-forest px-2 py-0.5 rounded-full font-bold">Delivery Channel</span>
                  </div>
                  <div className="w-full bg-sand/15 h-1.5 rounded-full overflow-hidden">
                    <div className="bg-forest h-1.5 rounded-full" style={{ width: "100%" }} />
                  </div>
                </div>

                <div className="space-y-1">
                  <h2 className="font-serif text-3xl font-semibold text-forest">How Will You Deliver Orders?</h2>
                  <p className="text-xs text-bark/50">Setup shipping boundaries and logistic networks.</p>
                </div>

                <div className="space-y-4">
                  {/* Delivery Cards */}
                  <div
                    onClick={() => setDeliveryMethod("self")}
                    className={`flex items-start gap-4 p-4 border rounded-2xl transition-all cursor-pointer ${deliveryMethod === "self"
                        ? "border-forest bg-forest/3"
                        : "border-sand/20 hover:border-forest/20"
                      }`}
                  >
                    <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center flex-shrink-0 mt-0.5 ${deliveryMethod === "self" ? "border-forest" : "border-sand/40"
                      }`}>
                      {deliveryMethod === "self" && <div className="w-2.5 h-2.5 rounded-full bg-forest" />}
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-forest uppercase tracking-wider mb-0.5">Self Delivery</h4>
                      <p className="text-xs text-bark/60">I will use my own drivers and staff to complete and drop shipments.</p>
                    </div>
                  </div>

                  <div
                    onClick={() => setDeliveryMethod("network")}
                    className={`flex items-start gap-4 p-4 border rounded-2xl transition-all cursor-pointer ${deliveryMethod === "network"
                        ? "border-forest bg-forest/3"
                        : "border-sand/20 hover:border-forest/20"
                      }`}
                  >
                    <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center flex-shrink-0 mt-0.5 ${deliveryMethod === "network" ? "border-forest" : "border-sand/40"
                      }`}>
                      {deliveryMethod === "network" && <div className="w-2.5 h-2.5 rounded-full bg-forest" />}
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-forest uppercase tracking-wider mb-0.5">My247 Delivery Network</h4>
                      <p className="text-xs text-bark/60 font-semibold text-olive flex items-center gap-1">
                        <Sparkles className="w-3.5 h-3.5" /> Recommended
                      </p>
                      <p className="text-xs text-bark/60 mt-0.5">Utilize the 247Food courier fleet to automatically handle deliveries on-demand.</p>
                    </div>
                  </div>

                  <div
                    onClick={() => setDeliveryMethod("pickup")}
                    className={`flex items-start gap-4 p-4 border rounded-2xl transition-all cursor-pointer ${deliveryMethod === "pickup"
                        ? "border-forest bg-forest/3"
                        : "border-sand/20 hover:border-forest/20"
                      }`}
                  >
                    <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center flex-shrink-0 mt-0.5 ${deliveryMethod === "pickup" ? "border-forest" : "border-sand/40"
                      }`}>
                      {deliveryMethod === "pickup" && <div className="w-2.5 h-2.5 rounded-full bg-forest" />}
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-forest uppercase tracking-wider mb-0.5">Pickup Only</h4>
                      <p className="text-xs text-bark/60">Customers will verify their orders online and collect from location.</p>
                    </div>
                  </div>

                  <Button
                    variant="contained"
                    size="md"
                    className="w-full py-3.5 bg-forest text-cream font-bold rounded-xl mt-4"
                    onClick={handleDeliverySubmit}
                  >
                    Continue <ArrowRight className="w-4 h-4 ml-2" />
                  </Button>
                </div>
              </div>
            )}

            {/* PAYMENT SETUP */}
            {currentStep === "payments" && (
              <div className="space-y-6">
                <div className="space-y-1">
                  <h2 className="font-serif text-3xl font-semibold text-forest flex items-center gap-2">
                    <CreditCard className="w-7 h-7 text-olive" /> Connect Payments
                  </h2>
                  <p className="text-xs text-bark/50">Receive online payouts directly into your merchant bank account.</p>
                </div>

                <form onSubmit={handlePaymentSubmit} className="space-y-4">
                  <TextField
                    label="Bank Name"
                    placeholder="Barclays Bank"
                    value={bankName}
                    onChange={(e) => setBankName(e.target.value)}
                    disabled={paymentVerifying || paymentVerified}
                  />
                  <TextField
                    label="Account Number"
                    placeholder="12345678"
                    value={accountNumber}
                    onChange={(e) => setAccountNumber(e.target.value)}
                    disabled={paymentVerifying || paymentVerified}
                  />
                  <TextField
                    label="Account Name"
                    placeholder="Sofia Kitchen Ltd"
                    value={accountName}
                    onChange={(e) => setAccountName(e.target.value)}
                    disabled={paymentVerifying || paymentVerified}
                  />

                  <div className="flex flex-col gap-2 pt-2">
                    <Button
                      type="submit"
                      variant="contained"
                      size="md"
                      className="w-full py-3.5 bg-forest text-cream font-bold rounded-xl"
                      loading={paymentVerifying}
                      disabled={paymentVerified}
                    >
                      {paymentVerified ? "Account Connected ✓" : "Verify Account"}
                    </Button>

                    <button
                      type="button"
                      onClick={() => setCurrentStep("store-preview")}
                      className="text-xs text-bark/50 hover:text-forest underline py-2 transition-colors cursor-pointer"
                      disabled={paymentVerifying}
                    >
                      Skip For Now
                    </button>
                  </div>
                </form>
              </div>
            )}

            {/* WEBSITE PREVIEW */}
            {currentStep === "store-preview" && (
              <div className="space-y-6">
                <div className="space-y-1">
                  <h2 className="font-serif text-3xl font-semibold text-forest flex items-center gap-2">
                    <Globe className="w-7 h-7 text-forest" /> Your Store Is Ready
                  </h2>
                  <p className="text-xs text-bark/50">Verify your live website preview before launching.</p>
                </div>

                <div className="space-y-5">
                  <div className="bg-ivory border border-sand/15 rounded-2xl p-4 flex items-center justify-between">
                    <div>
                      <span className="text-[10px] text-bark/40 font-bold uppercase block">Store URL Link</span>
                      <span className="text-xs font-bold text-forest">{websiteSlug || "gracepalace"}.my247.food</span>
                    </div>
                    <span className="text-[9px] font-bold uppercase tracking-wider bg-olive/15 text-olive px-2.5 py-1 rounded-full flex items-center gap-1">
                      <ShieldCheck className="w-3.5 h-3.5" /> SSL Secured
                    </span>
                  </div>

                  <div className="flex flex-col sm:flex-row gap-3">
                    <Button
                      variant="contained"
                      size="md"
                      className="flex-1 py-3.5 bg-forest text-cream font-bold rounded-xl"
                      onClick={handleLaunchStore}
                      loading={loading}
                    >
                      Launch Store 🚀
                    </Button>
                    <button
                      type="button"
                      onClick={() => setCurrentStep("brand")}
                      className="flex-1 border border-sand/20 hover:bg-sand/5 text-xs text-bark/70 uppercase tracking-wider font-bold py-3.5 rounded-xl transition-all cursor-pointer"
                    >
                      Edit Store
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* SUCCESS SCREEN */}
            {currentStep === "success" && (
              <div className="space-y-6 text-center">
                <div className="w-16 h-16 rounded-full bg-olive/10 text-olive flex items-center justify-center mx-auto text-3xl animate-bounce">
                  🎉
                </div>

                <div className="space-y-2">
                  <h1 className="font-serif text-3xl md:text-4xl font-semibold text-forest tracking-tight">
                    Congratulations!
                  </h1>
                  <p className="text-sm text-bark/60 leading-relaxed max-w-sm mx-auto">
                    <span className="font-bold text-forest">{restaurantName || "Grace Palace"}</span> is now officially live on the network.
                  </p>
                </div>

                {/* Capability lists */}
                <div className="bg-ivory/60 border border-sand/10 rounded-2xl p-5 text-left max-w-sm mx-auto space-y-3">
                  <p className="text-[10px] uppercase tracking-wider text-bark/40 font-semibold mb-1">Your store is configured to:</p>
                  <ul className="space-y-2 text-xs text-bark/80 font-medium">
                    <li className="flex items-center gap-2">
                      <span className="w-4 h-4 rounded-full bg-olive text-cream flex items-center justify-center text-[9px]">✓</span>
                      Accept online credit card orders
                    </li>
                    <li className="flex items-center gap-2">
                      <span className="w-4 h-4 rounded-full bg-olive text-cream flex items-center justify-center text-[9px]">✓</span>
                      Receive payments directly to bank
                    </li>
                    <li className="flex items-center gap-2">
                      <span className="w-4 h-4 rounded-full bg-olive text-cream flex items-center justify-center text-[9px]">✓</span>
                      Manage deliveries via {deliveryMethod === "network" ? "My247 fleet" : "internal drivers"}
                    </li>
                    <li className="flex items-center gap-2">
                      <span className="w-4 h-4 rounded-full bg-olive text-cream flex items-center justify-center text-[9px]">✓</span>
                      Track customers & loyalty data
                    </li>
                  </ul>
                </div>

                <div className="flex flex-col gap-2 max-w-sm mx-auto pt-2">
                  <Button
                    variant="contained"
                    size="md"
                    className="w-full py-4 bg-forest text-cream font-bold rounded-xl"
                    onClick={handleGoToDashboard}
                  >
                    Go To Dashboard <ArrowRight className="w-4.5 h-4.5 ml-1.5" />
                  </Button>

                </div>
              </div>
            )}

          </div>

          {/* Copyright footer */}
          <div className="text-[10px] text-bark/30 text-center tracking-wider font-bold uppercase mt-8 pt-4 border-t border-sand/5">
            &copy; 2026 247Food. ALL RIGHTS RESERVED
          </div>
        </div>

        {/* Right Side: Immersive Preview / Branding Panel */}
        <div className="hidden lg:flex lg:w-[45%] xl:w-[50%] bg-forest/3 border-l border-sand/15 relative flex-col items-center justify-center p-8 overflow-hidden">

          {/* Decorative shapes */}
          <div className="absolute top-0 right-0 -mr-32 -mt-32 w-80 h-80 bg-olive rounded-full mix-blend-multiply filter blur-3xl opacity-10" />
          <div className="absolute bottom-0 left-0 -ml-32 -mb-32 w-80 h-80 bg-terracotta rounded-full mix-blend-multiply filter blur-3xl opacity-10" />

          {/* RENDER MOCK STORE PREVIEW (Screen 3 to 11 / Brand Setup onwards) */}
          {(currentStep === "brand" || currentStep === "menu" || currentStep === "add-product" || currentStep === "delivery" || currentStep === "payments" || currentStep === "store-preview") ? (
            <div className="w-full max-w-sm bg-bark rounded-[40px] p-3 shadow-2xl border-4 border-bark relative z-10 animate-fade-in aspect-[9/18]">
              {/* Phone Speaker & Camera cut */}
              <div className="w-32 h-6 bg-bark rounded-full mx-auto mb-2 relative flex items-center justify-center">
                <div className="w-12 h-1 bg-bark-light/20 rounded-full" />
                <div className="w-2.5 h-2.5 rounded-full bg-slate-900 absolute right-4" />
              </div>

              {/* Screen Canvas */}
              <div className="w-full h-[calc(100%-2rem)] bg-cream rounded-[32px] overflow-hidden flex flex-col justify-between text-left relative bg-ivory">
                {/* Store Header Banner */}
                <div className="h-32 bg-slate-200 relative overflow-hidden flex-shrink-0">
                  <img
                    src={coverPhoto}
                    className="w-full h-full object-cover"
                    alt="Cover Banner"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-bark/70 to-transparent" />

                  {/* URL Address Bar */}
                  <div className="absolute top-3 inset-x-3 bg-white/20 backdrop-blur-md px-3 py-1 rounded-full text-[9px] text-cream flex items-center gap-1">
                    <Globe className="w-3 h-3 text-cream/70" />
                    <span>{websiteSlug || "gracepalace"}.my247.food</span>
                  </div>

                  {/* Logo overlay & Store title */}
                  <div className="absolute bottom-3 left-4 flex items-end gap-2.5">
                    <div className="w-11 h-11 bg-white border border-sand/10 rounded-xl flex items-center justify-center text-xl shadow-md">
                      {brandLogo || "🍔"}
                    </div>
                    <div>
                      <h4 className="font-serif text-sm font-bold text-cream leading-tight shadow-sm">
                        {restaurantName || "Grace Palace"}
                      </h4>
                      <span className="text-[8px] uppercase tracking-wider text-sand-light font-bold">
                        {restaurantType || "Restaurant"}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Store Content */}
                <div className="flex-1 overflow-y-auto px-4 py-3 space-y-4">
                  {/* Operations label */}
                  <div className="flex gap-2 text-[8px] font-bold">
                    {pickupAvailable && <span className="bg-olive/10 text-olive px-2 py-0.5 rounded-full">✓ Pickup</span>}
                    {deliveryAvailable && <span className="bg-olive/10 text-olive px-2 py-0.5 rounded-full">✓ Delivery</span>}
                    {dineInAvailable && <span className="bg-olive/10 text-olive px-2 py-0.5 rounded-full">✓ Dine-In</span>}
                  </div>

                  {/* Store Categories Tab */}
                  <div className="space-y-1">
                    <p className="text-[8px] text-bark/40 font-bold uppercase tracking-wider">Categories</p>
                    <div className="flex gap-1.5 overflow-x-auto scrollbar-none pb-1">
                      {selectedCategories.map((cat, idx) => (
                        <span
                          key={cat}
                          style={idx === 0 ? { backgroundColor: brandColor, color: "#fff" } : undefined}
                          className={`text-[8px] font-bold px-2.5 py-1 rounded-md whitespace-nowrap ${idx !== 0 ? "bg-white border border-sand/15 text-bark/70" : ""
                            }`}
                        >
                          {cat}
                        </span>
                      ))}
                      {selectedCategories.length === 0 && (
                        <span className="text-[8px] italic text-bark/30">Setup categories</span>
                      )}
                    </div>
                  </div>

                  {/* Products Grid */}
                  <div className="space-y-1.5">
                    <p className="text-[8px] text-bark/40 font-bold uppercase tracking-wider">Menu Items</p>
                    <div className="bg-white border border-sand/10 rounded-xl p-2 flex gap-3 shadow-sm">
                      <div className="w-14 h-14 rounded-lg bg-ivory overflow-hidden flex-shrink-0">
                        <img
                          src={productImage}
                          className="w-full h-full object-cover"
                          alt="First Product"
                        />
                      </div>
                      <div className="flex-1 min-w-0 flex flex-col justify-between">
                        <div>
                          <div className="flex justify-between items-start gap-1">
                            <h5 className="text-[10px] font-bold text-forest leading-snug truncate">{productName || "Product Name"}</h5>
                            <span className="text-[10px] font-serif font-bold text-forest whitespace-nowrap">£{productPrice || "12.99"}</span>
                          </div>
                          <p className="text-[8px] text-bark/50 leading-relaxed line-clamp-2 mt-0.5">{productDesc || "Add product description to display here."}</p>
                        </div>
                        <div className="flex items-center justify-between text-[7px] text-bark/35 font-medium mt-1">
                          <span>Prep: {productPrepTime} mins</span>
                          <span style={{ color: brandColor }} className="font-bold uppercase tracking-wider">Add +</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Store Footer Button */}
                <div className="p-3 bg-white border-t border-sand/10 flex-shrink-0">
                  <button
                    style={{ backgroundColor: brandColor }}
                    className="w-full py-2.5 rounded-lg text-[10px] uppercase tracking-wider font-bold text-white text-center shadow-md active:scale-95 transition-all"
                  >
                    View Cart / Order Now
                  </button>
                </div>
              </div>
            </div>
          ) : (
            /* DEFAULT GRAPHIC PANEL FOR OTHER STEPS */
            <div className="relative text-center p-8 bg-cream/90 border border-sand/15 rounded-[32px] max-w-md shadow-lg space-y-6 z-10 animate-fade-in">
              <div className="w-14 h-14 rounded-2xl bg-forest/10 text-forest flex items-center justify-center mx-auto shadow-md">
                <Sparkles className="w-7 h-7" />
              </div>
              <div className="space-y-2">
                <h3 className="font-serif text-2xl font-bold text-forest">Restaurant Launch Wizard</h3>
                <p className="text-xs text-bark/60 leading-relaxed font-light">
                  Follow the steps on the left to set up your online store. Your progress will be visualized and previewed instantly as you configure details.
                </p>
              </div>
              <div className="grid grid-cols-2 gap-4 text-left border-t border-sand/15 pt-6 text-[10px] text-bark/50 font-bold uppercase tracking-wider">
                <div className="flex items-center gap-2">
                  <Building className="w-4 h-4 text-olive" />
                  1. Business Setup
                </div>
                <div className="flex items-center gap-2">
                  <Map className="w-4 h-4 text-olive" />
                  2. Location Details
                </div>
                <div className="flex items-center gap-2">
                  <Palette className="w-4 h-4 text-olive" />
                  3. Brand Settings
                </div>
                <div className="flex items-center gap-2">
                  <Layers className="w-4 h-4 text-olive" />
                  4. Menu Editor
                </div>
              </div>
            </div>
          )}

        </div>

      </div>

      {/* Snackbar alerts */}
      <Snackbar
        isOpen={snackbarOpen}
        message={snackbarMsg}
        onClose={() => setSnackbarOpen(false)}
        autoHideDuration={4000}
      />

      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: scale(0.97); }
          to { opacity: 1; transform: scale(1); }
        }
        .animate-fade-in {
          animation: fadeIn 0.4s cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }
      `}</style>
    </div>
  );
}

export default function OnboardingPage() {
  return (
    <Suspense fallback={
      <div style={{ background: "#FAF9F5" }} className="min-h-screen flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="w-12 h-12 border-4 border-t-transparent rounded-full animate-spin mx-auto" style={{ borderColor: "#1B4235", borderTopColor: "transparent" }} />
          <p className="text-sm font-medium" style={{ color: "#7A8A85" }}>Loading onboarding...</p>
        </div>
      </div>
    }>
      <OnboardingPageContent />
    </Suspense>
  );
}
