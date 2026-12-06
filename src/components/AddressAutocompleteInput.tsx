"use client";

import React, { useState, useEffect, useRef } from "react";
import { MapPin, Navigation, Loader2, X } from "lucide-react";

declare global {
  interface Window {
    google?: any;
  }
}

interface AddressAutocompleteProps {
  value: string;
  onChange: (
    address: string,
    details?: { city?: string; state?: string; zipCode?: string; lat?: number; lng?: number }
  ) => void;
  placeholder?: string;
  className?: string;
  style?: React.CSSProperties;
  themeColor?: string;
  showLocateMe?: boolean;
}

export default function AddressAutocompleteInput({
  value,
  onChange,
  placeholder = "Start typing your delivery address...",
  className = "",
  style = {},
  themeColor = "#16a34a",
  showLocateMe = true,
}: AddressAutocompleteProps) {
  const [predictions, setPredictions] = useState<any[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [loadingLocate, setLoadingLocate] = useState(false);
  const [googleLoaded, setGoogleLoaded] = useState(false);
  const autocompleteServiceRef = useRef<any>(null);
  const placesServiceRef = useRef<any>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const apiKey = process.env.NEXT_PUBLIC_GOOGLE_API_KEY || "";

  // Load Google Maps JS API script dynamically
  useEffect(() => {
    if (typeof window === "undefined" || !apiKey) return;

    if (window.google && window.google.maps && window.google.maps.places) {
      setGoogleLoaded(true);
      autocompleteServiceRef.current = new window.google.maps.places.AutocompleteService();
      return;
    }

    const scriptId = "google-maps-places-script";
    if (document.getElementById(scriptId)) {
      const interval = setInterval(() => {
        if (window.google && window.google.maps && window.google.maps.places) {
          setGoogleLoaded(true);
          autocompleteServiceRef.current = new window.google.maps.places.AutocompleteService();
          clearInterval(interval);
        }
      }, 300);
      return () => clearInterval(interval);
    }

    const script = document.createElement("script");
    script.id = scriptId;
    script.src = `https://maps.googleapis.com/maps/api/js?key=${apiKey}&libraries=places`;
    script.async = true;
    script.onload = () => {
      if (window.google && window.google.maps && window.google.maps.places) {
        setGoogleLoaded(true);
        autocompleteServiceRef.current = new window.google.maps.places.AutocompleteService();
      }
    };
    document.head.appendChild(script);
  }, [apiKey]);

  // Handle click outside to close predictions dropdown
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Fetch predictions on input change
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    onChange(val);

    if (!val || val.length < 3) {
      setPredictions([]);
      setIsOpen(false);
      return;
    }

    if (googleLoaded && autocompleteServiceRef.current) {
      autocompleteServiceRef.current.getPlacePredictions(
        { input: val, types: ["address"] },
        (results: any[], status: string) => {
          if (status === "OK" && results) {
            setPredictions(results);
            setIsOpen(true);
          } else {
            setPredictions([]);
          }
        }
      );
    }
  };

  // Handle selecting a prediction
  const handleSelectPrediction = (prediction: any) => {
    const fullAddress = prediction.description;
    setIsOpen(false);
    setPredictions([]);

    if (googleLoaded && window.google && window.google.maps && window.google.maps.places) {
      const dummyDiv = document.createElement("div");
      if (!placesServiceRef.current) {
        placesServiceRef.current = new window.google.maps.places.PlacesService(dummyDiv);
      }

      placesServiceRef.current.getDetails(
        { placeId: prediction.place_id, fields: ["address_components", "geometry", "formatted_address"] },
        (place: any, status: string) => {
          if (status === "OK" && place) {
            let city = "";
            let state = "";
            let zipCode = "";
            const lat = place.geometry?.location?.lat() || null;
            const lng = place.geometry?.location?.lng() || null;

            if (place.address_components) {
              for (const comp of place.address_components) {
                if (comp.types.includes("locality")) city = comp.long_name;
                if (comp.types.includes("administrative_area_level_1")) state = comp.short_name;
                if (comp.types.includes("postal_code")) zipCode = comp.long_name;
              }
            }

            onChange(place.formatted_address || fullAddress, { city, state, zipCode, lat, lng });
            return;
          }
          onChange(fullAddress);
        }
      );
    } else {
      onChange(fullAddress);
    }
  };

  // GPS Location Auto-Detection with IP Fallback
  const handleDetectLocation = () => {
    setLoadingLocate(true);

    const tryGeocoding = async (latitude: number, longitude: number) => {
      if (apiKey) {
        try {
          const res = await fetch(
            `https://maps.googleapis.com/maps/api/geocode/json?latlng=${latitude},${longitude}&key=${apiKey}`
          );
          const data = await res.json();

          if (data.status === "OK" && data.results && data.results.length > 0) {
            const bestResult = data.results[0];
            const formatted = bestResult.formatted_address;

            let city = "";
            let state = "";
            let zipCode = "";

            for (const comp of bestResult.address_components) {
              if (comp.types.includes("locality")) city = comp.long_name;
              if (comp.types.includes("administrative_area_level_1")) state = comp.short_name;
              if (comp.types.includes("postal_code")) zipCode = comp.long_name;
            }

            onChange(formatted, { city, state, zipCode, lat: latitude, lng: longitude });
            setLoadingLocate(false);
            return true;
          }
        } catch (e) {
          console.error("Geocoding failed:", e);
        }
      }

      onChange(`Location (${latitude.toFixed(4)}, ${longitude.toFixed(4)})`, {
        lat: latitude,
        lng: longitude,
      });
      setLoadingLocate(false);
      return true;
    };

    const tryIpLocation = async () => {
      try {
        const res = await fetch("https://ipapi.co/json/");
        const data = await res.json();
        if (data && data.latitude && data.longitude) {
          const formatted = `${data.city || ""}, ${data.region || ""}, ${data.country_name || ""}`.replace(/^, /, "");
          onChange(formatted || `Location (${data.latitude}, ${data.longitude})`, {
            city: data.city || "",
            state: data.region || "",
            zipCode: data.postal || "",
            lat: data.latitude,
            lng: data.longitude,
          });
          setLoadingLocate(false);
          return;
        }
      } catch (e) {
        console.error("IP location fallback failed:", e);
      }
      alert("Unable to detect location. Please type your delivery address in the field.");
      setLoadingLocate(false);
    };

    if (typeof navigator === "undefined" || !navigator.geolocation) {
      tryIpLocation();
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        tryGeocoding(pos.coords.latitude, pos.coords.longitude);
      },
      (err) => {
        console.warn("Browser GPS location failed/timed out, attempting IP location...", err?.message || err);
        tryIpLocation();
      },
      { timeout: 7000, enableHighAccuracy: false, maximumAge: 300000 }
    );
  };

  return (
    <div ref={containerRef} className="relative w-full">
      <div className="relative flex items-center">
        <MapPin className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />

        <input
          type="text"
          value={value}
          onChange={handleInputChange}
          onFocus={() => predictions.length > 0 && setIsOpen(true)}
          placeholder={placeholder}
          style={style}
          className={`w-full pl-10 ${showLocateMe ? "pr-24" : "pr-8"} py-3 border rounded-xl focus:outline-none focus:ring-2 focus:ring-opacity-50 text-sm transition-all ${className}`}
        />

        {value && (
          <button
            type="button"
            onClick={() => {
              onChange("");
              setPredictions([]);
              setIsOpen(false);
            }}
            className={`absolute ${showLocateMe ? "right-24" : "right-3"} top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 p-1`}
          >
            <X className="w-3.5 h-3.5" />
          </button>
        )}

        {showLocateMe && (
          <button
            type="button"
            onClick={handleDetectLocation}
            disabled={loadingLocate}
            title="Use current GPS location"
            style={{ color: themeColor, backgroundColor: `${themeColor}15` }}
            className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold hover:opacity-80 transition-all border border-transparent cursor-pointer"
          >
            {loadingLocate ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Navigation className="w-3.5 h-3.5" />
            )}
            <span className="hidden sm:inline">Use GPS</span>
          </button>
        )}
      </div>

      {/* Predictions Dropdown Overlay */}
      {isOpen && predictions.length > 0 && (
        <div className="absolute z-50 left-0 right-0 top-full mt-1 bg-white border border-gray-200 rounded-2xl shadow-xl max-h-60 overflow-y-auto divide-y divide-gray-100 text-left">
          {predictions.map((p) => (
            <button
              key={p.place_id}
              type="button"
              onClick={() => handleSelectPrediction(p)}
              className="w-full text-left px-4 py-3 hover:bg-gray-50 flex items-start gap-3 transition-colors cursor-pointer group"
            >
              <div className="w-7 h-7 rounded-full bg-gray-100 flex items-center justify-center text-gray-500 shrink-0 mt-0.5 group-hover:bg-green-100 group-hover:text-green-700 transition-colors">
                <MapPin className="w-4 h-4" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="font-medium text-sm text-gray-900 truncate">
                  {p.structured_formatting?.main_text || p.description}
                </div>
                <div className="text-xs text-gray-500 truncate">
                  {p.structured_formatting?.secondary_text || p.description}
                </div>
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
