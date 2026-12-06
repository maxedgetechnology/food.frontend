"use client";

import React, { useState, useEffect } from "react";
import { Download, X, Share, Sparkles, Smartphone, Check, ExternalLink } from "lucide-react";

interface BeforeInstallPromptEvent extends Event {
  readonly platforms: string[];
  readonly userChoice: Promise<{
    outcome: "accepted" | "dismissed";
    platform: string;
  }>;
  prompt(): Promise<void>;
}

const generateAcronym = (name: string): string => {
  if (!name || !name.trim()) return "STORE";
  const clean = name.trim().replace(/[^a-zA-Z0-9\s]/g, "");
  const words = clean.split(/\s+/).filter(Boolean);
  if (words.length === 1) {
    const single = words[0];
    return single.length <= 6 ? single.toUpperCase() : single.slice(0, 4).toUpperCase();
  }
  return words.map((w) => w[0]).join("").toUpperCase().slice(0, 6);
};

export default function PWAInstaller() {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [showPrompt, setShowPrompt] = useState(false);
  const [isIOS, setIsIOS] = useState(false);
  const [isInFrame, setIsInFrame] = useState(false);
  const [isInstalled, setIsInstalled] = useState(false);
  const [installSuccess, setInstallSuccess] = useState(false);
  const [appName, setAppName] = useState("My247Food");
  const [appAcronym, setAppAcronym] = useState("");
  const [appLogo, setAppLogo] = useState("/icons/icon-192.png");
  const [appDesc, setAppDesc] = useState("Add the app to your device for instant launch, offline tracking, and seamless orders.");
  const [currentSlug, setCurrentSlug] = useState("");

  useEffect(() => {
    // 1. Detect if inside an iframe or frameset
    let inFrame = false;
    try {
      inFrame = typeof window !== "undefined" && window.self !== window.top;
    } catch (_) {
      inFrame = true; // Cross-origin frameset restriction confirms it is framed
    }
    setIsInFrame(inFrame);

    // 2. Determine route context
    const pathParts = window.location.pathname.split("/").filter(Boolean);
    const firstSegment = pathParts[0] || "";
    const systemRoutes = ["login", "onboarding", "dashboard", "support", "site", "pos", "apply", "chat", "business", "design-system"];
    const isStorefrontRoute = firstSegment && !systemRoutes.includes(firstSegment);
    setCurrentSlug(isStorefrontRoute ? firstSegment : "");

    const dismissKey = isStorefrontRoute ? `pwa-prompt-dismissed-${firstSegment}` : "pwa-prompt-dismissed-root";

    if (isStorefrontRoute) {
      fetch(`/api/website/public?slug=${firstSegment}`)
        .then((res) => {
          if (res.ok) return res.json();
          throw new Error();
        })
        .then((cfg) => {
          const rawName = cfg.metaTitle?.split("|")[0]?.trim() || cfg.slug || "Tasty Bites";
          const acronym = cfg.pwaAcronym?.trim() ? cfg.pwaAcronym.trim().toUpperCase() : generateAcronym(rawName);
          const fullName = rawName.toUpperCase().includes(acronym) || rawName.length <= 10
            ? rawName
            : `${rawName} (${acronym})`;

          setAppName(fullName);
          setAppAcronym(acronym);
          setAppLogo(cfg.logoImg || `/api/website/public/icon?slug=${firstSegment}&size=192`);
          setAppDesc(`Add ${fullName} to your home screen for fast, 1-tap dining, live order tracking, and offline menu browsing.`);
        })
        .catch(() => {});
    }

    // 3. Register service worker
    if (typeof window !== "undefined" && "serviceWorker" in navigator) {
      window.addEventListener("load", () => {
        navigator.serviceWorker.register("/sw.js")
          .then((reg) => console.log("Service Worker registered successfully:", reg.scope))
          .catch((err) => console.error("Service Worker registration failed:", err));
      });
    }

    // 4. Check if already running standalone
    const isStandalone = 
      window.matchMedia("(display-mode: standalone)").matches ||
      (window.navigator as any).standalone === true;
    
    if (isStandalone) {
      setIsInstalled(true);
      return;
    }

    // 5. Detect iOS Safari
    const userAgent = window.navigator.userAgent.toLowerCase();
    const isIOSDevice = /iphone|ipad|ipod/.test(userAgent);
    const isSafari = /safari/.test(userAgent) && !/crios|fxios|chrome|opera|edge/.test(userAgent);
    
    if (isIOSDevice && isSafari) {
      setIsIOS(true);
    }

    // 6. Listen to standard beforeinstallprompt (fires on top-level browsing contexts)
    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
      
      const dismissedTime = localStorage.getItem(dismissKey);
      if (dismissedTime) {
        const diff = Date.now() - parseInt(dismissedTime, 10);
        const sevenDays = 7 * 24 * 60 * 60 * 1000;
        if (diff < sevenDays) return;
      }
      
      setTimeout(() => {
        setShowPrompt(true);
      }, 2000);
    };

    window.addEventListener("beforeinstallprompt", handleBeforeInstallPrompt);

    // 7. For storefront routes: ensure prompt is displayed even inside a frameset/iframe
    // or when the browser throttles beforeinstallprompt
    if (isStorefrontRoute) {
      const dismissedTime = localStorage.getItem(dismissKey);
      let shouldShow = true;
      if (dismissedTime) {
        const diff = Date.now() - parseInt(dismissedTime, 10);
        const sevenDays = 7 * 24 * 60 * 60 * 1000;
        if (diff < sevenDays) shouldShow = false;
      }
      if (shouldShow) {
        setTimeout(() => {
          setShowPrompt(true);
        }, 2500);
      }
    }

    // 8. Global custom event listener for manual install triggers
    const handleManualTrigger = () => {
      setShowPrompt(true);
    };
    window.addEventListener("trigger-pwa-install", handleManualTrigger);

    // 9. Global fetch interceptor to redirect 401 Unauthorized to /login
    const originalFetch = window.fetch;
    window.fetch = async (input, init) => {
      const response = await originalFetch(input, init);
      if (response.status === 401) {
        const path = window.location.pathname;
        if (path !== "/login" && path !== "/onboarding") {
          localStorage.removeItem("jwt_token");
          window.location.href = "/login";
        }
      }
      return response;
    };

    return () => {
      window.removeEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
      window.removeEventListener("trigger-pwa-install", handleManualTrigger);
      window.fetch = originalFetch;
    };
  }, []);

  const handleInstallClick = async () => {
    // If inside an iframe or frameset, breakout so browser allows native installation
    if (isInFrame) {
      try {
        if (window.top) {
          window.top.location.href = window.location.href;
          return;
        }
      } catch (_) {
        // Cross-origin frameset
      }
      window.open(window.location.href, "_blank");
      return;
    }

    if (deferredPrompt) {
      // Show native PWA prompt
      await deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      console.log(`User response to install prompt: ${outcome}`);
      
      if (outcome === "accepted") {
        setDeferredPrompt(null);
        setShowPrompt(false);
        setInstallSuccess(true);
        setTimeout(() => setInstallSuccess(false), 5000);
      }
    } else {
      // Direct user to browser install or open top window
      window.open(window.location.href, "_blank");
    }
  };

  const handleDismiss = () => {
    const dismissKey = currentSlug ? `pwa-prompt-dismissed-${currentSlug}` : "pwa-prompt-dismissed-root";
    localStorage.setItem(dismissKey, Date.now().toString());
    setShowPrompt(false);
  };

  if (isInstalled) return null;
  if (!showPrompt && !installSuccess) return null;

  return (
    <>
      {/* Toast notification for successful installation */}
      {installSuccess && (
        <div className="fixed bottom-6 right-6 z-[9999] bg-forest text-cream border border-forest-dark/20 rounded-2xl p-4 shadow-2xl flex items-center gap-3 animate-slide-in max-w-sm">
          <div className="w-10 h-10 rounded-xl bg-cream/15 flex items-center justify-center text-cream">
            <Check className="w-5 h-5" />
          </div>
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider">Installation Success!</h4>
            <p className="text-[10px] text-cream/80">{appName} is now added to your home screen.</p>
          </div>
        </div>
      )}

      {/* Main Installer Banner / Card */}
      {showPrompt && (
        <div className="fixed bottom-6 left-6 right-6 md:left-auto md:right-6 md:w-[380px] z-[9998] animate-fade-in">
          <div className="bg-cream/95 backdrop-blur-xl border border-sand/35 rounded-3xl p-5 shadow-2xl relative overflow-hidden flex flex-col gap-4">
            {/* Background design elements */}
            <div className="absolute top-0 right-0 w-24 h-24 bg-forest/5 rounded-full blur-2xl -mr-6 -mt-6 pointer-events-none" />
            
            {/* Close Button */}
            <button 
              onClick={handleDismiss}
              className="absolute top-4 right-4 w-7 h-7 rounded-full bg-ivory/80 hover:bg-ivory border border-sand/20 flex items-center justify-center text-bark/60 transition-all hover:text-forest cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>

            {/* Header info */}
            <div className="flex gap-3.5 items-start">
              <div className="w-14 h-14 bg-white border border-sand/20 rounded-2xl flex items-center justify-center p-1.5 shadow-sm flex-shrink-0 relative overflow-hidden">
                <img src={appLogo} alt={appName} className="w-full h-full object-contain rounded-xl" />
                <span className="absolute -bottom-1 -right-1 bg-forest text-cream text-[8px] font-bold px-1 py-0.5 rounded-full flex items-center gap-0.5 shadow-sm">
                  <Sparkles className="w-2 h-2" /> PWA
                </span>
              </div>
              <div className="space-y-1 pr-6">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <h3 className="font-serif text-sm font-bold text-forest leading-tight">Install {appName}</h3>
                  {appAcronym && (
                    <span className="px-1.5 py-0.5 rounded-md bg-forest/10 text-forest text-[9px] font-mono font-bold">
                      {appAcronym}
                    </span>
                  )}
                </div>
                <p className="text-[10px] text-bark/60 leading-relaxed font-light">
                  {appDesc}
                </p>
              </div>
            </div>

            {/* Platform / Context Actions */}
            {isInFrame ? (
              // Inside Frameset or Iframe
              <div className="bg-ivory/60 rounded-2xl p-3 border border-sand/15 space-y-2">
                <div className="flex items-center gap-1.5 text-[10px] font-bold text-forest uppercase tracking-wider">
                  <ExternalLink className="w-3.5 h-3.5 text-olive" /> Framed View Detected
                </div>
                <p className="text-[10px] text-bark/70 leading-relaxed font-light">
                  To install <strong className="text-forest">{appName}</strong> to your home screen or desktop, launch full window:
                </p>
                <div className="flex gap-2 pt-1">
                  <button
                    onClick={handleDismiss}
                    className="flex-1 bg-ivory hover:bg-ivory-dark border border-sand/25 text-bark/80 py-2.5 rounded-xl text-[10px] font-bold uppercase tracking-wider transition-colors cursor-pointer text-center"
                  >
                    Not Now
                  </button>
                  <button
                    onClick={handleInstallClick}
                    className="flex-1 bg-forest hover:bg-forest-dark text-cream py-2.5 rounded-xl text-[10px] font-bold uppercase tracking-wider transition-colors shadow-md cursor-pointer flex items-center justify-center gap-1.5"
                  >
                    <Download className="w-3.5 h-3.5" /> Launch & Install
                  </button>
                </div>
              </div>
            ) : isIOS ? (
              // iOS/Safari Manual Instructions
              <div className="bg-ivory/50 rounded-2xl p-3 border border-sand/15 space-y-2">
                <div className="flex items-center gap-2 text-[10px] font-bold text-forest uppercase tracking-wider">
                  <Smartphone className="w-3.5 h-3.5 text-olive" /> Safari Installation
                </div>
                <ol className="text-[10px] text-bark/70 space-y-1.5 list-decimal pl-4 font-light">
                  <li>Tap the browser share button <Share className="w-3 h-3 inline mx-0.5 text-forest" /> in the toolbar.</li>
                  <li>Scroll down and select <strong className="text-forest">Add to Home Screen</strong>.</li>
                  <li>Tap <strong className="text-forest">Add</strong> in top-right. It will install as <strong className="text-forest">{appName}</strong>.</li>
                </ol>
              </div>
            ) : deferredPrompt ? (
              // Android/Chrome/Desktop Standard Trigger
              <div className="flex gap-2.5 pt-1">
                <button
                  onClick={handleDismiss}
                  className="flex-1 bg-ivory hover:bg-ivory-dark border border-sand/25 text-bark/80 py-2.5 rounded-xl text-[10px] font-bold uppercase tracking-wider transition-colors cursor-pointer text-center"
                >
                  Not Now
                </button>
                <button
                  onClick={handleInstallClick}
                  className="flex-1 bg-forest hover:bg-forest-dark text-cream py-2.5 rounded-xl text-[10px] font-bold uppercase tracking-wider transition-colors shadow-md cursor-pointer flex items-center justify-center gap-1.5"
                >
                  <Download className="w-3.5 h-3.5" /> Install App
                </button>
              </div>
            ) : (
              // Ready fallback for standard browsers
              <div className="bg-ivory/50 rounded-2xl p-3 border border-sand/15 space-y-2">
                <p className="text-[10px] text-forest font-bold">
                  Ready to install on your device!
                </p>
                <p className="text-[9px] text-bark/60 leading-relaxed">
                  Tap the install icon <Download className="w-2.5 h-2.5 inline mx-0.5 text-forest" /> in your browser address bar, or tap below to open full window:
                </p>
                <div className="flex gap-2 pt-1">
                  <button
                    onClick={handleDismiss}
                    className="flex-1 bg-ivory hover:bg-ivory-dark border border-sand/25 text-bark/80 py-2 rounded-xl text-[10px] font-bold uppercase tracking-wider transition-colors cursor-pointer text-center"
                  >
                    Dismiss
                  </button>
                  <button
                    onClick={handleInstallClick}
                    className="flex-1 bg-forest text-cream py-2 rounded-xl text-[10px] font-bold uppercase tracking-wider transition-colors cursor-pointer text-center"
                  >
                    Open Standalone
                  </button>
                </div>
              </div>
            )}

            {/* Footer Micro-copy */}
            <div className="text-[8px] text-bark/40 text-center border-t border-sand/10 pt-2 font-mono flex items-center justify-center gap-2">
              <span>Fast</span> · <span>Secure</span> · <span>Offline Friendly</span>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
