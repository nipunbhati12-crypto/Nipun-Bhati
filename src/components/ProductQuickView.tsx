/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { X, Heart, Star, ShoppingBag, Truck, ShieldCheck, Mail, Sparkles, MessageSquare } from 'lucide-react';
import { Product } from '../types';

interface ProductQuickViewProps {
  product: Product;
  onClose: () => void;
  onAddToCart: (product: Product, size: string, color: string) => void;
  onToggleWishlist: (product: Product) => void;
  isWishlisted: boolean;
  onReviewSubmit: (review: { user: string; rating: number; comment: string }) => void;
}

export default function ProductQuickView({
  product,
  onClose,
  onAddToCart,
  onToggleWishlist,
  isWishlisted,
  onReviewSubmit
}: ProductQuickViewProps) {
  
  const [selectedSize, setSelectedSize] = useState<string>(product.sizes[0] || "");
  const [selectedColor, setSelectedColor] = useState<string>(product.colors[0] || "");
  
  // Custom user review input state
  const [reviewUser, setReviewUser] = useState<string>('');
  const [reviewRating, setReviewRating] = useState<number>(5);
  const [reviewComment, setReviewComment] = useState<string>('');
  const [submittingReview, setSubmittingReview] = useState<boolean>(false);
  const [reviewSuccess, setReviewSuccess] = useState<boolean>(false);

  const handleReviewFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewComment.trim()) return;

    setSubmittingReview(true);
    try {
      // Direct integration to API review route
      const response = await fetch(`/api/products/${product.id}/reviews`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          user: reviewUser || "Anonymous Guest",
          rating: reviewRating,
          comment: reviewComment
        })
      });

      const data = await response.json();
      if (data.success) {
        onReviewSubmit({
          user: reviewUser || "Anonymous Guest",
          rating: reviewRating,
          comment: reviewComment
        });
        setReviewSuccess(true);
        setReviewComment('');
        setReviewUser('');
        // Alert will be bypassed but soft feedback is rendered instantly!
      }
    } catch (err) {
      console.error("Failed standard review submission:", err);
    } finally {
      setSubmittingReview(false);
    }
  };

  return (
    <div id="product-quick-view-overlay" className="fixed inset-0 z-50 overflow-y-auto bg-brand-charcoal/60 backdrop-blur-sm flex items-center justify-center p-4">
      
      {/* Container Card */}
      <div id="quick-view-modal-card" className="relative w-full max-w-5xl bg-[#faf9f6] rounded-sm shadow-2xl overflow-hidden border border-brand-charcoal/10 animate-zoomIn max-h-[92vh] overflow-y-auto">
        
        {/* Dynamic close button */}
        <button
          id="close-quickview-modal"
          onClick={onClose}
          className="absolute top-4 right-4 z-20 p-2 text-brand-charcoal hover:bg-brand-charcoal/5 rounded-full transition-colors cursor-pointer"
        >
          <X size={20} />
        </button>

        {/* Core details grid */}
        <div className="grid grid-cols-1 md:grid-cols-2">
          
          {/* Photos panel */}
          <div className="p-6 md:p-8 bg-brand-sand/30 flex flex-col justify-center border-b md:border-b-0 md:border-r border-brand-charcoal/5">
            <div className="relative aspect-[3/4] bg-brand-sand rounded overflow-hidden">
              <img
                src={product.image}
                alt={product.name}
                className="w-full h-full object-cover object-center"
                referrerPolicy="no-referrer"
              />
            </div>
            
            {/* Split specifications */}
            <div className="grid grid-cols-2 gap-4 mt-6 text-left">
              <div className="flex gap-2 items-center">
                <Truck size={15} className="text-brand-bronze shrink-0" />
                <div className="text-[10px] uppercase font-mono tracking-wider">
                  <span className="font-bold text-brand-charcoal">Express Shipping</span>
                  <p className="text-brand-charcoal/40 mt-0.5">Delivery in 2-3 Days</p>
                </div>
              </div>

              <div className="flex gap-2 items-center">
                <ShieldCheck size={15} className="text-brand-bronze shrink-0" />
                <div className="text-[10px] uppercase font-mono tracking-wider">
                  <span className="font-bold text-brand-charcoal">Impeccable Guarantee</span>
                  <p className="text-brand-charcoal/40 mt-0.5">30 Day Returns</p>
                </div>
              </div>
            </div>
          </div>

          {/* Details & specifications form panel */}
          <div className="p-6 md:p-8 flex flex-col justify-between text-left h-full overflow-y-auto">
            <div>
              <div className="flex gap-2 items-center justify-between mb-2">
                <span className="text-[10px] font-mono text-brand-bronze uppercase tracking-widest">{product.category}</span>
                <div className="flex items-center gap-1">
                  {[1, 2, 3, 4, 5].map((s) => (
                    <Star
                      key={s}
                      size={12}
                      className={s <= Math.round(product.rating) ? "fill-brand-bronze text-brand-bronze" : "text-brand-charcoal/10"}
                    />
                  ))}
                  <span className="text-xs font-mono text-brand-charcoal/50 ml-1">({product.reviews?.length || 0} reviews)</span>
                </div>
              </div>

              <h3 className="font-serif text-xl sm:text-2xl font-bold text-brand-charcoal leading-snug mb-3">
                {product.name}
              </h3>

              {/* Pricing section */}
              <div className="flex items-baseline gap-2.5 mb-6">
                <span className="text-lg font-mono font-bold text-brand-charcoal">${product.price}</span>
                {product.originalPrice && product.originalPrice > product.price && (
                  <span className="text-sm font-mono text-brand-charcoal/40 line-through">
                    ${product.originalPrice}
                  </span>
                )}
              </div>

              {/* Descriptive details */}
              <p className="text-xs text-brand-charcoal/70 leading-relaxed font-sans mb-6">
                {product.description}
              </p>

              {/* Garment custom tags bullets lists */}
              {product.details && product.details.length > 0 && (
                <div className="mb-6">
                  <span className="block text-[10px] uppercase font-mono tracking-wider font-bold text-brand-charcoal/40 mb-2">Garment Spec Grid</span>
                  <ul className="text-[11px] text-brand-charcoal/70 space-y-1 list-disc list-inside">
                    {product.details.map((d, index) => <li key={index}>{d}</li>)}
                  </ul>
                </div>
              )}

              {/* Size selection row */}
              <div className="mb-5">
                <div className="flex justify-between text-xs mb-2">
                  <span className="text-[10px] uppercase font-mono tracking-wider font-bold text-brand-charcoal/40">Select Size</span>
                  <span className="text-[10px] font-mono text-brand-bronze hover:underline cursor-pointer">Fits Matrix</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {product.sizes.map((size) => (
                    <button
                      id={`modal-size-${size}`}
                      key={size}
                      onClick={() => setSelectedSize(size)}
                      className={`text-xs px-3.5 py-2 rounded-sm border transition-all ${
                        selectedSize === size
                          ? 'bg-brand-charcoal text-[#faf9f6] border-brand-charcoal font-semibold'
                          : 'bg-white text-brand-charcoal border-brand-charcoal/15 hover:border-brand-charcoal'
                      }`}
                    >
                      {size}
                    </button>
                  ))}
                </div>
              </div>

              {/* Color selection row */}
              <div className="mb-6">
                <span className="block text-[10px] uppercase font-mono tracking-wider font-bold text-brand-charcoal/40 mb-2">Select Color</span>
                <div className="flex flex-wrap gap-2">
                  {product.colors.map((col) => (
                    <button
                      id={`modal-col-${col}`}
                      key={col}
                      onClick={() => setSelectedColor(col)}
                      className={`text-xs px-4 py-2 rounded-sm border transition-all ${
                        selectedColor === col
                          ? 'bg-brand-charcoal text-[#faf9f6] border-brand-charcoal font-semibold'
                          : 'bg-white text-brand-charcoal border-brand-charcoal/15 hover:border-brand-charcoal'
                      }`}
                    >
                      {col}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* CTA action buttons */}
            <div className="flex flex-col sm:flex-row gap-3 mt-4 pt-4 border-t border-brand-charcoal/5">
              <button
                id="modal-add-to-cart-btn"
                onClick={() => onAddToCart(product, selectedSize, selectedColor)}
                className="flex-1 flex justify-center items-center gap-2 px-8 py-4 bg-brand-charcoal hover:bg-brand-charcoal/90 text-[#faf9f6] font-medium text-xs uppercase tracking-[0.2em] rounded-sm transition-all cursor-pointer shadow-lg"
              >
                <ShoppingBag size={14} /> Add To Bag
              </button>

              <button
                id="modal-wishlist-toggle"
                onClick={() => onToggleWishlist(product)}
                className={`p-4 rounded-sm border transition-all flex items-center justify-center gap-2 text-xs uppercase tracking-wider font-semibold ${
                  isWishlisted 
                    ? 'bg-[#e74c3c]/10 text-[#e74c3c] border-[#e74c3c]' 
                    : 'bg-white text-brand-charcoal border-brand-charcoal/15 hover:border-brand-charcoal'
                }`}
              >
                <Heart size={14} className={isWishlisted ? "fill-[#e74c3c]" : ""} />
                Wishlist
              </button>
            </div>

            {/* CUSTOMER REVIEWS MODULE */}
            <div className="border-t border-brand-charcoal/5 mt-8 pt-6">
              <span className="block text-[10px] uppercase font-mono tracking-[0.15em] font-bold text-brand-charcoal/40 mb-3">Customer Experiences</span>
              
              {/* Review Listings scroll */}
              <div className="max-h-48 overflow-y-auto space-y-3 mb-6 pr-2 no-scrollbar">
                {product.reviews && product.reviews.length > 0 ? (
                  product.reviews.map((rev) => (
                    <div id={`review-${rev.id}`} key={rev.id} className="bg-white border border-brand-charcoal/5 p-3 rounded-sm leading-relaxed text-xs">
                      <div className="flex justify-between items-baseline mb-1">
                        <span className="font-bold text-brand-charcoal">{rev.user}</span>
                        <span className="text-[10px] text-brand-charcoal/40 font-mono">{rev.date}</span>
                      </div>
                      
                      <div className="flex text-brand-bronze mb-1">
                        {Array.from({ length: 5 }).map((_, idx) => (
                          <Star key={idx} size={10} className={idx < rev.rating ? "fill-brand-bronze text-brand-bronze" : "text-brand-charcoal/10"} />
                        ))}
                      </div>

                      <p className="text-brand-charcoal/70 scale-95 origin-left">{rev.comment}</p>
                    </div>
                  ))
                ) : (
                  <p className="text-xs text-brand-charcoal/40 italic">No feedback published yet. Be the first to wear and evaluate this garment.</p>
                )}
              </div>

              {/* POST CUSTOM USER REVIEW SUBMISSION FORM */}
              <div className="bg-brand-sand/40 p-4 rounded-sm border border-brand-charcoal/5">
                <span className="block text-[10px] uppercase font-mono font-bold text-brand-bronze mb-2">Publish Your Review</span>
                
                {reviewSuccess ? (
                  <div className="text-xs text-green-700 bg-green-100 p-2.5 rounded border border-green-200">
                    Thank you! Your feedback has been published and average ratings updated.
                  </div>
                ) : (
                  <form onSubmit={handleReviewFormSubmit} className="space-y-3">
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        id="review-name-input"
                        type="text"
                        placeholder="Your Name"
                        value={reviewUser}
                        onChange={(e) => setReviewUser(e.target.value)}
                        className="bg-white text-xs border border-brand-charcoal/10 p-2 outline-none rounded-sm focus:border-brand-charcoal"
                      />

                      <div className="flex items-center justify-between bg-white border border-brand-charcoal/10 p-2 rounded-sm text-xs">
                        <span className="text-[10px] text-brand-charcoal/40 font-mono">Rating:</span>
                        <div className="flex gap-0.5">
                          {[1, 2, 3, 4, 5].map((star) => (
                            <button
                              key={star}
                              type="button"
                              onClick={() => setReviewRating(star)}
                              className="text-brand-bronze"
                            >
                              <Star size={11} className={star <= reviewRating ? "fill-brand-bronze text-brand-bronze" : "text-brand-charcoal/10"} />
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>

                    <textarea
                      id="review-comment-input"
                      rows={2}
                      required
                      placeholder="Share your fitting, fiber, and style feedback with our studio..."
                      value={reviewComment}
                      onChange={(e) => setReviewComment(e.target.value)}
                      className="w-full bg-white text-xs border border-[rgba(18,18,18,0.1)] p-2 outline-none rounded-sm focus:border-brand-charcoal"
                    />

                    <button
                      id="submit-review-form"
                      type="submit"
                      disabled={submittingReview}
                      className="px-4 py-1.5 bg-brand-charcoal hover:bg-brand-charcoal/90 text-[#faf9f6] text-[10px] uppercase tracking-wider font-mono rounded-sm transition-all"
                    >
                      {submittingReview ? "Saving Review..." : "Publish Review"}
                    </button>
                  </form>
                )}
              </div>
            </div>

          </div>
        </div>

      </div>
    </div>
  );
}
