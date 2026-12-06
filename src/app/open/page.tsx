"use client";

import React, { useState, useEffect, useRef, Suspense, useMemo } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  Search,
  MapPin,
  Star,
  X,
  Navigation,
  Bookmark,
  Share2,
  Phone,
  Globe,
  Clock,
  Check,
  ChevronDown,
  ChevronLeft,
  Utensils,
  SlidersHorizontal,
  Smartphone,
  Heart,
  MessageSquare,
  Compass,
  Store,
  Info,
  ExternalLink,
  ChevronRight,
  BookOpen,
  History,
  Layers,
  Calendar,
  Users,
  User,
  Truck,
  Sparkles,
  AlertCircle,
  Ticket
} from "lucide-react";
import { Button } from "@/components/ui/Button";

const GOOGLE_API_KEY = process.env.NEXT_PUBLIC_GOOGLE_API_KEY || "AIzaSyBjpTeVMERj4TPGN8RU6UOmCtt6nnYVVqk";

interface MerchantDetail {
  id: string;
  name: string;
  isSponsored?: boolean;
  rating: number;
  reviewsCount: number;
  priceRange: string;
  category: string;
  address: string;
  fullAddress: string;
  hours: string;
  phone: string;
  website: string;
  lat: number;
  lng: number;
  image: string;
  services: string[];
  quote: string;
  menuSlug: string;
  timeSlots: string[];
}

const PREMIUM_MERCHANTS: MerchantDetail[] = [
  {
    id: "merchant-1",
    name: "Checkpoint Restaurant and Lounge",
    isSponsored: true,
    rating: 4.3,
    reviewsCount: 359,
    priceRange: "₦10,000–70,000",
    category: "Restaurant & Lounge",
    address: "2 Sakono Street",
    fullAddress: "2 Sakono St, Wuse, Abuja 904101, Federal Capital Territory",
    hours: "Open · Closes 2 am",
    phone: "0916 555 5055",
    website: "my247food.com/checkpoint",
    lat: 9.0765,
    lng: 7.4786,
    image: "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=800&q=80",
    services: ["Dine-in", "Takeaway", "No-contact delivery"],
    quote: "Very nice atmosphere, food is fresh, excellent customer service.",
    menuSlug: "checkpoint",
    timeSlots: ["6:30 PM", "7:00 PM", "7:30 PM", "8:00 PM"]
  },
  {
    id: "merchant-2",
    name: "VII Bistro (Seven Bistro NG)",
    isSponsored: true,
    rating: 4.4,
    reviewsCount: 500,
    priceRange: "₦15,000–80,000",
    category: "Bistro & Fine Dining",
    address: "7 Kampala Street",
    fullAddress: "7 Kampala St, Wuse II, Abuja, Federal Capital Territory",
    hours: "Open · Closes 2 am",
    phone: "0803 123 4567",
    website: "my247food.com/sevenbistro",
    lat: 9.0800,
    lng: 7.4850,
    image: "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=800&q=80",
    services: ["Dine-in", "Takeaway", "Delivery"],
    quote: "Signature cocktails and gourmet fusion menu. Highly recommended!",
    menuSlug: "sevenbistro",
    timeSlots: ["6:00 PM", "6:45 PM", "7:30 PM", "8:15 PM"]
  },
  {
    id: "merchant-3",
    name: "Honest Burgers Peckham",
    rating: 4.8,
    reviewsCount: 312,
    priceRange: "£15–30",
    category: "Gourmet Burger Joint",
    address: "Peckham Rye",
    fullAddress: "12 Peckham Rye, London SE15 4JR, United Kingdom",
    hours: "Open · Closes 11 pm",
    phone: "+44 20 7123 4567",
    website: "my247food.com/honestburgers-peckham",
    lat: 51.4690,
    lng: -0.0680,
    image: "https://images.unsplash.com/photo-1550547660-d9450f859349?auto=format&fit=crop&w=800&q=80",
    services: ["Dine-in", "Takeaway", "Delivery"],
    quote: "Best rosemary salted chips and juicy beef burgers in South London.",
    menuSlug: "honest-burgers-peckham",
    timeSlots: ["6:30 PM", "7:00 PM", "7:30 PM", "8:00 PM"]
  },
  {
    id: "merchant-4",
    name: "Calabar Pot Restaurant",
    rating: 3.9,
    reviewsCount: 18,
    priceRange: "₦1,000–10,000",
    category: "Traditional African Kitchen",
    address: "Machima Spaces, Wuse",
    fullAddress: "Machima Spaces, off Mambolo Street, Wuse, Abuja",
    hours: "Open 24 hours",
    phone: "0812 999 8877",
    website: "my247food.com/calabarpot",
    lat: 9.0720,
    lng: 7.4700,
    image: "https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=800&q=80",
    services: ["Dine-in", "Takeaway", "Drive-through"],
    quote: "Great traditional meals at a great price.",
    menuSlug: "calabarpot",
    timeSlots: ["5:30 PM", "6:15 PM", "7:00 PM", "7:45 PM"]
  },
  {
    id: "merchant-5",
    name: "Doyin Exclusive Taste Restaurant",
    rating: 4.8,
    reviewsCount: 4,
    priceRange: "₦20,000–30,000",
    category: "Boutique Restaurant",
    address: "Tamara Garden Zone 3",
    fullAddress: "Tamara Garden, Zone 3, Wuse, Abuja",
    hours: "Open · Closes 8 pm",
    phone: "0901 234 5678",
    website: "my247food.com/doyin-exclusive",
    lat: 9.0680,
    lng: 7.4650,
    image: "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=800&q=80",
    services: ["Dine-in", "Takeaway", "Delivery"],
    quote: "Very nice ambiance and the food is excellent.",
    menuSlug: "doyin-exclusive",
    timeSlots: ["6:00 PM", "6:30 PM", "7:00 PM", "7:30 PM"]
  },
  {
    id: "merchant-6",
    name: "The Skope Restaurant Abuja",
    rating: 4.7,
    reviewsCount: 56,
    priceRange: "₦20,000–30,000",
    category: "Lounge & Grill",
    address: "9 Lingu Cres",
    fullAddress: "9 Lingu Cres, Wuse 2, Abuja, Federal Capital Territory",
    hours: "Open 24 hours",
    phone: "0708 777 6655",
    website: "my247food.com/theskope",
    lat: 9.0830,
    lng: 7.4810,
    image: "https://images.unsplash.com/photo-1552566626-52f8b828add9?auto=format&fit=crop&w=800&q=80",
    services: ["Dine-in", "Takeaway", "No-contact delivery"],
    quote: "Food was fresh and very tasty, cool ambiance, clean and no noise.",
    menuSlug: "theskope",
    timeSlots: ["6:30 PM", "7:15 PM", "8:00 PM"]
  },
  {
    id: "merchant-7",
    name: "Kashco Restaurant and Cafe",
    rating: 4.8,
    reviewsCount: 71,
    priceRange: "₦20,000–30,000",
    category: "Continental Cafe & Bakery",
    address: "Central Business District",
    fullAddress: "Plot 12, CBD, Abuja, Federal Capital Territory",
    hours: "Open · Closes 10 pm",
    phone: "0809 111 2233",
    website: "my247food.com/kashco",
    lat: 9.0550,
    lng: 7.4900,
    image: "https://images.unsplash.com/photo-1414235077428-338989a2e8c0?auto=format&fit=crop&w=800&q=80",
    services: ["Dine-in", "Takeaway", "Delivery"],
    quote: "Delicious artisan pastries, freshly brewed coffee, and continental breakfast.",
    menuSlug: "kashco",
    timeSlots: ["5:00 PM", "6:00 PM", "7:00 PM"]
  },
  {
    id: "merchant-8",
    name: "Bukka Hut & Grill Lekki",
    rating: 4.6,
    reviewsCount: 240,
    priceRange: "₦5,000–25,000",
    category: "African Cuisine & Barbecue",
    address: "Admiralty Way, Lekki Phase 1",
    fullAddress: "Admiralty Way, Lekki Phase 1, Lagos, Nigeria",
    hours: "Open · Closes 12 am",
    phone: "0700 2855 2488",
    website: "my247food.com/bukkahut",
    lat: 6.4474,
    lng: 3.4723,
    image: "https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=800&q=80",
    services: ["Dine-in", "Takeaway", "Delivery"],
    quote: "Famous for authentic Jollof rice, pounded yam, and spicy grill platter.",
    menuSlug: "bukkahut",
    timeSlots: ["6:00 PM", "6:30 PM", "7:00 PM", "7:30 PM", "8:00 PM"]
  }
];

