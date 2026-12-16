"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import {
  Send,
  Bot,
  User,
  Users,
  BarChart2,
  Package,
  Coins,
  RefreshCw,
  Sparkles,
  Terminal,
  Activity,
  Plus,
  UserPlus,
  Edit2,
  CheckCircle2,
  X,
  CreditCard,
  Building,
  Phone,
  Mail,
  Lock,
  DollarSign,
  Search
} from "lucide-react";

interface PlatformUser {
  _id: string;
  name: string;
  email: string;
  phone?: string;
  businessName: string;
  status: "Active" | "Suspended";
  plan?: "Basic" | "Premium";
  subscribed?: boolean;
  subscriptionStatus?: string;
}

interface ChatMessage {
  id: string;
  sender: "user" | "assistant";
  timestamp: string;
  text: string;
  replyType?: "text" | "users_list" | "stats_overview" | "orders_list" | "action_result";
  data?: any;
}

const INITIAL_DEMO_USERS: PlatformUser[] = [
  {
    _id: "user-1",
    name: "Sofia",
    email: "sofia@247food.com",
    phone: "+1 (555) 234-5678",
    businessName: "My 247Food Restaurant",
    status: "Active",
    plan: "Premium",
    subscribed: true,
    subscriptionStatus: "active"
  },
  {
    _id: "user-2",
    name: "Test Merchant 2716",
    email: "test.onboarding.2716@247food.com",
    phone: "+1 (555) 876-5432",
    businessName: "Storefront Restaurant",
    status: "Active",
    plan: "Basic",
    subscribed: true,
    subscriptionStatus: "trialing"
  }
];

