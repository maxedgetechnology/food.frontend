"use client";

import React, { useState, useEffect, useRef } from "react";
import { CURRENCIES } from "../../../utils/currency";
import { Accordion, AccordionItem, AccordionTrigger, AccordionContent } from "@/components/ui/Accordion";
import { TextField } from "@/components/ui/TextField";
import { Button } from "@/components/ui/Button";
import { Snackbar } from "@/components/ui/Snackbar";
import { Save, Clock, MapPin, Phone, Mail, CreditCard, Truck, Bell, User, Loader2, Search, ChevronDown, Star } from "lucide-react";

import { PhoneInput } from "@/components/ui/PhoneInput";

export default function SettingsPage() {
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [userRole, setUserRole] = useState("Owner");

  // Form states
  const [businessName, setBusinessName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [hours, setHours] = useState({ open: "09:00", close: "22:00" });
  const [bank, setBank] = useState("");
  const [accountNo, setAccountNo] = useState("");
  const [sortCode, setSortCode] = useState("");
  const [deliveryRadius, setDeliveryRadius] = useState("5");
  const [deliveryFee, setDeliveryFee] = useState("2.50");
  const [notifications, setNotifications] = useState({ email: true, sms: false, push: true });
  const [plan, setPlan] = useState("Basic");
  const [subscriptionStatus, setSubscriptionStatus] = useState("inactive");
  const [currency, setCurrency] = useState("NGN");
  const [googleReviewUrl, setGoogleReviewUrl] = useState("");
  const [currencyDropdownOpen, setCurrencyDropdownOpen] = useState(false);
  const [currencySearch, setCurrencySearch] = useState("");

  // Domain states
  const [websiteConfig, setWebsiteConfig] = useState<any>(null);
  const [slug, setSlug] = useState("");
  const [customDomain, setCustomDomain] = useState("");
  const [dnsStatus, setDnsStatus] = useState<"verified" | "pending" | "unchecked">("unchecked");
  const [dnsError, setDnsError] = useState("");
  const [verifyingDns, setVerifyingDns] = useState(false);

  // Toast feedback
  const [toastOpen, setToastOpen] = useState(false);
  const [toastMsg, setToastMsg] = useState("");

  const triggerToast = (msg: string) => {
    setToastMsg(msg);
    setToastOpen(true);
  };

  const currencyRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (currencyRef.current && !currencyRef.current.contains(event.target as Node)) {
        setCurrencyDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Helper: Get JWT Headers
  const getHeaders = () => {
    const token = typeof window !== "undefined" ? localStorage.getItem("jwt_token") : null;
    return {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${token}`,
    };
  };

  // Fetch Settings & Active Business Profile
  const fetchSettings = async () => {
    setLoading(true);
    try {
      const headers = getHeaders();
      const res = await fetch("/api/settings", { headers });
      if (!res.ok) throw new Error("Failed to load settings");
      const data = await res.json();
      
      setHours({ open: data.openTime || "09:00", close: data.closeTime || "22:00" });
      setBank(data.bankName || "");
      setAccountNo(data.accountNo || "");
      setSortCode(data.sortCode || data.bankTransfer?.sortCode || "");
      setDeliveryRadius((data.deliveryRadius ?? 5).toString());
      setDeliveryFee((data.deliveryFee ?? 2.50).toString());
      setNotifications({
        email: data.notifyEmail ?? true,
        sms: data.notifySms ?? false,
        push: data.notifyPush ?? true,
      });
      setPlan(data.plan === "Premium" ? "Premium" : "Basic");
      setSubscriptionStatus(data.subscriptionStatus || "inactive");
      setCurrency(data.currency || "NGN");
      setGoogleReviewUrl(data.googleReviewUrl || "");

      // Fetch website config
      const webRes = await fetch("/api/website", { headers });
      if (webRes.ok) {
        const webData = await webRes.json();
        setWebsiteConfig(webData);
        setSlug(webData.slug || "");
        setCustomDomain(webData.customDomain || "");
        if (webData.googleReviewUrl) setGoogleReviewUrl(webData.googleReviewUrl);
      }

      // Load active business profile details
      const activeBizId = localStorage.getItem("current_business_id");
      if (activeBizId) {
        const bizRes = await fetch(`/api/business/${activeBizId}`, { headers });
        if (bizRes.ok) {
          const bizData = await bizRes.json();
          setBusinessName(bizData.name || "");
          setEmail(bizData.email || "");
          setPhone(bizData.phone || "");
          setAddress(bizData.address || "");
        }
      }
    } catch (err: any) {
      triggerToast(err.message || "Error fetching settings");
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyDns = async () => {
    if (!customDomain) {
      triggerToast("Please enter a custom domain first.");
      return;
    }
    setVerifyingDns(true);
    setDnsError("");
    try {
      const headers = getHeaders();
      const res = await fetch(`/api/website/verify-dns?domain=${encodeURIComponent(customDomain)}`, { headers });
      if (!res.ok) throw new Error("DNS check failed");
      const data = await res.json();
      if (data.verified) {
        setDnsStatus("verified");
        triggerToast("DNS configuration verified successfully!");
      } else {
        setDnsStatus("pending");
        setDnsError(data.error || "Verification failed. Please check record configurations.");
        triggerToast("DNS verification pending.");
      }
    } catch (err: any) {
      setDnsStatus("pending");
      setDnsError(err.message || "An error occurred during DNS verification.");
      triggerToast("DNS check failed.");
    } finally {
      setVerifyingDns(false);
    }
  };

  useEffect(() => {
    const role = localStorage.getItem("user_role") || "Owner";
    setUserRole(role);
    fetchSettings();
  }, []);

  // Save Settings
  const saveAll = async () => {
    setSaving(true);
    try {
      const headers = getHeaders();
      const settingsPayload = {
        openTime: hours.open,
        closeTime: hours.close,
        bankName: bank,
        accountNo,
        sortCode,
        deliveryRadius: parseFloat(deliveryRadius) || 0,
        deliveryFee: parseFloat(deliveryFee) || 0,
        notifyEmail: notifications.email,
        notifySms: notifications.sms,
        notifyPush: notifications.push,
        currency,
        googleReviewUrl,
      };

      const res = await fetch("/api/settings", {
        method: "PUT",
        headers,
        body: JSON.stringify(settingsPayload),
      });
      if (!res.ok) throw new Error("Failed to save settings");

      // Update website config
      const webPayload = {
        slug,
        customDomain,
        googleReviewUrl,
      };
      const webRes = await fetch("/api/website", {
        method: "PUT",
        headers,
        body: JSON.stringify(webPayload),
      });
      if (webRes.ok) {
        const webData = await webRes.json();
        setWebsiteConfig(webData);
        setSlug(webData.slug || "");
        setCustomDomain(webData.customDomain || "");
      } else {
        throw new Error("Failed to save website domain configuration");
      }

      // Update current active business details
      const activeBizId = localStorage.getItem("current_business_id");
      if (activeBizId) {
        const bizPayload = {
          name: businessName,
          email,
          phone,
          address,
        };
        const bizRes = await fetch(`/api/business/${activeBizId}`, {
          method: "PUT",
          headers,
          body: JSON.stringify(bizPayload),
        });
        if (!bizRes.ok) throw new Error("Failed to update active business profile");

        // Sync local storage state and alert layout components of updates
        localStorage.setItem("my247_business_name", businessName);
        localStorage.setItem("my247_currency", currency);
        localStorage.setItem("my247_currency_set", "true");
        window.dispatchEvent(new Event("my247_state_update"));
      } else {
        localStorage.setItem("my247_currency", currency);
        localStorage.setItem("my247_currency_set", "true");
        window.dispatchEvent(new Event("my247_state_update"));
      }

      triggerToast("Settings saved successfully.");
    } catch (err: any) {
      triggerToast(err.message || "Error saving settings");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="p-6 max-w-4xl mx-auto space-y-8 animate-fade-in">
      <h1 className="font-serif text-2xl font-semibold text-forest">Dashboard Settings</h1>

      {loading && (
        <div className="flex flex-col items-center justify-center min-h-[40vh] text-bark/50">
          <Loader2 className="w-8 h-8 animate-spin text-olive mb-4" />
          <p className="text-sm font-semibold">Loading settings...</p>
        </div>
      )}

      {!loading && (
        <Accordion type="multiple" className="space-y-3">
          {/* Business Information */}
          <AccordionItem data-tour-id="settings-profile" value="business">
            <AccordionTrigger className="bg-ivory rounded-lg px-4 py-2 text-forest font-medium">Business Information</AccordionTrigger>
            <AccordionContent className="pt-4 space-y-4">
              <TextField label="Restaurant/Business Name" value={businessName} onChange={e=>setBusinessName(e.target.value)} disabled={saving} />
              <TextField label="Business Email" type="email" value={email} onChange={e=>setEmail(e.target.value)} disabled={saving} />
              <PhoneInput
                label="Business Phone Number"
                defaultCountry="NG"
                placeholder="Enter business phone number"
                value={phone}
                onChange={(val) => setPhone(val || "")}
                disabled={saving}
              />
              <TextField label="Address" value={address} onChange={e=>setAddress(e.target.value)} disabled={saving} />
              <div className="space-y-1 relative" ref={currencyRef}>
                <label className="text-xs font-bold text-forest uppercase tracking-wider block">Default Business Currency</label>
                
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => setCurrencyDropdownOpen(!currencyDropdownOpen)}
                  className="w-full flex items-center justify-between bg-cream border border-sand/20 rounded-xl px-4 py-3.5 text-xs text-forest outline-none focus:border-forest/50 transition-colors font-bold cursor-pointer text-left"
                >
                  <span>
                    {(() => {
                      const selected = CURRENCIES.find(c => c.code === currency);
                      return selected ? `${selected.name} (${selected.symbol})` : currency;
                    })()}
                  </span>
                  <ChevronDown className={`w-4 h-4 text-bark/40 transition-transform ${currencyDropdownOpen ? 'rotate-180' : ''}`} />
                </button>

                {currencyDropdownOpen && (
                  <div className="absolute left-0 right-0 mt-1 bg-cream border border-sand/30 rounded-xl shadow-xl z-50 p-3 space-y-2 animate-fade-in">
                    <div className="relative">
                      <input
                        type="text"
                        placeholder="Search currency..."
                        value={currencySearch}
                        onChange={e => setCurrencySearch(e.target.value)}
                        className="w-full pl-8 pr-4 py-2 bg-ivory border border-sand/15 rounded-lg text-xs text-forest focus:outline-none focus:border-forest/40 font-semibold"
                        autoFocus
                      />
                      <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-bark/40" />
                    </div>

                    <div className="max-h-48 overflow-y-auto space-y-1 pr-1 scrollbar-thin scrollbar-thumb-sand/30">
                      {(() => {
                        const filtered = CURRENCIES.filter(curr => 
                          curr.code.toLowerCase().includes(currencySearch.toLowerCase()) ||
                          curr.name.toLowerCase().includes(currencySearch.toLowerCase())
                        );
                        if (filtered.length === 0) {
                          return <div className="text-center py-4 text-xs text-bark/40">No matching currencies.</div>;
                        }
                        return filtered.map(curr => {
                          const isSelected = curr.code === currency;
                          return (
                            <button
                              key={curr.code}
                              type="button"
                              onClick={() => {
                                setCurrency(curr.code);
                                setCurrencyDropdownOpen(false);
                                setCurrencySearch("");
                              }}
                              className={`w-full text-left p-2 rounded-lg text-xs flex items-center justify-between transition-colors ${
                                isSelected 
                                  ? "bg-forest/5 text-forest font-bold" 
                                  : "hover:bg-sand/5 text-bark/70"
                              }`}
                            >
                              <span>{curr.name} ({curr.code})</span>
                              <span className={isSelected ? "text-forest" : "text-bark/40"}>{curr.symbol}</span>
                            </button>
                          );
                        });
                      })()}
                    </div>
                  </div>
                )}
              </div>
            </AccordionContent>
          </AccordionItem>

          {/* Business Hours */}
          <AccordionItem value="hours">
            <AccordionTrigger className="bg-ivory rounded-lg px-4 py-2 text-forest font-medium">Business Hours</AccordionTrigger>
            <AccordionContent className="pt-4 space-y-4 flex gap-4">
              <TextField label="Open Time" type="time" value={hours.open} onChange={e=>setHours({...hours, open:e.target.value})} disabled={saving} />
              <TextField label="Close Time" type="time" value={hours.close} onChange={e=>setHours({...hours, close:e.target.value})} disabled={saving} />
            </AccordionContent>
          </AccordionItem>

          {/* Payment Settings */}
          <AccordionItem data-tour-id="settings-payment" value="payment">
            <AccordionTrigger className="bg-ivory rounded-lg px-4 py-2 text-forest font-medium">Payment Settings</AccordionTrigger>
            <AccordionContent className="pt-4 space-y-4">
              <TextField label="Bank Name" value={bank} onChange={e=>setBank(e.target.value)} disabled={saving} />
              <TextField label="Account Number" value={accountNo} onChange={e=>setAccountNo(e.target.value)} disabled={saving} />
              <TextField label="Sort Code" value={sortCode} onChange={e=>setSortCode(e.target.value)} disabled={saving} placeholder="e.g. 12-34-56" />
            </AccordionContent>
          </AccordionItem>

          {/* Google Review & Rating Bar */}
          <AccordionItem value="google-review">
            <AccordionTrigger className="bg-ivory rounded-lg px-4 py-2 text-forest font-medium flex items-center gap-2">
              <Star className="w-4 h-4 text-amber-500 fill-amber-400" />
              <span>Google Review Link &amp; Rating Bar</span>
            </AccordionTrigger>
            <AccordionContent className="pt-4 space-y-4">
              <TextField 
                label="Google Business Review URL" 
                value={googleReviewUrl} 
                onChange={e => setGoogleReviewUrl(e.target.value)} 
                placeholder="https://g.page/r/.../review or https://search.google.com/local/writereview?placeid=..."
                disabled={saving}
                helperText="Enter your official Google Business / Google Maps review link. On your storefront, customers will see a floating 'Rate Us on Google' bar with 1-5 stars that syncs directly with Google."
              />
              <div className="flex flex-wrap gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setGoogleReviewUrl("https://search.google.com/local/writereview?placeid=ChIJN1t_tDeuEmsRUsoyG83frY4")}
                  className="px-2.5 py-1 bg-white border border-sand/20 rounded-md text-[10px] font-semibold text-bark/60 hover:text-forest hover:border-forest transition-colors cursor-pointer"
                >
                  Sample Google Review Link
                </button>
                {googleReviewUrl && (
                  <button
                    type="button"
                    onClick={() => window.open(googleReviewUrl, "_blank")}
                    className="px-2.5 py-1 bg-forest text-cream rounded-md text-[10px] font-bold transition-colors cursor-pointer flex items-center gap-1"
                  >
                    <span>Test Google Link ↗</span>
                  </button>
                )}
              </div>
            </AccordionContent>
          </AccordionItem>

          {/* Delivery Settings */}
          <AccordionItem value="delivery">
            <AccordionTrigger className="bg-ivory rounded-lg px-4 py-2 text-forest font-medium">Delivery Settings</AccordionTrigger>
            <AccordionContent className="pt-4 space-y-4">
              <TextField label="Delivery Radius (km)" type="number" value={deliveryRadius} onChange={e=>setDeliveryRadius(e.target.value)} disabled={saving} />
              <TextField label="Delivery Fee" type="number" value={deliveryFee} onChange={e=>setDeliveryFee(e.target.value)} disabled={saving} />
            </AccordionContent>
          </AccordionItem>

          {/* Notification Settings */}
          <AccordionItem value="notifications">
            <AccordionTrigger className="bg-ivory rounded-lg px-4 py-2 text-forest font-medium">Notification Settings</AccordionTrigger>
            <AccordionContent className="pt-4 space-y-4">
              <label className="flex items-center gap-2 text-sm text-bark/70 cursor-pointer animate-fade-in">
                <input type="checkbox" checked={notifications.email} onChange={e=>setNotifications({...notifications, email:e.target.checked})} disabled={saving} className="form-checkbox h-4 w-4 text-forest rounded accent-forest cursor-pointer" /> Email Alerts
              </label>
              <label className="flex items-center gap-2 text-sm text-bark/70 cursor-pointer animate-fade-in">
                <input type="checkbox" checked={notifications.sms} onChange={e=>setNotifications({...notifications, sms:e.target.checked})} disabled={saving} className="form-checkbox h-4 w-4 text-forest rounded accent-forest cursor-pointer" /> SMS Alerts
              </label>
              <label className="flex items-center gap-2 text-sm text-bark/70 cursor-pointer animate-fade-in">
                <input type="checkbox" checked={notifications.push} onChange={e=>setNotifications({...notifications, push:e.target.checked})} disabled={saving} className="form-checkbox h-4 w-4 text-forest rounded accent-forest cursor-pointer" /> Push Notifications
              </label>
            </AccordionContent>
          </AccordionItem>

          {/* Account Package & $25/mo Subscription */}
          <AccordionItem value="billing">
            <AccordionTrigger className="bg-ivory rounded-lg px-4 py-2 text-forest font-medium">Account Package &amp; $25/mo Subscription</AccordionTrigger>
            <AccordionContent className="pt-4 space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <TextField label="Account Package" value={plan === "Premium" ? "Premium" : "Basic"} disabled />
                <TextField
                  label="Monthly Subscription ($25/mo USD via Stripe)"
                  value={
                    subscriptionStatus === "trialing"
                      ? "30-Day Free Trial Active"
                      : subscriptionStatus === "active"
                        ? "Active ($25/month)"
                        : subscriptionStatus === "past_due"
                          ? "Past Due — Update Card"
                          : "Card Activation Required"
                  }
                  disabled
                />
              </div>
              <Button 
                variant="outlined" 
                size="sm" 
                startIcon={<CreditCard className="w-4 h-4" />}
                onClick={() => window.dispatchEvent(new Event("my247_open_subscription"))}
              >
                Manage $25/mo Stripe Subscription
              </Button>
            </AccordionContent>
          </AccordionItem>

          {/* Domain & URL Management */}
          <AccordionItem value="domains">
            <AccordionTrigger className="bg-ivory rounded-lg px-4 py-2 text-forest font-medium">Domain & URL Management</AccordionTrigger>
            <AccordionContent className="pt-4 space-y-5">
              <div className="space-y-4">
                <div>
                  <TextField 
                    label="Storefront URL Slug" 
                    value={slug} 
                    onChange={e => setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ''))} 
                    disabled={saving}
                    helperText="URL-friendly identifier. Must contain only lowercase letters, numbers, and hyphens."
                  />
                  {slug && (
                    <div className="mt-2 text-xs text-bark/60 font-semibold flex items-center gap-1.5 bg-cream px-3 py-2 rounded-lg border border-sand/10">
                      <span>Your store is available at:</span>
                      <a 
                        href={`/${slug}`}
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="text-forest hover:underline font-bold"
                      >
                        {typeof window !== "undefined" ? `${window.location.origin}/${slug}` : `/${slug}`}
                      </a>
                    </div>
                  )}
                </div>

                <div className="border-t border-sand/10 pt-4">
                  <TextField 
                    label="Custom Primary Domain" 
                    value={customDomain} 
                    onChange={e => setCustomDomain(e.target.value)} 
                    placeholder="e.g. tejustreetfood.com"
                    disabled={saving}
                    helperText="Point your own domain to your storefront page."
                  />
                </div>

                {customDomain && (
                  <div className="bg-cream border border-sand/20 rounded-xl p-4 space-y-4">
                    <div className="flex items-center justify-between">
                      <h4 className="text-xs font-bold text-forest uppercase tracking-wider">DNS Settings</h4>
                      <div className="flex items-center gap-2">
                        {dnsStatus === "verified" && (
                          <span className="bg-forest/10 text-forest text-[10px] font-bold px-2.5 py-1 rounded-full flex items-center gap-1">
                            ✓ Verified
                          </span>
                        )}
                        {dnsStatus === "pending" && (
                          <span className="bg-terracotta/10 text-terracotta text-[10px] font-bold px-2.5 py-1 rounded-full flex items-center gap-1">
                            ⚠ DNS Pending
                          </span>
                        )}
                        {dnsStatus === "unchecked" && (
                          <span className="bg-bark/10 text-bark/60 text-[10px] font-bold px-2.5 py-1 rounded-full flex items-center gap-1">
                            Unchecked
                          </span>
                        )}
                        <Button 
                          type="button"
                          variant="outlined" 
                          size="xs"
                          onClick={handleVerifyDns}
                          disabled={verifyingDns || saving}
                          startIcon={verifyingDns ? <Loader2 className="w-3 h-3 animate-spin" /> : undefined}
                        >
                          {verifyingDns ? "Verifying..." : "Verify DNS"}
                        </Button>
                      </div>
                    </div>

                    {dnsError && (
                      <p className="text-[11px] text-terracotta bg-terracotta/5 border border-terracotta/15 rounded-lg p-2.5 font-medium leading-relaxed">
                        {dnsError}
                      </p>
                    )}

                    <div className="text-[11px] text-bark/70 space-y-2 leading-relaxed">
                      <p>To connect your domain, please log in to your domain registrar and add one of the following records:</p>
                      <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse text-[10px] font-semibold text-forest">
                          <thead>
                            <tr className="border-b border-sand/20 text-bark/40 uppercase tracking-wider">
                              <th className="py-2">Type</th>
                              <th className="py-2">Host/Name</th>
                              <th className="py-2">Value/Target</th>
                            </tr>
                          </thead>
                          <tbody>
                            <tr className="border-b border-sand/10">
                              <td className="py-2.5">CNAME</td>
                              <td className="py-2.5">www (or @)</td>
                              <td className="py-2.5 font-mono">my247.food</td>
                            </tr>
                            <tr className="border-b border-sand/10">
                              <td className="py-2.5">A</td>
                              <td className="py-2.5">@</td>
                              <td className="py-2.5 font-mono">216.24.57.15</td>
                            </tr>
                            <tr>
                              <td className="py-2.5">A</td>
                              <td className="py-2.5">@</td>
                              <td className="py-2.5 font-mono">216.24.57.7</td>
                            </tr>
                          </tbody>
                        </table>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </AccordionContent>
          </AccordionItem>
        </Accordion>
      )}

      {!loading && (
        <div className="flex justify-end pt-4">
          <Button 
            variant="contained" 
            size="md" 
            startIcon={saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />} 
            onClick={saveAll}
            disabled={saving}
          >
            {saving ? "Saving Settings..." : "Save All Settings"}
          </Button>
        </div>
      )}

      <Snackbar open={toastOpen} message={toastMsg} onClose={() => setToastOpen(false)} />
    </div>
  );
}
