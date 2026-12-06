"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, ArrowLeft, Shield } from "lucide-react";
import { TextField } from "@/components/ui/TextField";
import { Button } from "@/components/ui/Button";
import { Snackbar } from "@/components/ui/Snackbar";

export default function SupportLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  
  // Validation errors
  const [emailError, setEmailError] = useState("");
  const [passwordError, setPasswordError] = useState("");
  
  // Feedback
  const [snackbarOpen, setSnackbarOpen] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState("");

  const handleSupportLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setEmailError("");
    setPasswordError("");

    let hasError = false;

    if (!email) {
      setEmailError("Support email is required");
      hasError = true;
    } else if (!/\S+@\S+\.\S+/.test(email)) {
      setEmailError("Please enter a valid email address");
      hasError = true;
    }

    if (!password) {
      setPasswordError("Password is required");
      hasError = true;
    }

    if (hasError) return;

    setLoading(true);

    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Invalid support credentials");
      }

      // Check role
      if (data.user.role !== "SupportAdmin") {
        throw new Error("Access denied. This login is reserved for Support Administrators only.");
      }

      // Store support session details separate from merchant details to prevent session collisions
      localStorage.setItem("jwt_token", data.access_token);
      localStorage.setItem("jwt_email", data.user.email);
      localStorage.setItem("current_user", data.user.name);
      localStorage.setItem("user_role", data.user.role);

      setSnackbarMessage(`Welcome back, ${data.user.name}! Access granted...`);
      setSnackbarOpen(true);

      setTimeout(() => {
        router.push("/support/dashboard");
      }, 1000);
    } catch (err: any) {
      setSnackbarMessage(err.message || "Failed to authenticate support session");
      setSnackbarOpen(true);
    } finally {
      setLoading(false);
    }
  };

  const fillSupportDemo = () => {
    setEmail("support@my247food.com");
    setPassword("supportpassword123");
    setEmailError("");
    setPasswordError("");
  };

  return (
    <div className="h-screen w-screen bg-cream flex flex-col items-center justify-center p-4 font-sans selection:bg-forest selection:text-white">
      {/* Back button */}
      <div className="absolute top-6 left-6">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs text-bark/60 hover:text-forest transition-colors font-semibold"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Back to Website
        </Link>
      </div>

      <div className="w-full max-w-md bg-white border border-sand/15 shadow-xl rounded-2xl p-8 space-y-6 animate-fade-in text-center">
        {/* Shield Icon / Logo */}
        <div className="mx-auto w-12 h-12 bg-forest/10 text-forest rounded-full flex items-center justify-center shadow-inner">
          <Shield className="w-6 h-6 stroke-[2px]" />
        </div>

        <div className="space-y-1 text-center">
          <h1 className="font-serif text-2xl font-bold text-forest">Support Portal</h1>
          <p className="text-xs text-bark/60">
            Sign in with your 247Food administrator credentials.
          </p>
        </div>

        <form onSubmit={handleSupportLogin} className="space-y-4 text-left">
          <TextField
            label="Support Email"
            type="email"
            placeholder="support@my247food.com"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              if (emailError) setEmailError("");
            }}
            error={emailError}
            disabled={loading}
            autoComplete="email"
          />

          <div className="relative">
            <TextField
              label="Secret Key Password"
              type={showPassword ? "text" : "password"}
              placeholder="••••••••"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                if (passwordError) setPasswordError("");
              }}
              error={passwordError}
              disabled={loading}
              autoComplete="current-password"
              endAdornment={
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="p-1 text-bark/30 hover:text-forest transition-colors cursor-pointer"
                  disabled={loading}
                >
                  {showPassword ? <EyeOff className="w-4.5 h-4.5" /> : <Eye className="w-4.5 h-4.5" />}
                </button>
              }
            />
          </div>

          <Button
            type="submit"
            variant="contained"
            className="w-full py-3 bg-forest text-cream font-bold mt-4 rounded-xl cursor-pointer shadow-md"
            loading={loading}
          >
            Authenticate Agent
          </Button>
        </form>

        <div className="border-t border-sand/10 pt-4">
          <button
            type="button"
            onClick={fillSupportDemo}
            className="text-xs text-olive hover:text-olive-light font-bold border border-olive/35 px-4 py-2 rounded-lg bg-olive/5 transition-all hover:bg-olive/10 cursor-pointer"
          >
            Fill Demo Credentials
          </button>
        </div>

        <div className="text-[10px] text-bark/30 uppercase tracking-wider font-semibold">
          247Food Internal Admin System
        </div>
      </div>

      <Snackbar
        isOpen={snackbarOpen}
        message={snackbarMessage}
        onClose={() => setSnackbarOpen(false)}
        autoHideDuration={4000}
      />
    </div>
  );
}
