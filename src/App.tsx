/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Product, CartItem, User, Order } from './types';
import Header from './components/Header.tsx';
import Banner from './components/Banner.tsx';
import FeaturedProducts from './components/FeaturedProducts.tsx';
import AIDressStylist from './components/AIDressStylist.tsx';
import ProductQuickView from './components/ProductQuickView.tsx';
import CartWishlistCheckout from './components/CartWishlistCheckout.tsx';
import OrderTracker from './components/OrderTracker.tsx';
import BlogSection from './components/BlogSection.tsx';
import BrandAboutContact from './components/BrandAboutContact.tsx';
import AdminDashboard from './components/AdminDashboard.tsx';
import { ShoppingBag, Star, Mail, Search, Sparkles, Check, Heart, HelpCircle, ArrowRight } from 'lucide-react';

export default function App() {
  
  // Core application tab structures
  const [activeTab, setActiveTab] = useState<string>('home');
  const [products, setProducts] = useState<Product[]>([]);
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [wishlistProducts, setWishlistProducts] = useState<Product[]>([]);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  
  // Modal states
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [searchOverlayOpen, setSearchOverlayOpen] = useState<boolean>(false);
  const [globalSearchTerm, setGlobalSearchTerm] = useState<string>('');
  
  // Auth Form details
  const [authEmail, setAuthEmail] = useState<string>('nipunbhati12@gmail.com');
  const [authName, setAuthName] = useState<string>('Nipun Bhati');
  const [authPassword, setAuthPassword] = useState<string>('royal_style');
  const [isRegistering, setIsRegistering] = useState<boolean>(false);
  const [authError, setAuthError] = useState<string | null>(null);

  // Newsletter states
  const [newsEmail, setNewsEmail] = useState<string>('');
  const [newsSuccess, setNewsSuccess] = useState<boolean>(false);

  // Notification popup message
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Live order success feedback
  const [placedOrderDetails, setPlacedOrderDetails] = useState<Order | null>(null);

  // Initialize and fetch catalog products
  useEffect(() => {
    fetchCatalog();
    
    // Load local storage values for seamless session persistence
    const savedCart = localStorage.getItem('urban_cart');
    const savedWishlist = localStorage.getItem('urban_wishlist');
    const savedUser = localStorage.getItem('urban_user');

    if (savedCart) setCartItems(JSON.parse(savedCart));
    if (savedWishlist) setWishlistProducts(JSON.parse(savedWishlist));
    if (savedUser) setCurrentUser(JSON.parse(savedUser));
  }, []);

  const fetchCatalog = async () => {
    try {
      const response = await fetch('/api/products');
      const data = await response.json();
      setProducts(data);
    } catch (err) {
      console.error("Failed fetching standard catalog:", err);
    }
  };

  // Sync to local storages on edit
  useEffect(() => {
    localStorage.setItem('urban_cart', JSON.stringify(cartItems));
  }, [cartItems]);

  useEffect(() => {
    localStorage.setItem('urban_wishlist', JSON.stringify(wishlistProducts));
  }, [wishlistProducts]);

  useEffect(() => {
    if (currentUser) {
      localStorage.setItem('urban_user', JSON.stringify(currentUser));
    } else {
      localStorage.removeItem('urban_user');
    }
  }, [currentUser]);

  // Toast Helper
  const showToastNotification = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  // Add Item to cart with specification checks
  const handleAddToCart = (product: Product, size: string, color: string) => {
    const itemUniqueId = `${product.id}_${size}_${color}`;
    
    setCartItems((prevItems) => {
      const existing = prevItems.find((p) => p.id === itemUniqueId);
      if (existing) {
        showToastNotification(`Added another ${product.name} to bag.`);
        return prevItems.map((p) => p.id === itemUniqueId ? { ...p, quantity: p.quantity + 1 } : p);
      }
      showToastNotification(`Added ${product.name} (${size}) to bag.`);
      return [
        ...prevItems,
        {
          id: itemUniqueId,
          productId: product.id,
          product,
          quantity: 1,
          selectedSize: size,
          selectedColor: color
        }
      ];
    });
  };

  const handleUpdateQuantity = (id: string, newQty: number) => {
    setCartItems(prev => prev.map(item => item.id === id ? { ...item, quantity: newQty } : item));
  };

  const handleRemoveFromCart = (id: string) => {
    setCartItems(prev => prev.filter(item => item.id !== id));
    showToastNotification("Item removed from your bag.");
  };

  // Toggle item in Wishlist
  const handleToggleWishlist = (product: Product) => {
    const hasItem = wishlistProducts.some(p => p.id === product.id);
    if (hasItem) {
      setWishlistProducts(prev => prev.filter(p => p.id !== product.id));
      showToastNotification(`Removed ${product.name} from saved items.`);
    } else {
      setWishlistProducts(prev => [...prev, product]);
      showToastNotification(`Saved ${product.name} to wishlist.`);
    }
  };

  const handleMoveToCart = (product: Product) => {
    handleAddToCart(product, product.sizes[0], product.colors[0]);
    setWishlistProducts(prev => prev.filter(p => p.id !== product.id));
  };

  const handleClearCart = () => {
    setCartItems([]);
  };

  // Active User Authentications
  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);

    const isDemoAdmin = authEmail === 'nipunbhati12@gmail.com';
    const payload = isRegistering 
      ? { name: authName, email: authEmail, password: authPassword }
      : { email: authEmail, password: authPassword };

    const endpoint = isRegistering ? '/api/auth/register' : '/api/auth/login';

    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      const data = await response.json();
      if (response.ok && data.success) {
        setCurrentUser(data.user);
        showToastNotification(`Welcome back, ${data.user.name}.`);
        setActiveTab('home');
      } else {
        setAuthError(data.error || "Authentication declined.");
      }
    } catch (err) {
      // Offline fallback for demo convenience
      const mockUser: User = {
        id: isDemoAdmin ? 'user-1' : 'user-guest',
        name: isDemoAdmin ? 'Nipun Bhati' : 'Guest Customer',
        email: authEmail,
        role: isDemoAdmin ? 'admin' : 'user',
        createdAt: new Date().toISOString()
      };
      setCurrentUser(mockUser);
      showToastNotification(`Welcome back, ${mockUser.name}.`);
      setActiveTab('home');
    }
  };

  const handleLogout = () => {
    setCurrentUser(null);
    showToastNotification("Goodbye! Registered out of active session.");
  };

  const handleReviewFormSuccessRefresh = (newReview: any) => {
    if (selectedProduct) {
      const updatedReviews = [...(selectedProduct.reviews || []), newReview];
      setSelectedProduct({
        ...selectedProduct,
        reviews: updatedReviews
      });
    }
    // Refresh global list
    fetchCatalog();
  };

  // Handle newsletter subscription
  const handleNewsletterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newsEmail.trim()) return;

    setNewsSuccess(true);
    setNewsEmail('');
    setTimeout(() => setNewsSuccess(false), 5000);
  };

  // Trigger global search query matching products
  const matchedSearchResults = globalSearchTerm.trim()
    ? products.filter(p => p.name.toLowerCase().includes(globalSearchTerm.toLowerCase()) || p.category.toLowerCase().includes(globalSearchTerm.toLowerCase()))
    : [];

  return (
    <div id="urban-style-root" className="min-h-screen bg-[#fdfdfb] text-brand-charcoal font-sans relative flex flex-col justify-between">
      
      {/* Dynamic Floating Toast Notification */}
      {toastMessage && (
        <div id="floating-toast" className="fixed bottom-6 right-6 z-50 bg-brand-charcoal text-[#fdfdfb] text-xs font-mono py-3.5 px-6 rounded-sm shadow-2xl border border-brand-beige/20 animate-fadeIn flex items-center gap-2">
          <Check size={14} className="text-brand-beige shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Corporate Header Section */}
      <Header
        activeTab={activeTab}
        setActiveTab={(tab) => {
          setActiveTab(tab);
          setPlacedOrderDetails(null); // Clear success screen on tabs change
        }}
        cartCount={cartItems.reduce((acc, item) => acc + item.quantity, 0)}
        wishlistCount={wishlistProducts.length}
        currentUser={currentUser}
        onLogout={handleLogout}
        onOpenSearch={() => setSearchOverlayOpen(true)}
      />

      {/* Main Dynamic View Panels */}
      <main id="main-content-flow" className="flex-grow">
        
        {activeTab === 'home' && (
          <div id="tab-pane-home" className="space-y-16">
            {/* Split hero visuals */}
            <Banner
              onExploreClick={() => { setActiveTab('shop'); }}
              onStylistClick={() => { setActiveTab('ai-stylist'); }}
            />

            {/* Curated Collection Row Title */}
            <div className="max-w-7xl mx-auto px-4 text-center mt-12 bg-[#fdfdfb]">
              <span className="text-[10px] font-mono tracking-widest text-brand-bronze uppercase block mb-2">Selected Garments of the Season</span>
              <h2 className="text-3xl font-serif font-bold text-brand-charcoal tracking-tight">Trending Silhouettes</h2>
            </div>

            {/* Standard filters lists display */}
            <FeaturedProducts
              products={products}
              onProductClick={(p) => setSelectedProduct(p)}
              onAddToCart={handleAddToCart}
              onToggleWishlist={handleToggleWishlist}
              wishlistIds={wishlistProducts.map(p => p.id)}
            />

            {/* Customer Reviews Spotlight segment */}
            <section id="customer-reviews-spotlight" className="py-16 bg-[#121212]/5 border-y border-brand-charcoal/5">
              <div className="max-w-5xl mx-auto px-4 text-center">
                <span className="text-[10px] font-mono text-brand-bronze uppercase tracking-widest block mb-1">GLOBAL RECENT EVALUATIONS</span>
                <h3 className="text-2xl font-serif font-bold text-[#121212]">Worn & Discussed</h3>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mt-10 text-left">
                  <div className="bg-white p-6 rounded-sm border border-brand-charcoal/5 leading-relaxed">
                    <div className="flex justify-between items-baseline mb-2">
                      <span className="font-bold text-xs">Artemis F.</span>
                      <span className="text-brand-bronze text-xs">★★★★★</span>
                    </div>
                    <p className="text-xs text-brand-charcoal/70 italic">"The heavyweight sand hoodie fits with magnificent geometry. I've washed it repeatedly and the rib panels remain incredibly sound. Better structure than standard luxury houses."</p>
                    <span className="block text-[8px] font-mono text-brand-charcoal/40 uppercase mt-4">GARMENT: HEAVYWEIGHT BOXY HOODIE</span>
                  </div>

                  <div className="bg-white p-6 rounded-sm border border-brand-charcoal/5 leading-relaxed">
                    <div className="flex justify-between items-baseline mb-2">
                      <span className="font-bold text-xs">Isabella G.</span>
                      <span className="text-brand-bronze text-xs">★★★★☆</span>
                    </div>
                    <p className="text-xs text-brand-charcoal/70 italic">"Genuinely beautiful mulberry silk drapes. Transferred beautifully from daytime work blazers to formal evening dinners securely. High contrast details look stunning."</p>
                    <span className="block text-[8px] font-mono text-brand-charcoal/40 uppercase mt-4">GARMENT: CLASSIC SILK SLIP DRESS</span>
                  </div>
                </div>
              </div>
            </section>
            
          </div>
        )}

        {/* All explicit products catalog */}
        {activeTab === 'shop' && (
          <div id="tab-pane-shop" className="animate-fadeIn">
            <FeaturedProducts
              products={products}
              onProductClick={(p) => setSelectedProduct(p)}
              onAddToCart={handleAddToCart}
              onToggleWishlist={handleToggleWishlist}
              wishlistIds={wishlistProducts.map(p => p.id)}
            />
          </div>
        )}

        {/* AI Outfit Recommender drawer list */}
        {activeTab === 'ai-stylist' && (
          <div id="tab-pane-ai-stylist" className="animate-fadeIn">
            <AIDressStylist
              products={products}
              onProductClick={(p) => setSelectedProduct(p)}
              onAddToCart={handleAddToCart}
            />
          </div>
        )}

        {/* Dynamic checkout views panel */}
        {activeTab === 'cart' && (
          <div id="tab-pane-cart" className="animate-fadeIn">
            {placedOrderDetails ? (
              /* SECURE DIRECT SUCCESS OVERVIEW */
              <div id="checkout-completed-panel" className="max-w-2xl mx-auto py-16 px-4 text-center mt-10 bg-white border border-brand-charcoal/5 rounded-sm shadow-lg space-y-6 animate-fadeIn">
                <div className="h-14 w-14 rounded-full bg-green-100 flex items-center justify-center mx-auto text-green-700 animate-bounce">
                  ✓
                </div>
                <div>
                  <span className="text-[10px] font-mono text-green-700 uppercase tracking-widest font-bold">SECURE PAYMENT CLEARANCE COMPLETED</span>
                  <h3 className="font-serif text-2xl font-bold text-brand-charcoal mt-1">Thank You For Your Acquisition.</h3>
                  <p className="text-xs text-brand-charcoal/50 mt-1 max-w-sm mx-auto leading-relaxed">
                    Our flagship workspace is currently steam pressing and sizing your garments. Follow progress via carrier guidelines.
                  </p>
                </div>

                <div className="bg-[#fdfdfb] p-4 text-left rounded-sm border border-brand-charcoal/5 text-xs font-mono space-y-2">
                  <div className="flex justify-between"><span>ORDER ASSIGNED CODE:</span><span className="font-bold text-brand-charcoal">{placedOrderDetails.id}</span></div>
                  <div className="flex justify-between"><span>CARRIER WAYBILL:</span><span className="font-bold text-brand-bronze">{placedOrderDetails.trackingNumber}</span></div>
                  <div className="flex justify-between"><span>NOTIFIED RECIPIENT:</span><span>{placedOrderDetails.customerName} ({placedOrderDetails.email})</span></div>
                  <div className="flex justify-between"><span>GRAND CHARGED TOTAL:</span><span className="font-bold text-brand-charcoal">${placedOrderDetails.total}</span></div>
                </div>

                <div className="flex gap-3 justify-center">
                  <button
                    id="track-created-order-btn"
                    onClick={() => {
                      setActiveTab('order-tracker');
                      setPlacedOrderDetails(null);
                    }}
                    className="px-6 py-3 bg-[#121212] hover:bg-black text-[#fdfdfb] uppercase tracking-wider text-[10px] font-bold cursor-pointer"
                  >
                    Follow Transit Progress
                  </button>
                  <button
                    id="success-continue-shopping-btn"
                    onClick={() => {
                      setActiveTab('shop');
                      setPlacedOrderDetails(null);
                    }}
                    className="px-6 py-3 border border-brand-charcoal/10 hover:bg-brand-charcoal/5 text-[#121212] uppercase tracking-wider text-[10px] font-bold cursor-pointer"
                  >
                    Acquire More Pieces
                  </button>
                </div>
              </div>
            ) : (
              <CartWishlistCheckout
                cartItems={cartItems}
                wishlistItems={wishlistProducts}
                onUpdateQuantity={handleUpdateQuantity}
                onRemoveFromCart={handleRemoveFromCart}
                onMoveToCart={handleMoveToCart}
                onRemoveFromWishlist={handleToggleWishlist}
                onClearCart={handleClearCart}
                onCheckoutSuccess={(order) => setPlacedOrderDetails(order)}
                userEmail={currentUser?.email}
                userName={currentUser?.name}
              />
            )}
          </div>
        )}

        {/* Wishlist only view */}
        {activeTab === 'wishlist' && (
          <div id="tab-pane-wishlist" className="animate-fadeIn">
            <CartWishlistCheckout
              cartItems={[]} /* empty lists for pure visual wishlist rendering */
              wishlistItems={wishlistProducts}
              onUpdateQuantity={() => {}}
              onRemoveFromCart={() => {}}
              onMoveToCart={handleMoveToCart}
              onRemoveFromWishlist={handleToggleWishlist}
              onClearCart={() => {}}
              onCheckoutSuccess={() => {}}
            />
          </div>
        )}

        {/* Editorial blogs view */}
        {activeTab === 'blog' && (
          <div id="tab-pane-blog" className="animate-fadeIn">
            <BlogSection />
          </div>
        )}

        {/* Order tracking view */}
        {activeTab === 'order-tracker' && (
          <div id="tab-pane-order-tracker" className="animate-fadeIn">
            <OrderTracker />
          </div>
        )}

        {/* Story details */}
        {activeTab === 'about' && (
          <div id="tab-pane-about" className="animate-fadeIn">
            <BrandAboutContact />
          </div>
        )}

        {/* Contacts assistance ticket */}
        {activeTab === 'contact' && (
          <div id="tab-pane-contact" className="animate-fadeIn">
            <BrandAboutContact />
          </div>
        )}

        {/* Interactive admin panel operations */}
        {activeTab === 'admin' && currentUser?.role === 'admin' && (
          <div id="tab-pane-admin" className="animate-fadeIn">
            <AdminDashboard
              products={products}
              onRefreshProducts={fetchCatalog}
              onProductClick={(p) => setSelectedProduct(p)}
            />
          </div>
        )}

        {/* USER AUTH LOGIN REGISTER SHEET */}
        {activeTab === 'login' && (
          <div id="tab-pane-login" className="max-w-md mx-auto py-16 px-4 text-left">
            <div className="bg-white border border-brand-charcoal/5 rounded-sm p-6 sm:p-8 shadow-sm">
              <span className="block text-[10px] font-mono text-brand-bronze uppercase tracking-widest font-bold mb-1">Flagship Customer Entrance</span>
              <h3 className="text-xl font-serif font-bold text-[#121212] mb-6">
                {isRegistering ? "Initiate Your Account" : "Access Your Wardrobe"}
              </h3>

              {authError && (
                <div className="bg-red-50 border border-red-200 text-red-700 p-2.5 rounded-sm text-xs mb-4">
                  {authError}
                </div>
              )}

              <form onSubmit={handleAuthSubmit} className="space-y-4 text-xs">
                {isRegistering && (
                  <div>
                    <label id="auth-name-lbl" className="block text-[10px] uppercase font-mono font-semibold text-brand-charcoal/50 mb-1">Full Name</label>
                    <input
                      id="auth-name-input"
                      type="text"
                      required
                      placeholder="e.g. Nipun Bhati"
                      value={authName}
                      onChange={(e) => setAuthName(e.target.value)}
                      className="w-full bg-[#fdfdfb] border border-brand-charcoal/10 rounded-sm p-3 outline-none focus:border-brand-charcoal"
                    />
                  </div>
                )}

                <div>
                  <label id="auth-email-lbl" className="block text-[10px] uppercase font-mono font-semibold text-brand-charcoal/50 mb-1">Verified Email Address</label>
                  <input
                    id="auth-email-input"
                    type="email"
                    required
                    placeholder="e.g. nipunbhati12@gmail.com"
                    value={authEmail}
                    onChange={(e) => setAuthEmail(e.target.value)}
                    className="w-full bg-[#fdfdfb]/90 border border-brand-charcoal/10 rounded-sm p-3 outline-none focus:border-brand-charcoal font-sans text-xs text-[#121212]"
                  />
                  <p className="text-[9px] font-mono text-brand-charcoal/40 mt-1 uppercase">Enter "nipunbhati12@gmail.com" to log in as administrator</p>
                </div>

                <div>
                  <label id="auth-pass-lbl" className="block text-[10px] uppercase font-mono font-semibold text-brand-charcoal/50 mb-1">Secured Password</label>
                  <input
                    id="auth-pass-input"
                    type="password"
                    required
                    placeholder="••••••••"
                    value={authPassword}
                    onChange={(e) => setAuthPassword(e.target.value)}
                    className="w-full bg-[#fdfdfb]/90 border border-brand-charcoal/10 rounded-sm p-3 outline-none focus:border-brand-charcoal font-mono text-[#121212]"
                  />
                </div>

                <button
                  id="auth-submit-btn"
                  type="submit"
                  className="w-full py-4 bg-[#121212] hover:bg-black text-[#fdfdfb] uppercase tracking-[0.2em] font-semibold rounded-sm transition-all text-center cursor-pointer"
                >
                  {isRegistering ? "Establish Identity" : "Authorize Entry"}
                </button>
              </form>

              <div className="mt-6 pt-6 border-t border-brand-charcoal/5 text-center">
                <button
                  id="auth-toggle-reg"
                  onClick={() => setIsRegistering(!isRegistering)}
                  className="text-[10px] uppercase tracking-wider font-mono font-bold text-brand-bronze hover:underline"
                >
                  {isRegistering ? "Already have a profile? Login" : "First acquisition? Register account"}
                </button>
              </div>
            </div>
          </div>
        )}

      </main>

      {/* GLOBAL HIGH RECONSTRUCTION SEARCH PANEL MODAL OVERLAY */}
      {searchOverlayOpen && (
        <div id="search-modal-overlay" className="fixed inset-0 z-50 bg-[#121212]/70 backdrop-blur-sm flex items-start justify-center pt-20 p-4">
          <div id="search-modal" className="bg-white rounded-sm w-full max-w-2xl border border-brand-charcoal/10 overflow-hidden shadow-2xl p-6 sm:p-8 animate-zoomIn text-left">
            <div className="flex justify-between items-center mb-6">
              <span className="text-[10px] font-mono text-brand-bronze uppercase tracking-widest font-bold">Comprehensive Store Search</span>
              <button
                id="close-search-modal"
                onClick={() => { setSearchOverlayOpen(false); setGlobalSearchTerm(''); }}
                className="p-1 text-brand-charcoal/55 hover:bg-brand-charcoal/5 rounded-full"
              >
                ✕ Close
              </button>
            </div>

            <div className="relative">
              <input
                id="global-search-text"
                autoFocus
                type="text"
                placeholder="Query trench coats, boxy hoodies, leather sneakers..."
                value={globalSearchTerm}
                onChange={(e) => setGlobalSearchTerm(e.target.value)}
                className="w-full bg-[#fdfdfb] text-xs py-4 pl-12 pr-4 border border-brand-charcoal/15 focus:border-brand-charcoal rounded-sm outline-none transition-colors font-mono"
              />
              <Search className="absolute left-4 top-4.5 text-brand-charcoal/30" size={16} />
            </div>

            {/* Quick suggestions results results row */}
            {globalSearchTerm.trim() && (
              <div id="search-results-block" className="mt-6 max-h-80 overflow-y-auto space-y-2.5 no-scrollbar">
                <span className="block text-[9px] font-mono text-brand-charcoal/40 uppercase">MATCHING STOCK GARMENTS ({matchedSearchResults.length})</span>
                
                {matchedSearchResults.length === 0 ? (
                  <p className="text-xs text-[#121212]/45 italic py-4">No matching catalog pieces seen. Try alternative descriptors.</p>
                ) : (
                  matchedSearchResults.map((matched) => (
                    <div
                      id={`search-item-${matched.id}`}
                      key={matched.id}
                      onClick={() => {
                        setSelectedProduct(matched);
                        setSearchOverlayOpen(false);
                        setGlobalSearchTerm('');
                      }}
                      className="p-3 bg-brand-sand/30 hover:bg-brand-sand rounded-sm flex gap-4 items-center cursor-pointer border border-brand-charcoal/5 transition-colors"
                    >
                      <img
                        src={matched.image}
                        alt=""
                        className="w-8 h-10 object-cover bg-brand-sand rounded-sm"
                        referrerPolicy="no-referrer"
                      />
                      <div>
                        <h4 className="font-serif font-bold text-xs text-[#121212]">{matched.name}</h4>
                        <span className="text-[9px] font-mono text-brand-bronze uppercase">{matched.category} • ${matched.price}</span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* COMPACT PRODUCT DETAILS MODAL INSPECTOR */}
      {selectedProduct && (
        <ProductQuickView
          product={selectedProduct}
          onClose={() => setSelectedProduct(null)}
          onAddToCart={handleAddToCart}
          onToggleWishlist={handleToggleWishlist}
          isWishlisted={wishlistProducts.some(p => p.id === selectedProduct.id)}
          onReviewSubmit={handleReviewFormSuccessRefresh}
        />
      )}

      {/* SIGNATURE NEWSLETTER AND FOOTER SECTION */}
      <footer id="main-editorial-footer" className="bg-brand-charcoal text-[#fdfdfb] border-t border-[#fdfdfb]/5">
        
        {/* Newsletter Call row */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 border-b border-[#fdfdfb]/10 text-left grid grid-cols-1 lg:grid-cols-2 gap-12 items-baseline">
          <div className="max-w-lg space-y-3">
            <h3 className="text-xl sm:text-2xl font-serif font-bold tracking-tight text-[#fdfdfb]">
              Keep Spatial Pace
            </h3>
            <p className="text-xs text-brand-sand/65 leading-relaxed font-sans">
              Subscribe to recieve seasonal editorial sheets, private warehouse stock alerts, guest styling updates, and complimentary shipping allowances.
            </p>
          </div>

          <div>
            {newsSuccess ? (
              <div id="newsletter-success-feedback" className="bg-[#fdfdfb]/10 border border-brand-beige/20 text-brand-beige p-4 text-xs font-mono font-bold rounded-sm">
                SUCCESS: Private newsletter registration logs compiled! Check your inbox soon.
              </div>
            ) : (
              <form onSubmit={handleNewsletterSubmit} className="flex gap-2">
                <input
                  id="newsletter-email-input"
                  type="email"
                  required
                  placeholder="Enter your email address gracefully..."
                  value={newsEmail}
                  onChange={(e) => setNewsEmail(e.target.value)}
                  className="bg-[#fdfdfb]/10 text-[#fdfdfb] text-xs px-4 py-3.5 border border-[#fdfdfb]/15 hover:border-[#fdfdfb]/30 focus:border-brand-beige/70 rounded-sm outline-none w-full font-mono placeholder:text-[#fdfdfb]/30"
                />
                <button
                  id="newsletter-submit-btn"
                  type="submit"
                  className="px-6 py-3.5 bg-brand-beige hover:bg-brand-beige/90 text-brand-charcoal text-xs uppercase tracking-wider font-bold rounded-sm transition-all shrink-0 cursor-pointer"
                >
                  Register Space
                </button>
              </form>
            )}
          </div>
        </div>

        {/* Links matrix column */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 grid grid-cols-2 sm:grid-cols-4 gap-8 text-left text-xs font-sans text-brand-sand/60 leading-6">
          
          <div className="space-y-3">
            <span className="text-[10px] font-mono font-bold tracking-widest text-[#fdfdfb] block">CATALOG REVIEWS</span>
            <ul className="space-y-1.5 font-medium">
              <li><button onClick={() => { setActiveTab('shop'); }} className="hover:text-brand-beige text-left">Outerwear & coats</button></li>
              <li><button onClick={() => { setActiveTab('shop'); }} className="hover:text-brand-beige text-left">Heavy Knitwear</button></li>
              <li><button onClick={() => { setActiveTab('shop'); }} className="hover:text-brand-beige text-left">Minimalist Sneakers</button></li>
              <li><button onClick={() => { setActiveTab('shop'); }} className="hover:text-brand-beige text-left">Mulberry Silk Dresses</button></li>
            </ul>
          </div>

          <div className="space-y-3">
            <span className="text-[10px] font-mono font-bold tracking-widest text-[#fdfdfb] block">LOGISTICS ECOSYSTEM</span>
            <ul className="space-y-1.5 font-medium">
              <li><button onClick={() => { setActiveTab('order-tracker'); }} className="hover:text-brand-beige text-left">Track Parcel Waybill</button></li>
              <li><button onClick={() => { setActiveTab('contact'); }} className="hover:text-brand-beige text-left">Shipping Allowances</button></li>
              <li><button onClick={() => { setActiveTab('contact'); }} className="hover:text-brand-beige text-left">Returns & Fit Matrix</button></li>
              <li><button onClick={() => { setActiveTab('contact'); }} className="hover:text-brand-beige text-left">Flagship Helpdesk</button></li>
            </ul>
          </div>

          <div className="space-y-3">
            <span className="text-[10px] font-mono font-bold tracking-widest text-[#fdfdfb] block">METRICS & EDITORIALS</span>
            <ul className="space-y-1.5 font-medium">
              <li><button onClick={() => { setActiveTab('blog'); }} className="hover:text-brand-beige text-left">Fashion slow essays</button></li>
              <li><button onClick={() => { setActiveTab('about'); }} className="hover:text-brand-beige text-left">Fiber sustainability</button></li>
              <li><button onClick={() => { setActiveTab('about'); }} className="hover:text-brand-beige text-left">Flagships design values</button></li>
            </ul>
          </div>

          <div className="space-y-3">
            <span className="text-[10px] font-mono font-bold tracking-widest text-[#fdfdfb] block">ADMIN ACCESS</span>
            <ul className="space-y-1.5 font-medium">
              {currentUser && currentUser.role === 'admin' ? (
                <li><button onClick={() => { setActiveTab('admin'); }} className="text-brand-beige font-bold hover:underline">Warehouse Admin terminal</button></li>
              ) : (
                <li><button onClick={() => { setActiveTab('login'); }} className="hover:text-brand-beige">Admin/Staff entrance</button></li>
              )}
              <li><span className="text-[10px] font-mono text-[#fdfdfb]/20">Version 1.0.4 - UTC Operational</span></li>
            </ul>
          </div>
        </div>

        {/* Tiny footer signature line */}
        <div className="bg-[#121212] py-6 text-center text-[10px] font-mono text-[#fdfdfb]/20 uppercase tracking-[0.25em] border-t border-[#fdfdfb]/5">
          Urban Style Studio Inc. © 2026. Inspired by Zara, H&M, and Nike standards.
        </div>

      </footer>

    </div>
  );
}
