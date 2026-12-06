"use client";

import React from "react";
import PhoneInputBase, { Country } from "react-phone-number-input";
import "react-phone-number-input/style.css";
import { Phone } from "lucide-react";

import parsePhoneNumberFromString from "libphonenumber-js";

interface PhoneInputProps {
  value: string | undefined;
  onChange: (value: string | undefined) => void;
  defaultCountry?: Country;
  placeholder?: string;
  disabled?: boolean;
  error?: string;
  label?: string;
  className?: string;
  id?: string;
  autoFocus?: boolean;
}

/**
 * Clean up phone numbers typed with local zero prefix (e.g. +23408031234567 -> +2348031234567)
 */
export function normalizePhoneNumber(val: string | undefined): string | undefined {
  if (!val) return val;
  try {
    const phoneNumber = parsePhoneNumberFromString(val);
    if (phoneNumber && phoneNumber.isValid()) {
      return phoneNumber.format("E.164");
    }
  } catch (e) {
    // Fallthrough to fallback
  }

  // Fallback: specifically remove redundant 0 only if +2340... (14 chars)
  if (val.startsWith("+2340") && val.length === 14) {
    return `+234${val.slice(5)}`;
  }
  return val;
}

export const PhoneInput: React.FC<PhoneInputProps> = ({
  value,
  onChange,
  defaultCountry = "NG",
  placeholder = "Enter phone number",
  disabled = false,
  error,
  label,
  className = "",
  id,
  autoFocus = false,
}) => {
  const handleChange = (rawVal: string | undefined) => {
    const cleaned = normalizePhoneNumber(rawVal);
    onChange(cleaned);
  };

  return (
    <div className={`space-y-1.5 w-full ${className}`}>
      {label && (
        <label htmlFor={id} className="text-xs font-semibold text-bark/80 flex items-center gap-1.5">
          <Phone className="w-3.5 h-3.5 text-olive" />
          <span>{label}</span>
        </label>
      )}

      <div
        className={`group relative flex items-center w-full rounded-xl border bg-white transition-all duration-200 shadow-xs ${
          error
            ? "border-red-500 ring-4 ring-red-500/10"
            : "border-bark/20 hover:border-bark/40 focus-within:border-forest focus-within:ring-4 focus-within:ring-forest/10"
        } ${disabled ? "opacity-60 cursor-not-allowed bg-slate-50" : ""}`}
      >
        <PhoneInputBase
          id={id}
          defaultCountry={defaultCountry}
          international
          withCountryCallingCode
          countryCallingCodeEditable={false}
          placeholder={placeholder}
          value={value}
          onChange={handleChange}
          disabled={disabled}
          autoFocus={autoFocus}
          className="w-full custom-phone-input-root"
        />
      </div>

      {error && <p className="text-xs font-medium text-red-600 mt-1">{error}</p>}
    </div>
  );
};

export default PhoneInput;
