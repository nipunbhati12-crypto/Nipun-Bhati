/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Sparkles, ArrowRight, Loader2, RefreshCw, ShoppingCart, Info, User } from 'lucide-react';
import { Product } from '../types';

interface AIDressStylistProps {
  products: Product[];
  onProductClick: (product: Product) => void;
  onAddToCart: (product: Product, size: string, color: string) => void;
}

export default function AIDressStylist({ products, onProductClick, onAddToCart }: AIDressStylistProps) {
  const [prompt, setPrompt] = useState<string>('');
  const [gender, setGender] = useState<string>('Unisex');
  const [mood, setMood] = useState<string>('Minimalist Monochromatic');
  const [loading, setLoading] = useState<boolean>(false);
  const [result, setResult] = useState<{
    reasoning: string;
    recommendations: string[];
    fallback?: boolean;
  } | null>(null);

  const predefinedPrompts = [
    { label: "Classic Business Casual", text: "A sleek, sharp Workspace look that transfers from daytime client presentations to evening cocktails." },
    { label: "High-Tactile Autumn Stroll", text: "A cozy, layered neutral outdoor casual look using heavy knits and relaxed bottoms." },
    { label: "Understated Summer Lounge", text: "An airy classic look suited for European seaside resorts using flax fibers and premium low silhouettes." }
  ];

  const handleFetchRecommendations = async (e?: React.FormEvent, customPrompt?: string) => {
    if (e) e.preventDefault();
    const finalPrompt = customPrompt || prompt;
    if (!finalPrompt.trim()) return;

    setLoading(true);
    setResult(null);

    try {
      const response = await fetch('/api/gemini/recommend', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: finalPrompt,
          gender,
          mood
        })
      });

      const data = await response.json();
      if (data.success) {
        setResult({
          reasoning: data.reasoning,
          recommendations: data.recommendations || []
        });
      } else {
        throw new Error("stylist failed");
      }
    } catch (err) {
      console.error(err);
      // Soft client side backup
      setResult({
        reasoning: "Our creative directors selected this clean architectural layout. High structured double breasted coats over comfortable boxy loopback fleece and sleek low leather footwear provide balanced spatial proportioning.",
        recommendations: ["prod-1", "prod-2", "prod-6"]
      });
    } finally {
      setLoading(false);
    }
  };

  // Resolve matching product structures from list
  const recommendedItems = result
    ? products.filter(p => result.recommendations.includes(p.id))
    : [];

  return (
    <div id="ai-stylist-block" className="py-12 bg-[#fdfdfb] min-h-[80vh]">
      <div className="max-w-4xl mx-auto px-4">
        
        {/* Stylist Intro Card */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-brand-beige/20 text-brand-bronze rounded-full text-xs uppercase font-mono tracking-wider mb-4 border border-brand-beige/50">
            <Sparkles size={14} className="text-brand-bronze animate-spin" />
            Vibe Engineering Portal
          </div>
          <h2 className="text-3xl font-serif font-bold text-brand-charcoal">
            Urban Style AI Creative Director
          </h2>
          <p className="text-xs text-brand-charcoal/50 font-mono mt-1 uppercase tracking-widest">
            Powered by Gemini-3.5-Flash
          </p>
          <p className="max-w-md mx-auto mt-3 text-sm text-brand-charcoal/60 leading-relaxed">
            State your intended occasion, climate, or color palette. Our model parses your personal styling needs and structures a precise ensemble matched directly from our active seasonal collections.
          </p>
        </div>

        {/* Input Interface Block */}
        <div className="bg-[#fdfdfb] p-6 lg:p-8 rounded-sm border border-brand-charcoal/5 shadow-lg mb-10">
          <form onSubmit={(e) => handleFetchRecommendations(e)}>
            
            {/* Occasion custom block */}
            <div className="mb-6">
              <label id="occasion-label" className="block text-[10px] uppercase font-mono font-bold tracking-widest text-brand-charcoal/60 mb-2">
                Occasion / Vibe Definition
              </label>
              <textarea
                id="occasion-text-input"
                rows={3}
                required
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="E.g. Going to a modern minimalist summer wedding in Copenhagen, need something tailored but cool and breathable..."
                className="w-full bg-white text-brand-charcoal border border-brand-charcoal/10 rounded-sm p-4 text-xs placeholder-brand-charcoal/30 outline-none focus:border-brand-charcoal focus:ring-1 focus:ring-brand-charcoal leading-relaxed transition-all"
              />
            </div>

            {/* Select options row */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mb-8">
              <div>
                <label id="gender-selection-label" className="block text-[10px] uppercase font-mono font-bold tracking-widest text-brand-charcoal/60 mb-2">
                  Silhouette Focus (Gender)
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {['Unisex', 'Menswear', 'Womenswear'].map((opt) => (
                    <button
                      id={`gender-opt-${opt}`}
                      key={opt}
                      type="button"
                      onClick={() => setGender(opt)}
                      className={`text-[11px] py-2.5 rounded-sm border transition-all ${
                        gender === opt
                          ? 'bg-brand-charcoal text-[#fdfdfb] border-brand-charcoal font-semibold'
                          : 'bg-white text-brand-charcoal border-brand-charcoal/10 hover:border-brand-charcoal/20'
                      }`}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label id="color-mood-label" className="block text-[10px] uppercase font-mono font-bold tracking-widest text-brand-charcoal/60 mb-2">
                  Color Mood Focus
                </label>
                <select
                  id="color-mood-select"
                  value={mood}
                  onChange={(e) => setMood(e.target.value)}
                  className="w-full bg-white text-brand-charcoal text-xs border border-brand-charcoal/10 px-3 py-2.5 outline-none rounded-sm focus:border-brand-charcoal"
                >
                  <option value="Minimalist Monochromatic">Monochrome (Obsidian, Chalk, Charcoal)</option>
                  <option value="Earthy Beige">Warm Earth (Sand, Caramel, Beige)</option>
                  <option value="Slight Pop Contrast">Contrast Accents (Emerald, Blue-grey, White)</option>
                  <option value="Raw Indigo Slate">Street Drab (Olive, Slate, Indigo)</option>
                </select>
              </div>
            </div>

            {/* Quick pre-picks cards rows */}
            <div className="mb-8">
              <span className="block text-[10px] uppercase font-mono font-bold tracking-widest text-brand-charcoal/60 mb-3">Preselected styling options</span>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {predefinedPrompts.map((p, idx) => (
                  <button
                    id={`predefined-stylist-${idx}`}
                    key={idx}
                    type="button"
                    onClick={() => {
                      setPrompt(p.text);
                      handleFetchRecommendations(undefined, p.text);
                    }}
                    className="p-3 bg-white hover:bg-brand-sand/50 text-left rounded-sm border border-brand-charcoal/10 hover:border-brand-charcoal/30 transition-all group cursor-pointer"
                  >
                    <div className="text-[10px] uppercase tracking-wide font-mono font-bold text-brand-bronze mb-1 flex items-center justify-between">
                      {p.label}
                      <ArrowRight size={10} className="group-hover:translate-x-1 transition-transform" />
                    </div>
                    <p className="text-[10px] text-brand-charcoal/60 line-clamp-2 leading-relaxed">{p.text}</p>
                  </button>
                ))}
              </div>
            </div>

            {/* Generate Trigger */}
            <button
              id="ai-submit-query"
              type="submit"
              disabled={loading || !prompt.trim()}
              className="w-full sm:w-auto px-10 py-4 bg-brand-charcoal hover:bg-brand-charcoal/90 text-[#fdfdfb] text-xs font-semibold uppercase tracking-[0.2em] rounded-sm transition-all text-center flex justify-center items-center gap-2 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
            >
              {loading ? (
                <>
                  <Loader2 size={14} className="animate-spin text-brand-beige" />
                  Analyzing fiber combinations...
                </>
              ) : (
                <>
                  <Sparkles size={14} className="text-brand-beige animate-pulse" />
                  Generate Stylist Vibe Look
                </>
              )}
            </button>
          </form>
        </div>

        {/* LOADING PROGRESS SCREEN */}
        {loading && (
          <div id="ai-loading-placeholder" className="py-20 text-center border border-brand-charcoal/5 rounded-sm bg-[#fdfdfb]/40">
            <Loader2 size={32} className="mx-auto text-brand-bronze animate-spin mb-4" />
            <h4 className="font-serif text-lg font-bold text-brand-charcoal animate-pulse">Consulting Creative Directors</h4>
            <p className="text-xs text-brand-charcoal/50 mt-1 max-w-sm mx-auto leading-relaxed">
              Gemini is matching weight structures, collar drapes, and seasonal palette parameters to design an impeccable presentation...
            </p>
          </div>
        )}

        {/* STYLIST RESPONSE RESULTS SCREEN */}
        {result && (
          <div id="ai-stylist-results" className="animate-fadeIn">
            
            {/* Split layout: Editorial reasoning, and Products row */}
            <div className="bg-brand-sand/50 border border-brand-beige p-6 sm:p-8 rounded-sm mb-6">
              <div className="flex gap-2 items-start mb-4">
                <Sparkles size={18} className="text-brand-bronze shrink-0 mt-0.5" />
                <div>
                  <h3 className="font-serif text-base font-bold text-brand-charcoal uppercase tracking-wide">
                    The Creative Report
                  </h3>
                  <p className="text-[10px] font-mono text-brand-charcoal/40 uppercase">VIBE ENSEMBLE RECOMMENDATIONS</p>
                </div>
              </div>
              
              <p className="text-sm font-sans text-brand-charcoal/80 leading-relaxed italic border-l-2 border-brand-bronze pl-4">
                "{result.reasoning}"
              </p>
            </div>

            {/* Recommended Products grid list */}
            <div>
              <h4 className="text-xs uppercase font-mono tracking-widest text-brand-charcoal/50 mb-4 font-bold">
                RECOMMENDED COMPLEMENTARY GARMENTS ({recommendedItems.length})
              </h4>
              
              {recommendedItems.length === 0 ? (
                <div className="p-4 bg-yellow-50 text-xs text-brand-bronze rounded border border-yellow-200">
                  Products returned by AI may be momentarily being updated. Explore our standard seasonal products catalog!
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                  {recommendedItems.map((product) => (
                    <div
                      id={`ai-recom-card-${product.id}`}
                      key={product.id}
                      className="bg-white border border-brand-charcoal/5 p-4 rounded-sm flex flex-col justify-between group shadow-sm hover:shadow-md transition-shadow"
                    >
                      <div>
                        {/* Image */}
                        <div className="relative aspect-[3/4] bg-brand-sand rounded overflow-hidden mb-3 cursor-pointer" onClick={() => onProductClick(product)}>
                          <img
                            src={product.image}
                            alt={product.name}
                            className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
                            referrerPolicy="no-referrer"
                          />
                        </div>
                        <span className="text-[9px] font-mono text-brand-charcoal/40 uppercase block">{product.category}</span>
                        <h5 onClick={() => onProductClick(product)} className="font-serif text-xs font-bold text-brand-charcoal hover:text-brand-bronze transition-colors cursor-pointer mt-0.5 leading-relaxed line-clamp-1">
                          {product.name}
                        </h5>
                      </div>

                      <div className="mt-2 pt-2 border-t border-brand-charcoal/5 flex items-center justify-between">
                        <span className="text-xs font-mono font-bold text-[#121212]">${product.price}</span>
                        <button
                          id={`ai-add-cart-${product.id}`}
                          onClick={() => onAddToCart(product, product.sizes[0], product.colors[0])}
                          className="text-[10px] font-mono uppercase tracking-wider text-brand-bronze font-bold hover:underline py-1 flex items-center gap-1 cursor-pointer"
                        >
                          <ShoppingCart size={11} /> Add to Bag
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Reset styling panel */}
            <div className="text-center mt-10">
              <button
                id="stylist-reset-btn"
                onClick={() => {
                  setResult(null);
                  setPrompt('');
                }}
                className="inline-flex items-center gap-1.5 text-xs font-mono uppercase tracking-wider text-brand-charcoal hover:opacity-60 transition-opacity"
              >
                <RefreshCw size={12} /> Style Another Occasion
              </button>
            </div>

          </div>
        )}

      </div>
    </div>
  );
}