function OpenModuleContent() {
  const searchParams = useSearchParams();

  // Search & Navigation State
  const [searchQuery, setSearchQuery] = useState(searchParams.get("q") || "");
  const [userLocation, setUserLocation] = useState(searchParams.get("location") || "London, Peckham");
  const [selectedMerchant, setSelectedMerchant] = useState<MerchantDetail | null>(null);
  const [mapPreviewMerchant, setMapPreviewMerchant] = useState<MerchantDetail | null>(null);
  const [detailTab, setDetailTab] = useState<"Overview" | "Menu" | "Reviews" | "About">("Overview");

  // Mobile View Toggle ("list" vs "map")
  const [mobileView, setMobileView] = useState<"list" | "map">("list");
  const [isLocating, setIsLocating] = useState(false);

  // Table Booking Modal State
  const [bookingMerchant, setBookingMerchant] = useState<MerchantDetail | null>(null);
  const [bookingDate, setBookingDate] = useState("Today, Sep 10");
  const [bookingTime, setBookingTime] = useState("7:00 PM");
  const [bookingGuests, setBookingGuests] = useState("2 people");
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [specialNotes, setSpecialNotes] = useState("");
  const [bookingError, setBookingError] = useState("");
  const [bookingConfirmation, setBookingConfirmation] = useState<any | null>(null);

  // Advanced Filters State
  const [priceFilter, setPriceFilter] = useState("All");
  const [ratingFilter, setRatingFilter] = useState("All");
  const [cuisineFilter, setCuisineFilter] = useState("All");
  const [serviceFilter, setServiceFilter] = useState("All");
  const [openNowOnly, setOpenNowOnly] = useState(false);
  const [savedIds, setSavedIds] = useState<string[]>([]);

  // Google Maps State & Marker References
  const mapRef = useRef<HTMLDivElement>(null);
  const [googleMap, setGoogleMap] = useState<any>(null);
  const activeInfoWindowRef = useRef<any>(null);

  const availableDates = ["Today, Sep 10", "Tomorrow, Sep 11", "Fri, Sep 12", "Sat, Sep 13", "Sun, Sep 14"];
  const availableTimes = ["5:00 PM", "5:30 PM", "6:00 PM", "6:30 PM", "7:00 PM", "7:30 PM", "8:00 PM", "8:30 PM", "9:00 PM"];
  const guestOptions = ["1 person", "2 people", "3 people", "4 people", "5 people", "6+ people"];

  // Active Filter Count
  const activeFilterCount = useMemo(() => {
    let count = 0;
    if (priceFilter !== "All") count++;
    if (ratingFilter !== "All") count++;
    if (cuisineFilter !== "All") count++;
    if (serviceFilter !== "All") count++;
    if (openNowOnly) count++;
    return count;
  }, [priceFilter, ratingFilter, cuisineFilter, serviceFilter, openNowOnly]);

  const resetFilters = () => {
    setPriceFilter("All");
    setRatingFilter("All");
    setCuisineFilter("All");
    setServiceFilter("All");
    setOpenNowOnly(false);
    setSearchQuery("");
  };

  // Filter merchants based on searchQuery and filters with fallback
  const filteredMerchants = useMemo(() => {
    let list = PREMIUM_MERCHANTS;

    if (searchQuery && searchQuery.trim() && !searchQuery.toLowerCase().includes("restaurant")) {
      const q = searchQuery.toLowerCase().trim();
      const matches = list.filter(
        (m) =>
          m.name.toLowerCase().includes(q) ||
          m.category.toLowerCase().includes(q) ||
          m.address.toLowerCase().includes(q) ||
          m.fullAddress.toLowerCase().includes(q) ||
          m.quote.toLowerCase().includes(q) ||
          m.services.some((s) => s.toLowerCase().includes(q))
      );
      if (matches.length > 0) list = matches;
    }

    if (ratingFilter === "4.5+") {
      const highRated = list.filter((m) => m.rating >= 4.5);
      if (highRated.length > 0) list = highRated;
    } else if (ratingFilter === "4.0+") {
      const goodRated = list.filter((m) => m.rating >= 4.0);
      if (goodRated.length > 0) list = goodRated;
    }

    if (cuisineFilter !== "All") {
      const cuisineMatches = list.filter((m) =>
        m.category.toLowerCase().includes(cuisineFilter.toLowerCase())
      );
      if (cuisineMatches.length > 0) list = cuisineMatches;
    }

    if (serviceFilter !== "All") {
      const serviceMatches = list.filter((m) =>
        m.services.some((s) => s.toLowerCase().includes(serviceFilter.toLowerCase()))
      );
      if (serviceMatches.length > 0) list = serviceMatches;
    }

    return list.length > 0 ? list : PREMIUM_MERCHANTS;
  }, [searchQuery, ratingFilter, cuisineFilter, serviceFilter]);

  // Handle Live Geolocation API on Mobile
  const handleDetectLocation = () => {
    if (typeof window === "undefined" || !navigator.geolocation) return;
    setIsLocating(true);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const { latitude, longitude } = pos.coords;
        try {
          const res = await fetch(`https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${latitude}&longitude=${longitude}&localityLanguage=en`);
          const data = await res.json();
          const resolved = (data.locality && data.city) ? `${data.city}, ${data.locality}` : (data.city || data.locality || "London, Peckham");
          setUserLocation(resolved);
        } catch {
          setUserLocation("London, Peckham");
        } finally {
          setIsLocating(false);
        }
      },
      () => setIsLocating(false),
      { timeout: 8000, enableHighAccuracy: true }
    );
  };

  // Load Google Maps script and setup responsive interactive markers
  useEffect(() => {
    if (typeof window === "undefined") return;

    const initGoogleMap = () => {
      if (!mapRef.current || !(window as any).google || !(window as any).google.maps) return;

      const defaultCenter = selectedMerchant
        ? { lat: selectedMerchant.lat, lng: selectedMerchant.lng }
        : { lat: 9.0765, lng: 7.4786 };

      const map = new (window as any).google.maps.Map(mapRef.current, {
        center: defaultCenter,
        zoom: 13,
        styles: [
          {
            featureType: "poi",
            elementType: "labels",
            stylers: [{ visibility: "off" }]
          }
        ],
        zoomControl: true,
        mapTypeControl: false,
        streetViewControl: false,
        fullscreenControl: true
      });

      setGoogleMap(map);

      PREMIUM_MERCHANTS.forEach((merchant) => {
        const marker = new (window as any).google.maps.Marker({
          position: { lat: merchant.lat, lng: merchant.lng },
          map: map,
          title: merchant.name,
          icon: {
            path: (window as any).google.maps.SymbolPath.CIRCLE,
            scale: 10,
            fillColor: "#ff4c00",
            fillOpacity: 1,
            strokeWeight: 3,
            strokeColor: "#ffffff"
          }
        });

        // Marker click listener opens merchant details & displays InfoWindow
        marker.addListener("click", () => {
          setSelectedMerchant(merchant);
          setMapPreviewMerchant(merchant);
          map.panTo({ lat: merchant.lat, lng: merchant.lng });
          map.setZoom(15);

          if (activeInfoWindowRef.current) {
            activeInfoWindowRef.current.close();
          }

          const infoWindow = new (window as any).google.maps.InfoWindow({
            content: `
              <div style="padding: 6px 8px; font-family: system-ui, sans-serif;">
                <div style="font-weight: 700; color: #111; font-size: 13px;">${merchant.name}</div>
                <div style="font-size: 11px; color: #ff4c00; font-weight: 600; margin-top: 2px;">⭐ ${merchant.rating} · ${merchant.category}</div>
                <div style="font-size: 10px; color: #666; margin-top: 2px;">${merchant.address}</div>
              </div>
            `
          });

          infoWindow.open(map, marker);
          activeInfoWindowRef.current = infoWindow;
        });
      });
    };

    if ((window as any).google && (window as any).google.maps) {
      initGoogleMap();
    } else {
      const script = document.createElement("script");
      script.src = `https://maps.googleapis.com/maps/api/js?key=${GOOGLE_API_KEY}&libraries=places`;
      script.async = true;
      script.defer = true;
      script.onload = () => {
        initGoogleMap();
      };
      document.head.appendChild(script);
    }
  }, []);

  // When mobileView changes to "map", trigger map resize to ensure 100% full screen layout
  useEffect(() => {
    if (mobileView === "map" && googleMap && (window as any).google) {
      setTimeout(() => {
        (window as any).google.maps.event.trigger(googleMap, "resize");
      }, 100);
    }
  }, [mobileView, googleMap]);

  // When selectedMerchant changes, pan map to merchant location
  useEffect(() => {
    if (googleMap && selectedMerchant) {
      googleMap.panTo({ lat: selectedMerchant.lat, lng: selectedMerchant.lng });
      googleMap.setZoom(14);
    }
  }, [selectedMerchant, googleMap]);

  const toggleSave = (id: string) => {
    setSavedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const openBookingModal = (merchant: MerchantDetail, slot?: string) => {
    setBookingMerchant(merchant);
    if (slot) setBookingTime(slot);
    setBookingError("");
    setBookingConfirmation(null);
  };

  const handleConfirmBooking = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerPhone.trim()) {
      setBookingError("Please enter your phone number so the restaurant can confirm your table.");
      return;
    }
    if (!customerName.trim()) {
      setBookingError("Please enter your full name for the reservation.");
      return;
    }

    const refCode = `MY247-${Math.floor(1000 + Math.random() * 9000)}`;
    setBookingConfirmation({
      refCode,
      merchantName: bookingMerchant?.name,
      date: bookingDate,
      time: bookingTime,
      guests: bookingGuests,
      phone: customerPhone,
      name: customerName,
    });
  };

  return (
    <div className="h-screen w-screen flex flex-col lg:flex-row bg-ivory text-bark font-sans overflow-hidden relative">
      {/* Table Reservation & Phone Input Modal */}
      {bookingMerchant && (
        <div className="fixed inset-0 z-[100] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in">
          <div className="bg-white border border-sand/30 rounded-3xl p-6 max-w-lg w-full shadow-2xl space-y-5 relative max-h-[90vh] overflow-y-auto">
            <button
              onClick={() => setBookingMerchant(null)}
              className="absolute top-4 right-4 w-8 h-8 rounded-full bg-sand/20 hover:bg-sand/30 flex items-center justify-center text-bark transition-colors"
            >
              <X className="w-4 h-4" />
            </button>

            {bookingConfirmation ? (
              <div className="text-center space-y-4 py-4">
                <div className="w-16 h-16 rounded-full bg-emerald-100 flex items-center justify-center mx-auto text-emerald-600 shadow-xs">
                  <Check className="w-8 h-8" />
                </div>
                <div className="space-y-1">
                  <h3 className="text-2xl font-serif font-bold text-bark">Table Reserved!</h3>
                  <p className="text-xs text-bark/70">
                    Instant confirmation code: <strong className="font-mono text-forest">{bookingConfirmation.refCode}</strong>
                  </p>
                </div>

                <div className="bg-cream border border-sand/30 rounded-2xl p-4 text-left text-xs space-y-2">
                  <div className="flex justify-between border-b border-sand/20 pb-2 font-bold text-bark">
                    <span>{bookingConfirmation.merchantName}</span>
                    <span className="text-forest">{bookingConfirmation.time}</span>
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-bark/80 pt-1">
                    <div><strong>Date:</strong> {bookingConfirmation.date}</div>
                    <div><strong>Party Size:</strong> {bookingConfirmation.guests}</div>
                    <div><strong>Guest Name:</strong> {bookingConfirmation.name}</div>
                    <div><strong>Phone:</strong> {bookingConfirmation.phone}</div>
                  </div>
                </div>

                <div className="text-[11px] text-bark/70 flex items-center justify-center gap-1.5 pt-1">
                  <Smartphone className="w-4 h-4 text-forest" />
                  <span>SMS confirmation and directions link sent to {bookingConfirmation.phone}.</span>
                </div>

                <Button
                  variant="contained"
                  size="md"
                  className="w-full shadow-md"
                  onClick={() => setBookingMerchant(null)}
                >
                  Done
                </Button>
              </div>
            ) : (
              <form onSubmit={handleConfirmBooking} className="space-y-4">
                <div className="flex items-center gap-3 border-b border-sand/20 pb-4">
                  <img
                    src={bookingMerchant.image}
                    alt={bookingMerchant.name}
                    className="w-14 h-14 rounded-xl object-cover shrink-0 border border-sand/30"
                  />
                  <div>
                    <h3 className="font-serif font-bold text-lg text-bark leading-snug">
                      Book Table at {bookingMerchant.name}
                    </h3>
                    <p className="text-xs text-bark/70 flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-forest" />
                      <span>{bookingMerchant.address}</span>
                    </p>
                  </div>
                </div>

                {bookingError && (
                  <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-xs text-red-700 flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0 text-red-500" />
                    <span>{bookingError}</span>
                  </div>
                )}

                {/* Date Selection */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-bark flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-forest" />
                    <span>Select Date</span>
                  </label>
                  <div className="flex gap-2 overflow-x-auto no-scrollbar py-0.5">
                    {availableDates.map((d) => (
                      <button
                        type="button"
                        key={d}
                        onClick={() => setBookingDate(d)}
                        className={`px-3 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all border ${
                          bookingDate === d
                            ? "bg-forest text-cream border-forest shadow-xs"
                            : "bg-ivory text-bark/80 border-sand/30 hover:border-forest/40"
                        }`}
                      >
                        {d}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Time Slot Selection */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-bark flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-forest" />
                    <span>Select Time</span>
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {availableTimes.map((t) => (
                      <button
                        type="button"
                        key={t}
                        onClick={() => setBookingTime(t)}
                        className={`py-2 rounded-xl text-xs font-bold transition-all border ${
                          bookingTime === t
                            ? "bg-forest text-cream border-forest shadow-xs"
                            : "bg-ivory text-bark/80 border-sand/30 hover:border-forest/40"
                        }`}
                      >
                        {t}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Party Size / Guests Selector */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-bark flex items-center gap-1.5">
                    <Users className="w-3.5 h-3.5 text-forest" />
                    <span>Number of Guests (Party Size)</span>
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {guestOptions.map((g) => (
                      <button
                        type="button"
                        key={g}
                        onClick={() => setBookingGuests(g)}
                        className={`py-2 rounded-xl text-xs font-bold transition-all border ${
                          bookingGuests === g
                            ? "bg-forest text-cream border-forest shadow-xs"
                            : "bg-ivory text-bark/80 border-sand/30 hover:border-forest/40"
                        }`}
                      >
                        {g}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Phone Number & Guest Name Inputs */}
                <div className="space-y-3 pt-2">
                  <div>
                    <label className="text-xs font-bold text-bark flex items-center gap-1.5 mb-1">
                      <User className="w-3.5 h-3.5 text-forest" />
                      <span>Full Name</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="Enter your name"
                      className="w-full text-xs font-semibold px-3 py-2.5 rounded-xl border border-sand/30 focus:outline-none focus:border-forest bg-ivory"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-bold text-bark flex items-center gap-1.5 mb-1">
                      <Phone className="w-3.5 h-3.5 text-forest" />
                      <span>Phone Number (Required for SMS Confirmation)</span>
                    </label>
                    <input
                      type="tel"
                      required
                      value={customerPhone}
                      onChange={(e) => setCustomerPhone(e.target.value)}
                      placeholder="e.g. +44 7123 456789 or 0801 234 5678"
                      className="w-full text-xs font-semibold px-3 py-2.5 rounded-xl border border-sand/30 focus:outline-none focus:border-forest bg-ivory"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-bold text-bark flex items-center gap-1.5 mb-1">
                      <MessageSquare className="w-3.5 h-3.5 text-forest" />
                      <span>Special Requests / Dietary Notes (Optional)</span>
                    </label>
                    <input
                      type="text"
                      value={specialNotes}
                      onChange={(e) => setSpecialNotes(e.target.value)}
                      placeholder="e.g. Quiet table, anniversary, high chair"
                      className="w-full text-xs font-semibold px-3 py-2.5 rounded-xl border border-sand/30 focus:outline-none focus:border-forest bg-ivory"
                    />
                  </div>
                </div>

                <div className="pt-3">
                  <Button
                    variant="contained"
                    size="md"
                    type="submit"
                    className="w-full shadow-md py-3 text-xs font-bold uppercase tracking-wider"
                  >
                    Confirm Table Booking ({bookingTime})
                  </Button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {/* 1. Far Left Vertical Icon Toolbar (Desktop only) */}
      <aside className="hidden lg:flex w-16 h-full bg-cream border-r border-sand/30 flex-col items-center py-4 space-y-6 shrink-0 z-30">
        <Link href="/" className="w-10 h-10 rounded-xl bg-forest flex items-center justify-center text-cream shadow-xs hover:scale-105 transition-transform">
          <Utensils className="w-5 h-5" />
        </Link>

        <div className="flex-1 space-y-5 pt-4">
          <button
            title="Saved Places"
            className="flex flex-col items-center gap-1 text-bark/70 hover:text-forest transition-colors text-[10px] font-medium"
          >
            <Bookmark className="w-5 h-5" />
            <span>Saved ({savedIds.length})</span>
          </button>

          <button
            title="Recent Searches"
            className="flex flex-col items-center gap-1 text-bark/70 hover:text-forest transition-colors text-[10px] font-medium"
          >
            <History className="w-5 h-5" />
            <span>Recents</span>
          </button>

          <button
            onClick={handleDetectLocation}
            title="Detect Current Location"
            className="flex flex-col items-center gap-1 text-forest text-[10px] font-medium"
          >
            <MapPin className="w-5 h-5" />
            <span className="truncate max-w-[50px]">{userLocation.split(",")[0]}</span>
          </button>
        </div>

        <button title="Get App" className="flex flex-col items-center gap-1 text-bark/60 hover:text-forest transition-colors text-[10px] font-medium">
          <Smartphone className="w-5 h-5" />
          <span>App</span>
        </button>
      </aside>

      {/* 2. Search Results Feed Column (Full Width on Mobile List View, 410px on Desktop) */}
      <div className={`w-full lg:w-[410px] h-full bg-white border-r border-sand/30 flex flex-col shrink-0 z-20 shadow-sm overflow-hidden ${
        mobileView === "list" ? "flex" : "hidden lg:flex"
      }`}>
        {/* Fixed Non-Scrolling Top Header Section */}
        <div className="shrink-0 bg-white z-30 shadow-xs border-b border-sand/30">
          {/* Mobile Top Header Bar */}
          <div className="lg:hidden bg-cream border-b border-sand/30 px-4 py-3 flex items-center justify-between shadow-xs">
            <Link href="/" className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-forest flex items-center justify-center text-cream shadow-xs">
                <Utensils className="w-4 h-4" />
              </div>
              <span className="font-serif text-lg font-bold text-forest">my247food</span>
            </Link>

            <button
              onClick={handleDetectLocation}
              disabled={isLocating}
              className="flex items-center gap-1 bg-white border border-sand/30 rounded-full px-3 py-1.5 text-xs font-semibold text-bark hover:border-forest transition-all"
            >
              <MapPin className="w-3.5 h-3.5 text-forest shrink-0" />
              <span className="max-w-[120px] truncate">{userLocation}</span>
            </button>
          </div>

          {/* Sticky Search Header Input & Filter Bar */}
          <div className="p-3 bg-ivory/95 backdrop-blur-md space-y-2">
            <div className="relative flex items-center bg-white rounded-xl border border-sand/30 px-3.5 py-2.5 shadow-xs focus-within:border-forest">
              <Search className="w-4 h-4 text-sand mr-2 shrink-0" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search cuisine, restaurants, or lounge..."
                className="w-full text-xs font-semibold text-bark placeholder-sand bg-transparent focus:outline-none"
              />
              {searchQuery && (
                <button onClick={() => setSearchQuery("")} className="text-sand hover:text-bark p-1">
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* Horizontally Scrollable Mobile Filter Chips Bar with SVG Icons */}
            <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-1 text-xs">
              <button
                onClick={() => setRatingFilter((prev) => (prev === "4.5+" ? "All" : "4.5+"))}
                className={`px-3 py-1.5 rounded-full font-bold whitespace-nowrap flex items-center gap-1.5 transition-colors border ${
                  ratingFilter === "4.5+"
                    ? "bg-forest text-cream border-forest"
                    : "bg-white text-bark/80 border-sand/40 hover:border-forest/40"
                }`}
              >
                <Star className="w-3.5 h-3.5 fill-current" />
                <span>4.5+ Rating</span>
              </button>

              <button
                onClick={() => setCuisineFilter((prev) => (prev === "Burger" ? "All" : "Burger"))}
                className={`px-3 py-1.5 rounded-full font-bold whitespace-nowrap flex items-center gap-1.5 transition-colors border ${
                  cuisineFilter === "Burger"
                    ? "bg-forest text-cream border-forest"
                    : "bg-white text-bark/80 border-sand/40 hover:border-forest/40"
                }`}
              >
                <Utensils className="w-3.5 h-3.5 text-forest" />
                <span>Gourmet Burgers</span>
              </button>

              <button
                onClick={() => setCuisineFilter((prev) => (prev === "African" ? "All" : "African"))}
                className={`px-3 py-1.5 rounded-full font-bold whitespace-nowrap flex items-center gap-1.5 transition-colors border ${
                  cuisineFilter === "African"
                    ? "bg-forest text-cream border-forest"
                    : "bg-white text-bark/80 border-sand/40 hover:border-forest/40"
                }`}
              >
                <Compass className="w-3.5 h-3.5 text-forest" />
                <span>African Cuisine</span>
              </button>

              <button
                onClick={() => setServiceFilter((prev) => (prev === "Delivery" ? "All" : "Delivery"))}
                className={`px-3 py-1.5 rounded-full font-bold whitespace-nowrap flex items-center gap-1.5 transition-colors border ${
                  serviceFilter === "Delivery"
                    ? "bg-forest text-cream border-forest"
                    : "bg-white text-bark/80 border-sand/40 hover:border-forest/40"
                }`}
              >
                <Truck className="w-3.5 h-3.5 text-forest" />
                <span>Delivery</span>
              </button>

              {activeFilterCount > 0 && (
                <button
                  onClick={resetFilters}
                  className="px-3 py-1.5 rounded-full font-semibold text-forest hover:underline whitespace-nowrap text-xs"
                >
                  Reset ({activeFilterCount})
                </button>
              )}
            </div>

            <div className="flex items-center justify-between text-xs text-bark/70 px-1 pt-0.5 font-medium">
              <span className="font-bold text-bark">
                Showing {filteredMerchants.length} spots near {userLocation.split(",")[0]}
              </span>
            </div>
          </div>
        </div>

        {/* Results Merchant Cards Feed List (Internal Scrolling) */}
        <div className="flex-1 overflow-y-auto divide-y divide-sand/20 pb-20 lg:pb-6">
          {filteredMerchants.map((merchant) => (
            <div
              key={merchant.id}
              onClick={() => setSelectedMerchant(merchant)}
              className="p-4 hover:bg-cream/50 transition-colors cursor-pointer space-y-3 group"
            >
              {/* Card Mobile Responsive Header */}
              <div className="relative h-44 lg:h-32 rounded-xl overflow-hidden border border-sand/30">
                <img
                  src={merchant.image}
                  alt={merchant.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />

                {/* Overlaid Badges */}
                <div className="absolute top-2.5 left-2.5 flex items-center gap-1.5">
                  {merchant.isSponsored && (
                    <span className="bg-forest text-cream text-[10px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded-md shadow-xs">
                      Featured Spot
                    </span>
                  )}
                  <span className="bg-slate-900/80 backdrop-blur-xs text-white text-[10px] font-bold px-2 py-0.5 rounded-md">
                    {merchant.category}
                  </span>
                </div>

                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    toggleSave(merchant.id);
                  }}
                  className="absolute top-2.5 right-2.5 w-8 h-8 rounded-full bg-white/90 backdrop-blur-xs flex items-center justify-center text-bark hover:text-forest transition-colors shadow-xs"
                >
                  <Heart
                    className={`w-4 h-4 ${
                      savedIds.includes(merchant.id) ? "fill-forest text-forest" : "text-bark"
                    }`}
                  />
                </button>

                <div className="absolute bottom-2.5 left-2.5 right-2.5 flex items-center justify-between text-white text-xs">
                  <div className="flex items-center gap-1 font-bold">
                    <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                    <span>{merchant.rating}</span>
                    <span className="text-white/80 font-normal">({merchant.reviewsCount})</span>
                  </div>
                  <span className="font-semibold bg-black/40 px-2 py-0.5 rounded text-[11px]">
                    {merchant.priceRange}
                  </span>
                </div>
              </div>

              {/* Title & Location details */}
              <div className="space-y-1">
                <h3 className="text-base font-bold text-bark group-hover:text-forest transition-colors leading-tight">
                  {merchant.name}
                </h3>
                <p className="text-xs text-bark/70 flex items-center gap-1 font-medium">
                  <MapPin className="w-3.5 h-3.5 text-forest shrink-0" />
                  <span className="truncate">{merchant.fullAddress}</span>
                </p>
                <p className="text-xs font-semibold text-emerald-600">
                  {merchant.hours}
                </p>
              </div>

              {/* Direct Reservation Slot Buttons -> Opens Booking Modal */}
              <div className="pt-1 space-y-1.5">
                <span className="text-[11px] font-bold uppercase tracking-wider text-bark/60 block">
                  Reserve Table Today:
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {merchant.timeSlots.slice(0, 4).map((slot, idx) => (
                    <button
                      key={idx}
                      onClick={(e) => {
                        e.stopPropagation();
                        openBookingModal(merchant, slot);
                      }}
                      className="bg-forest/10 hover:bg-forest text-forest hover:text-cream border border-forest/20 font-bold text-xs px-3 py-1.5 rounded-lg transition-all active:scale-95 shadow-2xs flex items-center gap-1"
                    >
                      <Clock className="w-3 h-3" />
                      <span>{slot}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 3. Merchant Detail Drawer Modal (Full Overlay on Mobile, Side Column on Desktop) */}
      {selectedMerchant && (
        <div className="fixed lg:relative inset-0 lg:inset-auto w-full lg:w-[420px] h-full bg-white border-r border-sand/30 flex flex-col z-50 lg:z-25 shadow-2xl overflow-hidden shrink-0 animate-fade-in">
          {/* Top Fixed Mobile Drag handle & Header Bar */}
          <div className="shrink-0 bg-cream/95 backdrop-blur-md border-b border-sand/30 px-4 py-3 flex items-center justify-between z-30 shadow-xs">
            <button
              onClick={() => setSelectedMerchant(null)}
              className="flex items-center gap-1 text-xs font-bold text-forest hover:underline"
            >
              <ChevronLeft className="w-4 h-4 text-forest" />
              <span>Back to results</span>
            </button>

            {/* Mobile Drag Indicator */}
            <div className="w-12 h-1 bg-sand/40 rounded-full lg:hidden" />

            <button
              onClick={() => setSelectedMerchant(null)}
              className="w-8 h-8 rounded-full bg-sand/20 hover:bg-sand/30 flex items-center justify-center text-bark transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Scrollable Detail Body Container */}
          <div className="flex-1 overflow-y-auto">
            {/* Top Hero Photo */}
            <div className="relative h-60 w-full shrink-0">
              <img
                src={selectedMerchant.image}
                alt={selectedMerchant.name}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
              <div className="absolute bottom-4 left-4 right-4 text-white">
                <span className="text-[10px] font-extrabold uppercase tracking-wider bg-forest px-2 py-0.5 rounded text-cream">
                  {selectedMerchant.category}
                </span>
                <h2 className="text-2xl font-serif font-bold text-white mt-1">
                  {selectedMerchant.name}
                </h2>
              </div>
            </div>

            {/* Header Info */}
            <div className="p-4 border-b border-sand/20 space-y-2">
              <div className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-1.5">
                  <span className="font-bold text-forest text-sm">{selectedMerchant.rating}</span>
                  <div className="flex text-forest">
                    {[...Array(5)].map((_, i) => (
                      <Star
                        key={i}
                        className={`w-3.5 h-3.5 ${
                          i < Math.floor(selectedMerchant.rating)
                            ? "fill-forest text-forest"
                            : "text-sand/40"
                        }`}
                      />
                    ))}
                  </div>
                  <span className="text-sand font-medium">({selectedMerchant.reviewsCount} reviews)</span>
                </div>
                <span className="font-bold text-bark">{selectedMerchant.priceRange}</span>
              </div>
            </div>

            {/* Sticky Navigation Tabs */}
            <div className="flex border-b border-sand/20 text-xs font-semibold text-bark/70 px-4 sticky top-0 z-20 bg-white/95 backdrop-blur-md shadow-2xs">
              {(["Overview", "Menu", "Reviews", "About"] as const).map((tab) => (
                <button
                  key={tab}
                  onClick={() => setDetailTab(tab)}
                  className={`py-3 px-3 relative transition-colors ${
                    detailTab === tab ? "text-forest font-bold" : "hover:text-bark"
                  }`}
                >
                  {tab}
                  {detailTab === tab && (
                    <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-forest rounded-full" />
                  )}
                </button>
              ))}
            </div>

          {/* Tab Content */}
          <div className="p-4 space-y-5 flex-1 pb-28 lg:pb-6">
            {detailTab === "Overview" && (
              <>
                {/* Circular Action Buttons */}
                <div className="flex items-center justify-around py-3 border-b border-sand/20 text-center">
                  <button className="flex flex-col items-center gap-1 text-forest hover:opacity-80 transition-opacity">
                    <div className="w-10 h-10 rounded-full bg-forest/10 flex items-center justify-center">
                      <Navigation className="w-5 h-5" />
                    </div>
                    <span className="text-[10px] font-semibold">Directions</span>
                  </button>

                  <button
                    onClick={() => toggleSave(selectedMerchant.id)}
                    className="flex flex-col items-center gap-1 text-forest hover:opacity-80 transition-opacity"
                  >
                    <div className="w-10 h-10 rounded-full bg-forest/10 flex items-center justify-center">
                      <Bookmark className={`w-5 h-5 ${savedIds.includes(selectedMerchant.id) ? "fill-forest" : ""}`} />
                    </div>
                    <span className="text-[10px] font-semibold">Save</span>
                  </button>

                  <a
                    href={`tel:${selectedMerchant.phone}`}
                    className="flex flex-col items-center gap-1 text-forest hover:opacity-80 transition-opacity"
                  >
                    <div className="w-10 h-10 rounded-full bg-forest/10 flex items-center justify-center">
                      <Phone className="w-5 h-5" />
                    </div>
                    <span className="text-[10px] font-semibold">Call Spot</span>
                  </a>

                  <button className="flex flex-col items-center gap-1 text-forest hover:opacity-80 transition-opacity">
                    <div className="w-10 h-10 rounded-full bg-forest/10 flex items-center justify-center">
                      <Share2 className="w-5 h-5" />
                    </div>
                    <span className="text-[10px] font-semibold">Share</span>
                  </button>
                </div>

                {/* Available Reservation Time Slots */}
                <div className="space-y-2 pt-1">
                  <span className="text-xs font-bold text-bark">Select your dining time today:</span>
                  <div className="grid grid-cols-2 gap-2">
                    {selectedMerchant.timeSlots.map((slot, idx) => (
                      <button
                        key={idx}
                        onClick={() => openBookingModal(selectedMerchant, slot)}
                        className="bg-forest hover:bg-forest-dark text-cream font-bold text-xs py-2.5 rounded-lg transition-all active:scale-95 shadow-xs flex items-center justify-center gap-1.5"
                      >
                        <Clock className="w-3.5 h-3.5" />
                        <span>{slot}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Services Checkmarks */}
                <div className="py-3 border-y border-sand/20 space-y-1.5 text-xs text-bark">
                  {selectedMerchant.services.map((srv, idx) => (
                    <div key={idx} className="flex items-center gap-2">
                      <Check className="w-4 h-4 text-forest" />
                      <span>{srv}</span>
                    </div>
                  ))}
                </div>

                {/* Address & Contact Info */}
                <div className="space-y-3 text-xs text-bark/90">
                  <div className="flex items-start gap-3">
                    <MapPin className="w-4 h-4 text-forest shrink-0 mt-0.5" />
                    <span>{selectedMerchant.fullAddress}</span>
                  </div>

                  <div className="flex items-center gap-3">
                    <Clock className="w-4 h-4 text-forest shrink-0" />
                    <span className="font-semibold text-emerald-600">{selectedMerchant.hours}</span>
                  </div>

                  <div className="flex items-center gap-3">
                    <BookOpen className="w-4 h-4 text-forest shrink-0" />
                    <Link
                      href={`/${selectedMerchant.menuSlug}/menu`}
                      className="text-forest hover:underline font-bold flex items-center gap-1"
                    >
                      View Full Digital Menu <ExternalLink className="w-3 h-3" />
                    </Link>
                  </div>
                </div>
              </>
            )}

            {detailTab === "Menu" && (
              <div className="space-y-4">
                <h4 className="font-bold text-sm text-bark">Signature Dishes & Specials</h4>
                <div className="p-3.5 bg-cream border border-sand/30 rounded-xl space-y-1">
                  <div className="font-bold text-xs text-bark">Chef Special Selection</div>
                  <div className="text-[11px] text-bark/70">Freshly prepared farm-to-table cuisine</div>
                </div>
                <Link href={`/${selectedMerchant.menuSlug}/menu`} className="block">
                  <Button variant="contained" size="sm" className="w-full shadow-xs">
                    Open Digital Storefront
                  </Button>
                </Link>
              </div>
            )}

            {detailTab === "Reviews" && (
              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  <span className="text-3xl font-bold text-forest">{selectedMerchant.rating}</span>
                  <div>
                    <div className="flex text-forest">
                      {[...Array(5)].map((_, i) => (
                        <Star key={i} className="w-4 h-4 fill-forest text-forest" />
                      ))}
                    </div>
                    <span className="text-xs text-sand font-medium">{selectedMerchant.reviewsCount} verified diner reviews</span>
                  </div>
                </div>
              </div>
            )}

            {detailTab === "About" && (
              <div className="space-y-3 text-xs text-bark/80 leading-relaxed">
                <p>
                  {selectedMerchant.name} is a premier dining partner integrated with <strong>my247food</strong>. We offer real-time table reservations, instant kitchen fulfillment, and fresh farm-to-table menus.
                </p>
              </div>
            )}
          </div>
          </div>

          {/* Sticky Mobile Bottom Booking Bar */}
          <div className="lg:hidden fixed bottom-0 left-0 right-0 p-3 bg-white/95 backdrop-blur-md border-t border-sand/30 z-50 shadow-2xl flex items-center gap-3">
            <div className="flex-1">
              <span className="text-[10px] font-bold text-sand uppercase block">Table Reservation</span>
              <span className="text-xs font-bold text-bark">Free · Instant Confirmation</span>
            </div>
            <button
              onClick={() => openBookingModal(selectedMerchant, selectedMerchant.timeSlots[0])}
              className="bg-forest hover:bg-forest-dark text-cream font-bold text-xs px-5 py-3 rounded-xl shadow-md transition-all active:scale-95"
            >
              Book Table ({selectedMerchant.timeSlots[0]})
            </button>
          </div>
        </div>
      )}

      {/* 4. Google Maps Column (Full View on Mobile Map View, Flex-1 on Desktop) */}
      <div className={`relative bg-slate-900 ${
        mobileView === "map"
          ? "fixed inset-0 z-30 w-full h-[100dvh] flex flex-col"
          : "hidden lg:flex flex-1 min-w-[300px]"
      }`}>
        {/* Floating Top Header Controls (Mobile Map View Only) */}
        {mobileView === "map" && (
          <div className="lg:hidden absolute top-4 left-4 right-4 z-40 flex items-center justify-between pointer-events-none">
            <div className="pointer-events-auto">
              <button
                onClick={() => setMobileView("list")}
                className="w-10 h-10 rounded-full bg-bark/90 text-white backdrop-blur-md border border-white/20 flex items-center justify-center shadow-xl hover:bg-bark transition-transform active:scale-95"
                title="Back to List View"
              >
                <ChevronLeft className="w-5 h-5 text-cream" />
              </button>
            </div>

            <div className="pointer-events-auto bg-bark/90 backdrop-blur-md border border-white/20 rounded-full px-3.5 py-1.5 shadow-xl flex items-center gap-2 max-w-[210px] text-white">
              <MapPin className="w-3.5 h-3.5 text-forest shrink-0" />
              <div className="flex flex-col min-w-0">
                <span className="text-[11px] font-bold leading-tight truncate">{userLocation.split(",")[0]}</span>
                <span className="text-[9px] text-sand font-medium truncate">{filteredMerchants.length} spots map</span>
              </div>
            </div>

            <div className="pointer-events-auto">
              <button
                onClick={() => setRatingFilter((prev) => (prev === "4.5+" ? "All" : "4.5+"))}
                className={`px-3.5 py-2 rounded-full font-bold text-xs flex items-center gap-1.5 shadow-xl backdrop-blur-md border transition-all active:scale-95 ${
                  ratingFilter === "4.5+"
                    ? "bg-forest text-cream border-forest"
                    : "bg-bark/90 text-cream border-white/20 hover:bg-bark"
                }`}
              >
                <Star className="w-3.5 h-3.5 fill-current text-amber-400" />
                <span>4.5+</span>
              </button>
            </div>
          </div>
        )}

        {/* Full-Screen Google Maps Container */}
        <div ref={mapRef} className="w-full h-full flex-1" />

        {/* Mobile Horizontal Swipeable Restaurant Cards Carousel on Map View */}
        {mobileView === "map" && !selectedMerchant && (
          <div className="lg:hidden fixed bottom-20 left-0 right-0 z-40 px-4 overflow-x-auto flex gap-3 no-scrollbar snap-x pb-2">
            {filteredMerchants.map((merchant) => (
              <div
                key={merchant.id}
                onClick={() => {
                  if (googleMap) {
                    googleMap.panTo({ lat: merchant.lat, lng: merchant.lng });
                    googleMap.setZoom(15);
                  }
                  setSelectedMerchant(merchant);
                }}
                className="snap-center bg-white/95 backdrop-blur-md rounded-2xl p-3 border border-sand/30 shadow-2xl min-w-[280px] max-w-[300px] flex gap-3 items-center shrink-0 cursor-pointer hover:border-forest transition-all group"
              >
                <img
                  src={merchant.image}
                  alt={merchant.name}
                  className="w-16 h-16 rounded-xl object-cover shrink-0 border border-sand/30 group-hover:scale-105 transition-transform"
                />
                <div className="flex-1 min-w-0 space-y-0.5">
                  <h4 className="font-bold text-xs text-bark truncate group-hover:text-forest transition-colors">
                    {merchant.name}
                  </h4>
                  <p className="text-[11px] text-bark/70 truncate">{merchant.category}</p>
                  <div className="flex items-center justify-between pt-1">
                    <div className="flex items-center gap-1 text-[11px] font-bold text-forest">
                      <Star className="w-3 h-3 fill-forest" />
                      <span>{merchant.rating}</span>
                      <span className="text-sand font-normal">({merchant.reviewsCount})</span>
                    </div>
                    <span className="text-[10px] font-bold bg-forest/10 text-forest px-2 py-0.5 rounded-md">
                      Book Slot
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 5. Mobile Floating View Toggle Pill (Visible only on mobile/tablet <lg when no merchant is selected) */}
      {!selectedMerchant && (
        <div className="lg:hidden fixed bottom-6 left-1/2 -translate-x-1/2 z-40 bg-bark/95 backdrop-blur-md text-white rounded-full p-1.5 shadow-2xl flex items-center gap-1 border border-white/20">
          <button
            onClick={() => setMobileView("list")}
            className={`px-4 py-2 rounded-full text-xs font-bold flex items-center gap-1.5 transition-all ${
              mobileView === "list"
                ? "bg-forest text-cream shadow-sm"
                : "text-slate-300 hover:text-white"
            }`}
          >
            <Utensils className="w-3.5 h-3.5" />
            <span>List View</span>
          </button>
          <button
            onClick={() => setMobileView("map")}
            className={`px-4 py-2 rounded-full text-xs font-bold flex items-center gap-1.5 transition-all ${
              mobileView === "map"
                ? "bg-forest text-cream shadow-sm"
                : "text-slate-300 hover:text-white"
            }`}
          >
            <MapPin className="w-3.5 h-3.5" />
            <span>Map View</span>
          </button>
        </div>
      )}
    </div>
  );
}

export default function OpenPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center bg-ivory text-bark">
        <Utensils className="w-8 h-8 text-forest animate-spin" />
      </div>
    }>
      <OpenModuleContent />
    </Suspense>
  );
}
