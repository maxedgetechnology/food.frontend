"use client";

import React, { useRef, useState, useEffect } from "react";
import { Eye, EyeOff, ShieldCheck } from "lucide-react";

interface PinInputProps {
  length?: number;
  value: string;
  onChange: (pin: string) => void;
  onComplete?: (pin: string) => void;
  label?: string;
  error?: string;
  disabled?: boolean;
  autoFocus?: boolean;
  mask?: boolean;
  className?: string;
}

export const PinInput: React.FC<PinInputProps> = ({
  length = 4,
  value,
  onChange,
  onComplete,
  label,
  error,
  disabled = false,
  autoFocus = false,
  mask: initialMask = true,
  className = "",
}) => {
  const [showPin, setShowPin] = useState(!initialMask);
  const [focusedIndex, setFocusedIndex] = useState<number | null>(null);
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  const digits = Array.from({ length }, (_, i) => value[i] || "");

  useEffect(() => {
    if (autoFocus && inputRefs.current[0]) {
      inputRefs.current[0]?.focus();
    }
  }, [autoFocus]);

  const handleChange = (index: number, e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    // Extract last numeric digit entered
    const digit = val.replace(/\D/g, "").slice(-1);

    const newDigits = [...digits];
    newDigits[index] = digit;
    const newPin = newDigits.join("");
    onChange(newPin);

    // Auto advance focus to next box if digit entered
    if (digit && index < length - 1) {
      inputRefs.current[index + 1]?.focus();
    }

    if (newPin.length === length && onComplete) {
      onComplete(newPin);
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Backspace") {
      if (!digits[index] && index > 0) {
        inputRefs.current[index - 1]?.focus();
      }
    } else if (e.key === "ArrowLeft" && index > 0) {
      inputRefs.current[index - 1]?.focus();
    } else if (e.key === "ArrowRight" && index < length - 1) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
    const pastedData = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, length);
    if (pastedData) {
      onChange(pastedData);
      const nextFocusIndex = Math.min(pastedData.length, length - 1);
      inputRefs.current[nextFocusIndex]?.focus();
      if (pastedData.length === length && onComplete) {
        onComplete(pastedData);
      }
    }
  };

  return (
    <div className={`space-y-2.5 w-full ${className}`}>
      {/* Header section with Label & Sleek Toggle Pill */}
      {(label || initialMask) && (
        <div className="flex items-center justify-between">
          {label ? (
            <div className="flex items-center gap-1.5 text-xs font-semibold text-bark/80">
              <ShieldCheck className="w-3.5 h-3.5 text-olive" />
              <span>{label}</span>
            </div>
          ) : <div />}

          <button
            type="button"
            onClick={() => setShowPin(!showPin)}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-ivory/80 hover:bg-ivory text-bark/70 hover:text-forest transition-all cursor-pointer border border-sand/20 shadow-2xs"
            tabIndex={-1}
          >
            {showPin ? (
              <>
                <EyeOff className="w-3 h-3 text-olive" />
                <span>Hide PIN</span>
              </>
            ) : (
              <>
                <Eye className="w-3 h-3 text-olive" />
                <span>Show PIN</span>
              </>
            )}
          </button>
        </div>
      )}

      {/* PIN Box Input Grid */}
      <div className="grid grid-cols-4 gap-3 sm:gap-4 w-full max-w-sm mx-auto">
        {Array.from({ length }).map((_, i) => {
          const isFilled = Boolean(digits[i]);
          const isFocused = focusedIndex === i;

          return (
            <div key={i} className="relative aspect-square">
              <input
                ref={(el) => {
                  inputRefs.current[i] = el;
                }}
                type={showPin ? "text" : "password"}
                inputMode="numeric"
                pattern="[0-9]*"
                maxLength={1}
                autoComplete="one-time-code"
                value={digits[i] || ""}
                onChange={(e) => handleChange(i, e)}
                onKeyDown={(e) => handleKeyDown(i, e)}
                onPaste={handlePaste}
                onFocus={() => setFocusedIndex(i)}
                onBlur={() => setFocusedIndex(null)}
                disabled={disabled}
                className={`w-full h-full text-center font-mono font-bold transition-all duration-200 outline-none select-none rounded-2xl border-2 shadow-2xs ${
                  showPin ? "text-xl sm:text-2xl" : "text-2xl sm:text-3xl tracking-tighter"
                } ${
                  error
                    ? "border-red-500 bg-red-50/40 text-red-900 ring-4 ring-red-500/10"
                    : isFocused
                    ? "border-forest bg-white text-forest ring-4 ring-forest/15 scale-[1.04] shadow-md z-10"
                    : isFilled
                    ? "border-forest/40 bg-forest/5 text-forest"
                    : "border-bark/15 bg-white text-bark hover:border-bark/30 hover:bg-slate-50/50"
                } ${disabled ? "opacity-50 cursor-not-allowed" : ""}`}
              />
              {/* Subtle bottom indicator dot when box is focused and empty */}
              {isFocused && !isFilled && (
                <span className="absolute bottom-2 left-1/2 -translate-x-1/2 w-1.5 h-1.5 rounded-full bg-forest animate-ping" />
              )}
            </div>
          );
        })}
      </div>

      {error && <p className="text-xs font-medium text-red-600 text-center mt-1">{error}</p>}
    </div>
  );
};

export default PinInput;
