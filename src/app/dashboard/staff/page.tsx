"use client";

import React, { useState, useEffect } from "react";
import { 
  UserCog, Check, X, RefreshCw, Search, Phone, Mail, 
  Calendar, Clock, Shield, Plus, Edit3, UserMinus, ShieldAlert, Loader2,
  Sparkles, TrendingUp, DollarSign, Activity, Award, FileText, Percent, Star
} from "lucide-react";
import { PhoneInput } from "@/components/ui/PhoneInput";
import { PinInput } from "@/components/ui/PinInput";
import { Dialog } from "@/components/ui/Dialog";
import { TextField } from "@/components/ui/TextField";
import { Button } from "@/components/ui/Button";
import { Checkbox } from "@/components/ui/Checkbox";
import { Snackbar } from "@/components/ui/Snackbar";

// Types
interface StaffMember {
  id: string;
  name: string;
  role: "Owner" | "Manager" | "Chef" | "Driver" | "Cashier";
  phone: string;
  email: string;
  status: "Active" | "On Leave" | "Suspended";
}

interface Shift {
  id: string;
  staffId: string;
  date: string;
  startTime: string;
  endTime: string;
  role: string;
}

const MODULE_LIST = ["POS", "Orders", "Menu", "Delivery", "Customers", "Marketing", "Inventory", "Staff", "Reports", "Payments", "Settings"];

