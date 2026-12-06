"use client";

import React, { useState, useEffect } from "react";
import { 
  Package, RefreshCw, Search, Plus, Trash2, Edit3, 
  AlertTriangle, CheckCircle, Truck, Phone, Mail, ChevronRight, Loader2 
} from "lucide-react";
import { Dialog } from "@/components/ui/Dialog";
import { TextField } from "@/components/ui/TextField";
import { Button } from "@/components/ui/Button";
import { Checkbox } from "@/components/ui/Checkbox";
import { Snackbar } from "@/components/ui/Snackbar";

// Types
interface InventoryItem {
  _id: string;
  name: string;
  qty: number;
  unit: string;
  minThreshold: number;
  supplierId: string;
}

interface Supplier {
  _id: string;
  name: string;
  contactName: string;
  phone: string;
  email: string;
  ingredients: string;
}

export default function InventoryPage() {
  const [activeTab, setActiveTab] = useState<"stock" | "suppliers">("stock");
  const [search, setSearch] = useState("");
  const [inventory, setInventory] = useState<InventoryItem[]>([]);
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [loading, setLoading] = useState(false);

  // Snackbars
  const [toastOpen, setToastOpen] = useState(false);
  const [toastMsg, setToastMsg] = useState("");

  const triggerToast = (msg: string) => {
    setToastMsg(msg);
    setToastOpen(true);
  };

  // Helper: Get JWT Request Headers
  const getHeaders = () => {
    const token = typeof window !== "undefined" ? localStorage.getItem("jwt_token") : null;
    return {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${token}`,
    };
  };

  // Fetch Inventory and Suppliers
  const fetchInventoryData = async () => {
    setLoading(true);
    try {
      const headers = getHeaders();
      const supRes = await fetch("/api/inventory/suppliers", { headers });
      if (!supRes.ok) throw new Error("Failed to load suppliers");
      const supData = await supRes.json();
      setSuppliers(supData);

      const itemRes = await fetch("/api/inventory/items", { headers });
      if (!itemRes.ok) throw new Error("Failed to load inventory stock");
      const itemData = await itemRes.json();
      setInventory(itemData);
    } catch (err: any) {
      triggerToast(err.message || "Error fetching inventory data");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInventoryData();
  }, []);

  // Stock edit modals
  const [isStockModalOpen, setIsStockModalOpen] = useState(false);
  const [stockModalMode, setStockModalMode] = useState<"create" | "edit">("create");
  const [editingItemId, setEditingItemId] = useState<string | null>(null);

  // Stock form states
  const [formName, setFormName] = useState("");
  const [formQty, setFormQty] = useState("");
  const [formUnit, setFormUnit] = useState("kg");
  const [formThreshold, setFormThreshold] = useState("");
  const [formSupplierId, setFormSupplierId] = useState("");

  // Supplier edit modals
  const [isSupplierModalOpen, setIsSupplierModalOpen] = useState(false);
  const [supplierModalMode, setSupplierModalMode] = useState<"create" | "edit">("create");
  const [editingSupplierId, setEditingSupplierId] = useState<string | null>(null);

  // Supplier form states
  const [supplierFormName, setSupplierFormName] = useState("");
  const [supplierFormContactName, setSupplierFormContactName] = useState("");
  const [supplierFormPhone, setSupplierFormPhone] = useState("");
  const [supplierFormEmail, setSupplierFormEmail] = useState("");
  const [supplierFormIngredients, setSupplierFormIngredients] = useState("");

  // Filter lists
  const filteredStock = inventory.filter(i => 
    i.name.toLowerCase().includes(search.toLowerCase()) || i._id.toLowerCase().includes(search.toLowerCase())
  );

  const filteredSuppliers = suppliers.filter(s => 
    s.name.toLowerCase().includes(search.toLowerCase()) || 
    (s.contactName && s.contactName.toLowerCase().includes(search.toLowerCase()))
  );

  const lowStockCount = inventory.filter(i => i.qty < i.minThreshold).length;

  // ──────── Stock Actions ────────
  const handleOpenAddStock = () => {
    setStockModalMode("create");
    setEditingItemId(null);
    setFormName("");
    setFormQty("");
    setFormUnit("kg");
    setFormThreshold("");
    setFormSupplierId(suppliers[0]?._id || "");
    setIsStockModalOpen(true);
  };

  const handleOpenEditStock = (item: InventoryItem) => {
    setStockModalMode("edit");
    setEditingItemId(item._id);
    setFormName(item.name);
    setFormQty(item.qty.toString());
    setFormUnit(item.unit);
    setFormThreshold(item.minThreshold.toString());
    setFormSupplierId(item.supplierId);
    setIsStockModalOpen(true);
  };

  const handleSaveStock = async () => {
    if (!formName || !formQty) {
      triggerToast("Ingredient Name and Current Quantity are required.");
      return;
    }

    try {
      const headers = getHeaders();
      const payload = {
        name: formName,
        qty: parseFloat(formQty) || 0,
        unit: formUnit,
        minThreshold: parseFloat(formThreshold) || 0,
        supplierId: formSupplierId || suppliers[0]?._id,
      };

      if (stockModalMode === "create") {
        const res = await fetch("/api/inventory/items", {
          method: "POST",
          headers,
          body: JSON.stringify(payload),
        });
        if (!res.ok) throw new Error("Failed to create ingredient");
        const newItem = await res.json();
        setInventory([...inventory, newItem]);
        triggerToast(`Added ${formName} to inventory.`);
      } else {
        const res = await fetch(`/api/inventory/items/${editingItemId}`, {
          method: "PUT",
          headers,
          body: JSON.stringify(payload),
        });
        if (!res.ok) throw new Error("Failed to update ingredient");
        const updatedItem = await res.json();
        setInventory(prev => prev.map(i => i._id === editingItemId ? updatedItem : i));
        triggerToast(`Updated ${formName} details.`);
      }
      setIsStockModalOpen(false);
    } catch (err: any) {
      triggerToast(err.message || "Error saving stock details");
    }
  };

  const handleDeleteItem = async (id: string, name: string) => {
    if (confirm(`Are you sure you want to remove "${name}" from inventory?`)) {
      try {
        const headers = getHeaders();
        const res = await fetch(`/api/inventory/items/${id}`, {
          method: "DELETE",
          headers,
        });
        if (!res.ok) throw new Error("Failed to delete ingredient");
        setInventory(prev => prev.filter(i => i._id !== id));
        triggerToast(`Removed "${name}" from inventory.`);
      } catch (err: any) {
        triggerToast(err.message || "Error deleting ingredient");
      }
    }
  };

  const handleQuickAddQty = async (id: string, delta: number) => {
    try {
      const headers = getHeaders();
      const res = await fetch(`/api/inventory/items/${id}/adjust-qty`, {
        method: "PUT",
        headers,
        body: JSON.stringify({ delta }),
      });
      if (!res.ok) throw new Error("Failed to adjust quantity");
      const updatedItem = await res.json();
      setInventory(prev => prev.map(i => i._id === id ? updatedItem : i));
      triggerToast("Stock count adjusted.");
    } catch (err: any) {
      triggerToast(err.message || "Error adjusting quantity");
    }
  };

  // ──────── Supplier Actions ────────
  const handleOpenAddSupplier = () => {
    setSupplierModalMode("create");
    setEditingSupplierId(null);
    setSupplierFormName("");
    setSupplierFormContactName("");
    setSupplierFormPhone("");
    setSupplierFormEmail("");
    setSupplierFormIngredients("");
    setIsSupplierModalOpen(true);
  };

  const handleOpenEditSupplier = (sup: Supplier) => {
    setSupplierModalMode("edit");
    setEditingSupplierId(sup._id);
    setSupplierFormName(sup.name);
    setSupplierFormContactName(sup.contactName || "");
    setSupplierFormPhone(sup.phone || "");
    setSupplierFormEmail(sup.email || "");
    setSupplierFormIngredients(sup.ingredients || "");
    setIsSupplierModalOpen(true);
  };

  const handleSaveSupplier = async () => {
    if (!supplierFormName) {
      triggerToast("Supplier Name is required.");
      return;
    }

    try {
      const headers = getHeaders();
      const payload = {
        name: supplierFormName,
        contactName: supplierFormContactName,
        phone: supplierFormPhone,
        email: supplierFormEmail,
        ingredients: supplierFormIngredients,
      };

      if (supplierModalMode === "create") {
        const res = await fetch("/api/inventory/suppliers", {
          method: "POST",
          headers,
          body: JSON.stringify(payload),
        });
        if (!res.ok) throw new Error("Failed to create supplier");
        const newSup = await res.json();
        setSuppliers([...suppliers, newSup]);
        triggerToast(`Added supplier "${supplierFormName}".`);
      } else {
        const res = await fetch(`/api/inventory/suppliers/${editingSupplierId}`, {
          method: "PUT",
          headers,
          body: JSON.stringify(payload),
        });
        if (!res.ok) throw new Error("Failed to update supplier");
        const updatedSup = await res.json();
        setSuppliers(prev => prev.map(s => s._id === editingSupplierId ? updatedSup : s));
        triggerToast(`Updated supplier "${supplierFormName}".`);
      }
      setIsSupplierModalOpen(false);
    } catch (err: any) {
      triggerToast(err.message || "Error saving supplier details");
    }
  };

  const handleDeleteSupplier = async (id: string, name: string) => {
    if (confirm(`Are you sure you want to delete supplier "${name}"?`)) {
      try {
        const headers = getHeaders();
        const res = await fetch(`/api/inventory/suppliers/${id}`, {
          method: "DELETE",
          headers,
        });
        if (!res.ok) throw new Error("Failed to delete supplier");
        setSuppliers(prev => prev.filter(s => s._id !== id));
        triggerToast(`Deleted supplier "${name}".`);
      } catch (err: any) {
        triggerToast(err.message || "Error deleting supplier");
      }
    }
  };

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6 font-sans">
      
      {/* Top Header */}
      <div>
        <h1 className="font-serif text-2xl font-semibold text-forest">Inventory Management</h1>
        <p className="text-xs text-bark/50">Manage raw ingredients, track stock levels, customize thresholds, and reference supplier registries.</p>
      </div>

      {/* Tabs Row */}
      <div className="flex justify-between items-center border-b border-sand/15 pb-2">
        <div className="flex gap-2">
          <button
            onClick={() => { setActiveTab("stock"); setSearch(""); }}
            className={`px-4 py-2 text-xs font-bold uppercase tracking-wider border-b-2 transition-all cursor-pointer ${
              activeTab === "stock" ? "border-forest text-forest" : "border-transparent text-bark/40 hover:text-forest"
            }`}
          >
            Ingredient Stock Levels
          </button>
          <button
            onClick={() => { setActiveTab("suppliers"); setSearch(""); }}
            className={`px-4 py-2 text-xs font-bold uppercase tracking-wider border-b-2 transition-all cursor-pointer ${
              activeTab === "suppliers" ? "border-forest text-forest" : "border-transparent text-bark/40 hover:text-forest"
            }`}
          >
            Supplier Directory
          </button>
        </div>

        {/* Low Stock Indicator */}
        {lowStockCount > 0 && activeTab === "stock" && !loading && (
          <div className="flex items-center gap-1.5 bg-terracotta/10 text-terracotta text-[10px] font-bold uppercase tracking-wider px-3 py-1 rounded-full animate-pulse border border-terracotta/25">
            <AlertTriangle className="w-3.5 h-3.5" /> {lowStockCount} Low Stock Alerts
          </div>
        )}
      </div>

      {/* Controls Bar */}
      <div className="flex flex-col sm:flex-row items-center gap-3">
        <div className="relative flex-1 w-full">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-bark/30" />
          <input 
            value={search} 
            onChange={e => setSearch(e.target.value)} 
            placeholder={activeTab === "stock" ? "Search ingredients by name or ID..." : "Search suppliers by name..."} 
            className="w-full bg-cream pl-10 pr-4 py-2.5 rounded-lg border border-sand/15 focus:border-olive outline-none transition-colors text-xs" 
          />
        </div>
        
        {activeTab === "stock" && (
          <button 
            onClick={handleOpenAddStock}
            className="w-full sm:w-auto flex items-center justify-center gap-1.5 bg-forest hover:bg-forest-dark text-cream px-4 py-2.5 rounded-lg text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer shadow-sm"
          >
            <Plus className="w-3.5 h-3.5" /> Add Ingredient
          </button>
        )}

        {activeTab === "suppliers" && (
          <button 
            onClick={handleOpenAddSupplier}
            className="w-full sm:w-auto flex items-center justify-center gap-1.5 bg-forest hover:bg-forest-dark text-cream px-4 py-2.5 rounded-lg text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer shadow-sm"
          >
            <Plus className="w-3.5 h-3.5" /> Add Supplier
          </button>
        )}
      </div>

      {/* Loading Spinner */}
      {loading && (
        <div className="flex flex-col items-center justify-center min-h-[40vh] text-bark/50">
          <Loader2 className="w-8 h-8 animate-spin text-olive mb-4" />
          <p className="text-sm font-semibold">Loading inventory...</p>
        </div>
      )}

      {/* Tab Content 1: Stock List */}
      {!loading && activeTab === "stock" && (
        <div data-tour-id="inventory-list" className="bg-cream border border-sand/15 rounded-2xl p-5 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="bg-ivory border-b border-sand/10 text-bark/60">
                  <th className="p-2.5 text-left font-bold uppercase tracking-wider">ID</th>
                  <th className="p-2.5 text-left font-bold uppercase tracking-wider">Ingredient</th>
                  <th className="p-2.5 text-left font-bold uppercase tracking-wider">Stock Qty</th>
                  <th className="p-2.5 text-left font-bold uppercase tracking-wider">Threshold</th>
                  <th className="p-2.5 text-left font-bold uppercase tracking-wider">Supplier</th>
                  <th className="p-2.5 text-left font-bold uppercase tracking-wider">Status</th>
                  <th className="p-2.5 text-center font-bold uppercase tracking-wider">Quick Qty</th>
                  <th className="p-2.5 text-center font-bold uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-sand/5">
                {filteredStock.map(item => {
                  const isLow = item.qty < item.minThreshold;
                  const supplierName = suppliers.find(s => s._id === item.supplierId)?.name || "Unknown";
                  
                  return (
                    <tr key={item._id} className="hover:bg-ivory/50 transition-colors">
                      <td className="p-2.5 font-mono text-bark/45">{item._id.substring(Math.max(0, item._id.length - 6))}</td>
                      <td className="p-2.5 font-semibold text-forest text-sm">{item.name}</td>
                      <td className="p-2.5 font-bold text-forest">
                        {item.qty} <span className="text-[10px] text-bark/40 font-semibold">{item.unit}</span>
                      </td>
                      <td className="p-2.5 text-bark/50">
                        {item.minThreshold} <span className="text-[10px] text-bark/30 font-semibold">{item.unit}</span>
                      </td>
                      <td className="p-2.5 text-bark/60 font-medium">{supplierName}</td>
                      <td className="p-2.5">
                        <span className={`px-2 py-0.5 rounded text-[8px] font-bold uppercase tracking-wider ${
                          isLow ? "bg-terracotta/10 text-terracotta animate-pulse" : "bg-forest/10 text-forest"
                        }`}>
                          {isLow ? "Low Stock" : "In Stock"}
                        </span>
                      </td>
                      <td className="p-2.5 text-center">
                        <div className="flex justify-center items-center gap-1">
                          <button 
                            onClick={() => handleQuickAddQty(item._id, -1)}
                            className="w-5 h-5 rounded bg-ivory hover:bg-sand/15 border border-sand/20 flex items-center justify-center font-bold text-xs text-bark/60 cursor-pointer"
                          >
                            -
                          </button>
                          <button 
                            onClick={() => handleQuickAddQty(item._id, 1)}
                            className="w-5 h-5 rounded bg-ivory hover:bg-sand/15 border border-sand/20 flex items-center justify-center font-bold text-xs text-bark/60 cursor-pointer"
                          >
                            +
                          </button>
                        </div>
                      </td>
                      <td className="p-2.5 text-center">
                        <div className="flex justify-center items-center gap-1.5">
                          <button 
                            onClick={() => handleOpenEditStock(item)}
                            className="bg-ivory hover:bg-sand/15 border border-sand/25 text-forest p-1 rounded transition-colors cursor-pointer"
                            title="Edit details"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                          <button 
                            onClick={() => handleDeleteItem(item._id, item.name)}
                            className="bg-terracotta/5 hover:bg-terracotta/10 text-terracotta p-1 rounded transition-colors cursor-pointer"
                            title="Delete"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
                {filteredStock.length === 0 && (
                  <tr>
                    <td colSpan={8} className="text-center py-12 text-bark/40">
                      No matching ingredients found in current inventory.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab Content 2: Supplier Directory */}
      {!loading && activeTab === "suppliers" && (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {filteredSuppliers.map(sup => (
            <div key={sup._id} className="bg-cream border border-sand/15 rounded-2xl p-5 shadow-sm flex flex-col justify-between gap-4 relative group">
              
              {/* Quick Actions overlay on hover */}
              <div className="absolute top-4 right-4 flex items-center gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                <button 
                  onClick={() => handleOpenEditSupplier(sup)}
                  className="bg-ivory hover:bg-sand/15 border border-sand/25 text-forest p-1 rounded transition-colors cursor-pointer shadow-sm"
                  title="Edit Supplier"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                </button>
                <button 
                  onClick={() => handleDeleteSupplier(sup._id, sup.name)}
                  className="bg-terracotta/5 hover:bg-terracotta/10 text-terracotta p-1 rounded transition-colors cursor-pointer shadow-sm"
                  title="Delete Supplier"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="space-y-2">
                <div className="flex items-center gap-1.5 text-forest font-serif font-bold text-sm pr-16">
                  <Truck className="w-4 h-4 text-olive" /> {sup.name}
                </div>
                
                <p className="text-[10px] text-bark/50 font-semibold uppercase tracking-wider">
                  Contact: <span className="text-bark font-bold">{sup.contactName || "N/A"}</span>
                </p>

                <div className="space-y-1 text-xs text-bark/65">
                  <div className="flex items-center gap-1.5"><Phone className="w-3.5 h-3.5 text-bark/40" /> {sup.phone || "N/A"}</div>
                  <div className="flex items-center gap-1.5"><Mail className="w-3.5 h-3.5 text-bark/40" /> {sup.email || "N/A"}</div>
                </div>
              </div>

              <div className="border-t border-sand/10 pt-3">
                <p className="text-[9px] font-bold text-bark/40 uppercase tracking-wider mb-1">Supplied Ingredients</p>
                <p className="text-[11px] font-bold text-olive">{sup.ingredients || "N/A"}</p>
              </div>
            </div>
          ))}
          {filteredSuppliers.length === 0 && (
            <div className="col-span-full text-center py-16 text-bark/40 bg-cream rounded-xl border border-dashed border-sand/30">
              No matching suppliers found in registry.
            </div>
          )}
        </div>
      )}

      {/* Add / Edit Stock Dialog Modal */}
      <Dialog
        isOpen={isStockModalOpen}
        onClose={() => setIsStockModalOpen(false)}
        title={stockModalMode === "create" ? "Add Ingredient Item" : "Edit Ingredient Details"}
        scrollable
        footer={
          <>
            <Button variant="ghost" onClick={() => setIsStockModalOpen(false)}>Cancel</Button>
            <Button variant="contained" onClick={handleSaveStock}>Save Item</Button>
          </>
        }
      >
        <div className="space-y-4">
          <TextField 
            label="Ingredient Name" 
            placeholder="e.g. Grass-Fed Beef Strips" 
            value={formName} 
            onChange={e => setFormName(e.target.value)} 
            autoFocus
          />

          <div className="grid grid-cols-2 gap-4">
            <TextField 
              label="Current Quantity" 
              type="number"
              placeholder="0.00" 
              value={formQty} 
              onChange={e => setFormQty(e.target.value)} 
            />
            
            <div>
              <label className="text-[10px] font-bold text-bark/50 uppercase tracking-wider block mb-1">Unit of Measure</label>
              <select
                value={formUnit}
                onChange={e => setFormUnit(e.target.value)}
                className="w-full bg-ivory rounded-lg text-xs border border-sand/15 px-3 py-2 outline-none focus:border-olive font-bold text-forest cursor-pointer"
              >
                <option value="kg">Kilograms (kg)</option>
                <option value="L">Liters (L)</option>
                <option value="pcs">Pieces (pcs)</option>
                <option value="g">Grams (g)</option>
              </select>
            </div>
          </div>

          <TextField 
            label="Minimum Alert Threshold" 
            type="number"
            placeholder="e.g. 10" 
            value={formThreshold} 
            onChange={e => setFormThreshold(e.target.value)} 
            endAdornment={<span className="text-[9px] text-bark/40 font-bold uppercase">{formUnit}</span>}
          />

          <div>
            <label className="text-[10px] font-bold text-bark/50 uppercase tracking-wider block mb-1">Assigned Primary Supplier</label>
            <select
              value={formSupplierId}
              onChange={e => setFormSupplierId(e.target.value)}
              className="w-full bg-ivory rounded-lg text-xs border border-sand/15 px-3 py-2 outline-none focus:border-olive font-bold text-forest cursor-pointer"
            >
              {suppliers.map(s => (
                <option key={s._id} value={s._id}>{s.name}</option>
              ))}
            </select>
          </div>
        </div>
      </Dialog>

      {/* Add / Edit Supplier Dialog Modal */}
      <Dialog
        isOpen={isSupplierModalOpen}
        onClose={() => setIsSupplierModalOpen(false)}
        title={supplierModalMode === "create" ? "Add Supplier" : "Edit Supplier Details"}
        scrollable
        footer={
          <>
            <Button variant="ghost" onClick={() => setIsSupplierModalOpen(false)}>Cancel</Button>
            <Button variant="contained" onClick={handleSaveSupplier}>Save Supplier</Button>
          </>
        }
      >
        <div className="space-y-4">
          <TextField 
            label="Supplier Name" 
            placeholder="e.g. Sysco Wholesale" 
            value={supplierFormName} 
            onChange={e => setSupplierFormName(e.target.value)} 
            autoFocus
          />
          <TextField 
            label="Contact Name" 
            placeholder="e.g. John Doe" 
            value={supplierFormContactName} 
            onChange={e => setSupplierFormContactName(e.target.value)} 
          />
          <div className="grid grid-cols-2 gap-4">
            <TextField 
              label="Phone" 
              placeholder="e.g. +44 123 4567" 
              value={supplierFormPhone} 
              onChange={e => setSupplierFormPhone(e.target.value)} 
            />
            <TextField 
              label="Email" 
              placeholder="e.g. orders@supplier.com" 
              value={supplierFormEmail} 
              onChange={e => setSupplierFormEmail(e.target.value)} 
            />
          </div>
          <TextField 
            label="Supplied Ingredients" 
            placeholder="e.g. Meat, Poultry, Grains" 
            value={supplierFormIngredients} 
            onChange={e => setSupplierFormIngredients(e.target.value)} 
          />
        </div>
      </Dialog>

      <Snackbar open={toastOpen} message={toastMsg} onClose={() => setToastOpen(false)} />
    </div>
  );
}
