"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, ShieldCheck, Lock, CheckCircle2, Phone, KeyRound } from "lucide-react";
import { PhoneInput } from "@/components/ui/PhoneInput";
import { PinInput } from "@/components/ui/PinInput";
import { Button } from "@/components/ui/Button";
import { Snackbar } from "@/components/ui/Snackbar";

export default function LoginPage() {
  const router = useRouter();

  // Auto-redirect logged-in users to dashboard
  React.useEffect(() => {
    const token = localStorage.getItem("jwt_token");
    if (token) {
      const role = localStorage.getItem("user_role");
      const redirectPath = role === "PlatformAdmin" ? "/dashboard/platform-admin" : "/dashboard";
      router.replace(redirectPath);
    }
  }, [router]);

  // Login Form States
  const [phone, setPhone] = useState<string | undefined>("");
  const [pin, setPin] = useState("");
  const [loading, setLoading] = useState(false);
  const [phoneError, setPhoneError] = useState("");
  const [pinError, setPinError] = useState("");

  // Feedback Snackbar
  const [snackbarOpen, setSnackbarOpen] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState("");

  // Mandatory Change PIN Modal States
  const [showPinChangeModal, setShowPinChangeModal] = useState(false);
  const [pendingUser, setPendingUser] = useState<any>(null);
  const [usedLoginPin, setUsedLoginPin] = useState("0000");
  const [newPin, setNewPin] = useState("");
  const [confirmPin, setConfirmPin] = useState("");
  const [pinChangeError, setPinChangeError] = useState("");
  const [changingPinLoading, setChangingPinLoading] = useState(false);

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setPhoneError("");
    setPinError("");

    let hasError = false;

    if (!phone) {
      setPhoneError("Phone number is required");
      hasError = true;
    }

    if (!pin) {
      setPinError("4-digit PIN is required");
      hasError = true;
    } else if (pin.length !== 4) {
      setPinError("PIN must be exactly 4 digits");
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
        body: JSON.stringify({ phone, pin }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Invalid phone number or PIN");
      }

      // Store Auth tokens
      localStorage.setItem("jwt_token", data.access_token);
      localStorage.setItem("jwt_phone", phone || data.user.phone || "");
      localStorage.setItem("jwt_email", data.user.email || "");
      localStorage.setItem("current_user", data.user.name);
      localStorage.setItem("user_role", data.user.role || "Owner");
      if (data.user.businessId) {
        localStorage.setItem("current_business_id", data.user.businessId);
        localStorage.setItem("branch_id", data.user.businessId);
      } else {
        localStorage.removeItem("current_business_id");
        localStorage.removeItem("branch_id");
      }

      // Check if user is required to change default PIN (e.g. initial access or PIN 0000)
      if (data.user.mustChangePin) {
        setPendingUser(data.user);
        setUsedLoginPin(pin);
        setShowPinChangeModal(true);
        setSnackbarMessage("Initial login detected. Please create your new secure PIN to proceed.");
        setSnackbarOpen(true);
        return;
      }

      const redirectPath = data.user.role === "PlatformAdmin" ? "/dashboard/platform-admin" : "/dashboard";
      setSnackbarMessage(`Welcome back, ${data.user.name}! Redirecting...`);
      setSnackbarOpen(true);

      setTimeout(() => {
        router.push(redirectPath);
      }, 800);
    } catch (err: any) {
      setSnackbarMessage(err.message || "Failed to log in");
      setSnackbarOpen(true);
    } finally {
      setLoading(false);
    }
  };

  const handlePinChangeSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setPinChangeError("");

    if (!newPin || newPin.length !== 4) {
      setPinChangeError("New PIN must be exactly 4 digits");
      return;
    }

    if (newPin === "0000") {
      setPinChangeError("Please choose a PIN other than the default 0000");
      return;
    }

    if (newPin !== confirmPin) {
      setPinChangeError("PIN confirmation does not match");
      return;
    }

    setChangingPinLoading(true);

    try {
      const token = localStorage.getItem("jwt_token");
      const res = await fetch("/api/auth/change-pin", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          userId: pendingUser?.id || pendingUser?._id,
          currentPin: usedLoginPin || "0000",
          newPin,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || "Failed to update PIN");
      }

      setSnackbarMessage("PIN updated successfully! Redirecting to dashboard...");
      setSnackbarOpen(true);
      setShowPinChangeModal(false);

      const redirectPath = pendingUser?.role === "PlatformAdmin" ? "/dashboard/platform-admin" : "/dashboard";
      setTimeout(() => {
        router.push(redirectPath);
      }, 1000);
    } catch (err: any) {
      setPinChangeError(err.message || "Could not update PIN");
    } finally {
      setChangingPinLoading(false);
    }
  };

  return (
    <div className="h-screen w-screen bg-white flex flex-col md:flex-row font-sans selection:bg-forest selection:text-white overflow-hidden">
      {/* Left: Form Area */}
      <div className="w-full md:w-[50%] lg:w-[45%] xl:w-[40%] flex flex-col justify-between p-6 sm:p-10 md:p-12 lg:p-16 order-2 md:order-1 bg-white h-[calc(100vh-16rem)] md:h-full overflow-y-auto">
        {/* Back button */}
        <div className="mb-2">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs text-bark/50 hover:text-forest transition-colors font-semibold cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Back to Home
          </Link>
        </div>

        {/* Form Content container centered vertically */}
        <div className="w-full max-w-sm mx-auto my-auto py-6 space-y-6">
          {/* Greeting */}
          <div className="space-y-2">
            <h1 className="font-serif text-3xl md:text-4xl font-semibold text-forest tracking-tight flex items-center gap-2">
              Welcome Back <span className="animate-bounce">👋</span>
            </h1>
            <p className="text-xs md:text-sm text-bark/60 leading-relaxed">
              Sign in to your restaurant terminal using your phone number and 4-digit security PIN.
            </p>
          </div>

          {/* Inputs Form */}
          <form onSubmit={handleLoginSubmit} className="space-y-5">
            {/* Phone Input with custom PhoneInput component */}
            <PhoneInput
              label="Phone Number"
              defaultCountry="NG"
              placeholder="Enter phone number"
              value={phone}
              onChange={(val) => {
                setPhone(val);
                if (phoneError) setPhoneError("");
              }}
              error={phoneError}
              disabled={loading}
            />

            {/* 4-Digit PIN Input */}
            <PinInput
              label="4-Digit Security PIN"
              value={pin}
              onChange={(val) => {
                setPin(val);
                if (pinError) setPinError("");
              }}
              error={pinError}
              disabled={loading}
              mask={true}
            />

            {/* Sign In Button */}
            <Button
              type="submit"
              variant="contained"
              size="md"
              className="w-full py-3.5 bg-forest text-cream font-bold mt-4 rounded-xl cursor-pointer"
              loading={loading}
            >
              Sign In
            </Button>
          </form>


        </div>

        {/* Footer Copyright */}
        <div className="text-[10px] text-bark/30 text-center tracking-wider font-semibold uppercase mt-4">
          &copy; 2026 247Food. ALL RIGHTS RESERVED
        </div>
      </div>

      {/* Right: Full Page Image */}
      <div className="w-full md:w-[50%] lg:w-[55%] xl:w-[60%] h-64 md:h-full relative overflow-hidden order-1 md:order-2">
        <img
          src="https://images.unsplash.com/photo-1579783902614-a3fb3927b6a5?auto=format&fit=crop&q=80&w=1000"
          className="w-full h-full object-cover object-center"
          alt="Restaurant Terminal"
        />
        <div className="absolute inset-0 bg-bark/5 mix-blend-multiply" />
      </div>

      {/* First-Time Mandatory PIN Change Modal */}
      {showPinChangeModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-md rounded-2xl shadow-2xl p-6 sm:p-8 space-y-6 animate-fade-in border border-sand/40">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-forest/10 flex items-center justify-center text-forest">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-serif text-xl font-bold text-forest">Set Your Secure PIN</h3>
                <p className="text-xs text-bark/60">
                  Welcome to 247Food! Please update your default PIN (0000) to keep your account safe.
                </p>
              </div>
            </div>

            <form onSubmit={handlePinChangeSubmit} className="space-y-5">
              <PinInput
                label="Enter New 4-Digit PIN"
                value={newPin}
                onChange={(val) => {
                  setNewPin(val);
                  if (pinChangeError) setPinChangeError("");
                }}
                disabled={changingPinLoading}
                mask={true}
              />

              <PinInput
                label="Confirm New 4-Digit PIN"
                value={confirmPin}
                onChange={(val) => {
                  setConfirmPin(val);
                  if (pinChangeError) setPinChangeError("");
                }}
                disabled={changingPinLoading}
                mask={true}
              />

              {pinChangeError && (
                <p className="text-xs font-semibold text-red-600 bg-red-50 p-2.5 rounded-lg border border-red-200">
                  {pinChangeError}
                </p>
              )}

              <Button
                type="submit"
                variant="contained"
                size="md"
                className="w-full py-3.5 bg-forest text-cream font-bold rounded-xl cursor-pointer"
                loading={changingPinLoading}
              >
                Save PIN & Access Terminal
              </Button>
            </form>
          </div>
        </div>
      )}

      {/* Snackbar feedback */}
      <Snackbar
        isOpen={snackbarOpen}
        message={snackbarMessage}
        onClose={() => setSnackbarOpen(false)}
        autoHideDuration={4000}
      />
    </div>
  );
}
