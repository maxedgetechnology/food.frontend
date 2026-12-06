"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Utensils,
  Search,
  Calendar,
  Clock,
  Users,
  MapPin,
  Sparkles,
  ChevronDown,
  ChevronUp,
  Ticket,
  Smartphone,
  Gift,
  Globe,
  Navigation,
  Compass,
  Check,
  Star,
  BookOpen,
  Loader2
} from "lucide-react";
import { Button } from "@/components/ui/Button";

const GOOGLE_API_KEY = process.env.NEXT_PUBLIC_GOOGLE_API_KEY || "AIzaSyBjpTeVMERj4TPGN8RU6UOmCtt6nnYVVqk";

export default function Home() {
  const router = useRouter();

  // Search Bar State
  const [selectedDate, setSelectedDate] = useState("Sep 10");
  const [selectedTime, setSelectedTime] = useState("7:00 PM");
  const [selectedGuests, setSelectedGuests] = useState("2 people");
  const [searchQuery, setSearchQuery] = useState("");
  const [userLocation, setUserLocation] = useState("London, Peckham");

  const handleSearchSubmit = (overrideQuery?: string) => {
    const queryToUse = overrideQuery !== undefined ? overrideQuery : searchQuery;
    const params = new URLSearchParams();
    if (queryToUse) params.set("q", queryToUse);
    if (selectedDate) params.set("date", selectedDate);
    if (selectedTime) params.set("time", selectedTime);
    if (selectedGuests) params.set("guests", selectedGuests);
    if (userLocation) params.set("location", userLocation);

    router.push(`/open?${params.toString()}`);
  };

  // Geolocation & Autocomplete State
  const [isLocating, setIsLocating] = useState(false);
  const [isGoogleLoaded, setIsGoogleLoaded] = useState(false);
  const [autocompleteSuggestions, setAutocompleteSuggestions] = useState<string[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const searchContainerRef = useRef<HTMLDivElement>(null);

  // Dropdown toggles
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showTimePicker, setShowTimePicker] = useState(false);
  const [showGuestPicker, setShowGuestPicker] = useState(false);

  // Load Google Maps JS Script dynamically with Places library
  useEffect(() => {
    if (typeof window === "undefined") return;

    if ((window as any).google && (window as any).google.maps) {
      setIsGoogleLoaded(true);
      return;
    }

    const script = document.createElement("script");
    script.src = `https://maps.googleapis.com/maps/api/js?key=${GOOGLE_API_KEY}&libraries=places`;
    script.async = true;
    script.defer = true;
    script.onload = () => {
      setIsGoogleLoaded(true);
    };
    document.head.appendChild(script);
  }, []);

  // Geolocation Handler using Browser Geolocation API + Reverse Geocoding
  const handleGetCurrentLocation = () => {
    if (typeof window === "undefined" || !navigator.geolocation) {
      return;
    }

    setIsLocating(true);
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const lat = position.coords.latitude;
        const lng = position.coords.longitude;

        if ((window as any).google && (window as any).google.maps && (window as any).google.maps.Geocoder) {
          const geocoder = new (window as any).google.maps.Geocoder();
          geocoder.geocode({ location: { lat, lng } }, (results: any, status: string) => {
            if (status === "OK" && results && results[0]) {
              let neighborhood = "";
              let sublocality = "";
              let city = "";
              let town = "";
              let state = "";

              for (const comp of results[0].address_components) {
                if (comp.types.includes("neighborhood")) neighborhood = comp.long_name;
                if (comp.types.includes("sublocality") || comp.types.includes("sublocality_level_1")) sublocality = comp.long_name;
                if (comp.types.includes("locality")) city = comp.long_name;
                if (comp.types.includes("postal_town")) town = comp.long_name;
                if (comp.types.includes("administrative_area_level_1")) state = comp.long_name;
              }

              const area = neighborhood || sublocality;
              const mainLoc = city || town || state;

              let resolved = "";
              if (area && mainLoc && area !== mainLoc) {
                resolved = `${mainLoc}, ${area}`;
              } else {
                resolved = area || mainLoc || results[0].formatted_address;
              }

              if (resolved) setUserLocation(resolved);
            }
            setIsLocating(false);
          });
        } else {
          try {
            const res = await fetch(`https://maps.googleapis.com/maps/api/geocode/json?latlng=${lat},${lng}&key=${GOOGLE_API_KEY}`);
            const data = await res.json();
            if (data.results && data.results[0]) {
              let neighborhood = "";
              let sublocality = "";
              let city = "";
              let town = "";
              let state = "";

              for (const comp of data.results[0].address_components) {
                if (comp.types.includes("neighborhood")) neighborhood = comp.long_name;
                if (comp.types.includes("sublocality") || comp.types.includes("sublocality_level_1")) sublocality = comp.long_name;
                if (comp.types.includes("locality")) city = comp.long_name;
                if (comp.types.includes("postal_town")) town = comp.long_name;
                if (comp.types.includes("administrative_area_level_1")) state = comp.long_name;
              }

              const area = neighborhood || sublocality;
              const mainLoc = city || town || state;
              const resolved = (area && mainLoc && area !== mainLoc) ? `${mainLoc}, ${area}` : (area || mainLoc);

              if (resolved) setUserLocation(resolved);
            } else {
              const bgRes = await fetch(`https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat}&longitude=${lng}&localityLanguage=en`);
              const bgData = await bgRes.json();
              const loc = (bgData.locality && bgData.city) ? `${bgData.city}, ${bgData.locality}` : (bgData.city || bgData.locality || "London, Peckham");
              setUserLocation(loc);
            }
          } catch {
            // retain default if fetch fails
          } finally {
            setIsLocating(false);
          }
        }
      },
      (err) => {
        console.warn("Geolocation permission error:", err);
        setIsLocating(false);
      },
      { timeout: 10000, enableHighAccuracy: true }
    );
  };

  // Automatically request geolocation on mount
  useEffect(() => {
    handleGetCurrentLocation();
  }, []);

  // Handle Search Input Change & Fetch Live Autocomplete Predictions
  const handleSearchInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setSearchQuery(val);

    if (!val.trim()) {
      setAutocompleteSuggestions([]);
      setShowSuggestions(false);
      return;
    }

    setShowSuggestions(true);

    if ((window as any).google && (window as any).google.maps && (window as any).google.maps.places) {
      const service = new (window as any).google.maps.places.AutocompleteService();
      service.getPlacePredictions(
        { input: val },
        (predictions: any[], status: string) => {
          if (status === "OK" && predictions) {
            setAutocompleteSuggestions(predictions.map((p) => p.description));
          } else {
            setAutocompleteSuggestions([]);
          }
        }
      );
    }
  };

  // Close suggestions when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (searchContainerRef.current && !searchContainerRef.current.contains(event.target as Node)) {
        setShowSuggestions(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Tab State for FAQ
  const [activeTab, setActiveTab] = useState<"Discovery" | "Reservations" | "Availability" | "my247food points">("Discovery");

  // Accordion state
  const [openFaq, setOpenFaq] = useState<number | null>(0);


  const promptSuggestions = [
    "Show me vegan-friendly restaurants.",
    "Show me vegetarian-friendly restaurants.",
    "Where's a good, relaxed spot for a first date?",
    "Describe your ideal spot",
  ];

  const faqData = {
    Discovery: [
      {
        q: "Why should I use my247food to find restaurants?",
        a: "my247food provides real-time table availability, direct farm-to-table kitchen menus, verified customer reviews, and instant booking confirmation with zero reservation fees."
      },
      {
        q: "Can I read or leave a restaurant review on my247food?",
        a: "Yes! Only verified diners who completed a reservation or ordered through my247food can leave reviews and ratings, ensuring authentic feedback."
      },
      {
        q: "How does my247food recommend restaurants?",
        a: "Our AI recommendation engine uses your dietary preferences, location, past dining habits, and time of day to match you with top-rated culinary spots."
      },
      {
        q: "Can I filter by specific dietary options?",
        a: "Absolutely. You can filter by vegan, vegetarian, halal, gluten-free, organic, and farm-to-table sourcing."
      }
    ],
    Reservations: [
      {
        q: "How far in advance can I book a table?",
        a: "Most restaurants open reservations up to 30 to 90 days in advance, while special dining events can be booked even earlier."
      },
      {
        q: "How do I modify or cancel my reservation?",
        a: "Simply log in to your account, visit 'My Reservations', and select 'Modify' or 'Cancel'. You will also receive SMS and email confirmation links."
      }
    ],
    Availability: [
      {
        q: "Are the table availability times live and accurate?",
        a: "Yes, my247food integrates directly with restaurant host stands and POS systems to show real-time seat availability."
      },
      {
        q: "What if there are no open tables at my desired time?",
        a: "You can set an Alert for your desired time slot, and we'll notify you immediately if a table opens up due to a cancellation."
      }
    ],
    "my247food points": [
      {
        q: "How do I earn my247food rewards points?",
        a: "Earn points every time you honor a reservation, order takeaway, or refer friends to my247food."
      },
      {
        q: "What can I redeem my points for?",
        a: "Redeem your points for dining discount vouchers, free appetizers, exclusive tasting event invites, or farm-produce store credits."
      }
    ]
  };

  // City category state
  const [activeCityTab, setActiveCityTab] = useState<"Nigeria" | "Global">("Nigeria");
  const [expandedCity, setExpandedCity] = useState<string | null>(null);

  const citiesData = {
    Nigeria: [
      { name: "Abuja / Federal Capital Territory", districts: ["Maitama", "Wuse II", "Gwarinpa", "Asokoro", "Jabi", "Utako"] },
      { name: "Las Vegas", districts: ["The Strip", "Downtown", "Summerlin", "Henderson"] },
      { name: "Chicago / Illinois", districts: ["River North", "West Loop", "Lincoln Park", "Gold Coast"] },

      { name: "Victoria Island / Ikoyi", districts: ["Victoria Island", "Ikoyi", "Banana Island", "Oniru"] },
      { name: "Los Angeles", districts: ["Beverly Hills", "Santa Monica", "West Hollywood", "Downtown LA"] },
      { name: "San Francisco Bay Area", districts: ["Financial District", "SoMa", "Mission District", "Oakland"] },

      { name: "Lagos State", districts: ["Lekki Phase 1", "Ikeja GRA", "Surulere", "Yaba", "Victoria Island"] },
      { name: "Houston", districts: ["Downtown", "Galleria", "Montrose", "The Heights"] },
      { name: "Austin", districts: ["Downtown", "South Congress", "East Austin", "Rainey Street"] },

      { name: "Port Harcourt / Rivers State", districts: ["GRA Phase 2", "Trans Amadi", "Old GRA", "Ada George"] },
      { name: "Nashville", districts: ["Downtown", "Gulch", "East Nashville", "Germantown"] },
      { name: "Dallas - Fort Worth", districts: ["Uptown", "Deep Ellum", "Downtown Dallas", "Fort Worth Stockyards"] },

      { name: "Ibadan / Oyo State", districts: ["Bodija", "Ring Road", "Agodi GRA", "Samonda", "Jericho"] },
      { name: "Denver / Colorado", districts: ["LoDo", "RiNo", "Cherry Creek", "Capitol Hill"] },
      { name: "Atlanta", districts: ["Buckhead", "Midtown", "Inman Park", "Old Fourth Ward"] },

      { name: "Kano State", districts: ["Nassarawa GRA", "Sabon Gari", "Farm Centre", "Bukurwu"] },
      { name: "Cincinnati / Dayton", districts: ["Over-the-Rhine", "Downtown", "Hyde Park", "Oakley"] },
      { name: "Miami - Dade", districts: ["South Beach", "Brickell", "Wynwood", "Coral Gables"] }
    ],
    Global: [
      { name: "London", districts: ["Soho", "Mayfair", "Covent Garden", "Shoreditch", "Kensington"] },
      { name: "New York City", districts: ["Manhattan", "Brooklyn", "SoHo", "Tribeca", "Midtown"] },
      { name: "Dubai", districts: ["Downtown Dubai", "Dubai Marina", "Business Bay", "Jumeirah"] },

      { name: "Paris", districts: ["Le Marais", "Saint-Germain", "Montmartre", "Champs-Élysées"] },
      { name: "Toronto", districts: ["Downtown", "Yorkville", "King West", "Queen West"] },
      { name: "Tokyo", districts: ["Shinjuku", "Shibuya", "Ginza", "Roppongi"] },

      { name: "Johannesburg", districts: ["Sandton", "Rosebank", "Parkhurst", "Melrose Arch"] },
      { name: "Accra", districts: ["Osu", "East Legon", "Airport Residential", "Labone"] },
      { name: "Nairobi", districts: ["Westlands", "Kilimani", "Karen", "Lavington"] }
    ]
  };

  const dates = ["Today, Sep 10", "Tomorrow, Sep 11", "Fri, Sep 12", "Sat, Sep 13", "Sun, Sep 14"];
  const times = ["5:00 PM", "5:30 PM", "6:00 PM", "6:30 PM", "7:00 PM", "7:30 PM", "8:00 PM", "8:30 PM", "9:00 PM"];
  const guestOptions = ["1 person", "2 people", "3 people", "4 people", "5 people", "6+ people"];

  return (
    <div className="min-h-screen flex flex-col bg-ivory text-bark font-sans selection:bg-forest selection:text-cream">
      {/* Main Header / Navigation */}
      <header className="border-b border-sand/30 px-6 py-4 bg-ivory/90 backdrop-blur-md sticky top-0 z-40">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link href="/" className="flex items-center gap-2.5 group">
              <div className="w-8 h-8 rounded-lg bg-forest flex items-center justify-center text-cream shadow-xs group-hover:scale-105 transition-transform">
                <Utensils className="w-4.5 h-4.5" />
              </div>
              <span className="font-serif text-2xl font-bold tracking-tight text-forest">
                my247food
              </span>
            </Link>

            {/* Location selector pin with Live JS Geolocation API */}
            <button
              onClick={handleGetCurrentLocation}
              disabled={isLocating}
              className="relative border-l border-sand/30 pl-3 ml-2 flex items-center text-xs font-semibold text-bark/80 hover:text-forest transition-colors disabled:opacity-50"
            >
              {isLocating ? (
                <Loader2 className="w-3.5 h-3.5 text-forest mr-1 animate-spin" />
              ) : (
                <MapPin className="w-3.5 h-3.5 text-forest mr-1" />
              )}
              <span>{userLocation}</span>
              <ChevronDown className="w-3 h-3 ml-1 text-sand" />
            </button>
          </div>

          <div className="flex items-center gap-3">
            <Link href="/features">
              <Button variant="ghost" size="sm" className="hidden lg:inline-flex text-forest font-semibold">
                Features & Benefits
              </Button>
            </Link>
            <Link href="/business">
              <Button variant="ghost" size="sm" className="hidden sm:inline-flex">
                For Businesses
              </Button>
            </Link>
            <Link href="/login">
              <Button variant="contained" size="sm">
                Sign In
              </Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Main Search & Hero Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-8 space-y-10">
        {/* Floating Reservation Search Bar */}
        <div className="space-y-3">
          <div className="bg-cream rounded-xl border border-sand/30 p-2.5 flex flex-col md:flex-row items-stretch gap-2 relative">
            {/* Date Dropdown */}
            <div className="relative flex-1">
              <button
                onClick={() => {
                  setShowDatePicker(!showDatePicker);
                  setShowTimePicker(false);
                  setShowGuestPicker(false);
                }}
                className="w-full h-12 px-3.5 rounded-lg border border-sand/30 hover:border-forest/40 bg-white flex items-center justify-between text-sm font-medium text-bark transition-colors"
              >
                <div className="flex items-center gap-2.5">
                  <Calendar className="w-4 h-4 text-forest" />
                  <span>{selectedDate}</span>
                </div>
                <ChevronDown className="w-4 h-4 text-sand" />
              </button>

              {showDatePicker && (
                <div className="absolute top-14 left-0 z-50 bg-cream border border-sand/30 rounded-lg py-1 w-full min-w-[180px]">
                  {dates.map((d) => (
                    <button
                      key={d}
                      onClick={() => {
                        setSelectedDate(d.replace("Today, ", "").replace("Tomorrow, ", ""));
                        setShowDatePicker(false);
                      }}
                      className="w-full px-4 py-2 text-left text-xs font-medium text-bark hover:bg-sand/10 flex items-center justify-between"
                    >
                      <span>{d}</span>
                      {selectedDate.includes(d.slice(-6)) && <Check className="w-3.5 h-3.5 text-forest" />}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Time Dropdown */}
            <div className="relative flex-1">
              <button
                onClick={() => {
                  setShowTimePicker(!showTimePicker);
                  setShowDatePicker(false);
                  setShowGuestPicker(false);
                }}
                className="w-full h-12 px-3.5 rounded-lg border border-sand/30 hover:border-forest/40 bg-white flex items-center justify-between text-sm font-medium text-bark transition-colors"
              >
                <div className="flex items-center gap-2.5">
                  <Clock className="w-4 h-4 text-forest" />
                  <span>{selectedTime}</span>
                </div>
                <ChevronDown className="w-4 h-4 text-sand" />
              </button>

              {showTimePicker && (
                <div className="absolute top-14 left-0 z-50 bg-cream border border-sand/30 rounded-lg py-1 w-full min-w-[140px] max-h-48 overflow-y-auto">
                  {times.map((t) => (
                    <button
                      key={t}
                      onClick={() => {
                        setSelectedTime(t);
                        setShowTimePicker(false);
                      }}
                      className="w-full px-4 py-2 text-left text-xs font-medium text-bark hover:bg-sand/10 flex items-center justify-between"
                    >
                      <span>{t}</span>
                      {selectedTime === t && <Check className="w-3.5 h-3.5 text-forest" />}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Guests Dropdown */}
            <div className="relative flex-1">
              <button
                onClick={() => {
                  setShowGuestPicker(!showGuestPicker);
                  setShowDatePicker(false);
                  setShowTimePicker(false);
                }}
                className="w-full h-12 px-3.5 rounded-lg border border-sand/30 hover:border-forest/40 bg-white flex items-center justify-between text-sm font-medium text-bark transition-colors"
              >
                <div className="flex items-center gap-2.5">
                  <Users className="w-4 h-4 text-forest" />
                  <span>{selectedGuests}</span>
                </div>
                <ChevronDown className="w-4 h-4 text-sand" />
              </button>

              {showGuestPicker && (
                <div className="absolute top-14 left-0 z-50 bg-cream border border-sand/30 rounded-lg py-1 w-full min-w-[140px]">
                  {guestOptions.map((g) => (
                    <button
                      key={g}
                      onClick={() => {
                        setSelectedGuests(g);
                        setShowGuestPicker(false);
                      }}
                      className="w-full px-4 py-2 text-left text-xs font-medium text-bark hover:bg-sand/10 flex items-center justify-between"
                    >
                      <span>{g}</span>
                      {selectedGuests === g && <Check className="w-3.5 h-3.5 text-forest" />}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Keyword Search Input with Google Places Autocomplete */}
            <div ref={searchContainerRef} className="relative md:flex-[2]">
              <div className="h-12 px-3.5 rounded-lg border border-sand/30 focus-within:border-forest bg-white flex items-center gap-2.5 transition-colors">
                <Search className="w-4 h-4 text-sand shrink-0" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={handleSearchInputChange}
                  onFocus={() => {
                    if (searchQuery.trim() && autocompleteSuggestions.length > 0) {
                      setShowSuggestions(true);
                    }
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") handleSearchSubmit();
                  }}
                  placeholder="Location, Restaurant, or Cuisine"
                  className="w-full h-full bg-transparent text-sm text-bark placeholder-sand focus:outline-none"
                />
              </div>

              {/* Google Places Live Autocomplete Dropdown */}
              {showSuggestions && autocompleteSuggestions.length > 0 && (
                <div className="absolute top-14 left-0 right-0 z-50 bg-cream border border-sand/30 rounded-lg py-1 shadow-lg max-h-60 overflow-y-auto">
                  {autocompleteSuggestions.map((suggestion, idx) => (
                    <button
                      key={idx}
                      onClick={() => {
                        setSearchQuery(suggestion);
                        setShowSuggestions(false);
                        handleSearchSubmit(suggestion);
                      }}
                      className="w-full px-4 py-2.5 text-left text-xs font-medium text-bark hover:bg-sand/10 hover:text-forest flex items-center gap-2 transition-colors border-b border-sand/10 last:border-none"
                    >
                      <MapPin className="w-3.5 h-3.5 text-forest shrink-0" />
                      <span className="truncate">{suggestion}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Action Submit Button */}
            <button
              onClick={() => handleSearchSubmit()}
              className="h-12 px-8 rounded-lg bg-forest hover:bg-forest-dark text-cream font-bold text-sm tracking-wide transition-all active:scale-[0.99] shrink-0"
            >
              Let's go
            </button>
          </div>

          {/* Location notice under search bar with Live JS Geolocation API */}
          <div className="text-center text-xs text-bark/70 flex items-center justify-center gap-1.5">
            <span>It looks like you're in <strong className="text-bark font-semibold">{userLocation}</strong>. Not correct?</span>
            <button
              onClick={handleGetCurrentLocation}
              disabled={isLocating}
              className="text-forest font-semibold hover:underline inline-flex items-center gap-1 disabled:opacity-50"
            >
              {isLocating ? (
                <>
                  <Loader2 className="w-3 h-3 animate-spin text-forest" />
                  <span>Detecting location...</span>
                </>
              ) : (
                <>
                  <Navigation className="w-3 h-3" />
                  <span>Get current location</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* AI Discovery Banner Card */}
        <div className="rounded-2xl bg-gradient-to-r from-forest/10 via-sand/20 to-cream border border-sand/30 p-6 sm:p-10 relative overflow-hidden">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            {/* Left Info Column */}
            <div className="lg:col-span-6 space-y-3">
              <h2 className="font-serif text-2xl sm:text-4xl font-bold text-forest tracking-tight leading-snug">
                Find the right table in {userLocation}
              </h2>
              <p className="text-sm text-bark/80">
                Let <strong className="text-forest">my247food</strong> find the best spots for you.
              </p>
              <div className="pt-2">
                <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-olive uppercase tracking-wider bg-olive/10 px-2.5 py-1 rounded-full border border-olive/20">
                  Powered by Ola ai
                </span>
              </div>
            </div>
            m m..
            {/* Right Interactive AI Chips Column */}
            <div className="lg:col-span-6 flex flex-wrap gap-2.5 justify-start lg:justify-end">
              {promptSuggestions.map((promptText, idx) => (
                <button
                  key={idx}
                  onClick={() => {
                    setSearchQuery(promptText);
                    handleSearchSubmit(promptText);
                  }}
                  className="bg-cream hover:bg-white text-bark hover:text-forest border border-sand/30 hover:border-forest/40 text-xs font-medium px-4 py-2.5 rounded-xl transition-all text-left flex items-center gap-2 group"
                >
                  <span>{promptText}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Frequently Asked Questions Section Header */}
        <section id="faq" className="pt-8 space-y-12 border-t border-sand/30">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
            <div className="md:col-span-5">
              <h2 className="font-serif text-2xl sm:text-3xl font-bold text-forest tracking-tight leading-snug">
                Frequently asked questions about my247food
              </h2>
            </div>
            <div className="md:col-span-7">
              <p className="text-sm text-bark/80 leading-relaxed">
                my247food helps you discover the best restaurants for every occasion. Through the website and app, you can explore over 70,000 restaurants worldwide and instantly see what's available nearby. Quickly narrow down your choices by filtering for new restaurants, hidden culinary gems, local favorites, and more. Whether you're looking to book top restaurants near you or MICHELIN-Starred restaurants around the world, my247food has you covered.
              </p>
            </div>
          </div>

          {/* How does my247food work? - 4 Columns */}
          <div className="space-y-6 pt-4">
            <h3 className="font-serif text-xl font-bold text-bark">
              How does my247food work?
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {/* Feature 1 */}
              <div className="space-y-3">
                <div className="w-12 h-12 rounded-full border border-sand/30 bg-cream flex items-center justify-center text-forest">
                  <Utensils className="w-5 h-5 stroke-[1.5]" />
                </div>
                <h4 className="text-sm font-semibold text-bark leading-snug">
                  Discover the perfect restaurant for any occasion
                </h4>
              </div>

              {/* Feature 2 */}
              <div className="space-y-3">
                <div className="w-12 h-12 rounded-full border border-sand/30 bg-cream flex items-center justify-center text-olive">
                  <Ticket className="w-5 h-5 stroke-[1.5]" />
                </div>
                <h4 className="text-sm font-semibold text-bark leading-snug">
                  Easily manage your reservations
                </h4>
              </div>

              {/* Feature 3 */}
              <div className="space-y-3">
                <div className="w-12 h-12 rounded-full border border-sand/30 bg-cream flex items-center justify-center text-terracotta">
                  <Smartphone className="w-5 h-5 stroke-[1.5]" />
                </div>
                <h4 className="text-sm font-semibold text-bark leading-snug">
                  Full visibility into available reservations; timely notifications
                </h4>
              </div>

              {/* Feature 4 */}
              <div className="space-y-3">
                <div className="w-12 h-12 rounded-full border border-sand/30 bg-cream flex items-center justify-center text-forest">
                  <Gift className="w-5 h-5 stroke-[1.5]" />
                </div>
                <h4 className="text-sm font-semibold text-bark leading-snug">
                  Earn rewards for dining out
                </h4>
              </div>
            </div>
          </div>

          {/* Interactive Tabs & FAQ Accordion */}
          <div className="space-y-6 pt-6 border-t border-sand/20">
            {/* Nav Tabs */}
            <div className="flex items-center gap-8 border-b border-sand/30 text-sm font-medium text-bark/70 overflow-x-auto pb-0.5">
              {(["Discovery", "Reservations", "Availability", "my247food points"] as const).map((tab) => (
                <button
                  key={tab}
                  onClick={() => {
                    setActiveTab(tab);
                    setOpenFaq(0);
                  }}
                  className={`pb-3 relative transition-colors whitespace-nowrap ${activeTab === tab
                    ? "text-forest font-semibold"
                    : "hover:text-forest"
                    }`}
                >
                  {tab}
                  {activeTab === tab && (
                    <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-forest" />
                  )}
                </button>
              ))}
            </div>

            {/* Accordion Questions Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-4 pt-2">
              {faqData[activeTab].map((item, index) => {
                const isOpen = openFaq === index;
                return (
                  <div
                    key={index}
                    className="border-b border-sand/30 pb-4 space-y-2 transition-all"
                  >
                    <button
                      onClick={() => setOpenFaq(isOpen ? null : index)}
                      className="w-full flex items-center justify-between text-left group"
                    >
                      <span className="text-sm font-semibold text-bark group-hover:text-forest transition-colors pr-4">
                        {item.q}
                      </span>
                      {isOpen ? (
                        <ChevronUp className="w-4 h-4 text-sand shrink-0" />
                      ) : (
                        <ChevronDown className="w-4 h-4 text-sand shrink-0" />
                      )}
                    </button>
                    {isOpen && (
                      <p className="text-xs text-bark/80 leading-relaxed animate-fade-in pt-1">
                        {item.a}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Find the Perfect Restaurants Near You Section */}
          <div className="space-y-6 pt-10 border-t border-sand/30">
            <h2 className="font-serif text-2xl font-bold text-forest tracking-tight">
              Find the Perfect Restaurants Near You
            </h2>

            {/* City Category Tabs */}
            <div className="flex items-center gap-8 border-b border-sand/30 text-sm font-medium text-bark/70 overflow-x-auto pb-0.5">
              <button
                onClick={() => {
                  setActiveCityTab("Nigeria");
                  setExpandedCity(null);
                }}
                className={`pb-3 relative transition-colors whitespace-nowrap ${activeCityTab === "Nigeria"
                  ? "text-forest font-semibold"
                  : "hover:text-forest"
                  }`}
              >
                Most popular cities in Nigeria
                {activeCityTab === "Nigeria" && (
                  <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-forest" />
                )}
              </button>

              <button
                onClick={() => {
                  setActiveCityTab("Global");
                  setExpandedCity(null);
                }}
                className={`pb-3 relative transition-colors whitespace-nowrap ${activeCityTab === "Global"
                  ? "text-forest font-semibold"
                  : "hover:text-forest"
                  }`}
              >
                Most popular global cities
                {activeCityTab === "Global" && (
                  <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-forest" />
                )}
              </button>
            </div>

            {/* Cities 3-Column Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-x-8 gap-y-4 pt-2">
              {citiesData[activeCityTab].map((cityItem, index) => {
                const isOpen = expandedCity === cityItem.name;
                return (
                  <div key={index} className="space-y-1.5 border-b border-sand/20 sm:border-none pb-2 sm:pb-0">
                    <button
                      onClick={() => setExpandedCity(isOpen ? null : cityItem.name)}
                      className="w-full flex items-center justify-between text-left py-2 hover:text-forest transition-colors group"
                    >
                      <span className="text-sm font-semibold text-bark group-hover:text-forest transition-colors">
                        {cityItem.name}
                      </span>
                      {isOpen ? (
                        <ChevronUp className="w-4 h-4 text-sand shrink-0" />
                      ) : (
                        <ChevronDown className="w-4 h-4 text-sand shrink-0" />
                      )}
                    </button>
                    {isOpen && (
                      <div className="pl-2 space-y-1 text-xs text-bark/80 animate-fade-in pb-2">
                        <p className="font-medium text-sand uppercase text-[10px] tracking-wider mb-1">Top Dining Neighborhoods:</p>
                        <div className="flex flex-wrap gap-1.5">
                          {cityItem.districts.map((d, i) => (
                            <span
                              key={i}
                              onClick={() => setSearchQuery(`${d}, ${cityItem.name}`)}
                              className="inline-block bg-cream border border-sand/30 hover:border-forest/40 text-bark hover:text-forest px-2 py-1 rounded text-xs cursor-pointer transition-colors"
                            >
                              {d}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-sand/30 bg-cream/80 py-10 px-6 mt-16 text-xs text-bark/70">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-3">
            <div className="w-7 h-7 rounded-lg bg-forest flex items-center justify-center text-cream font-bold text-xs">
              247
            </div>
            <span>&copy; {new Date().getFullYear()} my247food. All rights reserved.</span>
          </div>

          <div className="flex flex-wrap items-center gap-6 font-medium">
            <Link href="/business" className="hover:text-forest transition-colors">
              Business Portal
            </Link>
            <Link href="/login" className="hover:text-forest transition-colors">
              Sign In
            </Link>
            <Link href="/onboarding" className="hover:text-forest transition-colors">
              Partner Onboarding
            </Link>
            <a href="#faq" className="hover:text-forest transition-colors">
              Privacy Policy
            </a>
            <a href="#faq" className="hover:text-forest transition-colors">
              Terms of Use
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
