"use client";

import React, { useState, useEffect } from "react";
import { getCurrencySymbol } from "../../../../utils/currency";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { 
  ArrowLeft, Edit3, Trash2, Image as ImageIcon, Save,
  TrendingUp, ShoppingBag, Star, Archive, Copy, Loader2,
  Sparkles, Flame, ShieldAlert, Activity, Info
} from "lucide-react";
import { TextField } from "@/components/ui/TextField";
import { Button } from "@/components/ui/Button";
import { Checkbox } from "@/components/ui/Checkbox";
import { Snackbar } from "@/components/ui/Snackbar";

export default function ProductDetailsPage() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;
  
  // Toast notifications
  const [toastOpen, setToastOpen] = useState(false);
  const [toastMsg, setToastMsg] = useState("");
  const [toastDuration, setToastDuration] = useState<number | undefined>(undefined);

  const triggerToast = (msg: string, duration?: number) => {
    setToastMsg(msg);
    setToastOpen(true);
    setToastDuration(duration);
  };

  const [loading, setLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [product, setProduct] = useState<any>(null);
  const [categories, setCategories] = useState<any[]>([]);
  const [currencySymbol, setCurrencySymbol] = useState("$");

  // AI progress states
  const [generatingContent, setGeneratingContent] = useState(false);
  const [optimizingImage, setOptimizingImage] = useState(false);
  const [selectedImageFile, setSelectedImageFile] = useState<File | null>(null);

  // Helper: Get JWT Request Headers
  const getHeaders = () => {
    const token = typeof window !== "undefined" ? localStorage.getItem("jwt_token") : null;
    return {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${token}`,
    };
  };

  // Helper: Direct API URL for long-running AI calls (bypasses Netlify/Next.js proxy timeouts when NEXT_PUBLIC_API_URL is set)
  const getDirectApiUrl = (path: string) => {
    const publicApiUrl = process.env.NEXT_PUBLIC_API_URL?.trim().replace(/\/+$/, "");
    if (publicApiUrl) {
      return `${publicApiUrl}${path}`;
    }
    return `/api/ai-proxy?endpoint=${encodeURIComponent(path)}`;
  };

  // Helper: Image Source Resolver
  const PLACEHOLDER_IMAGE = "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='400' height='300' viewBox='0 0 24 24' fill='none' stroke='%23cccccc' stroke-width='1.5' stroke-linecap='round' stroke-linejoin='round'><rect width='24' height='24' rx='2' ry='2' fill='%23f9f9f9'/><rect x='3' y='3' width='18' height='18' rx='2' ry='2'/><circle cx='8.5' cy='8.5' r='1.5'/><polyline points='21 15 16 10 5 21'/></svg>";
  const getProductImageSrc = (img: string) => {
    if (!img) return PLACEHOLDER_IMAGE;
    if (img.startsWith("data:") || img.startsWith("http://") || img.startsWith("https://")) {
      return img;
    }
    return `https://images.unsplash.com/${img}?auto=format&fit=crop&w=600&q=80`;
  };

  // Load product and categories
  useEffect(() => {
    const curr = localStorage.getItem("my247_currency");
    setCurrencySymbol(getCurrencySymbol(curr));

    const fetchData = async () => {
      try {
        const headers = getHeaders();
        
        // Load categories to display category name or select dropdown
        const catRes = await fetch("/api/menu/categories", { headers });
        if (catRes.ok) {
          const cats = await catRes.json();
          setCategories(cats);
        }

        const res = await fetch(`/api/menu/products/${id}`, { headers });
        if (!res.ok) throw new Error("Failed to load product details");
        const data = await res.json();
        
        // Provide defaults for food-specific properties if null
        data.ingredients = data.ingredients || [];
        data.allergens = data.allergens || [];
        data.dietaryLabels = data.dietaryLabels || [];
        data.spiceLevel = data.spiceLevel || "None";
        data.servingSize = data.servingSize || "1 serving";
        data.options = data.options || [];
        data.nutritionalInfo = data.nutritionalInfo || {
          calories: 0,
          protein: "0g",
          carbs: "0g",
          fat: "0g",
          fiber: "0g",
          sodium: "0mg",
          sugar: "0g",
          servingSize: "1 serving",
        };

        // Provide default mock stats
        data.orders = data.orders || Math.floor(Math.random() * 500);
        data.revenue = data.revenue || data.orders * data.price;
        data.rating = data.rating || (4.0 + Math.random()).toFixed(1);
        
        setProduct(data);
      } catch (err: any) {
        triggerToast(err.message || "Error loading product");
      } finally {
        setLoading(false);
      }
    };
    if (id) {
      fetchData();
    }
  }, [id]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedImageFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setProduct({ ...product, img: reader.result as string });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSave = async () => {
    try {
      const res = await fetch(`/api/menu/products/${id}`, {
        method: "PUT",
        headers: getHeaders(),
        body: JSON.stringify({
          name: product.name,
          desc: product.desc,
          price: product.price,
          prep: product.prep,
          available: product.available,
          featured: product.featured,
          img: product.img,
          categoryId: product.categoryId,
          ingredients: product.ingredients,
          allergens: product.allergens,
          dietaryLabels: product.dietaryLabels,
          spiceLevel: product.spiceLevel,
          servingSize: product.servingSize,
          nutritionalInfo: product.nutritionalInfo,
          options: product.options,
        }),
      });
      if (!res.ok) {
        let errorMsg = "Failed to update product.";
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
      const updatedData = await res.json();
      
      // restore mock stats
      updatedData.orders = product.orders;
      updatedData.revenue = product.revenue;
      updatedData.rating = product.rating;
      
      setProduct(updatedData);
      setIsEditing(false);
      setSelectedImageFile(null);
      triggerToast("Product details saved successfully.");
    } catch (err: any) {
      triggerToast(err.message || "Error saving product", 0);
    }
  };

  const handleDelete = async () => {
    if(confirm("Are you sure you want to completely delete this product?")) {
      try {
        const res = await fetch(`/api/menu/products/${id}`, {
          method: "DELETE",
          headers: getHeaders(),
        });
        if (!res.ok) throw new Error("Failed to delete product");
        triggerToast(`Product "${product.name}" deleted.`);
        setTimeout(() => {
          router.push("/dashboard/menu");
        }, 500);
      } catch (err: any) {
        triggerToast(err.message || "Error deleting product");
      }
    }
  };

  const handleDuplicate = async () => {
    try {
      const res = await fetch(`/api/menu/products/${id}/duplicate`, {
        method: "POST",
        headers: getHeaders(),
      });
      if (!res.ok) throw new Error("Failed to duplicate product");
      const newProduct = await res.json();
      triggerToast(`Duplicated "${product.name}" as copy.`);
      setTimeout(() => {
        router.push(`/dashboard/menu/${newProduct._id}`);
      }, 500);
    } catch (err: any) {
      triggerToast(err.message || "Error duplicating product");
    }
  };

  const handleArchiveToggle = async () => {
    const nextVal = !product.available;
    try {
      const res = await fetch(`/api/menu/products/${id}`, {
        method: "PUT",
        headers: getHeaders(),
        body: JSON.stringify({ available: nextVal }),
      });
      if (!res.ok) throw new Error("Failed to update product");
      setProduct({ ...product, available: nextVal });
      triggerToast(nextVal ? "Product restored." : "Product archived.");
    } catch (err: any) {
      triggerToast(err.message || "Error archiving product");
    }
  };

  const handleFeatureToggle = async () => {
    const nextVal = !product.featured;
    try {
      const res = await fetch(`/api/menu/products/${id}`, {
        method: "PUT",
        headers: getHeaders(),
        body: JSON.stringify({ featured: nextVal }),
      });
      if (!res.ok) throw new Error("Failed to update product");
      setProduct({ ...product, featured: nextVal });
      triggerToast(nextVal ? "Product marked as Featured." : "Product unmarked from Featured.");
    } catch (err: any) {
      triggerToast(err.message || "Error featuring product");
    }
  };

  // AI: Generate details and filling fields
  const handleGenerateContent = async () => {
    if (!product?.name?.trim()) {
      triggerToast("Please enter a product name first before generating AI content.");
      return;
    }

    setGeneratingContent(true);
    try {
      const activeCategory = categories.find(c => c._id === product.categoryId);
      const currency = localStorage.getItem("my247_currency") || "NGN";
      
      const res = await fetch(getDirectApiUrl("/product-content-ai/generate"), {
        method: "POST",
        headers: getHeaders(),
        body: JSON.stringify({
          productName: product.name,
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
        
        // Parse prep time string to minutes
        let prepMins = 15;
        const matches = ai.prepTime?.match(/\d+/);
        if (matches) {
          prepMins = parseInt(matches[0]);
        }

        setProduct({
          ...product,
          name: ai.productName || product.name,
          desc: ai.description || product.desc,
          price: ai.possiblePrice || product.price,
          prep: prepMins,
          ingredients: ai.ingredients || [],
          allergens: ai.allergens || [],
          dietaryLabels: ai.dietaryLabels || [],
          spiceLevel: ai.spiceLevel || "None",
          servingSize: ai.servingSize || "1 serving",
          nutritionalInfo: ai.nutritionalInfo || product.nutritionalInfo,
        });

        triggerToast("AI content generated successfully! Review and click Save.");
      }
    } catch (err: any) {
      triggerToast(err.message || "Error generating AI content.");
    } finally {
      setGeneratingContent(false);
    }
  };

  // AI: Optimize product image
  const handleOptimizeImage = async () => {
    if (!selectedImageFile) {
      triggerToast("Please choose an image file first.");
      return;
    }

    setOptimizingImage(true);
    try {
      const formData = new FormData();
      formData.append("image", selectedImageFile);
      formData.append("description", product?.desc || "");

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
        setProduct({ ...product, img: result.data.optimizedImageUrl });
        setSelectedImageFile(null); // Optimized, reset file selector
        triggerToast("Food image optimized and styled by AI!");
      }
    } catch (err: any) {
      triggerToast(err.message || "Error optimizing image.");
    } finally {
      setOptimizingImage(false);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh] text-bark/50">
        <Loader2 className="w-8 h-8 animate-spin text-olive mb-4" />
        <p className="text-sm font-semibold">Loading product details...</p>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh] text-bark/50">
        <p className="text-sm font-semibold text-terracotta">Product not found.</p>
        <Link href="/dashboard/menu" className="mt-4 text-olive hover:underline">Return to Menu</Link>
      </div>
    );
  }

  const categoryName = categories.find(c => c._id === product.categoryId)?.name || "Uncategorized";

  return (
    <div className="p-6 max-w-6xl mx-auto space-y-6 font-sans">
      
      {/* Back link & Actions toolbar */}
      <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-3">
        <Link href="/dashboard/menu" className="inline-flex items-center gap-1.5 text-xs font-semibold text-bark/50 hover:text-forest transition-colors">
          <ArrowLeft className="w-4 h-4" /> Back to Menu
        </Link>
        
        <div className="flex flex-wrap gap-2">
          {!isEditing ? (
            <>
              <Button variant="outlined" size="sm" startIcon={<Edit3 className="w-3.5 h-3.5" />} onClick={() => setIsEditing(true)}>Edit Details</Button>
              <Button variant="outlined" size="sm" startIcon={<Copy className="w-3.5 h-3.5" />} onClick={handleDuplicate}>Duplicate</Button>
              <Button variant="outlined" size="sm" startIcon={<Archive className="w-3.5 h-3.5" />} onClick={handleArchiveToggle}>
                {product.available ? "Archive" : "Activate"}
              </Button>
              <Button variant="outlined" size="sm" startIcon={<Star className="w-3.5 h-3.5" />} onClick={handleFeatureToggle}>
                {product.featured ? "Unfeature" : "Feature"}
              </Button>
              <Button variant="ghost" className="text-terracotta hover:bg-terracotta/10 border-transparent font-bold" size="sm" startIcon={<Trash2 className="w-3.5 h-3.5" />} onClick={handleDelete}>Delete</Button>
            </>
          ) : (
            <>
              <Button variant="ghost" size="sm" onClick={() => setIsEditing(false)}>Cancel</Button>
              
              <Button 
                variant="outlined" 
                size="sm" 
                className="text-olive border-olive/30 hover:bg-olive/5"
                loading={generatingContent}
                startIcon={<Sparkles className="w-3.5 h-3.5" />}
                onClick={handleGenerateContent}
              >
                Generate Details with AI
              </Button>

              <Button variant="contained" size="sm" startIcon={<Save className="w-3.5 h-3.5" />} onClick={handleSave}>Save Changes</Button>
            </>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Col: Image, AI Optimize & Performance */}
        <div className="space-y-6">
          <div className="bg-cream border border-sand/15 rounded-2xl overflow-hidden shadow-sm flex flex-col">
            <div className="relative w-full h-64 bg-ivory">
              <img src={getProductImageSrc(product.img)} alt={product.name} className="w-full h-full object-cover" />
              
              {/* Badges overlay */}
              <div className="absolute top-3 left-3 flex flex-col gap-1.5">
                {!product.available && (
                  <span className="text-white font-bold uppercase tracking-wider text-[10px] bg-black/60 px-3 py-1 rounded-full flex items-center gap-1.5 backdrop-blur-[1px]">
                    <Archive className="w-3 h-3" /> Archived
                  </span>
                )}
                {product.featured && (
                  <span className="text-white font-bold uppercase tracking-wider text-[10px] bg-olive px-3 py-1 rounded-full flex items-center gap-1.5">
                    <Star className="w-3 h-3 fill-cream" /> Featured
                  </span>
                )}
              </div>

              {isEditing && (
                <>
                  <input
                    type="file"
                    accept="image/*"
                    id="edit-product-image"
                    className="hidden"
                    onChange={handleFileChange}
                  />
                  <label
                    htmlFor="edit-product-image"
                    className="absolute bottom-3 right-3 bg-white/90 hover:bg-white text-forest p-2 rounded-lg shadow-md transition-colors cursor-pointer"
                  >
                    <ImageIcon className="w-5 h-5" />
                  </label>
                </>
              )}
            </div>

            {isEditing && selectedImageFile && (
              <div className="p-3 bg-olive/5 border-t border-sand/15 flex items-center justify-between gap-2">
                <span className="text-[10px] text-bark/60 truncate font-semibold">New Image: {selectedImageFile.name}</span>
                <Button 
                  variant="contained" 
                  size="xs" 
                  className="bg-olive hover:bg-olive-dark text-white text-[10px] font-bold"
                  loading={optimizingImage}
                  startIcon={<Sparkles className="w-3 h-3" />}
                  onClick={handleOptimizeImage}
                >
                  AI Style Optimize
                </Button>
              </div>
            )}

            {!isEditing && (
              <div className="p-5">
                <span className="text-[9px] uppercase font-bold tracking-wider text-bark/40 bg-sand/10 px-2.5 py-1 rounded">{categoryName}</span>
                <h1 className="font-serif text-2xl font-bold text-forest mt-2.5 leading-tight">{product.name}</h1>
                <p className="font-serif text-xl font-bold text-olive mt-1">{currencySymbol}{product.price.toFixed(2)}</p>
              </div>
            )}
          </div>

          {/* Performance Summary (when not editing) */}
          {!isEditing && (
            <div className="bg-cream border border-sand/15 rounded-2xl p-5 shadow-sm space-y-4">
              <h2 className="text-xs uppercase font-bold tracking-wider text-forest">Performance</h2>
              <div className="space-y-3">
                <div className="flex items-center justify-between border-b border-sand/10 pb-2">
                  <div className="flex items-center gap-2 text-bark/60 text-xs font-semibold"><ShoppingBag className="w-4 h-4 text-olive" /> Total Orders</div>
                  <span className="font-bold text-forest text-sm">{product.orders}</span>
                </div>
                <div className="flex items-center justify-between border-b border-sand/10 pb-2">
                  <div className="flex items-center gap-2 text-bark/60 text-xs font-semibold"><TrendingUp className="w-4 h-4 text-olive" /> Total Revenue</div>
                  <span className="font-bold text-forest text-sm">{currencySymbol}{product.revenue.toFixed(2)}</span>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-bark/60 text-xs font-semibold"><Star className="w-4 h-4 text-amber-500" /> Avg Rating</div>
                  <span className="font-bold text-forest text-sm">{product.rating} / 5.0</span>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Right Col: Details Form / Display */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Main Info */}
          <div className="bg-cream border border-sand/15 rounded-2xl p-6 shadow-sm">
            <h2 className="text-xs uppercase font-bold tracking-wider text-forest mb-6 pb-2 border-b border-sand/10 flex items-center justify-between">
              <span>{isEditing ? "Edit Basic Information" : "Product details"}</span>
              {isEditing && (
                <span className="text-[10px] text-bark/40 font-normal normal-case">Tip: Use AI generation for quick fill</span>
              )}
            </h2>
            
            <div className="space-y-5">
              <TextField 
                label="Product Name" 
                value={product.name} 
                onChange={e => setProduct({...product, name: e.target.value})}
                disabled={!isEditing}
                className={!isEditing ? "opacity-90" : ""}
              />
              
              <TextField 
                label="Description" 
                type="textarea"
                rows={4}
                value={product.desc} 
                onChange={e => setProduct({...product, desc: e.target.value})}
                disabled={!isEditing}
                className={!isEditing ? "opacity-90" : ""}
              />
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <TextField 
                  label={`Price (${currencySymbol})`} 
                  type="number"
                  value={product.price} 
                  onChange={e => setProduct({...product, price: parseFloat(e.target.value) || 0})}
                  disabled={!isEditing}
                  startAdornment={<span className="text-bark/40 font-serif">{currencySymbol}</span>}
                />
                
                <TextField 
                  label="Preparation Time (mins)" 
                  type="number"
                  value={product.prep} 
                  onChange={e => setProduct({...product, prep: parseInt(e.target.value) || 0})}
                  disabled={!isEditing}
                  endAdornment={<span className="text-bark/40 text-xs">min</span>}
                />
              </div>

              {isEditing && (
                <div className="w-full flex flex-col gap-1.5">
                  <label className="text-xs font-medium text-forest">Category</label>
                  <div className="relative flex items-center border rounded-lg overflow-hidden border-sand/20 bg-ivory focus-within:border-olive focus-within:ring-1 focus-within:ring-olive/20">
                    <select
                      value={product.categoryId}
                      onChange={e => setProduct({...product, categoryId: e.target.value})}
                      className="w-full bg-transparent text-sm text-forest placeholder-bark/25 outline-none border-none py-2.5 px-4 cursor-pointer appearance-none"
                    >
                      {categories.map(c => (
                        <option key={c._id} value={c._id}>{c.name}</option>
                      ))}
                    </select>
                  </div>
                </div>
              )}

              {isEditing && (
                <div className="pt-4 border-t border-sand/10 flex flex-col gap-3">
                  <Checkbox 
                    label="Available for ordering" 
                    checked={product.available} 
                    onChange={(c) => setProduct({...product, available: c})}
                  />
                  <Checkbox 
                    label="Featured product listing" 
                    checked={product.featured} 
                    onChange={(c) => setProduct({...product, featured: c})}
                  />
                </div>
              )}
            </div>
          </div>

          {/* Food Details Section (Ingredients, Allergens, Dietary Labels) */}
          <div className="bg-cream border border-sand/15 rounded-2xl p-6 shadow-sm">
            <h2 className="text-xs uppercase font-bold tracking-wider text-forest mb-6 pb-2 border-b border-sand/10">
              Dietary & Ingredients
            </h2>

            {isEditing ? (
              <div className="space-y-5">
                <TextField 
                  label="Ingredients (comma separated)" 
                  type="textarea"
                  rows={2}
                  placeholder="e.g. Long grain rice, Tomato paste, Red onions, Thyme" 
                  value={product.ingredients?.join(", ") || ""} 
                  onChange={e => setProduct({
                    ...product,
                    ingredients: e.target.value.split(",").map(i => i.trim()).filter(Boolean)
                  })}
                />

                <TextField 
                  label="Allergens (comma separated)" 
                  placeholder="e.g. Gluten, Dairy, Eggs" 
                  value={product.allergens?.join(", ") || ""} 
                  onChange={e => setProduct({
                    ...product,
                    allergens: e.target.value.split(",").map(i => i.trim()).filter(Boolean)
                  })}
                />

                <TextField 
                  label="Dietary Labels (comma separated)" 
                  placeholder="e.g. Halal, Vegan, Vegetarian, Gluten-Free" 
                  value={product.dietaryLabels?.join(", ") || ""} 
                  onChange={e => setProduct({
                    ...product,
                    dietaryLabels: e.target.value.split(",").map(i => i.trim()).filter(Boolean)
                  })}
                />

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="w-full flex flex-col gap-1.5">
                    <label className="text-xs font-medium text-forest">Spice Level</label>
                    <select
                      value={product.spiceLevel}
                      onChange={e => setProduct({...product, spiceLevel: e.target.value})}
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
                    placeholder="e.g. 1 plate, 350ml, 2 pieces" 
                    value={product.servingSize} 
                    onChange={e => setProduct({...product, servingSize: e.target.value})}
                  />
                </div>
              </div>
            ) : (
              <div className="space-y-6">
                
                {/* Spice & Serving */}
                <div className="flex flex-wrap gap-6 items-center">
                  <div className="flex items-center gap-2">
                    <Flame className={`w-5 h-5 ${product.spiceLevel !== "None" ? "text-terracotta fill-terracotta" : "text-bark/30"}`} />
                    <span className="text-xs text-bark/60 font-semibold">Spice Level:</span>
                    <span className={`text-xs font-bold px-2 py-0.5 rounded ${
                      product.spiceLevel === "Hot" || product.spiceLevel === "Extra Hot" 
                        ? "bg-terracotta/10 text-terracotta" 
                        : "bg-olive/10 text-olive"
                    }`}>
                      {product.spiceLevel}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <Info className="w-5 h-5 text-olive" />
                    <span className="text-xs text-bark/60 font-semibold">Serving Size:</span>
                    <span className="text-xs font-bold text-forest">{product.servingSize}</span>
                  </div>
                </div>

                {/* Dietary Labels */}
                <div>
                  <h3 className="text-[11px] font-bold uppercase tracking-wider text-bark/40 mb-2.5">Dietary Labels</h3>
                  <div className="flex flex-wrap gap-1.5">
                    {product.dietaryLabels && product.dietaryLabels.length > 0 ? (
                      product.dietaryLabels.map((lbl: string, index: number) => (
                        <span key={index} className="text-xs font-bold bg-olive/10 text-olive border border-olive/15 px-3 py-1 rounded-full flex items-center gap-1 select-none">
                          🌱 {lbl}
                        </span>
                      ))
                    ) : (
                      <span className="text-xs text-bark/40 italic">No labels specified</span>
                    )}
                  </div>
                </div>

                {/* Ingredients */}
                <div>
                  <h3 className="text-[11px] font-bold uppercase tracking-wider text-bark/40 mb-2.5">Ingredients</h3>
                  <div className="flex flex-wrap gap-1.5">
                    {product.ingredients && product.ingredients.length > 0 ? (
                      product.ingredients.map((ing: string, index: number) => (
                        <span key={index} className="text-xs font-semibold bg-cream border border-sand/15 text-forest px-3 py-1 rounded-lg">
                          {ing}
                        </span>
                      ))
                    ) : (
                      <span className="text-xs text-bark/40 italic font-medium">No ingredients listed</span>
                    )}
                  </div>
                </div>

                {/* Allergens Warning Panel */}
                <div>
                  <h3 className="text-[11px] font-bold uppercase tracking-wider text-bark/40 mb-2.5">Allergen Information</h3>
                  {product.allergens && product.allergens.length > 0 ? (
                    <div className="bg-terracotta/5 border border-terracotta/15 rounded-xl p-3.5 flex items-start gap-3">
                      <ShieldAlert className="w-5 h-5 text-terracotta flex-shrink-0 mt-0.5" />
                      <div>
                        <h4 className="text-xs font-bold text-terracotta">Contains Allergens</h4>
                        <div className="flex flex-wrap gap-1 mt-2">
                          {product.allergens.map((alg: string, index: number) => (
                            <span key={index} className="text-[10px] font-bold bg-terracotta text-cream px-2 py-0.5 rounded-md">
                              {alg}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="bg-olive/5 border border-olive/10 rounded-xl p-3.5 flex items-center gap-2">
                      <span className="text-olive font-bold text-lg leading-none">✓</span>
                      <span className="text-xs font-bold text-olive">Allergen Free / No allergens declared.</span>
                    </div>
                  )}
                </div>

              </div>
            )}
          </div>

          {/* Custom Options & Add-ons Section */}
          <div className="bg-cream border border-sand/15 rounded-2xl p-6 shadow-sm">
            <div className="flex justify-between items-center mb-6 pb-2 border-b border-sand/10">
              <h2 className="text-xs uppercase font-bold tracking-wider text-forest">
                Custom Options & Add-ons
              </h2>
              {isEditing && (
                <Button 
                  variant="ghost" 
                  size="xs" 
                  className="text-forest hover:text-forest-dark font-bold border border-sand/30 bg-ivory"
                  onClick={() => {
                    setProduct({
                      ...product,
                      options: [...(product.options || []), { name: "", required: false, multiSelect: false, choices: [{ name: "", extraPrice: 0 }] }]
                    });
                  }}
                >
                  + Add Group
                </Button>
              )}
            </div>

            {isEditing ? (
              <div className="space-y-6">
                {(!product.options || product.options.length === 0) && (
                  <p className="text-xs text-bark/40 italic">No custom option groups configured for this product.</p>
                )}
                {product.options?.map((group: any, groupIdx: number) => (
                  <div key={groupIdx} className="bg-sand/5 border border-sand/15 rounded-xl p-4 space-y-3 relative">
                    <button
                      type="button"
                      onClick={() => {
                        setProduct({
                          ...product,
                          options: product.options.filter((_: any, idx: number) => idx !== groupIdx)
                        });
                      }}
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
                          const updated = [...product.options];
                          updated[groupIdx].name = e.target.value;
                          setProduct({ ...product, options: updated });
                        }}
                      />
                      <div className="flex items-center gap-6 mt-4">
                        <Checkbox
                          label="Required"
                          checked={group.required}
                          onChange={(checked) => {
                            const updated = [...product.options];
                            updated[groupIdx].required = checked;
                            setProduct({ ...product, options: updated });
                          }}
                        />
                        <Checkbox
                          label="Multi-select"
                          checked={group.multiSelect}
                          onChange={(checked) => {
                            const updated = [...product.options];
                            updated[groupIdx].multiSelect = checked;
                            setProduct({ ...product, options: updated });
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
                            const updated = [...product.options];
                            updated[groupIdx].choices.push({ name: "", extraPrice: 0 });
                            setProduct({ ...product, options: updated });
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
                              const updated = [...product.options];
                              updated[groupIdx].choices[choiceIdx].name = e.target.value;
                              setProduct({ ...product, options: updated });
                            }}
                            className="flex-1 bg-ivory border border-sand/20 rounded-lg text-xs py-2 px-3 outline-none"
                          />
                          <input
                            type="number"
                            placeholder="Extra Price"
                            value={choice.extraPrice || ""}
                            onChange={(e) => {
                              const updated = [...product.options];
                              updated[groupIdx].choices[choiceIdx].extraPrice = parseFloat(e.target.value) || 0;
                              setProduct({ ...product, options: updated });
                            }}
                            className="w-24 bg-ivory border border-sand/20 rounded-lg text-xs py-2 px-3 outline-none"
                          />
                          {group.choices.length > 1 && (
                            <button
                              type="button"
                              onClick={() => {
                                const updated = [...product.options];
                                updated[groupIdx].choices = updated[groupIdx].choices.filter((_: any, idx: number) => idx !== choiceIdx);
                                setProduct({ ...product, options: updated });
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
            ) : (
              <div className="space-y-4">
                {(!product.options || product.options.length === 0) && (
                  <p className="text-xs text-bark/40 italic">No custom option groups configured for this product.</p>
                )}
                {product.options?.map((group: any, groupIdx: number) => (
                  <div key={groupIdx} className="border-b border-sand/10 pb-4 last:border-0 last:pb-0 font-sans">
                    <div className="flex justify-between items-baseline mb-2">
                      <h4 className="text-xs font-bold text-forest uppercase tracking-wider">{group.name}</h4>
                      <span className="text-[10px] uppercase font-bold text-bark/40">
                        {group.required ? "Required" : "Optional"} • {group.multiSelect ? "Multi-select" : "Single-select"}
                      </span>
                    </div>
                    <div className="grid grid-cols-2 gap-2 pl-4">
                      {group.choices.map((choice: any, choiceIdx: number) => (
                        <div key={choiceIdx} className="flex justify-between items-center text-xs text-bark/70">
                          <span>{choice.name}</span>
                          {choice.extraPrice > 0 && (
                            <span className="font-extrabold text-olive">+{currencySymbol}{choice.extraPrice.toFixed(2)}</span>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Nutrition Facts Label */}
          <div className="bg-cream border border-sand/15 rounded-2xl p-6 shadow-sm">
            <h2 className="text-xs uppercase font-bold tracking-wider text-forest mb-6 pb-2 border-b border-sand/10">
              Nutritional facts
            </h2>

            {isEditing ? (
              <div className="space-y-4">
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  <TextField 
                    label="Calories (kcal)" 
                    type="number"
                    value={product.nutritionalInfo?.calories || 0} 
                    onChange={e => setProduct({
                      ...product,
                      nutritionalInfo: {
                        ...product.nutritionalInfo,
                        calories: parseInt(e.target.value) || 0
                      }
                    })}
                  />
                  <TextField 
                    label="Protein" 
                    placeholder="e.g. 15g" 
                    value={product.nutritionalInfo?.protein || ""} 
                    onChange={e => setProduct({
                      ...product,
                      nutritionalInfo: {
                        ...product.nutritionalInfo,
                        protein: e.target.value
                      }
                    })}
                  />
                  <TextField 
                    label="Carbohydrates" 
                    placeholder="e.g. 50g" 
                    value={product.nutritionalInfo?.carbs || ""} 
                    onChange={e => setProduct({
                      ...product,
                      nutritionalInfo: {
                        ...product.nutritionalInfo,
                        carbs: e.target.value
                      }
                    })}
                  />
                  <TextField 
                    label="Fat" 
                    placeholder="e.g. 12g" 
                    value={product.nutritionalInfo?.fat || ""} 
                    onChange={e => setProduct({
                      ...product,
                      nutritionalInfo: {
                        ...product.nutritionalInfo,
                        fat: e.target.value
                      }
                    })}
                  />
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  <TextField 
                    label="Fiber" 
                    placeholder="e.g. 4g" 
                    value={product.nutritionalInfo?.fiber || ""} 
                    onChange={e => setProduct({
                      ...product,
                      nutritionalInfo: {
                        ...product.nutritionalInfo,
                        fiber: e.target.value
                      }
                    })}
                  />
                  <TextField 
                    label="Sodium" 
                    placeholder="e.g. 240mg" 
                    value={product.nutritionalInfo?.sodium || ""} 
                    onChange={e => setProduct({
                      ...product,
                      nutritionalInfo: {
                        ...product.nutritionalInfo,
                        sodium: e.target.value
                      }
                    })}
                  />
                  <TextField 
                    label="Sugar" 
                    placeholder="e.g. 8g" 
                    value={product.nutritionalInfo?.sugar || ""} 
                    onChange={e => setProduct({
                      ...product,
                      nutritionalInfo: {
                        ...product.nutritionalInfo,
                        sugar: e.target.value
                      }
                    })}
                  />
                  <TextField 
                    label="Servings Per Pack" 
                    placeholder="e.g. 1 serving" 
                    value={product.nutritionalInfo?.servingSize || ""} 
                    onChange={e => setProduct({
                      ...product,
                      nutritionalInfo: {
                        ...product.nutritionalInfo,
                        servingSize: e.target.value
                      }
                    })}
                  />
                </div>
              </div>
            ) : (
              <div className="flex justify-center">
                
                {/* Premium authentic style Nutrition facts label */}
                <div className="w-full max-w-sm border-4 border-forest p-4 bg-cream font-mono text-xs text-forest select-none">
                  <h3 className="font-serif text-3xl font-extrabold text-center uppercase tracking-tight leading-none border-b-8 border-forest pb-1">Nutrition Facts</h3>
                  <div className="flex justify-between border-b border-forest py-1">
                    <span>Serving Size</span>
                    <span className="font-bold">{product.nutritionalInfo?.servingSize || product.servingSize}</span>
                  </div>
                  
                  <div className="flex justify-between items-end border-b-4 border-forest py-1.5 font-bold text-lg leading-none">
                    <span>Amount Per Serving</span>
                  </div>

                  <div className="flex justify-between items-end border-b-2 border-forest py-1 font-extrabold text-xl leading-none">
                    <span>Calories</span>
                    <span>{product.nutritionalInfo?.calories || 0}</span>
                  </div>

                  <div className="flex justify-between border-b border-forest py-1 font-bold">
                    <span>Total Fat</span>
                    <span>{product.nutritionalInfo?.fat || "0g"}</span>
                  </div>

                  <div className="flex justify-between border-b border-forest py-1 pl-4 font-normal text-bark/75">
                    <span>Sugar</span>
                    <span>{product.nutritionalInfo?.sugar || "0g"}</span>
                  </div>

                  <div className="flex justify-between border-b border-forest py-1 font-bold">
                    <span>Sodium</span>
                    <span>{product.nutritionalInfo?.sodium || "0mg"}</span>
                  </div>

                  <div className="flex justify-between border-b border-forest py-1 font-bold">
                    <span>Total Carbohydrates</span>
                    <span>{product.nutritionalInfo?.carbs || "0g"}</span>
                  </div>

                  <div className="flex justify-between border-b border-forest py-1 pl-4 font-normal text-bark/75 font-bold">
                    <span>Dietary Fiber</span>
                    <span>{product.nutritionalInfo?.fiber || "0g"}</span>
                  </div>

                  <div className="flex justify-between border-b-8 border-forest py-1 font-bold">
                    <span>Protein</span>
                    <span>{product.nutritionalInfo?.protein || "0g"}</span>
                  </div>

                  <p className="text-[9px] leading-relaxed text-bark/50 mt-2 font-sans font-medium italic">
                    * Percent Daily Values are based on a 2,000 calorie diet. Your daily values may be higher or lower depending on your calorie needs.
                  </p>
                </div>

              </div>
            )}
          </div>

        </div>

      </div>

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
