"use client";

import React, { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { 
  Shield, LogOut, Search, Filter, Camera, 
  ExternalLink, Send, Loader2, CheckCircle, AlertCircle, RefreshCw 
} from "lucide-react";
import { Snackbar } from "@/components/ui/Snackbar";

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

export default function SupportDashboardPage() {
  const router = useRouter();
  
  // Auth details
  const [jwtToken, setJwtToken] = useState<string | null>(null);
  const [adminName, setAdminName] = useState("");
  const [loadingAuth, setLoadingAuth] = useState(true);

  // Tickets states
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [loadingTickets, setLoadingTickets] = useState(false);
  const [selectedTicket, setSelectedTicket] = useState<Ticket | null>(null);

  // Filters & Search
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [priorityFilter, setPriorityFilter] = useState("All");

  // Response form
  const [replyMessage, setReplyMessage] = useState("");
  const [sendingReply, setSendingReply] = useState(false);
  const [updatingMetadata, setUpdatingMetadata] = useState(false);

  // Screenshot lightbox
  const [lightboxOpen, setLightboxOpen] = useState(false);

  // Notification feedback
  const [snackbarOpen, setSnackbarOpen] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState("");

  const chatEndRef = useRef<HTMLDivElement>(null);

  // Session check
  useEffect(() => {
    const token = localStorage.getItem("jwt_token");
    const name = localStorage.getItem("current_user") || "Support Agent";
    const role = localStorage.getItem("user_role");

    if (!token || role !== "SupportAdmin") {
      router.push("/support/login");
    } else {
      setJwtToken(token);
      setAdminName(name);
      setLoadingAuth(false);
    }
  }, [router]);

  // Load tickets list
  const fetchTickets = async () => {
    if (!jwtToken) return;
    setLoadingTickets(true);
    try {
      const response = await fetch("/api/tickets", {
        headers: {
          "Authorization": `Bearer ${jwtToken}`
        }
      });
      if (response.ok) {
        const data = await response.json();
        setTickets(data);
        
        // If a ticket is currently selected, refresh its details
        if (selectedTicket) {
          const freshSelected = data.find((t: Ticket) => t._id === selectedTicket._id);
          if (freshSelected) {
            setSelectedTicket(freshSelected);
          }
        }
      } else {
        console.error("Failed to load tickets");
      }
    } catch (err) {
      console.error("Error connecting to tickets API:", err);
    } finally {
      setLoadingTickets(false);
    }
  };

  useEffect(() => {
    if (jwtToken) {
      fetchTickets();
    }
  }, [jwtToken]);

  // Poll current ticket for new responses when selected
  useEffect(() => {
    let intervalId: NodeJS.Timeout;

    const pollSelectedTicket = async () => {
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
          
          // Also sync in the main list
          setTickets(prev => prev.map(t => t._id === data._id ? data : t));
        }
      } catch (err) {
        console.error("Error polling ticket:", err);
      }
    };

    if (selectedTicket) {
      intervalId = setInterval(pollSelectedTicket, 3000);
    }

    return () => {
      if (intervalId) clearInterval(intervalId);
    };
  }, [selectedTicket?._id, jwtToken]);

  // Auto-scroll chat window to bottom
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [selectedTicket?.responses]);

  // Log out support session
  const handleLogout = () => {
    localStorage.removeItem("jwt_token");
    localStorage.removeItem("jwt_email");
    localStorage.removeItem("current_user");
    localStorage.removeItem("user_role");
    router.push("/support/login");
  };

  // Update Status / Priority
  const handleUpdateMetadata = async (fields: { status?: string; priority?: string }) => {
    if (!selectedTicket || !jwtToken) return;
    setUpdatingMetadata(true);
    try {
      const response = await fetch(`/api/tickets/${selectedTicket._id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${jwtToken}`
        },
        body: JSON.stringify(fields)
      });

      if (response.ok) {
        const updated = await response.json();
        setSelectedTicket(updated);
        setTickets(prev => prev.map(t => t._id === updated._id ? updated : t));
        setSnackbarMessage("Ticket updated successfully!");
        setSnackbarOpen(true);
      } else {
        setSnackbarMessage("Failed to update ticket configuration");
        setSnackbarOpen(true);
      }
    } catch (err) {
      setSnackbarMessage("Network error during update");
      setSnackbarOpen(true);
    } finally {
      setUpdatingMetadata(false);
    }
  };

  // Submit support agent response
  const handleSendResponse = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!replyMessage.trim() || !selectedTicket || !jwtToken) return;

    setSendingReply(true);
    const msg = replyMessage;
    setReplyMessage("");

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
        const updated = await response.json();
        setSelectedTicket(updated);
        setTickets(prev => prev.map(t => t._id === updated._id ? updated : t));
      } else {
        setSnackbarMessage("Failed to submit message reply");
        setSnackbarOpen(true);
      }
    } catch (err) {
      setSnackbarMessage("Connection timed out sending reply");
      setSnackbarOpen(true);
    } finally {
      setSendingReply(false);
    }
  };

  // Pre-configured response templates
  const applyTemplate = (message: string) => {
    setReplyMessage(message);
  };

  const templates = [
    { label: "Investigating", text: "Hello, we are investigating this issue right now. Please keep this session open, and we'll reply shortly." },
    { label: "Resolved / Refresh", text: "We have fixed the issue. Please refresh your browser or log out and back in. Let us know if it persists!" },
    { label: "Need Details", text: "Could you please provide more steps or detail on how this occurred? Thank you." },
    { label: "Ticket Closed", text: "We are closing this support ticket now. If you experience further issues, feel free to open a new ticket." }
  ];

  // Filtering logic
  const filteredTickets = tickets.filter(t => {
    const matchesSearch = 
      t.merchantName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      t.merchantEmail.toLowerCase().includes(searchTerm.toLowerCase()) ||
      t.subject.toLowerCase().includes(searchTerm.toLowerCase()) ||
      t.description.toLowerCase().includes(searchTerm.toLowerCase());
      
    const matchesStatus = statusFilter === "All" || t.status === statusFilter;
    const matchesCategory = categoryFilter === "All" || t.category === categoryFilter;
    const matchesPriority = priorityFilter === "All" || t.priority === priorityFilter;

    return matchesSearch && matchesStatus && matchesCategory && matchesPriority;
  });

  if (loadingAuth) {
    return (
      <div className="h-screen w-screen bg-cream flex flex-col items-center justify-center gap-3">
        <Loader2 className="w-8 h-8 text-forest animate-spin" />
        <span className="text-xs text-bark/60 font-semibold uppercase tracking-wider">Verifying Session...</span>
      </div>
    );
  }

  return (
    <div className="h-screen w-screen bg-cream text-bark font-sans flex flex-col overflow-hidden selection:bg-forest selection:text-white">
      {/* Header */}
      <header className="bg-forest text-cream px-6 py-4 flex items-center justify-between shadow-md shrink-0">
        <div className="flex items-center gap-3">
          <Shield className="w-6 h-6" />
          <div>
            <h1 className="font-serif text-lg font-bold tracking-wide">247Food Support Dashboard</h1>
            <p className="text-[10px] text-cream/70 font-semibold uppercase tracking-wide">Merchant Support System</p>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className="text-right">
            <span className="text-xs font-semibold block">{adminName}</span>
            <span className="text-[9px] text-cream/70 font-bold uppercase block">Support Admin</span>
          </div>

          <button 
            onClick={fetchTickets}
            disabled={loadingTickets}
            className="p-2 hover:bg-forest-dark/40 rounded-full transition-colors cursor-pointer disabled:opacity-50"
            title="Refresh Tickets"
          >
            <RefreshCw className={`w-4 h-4 ${loadingTickets ? 'animate-spin' : ''}`} />
          </button>

          <button
            onClick={handleLogout}
            className="flex items-center gap-1.5 bg-forest-dark hover:bg-forest-dark/80 text-cream px-3.5 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer border border-cream/10"
          >
            <LogOut className="w-3.5 h-3.5" /> Log out
          </button>
        </div>
      </header>

      {/* Main Panel Layout */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left Side: Ticket List */}
        <aside className="w-[380px] border-r border-sand/15 bg-white flex flex-col overflow-hidden shrink-0">
          {/* Search and Filters panel */}
          <div className="p-4 border-b border-sand/10 bg-ivory/20 space-y-3">
            <div className="relative">
              <input
                type="text"
                placeholder="Search merchant, subject..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full text-xs border border-sand/20 rounded-lg pl-9 pr-4 py-2 bg-cream text-forest focus:outline-none focus:border-olive"
              />
              <Search className="w-4 h-4 text-bark/30 absolute left-3 top-2.5" />
            </div>

            {/* Filter Pills */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-[10px] font-bold text-bark/60 uppercase">
                <span className="flex items-center gap-1"><Filter className="w-3 h-3" /> Filters</span>
                <button 
                  onClick={() => { setStatusFilter("All"); setCategoryFilter("All"); setPriorityFilter("All"); setSearchTerm(""); }}
                  className="text-forest hover:underline"
                >
                  Reset
                </button>
              </div>

              <div className="grid grid-cols-3 gap-1 text-[10px] font-bold">
                {/* Status */}
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="bg-cream border border-sand/25 p-1 rounded focus:outline-none text-forest"
                >
                  <option value="All">Status: All</option>
                  <option value="Open">Open</option>
                  <option value="In Progress">In Progress</option>
                  <option value="Resolved">Resolved</option>
                  <option value="Closed">Closed</option>
                </select>

                {/* Category */}
                <select
                  value={categoryFilter}
                  onChange={(e) => setCategoryFilter(e.target.value)}
                  className="bg-cream border border-sand/25 p-1 rounded focus:outline-none text-forest"
                >
                  <option value="All">Category: All</option>
                  <option value="onboarding">Onboarding</option>
                  <option value="products">Products</option>
                  <option value="orders">Orders</option>
                  <option value="payments">Payments</option>
                  <option value="general">General</option>
                </select>

                {/* Priority */}
                <select
                  value={priorityFilter}
                  onChange={(e) => setPriorityFilter(e.target.value)}
                  className="bg-cream border border-sand/25 p-1 rounded focus:outline-none text-forest"
                >
                  <option value="All">Priority: All</option>
                  <option value="Low">Low</option>
                  <option value="Medium">Medium</option>
                  <option value="High">High</option>
                </select>
              </div>
            </div>
          </div>

          {/* Tickets Scroll list */}
          <div className="flex-1 overflow-y-auto p-3 space-y-2 bg-cream/15">
            {loadingTickets && tickets.length === 0 ? (
              <div className="h-full flex items-center justify-center">
                <Loader2 className="w-8 h-8 text-forest animate-spin" />
              </div>
            ) : filteredTickets.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center p-8 space-y-1">
                <Shield className="w-8 h-8 text-bark/20" />
                <p className="text-xs text-bark/40 font-medium">No tickets match active filters.</p>
              </div>
            ) : (
              filteredTickets.map((t) => {
                // Color badges
                let statusBadge = "bg-sand/15 text-bark";
                if (t.status === "Open") statusBadge = "bg-forest/10 text-forest border border-forest/15";
                if (t.status === "In Progress") statusBadge = "bg-olive/10 text-olive border border-olive/15";
                if (t.status === "Resolved") statusBadge = "bg-emerald-500/10 text-emerald-600 border border-emerald-500/15";

                let priorityBadge = "bg-slate-100 text-slate-500";
                if (t.priority === "High") priorityBadge = "bg-terracotta/10 text-terracotta border border-terracotta/15";
                if (t.priority === "Medium") priorityBadge = "bg-amber-100 text-amber-600 border border-amber-200";

                const isSelected = selectedTicket?._id === t._id;

                return (
                  <div
                    key={t._id}
                    onClick={() => setSelectedTicket(t)}
                    className={`border p-3.5 rounded-xl cursor-pointer transition-all text-left space-y-2 shadow-sm ${
                      isSelected 
                        ? "bg-forest/5 border-forest/40 ring-1 ring-forest/20" 
                        : "bg-white border-sand/10 hover:border-sand/30 hover:bg-ivory/10"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full uppercase ${statusBadge}`}>
                        {t.status}
                      </span>
                      <span className="text-[10px] text-bark/40 font-semibold">
                        {new Date(t.createdAt).toLocaleDateString()}
                      </span>
                    </div>

                    <div>
                      <h4 className="text-xs font-bold text-forest line-clamp-1">{t.subject}</h4>
                      <p className="text-[11px] text-bark/50 font-bold line-clamp-1">{t.merchantName} ({t.merchantEmail})</p>
                      <p className="text-[11px] text-bark/60 line-clamp-1 mt-1">{t.description}</p>
                    </div>

                    <div className="flex items-center justify-between pt-2 border-t border-sand/5 text-[9px] text-bark/40 font-semibold uppercase">
                      <span className="bg-ivory px-2 py-0.5 rounded text-olive font-bold">{t.category}</span>
                      <span className={`px-2 py-0.5 rounded ${priorityBadge}`}>{t.priority}</span>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </aside>

        {/* Right Side: Active Ticket Details & Chat */}
        <main className="flex-1 bg-white flex flex-col overflow-hidden">
          {selectedTicket ? (
            <div className="flex-1 flex overflow-hidden">
              {/* Ticket Details Panel */}
              <div className="w-[320px] border-r border-sand/15 bg-ivory/15 p-5 flex flex-col gap-5 overflow-y-auto">
                <div className="space-y-1">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-bark/40">Merchant Sender</h3>
                  <div className="bg-white border border-sand/10 rounded-xl p-3.5 text-left space-y-1.5 shadow-sm">
                    <p className="text-xs font-bold text-forest">{selectedTicket.merchantName}</p>
                    <p className="text-xs text-bark/60 break-all">{selectedTicket.merchantEmail}</p>
                    {selectedTicket.merchantId ? (
                      <span className="inline-block text-[9px] bg-olive/10 text-olive px-2 py-0.5 rounded font-bold uppercase">
                        Registered User
                      </span>
                    ) : (
                      <span className="inline-block text-[9px] bg-slate-100 text-slate-500 px-2 py-0.5 rounded font-bold uppercase">
                        Guest User
                      </span>
                    )}
                  </div>
                </div>

                <div className="space-y-2">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-bark/40">Ticket Controls</h3>
                  <div className="bg-white border border-sand/10 rounded-xl p-3.5 space-y-3 shadow-sm">
                    <div className="flex flex-col gap-1">
                      <label className="text-[10px] font-bold text-forest uppercase">Ticket Status</label>
                      <select
                        value={selectedTicket.status}
                        onChange={(e) => handleUpdateMetadata({ status: e.target.value })}
                        disabled={updatingMetadata}
                        className="w-full text-xs text-forest border border-sand/20 bg-cream p-2 rounded focus:outline-none focus:border-olive font-bold"
                      >
                        <option value="Open">Open</option>
                        <option value="In Progress">In Progress</option>
                        <option value="Resolved">Resolved</option>
                        <option value="Closed">Closed</option>
                      </select>
                    </div>

                    <div className="flex flex-col gap-1">
                      <label className="text-[10px] font-bold text-forest uppercase">Ticket Priority</label>
                      <select
                        value={selectedTicket.priority}
                        onChange={(e) => handleUpdateMetadata({ priority: e.target.value })}
                        disabled={updatingMetadata}
                        className="w-full text-xs text-forest border border-sand/20 bg-cream p-2 rounded focus:outline-none focus:border-olive font-bold"
                      >
                        <option value="Low">Low</option>
                        <option value="Medium">Medium</option>
                        <option value="High">High</option>
                      </select>
                    </div>
                  </div>
                </div>

                {/* Page Context link */}
                <div className="space-y-1">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-bark/40">Error Context Link</h3>
                  <div className="bg-white border border-sand/10 rounded-xl p-3 shadow-sm text-left">
                    <p className="text-[10px] text-bark/45 font-bold uppercase">Source Url:</p>
                    <a
                      href={selectedTicket.pageUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="text-xs text-olive hover:text-olive-light font-medium flex items-center gap-1 break-all hover:underline mt-1"
                    >
                      Click to inspect page <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                    </a>
                  </div>
                </div>

                {/* Screenshot view */}
                {selectedTicket.screenshotUrl && (
                  <div className="space-y-1">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-bark/40">Visual Capture</h3>
                    <div className="bg-white border border-sand/10 rounded-xl p-2 shadow-sm text-center relative group">
                      <img
                        src={selectedTicket.screenshotUrl}
                        alt="Merchant screen capture"
                        className="w-full h-auto max-h-[140px] object-cover rounded-lg border border-sand/5 cursor-zoom-in"
                        onClick={() => setLightboxOpen(true)}
                      />
                      <button
                        onClick={() => setLightboxOpen(true)}
                        className="absolute inset-0 bg-bark/30 opacity-0 group-hover:opacity-100 flex items-center justify-center text-cream font-bold text-xs rounded-lg transition-opacity gap-1.5 cursor-pointer"
                      >
                        <Camera className="w-4 h-4" /> Expand Image
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Ticket Live Chat Workspace */}
              <div className="flex-1 flex flex-col overflow-hidden bg-white">
                {/* Header detail */}
                <div className="px-6 py-3 border-b border-sand/10 bg-ivory/5 flex items-center justify-between shrink-0">
                  <div>
                    <h2 className="text-sm font-bold text-forest line-clamp-1">{selectedTicket.subject}</h2>
                    <p className="text-[10px] text-bark/40 font-semibold">
                      Created: {new Date(selectedTicket.createdAt).toLocaleString()}
                    </p>
                  </div>
                  <span className="text-[10px] font-bold bg-olive/10 text-olive px-3 py-1 rounded-full uppercase tracking-wider">
                    {selectedTicket.category} Support
                  </span>
                </div>

                {/* Chat Message Box */}
                <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-cream/5">
                  {/* Original issue description */}
                  <div className="bg-ivory border border-sand/15 rounded-2xl p-4 text-left space-y-2 max-w-[85%] shadow-sm">
                    <div className="flex items-center justify-between border-b border-sand/10 pb-1 text-[10px] font-bold text-bark/40">
                      <span>{selectedTicket.merchantName} ({selectedTicket.merchantEmail})</span>
                      <span>Initial Report</span>
                    </div>
                    <p className="text-xs text-bark leading-relaxed whitespace-pre-wrap">{selectedTicket.description}</p>
                  </div>

                  {/* Replied conversation */}
                  {selectedTicket.responses.map((resp, i) => {
                    const isSupport = resp.sender === 'support';
                    return (
                      <div
                        key={i}
                        className={`flex flex-col text-left space-y-1 max-w-[75%] ${isSupport ? 'ml-auto' : 'mr-auto'}`}
                      >
                        <div
                          className={`rounded-2xl p-3 text-xs leading-relaxed shadow-sm ${
                            isSupport
                              ? 'bg-forest text-cream rounded-tr-none'
                              : 'bg-ivory border border-sand/15 rounded-tl-none text-bark'
                          }`}
                        >
                          <p className="whitespace-pre-wrap">{resp.message}</p>
                        </div>
                        <span className={`text-[9px] text-bark/40 px-1 font-semibold ${isSupport ? 'text-right' : 'text-left'}`}>
                          {resp.senderName} • {new Date(resp.createdAt).toLocaleTimeString()}
                        </span>
                      </div>
                    );
                  })}
                  <div ref={chatEndRef} />
                </div>

                {/* Support Quick Templates Panel */}
                <div className="px-6 py-2 border-t border-sand/10 bg-ivory/10 flex items-center gap-2 overflow-x-auto shrink-0">
                  <span className="text-[10px] font-bold uppercase text-bark/45 whitespace-nowrap">Templates:</span>
                  {templates.map((tpl, i) => (
                    <button
                      key={i}
                      onClick={() => applyTemplate(tpl.text)}
                      className="text-[10px] text-olive hover:text-cream bg-white border border-sand/20 hover:bg-olive px-3 py-1 rounded-full transition-all whitespace-nowrap cursor-pointer shadow-sm font-semibold"
                    >
                      {tpl.label}
                    </button>
                  ))}
                </div>

                {/* Chat Form Input */}
                <form onSubmit={handleSendResponse} className="p-4 border-t border-sand/10 flex gap-3 bg-white shrink-0">
                  <input
                    type="text"
                    placeholder="Type support reply here..."
                    value={replyMessage}
                    onChange={(e) => setReplyMessage(e.target.value)}
                    disabled={sendingReply || selectedTicket.status === 'Closed'}
                    className="flex-1 text-xs border border-sand/20 bg-cream rounded-xl px-4 py-3 text-forest focus:outline-none focus:border-olive"
                  />
                  <button
                    type="submit"
                    disabled={sendingReply || !replyMessage.trim() || selectedTicket.status === 'Closed'}
                    className="bg-forest hover:bg-forest-dark text-cream font-bold px-6 py-3 rounded-xl transition-all disabled:bg-bark/10 disabled:text-bark/30 flex items-center gap-1.5 text-xs shadow-md cursor-pointer"
                  >
                    {sendingReply ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <>
                        <Send className="w-3.5 h-3.5" /> Send Reply
                      </>
                    )}
                  </button>
                </form>
              </div>
            </div>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center text-center p-12 bg-cream/10 space-y-3">
              <Shield className="w-16 h-16 text-bark/20" />
              <h2 className="font-serif text-lg font-bold text-forest">Merchant Tickets Center</h2>
              <p className="text-xs text-bark/50 max-w-sm font-medium">
                Select an issue ticket from the panel list to view page logs, inspect screenshots, and chat with merchants in real-time.
              </p>
            </div>
          )}
        </main>
      </div>

      {/* Screenshot Lightbox modal */}
      {lightboxOpen && selectedTicket?.screenshotUrl && (
        <div className="fixed inset-0 z-[2000] flex items-center justify-center p-4 bg-bark/85 backdrop-blur-sm">
          <div className="relative max-w-4xl w-full max-h-[90vh] flex flex-col animate-modal-in">
            <button
              onClick={() => setLightboxOpen(false)}
              className="absolute -top-12 right-0 w-8 h-8 rounded-full bg-cream flex items-center justify-center hover:bg-cream-dark transition-colors cursor-pointer text-forest font-bold"
            >
              ✕
            </button>
            <div className="bg-cream border border-sand/20 p-2.5 rounded-2xl shadow-2xl overflow-auto max-h-[80vh]">
              <img
                src={selectedTicket.screenshotUrl}
                alt="Fullscreen merchant viewport capture"
                className="w-full h-auto object-contain max-h-[75vh] rounded-lg"
              />
            </div>
            <div className="text-center mt-3 text-xs text-cream/70 font-semibold uppercase tracking-wider">
              Viewport capture: {selectedTicket.merchantName} ({selectedTicket.pageUrl})
            </div>
          </div>
        </div>
      )}

      <Snackbar
        isOpen={snackbarOpen}
        message={snackbarMessage}
        onClose={() => setSnackbarOpen(false)}
        autoHideDuration={4000}
      />
    </div>
  );
}