export default function CleanUsersChatPage() {
  const [usersList, setUsersList] = useState<PlatformUser[]>(INITIAL_DEMO_USERS);
  const [widgetSearch, setWidgetSearch] = useState("");
  const [inputPrompt, setInputPrompt] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Modals state
  const [showCreateModal, setShowCreateModal] = useState(false);

  // Create Merchant Form fields
  const [createForm, setCreateForm] = useState({
    businessName: "",
    email: "",
    pin: "1234",
    phone: "",
    currency: "USD",
    plan: "Basic",
    bankName: "",
    accountNo: "",
    sortCode: ""
  });

  // Fetch full users list from API
  useEffect(() => {
    const fetchAllUsers = async () => {
      try {
        const res = await fetch("/api/public-chat/users");
        if (res.ok) {
          const json = await res.json();
          if (json.data?.users && Array.isArray(json.data.users) && json.data.users.length > 0) {
            setUsersList(json.data.users);
          }
        }
      } catch (err) {
        // Fallback to local preloaded users
      }
    };
    fetchAllUsers();
  }, []);

  // Initial welcome message
  useEffect(() => {
    setMessages([
      {
        id: "welcome-1",
        sender: "assistant",
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        text: "Welcome to **my247food Assistant**. Type commands like **list users**, **stats**, **orders**, or click **Create Merchant** to register a new store.",
        replyType: "text"
      }
    ]);
  }, []);

  // Auto-scroll chat
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isProcessing]);

  // Toggle merchant package (Basic / Premium)
  const handleTogglePlan = (userId: string) => {
    const targetUser = usersList.find((u) => u._id === userId);
    const nextPlan: "Basic" | "Premium" = targetUser?.plan === "Premium" ? "Basic" : "Premium";

    setUsersList((prev) =>
      prev.map((u) => (u._id === userId ? { ...u, plan: nextPlan } : u))
    );

    fetch("/api/public-chat/command", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        prompt: `toggle plan ${userId}`,
        actionPayload: { action: "toggle_plan", userId, plan: nextPlan }
      })
    }).catch(() => {});

    setMessages((prev) => [
      ...prev,
      {
        id: `act-${Date.now()}`,
        sender: "assistant",
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        text: `Updated package for ${targetUser?.name || "Merchant"} to ${nextPlan}.`,
        replyType: "action_result"
      }
    ]);
  };

  // Toggle user status
  const handleToggleStatus = (userId: string) => {
    let updatedStatus: "Active" | "Suspended" = "Active";
    setUsersList((prev) =>
      prev.map((u) => {
        if (u._id === userId) {
          updatedStatus = u.status === "Suspended" ? "Active" : "Suspended";
          return { ...u, status: updatedStatus };
        }
        return u;
      })
    );

    const targetUser = usersList.find((u) => u._id === userId);

    fetch("/api/public-chat/command", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        prompt: `toggle status ${userId}`,
        actionPayload: { action: "toggle_status", userId }
      })
    }).catch(() => {});

    setMessages((prev) => [
      ...prev,
      {
        id: `act-${Date.now()}`,
        sender: "assistant",
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        text: `Updated status for ${targetUser?.name || "User"} to ${updatedStatus}.`,
        replyType: "action_result"
      }
    ]);
  };

  // Submit Create Merchant
  const handleCreateMerchantSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!createForm.businessName.trim() || !createForm.email.trim()) return;

    const newId = `user-${Date.now()}`;
    const newMerchant: PlatformUser = {
      _id: newId,
      name: createForm.businessName.trim(),
      email: createForm.email.trim(),
      phone: createForm.phone.trim() || "N/A",
      businessName: createForm.businessName.trim(),
      status: "Active",
      plan: createForm.plan === "Premium" ? "Premium" : "Basic",
      subscribed: false,
      subscriptionStatus: "inactive"
    };

    setUsersList((prev) => [newMerchant, ...prev]);

    fetch("/api/public-chat/command", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        prompt: `create merchant ${createForm.businessName}`,
        actionPayload: {
          action: "create_merchant",
          ...createForm
        }
      })
    }).catch(() => {});

    setShowCreateModal(false);
    setCreateForm({
      businessName: "",
      email: "",
      pin: "1234",
      phone: "",
      currency: "USD",
      plan: "Basic",
      bankName: "",
      accountNo: "",
      sortCode: ""
    });

    const bankDetailsStr = createForm.bankName || createForm.accountNo
      ? `${createForm.bankName || "Bank"} ${createForm.accountNo}${createForm.sortCode ? ` (${createForm.sortCode})` : ""}`
      : "Bank Transfer";

    setMessages((prev) => [
      ...prev,
      {
        id: `act-${Date.now()}`,
        sender: "assistant",
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        text: `Created new merchant **${newMerchant.businessName}** (${newMerchant.email}).\n• Package: **${newMerchant.plan}** ($25/mo after 30-day free trial — card required to activate)\n• Pay on Delivery: Enabled\n• Pay with Account / Bank Transfer: Enabled (${bankDetailsStr})`,
        replyType: "action_result"
      }
    ]);
  };

  // Handle command submission
  const handleSendCommand = async (commandText?: string) => {
    const promptToSend = commandText !== undefined ? commandText : inputPrompt;
    if (!promptToSend.trim()) return;

    const timeStr = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

    setMessages((prev) => [
      ...prev,
      { id: `msg-${Date.now()}`, sender: "user", timestamp: timeStr, text: promptToSend }
    ]);
    if (!commandText) setInputPrompt("");
    setIsProcessing(true);

    const lower = promptToSend.toLowerCase();

    let fetchedUsers = usersList;
    if (lower.includes("user") || lower.includes("merchant") || lower.includes("list")) {
      try {
        const res = await fetch("/api/public-chat/users");
        if (res.ok) {
          const json = await res.json();
          if (json.data?.users && Array.isArray(json.data.users)) {
            fetchedUsers = json.data.users;
            setUsersList(json.data.users);
          }
        }
      } catch (err) {}
    }

    setTimeout(() => {
      let botResponse: ChatMessage = {
        id: `bot-${Date.now()}`,
        sender: "assistant",
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        text: ""
      };

      if (lower.includes("create") && lower.includes("merchant")) {
        setShowCreateModal(true);
        setIsProcessing(false);
        return;
      }

      if (lower.includes("user") || lower.includes("merchant") || lower.includes("list")) {
        botResponse.text = `Found **${fetchedUsers.length} total registered merchant user(s)**:`;
        botResponse.replyType = "users_list";
        botResponse.data = { users: fetchedUsers };
      } else if (lower.includes("stat") || lower.includes("analytic") || lower.includes("overview")) {
        const activeSubs = fetchedUsers.filter((u) => u.subscribed).length;
        botResponse.text = "Operational overview metrics:";
        botResponse.replyType = "stats_overview";
        botResponse.data = {
          totalUsers: fetchedUsers.length,
          totalRevenue: activeSubs * 25,
          totalOrders: 124,
          activeSubscriptions: activeSubs
        };
      } else if (lower.includes("order")) {
        botResponse.text = "Latest storefront and POS orders:";
        botResponse.replyType = "orders_list";
        botResponse.data = {
          orders: [
            { _id: "ord-1", orderNumber: "1001", customerName: "Sarah Jenkins", totalPrice: 45.50, status: "Paid" },
            { _id: "ord-2", orderNumber: "1002", customerName: "David Miller", totalPrice: 28.00, status: "Held" },
            { _id: "ord-3", orderNumber: "1003", customerName: "Emma Watson", totalPrice: 89.90, status: "Paid" }
          ]
        };
      } else {
        botResponse.text = "Command received. Try simple commands:\n• **list users** — View all merchants & edit contacts\n• **create merchant** — Register a new store\n• **stats** — View revenue & metrics\n• **orders** — View recent orders";
      }

      setMessages((prev) => [...prev, botResponse]);
      setIsProcessing(false);
    }, 250);
  };

  const formatText = (content: string) => {
    if (!content) return "";
    return content.split("\n").map((line, idx) => {
      let formatted = line.replace(/\*\*(.*?)\*\*/g, "<strong className='font-bold text-bark'>$1</strong>");
      return <p key={idx} dangerouslySetInnerHTML={{ __html: formatted }} className="min-h-[1.2rem] my-0.5" />;
    });
  };

  return (
    <div className="h-screen w-screen bg-cream text-bark font-sans flex flex-col justify-between items-center p-3 sm:p-6 overflow-hidden">
      {/* MINIMAL TOP HEADER */}
      <header className="w-full max-w-3xl flex items-center justify-between py-2 shrink-0">
        <Link href="/" className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-[#ff4c00] text-white flex items-center justify-center font-bold text-xs shadow-xs">
            247
          </div>
          <span className="font-serif text-base font-bold text-bark tracking-tight">my247.food</span>
        </Link>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowCreateModal(true)}
            className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#ff4c00] text-white text-xs font-bold shadow-xs hover:bg-[#d64000] cursor-pointer"
          >
            <UserPlus className="w-3.5 h-3.5" />
            <span>Create Merchant</span>
          </button>

          <button
            onClick={() => {
              setMessages([]);
              handleSendCommand("help");
            }}
            className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-white hover:bg-ivory border border-sand/20 text-xs font-semibold text-bark/80 shadow-xs cursor-pointer"
          >
            <RefreshCw className="w-3 h-3 text-[#ff4c00]" />
            Clear
          </button>
        </div>
      </header>

      {/* CENTERED CHAT STREAM */}
      <main className="w-full max-w-3xl flex-1 overflow-y-auto space-y-3.5 py-3 px-1 my-2 min-h-0">
        {messages.map((msg) => (
          <div key={msg.id} className={`flex gap-2.5 ${msg.sender === "user" ? "justify-end" : "justify-start"}`}>
            {msg.sender === "assistant" && (
              <div className="w-7 h-7 rounded-lg bg-[#ff4c00]/10 border border-[#ff4c00]/20 flex items-center justify-center text-[#ff4c00] shrink-0 mt-0.5">
                <Bot className="w-3.5 h-3.5" />
              </div>
            )}

            <div
              className={`max-w-[95%] sm:max-w-[90%] rounded-2xl px-4 py-3 text-xs sm:text-sm leading-relaxed shadow-xs ${
                msg.sender === "user"
                  ? "bg-[#ff4c00] text-white rounded-tr-none"
                  : "bg-white text-bark border border-sand/20 rounded-tl-none"
              }`}
            >
              <div className="space-y-1">{formatText(msg.text)}</div>

              {/* CLEAN ULTRA-SIMPLE SINGLE COLUMN USERS LIST TABLE */}
              {msg.replyType === "users_list" && (
                <div className="mt-3 pt-2.5 border-t border-sand/15 space-y-2">
                  <div className="flex items-center justify-between gap-2 pb-1">
                    <span className="font-bold text-xs text-bark flex items-center gap-1.5">
                      <Users className="w-3.5 h-3.5 text-[#ff4c00]" /> {(usersList.length > 0 ? usersList : (msg.data?.users || [])).length} Merchants
                    </span>
                    <div className="relative w-52">
                      <Search className="w-3 h-3 text-bark/40 absolute left-2.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        placeholder="Search merchant, email..."
                        value={widgetSearch}
                        onChange={(e) => setWidgetSearch(e.target.value)}
                        className="w-full bg-cream/70 border border-sand/20 rounded-lg pl-7 pr-7 py-1 text-[11px] text-bark focus:outline-none focus:border-[#ff4c00]"
                      />
                      {widgetSearch && (
                        <button
                          onClick={() => setWidgetSearch("")}
                          className="absolute right-2 top-1/2 -translate-y-1/2 text-bark/40 hover:text-bark text-[10px] cursor-pointer"
                        >
                          ✕
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Clean List Table with dividers */}
                  <div className="max-h-[380px] overflow-y-auto border border-sand/20 rounded-xl bg-white shadow-2xs overflow-hidden divide-y divide-sand/15">
                    {(usersList.length > 0 ? usersList : (msg.data?.users || []))
                      .filter((u: any) =>
                        widgetSearch
                          ? (u.name || "").toLowerCase().includes(widgetSearch.toLowerCase()) ||
                            (u.email || "").toLowerCase().includes(widgetSearch.toLowerCase()) ||
                            (u.businessName || "").toLowerCase().includes(widgetSearch.toLowerCase()) ||
                            (u.phone || "").toLowerCase().includes(widgetSearch.toLowerCase())
                          : true
                      )
                      .map((u: any) => (
                        <div
                          key={u._id}
                          className="p-3 hover:bg-ivory/30 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 text-xs"
                        >
                          {/* Left: Merchant Details */}
                          <div className="min-w-0 flex-1 space-y-0.5">
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="font-bold text-bark text-xs sm:text-sm">{u.name || "Unnamed"}</span>
                              <span className="text-[#ff4c00] font-semibold text-xs">• {u.businessName || "No business name"}</span>
                              <span
                                className={`inline-flex items-center gap-1 text-[9px] font-bold px-1.5 py-0.2 rounded-full border ${
                                  u.status === "Suspended"
                                    ? "bg-rose-50 text-rose-600 border-rose-200"
                                    : "bg-emerald-50 text-emerald-600 border-emerald-200"
                                }`}
                              >
                                <span className={`w-1 h-1 rounded-full ${u.status === "Suspended" ? "bg-rose-500" : "bg-emerald-500"}`} />
                                {u.status}
                              </span>
                            </div>
                            <div className="text-[11px] text-bark/60 truncate">
                              {u.email} {u.phone && u.phone !== "N/A" ? `• ${u.phone}` : ""}
                            </div>
                          </div>

                          {/* Right: Package Badge & Actions */}
                          <div className="flex items-center justify-between sm:justify-end gap-2 shrink-0 flex-wrap sm:flex-nowrap pt-1.5 sm:pt-0 border-t sm:border-t-0 border-sand/10">
                            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-50 text-amber-800 border border-amber-200/80 text-xs font-bold shrink-0 whitespace-nowrap">
                              {u.plan === "Premium" ? "Premium" : "Basic"}
                            </span>

                            <div className="flex items-center gap-1.5 shrink-0">
                              <button
                                onClick={() => handleTogglePlan(u._id)}
                                className="px-2.5 py-1 rounded-lg bg-[#ff4c00] hover:bg-[#d64000] text-white text-[10px] font-bold transition-colors cursor-pointer shrink-0 shadow-2xs whitespace-nowrap"
                                title="Switch Basic / Premium Package"
                              >
                                {u.plan === "Premium" ? "Make Basic" : "Make Premium"}
                              </button>
                              <button
                                onClick={() => handleToggleStatus(u._id)}
                                className={`px-2.5 py-1 rounded-lg text-[10px] font-semibold border transition-colors cursor-pointer shrink-0 whitespace-nowrap ${
                                  u.status === "Suspended"
                                    ? "bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100"
                                    : "bg-ivory text-bark/70 border-sand/20 hover:bg-sand/20"
                                }`}
                              >
                                {u.status === "Suspended" ? "Activate" : "Suspend"}
                              </button>
                            </div>
                          </div>
                        </div>
                      ))}
                  </div>
                </div>
              )}

              {/* EMBEDDED STATS OVERVIEW */}
              {msg.replyType === "stats_overview" && msg.data && (
                <div className="mt-3 pt-2.5 border-t border-sand/15 grid grid-cols-2 sm:grid-cols-4 gap-2">
                  <div className="bg-ivory border border-sand/20 rounded-xl p-2 text-center">
                    <div className="text-[10px] font-bold text-bark/60 uppercase">Merchants</div>
                    <div className="text-sm font-bold text-bark">{msg.data.totalUsers}</div>
                  </div>
                  <div className="bg-ivory border border-sand/20 rounded-xl p-2 text-center">
                    <div className="text-[10px] font-bold text-bark/60 uppercase">Revenue</div>
                    <div className="text-sm font-bold text-emerald-600">${msg.data.totalRevenue}</div>
                  </div>
                  <div className="bg-ivory border border-sand/20 rounded-xl p-2 text-center">
                    <div className="text-[10px] font-bold text-bark/60 uppercase">Orders</div>
                    <div className="text-sm font-bold text-amber-700">{msg.data.totalOrders}</div>
                  </div>
                  <div className="bg-ivory border border-sand/20 rounded-xl p-2 text-center">
                    <div className="text-[10px] font-bold text-bark/60 uppercase">$25/mo Subs</div>
                    <div className="text-sm font-bold text-[#ff4c00]">{msg.data.activeSubscriptions ?? 0}</div>
                  </div>
                </div>
              )}

              {/* EMBEDDED ORDERS LIST */}
              {msg.replyType === "orders_list" && msg.data?.orders && (
                <div className="mt-3 pt-2.5 border-t border-sand/15 space-y-1.5">
                  {msg.data.orders.map((ord: any) => (
                    <div key={ord._id} className="bg-ivory border border-sand/20 rounded-lg p-2 flex items-center justify-between text-xs">
                      <div>
                        <span className="font-bold text-bark">Order #{ord.orderNumber}</span>
                        <span className="text-bark/60 ml-2">{ord.customerName}</span>
                      </div>
                      <span className="font-bold text-emerald-600">${ord.totalPrice}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {msg.sender === "user" && (
              <div className="w-7 h-7 rounded-lg bg-[#ff4c00] text-white flex items-center justify-center shrink-0 mt-0.5 font-bold text-xs shadow-xs">
                U
              </div>
            )}
          </div>
        ))}

        {isProcessing && (
          <div className="flex gap-2.5 justify-start">
            <div className="w-7 h-7 rounded-lg bg-[#ff4c00]/10 border border-[#ff4c00]/20 flex items-center justify-center text-[#ff4c00] shrink-0">
              <Bot className="w-3.5 h-3.5 animate-bounce" />
            </div>
            <div className="bg-white border border-sand/20 rounded-2xl px-4 py-2.5 text-xs text-bark/70 flex items-center gap-2">
              <RefreshCw className="w-3 h-3 animate-spin text-[#ff4c00]" />
              Thinking...
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </main>

      {/* BOTTOM INPUT & PROMPT CHIPS */}
      <footer className="w-full max-w-3xl flex flex-col gap-2 shrink-0 pt-1">
        <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 scrollbar-none justify-center">
          {[
            { label: "List Users", cmd: "list users", icon: Users },
            { label: "+ Create Merchant", cmd: "create merchant", icon: UserPlus },
            { label: "Stats", cmd: "stats", icon: BarChart2 },
            { label: "Orders", cmd: "orders", icon: Package },
          ].map((chip, idx) => {
            const IconComp = chip.icon;
            return (
              <button
                key={idx}
                disabled={isProcessing}
                onClick={() => handleSendCommand(chip.cmd)}
                className="px-3 py-1 rounded-full bg-white hover:bg-ivory border border-sand/20 text-xs font-semibold text-bark transition-all cursor-pointer whitespace-nowrap shadow-xs disabled:opacity-50 flex items-center gap-1.5"
              >
                <IconComp className="w-3 h-3 text-[#ff4c00]" />
                <span>{chip.label}</span>
              </button>
            );
          })}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSendCommand();
          }}
          className="bg-white border border-sand/25 rounded-2xl p-1.5 pl-4 flex items-center gap-2 shadow-xs"
        >
          <input
            type="text"
            value={inputPrompt}
            onChange={(e) => setInputPrompt(e.target.value)}
            disabled={isProcessing}
            placeholder="Type a command (e.g. 'list users', 'create merchant', 'stats')..."
            className="flex-1 bg-transparent text-bark placeholder:text-bark/40 text-xs sm:text-sm focus:outline-none"
          />

          <button
            type="submit"
            disabled={isProcessing || !inputPrompt.trim()}
            className="bg-[#ff4c00] hover:bg-[#d64000] text-white rounded-xl px-4 py-2 font-bold text-xs sm:text-sm flex items-center gap-1.5 transition-transform active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer shadow-xs"
          >
            <span>Send</span>
            <Send className="w-3.5 h-3.5" />
          </button>
        </form>
      </footer>

      {/* CREATE MERCHANT MODAL */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border border-sand/25 rounded-2xl p-5 max-w-md w-full shadow-2xl flex flex-col gap-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-2 border-b border-sand/15">
              <div className="flex items-center gap-2 text-bark">
                <UserPlus className="w-5 h-5 text-[#ff4c00]" />
                <h3 className="font-serif text-lg font-bold">Create New Merchant</h3>
              </div>
              <button
                onClick={() => setShowCreateModal(false)}
                className="text-bark/50 hover:text-bark p-1 rounded-lg"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateMerchantSubmit} className="space-y-3 text-xs">
              <div>
                <label className="font-bold text-bark block mb-1">Business Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Gourmet Bistro"
                  value={createForm.businessName}
                  onChange={(e) => setCreateForm({ ...createForm, businessName: e.target.value })}
                  className="w-full bg-cream/50 border border-sand/20 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-[#ff4c00]"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="font-bold text-bark block mb-1">Email Address *</label>
                  <input
                    type="email"
                    required
                    placeholder="merchant@247food.com"
                    value={createForm.email}
                    onChange={(e) => setCreateForm({ ...createForm, email: e.target.value })}
                    className="w-full bg-cream/50 border border-sand/20 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-[#ff4c00]"
                  />
                </div>
                <div>
                  <label className="font-bold text-bark block mb-1">Phone Number</label>
                  <input
                    type="text"
                    placeholder="+1 (555) 000-0000"
                    value={createForm.phone}
                    onChange={(e) => setCreateForm({ ...createForm, phone: e.target.value })}
                    className="w-full bg-cream/50 border border-sand/20 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-[#ff4c00]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="font-bold text-bark block mb-1">PIN (4-digits)</label>
                  <input
                    type="password"
                    maxLength={4}
                    placeholder="1234"
                    value={createForm.pin}
                    onChange={(e) => setCreateForm({ ...createForm, pin: e.target.value })}
                    className="w-full bg-cream/50 border border-sand/20 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-[#ff4c00]"
                  />
                </div>
                <div>
                  <label className="font-bold text-bark block mb-1">Currency</label>
                  <select
                    value={createForm.currency}
                    onChange={(e) => setCreateForm({ ...createForm, currency: e.target.value })}
                    className="w-full bg-cream/50 border border-sand/20 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-[#ff4c00]"
                  >
                    <option value="USD">USD ($)</option>
                    <option value="NGN">NGN (₦)</option>
                    <option value="GBP">GBP (£)</option>
                    <option value="EUR">EUR (€)</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="font-bold text-bark block mb-1">Bank Name</label>
                  <input
                    type="text"
                    placeholder="e.g. Chase / Zenith"
                    value={createForm.bankName}
                    onChange={(e) => setCreateForm({ ...createForm, bankName: e.target.value })}
                    className="w-full bg-cream/50 border border-sand/20 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-[#ff4c00]"
                  />
                </div>
                <div>
                  <label className="font-bold text-bark block mb-1">Account Number</label>
                  <input
                    type="text"
                    placeholder="0123456789"
                    value={createForm.accountNo}
                    onChange={(e) => setCreateForm({ ...createForm, accountNo: e.target.value })}
                    className="w-full bg-cream/50 border border-sand/20 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-[#ff4c00]"
                  />
                </div>
                <div>
                  <label className="font-bold text-bark block mb-1">Sort Code</label>
                  <input
                    type="text"
                    placeholder="12-34-56"
                    value={createForm.sortCode}
                    onChange={(e) => setCreateForm({ ...createForm, sortCode: e.target.value })}
                    className="w-full bg-cream/50 border border-sand/20 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-[#ff4c00]"
                  />
                </div>
              </div>

              {/* Account Package Selector (Basic / Premium) */}
              <div>
                <label className="font-bold text-bark block mb-1">Account Package</label>
                <select
                  value={createForm.plan}
                  onChange={(e) => setCreateForm({ ...createForm, plan: e.target.value })}
                  className="w-full bg-cream/50 border border-sand/20 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-[#ff4c00]"
                >
                  <option value="Basic">Basic Package ($25/mo after 30-day free trial)</option>
                  <option value="Premium">Premium Package ($25/mo after 30-day free trial)</option>
                </select>
              </div>

              {/* Automatic Features Info Badge */}
              <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-2.5 space-y-1 text-[11px] text-emerald-800">
                <div className="flex items-center gap-1.5 font-bold">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                  Auto-Enabled Gateways &amp; Billing
                </div>
                <div className="flex flex-col gap-0.5 text-emerald-700 pl-5">
                  <span>• Pay on Delivery (Enabled)</span>
                  <span>• Pay with Account / Bank Transfer (Enabled)</span>
                  <span>• 30-Day Free Trial → $25/mo via Stripe (Card required on login)</span>
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="px-3 py-1.5 rounded-xl bg-cream hover:bg-ivory border border-sand/20 text-bark font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 rounded-xl bg-[#ff4c00] hover:bg-[#d64000] text-white font-bold shadow-xs flex items-center gap-1.5"
                >
                  <UserPlus className="w-3.5 h-3.5" />
                  <span>Create Merchant</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
