/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { ShoppingBag, Trash2, Heart, ShieldCheck, CreditCard, ArrowRight, MapPin, Loader2, Info } from 'lucide-react';
import { CartItem, Product, Order } from '../types';

interface CartWishlistCheckoutProps {
  cartItems: CartItem[];
  wishlistItems: Product[];
  onUpdateQuantity: (id: string, q: number) => void;
  onRemoveFromCart: (id: string) => void;
  onMoveToCart: (product: Product) => void;
  onRemoveFromWishlist: (product: Product) => void;
  onClearCart: () => void;
  onCheckoutSuccess: (order: Order) => void;
  userEmail?: string;
  userName?: string;
}

export default function CartWishlistCheckout({
  cartItems,
  wishlistItems,
  onUpdateQuantity,
  onRemoveFromCart,
  onMoveToCart,
  onRemoveFromWishlist,
  onClearCart,
  onCheckoutSuccess,
  userEmail = "",
  userName = ""
}: CartWishlistCheckoutProps) {
  
  // Checkout view toggle
  const [isCheckingOut, setIsCheckingOut] = useState<boolean>(false);
  
  // Checkout inputs
  const [shippingAddress, setShippingAddress] = useState({
    name: userName || '',
    email: userEmail || '',
    address: '476 Broadway, Penthouse D',
    city: 'New York',
    postalCode: '10013',
    country: 'United States'
  });

  // Credit Card inputs
  const [payment, setPayment] = useState({
    cardholder: userName || '',
    number: '4242 •••• •••• 4242',
    expiry: '12/29',
    cvv: '321'
  });

  // Processing animations
  const [processing, setProcessing] = useState<boolean>(false);

  // Compute values
  const subtotal = cartItems.reduce((acc, item) => acc + (item.product.price * item.quantity), 0);
  const shippingFee = subtotal > 150 ? 0 : 15;
  const total = subtotal + shippingFee;

  const handleCheckoutSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (cartItems.length === 0) return;

    setProcessing(true);
    
    try {
      // Simulate credit card merchant processing latency for true premium feeling
      await new Promise(resolve => setTimeout(resolve, 2500));

      const payload = {
        customerName: shippingAddress.name || "John Doe",
        email: shippingAddress.email || "guest@example.com",
        shippingAddress: {
          address: shippingAddress.address,
          city: shippingAddress.city,
          postalCode: shippingAddress.postalCode,
          country: shippingAddress.country
        },
        paymentMethod: `Simulated Visa ending in ${payment.number.slice(-4) || '4242'}`,
        items: cartItems.map(item => ({
          productId: item.productId,
          name: item.product.name,
          price: item.product.price,
          quantity: item.quantity,
          selectedSize: item.selectedSize,
          selectedColor: item.selectedColor,
          image: item.product.image
        })),
        subtotal,
        shippingFee,
        total
      };

      const response = await fetch('/api/orders/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      const data = await response.json();
      if (data.success) {
        onCheckoutSuccess(data.order);
        onClearCart();
      } else {
        throw new Error("checkout rejected");
      }
    } catch (err) {
      console.error(err);
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div id="cart-wishlist-checkout-page" className="py-12 bg-[#faf9f6] min-h-[80vh]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Page Titles */}
        <div className="border-b border-brand-charcoal/10 pb-4 mb-8 text-left">
          <h2 className="text-2xl sm:text-3xl font-serif font-bold tracking-tight text-brand-charcoal">
            Your Selection Bag
          </h2>
          <p className="text-xs font-mono text-brand-bronze uppercase tracking-widest mt-1">
            Standard checkout / secure payment pipeline
          </p>
        </div>

        {cartItems.length === 0 ? (
          /* Empty Selection State */
          <div id="cart-empty-placeholder" className="text-center py-20 bg-white border border-brand-charcoal/5 rounded-sm">
            <ShoppingBag size={32} className="mx-auto text-brand-charcoal/20 mb-4" />
            <h3 className="font-serif text-lg font-bold text-brand-charcoal">Your bag is currently empty</h3>
            <p className="text-xs text-brand-charcoal/50 mt-1">Explore our winter-ready blazers, trench coats, and sneakers to construct your capsule.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            
            {/* LEFT HAND SIDE: Cart List or Checkout Form info Inputs */}
            <div className="lg:col-span-8 space-y-6">
              
              {!isCheckingOut ? (
                /* SHOPPING SELECTION PIECES LIST */
                <div id="cart-items-collection" className="bg-white border border-brand-charcoal/5 rounded-sm p-4 sm:p-6 space-y-6">
                  <h3 className="text-xs uppercase font-mono tracking-widest text-brand-charcoal/40 mb-4 font-bold text-left">
                    Garment Pieces Review ({cartItems.length})
                  </h3>
                  
                  {cartItems.map((item) => (
                    <div
                      id={`cart-item-${item.id}`}
                      key={item.id}
                      className="flex flex-col sm:flex-row justify-between items-start sm:items-center py-4 border-b border-brand-charcoal/5 last:border-b-0 gap-4"
                    >
                      <div className="flex gap-4 items-center">
                        <img
                          src={item.product.image}
                          alt={item.product.name}
                          className="w-16 h-20 object-cover bg-brand-sand rounded-sm"
                          referrerPolicy="no-referrer"
                        />
                        <div className="text-left">
                          <h4 className="font-serif text-sm font-bold text-brand-charcoal hover:text-brand-bronze transition-colors">
                            {item.product.name}
                          </h4>
                          <p className="text-[10px] font-mono text-brand-charcoal/40 mt-1 uppercase">
                            Size: {item.selectedSize} • Color: {item.selectedColor}
                          </p>
                          <span className="text-xs font-mono font-bold text-brand-bronze block mt-2">
                            ${item.product.price}
                          </span>
                        </div>
                      </div>

                      {/* Quantity adjusting and deletion */}
                      <div className="flex items-center gap-6 w-full sm:w-auto justify-between">
                        <div className="flex items-center border border-brand-charcoal/15 bg-white rounded-sm">
                          <button
                            id={`qty-dec-${item.id}`}
                            onClick={() => onUpdateQuantity(item.id, Math.max(1, item.quantity - 1))}
                            className="px-2.5 py-1 text-xs text-brand-charcoal hover:bg-brand-charcoal/5 transition-colors cursor-pointer"
                          >
                            -
                          </button>
                          <span className="px-3.5 text-xs font-mono font-bold">{item.quantity}</span>
                          <button
                            id={`qty-inc-${item.id}`}
                            onClick={() => onUpdateQuantity(item.id, item.quantity + 1)}
                            className="px-2.5 py-1 text-xs text-brand-charcoal hover:bg-brand-charcoal/5 transition-colors cursor-pointer"
                          >
                            +
                          </button>
                        </div>

                        <span className="text-xs font-mono font-bold text-brand-charcoal hidden sm:inline">
                          Total: ${item.product.price * item.quantity}
                        </span>

                        <button
                          id={`qty-del-${item.id}`}
                          onClick={() => onRemoveFromCart(item.id)}
                          className="p-2 text-red-700/60 hover:text-red-700 hover:bg-red-50 rounded-full transition-all cursor-pointer"
                          title="Discard selection"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
                  ))}

                  <div className="flex justify-between items-center pt-4">
                    <span className="text-xs text-brand-charcoal/50 italic font-sans flex items-center gap-1.5">
                      <Info size={11} className="text-brand-bronze" /> Dispatched directly from our NYC flagship laboratory.
                    </span>
                    <button
                      id="discard-cart-btn"
                      onClick={onClearCart}
                      className="text-[10px] uppercase font-mono font-bold text-red-500 hover:underline"
                    >
                      Clear Selection Bag
                    </button>
                  </div>
                </div>
              ) : (
                /* PRESET SECURE CHECKOUT SHIP & CARD PAYMENT FORM INPUTS */
                <form id="checkout-order-form" onSubmit={handleCheckoutSubmit} className="space-y-6 animate-fadeIn">
                  
                  {/* Shipping panel options */}
                  <div className="bg-white border border-brand-charcoal/5 rounded-sm p-6 text-left">
                    <div className="flex gap-2 items-center mb-4 border-b border-brand-charcoal/5 pb-3">
                      <MapPin size={16} className="text-brand-bronze" />
                      <h3 className="text-xs uppercase font-mono tracking-widest text-brand-charcoal font-bold">
                        Transit Shipping Identity
                      </h3>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label id="co-name" className="block text-[10px] uppercase font-mono font-semibold text-brand-charcoal/50 mb-1">Recipient Name</label>
                        <input
                          id="co-name-input"
                          type="text"
                          required
                          value={shippingAddress.name}
                          onChange={(e) => setShippingAddress({ ...shippingAddress, name: e.target.value })}
                          placeholder="e.g. Johnathan Doe"
                          className="w-full bg-[#faf9f6] text-xs border border-brand-charcoal/10 rounded-sm p-3 outline-none focus:border-brand-charcoal transition-colors"
                        />
                      </div>

                      <div>
                        <label id="co-email" className="block text-[10px] uppercase font-mono font-semibold text-brand-charcoal/50 mb-1">Notification Email</label>
                        <input
                          id="co-email-input"
                          type="email"
                          required
                          value={shippingAddress.email}
                          onChange={(e) => setShippingAddress({ ...shippingAddress, email: e.target.value })}
                          placeholder="e.g. john@domain.com"
                          className="w-full bg-[#faf9f6] text-xs border border-brand-charcoal/10 rounded-sm p-3 outline-none focus:border-brand-charcoal transition-colors"
                        />
                      </div>

                      <div className="sm:col-span-2">
                        <label id="co-address" className="block text-[10px] uppercase font-mono font-semibold text-brand-charcoal/50 mb-1">Street Address</label>
                        <input
                          id="co-address-input"
                          type="text"
                          required
                          value={shippingAddress.address}
                          onChange={(e) => setShippingAddress({ ...shippingAddress, address: e.target.value })}
                          className="w-full bg-[#faf9f6] text-xs border border-brand-charcoal/10 rounded-sm p-3 outline-none focus:border-brand-charcoal transition-colors"
                        />
                      </div>

                      <div>
                        <label id="co-city" className="block text-[10px] uppercase font-mono font-semibold text-brand-charcoal/50 mb-1">City</label>
                        <input
                          id="co-city-input"
                          type="text"
                          required
                          value={shippingAddress.city}
                          onChange={(e) => setShippingAddress({ ...shippingAddress, city: e.target.value })}
                          className="w-full bg-[#faf9f6] text-xs border border-brand-charcoal/10 rounded-sm p-3 outline-none focus:border-brand-charcoal transition-colors"
                        />
                      </div>

                      <div>
                        <div className="grid grid-cols-2 gap-2">
                          <div>
                            <label id="co-zip" className="block text-[10px] uppercase font-mono font-semibold text-brand-charcoal/50 mb-1">ZIP / Postal</label>
                            <input
                              id="co-zip-input"
                              type="text"
                              required
                              value={shippingAddress.postalCode}
                              onChange={(e) => setShippingAddress({ ...shippingAddress, postalCode: e.target.value })}
                              className="w-full bg-[#faf9f6] text-xs border border-brand-charcoal/10 rounded-sm p-3 outline-none focus:border-brand-charcoal transition-colors"
                            />
                          </div>

                          <div>
                            <label id="co-country" className="block text-[10px] uppercase font-mono font-semibold text-brand-charcoal/50 mb-1">Country</label>
                            <input
                              id="co-country-input"
                              type="text"
                              required
                              value={shippingAddress.country}
                              onChange={(e) => setShippingAddress({ ...shippingAddress, country: e.target.value })}
                              className="w-full bg-[#faf9f6] text-xs border border-brand-charcoal/10 rounded-sm p-3 outline-none focus:border-brand-charcoal transition-colors"
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Payment Info specifications */}
                  <div className="bg-white border border-brand-charcoal/5 rounded-sm p-6 text-left">
                    <div className="flex gap-2 items-center mb-4 border-b border-brand-charcoal/5 pb-3 justify-between">
                      <div className="flex gap-2 items-center">
                        <CreditCard size={16} className="text-brand-bronze" />
                        <h3 className="text-xs uppercase font-mono tracking-widest text-brand-charcoal font-bold">
                          Merchant Encrypted Payment
                        </h3>
                      </div>
                      <span className="text-[9px] text-green-700 font-mono tracking-wider font-bold">🔒 SSL ENCRYPTED</span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      
                      <div className="sm:col-span-3">
                        <label id="card-holder" className="block text-[10px] uppercase font-mono font-semibold text-brand-charcoal/50 mb-1">Cardholder Name</label>
                        <input
                          id="card-holder-input"
                          type="text"
                          required
                          value={payment.cardholder}
                          onChange={(e) => setPayment({ ...payment, cardholder: e.target.value })}
                          className="w-full bg-[#faf9f6]/80 text-xs border border-brand-charcoal/10 rounded-sm p-3 outline-none focus:border-brand-charcoal transition-colors"
                        />
                      </div>

                      <div className="sm:col-span-2">
                        <label id="card-number" className="block text-[10px] uppercase font-mono font-semibold text-brand-charcoal/50 mb-1">Visa/MasterCard Number</label>
                        <input
                          id="card-number-input"
                          type="text"
                          required
                          value={payment.number}
                          onChange={(e) => setPayment({ ...payment, number: e.target.value })}
                          className="w-full bg-[#faf9f6]/80 text-xs text-[#121212] font-mono border border-brand-charcoal/10 rounded-sm p-3 outline-none focus:border-brand-charcoal"
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label id="card-exp" className="block text-[10px] uppercase font-mono font-semibold text-[#121212]/50 mb-1">Expiry</label>
                          <input
                            id="card-exp-input"
                            type="text"
                            required
                            placeholder="MM/YY"
                            value={payment.expiry}
                            onChange={(e) => setPayment({ ...payment, expiry: e.target.value })}
                            className="w-full bg-[#faf9f6]/80 text-xs font-mono border border-brand-charcoal/10 rounded-sm p-3 outline-none focus:border-brand-charcoal"
                          />
                        </div>

                        <div>
                          <label id="card-cvv" className="block text-[10px] uppercase font-mono font-semibold text-brand-charcoal/50 mb-1">CVV</label>
                          <input
                            id="card-cvv-input"
                            type="password"
                            required
                            maxLength={3}
                            value={payment.cvv}
                            onChange={(e) => setPayment({ ...payment, cvv: e.target.value })}
                            className="w-full bg-[#faf9f6]/80 text-xs font-mono border border-brand-charcoal/10 rounded-sm p-3 outline-none focus:border-brand-charcoal"
                          />
                        </div>
                      </div>

                    </div>
                  </div>

                  {/* Actions checkout controls row */}
                  <div className="flex gap-4">
                    <button
                      id="card-back-btn"
                      type="button"
                      onClick={() => setIsCheckingOut(false)}
                      className="px-6 py-4 border border-brand-charcoal/10 hover:bg-brand-charcoal/5 text-brand-charcoal uppercase tracking-wider text-xs font-medium rounded-sm cursor-pointer"
                    >
                      Back To Bag Review
                    </button>

                    <button
                      id="card-checkout-secure-btn"
                      type="submit"
                      disabled={processing}
                      className="flex-1 flex justify-center items-center gap-2 px-8 py-4 bg-[#121212] hover:bg-black text-[#faf9f6] font-medium text-xs uppercase tracking-[0.2em] rounded-sm transition-all cursor-pointer shadow-lg hover:shadow-brand-bronze/10 disabled:opacity-40"
                    >
                      {processing ? (
                        <>
                          <Loader2 size={13} className="animate-spin text-brand-beige" />
                          Authorized Secured Merchant Funds...
                        </>
                      ) : (
                        <>
                          <ShieldCheck size={14} className="text-brand-beige" />
                          Authorize Payment of ${total}
                        </>
                      )}
                    </button>
                  </div>
                </form>
              )}
            </div>

            {/* RIGHT HAND SIDE: Receipt Summary Column (Desktop Sidebar sticky) */}
            <div className="lg:col-span-4 sticky top-24">
              <div id="checkout-order-summary-card" className="bg-white border border-brand-charcoal/5 p-6 rounded-sm text-left">
                <h3 className="text-xs uppercase font-mono tracking-widest text-brand-charcoal/40 mb-4 font-bold border-b border-brand-charcoal/5 pb-2">
                  Selection Summary
                </h3>

                <div className="space-y-3.5 mb-6">
                  <div className="flex justify-between text-xs">
                    <span className="text-brand-charcoal/60 font-medium">Garments Subtotal:</span>
                    <span className="font-mono font-bold text-brand-charcoal">${subtotal}</span>
                  </div>

                  <div className="flex justify-between text-xs">
                    <span className="text-brand-charcoal/60 font-medium">Express Courier Fee:</span>
                    <span className="font-mono font-bold text-brand-charcoal">
                      {shippingFee === 0 ? <span className="text-green-700 font-mono">FREE</span> : `$${shippingFee}`}
                    </span>
                  </div>

                  {shippingFee > 0 && (
                    <p className="text-[10px] text-brand-bronze font-mono">
                      Add ${150 - subtotal} more for complimentary worldwide shipping.
                    </p>
                  )}

                  <div className="border-t border-brand-charcoal/5 pt-4 flex justify-between items-baseline">
                    <span className="text-xs uppercase font-mono font-bold text-brand-charcoal">Estimated Total:</span>
                    <span className="text-xl font-mono font-bold text-brand-charcoal">${total}</span>
                  </div>
                </div>

                {!isCheckingOut && (
                  <button
                    id="checkout-proceed-btn"
                    onClick={() => setIsCheckingOut(true)}
                    className="w-full flex justify-center items-center gap-2 py-4 bg-brand-charcoal hover:bg-black text-[#faf9f6] text-xs uppercase tracking-[0.2em] font-medium transition-all cursor-pointer"
                  >
                    Proceed To Checkout
                    <ArrowRight size={13} />
                  </button>
                )}

                <div className="mt-4 text-[10px] font-mono text-brand-charcoal/40 text-center flex justify-center items-center gap-1.5 border-t border-brand-charcoal/5 pt-4">
                  🔒 Merchant Security Core Active
                </div>
              </div>
            </div>

          </div>
        )}

        {/* RELATED INTERACTIVE WISHLIST CARDS SECTIONS */}
        {wishlistItems.length > 0 && (
          <div id="cart-wishlist-subsection" className="border-t border-brand-charcoal/5 mt-16 pt-12 text-left">
            <div className="flex gap-2 items-baseline mb-6">
              <Heart size={16} className="text-[#e74c3c] fill-[#e74c3c]" />
              <h3 className="text-lg font-serif font-bold text-brand-charcoal">
                Your Saved Wishlist ({wishlistItems.length})
              </h3>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {wishlistItems.map((product) => (
                <div
                  id={`wishlist-card-${product.id}`}
                  key={product.id}
                  className="bg-white border border-brand-charcoal/5 p-4 rounded-sm flex flex-col justify-between group"
                >
                  <div className="relative aspect-[3/4] bg-brand-sand rounded overflow-hidden mb-3">
                    <img
                      src={product.image}
                      alt={product.name}
                      className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
                      referrerPolicy="no-referrer"
                    />
                  </div>
                  
                  <div>
                    <span className="text-[9px] font-mono text-brand-charcoal/40 uppercase block">{product.category}</span>
                    <h4 className="font-serif text-sm font-bold text-brand-charcoal hover:text-brand-bronze cursor-pointer mt-0.5 truncate">
                      {product.name}
                    </h4>
                  </div>

                  <div className="mt-3 pt-3 border-t border-brand-charcoal/5 flex items-center justify-between">
                    <span className="text-xs font-mono font-bold text-brand-charcoal">${product.price}</span>
                    <div className="flex gap-2">
                      <button
                        id={`wish-del-${product.id}`}
                        onClick={() => onRemoveFromWishlist(product)}
                        className="p-1.5 text-brand-charcoal/45 hover:text-red-700 transition-colors"
                        title="Remove"
                      >
                        <Trash2 size={13} />
                      </button>

                      <button
                        id={`wish-mv-cart-${product.id}`}
                        onClick={() => onMoveToCart(product)}
                        className="text-[10px] font-mono uppercase font-bold text-brand-bronze hover:underline flex items-center gap-1 cursor-pointer"
                      >
                        Move To Bag
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
