"use client";

import React, { useState, useEffect } from "react";
import {
  Star, RefreshCw, Search, MessageSquare, EyeOff, Eye, Pin,
  CornerDownRight, Send, Loader2
} from "lucide-react";
import { Snackbar } from "@/components/ui/Snackbar";

interface Review {
  id: string;
  rating: number;
  customerName: string;
  comment: string;
  date: string;
  isFeatured: boolean;
  isHidden: boolean;
  replyText?: string;
}

export default function ReviewsPage() {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [activeFilter, setActiveFilter] = useState<"all" | "featured" | "hidden">("all");

  // Replying state
  const [replyTarget, setReplyTarget] = useState<string | null>(null);
  const [replyInput, setReplyInput] = useState("");

  // Toast notifications
  const [toastOpen, setToastOpen] = useState(false);
  const [toastMsg, setToastMsg] = useState("");

  const triggerToast = (msg: string) => {
    setToastMsg(msg);
    setToastOpen(true);
  };

  const fetchReviews = async () => {
    try {
      const token = localStorage.getItem("jwt_token");
      const res = await fetch("/api/reviews", {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });
      if (!res.ok) throw new Error("Failed to load reviews");
      const data = await res.json();
      const mapped = data.map((r: any) => ({
        id: r._id,
        rating: r.rating,
        customerName: r.customerName,
        comment: r.comment,
        date: new Date(r.createdAt).toLocaleDateString("en-NG", { day: "numeric", month: "short", year: "numeric" }),
        isFeatured: r.isFeatured,
        isHidden: r.isHidden,
        replyText: r.replyText,
      }));
      setReviews(mapped);
    } catch (err: any) {
      triggerToast(err.message || "Could not retrieve reviews");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReviews();
  }, []);

  // Filter reviews
  const filtered = reviews.filter(r => {
    const textMatch = r.customerName.toLowerCase().includes(search.toLowerCase()) || r.comment.toLowerCase().includes(search.toLowerCase());
    if (!textMatch) return false;
    if (activeFilter === "featured") return r.isFeatured;
    if (activeFilter === "hidden") return r.isHidden;
    return true;
  });

  // Calculate metrics
  const totalReviews = reviews.length;
  const avgRating = totalReviews > 0
    ? (reviews.reduce((acc, r) => acc + r.rating, 0) / totalReviews).toFixed(1)
    : "0.0";

  const starCounts = [0, 0, 0, 0, 0]; // index 0 = 1 star, index 4 = 5 stars
  reviews.forEach(r => {
    if (r.rating >= 1 && r.rating <= 5) {
      starCounts[r.rating - 1]++;
    }
  });

  // ──────── Actions ────────
  const handleFeatureToggle = async (id: string) => {
    try {
      const token = localStorage.getItem("jwt_token");
      const res = await fetch(`/api/reviews/${id}/feature`, {
        method: "PATCH",
        headers: {
          Authorization: `Bearer ${token}`
        }
      });
      if (!res.ok) throw new Error("Failed to toggle feature status");
      const updated = await res.json();
      setReviews(prev => prev.map(r => {
        if (r.id === id) {
          triggerToast(updated.isFeatured ? `Featured review from ${r.customerName} on your site.` : "Removed review from featured list.");
          return { ...r, isFeatured: updated.isFeatured };
        }
        return r;
      }));
    } catch (err: any) {
      triggerToast(err.message || "Failed to update review featured status");
    }
  };

  const handleHideToggle = async (id: string) => {
    try {
      const token = localStorage.getItem("jwt_token");
      const res = await fetch(`/api/reviews/${id}/hide`, {
        method: "PATCH",
        headers: {
          Authorization: `Bearer ${token}`
        }
      });
      if (!res.ok) throw new Error("Failed to toggle hide status");
      const updated = await res.json();
      setReviews(prev => prev.map(r => {
        if (r.id === id) {
          triggerToast(updated.isHidden ? `Review hidden from public view.` : "Review restored to public feed.");
          return { ...r, isHidden: updated.isHidden };
        }
        return r;
      }));
    } catch (err: any) {
      triggerToast(err.message || "Failed to update review visibility");
    }
  };

  const handleOpenReply = (id: string, currentReply?: string) => {
    setReplyTarget(id);
    setReplyInput(currentReply || "");
  };

  const handleSubmitReply = async (id: string) => {
    if (!replyInput.trim()) return;
    try {
      const token = localStorage.getItem("jwt_token");
      const res = await fetch(`/api/reviews/${id}/reply`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ replyText: replyInput })
      });
      if (!res.ok) throw new Error("Failed to save owner response");
      const updated = await res.json();
      setReviews(prev => prev.map(r => {
        if (r.id === id) {
          return { ...r, replyText: updated.replyText };
        }
        return r;
      }));
      setReplyTarget(null);
      setReplyInput("");
      triggerToast("Merchant reply updated.");
    } catch (err: any) {
      triggerToast(err.message || "Failed to submit owner reply");
    }
  };

  const renderStars = (count: number) => {
    return (
      <div className="flex gap-0.5">
        {[1, 2, 3, 4, 5].map(num => (
          <Star
            key={num}
            className={`w-3.5 h-3.5 ${num <= count ? "text-amber-500 fill-amber-500" : "text-sand/30"
              }`}
          />
        ))}
      </div>
    );
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh] text-bark/50">
        <Loader2 className="w-8 h-8 animate-spin text-olive mb-4" />
        <p className="text-sm font-semibold">Loading reviews...</p>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6 max-w-6xl mx-auto font-sans">

      {/* Top Header */}
      <div>
        <h1 className="font-serif text-2xl font-semibold text-forest">Customer Reviews</h1>
        <p className="text-xs text-bark/50">Read customer feedback, publish featured reviews on your web storefront, and address complaints.</p>
      </div>

      {/* Review Metrics Panel */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">

        {/* Avg Rating Card */}
        <div className="bg-cream border border-sand/15 rounded-2xl p-5 shadow-sm flex flex-col justify-center items-center text-center">
          <p className="text-[10px] uppercase font-bold tracking-wider text-bark/40">Average Rating</p>
          <p className="font-serif text-4xl font-bold text-forest mt-2">{avgRating}</p>
          <div className="mt-1.5">{renderStars(Math.round(parseFloat(avgRating)))}</div>
          <p className="text-[10px] text-bark/50 mt-2">Based on {totalReviews} lifetime reviews</p>
        </div>

        {/* Rating Distribution */}
        <div className="bg-cream border border-sand/15 rounded-2xl p-5 shadow-sm flex-1 md:col-span-2 space-y-2">
          <p className="text-[10px] uppercase font-bold tracking-wider text-bark/40 mb-3">Rating Distribution</p>
          {[5, 4, 3, 2, 1].map(stars => {
            const count = starCounts[stars - 1];
            const pct = totalReviews > 0 ? (count / totalReviews) * 100 : 0;
            return (
              <div key={stars} className="flex items-center gap-3 text-xs">
                <span className="w-10 font-semibold text-bark/60">{stars} Stars</span>
                <div className="flex-1 bg-sand/10 h-2 rounded-full overflow-hidden">
                  <div className="bg-amber-500 h-2 rounded-full" style={{ width: `${pct}%` }} />
                </div>
                <span className="w-6 text-right font-bold text-forest">{count}</span>
              </div>
            );
          })}
        </div>

      </div>

      {/* Controls & Filter bar */}
      <div className="flex flex-col sm:flex-row items-center gap-3">
        {/* Search */}
        <div className="relative flex-1 w-full">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-bark/30" />
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search reviews by customer name or keywords..."
            className="w-full bg-cream pl-10 pr-4 py-2.5 rounded-lg border border-sand/15 focus:border-olive outline-none transition-colors text-xs"
          />
        </div>

        {/* Active Filters */}
        <div className="flex gap-1.5 w-full sm:w-auto bg-cream border border-sand/15 p-1 rounded-lg">
          {(["all", "featured", "hidden"] as const).map(filter => (
            <button
              key={filter}
              onClick={() => setActiveFilter(filter)}
              className={`px-3 py-1.5 rounded-md text-xs font-bold uppercase tracking-wider transition-all cursor-pointer ${activeFilter === filter ? "bg-forest text-cream shadow-sm" : "text-bark/50 hover:text-forest"
                }`}
            >
              {filter}
            </button>
          ))}
        </div>
      </div>

      {/* Reviews feed */}
      <div data-tour-id="reviews-list" className="space-y-4">
        {filtered.map(r => (
          <div key={r.id} className={`bg-cream border border-sand/15 rounded-2xl p-5 shadow-sm space-y-4 transition-all relative ${r.isHidden ? "opacity-60 bg-ivory/40" : ""
            }`}>

            {/* Review Card Top Details */}
            <div className="flex justify-between items-start">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="font-bold text-forest text-sm">{r.customerName}</span>
                  <span className="text-[10px] text-bark/40 font-semibold">{r.date}</span>
                </div>
                <div>{renderStars(r.rating)}</div>
              </div>

              {/* Status Indicator Badges */}
              <div className="flex gap-1.5">
                {r.isFeatured && (
                  <span className="text-[8px] font-bold text-cream bg-olive px-2 py-0.5 rounded-full flex items-center gap-0.5 shadow-sm">
                    <Pin className="w-2.5 h-2.5 fill-cream" /> Published
                  </span>
                )}
                {r.isHidden && (
                  <span className="text-[8px] font-bold text-bark/70 bg-sand/35 px-2 py-0.5 rounded-full flex items-center gap-0.5">
                    <EyeOff className="w-2.5 h-2.5" /> Hidden
                  </span>
                )}
              </div>
            </div>

            {/* Comment */}
            <p className="text-xs text-bark/75 leading-relaxed font-medium">
              "{r.comment}"
            </p>

            {/* Merchant Reply Section */}
            {r.replyText && (
              <div className="bg-ivory/50 rounded-xl p-3 border border-sand/10 flex gap-2 items-start mt-2">
                <CornerDownRight className="w-4 h-4 text-olive mt-0.5 shrink-0" />
                <div className="space-y-1">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-forest">Store Owner Reply</p>
                  <p className="text-xs text-bark/60 font-medium italic">"{r.replyText}"</p>
                </div>
              </div>
            )}

            {/* Reply Input Form */}
            {replyTarget === r.id && (
              <div className="pt-3 border-t border-sand/10 flex gap-2 items-center">
                <input
                  type="text"
                  value={replyInput}
                  onChange={e => setReplyInput(e.target.value)}
                  placeholder="Type your reply to the customer..."
                  className="flex-1 bg-ivory text-xs border border-sand/15 rounded-lg px-3 py-2 outline-none focus:border-olive font-medium text-forest"
                  autoFocus
                />
                <button
                  onClick={() => handleSubmitReply(r.id)}
                  className="bg-forest hover:bg-forest-dark text-cream p-2 rounded-lg cursor-pointer transition-colors"
                >
                  <Send className="w-4 h-4" />
                </button>
              </div>
            )}

            {/* Action Bar */}
            <div className="flex items-center justify-between pt-3.5 border-t border-sand/10 text-[10px] font-bold uppercase tracking-wider text-bark/50">
              <div className="flex gap-3">
                <button
                  onClick={() => handleOpenReply(r.id, r.replyText)}
                  className="flex items-center gap-1 hover:text-forest cursor-pointer"
                >
                  <MessageSquare className="w-3.5 h-3.5" /> {r.replyText ? "Edit Reply" : "Reply"}
                </button>
                <button
                  onClick={() => handleFeatureToggle(r.id)}
                  className={`flex items-center gap-1 cursor-pointer ${r.isFeatured ? "text-olive" : "hover:text-forest"
                    }`}
                >
                  <Pin className="w-3.5 h-3.5" /> {r.isFeatured ? "Unpublish" : "Publish to Site"}
                </button>
              </div>

              <button
                onClick={() => handleHideToggle(r.id)}
                className={`flex items-center gap-1 cursor-pointer ${r.isHidden ? "text-terracotta" : "hover:text-forest"
                  }`}
              >
                {r.isHidden ? (
                  <>
                    <Eye className="w-3.5 h-3.5" /> Unhide Review
                  </>
                ) : (
                  <>
                    <EyeOff className="w-3.5 h-3.5" /> Hide Review
                  </>
                )}
              </button>
            </div>

          </div>
        ))}
        {filtered.length === 0 && (
          <div className="text-center py-16 text-bark/40 bg-cream rounded-xl border border-dashed border-sand/30">
            No customer reviews found matching filter.
          </div>
        )}
      </div>

      <Snackbar open={toastOpen} message={toastMsg} onClose={() => setToastOpen(false)} />
    </div>
  );
}
