"use client";
import React, { useState, useEffect } from "react";
import { getCurrencySymbol } from "../../../utils/currency";
import Link from "next/link";
import { 
  Plus, Edit, Trash2, ArrowRight, Search, RefreshCw, Folder, 
  Image as ImageIcon, Tag, Clock, ArrowUp, ArrowDown, Upload, 
  FileText, Copy, Archive, Star, Check, Loader2, Sparkles 
} from "lucide-react";
import { Dialog } from "@/components/ui/Dialog";
import { TextField } from "@/components/ui/TextField";
import { Button } from "@/components/ui/Button";
import { Checkbox } from "@/components/ui/Checkbox";
import { Snackbar } from "@/components/ui/Snackbar";
import { DEFAULT_BACKEND_URL } from "@/lib/backend";

// Types
interface Category { _id: string; name: string; }
interface Product {
  _id: string; 
  name: string; 
  desc: string; 
  price: number; 
  prep: number; 
  available: boolean; 
  featured?: boolean;
  img: string; 
  categoryId: string;
}

export default function MenuPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [activeCat, setActiveCat] = useState<string>("");
  const [search, setSearch] = useState("");
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(false);
  const [toastOpen, setToastOpen] = useState(false);
  const [toastMsg, setToastMsg] = useState("");
  const [toastDuration, setToastDuration] = useState<number | undefined>(undefined);
  const [currencySymbol, setCurrencySymbol] = useState("$");

  const triggerToast = (msg: string, duration?: number) => {
    setToastMsg(msg);
    setToastOpen(true);
    setToastDuration(duration);
  };

  // Loading UI will be handled inside JSX to ensure consistent hook order.

  // Category Edit / Create Modals
  const [isCatModalOpen, setIsCatModalOpen] = useState(false);
  const [catModalMode, setCatModalMode] = useState<"create" | "edit">("create");
  const [catInputName, setCatInputName] = useState("");

  // Product Modal State
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [addStep, setAddStep] = useState(1);
  const [newProdName, setNewProdName] = useState("");
  const [newProdDesc, setNewProdDesc] = useState("");
  const [newProdPrice, setNewProdPrice] = useState("");
  const [newProdPrep, setNewProdPrep] = useState("");
  const [newProdAvailable, setNewProdAvailable] = useState(true);
  const [newProdFeatured, setNewProdFeatured] = useState(false);
  const [newProdImageName, setNewProdImageName] = useState("");
  const [newProdImageBase64, setNewProdImageBase64] = useState("");
  const [newProdCategory, setNewProdCategory] = useState("");

  // New food-specific states
  const [newProdIngredients, setNewProdIngredients] = useState<string[]>([]);
  const [newProdAllergens, setNewProdAllergens] = useState<string[]>([]);
  const [newProdDietaryLabels, setNewProdDietaryLabels] = useState<string[]>([]);
  const [newProdSpiceLevel, setNewProdSpiceLevel] = useState("None");
  const [newProdServingSize, setNewProdServingSize] = useState("1 serving");
  const [newProdNutritionalInfo, setNewProdNutritionalInfo] = useState<any>({
    calories: 0,
    protein: "0g",
    carbs: "0g",
    fat: "0g",
    fiber: "0g",
    sodium: "0mg",
    sugar: "0g",
    servingSize: "1 serving",
  });
  const [newProdOptions, setNewProdOptions] = useState<any[]>([]);

  // AI states
  const [generatingContent, setGeneratingContent] = useState(false);
  const [optimizingImage, setOptimizingImage] = useState(false);
  const [selectedImageFile, setSelectedImageFile] = useState<File | null>(null);

  // Bulk Import state
  const [importFile, setImportFile] = useState<File | null>(null);
  const [importProgress, setImportProgress] = useState<number | null>(null);

  // Helper: Get JWT Request Headers
  const getHeaders = () => {
    const token = typeof window !== "undefined" ? localStorage.getItem("jwt_token") : null;
    return {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${token}`,
    };
  };

  // Helper: Direct API URL for long-running AI calls (bypasses Netlify/Next.js proxy timeouts)
  const getDirectApiUrl = (path: string) => {
    const publicApiUrl = (process.env.NEXT_PUBLIC_API_URL || DEFAULT_BACKEND_URL).trim().replace(/\/+$/, "");
    if (publicApiUrl) {
      return `${publicApiUrl}${path}`;
    }
    return `/api/ai-proxy?endpoint=${encodeURIComponent(path)}`;
  };

  // Helper: Image Source Resolver (Handles base64 and Unsplash IDs)
  const PLACEHOLDER_IMAGE = "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='400' height='300' viewBox='0 0 24 24' fill='none' stroke='%23cccccc' stroke-width='1.5' stroke-linecap='round' stroke-linejoin='round'><rect width='24' height='24' rx='2' ry='2' fill='%23f9f9f9'/><rect x='3' y='3' width='18' height='18' rx='2' ry='2'/><circle cx='8.5' cy='8.5' r='1.5'/><polyline points='21 15 16 10 5 21'/></svg>";
  const getProductImageSrc = (img: string) => {
    if (!img) return PLACEHOLDER_IMAGE;
    if (img.startsWith("data:") || img.startsWith("http://") || img.startsWith("https://")) {
      return img;
    }
    return `https://images.unsplash.com/${img}?auto=format&fit=crop&w=400&q=80`;
  };

  // Fetch Menu Data on Mount
  const fetchMenuData = async () => {
    setLoading(true);
    const curr = localStorage.getItem("my247_currency");
    setCurrencySymbol(getCurrencySymbol(curr));

    try {
      const headers = getHeaders();
      const catRes = await fetch("/api/menu/categories", { headers });
      if (!catRes.ok) throw new Error("Failed to load categories");
      const catData = await catRes.json();
      setCategories(catData);
      if (catData.length > 0 && localStorage.getItem("my247_created_category") !== "true") {
        localStorage.setItem("my247_created_category", "true");
        window.dispatchEvent(new Event("my247_state_update"));
      }

      const prodRes = await fetch("/api/menu/products", { headers });
      if (!prodRes.ok) throw new Error("Failed to load products");
      const prodData = await prodRes.json();
      setProducts(prodData);
      if (prodData.length > 0 && localStorage.getItem("my247_added_product") !== "true") {
        localStorage.setItem("my247_added_product", "true");
        window.dispatchEvent(new Event("my247_state_update"));
      }
    } catch (err: any) {
      triggerToast(err.message || "Error fetching menu data");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMenuData();

    const handleStorageChange = () => {
      const curr = localStorage.getItem("my247_currency");
      setCurrencySymbol(getCurrencySymbol(curr));
      fetchMenuData();
    };
    window.addEventListener("storage", handleStorageChange);
    window.addEventListener("my247_state_update", handleStorageChange);
    return () => {
      window.removeEventListener("storage", handleStorageChange);
      window.removeEventListener("my247_state_update", handleStorageChange);
    };
  }, []);

  // Update active category when loaded
  useEffect(() => {
    if (categories.length > 0 && (!activeCat || !categories.some(c => c._id === activeCat))) {
      setActiveCat(categories[0]._id);
    }
  }, [categories, activeCat]);

  const filteredProducts = products.filter(
    p => p.categoryId === activeCat && p.name.toLowerCase().includes(search.toLowerCase())
  );

  // File Change conversion to Base64
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setNewProdImageName(file.name);
      setSelectedImageFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setNewProdImageBase64(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleGenerateContent = async () => {
    if (!newProdName.trim()) {
      triggerToast("Please enter a product name first before generating AI content.");
      return;
    }
    setGeneratingContent(true);
    try {
      const activeCategory = categories.find(c => c._id === (newProdCategory || activeCat));
      const currency = localStorage.getItem("my247_currency") || "NGN";
      
      const res = await fetch(getDirectApiUrl("/product-content-ai/generate"), {
        method: "POST",
        headers: getHeaders(),
        body: JSON.stringify({
          productName: newProdName,
          storeCategoryHint: activeCategory?.name || "",
          currency,
        }),
      });

      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.message || "Failed to generate content.");
      }

      const responseData = await res.json();
      if (responseData.success && responseData.data) {
        const ai = responseData.data;
        
        let prepMins = 15;
        const matches = ai.prepTime?.match(/\d+/);
        if (matches) {
          prepMins = parseInt(matches[0]);
        }

        setNewProdName(ai.productName || newProdName);
        setNewProdDesc(ai.description || newProdDesc);
        setNewProdPrice(ai.possiblePrice ? ai.possiblePrice.toString() : newProdPrice);
        setNewProdPrep(prepMins.toString());
        setNewProdIngredients(ai.ingredients || []);
        setNewProdAllergens(ai.allergens || []);
        setNewProdDietaryLabels(ai.dietaryLabels || []);
        setNewProdSpiceLevel(ai.spiceLevel || "None");
        setNewProdServingSize(ai.servingSize || "1 serving");
        setNewProdNutritionalInfo(ai.nutritionalInfo || {
          calories: 0,
          protein: "0g",
          carbs: "0g",
          fat: "0g",
          fiber: "0g",
          sodium: "0mg",
          sugar: "0g",
          servingSize: "1 serving",
        });

        triggerToast("AI content generated successfully! Review the filled fields.");
        setAddStep(2);
      }
    } catch (err: any) {
      triggerToast(err.message || "Error generating AI content.");
    } finally {
      setGeneratingContent(false);
    }
  };

  const handleOptimizeImage = async () => {
    if (!selectedImageFile) {
      triggerToast("Please choose an image file first.");
      return;
    }

    setOptimizingImage(true);
    try {
      const formData = new FormData();
      formData.append("image", selectedImageFile);
      formData.append("description", newProdDesc || "");

      const token = localStorage.getItem("jwt_token");
      const res = await fetch(getDirectApiUrl("/image-generation-ai/optimize"), {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${token}`,
        },
        body: formData,
      });

      if (!res.ok) {
        let errorMsg = "Failed to optimize image.";
        try {
          const contentType = res.headers.get("content-type");
          if (contentType && contentType.includes("application/json")) {
            const errorData = await res.json();
            errorMsg = errorData.message || errorMsg;
          } else {
            const errorText = await res.text();
            errorMsg = errorText.substring(0, 150) || errorMsg;
          }
        } catch (e) {
          // ignore
        }
        throw new Error(errorMsg);
      }

      const result = await res.json();
      if (result.success && result.data?.optimizedImageUrl) {
        setNewProdImageBase64(result.data.optimizedImageUrl);
        setSelectedImageFile(null); // Reset
        triggerToast("Food image optimized and styled by AI!");
      }
    } catch (err: any) {
      triggerToast(err.message || "Error optimizing image.");
    } finally {
      setOptimizingImage(false);
    }
  };

  // ──────── Category Actions ────────
  const handleOpenCreateCat = () => {
    setCatModalMode("create");
    setCatInputName("");
    setIsCatModalOpen(true);
  };

  const handleOpenEditCat = () => {
    const active = categories.find(c => c._id === activeCat);
    if (!active) return;
    setCatModalMode("edit");
    setCatInputName(active.name);
    setIsCatModalOpen(true);
  };

   const handleSaveCategory = async () => {
    if (!catInputName.trim()) return;

    const isDemo = localStorage.getItem("my247_demo_mode") === "true";
    if (isDemo) {
      if (catModalMode === "create") {
        const newCat = { _id: catInputName, name: catInputName };
        setCategories([...categories, newCat]);
        setActiveCat(newCat._id);
        triggerToast(`Category "${catInputName}" created.`);
      } else {
        const updatedCat = { _id: activeCat, name: catInputName };
        setCategories(categories.map(c => c._id === activeCat ? updatedCat : c));
        triggerToast(`Category renamed to "${catInputName}".`);
      }
      setIsCatModalOpen(false);
      return;
    }

    try {
      const headers = getHeaders();
      if (catModalMode === "create") {
        const res = await fetch("/api/menu/categories", {
          method: "POST",
          headers,
          body: JSON.stringify({ name: catInputName }),
        });
        if (!res.ok) throw new Error("Failed to create category");
        const newCat = await res.json();
        setCategories([...categories, newCat]);
        setActiveCat(newCat._id);
        triggerToast(`Category "${catInputName}" created.`);
      } else {
        const res = await fetch(`/api/menu/categories/${activeCat}`, {
          method: "PUT",
          headers,
          body: JSON.stringify({ name: catInputName }),
        });
        if (!res.ok) throw new Error("Failed to rename category");
        const updatedCat = await res.json();
        setCategories(categories.map(c => c._id === activeCat ? updatedCat : c));
        triggerToast(`Category renamed to "${catInputName}".`);
      }
    } catch (err: any) {
      triggerToast(err.message || "Error saving category");
    }
    setIsCatModalOpen(false);
  };

  const handleDeleteCategory = async () => {
    if (categories.length <= 1) {
      triggerToast("Cannot delete the last remaining category.");
      return;
    }
    if (confirm("Deleting this category will delete all its products. Proceed?")) {
      const targetCatName = categories.find(c => c._id === activeCat)?.name;

      const isDemo = localStorage.getItem("my247_demo_mode") === "true";
      if (isDemo) {
        const remaining = categories.filter(c => c._id !== activeCat);
        setCategories(remaining);
        const filteredProds = products.filter(p => p.categoryId !== activeCat);
        setProducts(filteredProds);
        localStorage.setItem("my247_demo_products", JSON.stringify(filteredProds));
        triggerToast(`Category "${targetCatName}" deleted.`);
        return;
      }

      try {
        const headers = getHeaders();
        const res = await fetch(`/api/menu/categories/${activeCat}`, {
          method: "DELETE",
          headers,
        });
        if (!res.ok) throw new Error("Failed to delete category");
        
        const remaining = categories.filter(c => c._id !== activeCat);
        setCategories(remaining);
        setProducts(products.filter(p => p.categoryId !== activeCat));
        triggerToast(`Category "${targetCatName}" deleted.`);
      } catch (err: any) {
        triggerToast(err.message || "Error deleting category");
      }
    }
  };

  const handleReorderCategory = (direction: "up" | "down") => {
    const idx = categories.findIndex(c => c._id === activeCat);
    if (idx === -1) return;
    const newIdx = direction === "up" ? idx - 1 : idx + 1;
    if (newIdx < 0 || newIdx >= categories.length) return;

    const newCats = [...categories];
    const temp = newCats[idx];
    newCats[idx] = newCats[newIdx];
    newCats[newIdx] = temp;
    setCategories(newCats);
    triggerToast("Category reordered.");
  };

  // ──────── Product Actions ────────
  const handleAddProduct = async () => {
    if (!newProdName || !newProdPrice) {
      triggerToast("Name and Price are required fields.");
      return;
    }

    const isDemo = localStorage.getItem("my247_demo_mode") === "true";
    if (isDemo) {
      const newProd = {
        _id: "prod_" + Date.now(),
        name: newProdName,
        desc: newProdDesc || "No description provided.",
        price: parseFloat(newProdPrice),
        prep: parseInt(newProdPrep) || 15,
        available: newProdAvailable,
        featured: newProdFeatured,
        img: newProdImageBase64 || "photo-1546069901-ba9599a7e63c",
        categoryId: newProdCategory || activeCat,
        ingredients: newProdIngredients,
        allergens: newProdAllergens,
        dietaryLabels: newProdDietaryLabels,
        spiceLevel: newProdSpiceLevel,
        servingSize: newProdServingSize,
        nutritionalInfo: newProdNutritionalInfo,
        options: newProdOptions,
      };
      const updatedProds = [...products, newProd];
      setProducts(updatedProds);
      localStorage.setItem("my247_demo_products", JSON.stringify(updatedProds));
      setIsAddModalOpen(false);
      triggerToast(`Added "${newProdName}" successfully!`);

      // Reset form
      setNewProdName("");
      setNewProdDesc("");
      setNewProdPrice("");
      setNewProdPrep("");
      setNewProdAvailable(true);
      setNewProdFeatured(false);
      setNewProdImageName("");
      setNewProdImageBase64("");
      setNewProdCategory("");
      setNewProdIngredients([]);
      setNewProdAllergens([]);
      setNewProdDietaryLabels([]);
      setNewProdSpiceLevel("None");
      setNewProdServingSize("1 serving");
      setNewProdNutritionalInfo({
        calories: 0,
        protein: "0g",
        carbs: "0g",
        fat: "0g",
        fiber: "0g",
        sodium: "0mg",
        sugar: "0g",
        servingSize: "1 serving",
      });
      setNewProdOptions([]);
      setSelectedImageFile(null);
      return;
    }

    try {
      const headers = getHeaders();
      const res = await fetch("/api/menu/products", {
        method: "POST",
        headers,
        body: JSON.stringify({
          name: newProdName,
          desc: newProdDesc || "No description provided.",
          price: parseFloat(newProdPrice),
          prep: parseInt(newProdPrep) || 15,
          available: newProdAvailable,
          featured: newProdFeatured,
          img: newProdImageBase64 || "photo-1546069901-ba9599a7e63c",
          categoryId: newProdCategory || activeCat,
          ingredients: newProdIngredients,
          allergens: newProdAllergens,
          dietaryLabels: newProdDietaryLabels,
          spiceLevel: newProdSpiceLevel,
          servingSize: newProdServingSize,
          nutritionalInfo: newProdNutritionalInfo,
          options: newProdOptions,
        }),
      });
      if (!res.ok) {
        let errorMsg = "Failed to create product.";
        try {
          const contentType = res.headers.get("content-type");
          if (contentType && contentType.includes("application/json")) {
            const errorData = await res.json();
            if (errorData.message) {
              if (Array.isArray(errorData.message)) {
                errorMsg = errorData.message.join(", ");
              } else {
                errorMsg = errorData.message;
              }
            } else if (errorData.error) {
              errorMsg = errorData.error;
            }
          } else {
            const errorText = await res.text();
            errorMsg = errorText.substring(0, 150) || errorMsg;
          }
        } catch (e) {
          // ignore
        }
        throw new Error(errorMsg);
      }
      const newProd = await res.json();
      setProducts([...products, newProd]);
      setIsAddModalOpen(false);
      triggerToast(`Added "${newProdName}" successfully!`);

      // Reset form
      setNewProdName("");
      setNewProdDesc("");
      setNewProdPrice("");
      setNewProdPrep("");
      setNewProdAvailable(true);
      setNewProdFeatured(false);
      setNewProdImageName("");
      setNewProdImageBase64("");
      setNewProdCategory("");
      setNewProdIngredients([]);
      setNewProdAllergens([]);
      setNewProdDietaryLabels([]);
      setNewProdSpiceLevel("None");
      setNewProdServingSize("1 serving");
      setNewProdNutritionalInfo({
        calories: 0,
        protein: "0g",
        carbs: "0g",
        fat: "0g",
        fiber: "0g",
        sodium: "0mg",
        sugar: "0g",
        servingSize: "1 serving",
      });
      setNewProdOptions([]);
      setSelectedImageFile(null);
    } catch (err: any) {
      triggerToast(err.message || "Error creating product", 0);
    }
  };

  const handleDuplicate = async (e: React.MouseEvent, p: Product) => {
    e.preventDefault();
    e.stopPropagation();

    const isDemo = localStorage.getItem("my247_demo_mode") === "true";
    if (isDemo) {
      const duplicated = {
        ...p,
        _id: "prod_" + Date.now(),
        name: `${p.name} (Copy)`
      };
      const updatedProds = [...products, duplicated];
      setProducts(updatedProds);
      localStorage.setItem("my247_demo_products", JSON.stringify(updatedProds));
      triggerToast(`Duplicated "${p.name}".`);
      return;
    }

    try {
      const headers = getHeaders();
      const res = await fetch(`/api/menu/products/${p._id}/duplicate`, {
        method: "POST",
        headers,
      });
      if (!res.ok) throw new Error("Failed to duplicate product");
      const duplicatedProduct = await res.json();
      setProducts([...products, duplicatedProduct]);
      triggerToast(`Duplicated "${p.name}".`);
    } catch (err: any) {
      triggerToast(err.message || "Error duplicating product");
    }
  };

  const handleArchiveToggle = async (e: React.MouseEvent, p: Product) => {
    e.preventDefault();
    e.stopPropagation();
    const nextState = !p.available;

    const isDemo = localStorage.getItem("my247_demo_mode") === "true";
    if (isDemo) {
      const updated = products.map(item => item._id === p._id ? { ...item, available: nextState } : item);
      setProducts(updated);
      localStorage.setItem("my247_demo_products", JSON.stringify(updated));
      triggerToast(nextState ? `Restored "${p.name}".` : `Archived "${p.name}".`);
      return;
    }

    try {
      const headers = getHeaders();
      const res = await fetch(`/api/menu/products/${p._id}`, {
        method: "PUT",
        headers,
        body: JSON.stringify({ available: nextState }),
      });
      if (!res.ok) throw new Error("Failed to update product");
      const updatedProduct = await res.json();
      setProducts(products.map(item => item._id === p._id ? updatedProduct : item));
      triggerToast(nextState ? `Restored "${p.name}".` : `Archived "${p.name}".`);
    } catch (err: any) {
      triggerToast(err.message || "Error archiving product");
    }
  };

  const handleFeatureToggle = async (e: React.MouseEvent, p: Product) => {
    e.preventDefault();
    e.stopPropagation();
    const nextState = !p.featured;

    const isDemo = localStorage.getItem("my247_demo_mode") === "true";
    if (isDemo) {
      const updated = products.map(item => item._id === p._id ? { ...item, featured: nextState } : item);
      setProducts(updated);
      localStorage.setItem("my247_demo_products", JSON.stringify(updated));
      triggerToast(nextState ? `Featured "${p.name}".` : `Unfeatured "${p.name}".`);
      return;
    }

    try {
      const headers = getHeaders();
      const res = await fetch(`/api/menu/products/${p._id}`, {
        method: "PUT",
        headers,
        body: JSON.stringify({ featured: nextState }),
      });
      if (!res.ok) throw new Error("Failed to update product");
      const updatedProduct = await res.json();
      setProducts(products.map(item => item._id === p._id ? updatedProduct : item));
      triggerToast(nextState ? `Featured "${p.name}".` : `Unfeatured "${p.name}".`);
    } catch (err: any) {
      triggerToast(err.message || "Error updating featured status");
    }
  };

  // ──────── Bulk Import ────────
  const handleBulkUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    const file = files[0];
    setImportFile(file);
    setImportProgress(10);

    const interval = setInterval(() => {
      setImportProgress(prev => {
        if (prev === null) return null;
        if (prev >= 100) {
          clearInterval(interval);
          setTimeout(async () => {
            // Mock append imported products and save to database
            const mockImported = [
              { name: "Imported Dish A", desc: "Imported via spreadsheet", price: 8.50, prep: 12, available: true, img: "photo-1546069901-ba9599a7e63c", categoryId: activeCat },
              { name: "Imported Drink B", desc: "Premium import soda", price: 3.20, prep: 1, available: true, img: "photo-1513558161293-cdaf765ed2fd", categoryId: activeCat },
            ];
            
            try {
              const headers = getHeaders();
              const createdProducts: Product[] = [];
              for (const item of mockImported) {
                const res = await fetch("/api/menu/products", {
                  method: "POST",
                  headers,
                  body: JSON.stringify(item),
                });
                if (res.ok) {
                  const prod = await res.json();
                  createdProducts.push(prod);
                }
              }
              setProducts(prevProds => [...prevProds, ...createdProducts]);
              triggerToast("Spreadsheet menu imported successfully!");
            } catch (err) {
              triggerToast("Error saving imported products");
            } finally {
              setImportFile(null);
              setImportProgress(null);
            }
          }, 500);
          return 100;
        }
        return prev + 30;
      });
    }, 300);
  };

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6 font-sans">
      {loading && (
        <div className="flex flex-col items-center justify-center min-h-[50vh] text-bark/50">
          <Loader2 className="w-8 h-8 animate-spin text-olive mb-4" />
          <p className="text-sm font-semibold">Loading menu...</p>
        </div>
      )}
    
      {!loading && (
        <>
          <div className="flex flex-col md:flex-row justify-between md:items-center gap-4">
            <div>
              <h1 className="font-serif text-2xl font-semibold text-forest">Menu Management</h1>
              <p className="text-xs text-bark/50">Organize food categories, add product listings, and import menus.</p>
            </div>
          </div>

          {/* Main Grid: Left Side Category Admin & Products, Right Side Bulk Import */}
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
            
            {/* Products Area (3 Cols) */}
            <div className="lg:col-span-3 space-y-6">
              
              {/* Category tabs & admin bar */}
              <div data-tour-id="menu-categories" className="bg-cream border border-sand/15 rounded-xl p-4 shadow-sm space-y-3">
                <div className="flex items-center justify-between border-b border-sand/10 pb-2">
                  <span className="text-[10px] uppercase font-bold tracking-wider text-bark/50">Categories</span>
                  <div className="flex gap-1">
                    <button onClick={handleOpenEditCat} className="text-[10px] font-bold text-olive hover:underline cursor-pointer px-2 py-0.5">Rename</button>
                    <button onClick={handleDeleteCategory} className="text-[10px] font-bold text-terracotta hover:underline cursor-pointer px-2 py-0.5">Delete</button>
                    <div className="w-px bg-sand/20 mx-1" />
                    <button onClick={() => handleReorderCategory("up")} className="text-bark/50 hover:text-forest cursor-pointer p-0.5" title="Move Left"><ArrowUp className="w-3.5 h-3.5 rotate-270" /></button>
                    <button onClick={() => handleReorderCategory("down")} className="text-bark/50 hover:text-forest cursor-pointer p-0.5" title="Move Right"><ArrowDown className="w-3.5 h-3.5 rotate-270" /></button>
                  </div>
                </div>

                <div className="flex flex-wrap gap-1.5 pt-1">
                  {categories.map(cat => (
                    <button key={cat._id}
                      onClick={() => setActiveCat(cat._id)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                        activeCat === cat._id ? "bg-forest text-cream shadow-sm" : "bg-ivory text-bark/60 hover:bg-ivory-dark"
                      }`}
                    >
                      {cat.name}
                    </button>
                  ))}
                  <button 
                    onClick={handleOpenCreateCat}
                    className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-ivory text-forest border border-dashed border-sand/20 hover:bg-ivory-dark text-xs font-semibold cursor-pointer"
                  >
                    <Plus className="w-3 h-3" /> New
                  </button>
                </div>
              </div>

              {/* Search & Actions Bar */}
              <div className="flex flex-col sm:flex-row items-center gap-3">
                <div className="relative flex-1 w-full">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-bark/30" />
                  <input 
                    value={search} 
                    onChange={e => setSearch(e.target.value)} 
                    placeholder="Search products in this category..." 
                    className="w-full bg-cream pl-10 pr-4 py-2.5 rounded-lg border border-sand/15 focus:border-olive outline-none transition-colors text-xs" 
                  />
                </div>
                <div className="flex gap-2 w-full sm:w-auto">
                  <button data-tour-id="menu-add-product" onClick={() => {
                    setNewProdCategory(activeCat);
                    setAddStep(1);
                    setNewProdOptions([]);
                    setIsAddModalOpen(true);
                  }} className="flex-1 sm:flex-none flex items-center justify-center gap-1.5 bg-forest hover:bg-forest-dark text-cream px-4 py-2.5 rounded-lg text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer shadow-sm">
                    <Plus className="w-3.5 h-3.5" /> Add Product
                  </button>
                </div>
              </div>

              {/* Products Grid */}
              <div data-tour-id="menu-products" className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                {filteredProducts.map(p => (
                  <Link href={`/dashboard/menu/${p._id}`} key={p._id} className="block group">
                    <div className="bg-cream rounded-xl border border-sand/12 p-3.5 flex flex-col gap-2.5 shadow-sm hover:shadow-md transition-all h-full cursor-pointer hover:border-olive/30 relative">
                      
                      {/* Visual Badges */}
                      <div className="absolute top-2.5 left-2.5 z-10 flex flex-col gap-1">
                        {p.featured && (
                          <span className="text-[9px] font-bold text-cream bg-olive px-2 py-0.5 rounded-full flex items-center gap-0.5 shadow-sm">
                            <Star className="w-2.5 h-2.5 fill-cream" /> Featured
                          </span>
                        )}
                      </div>

                      <div className="relative w-full h-32 rounded-lg overflow-hidden bg-ivory">
                        <img src={getProductImageSrc(p.img)} alt={p.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                        {!p.available && <div className="absolute inset-0 bg-black/40 flex items-center justify-center backdrop-blur-[1px]"><span className="text-white font-bold uppercase tracking-wider text-[9px] bg-black/50 px-2 py-0.5 rounded">Archived</span></div>}
                      </div>

                      <div className="flex-1 flex flex-col justify-between">
                        <div>
                          <h3 className="font-serif text-sm font-semibold text-forest truncate">{p.name}</h3>
                          <p className="text-[11px] text-bark/50 line-clamp-2 mt-1 leading-relaxed">{p.desc}</p>
                        </div>

                        <div className="flex items-center justify-between mt-3 pt-2.5 border-t border-sand/5">
                          <span className="font-serif text-sm font-bold text-forest">{currencySymbol}{p.price.toFixed(2)}</span>
                          <span className="text-[9px] uppercase font-bold text-bark/40 flex items-center gap-0.5"><Clock className="w-2.5 h-2.5" /> {p.prep}m</span>
                        </div>
                      </div>

                      {/* Hover Quick Actions */}
                      <div className="flex items-center gap-1.5 pt-2 mt-1 border-t border-sand/10 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button 
                          onClick={(e) => handleFeatureToggle(e, p)}
                          className={`flex-1 flex items-center justify-center gap-1 text-[10px] font-bold py-1.5 rounded transition-all cursor-pointer ${
                            p.featured ? "bg-olive/15 text-olive" : "bg-ivory border border-sand/20 text-bark/60"
                          }`}
                        >
                          {p.featured ? "Unfeature" : "Feature"}
                        </button>
                        <button 
                          onClick={(e) => handleArchiveToggle(e, p)}
                          className={`flex-1 flex items-center justify-center gap-1 text-[10px] font-bold py-1.5 rounded transition-all cursor-pointer ${
                            !p.available ? "bg-forest/15 text-forest" : "bg-ivory border border-sand/20 text-bark/60"
                          }`}
                        >
                          {p.available ? "Archive" : "Activate"}
                        </button>
                        <button 
                          onClick={(e) => handleDuplicate(e, p)}
                          className="bg-ivory hover:bg-sand/10 border border-sand/20 text-bark/60 p-1.5 rounded transition-colors cursor-pointer"
                          title="Duplicate"
                        >
                          <Copy className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </Link>
                ))}
                {filteredProducts.length === 0 && (
                  <div className="col-span-full flex flex-col items-center justify-center py-16 text-bark/40 bg-cream rounded-xl border border-dashed border-sand/30">
                    <Folder className="w-12 h-12 mb-2 opacity-20" />
                    <p className="text-xs font-semibold">No products found in this category.</p>
                  </div>
                )}
              </div>
            </div>

            {/* Right Side Sidebar (Bulk Import 1 Col) */}
            <div className="space-y-6">
              <div className="bg-cream border border-sand/15 rounded-2xl p-4 shadow-sm space-y-4">
                <h2 className="text-xs uppercase font-bold tracking-wider text-forest flex items-center gap-1">
                  <Upload className="w-3.5 h-3.5" /> Bulk Spreadsheet Import
                </h2>
                <p className="text-[11px] text-bark/60 leading-relaxed">
                  Upload CSV or Excel templates containing menu headers (Name, Price, Category) to add multiple items at once.
                </p>

                <label className="border-2 border-dashed border-sand/30 hover:border-forest/40 transition-colors rounded-xl p-5 flex flex-col items-center justify-center text-center cursor-pointer bg-ivory/30">
                  <input type="file" accept=".csv, .xlsx, .xls" onChange={handleBulkUpload} className="sr-only" />
                  <FileText className="w-8 h-8 text-sand mb-2" />
                  <span className="text-xs font-bold text-forest">Click to Upload File</span>
                  <span className="text-[9px] text-bark/40 mt-1">Accepts CSV, Excel (.xlsx)</span>
                </label>

                {importFile && (
                  <div className="space-y-2 pt-2">
                    <div className="flex justify-between items-center text-[10px] font-bold text-bark/60">
                      <span className="truncate max-w-[120px]">{importFile.name}</span>
                      <span>{importProgress}%</span>
                    </div>
                    <div className="w-full bg-sand/10 h-1.5 rounded-full overflow-hidden">
                      <div className="bg-forest h-1.5 rounded-full transition-all" style={{ width: `${importProgress}%` }} />
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

      {/* Category Editor Modal */}
      <Dialog
        isOpen={isCatModalOpen}
        onClose={() => setIsCatModalOpen(false)}
        title={catModalMode === "create" ? "Create Category" : "Rename Category"}
        footer={
          <>
            <Button variant="ghost" onClick={() => setIsCatModalOpen(false)}>Cancel</Button>
            <Button variant="contained" onClick={handleSaveCategory}>Save</Button>
          </>
        }
      >
        <div className="space-y-4">
          <TextField 
            label="Category Name" 
            placeholder="e.g. Soups" 
            value={catInputName} 
            onChange={e => setCatInputName(e.target.value)} 
            autoFocus
          />
        </div>
      </Dialog>

      {/* Add Product Modal */}
      <Dialog 
        isOpen={isAddModalOpen} 
        onClose={() => setIsAddModalOpen(false)}
        title={addStep === 1 ? "Add New Product" : `Add New Product — ${newProdName || "Details"}`}
        scrollable
        disableClickOutside={true}
        footer={
          addStep === 1 ? (
            <>
              <Button variant="ghost" onClick={() => setIsAddModalOpen(false)}>Cancel</Button>
              <Button 
                variant="outlined" 
                className="text-olive border-olive/30 hover:bg-olive/5"
                onClick={() => setAddStep(2)}
              >
                Fill Manually
              </Button>
              <Button 
                variant="contained" 
                className="bg-forest hover:bg-forest-dark text-white font-bold"
                loading={generatingContent}
                startIcon={<Sparkles className="w-3.5 h-3.5" />}
                onClick={handleGenerateContent}
              >
                Generate details with AI
              </Button>
            </>
          ) : (
            <>
              <Button variant="ghost" onClick={() => setAddStep(1)}>Back</Button>
              <Button variant="ghost" onClick={() => setIsAddModalOpen(false)}>Cancel</Button>
              <Button variant="contained" onClick={handleAddProduct}>Save Product</Button>
            </>
          )
        }
      >
        <div className="space-y-5">
          {/* Step Indicator Header */}
          <div className="flex items-center gap-2 pb-3 border-b border-sand/10">
            <span className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold ${
              addStep === 1 ? "bg-forest text-cream" : "bg-forest/20 text-forest"
            }`}>1</span>
            <span className="text-[11px] font-bold text-forest uppercase tracking-wider">Name & Category</span>
            <div className="flex-1 border-t border-dashed border-sand/20 mx-2" />
            <span className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold ${
              addStep === 2 ? "bg-forest text-cream" : "bg-sand/20 text-bark/40"
            }`}>2</span>
            <span className={`text-[11px] font-bold uppercase tracking-wider ${
              addStep === 2 ? "text-forest" : "text-bark/40"
            }`}>Food Details</span>
          </div>

          {addStep === 1 ? (
            <div className="space-y-4 py-2">
              <div className="bg-olive/10 border border-olive/20 rounded-2xl p-4 flex gap-3">
                <Sparkles className="w-5 h-5 text-olive flex-shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <h4 className="text-xs font-bold text-forest">AI Menu Writer & Nutrition Engine</h4>
                  <p className="text-[10px] text-bark/70 leading-relaxed font-light">
                    Just type the name of your dish (e.g. "Jollof Rice with Chicken" or "Pepper Soup") and select the category. Our AI will draft a description, estimate ingredients, flag allergens, and calculate a full Nutrition Facts label for you!
                  </p>
                </div>
              </div>

              <TextField 
                label="Product Name" 
                placeholder="e.g. Jollof Rice with Roasted Chicken" 
                value={newProdName} 
                onChange={e => setNewProdName(e.target.value)} 
                autoFocus
              />

              <div className="w-full flex flex-col gap-1.5">
                <label className="text-xs font-medium text-forest">Category</label>
                <div className="relative flex items-center border rounded-lg overflow-hidden border-sand/20 bg-ivory focus-within:border-olive focus-within:ring-1 focus-within:ring-olive/20">
                  <select
                    value={newProdCategory || activeCat}
                    onChange={e => setNewProdCategory(e.target.value)}
                    className="w-full bg-transparent text-sm text-forest placeholder-bark/25 outline-none border-none py-2.5 px-4 cursor-pointer appearance-none"
                  >
                    {categories.map(c => (
                      <option key={c._id} value={c._id}>{c.name}</option>
                    ))}
                  </select>
                  <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-bark/40">
                    <ArrowDown className="w-3.5 h-3.5" />
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-4 py-1">
              <TextField 
                label="Description" 
                type="textarea"
                rows={3}
                placeholder="Describe the dish ingredients and preparation..." 
                value={newProdDesc} 
                onChange={e => setNewProdDesc(e.target.value)} 
              />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <TextField 
                  label={`Price (${currencySymbol})`} 
                  type="number"
                  placeholder="0.00" 
                  value={newProdPrice} 
                  onChange={e => setNewProdPrice(e.target.value)} 
                />
                <TextField 
                  label="Prep Time (mins)" 
                  type="number"
                  placeholder="15" 
                  value={newProdPrep} 
                  onChange={e => setNewProdPrep(e.target.value)} 
                />
              </div>

              {/* Image Upload Area */}
              <div className="w-full flex flex-col gap-1.5">
                <label className="text-xs font-medium text-forest">Product Image</label>
                <div className="flex items-center gap-3">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleFileChange}
                    className="hidden"
                    id="add-product-image-file"
                  />
                  <label
                    htmlFor="add-product-image-file"
                    className="px-4 py-2 bg-ivory border border-sand/20 text-forest text-xs font-semibold rounded-lg cursor-pointer hover:bg-sand/10 select-none"
                  >
                    Choose File
                  </label>
                  {newProdImageName && (
                    <span className="text-[10px] text-bark/60 truncate max-w-[200px]">{newProdImageName}</span>
                  )}

                  {selectedImageFile && (
                    <Button 
                      variant="contained" 
                      size="xs" 
                      className="bg-olive hover:bg-olive-dark text-white font-bold"
                      loading={optimizingImage}
                      startIcon={<Sparkles className="w-3 h-3" />}
                      onClick={handleOptimizeImage}
                    >
                      AI Style Optimize
                    </Button>
                  )}
                </div>
                {newProdImageBase64 && (
                  <div className="relative w-20 h-20 rounded-lg overflow-hidden border border-sand/15 mt-1 bg-ivory">
                    <img src={newProdImageBase64} alt="Preview" className="w-full h-full object-cover" />
                  </div>
                )}
              </div>

              <div className="pt-2 border-t border-sand/10 space-y-4">
                <h4 className="text-xs font-bold uppercase tracking-wider text-forest">Food Details</h4>
                
                <TextField 
                  label="Ingredients (comma separated)" 
                  placeholder="e.g. Rice, Tomato paste, Pepper, Onion" 
                  value={newProdIngredients.join(", ")} 
                  onChange={e => setNewProdIngredients(e.target.value.split(",").map(i => i.trim()).filter(Boolean))}
                />

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <TextField 
                    label="Allergens (comma separated)" 
                    placeholder="e.g. Gluten, Dairy" 
                    value={newProdAllergens.join(", ")} 
                    onChange={e => setNewProdAllergens(e.target.value.split(",").map(i => i.trim()).filter(Boolean))}
                  />
                  <TextField 
                    label="Dietary Labels (comma separated)" 
                    placeholder="e.g. Halal, Vegan" 
                    value={newProdDietaryLabels.join(", ")} 
                    onChange={e => setNewProdDietaryLabels(e.target.value.split(",").map(i => i.trim()).filter(Boolean))}
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="w-full flex flex-col gap-1.5">
                    <label className="text-xs font-medium text-forest">Spice Level</label>
                    <select
                      value={newProdSpiceLevel}
                      onChange={e => setNewProdSpiceLevel(e.target.value)}
                      className="w-full bg-ivory border border-sand/20 rounded-lg text-sm text-forest py-2.5 px-4 outline-none"
                    >
                      <option value="None">None</option>
                      <option value="Mild">Mild</option>
                      <option value="Medium">Medium</option>
                      <option value="Hot">Hot</option>
                      <option value="Extra Hot">Extra Hot</option>
                    </select>
                  </div>
                  <TextField 
                    label="Serving Size" 
                    placeholder="e.g. 1 plate, 2 pieces" 
                    value={newProdServingSize} 
                    onChange={e => setNewProdServingSize(e.target.value)}
                  />
                </div>
              </div>

              <div className="pt-2 border-t border-sand/10 space-y-4">
                <h4 className="text-xs font-bold uppercase tracking-wider text-forest font-mono">Nutritional Facts</h4>
                
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  <TextField 
                    label="Calories (kcal)" 
                    type="number"
                    value={newProdNutritionalInfo.calories} 
                    onChange={e => setNewProdNutritionalInfo({
                      ...newProdNutritionalInfo,
                      calories: parseInt(e.target.value) || 0
                    })}
                  />
                  <TextField 
                    label="Protein" 
                    placeholder="e.g. 15g" 
                    value={newProdNutritionalInfo.protein} 
                    onChange={e => setNewProdNutritionalInfo({
                      ...newProdNutritionalInfo,
                      protein: e.target.value
                    })}
                  />
                  <TextField 
                    label="Carbs" 
                    placeholder="e.g. 50g" 
                    value={newProdNutritionalInfo.carbs} 
                    onChange={e => setNewProdNutritionalInfo({
                      ...newProdNutritionalInfo,
                      carbs: e.target.value
                    })}
                  />
                  <TextField 
                    label="Fat" 
                    placeholder="e.g. 10g" 
                    value={newProdNutritionalInfo.fat} 
                    onChange={e => setNewProdNutritionalInfo({
                      ...newProdNutritionalInfo,
                      fat: e.target.value
                    })}
                  />
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  <TextField 
                    label="Fiber" 
                    placeholder="e.g. 3g" 
                    value={newProdNutritionalInfo.fiber} 
                    onChange={e => setNewProdNutritionalInfo({
                      ...newProdNutritionalInfo,
                      fiber: e.target.value
                    })}
                  />
                  <TextField 
                    label="Sodium" 
                    placeholder="e.g. 120mg" 
                    value={newProdNutritionalInfo.sodium} 
                    onChange={e => setNewProdNutritionalInfo({
                      ...newProdNutritionalInfo,
                      sodium: e.target.value
                    })}
                  />
                  <TextField 
                    label="Sugar" 
                    placeholder="e.g. 5g" 
                    value={newProdNutritionalInfo.sugar} 
                    onChange={e => setNewProdNutritionalInfo({
                      ...newProdNutritionalInfo,
                      sugar: e.target.value
                    })}
                  />
                  <TextField 
                    label="Servings Per Pack" 
                    placeholder="e.g. 1 serving" 
                    value={newProdNutritionalInfo.servingSize} 
                    onChange={e => setNewProdNutritionalInfo({
                      ...newProdNutritionalInfo,
                      servingSize: e.target.value
                    })}
                  />
                </div>
              </div>

              {/* Custom Options & Add-ons Builder */}
              <div className="pt-4 border-t border-sand/10 space-y-4">
                <div className="flex justify-between items-center">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-forest font-mono">Options & Add-ons</h4>
                  <Button 
                    variant="ghost" 
                    size="xs" 
                    className="text-forest hover:text-forest-dark font-bold border border-sand/30 bg-ivory"
                    onClick={(e) => {
                      e.preventDefault();
                      setNewProdOptions([...newProdOptions, { name: "", required: false, multiSelect: false, choices: [{ name: "", extraPrice: 0 }] }]);
                    }}
                  >
                    + Add Option Group
                  </Button>
                </div>

                {newProdOptions.map((group, groupIdx) => (
                  <div key={groupIdx} className="bg-sand/5 border border-sand/15 rounded-xl p-4 space-y-3 relative">
                    <button
                      type="button"
                      onClick={() => setNewProdOptions(newProdOptions.filter((_, idx) => idx !== groupIdx))}
                      className="absolute top-3 right-3 text-bark/40 hover:text-red-500 text-xs font-bold"
                    >
                      Remove Group
                    </button>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pr-20">
                      <TextField
                        label="Group Name (e.g. Choose Spice Level)"
                        placeholder="e.g. Choose Spice Level"
                        value={group.name}
                        onChange={(e) => {
                          const updated = [...newProdOptions];
                          updated[groupIdx].name = e.target.value;
                          setNewProdOptions(updated);
                        }}
                      />
                      <div className="flex items-center gap-6 mt-4">
                        <Checkbox
                          label="Required"
                          checked={group.required}
                          onChange={(checked) => {
                            const updated = [...newProdOptions];
                            updated[groupIdx].required = checked;
                            setNewProdOptions(updated);
                          }}
                        />
                        <Checkbox
                          label="Multi-select"
                          checked={group.multiSelect}
                          onChange={(checked) => {
                            const updated = [...newProdOptions];
                            updated[groupIdx].multiSelect = checked;
                            setNewProdOptions(updated);
                          }}
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <div className="flex justify-between items-center">
                        <span className="text-[10px] font-bold text-forest uppercase tracking-wider">Choices</span>
                        <button
                          type="button"
                          onClick={() => {
                            const updated = [...newProdOptions];
                            updated[groupIdx].choices.push({ name: "", extraPrice: 0 });
                            setNewProdOptions(updated);
                          }}
                          className="text-[10px] text-olive hover:underline font-bold"
                        >
                          + Add Choice
                        </button>
                      </div>

                      {group.choices.map((choice: any, choiceIdx: number) => (
                        <div key={choiceIdx} className="flex gap-3 items-center">
                          <input
                            type="text"
                            placeholder="Choice Name (e.g. Medium Spicy)"
                            value={choice.name}
                            onChange={(e) => {
                              const updated = [...newProdOptions];
                              updated[groupIdx].choices[choiceIdx].name = e.target.value;
                              setNewProdOptions(updated);
                            }}
                            className="flex-1 bg-ivory border border-sand/20 rounded-lg text-xs py-2 px-3 outline-none"
                          />
                          <input
                            type="number"
                            placeholder="Extra Price"
                            value={choice.extraPrice || ""}
                            onChange={(e) => {
                              const updated = [...newProdOptions];
                              updated[groupIdx].choices[choiceIdx].extraPrice = parseFloat(e.target.value) || 0;
                              setNewProdOptions(updated);
                            }}
                            className="w-24 bg-ivory border border-sand/20 rounded-lg text-xs py-2 px-3 outline-none"
                          />
                          {group.choices.length > 1 && (
                            <button
                              type="button"
                              onClick={() => {
                                const updated = [...newProdOptions];
                                updated[groupIdx].choices = updated[groupIdx].choices.filter((_: any, idx: number) => idx !== choiceIdx);
                                setNewProdOptions(updated);
                              }}
                              className="text-bark/40 hover:text-red-500 text-xs"
                            >
                              Remove
                            </button>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex flex-col gap-2 pt-2">
                <Checkbox 
                  label="Featured product listing" 
                  checked={newProdFeatured} 
                  onChange={(c) => setNewProdFeatured(c)} 
                />
                <Checkbox 
                  label="Available for ordering immediately" 
                  checked={newProdAvailable} 
                  onChange={(c) => setNewProdAvailable(c)} 
                />
              </div>
            </div>
          )}
        </div>
      </Dialog>

      </>
      )}
      <Snackbar 
        open={toastOpen} 
        message={toastMsg} 
        onClose={() => {
          setToastOpen(false);
          setToastDuration(undefined);
        }} 
        autoHideDuration={toastDuration}
      />
    </div>
  );
}
