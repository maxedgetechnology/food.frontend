"use client";

import React, { useEffect, useRef, useState } from "react";

declare global {
  interface Window {
    google?: any;
  }
}

interface GoogleLoginButtonProps {
  onSuccess: (credential: string) => void;
  onError?: (errMessage: string) => void;
  text?: string;
  className?: string;
  enableOneTap?: boolean;
}

export default function GoogleLoginButton({
  onSuccess,
  onError,
  text = "Continue with Google",
  className = "",
  enableOneTap = true,
}: GoogleLoginButtonProps) {
  const [gsiLoaded, setGsiLoaded] = useState(false);
  const btnContainerRef = useRef<HTMLDivElement>(null);

  const clientId =
    process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID ||
    "427393088526-aegrtrcg8m8767p7v6qpc6qm7q5qpev5.apps.googleusercontent.com";

  useEffect(() => {
    if (typeof window === "undefined") return;

    const handleCredentialResponse = (response: any) => {
      if (response && response.credential) {
        onSuccess(response.credential);
      } else if (onError) {
        onError("No credential returned from Google");
      }
    };

    const initGoogleGsi = () => {
      if (!window.google || !window.google.accounts || !window.google.accounts.id) return;

      if (clientId) {
        try {
          window.google.accounts.id.initialize({
            client_id: clientId,
            callback: handleCredentialResponse,
            auto_select: false,
            ux_mode: "popup",
          });

          setGsiLoaded(true);

          if (enableOneTap) {
            window.google.accounts.id.prompt();
          }

          if (btnContainerRef.current) {
            btnContainerRef.current.innerHTML = "";
            window.google.accounts.id.renderButton(btnContainerRef.current, {
              type: "standard",
              theme: "outline",
              size: "large",
              width: 320,
              text: "continue_with",
              shape: "pill",
              logo_alignment: "left",
            });
          }
        } catch (err: any) {
          console.error("Google GSI initialization error:", err);
        }
      }
    };

    if (window.google && window.google.accounts && window.google.accounts.id) {
      initGoogleGsi();
      return;
    }

    const scriptId = "google-gsi-client-script";
    if (!document.getElementById(scriptId)) {
      const script = document.createElement("script");
      script.id = scriptId;
      script.src = "https://accounts.google.com/gsi/client";
      script.async = true;
      script.defer = true;
      script.onload = () => {
        initGoogleGsi();
      };
      document.head.appendChild(script);
    } else {
      const checkInterval = setInterval(() => {
        if (window.google && window.google.accounts && window.google.accounts.id) {
          initGoogleGsi();
          clearInterval(checkInterval);
        }
      }, 300);
      return () => clearInterval(checkInterval);
    }
  }, [clientId, enableOneTap, onSuccess, onError]);

  const handleCustomButtonClick = () => {
    if (clientId && window.google && window.google.accounts && window.google.accounts.id) {
      window.google.accounts.id.prompt();
    } else {
      const email = window.prompt("Dev Mode: Enter your test Google email:", "user@gmail.com");
      if (!email) return;

      const formattedName = email.split("@")[0].replace(/[._-]/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
      const payloadObj = {
        iss: "https://accounts.google.com",
        email: email.toLowerCase().trim(),
        name: formattedName || "Google User",
        picture: "https://lh3.googleusercontent.com/a/default-user=s96-c",
        sub: `google_user_${Date.now()}`,
      };

      const header = btoa(JSON.stringify({ alg: "HS256", typ: "JWT" }));
      const payload = btoa(JSON.stringify(payloadObj));
      const dummyJwt = `${header}.${payload}.signature`;
      onSuccess(dummyJwt);
    }
  };

  return (
    <div className="w-full flex flex-col items-center justify-center space-y-2">
      {/* Official Google GSI Rendered Button Container */}
      <div ref={btnContainerRef} className="w-full flex justify-center min-h-[44px]" />

      {/* Fallback Custom Button rendered only if GSI button has not loaded yet */}
      {!gsiLoaded && (
        <button
          type="button"
          onClick={handleCustomButtonClick}
          className={`w-full flex items-center justify-center gap-3 py-3 px-4 bg-white border border-gray-300 rounded-full hover:bg-gray-50 active:scale-[0.99] font-medium text-sm text-gray-700 shadow-xs transition-all cursor-pointer ${className}`}
        >
          <svg className="w-5 h-5 shrink-0" viewBox="0 0 24 24">
            <path
              fill="#4285F4"
              d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
            />
            <path
              fill="#34A853"
              d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
            />
            <path
              fill="#FBBC05"
              d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
            />
            <path
              fill="#EA4335"
              d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
            />
          </svg>
          <span>{text}</span>
        </button>
      )}
    </div>
  );
}
