"use client";

import React, { useEffect, useState } from "react";
import { ExternalLink, Smartphone, X } from "lucide-react";

interface FrameViewportGuardProps {
  restaurantName?: string;
}

/**
 * Detects when a mobile phone loads the storefront inside an un-viewported
 * registrar HTML 4.01 <frameset> (domain masking), where the outer document
 * forces a ~980px desktop viewport even on a 375–430px phone screen.
 *
 * Strategy (Option A):
 * 1. Attempts safe top-level frame breakout so the mobile phone receives the
 *    storefront's native <meta name="viewport" content="width=device-width">.
 * 2. If the browser blocks automatic cross-origin top navigation, renders a
 *    scale-compensated, high-contrast tap banner using target="_top".
 */
export default function FrameViewportGuard({ restaurantName }: FrameViewportGuardProps) {
  const [showBanner, setShowBanner] = useState(false);
  const [directUrl, setDirectUrl] = useState("");
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;

    let inFrame = false;
    try {
      inFrame = window.self !== window.top;
    } catch {
      inFrame = true;
    }
    if (!inFrame) return;

    const evaluate = () => {
      const ua = navigator.userAgent || "";
      const isCoarsePointer =
        typeof window.matchMedia === "function" &&
        window.matchMedia("(pointer: coarse)").matches;
      const isMobileUA = /Android|iPhone|iPad|iPod|IEMobile|Opera Mini|Mobile/i.test(ua);
      const isMobileDevice = isCoarsePointer || isMobileUA;

      const screenShortSide = Math.min(
        window.screen?.width || 9999,
        window.screen?.height || 9999,
      );
      const viewportWidth = window.innerWidth || 0;

      // Mobile screen (<= 540px CSS px) forced into desktop virtual viewport (>= 768px)
      const isTrappedMobileFrameset =
        isMobileDevice && screenShortSide <= 540 && viewportWidth >= 768;

      if (!isTrappedMobileFrameset) return;

      const targetUrl = window.location.href;
      setDirectUrl(targetUrl);

      // Guard against redirect loops if breakout fails silently
      const loopKey = "my247_frame_breakout_attempted";
      let alreadyAttempted = false;
      try {
        alreadyAttempted = sessionStorage.getItem(loopKey) === "1";
      } catch {
        alreadyAttempted = false;
      }

      if (!alreadyAttempted) {
        try {
          sessionStorage.setItem(loopKey, "1");
        } catch {
          // Ignore storage restrictions inside cross-origin frames
        }
        try {
          if (window.top) {
            window.top.location.replace(targetUrl);
          }
        } catch {
          // Cross-origin frame blocked script breakout; show tap banner below
        }
      }

      // Show fallback banner (will disappear automatically if top navigation succeeded)
      setShowBanner(true);
    };

    evaluate();
    window.addEventListener("resize", evaluate);
    return () => window.removeEventListener("resize", evaluate);
  }, []);

  if (!showBanner || dismissed || !directUrl) return null;

  return (
    <div
      role="region"
      aria-label="Mobile view notice"
      className="sticky top-0 z-[100] w-full bg-[#F4BC20] text-black border-b-2 border-black shadow-2xl px-5 py-4"
    >
      {/* Sized generously (text-xl/2xl) so it stays crisp and tappable even when zoomed out at 980px */}
      <div className="max-w-5xl mx-auto flex items-center justify-between gap-4">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-12 h-12 rounded-2xl bg-black text-[#F4BC20] flex items-center justify-center shrink-0">
            <Smartphone className="w-7 h-7" />
          </div>
          <div className="min-w-0">
            <p className="text-xl font-extrabold leading-tight">
              Switch to Mobile-Optimized View
            </p>
            <p className="text-base font-medium text-black/80 truncate">
              {restaurantName
                ? `Open ${restaurantName} directly for crisp mobile ordering.`
                : "Open directly for full mobile responsiveness and checkout."}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <a
            href={directUrl}
            target="_top"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-6 py-3.5 rounded-2xl bg-[#D71920] text-white text-lg font-extrabold uppercase tracking-wider shadow-lg"
          >
            <span>Open Mobile View</span>
            <ExternalLink className="w-5 h-5" />
          </a>
          <button
            type="button"
            onClick={() => setDismissed(true)}
            aria-label="Dismiss notice"
            className="w-11 h-11 rounded-xl bg-black/10 hover:bg-black/20 flex items-center justify-center cursor-pointer"
          >
            <X className="w-6 h-6" />
          </button>
        </div>
      </div>
    </div>
  );
}
