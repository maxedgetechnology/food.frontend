"use client";

import React, { useState, useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { 
  MessageSquare, X, Send, Camera, History, 
  Plus, Loader2, AlertCircle, Check, ArrowLeft, ExternalLink 
} from "lucide-react";
import { TextField } from "./ui/TextField";
import { Button } from "./ui/Button";

interface TicketResponse {
  sender: 'merchant' | 'support';
  senderName: string;
  message: string;
  createdAt: string;
}

interface Ticket {
  _id: string;
  merchantId?: string;
  merchantName: string;
  merchantEmail: string;
  subject: string;
  description: string;
  category: string;
  pageUrl: string;
  screenshotUrl?: string;
  status: 'Open' | 'In Progress' | 'Resolved' | 'Closed';
  priority: 'Low' | 'Medium' | 'High';
  responses: TicketResponse[];
  createdAt: string;
  updatedAt: string;
}

export default function SupportWidget() {
  const pathname = usePathname();
  
  // Hide support widget on support panel, POS screen, and chat page
  if (!pathname || pathname.startsWith("/support") || pathname.startsWith("/pos") || pathname.startsWith("/chat")) {
    return null;
  }

  const [isOpen, setIsOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<'new' | 'list' | 'chat'>('new');
  
  // User info states
  const [jwtToken, setJwtToken] = useState<string | null>(null);
  const [userName, setUserName] = useState("");
  const [userEmail, setUserEmail] = useState("");
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  // Form states
  const [subject, setSubject] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("general");
  const [guestName, setGuestName] = useState("");
  const [guestEmail, setGuestEmail] = useState("");
  const [attachScreenshot, setAttachScreenshot] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [formSuccess, setFormSuccess] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  // Tickets & Chat states
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [loadingTickets, setLoadingTickets] = useState(false);
  const [selectedTicket, setSelectedTicket] = useState<Ticket | null>(null);
  const [chatMessage, setChatMessage] = useState("");
  const [sendingChat, setSendingChat] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Map pathname to context details
  const getContextDetails = (path: string) => {
    if (path.includes("/onboarding")) {
      return {
        category: "onboarding",
        promptText: "Having issues with onboarding?",
        subject: "Onboarding Guidance Needed",
        placeholder: "Tell us what onboarding step you are stuck on (e.g. upload, details)..."
      };
    }
    if (path.includes("/dashboard/menu") || path.includes("/dashboard/inventory")) {
      return {
        category: "products",
        promptText: "Having issues with products or menu?",
        subject: "Product / Menu Management Issue",
        placeholder: "Describe the issue with your items, pricing, or stock details..."
      };
    }
    if (path.includes("/dashboard/orders")) {
      return {
        category: "orders",
        promptText: "Having issues with orders?",
        subject: "Order Processing Issue",
        placeholder: "Describe the order issue (e.g. dispatcher, notifications)..."
      };
    }
    if (path.includes("/dashboard/payments")) {
      return {
        category: "payments",
        promptText: "Having issues with payments?",
        subject: "Payout or Billing Issue",
        placeholder: "Describe the payout error or card charge question..."
      };
    }
    if (path.includes("/dashboard/delivery")) {
      return {
        category: "delivery",
        promptText: "Having issues with delivery logistics?",
        subject: "Delivery Dispatch Issue",
        placeholder: "Provide delivery details, order number, or runner status..."
      };
    }
    if (path.includes("/dashboard/settings") || path.includes("/dashboard/website") || path.includes("/dashboard/staff")) {
      return {
        category: "settings",
        promptText: "Having settings configuration issues?",
        subject: "Settings / Profile Issue",
        placeholder: "What account/branch configuration needs attention?"
      };
    }
    return {
      category: "general",
      promptText: "Need help?",
      subject: "General Support Request",
      placeholder: "Describe your question or issue in detail..."
    };
  };

  const context = getContextDetails(pathname || "/");

  // Read auth details from localStorage on mount & mount checks
  useEffect(() => {
    const token = localStorage.getItem("jwt_token");
    const email = localStorage.getItem("jwt_email") || "";
    const name = localStorage.getItem("current_user") || "";
    
    setJwtToken(token);
    setUserName(name);
    setUserEmail(email);
    setIsLoggedIn(!!token);
    
    if (token) {
      setActiveTab('list');
    } else {
      setActiveTab('new');
    }
  }, [isOpen]);

  // Set default subject and category based on pathname when drawer opens
  useEffect(() => {
    if (isOpen && activeTab === 'new') {
      setSubject(context.subject);
      setCategory(context.category);
    }
  }, [isOpen, pathname, activeTab]);

  // Load tickets if merchant is logged in
  const fetchMyTickets = async () => {
    if (!jwtToken) return;
    setLoadingTickets(true);
    try {
      const response = await fetch("/api/tickets/my", {
        headers: {
          "Authorization": `Bearer ${jwtToken}`
        }
      });
      if (response.ok) {
        const data = await response.json();
        setTickets(data);
      }
    } catch (err) {
      console.error("Error loading tickets:", err);
    } finally {
      setLoadingTickets(false);
    }
  };

  useEffect(() => {
    if (isOpen && activeTab === 'list' && isLoggedIn) {
      fetchMyTickets();
    }
  }, [isOpen, activeTab, isLoggedIn]);

  // Poll current ticket for new responses when in Chat Tab
  useEffect(() => {
    let intervalId: NodeJS.Timeout;
    
    const pollTicket = async () => {
      if (!selectedTicket || !jwtToken) return;
      try {
        const response = await fetch(`/api/tickets/${selectedTicket._id}`, {
          headers: {
            "Authorization": `Bearer ${jwtToken}`
          }
        });
        if (response.ok) {
          const data = await response.json();
          setSelectedTicket(data);
        }
      } catch (err) {
        console.error("Polling ticket failed:", err);
      }
    };

    if (activeTab === 'chat' && selectedTicket) {
      // Immediate call, then interval
      pollTicket();
      intervalId = setInterval(pollTicket, 3000);
    }

    return () => {
      if (intervalId) clearInterval(intervalId);
    };
  }, [activeTab, selectedTicket?._id, jwtToken]);

  // Auto-scroll chat window to bottom
  useEffect(() => {
    if (activeTab === 'chat') {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [selectedTicket?.responses, activeTab]);

  // Handle Form Submission
  const handleSubmitTicket = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!description.trim() || !subject.trim()) {
      setErrorMsg("Subject and Description are required");
      return;
    }
    if (!isLoggedIn && (!guestName || !guestEmail)) {
      setErrorMsg("Please provide your name and email to proceed");
      return;
    }

    setSubmitting(true);
    setErrorMsg("");

    let screenshot = null;
    if (attachScreenshot) {
      try {
        const html2canvas = (await import("html2canvas")).default;
        const canvas = await html2canvas(document.body, {
          useCORS: true,
          logging: false,
          scale: 0.8,
        });
        screenshot = canvas.toDataURL("image/jpeg", 0.6);
      } catch (err) {
        console.error("Screenshot capture failed:", err);
      }
    }

    const payload = {
      name: isLoggedIn ? userName : guestName,
      email: isLoggedIn ? userEmail : guestEmail,
      subject,
      description,
      category,
      pageUrl: window.location.href,
      screenshot,
    };

    try {
      const headers: Record<string, string> = {
        "Content-Type": "application/json",
      };
      if (jwtToken) {
        headers["Authorization"] = `Bearer ${jwtToken}`;
      }

      const response = await fetch("/api/tickets", {
        method: "POST",
        headers,
        body: JSON.stringify(payload),
      });

      if (response.ok) {
        setFormSuccess(true);
        setDescription("");
        setTimeout(() => {
          setFormSuccess(false);
          if (isLoggedIn) {
            setActiveTab('list');
          } else {
            setIsOpen(false);
          }
        }, 2000);
      } else {
        const errData = await response.json();
        setErrorMsg(errData.message || "Failed to submit support ticket");
      }
    } catch (err) {
      setErrorMsg("Connection failure to support services");
    } finally {
      setSubmitting(false);
    }
  };

  // Send Chat message
  const handleSendChat = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatMessage.trim() || !selectedTicket || !jwtToken) return;

    setSendingChat(true);
    const msg = chatMessage;
    setChatMessage("");

    try {
      const response = await fetch(`/api/tickets/${selectedTicket._id}/responses`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${jwtToken}`
        },
        body: JSON.stringify({ message: msg })
      });

      if (response.ok) {
        const updatedTicket = await response.json();
        setSelectedTicket(updatedTicket);
      } else {
        console.error("Failed to post message response");
      }
    } catch (err) {
      console.error("Error sending response message:", err);
    } finally {
      setSendingChat(false);
    }
  };

  return (
    <div className="fixed bottom-6 right-6 z-[1000] font-sans text-bark selection:bg-forest selection:text-white">
      {/* Floating Action Button */}
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          className="group relative flex items-center justify-center w-14 h-14 bg-forest hover:bg-forest-dark text-cream rounded-full shadow-lg transition-transform hover:scale-105 active:scale-95 cursor-pointer"
        >
          <MessageSquare className="w-6 h-6 animate-pulse" />
          
          {/* Quick Context Prompt Tooltip */}
          <span className="absolute right-16 bg-cream border border-sand/30 shadow-md text-[11px] px-3 py-1.5 rounded-lg whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none text-forest font-semibold">
            {context.promptText}
          </span>
        </button>
      )}

      {/* Support Panel Box */}
      {isOpen && (
        <div className="flex flex-col bg-cream border border-sand/20 rounded-2xl shadow-2xl w-[370px] h-[520px] max-h-[85vh] overflow-hidden animate-fade-in">
          {/* Header */}
          <div className="bg-forest px-4 py-3 flex items-center justify-between text-cream">
            <div className="flex items-center gap-2">
              <MessageSquare className="w-5 h-5" />
              <div>
                <h3 className="font-serif text-sm font-semibold tracking-wide">247Food Support</h3>
                <p className="text-[10px] text-cream/70 font-medium">Live Assistance & Tickets</p>
              </div>
            </div>
            
            <button 
              onClick={() => setIsOpen(false)}
              className="p-1 hover:bg-forest-dark/40 rounded-full transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Navigation Tabs (Only if logged in) */}
          {isLoggedIn && activeTab !== 'chat' && (
            <div className="flex border-b border-sand/10 bg-ivory/30">
              <button
                onClick={() => setActiveTab('new')}
                className={`flex-1 py-2.5 text-xs font-bold border-b-2 flex items-center justify-center gap-1.5 cursor-pointer ${
                  activeTab === 'new' 
                    ? 'border-forest text-forest bg-cream' 
                    : 'border-transparent text-bark/50 hover:text-forest'
                }`}
              >
                <Plus className="w-3.5 h-3.5" /> Submit Ticket
              </button>
              <button
                onClick={() => setActiveTab('list')}
                className={`flex-1 py-2.5 text-xs font-bold border-b-2 flex items-center justify-center gap-1.5 cursor-pointer ${
                  activeTab === 'list' 
                    ? 'border-forest text-forest bg-cream' 
                    : 'border-transparent text-bark/50 hover:text-forest'
                }`}
              >
                <History className="w-3.5 h-3.5" /> My Tickets
              </button>
            </div>
          )}

          {/* Body Content */}
          <div className="flex-1 overflow-y-auto p-4 bg-cream flex flex-col justify-between">
            {/* 1. NEW TICKET FORM */}
            {activeTab === 'new' && (
              <form onSubmit={handleSubmitTicket} className="space-y-3.5 flex-1 flex flex-col justify-between">
                {formSuccess ? (
                  <div className="flex-1 flex flex-col items-center justify-center text-center space-y-3 py-10 animate-fade-in">
                    <div className="w-12 h-12 bg-olive/10 text-olive rounded-full flex items-center justify-center shadow-inner">
                      <Check className="w-6 h-6 stroke-[3px]" />
                    </div>
                    <h4 className="font-serif text-sm font-semibold text-olive">Ticket Submitted!</h4>
                    <p className="text-xs text-bark/60 max-w-xs">
                      We have received your support request. Our support admin is on it!
                    </p>
                  </div>
                ) : (
                  <>
                    <div className="space-y-3">
                      {/* Name & Email for Guest */}
                      {!isLoggedIn && (
                        <div className="grid grid-cols-2 gap-2">
                          <TextField
                            label="Your Name"
                            placeholder="Sofia"
                            value={guestName}
                            onChange={(e) => setGuestName(e.target.value)}
                            disabled={submitting}
                          />
                          <TextField
                            label="Email Address"
                            type="email"
                            placeholder="sofia@email.com"
                            value={guestEmail}
                            onChange={(e) => setGuestEmail(e.target.value)}
                            disabled={submitting}
                          />
                        </div>
                      )}

                      {/* Subject */}
                      <TextField
                        label="Issue Subject"
                        placeholder="What's going wrong?"
                        value={subject}
                        onChange={(e) => setSubject(e.target.value)}
                        disabled={submitting}
                      />

                      {/* Category Selection */}
                      <div className="flex flex-col gap-1">
                        <label className="text-xs font-semibold text-forest">Category</label>
                        <select
                          value={category}
                          onChange={(e) => setCategory(e.target.value)}
                          disabled={submitting}
                          className="w-full text-sm text-forest border border-sand/20 bg-ivory p-2.5 rounded-lg focus:outline-none focus:border-olive"
                        >
                          <option value="general">General Help</option>
                          <option value="onboarding">Merchant Onboarding</option>
                          <option value="products">Products & Menu</option>
                          <option value="orders">Orders & Delivery</option>
                          <option value="payments">Payments & Billing</option>
                        </select>
                      </div>

                      {/* Description */}
                      <TextField
                        label="Description of Issue"
                        type="textarea"
                        placeholder={context.placeholder}
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        disabled={submitting}
                        rows={3.5}
                      />

                      {/* Screenshot Capture Toggle */}
                      <label className="flex items-center gap-2 cursor-pointer py-1 text-xs select-none">
                        <input
                          type="checkbox"
                          checked={attachScreenshot}
                          onChange={(e) => setAttachScreenshot(e.target.checked)}
                          disabled={submitting}
                          className="w-3.5 h-3.5 accent-forest rounded border-sand/20"
                        />
                        <span className="text-bark/70 flex items-center gap-1">
                          <Camera className="w-3.5 h-3.5 text-olive" />
                          Attach visible screen capture (screenshot)
                        </span>
                      </label>
                    </div>

                    {/* Bottom controls */}
                    <div className="space-y-2 pt-2 border-t border-sand/10">
                      {errorMsg && (
                        <p className="text-[11px] text-terracotta flex items-center gap-1 font-medium bg-terracotta/5 p-2 rounded-lg">
                          <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                          {errorMsg}
                        </p>
                      )}

                      <Button
                        type="submit"
                        variant="contained"
                        loading={submitting}
                        className="w-full bg-forest text-cream py-2.5 rounded-lg font-bold flex items-center justify-center gap-2 cursor-pointer shadow-md"
                      >
                        {submitting ? "Capturing & Submitting..." : "Send Ticket"}
                      </Button>
                    </div>
                  </>
                )}
              </form>
            )}

            {/* 2. MY TICKETS LIST */}
            {activeTab === 'list' && (
              <div className="flex-1 flex flex-col justify-between">
                {loadingTickets ? (
                  <div className="flex-1 flex items-center justify-center">
                    <Loader2 className="w-6 h-6 text-forest animate-spin" />
                  </div>
                ) : tickets.length === 0 ? (
                  <div className="flex-1 flex flex-col items-center justify-center text-center space-y-2 py-10">
                    <History className="w-8 h-8 text-bark/30" />
                    <p className="text-xs text-bark/50 font-medium">You haven&apos;t submitted any support tickets.</p>
                  </div>
                ) : (
                  <div className="space-y-2 flex-1 overflow-y-auto max-h-[390px] pr-1">
                    {tickets.map((t) => {
                      // Style configurations for status pill
                      let statusColor = "bg-sand/10 text-bark";
                      if (t.status === "Open") statusColor = "bg-forest/10 text-forest";
                      if (t.status === "In Progress") statusColor = "bg-olive/10 text-olive";
                      if (t.status === "Resolved") statusColor = "bg-emerald-500/10 text-emerald-600";

                      return (
                        <div
                          key={t._id}
                          onClick={() => {
                            setSelectedTicket(t);
                            setActiveTab('chat');
                          }}
                          className="bg-ivory/50 border border-sand/10 hover:border-sand/30 p-3 rounded-xl cursor-pointer hover:shadow-sm transition-all text-left space-y-1.5"
                        >
                          <div className="flex items-center justify-between">
                            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${statusColor}`}>
                              {t.status}
                            </span>
                            <span className="text-[10px] text-bark/40 font-semibold">
                              {new Date(t.createdAt).toLocaleDateString()}
                            </span>
                          </div>
                          
                          <h4 className="text-xs font-bold text-forest line-clamp-1">{t.subject}</h4>
                          <p className="text-[11px] text-bark/60 line-clamp-1">{t.description}</p>
                          
                          <div className="flex items-center justify-between pt-1 border-t border-sand/5 text-[9px] text-bark/45 font-medium">
                            <span className="capitalize">{t.category} support</span>
                            {t.responses.length > 0 && (
                              <span className="text-olive font-semibold flex items-center gap-1">
                                <span className="w-1.5 h-1.5 rounded-full bg-olive animate-ping" />
                                {t.responses.length} replies
                              </span>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {/* 3. LIVE CHAT PANEL */}
            {activeTab === 'chat' && selectedTicket && (
              <div className="flex-1 flex flex-col justify-between h-[430px]">
                {/* Chat Header */}
                <div className="flex items-center justify-between pb-2 border-b border-sand/10">
                  <button
                    onClick={() => setActiveTab('list')}
                    className="inline-flex items-center gap-1 text-[11px] text-bark/60 hover:text-forest transition-colors cursor-pointer"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" /> Back
                  </button>

                  <div className="text-right">
                    <span className="text-[10px] text-bark/50 font-bold block">Status: {selectedTicket.status}</span>
                  </div>
                </div>

                {/* Messages Box */}
                <div className="flex-1 overflow-y-auto space-y-3 py-3 pr-1">
                  {/* Initial Ticket Description */}
                  <div className="bg-ivory border border-sand/10 rounded-xl p-3 text-left space-y-2">
                    <p className="text-[10px] text-bark/40 font-semibold">Original Issue: {new Date(selectedTicket.createdAt).toLocaleString()}</p>
                    <h4 className="text-xs font-bold text-forest">{selectedTicket.subject}</h4>
                    <p className="text-xs text-bark/70 leading-relaxed whitespace-pre-wrap">{selectedTicket.description}</p>
                    
                    {selectedTicket.screenshotUrl && (
                      <div className="pt-1.5">
                        <a 
                          href={selectedTicket.screenshotUrl} 
                          target="_blank" 
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 text-[9px] font-bold text-olive hover:text-olive-light"
                        >
                          <Camera className="w-3.5 h-3.5" /> View Attached Screenshot <ExternalLink className="w-2.5 h-2.5" />
                        </a>
                      </div>
                    )}
                  </div>

                  {/* Thread Responses */}
                  {selectedTicket.responses.map((resp, i) => {
                    const isAgent = resp.sender === 'support';
                    return (
                      <div
                        key={i}
                        className={`flex flex-col text-left space-y-1 max-w-[85%] ${isAgent ? 'mr-auto' : 'ml-auto'}`}
                      >
                        <div
                          className={`rounded-2xl p-2.5 text-xs leading-relaxed shadow-sm ${
                            isAgent
                              ? 'bg-ivory border border-sand/15 rounded-tl-none text-bark'
                              : 'bg-forest text-cream rounded-tr-none'
                          }`}
                        >
                          <p className="whitespace-pre-wrap">{resp.message}</p>
                        </div>
                        <span className={`text-[8px] text-bark/40 px-1 font-semibold ${isAgent ? 'text-left' : 'text-right'}`}>
                          {resp.senderName} • {new Date(resp.createdAt).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                        </span>
                      </div>
                    );
                  })}
                  <div ref={messagesEndRef} />
                </div>

                {/* Chat Input Footer */}
                {selectedTicket.status === 'Closed' ? (
                  <div className="bg-sand/10 text-center py-2 rounded-lg text-[10px] font-semibold text-bark/50">
                    This ticket has been marked closed.
                  </div>
                ) : (
                  <form onSubmit={handleSendChat} className="flex gap-1.5 pt-2 border-t border-sand/10">
                    <input
                      type="text"
                      placeholder="Type a message..."
                      value={chatMessage}
                      onChange={(e) => setChatMessage(e.target.value)}
                      disabled={sendingChat}
                      className="flex-1 text-xs border border-sand/15 bg-ivory rounded-lg px-3 py-2 text-forest focus:outline-none focus:border-olive"
                    />
                    <button
                      type="submit"
                      disabled={sendingChat || !chatMessage.trim()}
                      className="w-8 h-8 rounded-lg bg-forest hover:bg-forest-dark text-cream flex items-center justify-center transition-all disabled:bg-bark/10 disabled:text-bark/30 cursor-pointer"
                    >
                      {sendingChat ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <Send className="w-4 h-4" />
                      )}
                    </button>
                  </form>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
