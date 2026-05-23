/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { Heart, Search, Eye, ShoppingCart, Sparkles, SlidersHorizontal, ChevronRight } from 'lucide-react';
import { Product } from '../types';

interface FeaturedProductsProps {
  products: Product[];
  onProductClick: (product: Product) => void;
  onAddToCart: (product: Product, size: string, color: string) => void;
  onToggleWishlist: (product: Product) => void;
  wishlistIds: string[];
}

export default function FeaturedProducts({
  products,
  onProductClick,
  onAddToCart,
  onToggleWishlist,
  wishlistIds
}: FeaturedProductsProps) {
  
  // Filtering states
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [selectedSize, setSelectedSize] = useState<string>('All');
  const [selectedColor, setSelectedColor] = useState<string>('All');
  const [priceRange, setPriceRange] = useState<number>(300);
  
  // Search state inside the shop
  const [searchQuery, setSearchQuery] = useState<string>('');
  
  // Advanced filter toggling (collapsible drawer style)
  const [filtersExpanded, setFiltersExpanded] = useState<boolean>(false);

  // Derive static options from current catalog products
  const categories = useMemo(() => {
    const list = new Set(products.map(p => p.category));
    return ['All', ...Array.from(list)];
  }, [products]);

  const sizes = useMemo(() => {
    const list = new Set<string>();
    products.forEach(p => p.sizes.forEach(s => list.add(s)));
    return ['All', ...Array.from(list)];
  }, [products]);

  const colors = useMemo(() => {
    const list = new Set<string>();
    products.forEach(p => p.colors.forEach(c => list.add(c)));
    return ['All', ...Array.from(list)];
  }, [products]);

  // Compute filtered items
  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      const matchCategory = selectedCategory === 'All' || p.category === selectedCategory;
      const matchSize = selectedSize === 'All' || p.sizes.includes(selectedSize);
      const matchColor = selectedColor === 'All' || p.colors.join(' ').toLowerCase().includes(selectedColor.toLowerCase());
      const matchPrice = p.price <= priceRange;
      const matchSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          p.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          p.category.toLowerCase().includes(searchQuery.toLowerCase());
      
      return matchCategory && matchSize && matchColor && matchPrice && matchSearch;
    });
  }, [products, selectedCategory, selectedSize, selectedColor, priceRange, searchQuery]);

  return (
    <div id="featured-products-container" className="py-12 bg-[#fdfdfb]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Heading */}
        <div className="flex flex-col md:flex-row justify-between items-baseline mb-8 pb-4 border-b border-brand-charcoal/10 gap-4">
          <div>
            <h2 className="text-2xl sm:text-3xl font-serif font-bold tracking-tight text-brand-charcoal">
              Seasonal Collection
            </h2>
            <p className="text-xs font-mono text-brand-bronze mt-1 uppercase tracking-wider">
              Selected works / {filteredProducts.length} items visible
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 w-full md:w-auto">
            {/* Search Input block */}
            <div className="relative flex-1 md:flex-initial">
              <input
                id="search-input-catalog"
                type="text"
                placeholder="Search catalog..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full md:w-60 bg-[#121212]/5 text-brand-charcoal placeholder-brand-charcoal/40 text-xs px-4 py-2.5 pl-9 rounded-sm border border-transparent focus:border-brand-charcoal/20 outline-none transition-colors"
              />
              <Search size={13} className="absolute left-3 top-3.5 text-brand-charcoal/40" />
            </div>

            {/* Toggle filter Drawer button */}
            <button
              id="toggle-filter-drawer"
              onClick={() => setFiltersExpanded(!filtersExpanded)}
              className={`flex items-center gap-1.5 px-4 py-2.5 rounded-sm border text-xs uppercase tracking-wider transition-all cursor-pointer ${
                filtersExpanded 
                  ? 'bg-brand-charcoal text-[#fdfdfb] border-brand-charcoal' 
                  : 'bg-white text-brand-charcoal border-brand-charcoal/15 hover:bg-brand-charcoal/5'
              }`}
            >
              <SlidersHorizontal size={13} />
              Filter Options
            </button>
          </div>
        </div>

        {/* Collapsible advanced filters drawer */}
        {filtersExpanded && (
          <div id="filters-panel" className="bg-[#f5f5dc]/40 p-6 rounded-sm border border-brand-charcoal/5 mb-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 animate-fadeIn">
            {/* Category selection */}
            <div>
              <label id="category-filter-label" className="block text-[10px] uppercase tracking-[0.15em] font-mono font-semibold text-brand-charcoal/60 mb-2.5">Category</label>
              <div className="flex flex-wrap gap-1.5">
                {categories.map((cat) => (
                  <button
                    id={`filter-cat-${cat}`}
                    key={cat}
                    onClick={() => setSelectedCategory(cat)}
                    className={`text-[11px] px-3 py-1.5 rounded-sm border transition-all ${
                      selectedCategory === cat
                        ? 'bg-brand-charcoal text-[#fdfdfb] border-brand-charcoal font-semibold'
                        : 'bg-white text-brand-charcoal border-brand-charcoal/10 hover:border-brand-charcoal/30'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            {/* Size selection */}
            <div>
              <label id="size-filter-label" className="block text-[10px] uppercase tracking-[0.15em] font-mono font-semibold text-brand-charcoal/60 mb-2.5">Size Filter</label>
              <div className="flex flex-wrap gap-1.5">
                {sizes.map((size) => (
                  <button
                    id={`filter-size-${size}`}
                    key={size}
                    onClick={() => setSelectedSize(size)}
                    className={`text-[11px] px-2.5 py-1.5 rounded-sm border transition-all ${
                      selectedSize === size
                        ? 'bg-brand-charcoal text-[#fdfdfb] border-brand-charcoal font-semibold'
                        : 'bg-white text-brand-charcoal border-brand-charcoal/10 hover:border-brand-charcoal/30'
                    }`}
                  >
                    {size}
                  </button>
                ))}
              </div>
            </div>

            {/* Color selection */}
            <div>
              <label id="color-filter-label" className="block text-[10px] uppercase tracking-[0.15em] font-mono font-semibold text-brand-charcoal/60 mb-2.5">Color Base</label>
              <div className="flex flex-wrap gap-1.5">
                {colors.map((col) => (
                  <button
                    id={`filter-col-${col}`}
                    key={col}
                    onClick={() => setSelectedColor(col)}
                    className={`text-[11px] px-2.5 py-1.5 rounded-sm border transition-all ${
                      selectedColor === col
                        ? 'bg-brand-charcoal text-[#fdfdfb] border-brand-charcoal font-semibold'
                        : 'bg-white text-brand-charcoal border-brand-charcoal/10 hover:border-brand-charcoal/30'
                    }`}
                  >
                    {col}
                  </button>
                ))}
              </div>
            </div>

            {/* Price slider */}
            <div>
              <div className="flex justify-between items-baseline mb-2">
                <label id="price-slider-label" className="block text-[10px] uppercase tracking-[0.15em] font-mono font-semibold text-brand-charcoal/60">Max Price Limit</label>
                <span className="text-xs font-mono font-bold text-brand-charcoal">${priceRange}</span>
              </div>
              <input
                id="price-range"
                type="range"
                min="40"
                max="300"
                step="5"
                value={priceRange}
                onChange={(e) => setPriceRange(Number(e.target.value))}
                className="w-full accent-brand-charcoal h-1 background-[#121212]/10 rounded-lg cursor-pointer"
              />
              <div className="flex justify-between text-[9px] font-mono text-brand-charcoal/40 mt-1">
                <span>$40</span>
                <span>$300</span>
              </div>
              
              <button
                id="reset-filters"
                onClick={() => {
                  setSelectedCategory('All');
                  setSelectedSize('All');
                  setSelectedColor('All');
                  setPriceRange(300);
                  setSearchQuery('');
                }}
                className="text-[10px] uppercase tracking-wider font-semibold font-mono text-brand-bronze hover:underline mt-4 block"
              >
                Reset All Filters
              </button>
            </div>
          </div>
        )}

        {/* Dynamic products catalog grid */}
        {filteredProducts.length === 0 ? (
          <div id="no-matching-results" className="text-center py-20 bg-white border border-brand-charcoal/5 rounded-sm">
            <SlidersHorizontal size={24} className="mx-auto text-brand-charcoal/20 mb-4" />
            <h3 className="font-serif text-lg font-bold text-brand-charcoal">No products match your criteria</h3>
            <p className="text-xs text-brand-charcoal/50 mt-1">Try relaxing your sizing, pricing, or tag filters.</p>
            <button
              id="clear-all-filters-btn"
              onClick={() => {
                setSelectedCategory('All');
                setSelectedSize('All');
                setSelectedColor('All');
                setPriceRange(300);
                setSearchQuery('');
              }}
              className="mt-4 inline-block text-xs uppercase tracking-wider bg-brand-charcoal text-[#fdfdfb] px-6 py-2.5 font-medium hover:bg-brand-charcoal/90"
            >
              Clear Filters
            </button>
          </div>
        ) : (
          <div id="shop-product-grid" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-10">
            {filteredProducts.map((product) => {
              const isWishlisted = wishlistIds.includes(product.id);
              
              return (
                <div
                  id={`product-card-${product.id}`}
                  key={product.id}
                  className="group relative flex flex-col justify-between"
                >
                  {/* Image container panel */}
                  <div className="relative aspect-[3/4] bg-[#f5f5dc]/40 overflow-hidden rounded-sm cursor-pointer border border-[#000000]/5" onClick={() => onProductClick(product)}>
                    {product.newArrival && (
                      <span className="absolute top-3 left-3 z-10 bg-brand-bronze text-[#fdfdfb] font-mono text-[9px] uppercase tracking-wider px-2 py-1 font-bold">
                        New In
                      </span>
                    )}

                    {product.originalPrice && product.originalPrice > product.price && (
                      <span className="absolute top-3 right-3 z-10 bg-[#e74c3c] text-[#fdfdfb] font-mono text-[9px] uppercase tracking-wider px-2 py-1 font-bold">
                        Sale -{Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)}%
                      </span>
                    )}

                    {/* Image display - handles transition toggle to hoverImage */}
                    <img
                      src={product.image}
                      alt={product.name}
                      className="w-full h-full object-cover object-center transform group-hover:scale-105 transition-transform duration-700 ease-in-out"
                      referrerPolicy="no-referrer"
                    />

                    {product.hoverImage && (
                      <img
                        src={product.hoverImage}
                        alt={`${product.name} alternate`}
                        className="absolute inset-0 w-full h-full object-cover object-center opacity-0 group-hover:opacity-100 transition-opacity duration-700 ease-in-out"
                        referrerPolicy="no-referrer"
                      />
                    )}

                    {/* Micro-Actions overlay overlay block */}
                    <div className="absolute inset-0 bg-[#121212]/10 opacity-0 group-hover:opacity-100 transition-opacity flex justify-center items-end p-4 gap-2">
                      <button
                        id={`btn-quick-view-${product.id}`}
                        onClick={(e) => {
                          e.stopPropagation();
                          onProductClick(product);
                        }}
                        className="bg-white text-brand-charcoal p-2.5 rounded-full hover:bg-brand-charcoal hover:text-white transition-colors shadow-md border border-brand-charcoal/5"
                        title="Quick View details"
                      >
                        <Eye size={15} />
                      </button>

                      <button
                        id={`btn-direct-cart-${product.id}`}
                        onClick={(e) => {
                          e.stopPropagation();
                          // Default to first size and color
                          onAddToCart(product, product.sizes[0], product.colors[0]);
                        }}
                        className="bg-white text-brand-charcoal p-2.5 rounded-full hover:bg-brand-charcoal hover:text-white transition-colors shadow-md border border-brand-charcoal/5"
                        title="Instant add to bag"
                      >
                        <ShoppingCart size={15} />
                      </button>
                    </div>

                    {/* Dedicated hover wishlist heart */}
                    <button
                      id={`btn-wishlist-${product.id}`}
                      onClick={(e) => {
                        e.stopPropagation();
                        onToggleWishlist(product);
                      }}
                      className="absolute top-3 right-3 z-20 bg-white/80 p-2 rounded-full hover:bg-white text-brand-charcoal hover:shadow-md transition-all cursor-pointer border border-brand-charcoal/5"
                      title={isWishlisted ? "Remove from wishlist" : "Add to wishlist"}
                    >
                      <Heart
                        size={14}
                        className={`transition-colors ${
                          isWishlisted ? 'fill-[#e74c3c] text-[#e74c3c]' : 'text-brand-charcoal'
                        }`}
                      />
                    </button>
                  </div>

                  {/* Product texts */}
                  <div className="mt-3 text-left">
                    <div className="flex justify-between items-baseline mb-1">
                      <span className="text-[10px] font-mono text-brand-charcoal/50 uppercase tracking-wider">{product.category}</span>
                      
                      {/* Interactive star reviews count indicator */}
                      <span className="text-[10px] text-brand-bronze font-mono flex items-center">
                        ★ {product.rating}
                      </span>
                    </div>

                    <h3 onClick={() => onProductClick(product)} className="font-serif text-sm font-bold text-brand-charcoal hover:text-brand-bronze truncate cursor-pointer transition-colors leading-6">
                      {product.name}
                    </h3>
                    
                    {/* Size and color micro summaries */}
                    <p className="text-[10px] font-mono text-brand-charcoal/40 truncate mt-0.5">
                      Sizes: {product.sizes.join(', ')} • {product.colors.length} Colors
                    </p>

                    <div className="flex items-center gap-2 mt-2">
                      <span className="text-xs font-mono font-bold text-brand-charcoal">
                        ${product.price}
                      </span>
                      {product.originalPrice && product.originalPrice > product.price && (
                        <span className="text-[11px] font-mono text-brand-charcoal/40 line-through">
                          ${product.originalPrice}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

      </div>
    </div>
  );
}