export default function StaffPage() {
  const [activeTab, setActiveTab] = useState<"directory" | "scheduler" | "permissions" | "performance">("directory");
  const [search, setSearch] = useState("");
  const [staff, setStaff] = useState<StaffMember[]>([]);
  const [shifts, setShifts] = useState<Shift[]>([]);
  const [customPermissions, setCustomPermissions] = useState<Record<string, string[]>>({});
  const [loading, setLoading] = useState(true);

  // Premium Gating & Performance Stats
  const [isPremium, setIsPremium] = useState(false);
  const [checkingPlan, setCheckingPlan] = useState(true);
  const [performanceData, setPerformanceData] = useState<any[]>([]);
  const [perfLoading, setPerfLoading] = useState(false);
  const [selectedPerfStaff, setSelectedPerfStaff] = useState<string | null>(null);

  // Snackbars
  const [toastOpen, setToastOpen] = useState(false);
  const [toastMsg, setToastMsg] = useState("");

  const triggerToast = (msg: string) => {
    setToastMsg(msg);
    setToastOpen(true);
  };

  // Dialog State
  const [isStaffModalOpen, setIsStaffModalOpen] = useState(false);
  const [staffModalMode, setStaffModalMode] = useState<"create" | "edit">("create");
  const [editingStaffId, setEditingStaffId] = useState<string | null>(null);

  const [formName, setFormName] = useState("");
  const [formRole, setFormRole] = useState<"Owner" | "Manager" | "Chef" | "Driver" | "Cashier">("Cashier");
  const [formPhone, setFormPhone] = useState("");
  const [formEmail, setFormEmail] = useState("");
  const [formStatus, setFormStatus] = useState<"Active" | "On Leave" | "Suspended">("Active");
  const [formPassword, setFormPassword] = useState("");

  // Shift Schedule modal state
  const [isShiftModalOpen, setIsShiftModalOpen] = useState(false);
  const [shiftStaffId, setShiftStaffId] = useState("");
  const [shiftDate, setShiftDate] = useState("");
  const [shiftStart, setShiftStart] = useState("");
  const [shiftEnd, setShiftEnd] = useState("");

  const fetchData = async () => {
    try {
      const token = localStorage.getItem("jwt_token");
      const headers = { Authorization: `Bearer ${token}`, "Content-Type": "application/json" };
      
      const [staffRes, shiftsRes, permRes] = await Promise.all([
        fetch("/api/staff", { headers }),
        fetch("/api/staff/shifts", { headers }),
        fetch("/api/staff/permissions", { headers }),
      ]);

      if (!staffRes.ok || !shiftsRes.ok || !permRes.ok) {
        throw new Error("Failed to load staff management details");
      }

      const staffData = await staffRes.json();
      const shiftsData = await shiftsRes.json();
      const permData = await permRes.json();

      const mappedStaff = staffData.map((s: any) => ({
        id: s._id,
        name: s.name,
        role: s.role,
        phone: s.phone || "",
        email: s.email,
        status: s.status
      }));

      const mappedShifts = shiftsData.map((sh: any) => ({
        id: sh._id,
        staffId: sh.staffId,
        date: sh.date,
        startTime: sh.startTime,
        endTime: sh.endTime,
        role: sh.role
      }));

      setStaff(mappedStaff);
      setShifts(mappedShifts);
      setCustomPermissions(permData);
      
      if (mappedStaff.length > 0 && !shiftStaffId) {
        setShiftStaffId(mappedStaff[0].id);
      }
    } catch (err: any) {
      triggerToast(err.message || "Failed to retrieve directory data");
    } finally {
      setLoading(false);
    }
  };

  const checkMerchantPlan = async () => {
    setCheckingPlan(true);
    const token = localStorage.getItem("jwt_token");
    if (!token) {
      setCheckingPlan(false);
      return;
    }
    try {
      const res = await fetch("/api/settings", {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });
      if (res.ok) {
        const settings = await res.json();
        const hasPremium = settings.plan === "Premium";
        setIsPremium(hasPremium);
        if (hasPremium) {
          fetchPerformanceData(token);
        }
      }
    } catch (err) {
      console.error("Error checking plan", err);
    } finally {
      setCheckingPlan(false);
    }
  };

  const fetchPerformanceData = async (passedToken?: string) => {
    setPerfLoading(true);
    const token = passedToken || localStorage.getItem("jwt_token");
    if (!token) {
      setPerfLoading(false);
      return;
    }
    try {
      const res = await fetch("/api/staff/performance", {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });
      if (res.ok) {
        const data = await res.json();
        if (data.isPremium) {
          setPerformanceData(data.performanceData || []);
        }
      }
    } catch (err) {
      console.error("Error fetching performance data", err);
    } finally {
      setPerfLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
    checkMerchantPlan();
  }, []);

  // Filters
  const filteredStaff = staff.filter(s => 
    s.name.toLowerCase().includes(search.toLowerCase()) || s.email.toLowerCase().includes(search.toLowerCase())
  );

  // ──────── Directory Actions ────────
  const handleOpenAddStaff = () => {
    setStaffModalMode("create");
    setEditingStaffId(null);
    setFormName("");
    setFormRole("Cashier");
    setFormPhone("");
    setFormEmail("");
    setFormStatus("Active");
    setFormPassword("");
    setIsStaffModalOpen(true);
  };

  const handleOpenEditStaff = (s: StaffMember) => {
    setStaffModalMode("edit");
    setEditingStaffId(s.id);
    setFormName(s.name);
    setFormRole(s.role);
    setFormPhone(s.phone);
    setFormEmail(s.email);
    setFormStatus(s.status);
    setFormPassword("");
    setIsStaffModalOpen(true);
  };

  const handleSaveStaff = async () => {
    if (!formName || !formEmail) {
      triggerToast("Name and Email are required fields.");
      return;
    }

    if (staffModalMode === "create" && !formPassword) {
      triggerToast("Password is required for new staff members.");
      return;
    }

    try {
      const token = localStorage.getItem("jwt_token");
      const headers = { Authorization: `Bearer ${token}`, "Content-Type": "application/json" };
      const body: any = { 
        name: formName, 
        role: formRole, 
        phone: formPhone, 
        email: formEmail, 
        status: formStatus 
      };
      if (formPassword) {
        body.password = formPassword;
      }

      if (staffModalMode === "create") {
        const res = await fetch("/api/staff", {
          method: "POST",
          headers,
          body: JSON.stringify(body)
        });
        if (!res.ok) throw new Error("Could not create staff member");
        triggerToast(`Created account for ${formName}.`);
      } else {
        const res = await fetch(`/api/staff/${editingStaffId}`, {
          method: "PATCH",
          headers,
          body: JSON.stringify(body)
        });
        if (!res.ok) throw new Error("Could not update staff member profile");
        triggerToast(`Updated profile details for ${formName}.`);
      }
      setIsStaffModalOpen(false);
      fetchData();
    } catch (err: any) {
      triggerToast(err.message || "Action failed");
    }
  };

  const handleToggleSuspend = async (id: string) => {
    try {
      const token = localStorage.getItem("jwt_token");
      const res = await fetch(`/api/staff/${id}/suspend`, {
        method: "PATCH",
        headers: { Authorization: `Bearer ${token}` }
      });
      if (!res.ok) throw new Error("Could not toggle suspend status");
      const updated = await res.json();
      triggerToast(`Account status updated to ${updated.status}.`);
      fetchData();
    } catch (err: any) {
      triggerToast(err.message || "Failed to toggle status");
    }
  };

  // ──────── Scheduler Actions ────────
  const handleCreateShift = async () => {
    if (!shiftDate || !shiftStart || !shiftEnd) {
      triggerToast("Date, Start Time, and End Time are required.");
      return;
    }
    const staffMember = staff.find(s => s.id === shiftStaffId);
    if (!staffMember) return;

    try {
      const token = localStorage.getItem("jwt_token");
      const res = await fetch("/api/staff/shifts", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          staffId: shiftStaffId,
          date: shiftDate,
          startTime: shiftStart,
          endTime: shiftEnd,
          role: staffMember.role
        })
      });
      if (!res.ok) throw new Error("Failed to assign shift");
      setIsShiftModalOpen(false);
      triggerToast("Shift successfully scheduled.");
      fetchData();
    } catch (err: any) {
      triggerToast(err.message || "Could not schedule shift");
    }
  };

  const handleDeleteShift = async (id: string) => {
    try {
      const token = localStorage.getItem("jwt_token");
      const res = await fetch(`/api/staff/shifts/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` }
      });
      if (!res.ok) throw new Error("Failed to delete shift");
      triggerToast("Shift deleted.");
      fetchData();
    } catch (err: any) {
      triggerToast(err.message || "Could not delete shift");
    }
  };

  // ──────── Permissions Actions ────────
  const handleTogglePermission = async (role: string, module: string) => {
    const rolePerms = customPermissions[role] || [];
    const updatedRolePerms = rolePerms.includes(module)
      ? rolePerms.filter(m => m !== module)
      : [...rolePerms, module];
      
    const updatedPermissions = {
      ...customPermissions,
      [role]: updatedRolePerms
    };

    try {
      const token = localStorage.getItem("jwt_token");
      const res = await fetch("/api/staff/permissions", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify(updatedPermissions)
      });
      if (!res.ok) throw new Error("Failed to save changes");
      setCustomPermissions(updatedPermissions);
      triggerToast("Access permissions updated.");
    } catch (err: any) {
      triggerToast(err.message || "Could not save access rules");
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh] text-bark/50">
        <Loader2 className="w-8 h-8 animate-spin text-olive mb-4" />
        <p className="text-sm font-semibold">Loading staff records...</p>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6 font-sans">
      
      {/* Top Header */}
      <div>
        <h1 className="font-serif text-2xl font-semibold text-forest">Staff Management</h1>
        <p className="text-xs text-bark/50">Manage accounts, schedule shift times, and customize dashboard access permissions.</p>
      </div>

      {/* Tabs Selector */}
      <div className="flex gap-2 border-b border-sand/15 pb-2">
        {(["directory", "scheduler", "permissions", "performance"] as const).map(tab => (
          <button
            key={tab}
            onClick={() => { setActiveTab(tab); setSearch(""); }}
            className={`px-4 py-2 text-xs font-bold uppercase tracking-wider border-b-2 transition-all cursor-pointer ${
              activeTab === tab ? "border-forest text-forest" : "border-transparent text-bark/40 hover:text-forest"
            }`}
          >
            {tab === "directory" ? "Staff Directory" : tab === "scheduler" ? "Shift Schedule" : tab === "permissions" ? "Roles & Permissions" : "Performance"}
          </button>
        ))}
      </div>

      {/* Search and Action Bar */}
      {activeTab !== "permissions" && activeTab !== "performance" && (
        <div className="flex flex-col sm:flex-row items-center gap-3">
          <div className="relative flex-1 w-full">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-bark/30" />
            <input 
              value={search} 
              onChange={e => setSearch(e.target.value)} 
              placeholder={activeTab === "directory" ? "Search directory by name..." : "Filter shifts by staff name..."} 
              className="w-full bg-cream pl-10 pr-4 py-2.5 rounded-lg border border-sand/15 focus:border-olive outline-none transition-colors text-xs" 
            />
          </div>
          
          <div className="w-full sm:w-auto">
            {activeTab === "directory" ? (
              <button 
                data-tour-id="staff-add"
                onClick={handleOpenAddStaff}
                className="w-full flex items-center justify-center gap-1.5 bg-forest hover:bg-forest-dark text-cream px-4 py-2.5 rounded-lg text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer shadow-sm"
              >
                <Plus className="w-3.5 h-3.5" /> Add Staff Member
              </button>
            ) : (
              <button 
                onClick={() => setIsShiftModalOpen(true)}
                className="w-full flex items-center justify-center gap-1.5 bg-forest hover:bg-forest-dark text-cream px-4 py-2.5 rounded-lg text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer shadow-sm"
              >
                <Plus className="w-3.5 h-3.5" /> Add Shift
              </button>
            )}
          </div>
        </div>
      )}

      {/* Tab Content 1: Directory */}
      {activeTab === "directory" && (
        <div data-tour-id="staff-list" className="bg-cream border border-sand/15 rounded-2xl p-5 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="bg-ivory border-b border-sand/10 text-bark/60">
                  <th className="p-2.5 text-left font-bold uppercase tracking-wider">ID</th>
                  <th className="p-2.5 text-left font-bold uppercase tracking-wider">Name</th>
                  <th className="p-2.5 text-left font-bold uppercase tracking-wider">Role</th>
                  <th className="p-2.5 text-left font-bold uppercase tracking-wider">Contact Info</th>
                  <th className="p-2.5 text-left font-bold uppercase tracking-wider">Status</th>
                  <th className="p-2.5 text-center font-bold uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-sand/5">
                {filteredStaff.map(member => (
                  <tr key={member.id} className="hover:bg-ivory/50 transition-colors">
                    <td className="p-2.5 font-mono text-bark/45">{member.id}</td>
                    <td className="p-2.5 font-semibold text-forest text-sm">{member.name}</td>
                    <td className="p-2.5 font-medium text-bark/65">
                      <span className="bg-sand/20 px-2 py-0.5 rounded text-[10px] text-forest font-bold">{member.role}</span>
                    </td>
                    <td className="p-2.5 text-bark/50">
                      <div className="flex items-center gap-1.5"><Phone className="w-3.5 h-3.5 text-bark/30" /> {member.phone}</div>
                      <div className="flex items-center gap-1.5 mt-0.5"><Mail className="w-3.5 h-3.5 text-bark/30" /> {member.email}</div>
                    </td>
                    <td className="p-2.5">
                      <span className={`px-2 py-0.5 rounded text-[8px] font-bold uppercase tracking-wider ${
                        member.status === "Active" ? "bg-forest/10 text-forest" :
                        member.status === "On Leave" ? "bg-amber-100 text-amber-700" :
                        "bg-terracotta/10 text-terracotta animate-pulse"
                      }`}>
                        {member.status}
                      </span>
                    </td>
                    <td className="p-2.5 text-center">
                      <div className="flex justify-center items-center gap-1.5">
                        <button 
                          onClick={() => handleOpenEditStaff(member)}
                          className="bg-ivory hover:bg-sand/15 border border-sand/25 text-forest p-1 rounded transition-colors cursor-pointer"
                          title="Edit Profile"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        <button 
                          onClick={() => handleToggleSuspend(member.id)}
                          className={`p-1 rounded transition-colors cursor-pointer ${
                            member.status === "Suspended" 
                              ? "bg-forest/10 text-forest hover:bg-forest/20" 
                              : "bg-terracotta/5 hover:bg-terracotta/10 text-terracotta"
                          }`}
                          title={member.status === "Suspended" ? "Activate Account" : "Suspend Account"}
                        >
                          {member.status === "Suspended" ? <Check className="w-3.5 h-3.5" /> : <UserMinus className="w-3.5 h-3.5" />}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab Content 2: Scheduler */}
      {activeTab === "scheduler" && (
        <div className="bg-cream border border-sand/15 rounded-2xl p-5 shadow-sm space-y-4">
          <div className="flex items-center gap-2 text-forest font-serif font-bold text-base">
            <Calendar className="w-5 h-5 text-olive" /> Scheduled Shifts (Weekly Calendar)
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 pt-2">
            {shifts.map(shift => {
              const staffMember = staff.find(s => s.id === shift.staffId);
              return (
                <div key={shift.id} className="bg-ivory/50 rounded-xl p-4 border border-sand/10 space-y-2 flex flex-col justify-between">
                  <div className="space-y-1">
                    <div className="flex justify-between items-center">
                      <span className="text-[9px] font-bold text-forest bg-forest/10 px-2 py-0.5 rounded">{shift.role}</span>
                      <span className="text-[10px] text-bark/40 font-bold">{shift.date}</span>
                    </div>
                    <p className="text-xs font-bold text-forest">{staffMember?.name || "Unassigned"}</p>
                  </div>

                  <div className="flex items-center justify-between text-[10px] text-bark/50 border-t border-sand/5 pt-2">
                    <div className="flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5" /> {shift.startTime} - {shift.endTime}
                    </div>
                    <button
                      onClick={() => handleDeleteShift(shift.id)}
                      className="text-terracotta hover:text-red-600 transition-colors p-1 rounded hover:bg-red-50 cursor-pointer"
                      title="Delete Shift"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Tab Content 3: Permissions Grid */}
      {activeTab === "permissions" && (
        <div className="bg-cream border border-sand/15 rounded-2xl p-5 shadow-sm space-y-4">
          <div>
            <h2 className="text-sm font-bold text-forest flex items-center gap-1.5"><Shield className="w-4 h-4 text-forest" /> Module Authorization Grid</h2>
            <p className="text-[10px] text-bark/50">Determine active dashboard panels accessible to each user role definition.</p>
          </div>

          <div className="overflow-x-auto pt-2">
            <table className="w-full text-xs">
              <thead>
                <tr className="bg-ivory border-b border-sand/10 text-bark/60">
                  <th className="p-3 text-left font-bold uppercase tracking-wider">Dashboard Module</th>
                  {Object.keys(customPermissions).map(role => (
                    <th key={role} className="p-3 text-center font-bold uppercase tracking-wider">{role}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-sand/5">
                {MODULE_LIST.map(module => (
                  <tr key={module} className="hover:bg-ivory/40 transition-colors">
                    <td className="p-3 font-semibold text-forest">{module} Panel</td>
                    {Object.keys(customPermissions).map(role => {
                      const hasAccess = customPermissions[role]?.includes(module);
                      return (
                        <td key={role} className="p-3 text-center">
                          <input 
                            type="checkbox" 
                            checked={hasAccess} 
                            onChange={() => handleTogglePermission(role, module)}
                            className="form-checkbox h-3.5 w-3.5 text-forest accent-forest cursor-pointer"
                          />
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab Content 4: Performance Dashboard */}
      {activeTab === "performance" && (
        <div className="space-y-6">
          {checkingPlan ? (
            <div className="flex flex-col items-center justify-center min-h-[30vh] text-bark/50">
              <Loader2 className="w-8 h-8 animate-spin text-olive mb-4" />
              <p className="text-sm font-semibold">Verifying subscription plan...</p>
            </div>
          ) : !isPremium ? (
            <div className="relative overflow-hidden bg-cream border border-sand/20 rounded-3xl p-6 sm:p-10 shadow-2xl space-y-8 animate-fade-in max-w-4xl mx-auto my-6 font-sans">
              <div className="absolute -right-24 -top-24 w-64 h-64 bg-olive/10 rounded-full blur-3xl pointer-events-none" />
              <div className="absolute -left-24 -bottom-24 w-64 h-64 bg-forest/5 rounded-full blur-3xl pointer-events-none" />

              <div className="flex justify-center">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-olive/10 border border-olive/20 text-xs font-bold text-olive uppercase tracking-widest animate-pulse">
                  <Sparkles className="w-3.5 h-3.5" /> Premium Staff Analytics
                </span>
              </div>

              <div className="text-center space-y-3 max-w-xl mx-auto">
                <h2 className="font-serif text-3xl font-bold text-forest leading-tight">Staff Performance Dashboard</h2>
                <p className="text-xs text-bark/60 leading-relaxed font-medium">
                  Track individual cashier contributions, average service speed benchmarks, staff tips, and productivity metrics. Optimize scheduled shifts based on real-time operational efficiency logs.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-w-3xl mx-auto text-left">
                <div className="bg-white/60 border border-sand/10 rounded-2xl p-4 flex gap-3.5">
                  <div className="w-9 h-9 rounded-xl bg-olive/10 text-olive flex items-center justify-center shrink-0">
                    <TrendingUp className="w-5 h-5" />
                  </div>
                  <div className="space-y-1">
                    <h4 className="text-xs font-bold text-forest">Sales by Cashier</h4>
                    <p className="text-[10px] text-bark/50 font-medium">Measure exact sales volumes and order counts completed by individual cashiers or service staff members.</p>
                  </div>
                </div>

                <div className="bg-white/60 border border-sand/10 rounded-2xl p-4 flex gap-3.5">
                  <div className="w-9 h-9 rounded-xl bg-olive/10 text-olive flex items-center justify-center shrink-0">
                    <Clock className="w-5 h-5" />
                  </div>
                  <div className="space-y-1">
                    <h4 className="text-xs font-bold text-forest">Average Service Speeds</h4>
                    <p className="text-[10px] text-bark/50 font-medium">Benchmark how long checkouts and orders take to process, pinpointing training opportunities.</p>
                  </div>
                </div>

                <div className="bg-white/60 border border-sand/10 rounded-2xl p-4 flex gap-3.5">
                  <div className="w-9 h-9 rounded-xl bg-olive/10 text-olive flex items-center justify-center shrink-0">
                    <DollarSign className="w-5 h-5" />
                  </div>
                  <div className="space-y-1">
                    <h4 className="text-xs font-bold text-forest">Staff Tips & Productivity</h4>
                    <p className="text-[10px] text-bark/50 font-medium">Monitor tips collected per cashier and calculate output ratios like sales-per-hour and orders-per-shift.</p>
                  </div>
                </div>

                <div className="bg-white/60 border border-sand/10 rounded-2xl p-4 flex gap-3.5">
                  <div className="w-9 h-9 rounded-xl bg-olive/10 text-olive flex items-center justify-center shrink-0">
                    <FileText className="w-5 h-5" />
                  </div>
                  <div className="space-y-1">
                    <h4 className="text-xs font-bold text-forest">Shift Timesheet Reports</h4>
                    <p className="text-[10px] text-bark/50 font-medium">Log scheduled vs completed hours, calculate actual shift durations, and track overall attendance rates.</p>
                  </div>
                </div>
              </div>

              <div className="border-t border-sand/10 pt-6 text-center">
                <p className="text-[11px] text-bark/50 font-medium max-w-md mx-auto">
                  ⚠️ Staff Performance Dashboard is locked for Basic plans. Contact your platform administrator to request an upgrade to **Premium** plan today.
                </p>
              </div>
            </div>
          ) : perfLoading ? (
            <div className="flex flex-col items-center justify-center min-h-[30vh] text-bark/50">
              <Loader2 className="w-8 h-8 animate-spin text-olive mb-4" />
              <p className="text-sm font-semibold">Loading performance analytics...</p>
            </div>
          ) : performanceData.length === 0 ? (
            <div className="text-center p-12 bg-cream border border-sand/15 rounded-2xl space-y-4">
              <Activity className="w-12 h-12 text-olive/40 mx-auto" />
              <h3 className="font-serif text-lg font-bold text-forest">No Performance Data Recorded</h3>
              <p className="text-xs text-bark/50 max-w-md mx-auto">
                Staff performance is computed from real POS transactions and scheduled shifts. Assign shifts in the Scheduler, and make sure cashiers log into the POS to process sales to begin tracking metrics.
              </p>
            </div>
          ) : (() => {
            const totalSales = performanceData.reduce((sum, item) => sum + (item.metrics?.totalSales || 0), 0);
            const totalOrders = performanceData.reduce((sum, item) => sum + (item.metrics?.ordersHandled || 0), 0);
            const totalTips = performanceData.reduce((sum, item) => sum + (item.metrics?.tips || 0), 0);
            
            let topPerformer = "N/A";
            let maxSales = -1;
            performanceData.forEach(item => {
              if ((item.metrics?.totalSales || 0) > maxSales && (item.metrics?.totalSales || 0) > 0) {
                maxSales = item.metrics.totalSales;
                topPerformer = item.name;
              }
            });

            const selectedStaffDetail = performanceData.find(item => item.staffId === selectedPerfStaff);

            return (
              <div className="space-y-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  <div className="bg-cream border border-sand/15 rounded-2xl p-5 shadow-sm space-y-2">
                    <div className="flex justify-between items-center">
                      <span className="text-[10px] font-bold text-bark/50 uppercase tracking-widest">Total Sales</span>
                      <div className="p-1.5 rounded-lg bg-olive/10 text-olive">
                        <DollarSign className="w-4 h-4" />
                      </div>
                    </div>
                    <div>
                      <p className="text-2xl font-serif font-bold text-forest">₦{totalSales.toLocaleString()}</p>
                      <p className="text-[10px] text-bark/40 font-medium">Processed by staff members</p>
                    </div>
                  </div>

                  <div className="bg-cream border border-sand/15 rounded-2xl p-5 shadow-sm space-y-2">
                    <div className="flex justify-between items-center">
                      <span className="text-[10px] font-bold text-bark/50 uppercase tracking-widest">Orders Handled</span>
                      <div className="p-1.5 rounded-lg bg-olive/10 text-olive">
                        <TrendingUp className="w-4 h-4" />
                      </div>
                    </div>
                    <div>
                      <p className="text-2xl font-serif font-bold text-forest">{totalOrders.toLocaleString()}</p>
                      <p className="text-[10px] text-bark/40 font-medium">Total transactions completed</p>
                    </div>
                  </div>

                  <div className="bg-cream border border-sand/15 rounded-2xl p-5 shadow-sm space-y-2">
                    <div className="flex justify-between items-center">
                      <span className="text-[10px] font-bold text-bark/50 uppercase tracking-widest">Top Performer</span>
                      <div className="p-1.5 rounded-lg bg-olive/10 text-olive">
                        <Award className="w-4 h-4" />
                      </div>
                    </div>
                    <div>
                      <p className="text-lg font-serif font-bold text-forest truncate">{topPerformer}</p>
                      <p className="text-[10px] text-bark/40 font-medium">
                        {maxSales > 0 ? `₦${maxSales.toLocaleString()} sales` : "No sales logged"}
                      </p>
                    </div>
                  </div>

                  <div className="bg-cream border border-sand/15 rounded-2xl p-5 shadow-sm space-y-2">
                    <div className="flex justify-between items-center">
                      <span className="text-[10px] font-bold text-bark/50 uppercase tracking-widest">Tips Collected</span>
                      <div className="p-1.5 rounded-lg bg-olive/10 text-olive">
                        <Star className="w-4 h-4" />
                      </div>
                    </div>
                    <div>
                      <p className="text-2xl font-serif font-bold text-forest">₦{totalTips.toLocaleString()}</p>
                      <p className="text-[10px] text-bark/40 font-medium">Earned by staff members</p>
                    </div>
                  </div>
                </div>

                <div className="bg-cream border border-sand/15 rounded-2xl p-5 shadow-sm overflow-hidden">
                  <div className="mb-4">
                    <h3 className="font-serif text-base font-bold text-forest">Staff Performance Log</h3>
                    <p className="text-[10px] text-bark/50">Click on any staff member row to view their detailed shift reporting.</p>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-xs">
                      <thead>
                        <tr className="bg-ivory border-b border-sand/10 text-bark/60">
                          <th className="p-2.5 text-left font-bold uppercase tracking-wider">Name</th>
                          <th className="p-2.5 text-left font-bold uppercase tracking-wider">Role</th>
                          <th className="p-2.5 text-right font-bold uppercase tracking-wider">Sales</th>
                          <th className="p-2.5 text-right font-bold uppercase tracking-wider">Orders</th>
                          <th className="p-2.5 text-right font-bold uppercase tracking-wider">Avg Speed</th>
                          <th className="p-2.5 text-right font-bold uppercase tracking-wider">Tips</th>
                          <th className="p-2.5 text-right font-bold uppercase tracking-wider">Productivity</th>
                          <th className="p-2.5 text-right font-bold uppercase tracking-wider">Attendance</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-sand/5">
                        {performanceData.map(item => (
                          <tr 
                            key={item.staffId} 
                            onClick={() => setSelectedPerfStaff(selectedPerfStaff === item.staffId ? null : item.staffId)}
                            className={`hover:bg-ivory/80 transition-colors cursor-pointer ${
                              selectedPerfStaff === item.staffId ? "bg-ivory" : ""
                            }`}
                          >
                            <td className="p-2.5 font-semibold text-forest text-sm">{item.name}</td>
                            <td className="p-2.5 text-bark/60 font-medium">
                              <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-sand/10 border border-sand/20 text-[10px] font-bold text-bark/70">
                                {item.role}
                              </span>
                            </td>
                            <td className="p-2.5 text-right font-bold text-forest">₦{(item.metrics?.totalSales || 0).toLocaleString()}</td>
                            <td className="p-2.5 text-right font-medium text-bark/70">{item.metrics?.ordersHandled || 0}</td>
                            <td className="p-2.5 text-right font-medium text-bark/70">
                              {item.metrics?.avgServiceTimeMins > 0 ? `${item.metrics.avgServiceTimeMins}m` : "—"}
                            </td>
                            <td className="p-2.5 text-right font-semibold text-olive">
                              {item.metrics?.tips > 0 ? `₦${item.metrics.tips.toLocaleString()}` : "—"}
                            </td>
                            <td className="p-2.5 text-right font-semibold text-forest">
                              {item.metrics?.productivityScore > 0 ? `${item.metrics.productivityScore} ord/hr` : "—"}
                            </td>
                            <td className="p-2.5 text-right font-medium">
                              <span className={`inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-bold ${
                                item.metrics?.attendanceRate >= 90 
                                  ? "bg-green-100/80 text-green-800" 
                                  : item.metrics?.attendanceRate >= 70 
                                    ? "bg-yellow-100/80 text-yellow-800" 
                                    : "bg-red-100/80 text-red-800"
                              }`}>
                                {item.metrics?.attendanceRate}%
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                {selectedStaffDetail && (
                  <div className="bg-cream border border-sand/15 rounded-2xl p-5 shadow-sm space-y-4 animate-fade-in">
                    <div className="flex justify-between items-center border-b border-sand/10 pb-3">
                      <div>
                        <h3 className="font-serif text-base font-bold text-forest">Timesheet & Shift Report</h3>
                        <p className="text-[10px] text-bark/50">Detailed work history for <span className="font-bold text-forest">{selectedStaffDetail.name}</span> ({selectedStaffDetail.role})</p>
                      </div>
                      <button 
                        onClick={() => setSelectedPerfStaff(null)}
                        className="p-1 rounded-full hover:bg-sand/10 text-bark/40 hover:text-forest transition-colors cursor-pointer"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <div className="bg-ivory border border-sand/10 rounded-xl p-3.5 space-y-1">
                        <span className="text-[9px] font-bold text-bark/40 uppercase tracking-wider block">Hours Worked (Past Shifts)</span>
                        <p className="text-xl font-bold text-forest">{selectedStaffDetail.metrics?.hoursWorked || 0} hrs</p>
                      </div>
                      <div className="bg-ivory border border-sand/10 rounded-xl p-3.5 space-y-1">
                        <span className="text-[9px] font-bold text-bark/40 uppercase tracking-wider block">Completed Shifts</span>
                        <p className="text-xl font-bold text-forest">{selectedStaffDetail.metrics?.completedShifts || 0} / {selectedStaffDetail.metrics?.totalShifts || 0}</p>
                      </div>
                      <div className="bg-ivory border border-sand/10 rounded-xl p-3.5 space-y-1">
                        <span className="text-[9px] font-bold text-bark/40 uppercase tracking-wider block">Sales / Hour worked</span>
                        <p className="text-xl font-bold text-olive">₦{Math.round(selectedStaffDetail.metrics?.salesPerHour || 0).toLocaleString()}/hr</p>
                      </div>
                    </div>

                    {selectedStaffDetail.shifts.length === 0 ? (
                      <p className="text-xs text-bark/40 text-center py-6">No scheduled shifts on record for this staff member.</p>
                    ) : (
                      <div className="overflow-x-auto border border-sand/5 rounded-xl">
                        <table className="w-full text-xs text-left">
                          <thead>
                            <tr className="bg-ivory border-b border-sand/10 text-bark/60 font-bold uppercase tracking-wider text-[10px]">
                              <th className="p-3">Shift Date</th>
                              <th className="p-3">Scheduled Time</th>
                              <th className="p-3">Role / Focus</th>
                              <th className="p-3 text-right">Hours</th>
                              <th className="p-3 text-center">Status</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-sand/5">
                            {selectedStaffDetail.shifts.map((shift: any) => (
                              <tr key={shift._id} className="hover:bg-ivory/50 transition-colors">
                                <td className="p-3 font-semibold text-forest">{new Date(shift.date).toLocaleDateString(undefined, { weekday: 'short', year: 'numeric', month: 'short', day: 'numeric' })}</td>
                                <td className="p-3 font-mono text-bark/70">{shift.startTime} - {shift.endTime}</td>
                                <td className="p-3 text-bark/60">{shift.role}</td>
                                <td className="p-3 text-right font-semibold text-forest">{shift.hours}h</td>
                                <td className="p-3 text-center">
                                  <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider ${
                                    shift.status === 'Completed'
                                      ? 'bg-olive/10 text-olive border border-olive/20'
                                      : 'bg-sand/10 text-bark/60 border border-sand/20'
                                  }`}>
                                    {shift.status}
                                  </span>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })()}
        </div>
      )}

      {/* Staff Editor Dialog */}
      <Dialog
        isOpen={isStaffModalOpen}
        onClose={() => setIsStaffModalOpen(false)}
        title={staffModalMode === "create" ? "Add Staff Member" : "Edit Staff Account"}
        scrollable
        footer={
          <>
            <Button variant="ghost" onClick={() => setIsStaffModalOpen(false)}>Cancel</Button>
            <Button variant="contained" onClick={handleSaveStaff}>Save Member</Button>
          </>
        }
      >
        <div className="space-y-4">
          <TextField 
            label="Full Name" 
            placeholder="e.g. Sofia Martinez" 
            value={formName} 
            onChange={e => setFormName(e.target.value)} 
            autoFocus
          />
          <TextField 
            label="Email Address" 
            type="email"
            placeholder="e.g. name@247food.com" 
            value={formEmail} 
            onChange={e => setFormEmail(e.target.value)} 
          />
          <PhoneInput
            label="Phone Number"
            defaultCountry="NG"
            placeholder="Enter phone number"
            value={formPhone}
            onChange={(val) => setFormPhone(val || "")}
          />

          <PinInput
            label="4-Digit Security PIN"
            value={formPassword}
            onChange={setFormPassword}
            mask={true}
          />

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-[10px] font-bold text-bark/50 uppercase tracking-wider block mb-1">Assigned Role</label>
              <select
                value={formRole}
                onChange={e => setFormRole(e.target.value as any)}
                className="w-full bg-ivory rounded-lg text-xs border border-sand/15 px-3 py-2 outline-none focus:border-olive font-bold text-forest"
              >
                <option value="Owner">Owner</option>
                <option value="Manager">Manager</option>
                <option value="Chef">Chef</option>
                <option value="Driver">Driver</option>
                <option value="Cashier">Cashier</option>
              </select>
            </div>

            <div>
              <label className="text-[10px] font-bold text-bark/50 uppercase tracking-wider block mb-1">Status</label>
              <select
                value={formStatus}
                onChange={e => setFormStatus(e.target.value as any)}
                className="w-full bg-ivory rounded-lg text-xs border border-sand/15 px-3 py-2 outline-none focus:border-olive font-bold text-forest"
              >
                <option value="Active">Active</option>
                <option value="On Leave">On Leave</option>
                <option value="Suspended">Suspended</option>
              </select>
            </div>
          </div>
        </div>
      </Dialog>

      {/* Shift Scheduler Dialog */}
      <Dialog
        isOpen={isShiftModalOpen}
        onClose={() => setIsShiftModalOpen(false)}
        title="Schedule New Shift"
        footer={
          <>
            <Button variant="ghost" onClick={() => setIsShiftModalOpen(false)}>Cancel</Button>
            <Button variant="contained" onClick={handleCreateShift}>Assign Shift</Button>
          </>
        }
      >
        <div className="space-y-4">
          <div>
            <label className="text-[10px] font-bold text-bark/50 uppercase tracking-wider block mb-1">Select Staff Member</label>
            <select
              value={shiftStaffId}
              onChange={e => setShiftStaffId(e.target.value)}
              className="w-full bg-ivory rounded-lg text-xs border border-sand/15 px-3 py-2 outline-none focus:border-olive font-bold text-forest"
            >
              {staff.map(s => (
                <option key={s.id} value={s.id}>{s.name} ({s.role})</option>
              ))}
            </select>
          </div>

          <TextField 
            label="Shift Date" 
            type="date"
            value={shiftDate} 
            onChange={e => setShiftDate(e.target.value)} 
          />

          <div className="grid grid-cols-2 gap-4">
            <TextField 
              label="Shift Start Time" 
              type="time"
              value={shiftStart} 
              onChange={e => setShiftStart(e.target.value)} 
            />
            <TextField 
              label="Shift End Time" 
              type="time"
              value={shiftEnd} 
              onChange={e => setShiftEnd(e.target.value)} 
            />
          </div>
        </div>
      </Dialog>

      <Snackbar open={toastOpen} message={toastMsg} onClose={() => setToastOpen(false)} />
    </div>
  );
}
