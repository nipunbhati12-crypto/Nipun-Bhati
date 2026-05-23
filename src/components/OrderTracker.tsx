/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Search, MapPin, Truck, Calendar, ShoppingBag, CheckCircle2, ChevronRight, HelpCircle } from 'lucide-react';
import { Order } from '../types';

export default function OrderTracker() {
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [searchedOrder, setSearchedOrder] = useState<Order | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(false);

  // Pre-seed search hint for presentation purposes
  const handlePickPreseed = async (orderId: string) => {
    setSearchQuery(orderId);
    handleSearchTrack(undefined, orderId);
  };

  const handleSearchTrack = async (e?: React.FormEvent, customId?: string) => {
    if (e) e.preventDefault();
    const finalId = customId || searchQuery;
    if (!finalId.trim()) return;

    setLoading(true);
    setError(null);
    setSearchedOrder(null);

    try {
      const response = await fetch(`/api/orders/track/${finalId.trim()}`);
      if (!response.ok) {
        throw new Error("No active shipping orders match that code.");
      }
      const data = await response.json();
      setSearchedOrder(data);
    } catch (err: any) {
      setError(err?.message || "Order code unrecognized by postal dispatch.");
    } finally {
      setLoading(false);
    }
  };

  // Compute active highlight step indexes
  const getStepIndex = (status: Order['status']) => {
    switch (status) {
      case 'pending': return 0;
      case 'processing': return 1;
      case 'shipped': return 2;
      case 'delivered': return 3;
      default: return 0;
    }
  };

  const currentStep = searchedOrder ? getStepIndex(searchedOrder.status) : 0;

  const stepsList = [
    { label: "Order Established", desc: "Received at flagship database" },
    { label: "Garment Sourced", desc: "Sizing validated and steam-pressed" },
    { label: "Express Transit", desc: "Dispatched with courier tracking" },
    { label: "Delivered", desc: "Handover verified into wardrobe" }
  ];

  return (
    <div id="order-tracker-block" className="py-12 bg-[#faf9f6] min-h-[80vh]">
      <div className="max-w-4xl mx-auto px-4">
        
        {/* Intro */}
        <div className="text-center mb-10">
          <Truck size={32} className="mx-auto text-brand-bronze mb-3" />
          <h2 className="text-3xl font-serif font-bold text-brand-charcoal">Transit Track Inspector</h2>
          <p className="text-xs text-brand-charcoal/50 font-mono mt-1 uppercase tracking-widest">
            Courier Logistics Ecosystem
          </p>
          <p className="max-w-md mx-auto mt-3 text-sm text-brand-charcoal/60 leading-relaxed font-sans">
            Review live sourcing status, courier locations, and estimated delivery dates for any pending Urban Style orders.
          </p>
        </div>

        {/* Search Search Box Input section */}
        <div className="bg-white border border-brand-charcoal/5 p-6 rounded-sm shadow-sm mb-10">
          <form onSubmit={handleSearchTrack} className="flex gap-2">
            <div className="relative flex-1">
              <input
                id="search-tracking-id"
                type="text"
                required
                placeholder="Enter Order Code or Carrier Tracking ID (e.g. ORD-9281A)"
                value={searchQuery}
                aria-label="Order ID to track"
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-[#faf9f6] text-xs px-4 py-4 pl-11 rounded-sm border border-brand-charcoal/10 focus:border-brand-charcoal outline-none transition-colors"
              />
              <Search size={14} className="absolute left-4 top-5 text-brand-charcoal/40" />
            </div>

            <button
              id="submit-order-search"
              type="submit"
              className="px-6 py-4 bg-brand-charcoal hover:bg-black text-[#faf9f6] uppercase tracking-wider text-xs font-semibold rounded-sm transition-all cursor-pointer"
            >
              Track Order
            </button>
          </form>

          {/* Seed demonstration buttons */}
          <div className="mt-4 flex flex-wrap items-baseline gap-2 text-left justify-start">
            <span className="text-[10px] font-mono text-brand-charcoal/45 mr-1">DEMONSTRATION SAMPLE POOLS:</span>
            <button
              id="demo-seed-track-btn"
              onClick={() => handlePickPreseed('ORD-9281A')}
              className="text-[10px] font-mono font-bold text-brand-bronze hover:underline"
              type="button"
            >
              ORD-9281A (Processing)
            </button>
          </div>
        </div>

        {/* LOADING INDICATOR STATE */}
        {loading && (
          <div id="tracker-loading" className="py-20 text-center animate-pulse">
            <div className="h-6 w-6 border-2 border-brand-bronze border-t-transparent rounded-full animate-spin mx-auto mb-2" />
            <p className="text-xs font-mono text-brand-charcoal/50 uppercase">Syncing carrier satellites...</p>
          </div>
        )}

        {/* ERROR STATE VIEW */}
        {error && (
          <div id="tracker-error" className="py-8 px-6 bg-red-50 border border-red-200 text-red-700 rounded-sm text-left flex gap-3 text-xs">
            <HelpCircle size={16} className="shrink-0 mt-0.5" />
            <div>
              <span className="font-bold">Shipping Lookup Rejected:</span>
              <p className="mt-1 opacity-80">{error}</p>
              <p className="text-[10px] opacity-60 mt-2 font-mono">Verify spelling or retry after payment verification registers.</p>
            </div>
          </div>
        )}

        {/* TRACKING RESULTS CONTENT */}
        {searchedOrder && !loading && (
          <div id="tracker-results" className="bg-white border border-brand-charcoal/5 rounded-sm p-6 sm:p-8 text-left space-y-8 animate-fadeIn">
            
            {/* Top overview boxes */}
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6 border-b border-brand-charcoal/5 pb-6">
              <div>
                <span className="block text-[9px] font-mono text-brand-charcoal/40 uppercase">Assigned Transit ID</span>
                <span className="text-sm font-bold font-mono text-brand-charcoal mt-1 block">{searchedOrder.id}</span>
              </div>

              <div>
                <span className="block text-[9px] font-mono text-brand-charcoal/40 uppercase">Estimated Handover</span>
                <span className="text-sm font-bold text-brand-bronze mt-1 block">
                  {searchedOrder.status === 'delivered' ? "Completed" : "Expected in 48 Hours"}
                </span>
              </div>

              <div className="sm:col-span-2 md:col-span-1">
                <span className="block text-[9px] font-mono text-brand-charcoal/40 uppercase">Carrier Waybill</span>
                <span className="text-xs font-bold font-mono text-brand-charcoal/70 mt-1 block select-all">{searchedOrder.trackingNumber}</span>
              </div>
            </div>

            {/* HIGH-END INTERACTIVE METER TIMELINE GRAPH */}
            <div>
              <h3 className="text-xs uppercase font-mono tracking-wider font-bold text-brand-charcoal/40 mb-6">
                Transit Step Vector
              </h3>

              {/* Progress Bar Container */}
              <div className="relative">
                {/* Horizontal Track bar on Tablet/Desktop, vertical on Mobile */}
                <div className="absolute top-[18px] left-[20px] right-[20px] h-[2px] bg-brand-charcoal/5 hidden sm:block z-0" />
                
                <div className="grid grid-cols-1 sm:grid-cols-4 gap-6 relative z-10">
                  {stepsList.map((step, idx) => {
                    const active = idx <= currentStep;
                    const ongoing = idx === currentStep;

                    return (
                      <div id={`track-step-${idx}`} key={idx} className="flex sm:flex-col items-start sm:items-center text-left sm:text-center gap-4 sm:gap-0">
                        {/* Bubble */}
                        <div
                          className={`h-9 w-9 rounded-full flex items-center justify-center font-mono text-xs font-bold shrink-0 mb-2 transition-all ${
                            ongoing 
                              ? 'bg-brand-charcoal text-[#faf9f6] scale-110 shadow-lg glow ring-4 ring-brand-beige' 
                              : active 
                                ? 'bg-brand-bronze text-[#faf9f6]' 
                                : 'bg-[#faf9f6] text-brand-charcoal/30 border border-brand-charcoal/10'
                          }`}
                        >
                          {active && !ongoing ? "✓" : idx + 1}
                        </div>

                        {/* Labels block */}
                        <div>
                          <span className={`block text-xs font-bold font-serif ${active ? 'text-brand-charcoal' : 'text-brand-charcoal/40'}`}>
                            {step.label}
                          </span>
                          <p className="text-[10px] text-brand-charcoal/45 mt-0.5 leading-relaxed">{step.desc}</p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Recipients Specifications box */}
            <div className="bg-[#faf9f6] p-4 sm:p-6 rounded-sm border border-brand-charcoal/5 grid grid-cols-1 sm:grid-cols-2 gap-6 text-xs">
              <div>
                <MapPin size={15} className="text-brand-bronze mb-2" />
                <span className="block font-mono text-[9px] uppercase tracking-wider text-brand-charcoal/40 mb-1">Transit Handover Destination</span>
                <span className="font-bold text-brand-charcoal block">{searchedOrder.customerName}</span>
                <p className="text-brand-charcoal/60 mt-0.5 leading-relaxed">
                  {searchedOrder.shippingAddress.address}, <br />
                  {searchedOrder.shippingAddress.city}, {searchedOrder.shippingAddress.postalCode}, {searchedOrder.shippingAddress.country}
                </p>
              </div>

              <div>
                <ShoppingBag size={15} className="text-brand-bronze mb-2" />
                <span className="block font-mono text-[9px] uppercase tracking-wider text-brand-charcoal/40 mb-1">Garments Included</span>
                <div className="space-y-1.5 max-h-24 overflow-y-auto no-scrollbar">
                  {searchedOrder.items.map((item, idx) => (
                    <div id={`tracking-item-${idx}`} key={idx} className="flex justify-between font-mono text-[10px] text-brand-charcoal/70">
                      <span>{item.quantity}x {item.name} ({item.selectedSize})</span>
                      <span className="font-bold text-brand-charcoal">${item.price * item.quantity}</span>
                    </div>
                  ))}
                  <div className="border-t border-brand-charcoal/5 pt-1.5 flex justify-between font-mono text-[10px] font-bold text-brand-charcoal">
                    <span>Grand Paid Total:</span>
                    <span>${searchedOrder.total}</span>
                  </div>
                </div>
              </div>
            </div>

          </div>
        )}

      </div>
    </div>
  );
}
