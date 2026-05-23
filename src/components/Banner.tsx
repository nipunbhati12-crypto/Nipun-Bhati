/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Sparkles, ArrowRight } from 'lucide-react';

interface BannerProps {
  onExploreClick: () => void;
  onStylistClick: () => void;
}

export default function Banner({ onExploreClick, onStylistClick }: BannerProps) {
  return (
    <section id="hero-banner" className="relative-section relative w-full bg-black overflow-hidden py-20 sm:py-28">
      {/* Absolute high-contrast editorial back panel layout */}
      <div className="absolute inset-0 z-0">
        <img
          src="https://images.unsplash.com/photo-1445205170230-053b830c6038?q=80&w=2000&auto=format&fit=crop"
          alt="Premium collection editorial background"
          className="w-full h-full object-cover opacity-40 object-center scale-100 transform transition-transform duration-[6000ms]"
          referrerPolicy="no-referrer"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-black via-black/80 to-transparent"></div>
      </div>

      {/* Giant stylistic background number (Design style coordinate) */}
      <div className="absolute right-10 top-1/2 -translate-y-1/2 text-[180px] sm:text-[240px] font-black text-white/5 select-none pointer-events-none font-sans leading-none tracking-tighter">
        01
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl text-left">
          
          {/* Tagline */}
          <div className="inline-flex items-center gap-1.5 px-3.5 py-1.5 border border-brand-beige/25 bg-brand-beige/5 text-brand-beige rounded-none text-[10px] tracking-[0.25em] uppercase font-mono mb-8">
            <Sparkles size={11} /> Seasonal Capsule 2026
          </div>

          {/* Large Title */}
          <h1 className="text-5xl sm:text-6xl lg:text-8xl font-sans font-black text-white tracking-tighter leading-[0.95] mb-8 uppercase">
            The Geometry <br />
            <span className="font-serif italic text-brand-beige font-normal normal-case block mt-2">of Minimalism</span>
          </h1>

          {/* Subtext description */}
          <p className="text-xs sm:text-sm text-[#fdfdfb]/70 tracking-widest leading-relaxed font-sans mb-10 max-w-lg uppercase">
            Impeccable fiber weights, architectural proportions, and neutral monochrome palettes designed to redefine urban modern silhouettes. Standardized longevity over temporary fashion cycles.
          </p>

          {/* Visual Buttons Rows */}
          <div className="flex flex-col sm:flex-row gap-5">
            
            {/* Primary Action Button */}
            <button
              id="hero-explore-collection"
              onClick={onExploreClick}
              className="group flex justify-center items-center gap-2.5 px-10 py-5 bg-[#fdfdfb] hover:bg-brand-beige text-black font-bold text-[11px] uppercase tracking-[0.25em] transition-all cursor-pointer shadow-none rounded-none border border-transparent hover:border-black"
            >
              Explore Collection
              <ArrowRight size={14} className="group-hover:translate-x-1.5 transition-transform" />
            </button>

            {/* AI Call to Action Button */}
            <button
              id="hero-stylist-summon"
              onClick={onStylistClick}
              className="flex justify-center items-center gap-2 px-10 py-5 border border-[#fdfdfb]/40 hover:border-[#fdfdfb] text-[#fdfdfb] hover:bg-white/5 font-bold text-[11px] uppercase tracking-[0.25em] transition-all cursor-pointer rounded-none"
            >
              <Sparkles size={13} className="text-brand-beige" />
              Tailor with AI Stylist
            </button>
          </div>

        </div>
      </div>

      {/* Decorative Brand Margins */}
      <div className="hidden lg:block absolute right-8 bottom-8 z-10">
        <div className="text-right flex flex-col items-end">
          <span className="text-[10px] font-mono tracking-[0.3em] text-[#fdfdfb]/20 uppercase">Urban Architecture Studio</span>
          <span className="text-xs font-serif italic text-brand-beige/40">ZARA / H&M / NIKE Inspired Integrity</span>
        </div>
      </div>
    </section>
  );
}
