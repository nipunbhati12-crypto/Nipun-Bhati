/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { ShoppingBag, Heart, User, Search, Sparkles, Menu, X, Settings } from 'lucide-react';
import { User as UserType } from '../types';

interface HeaderProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  cartCount: number;
  wishlistCount: number;
  currentUser: UserType | null;
  onLogout: () => void;
  onOpenSearch: () => void;
}

export default function Header({
  activeTab,
  setActiveTab,
  cartCount,
  wishlistCount,
  currentUser,
  onLogout,
  onOpenSearch
}: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navigationItems = [
    { id: 'home', label: 'Home' },
    { id: 'shop', label: 'Shop' },
    { id: 'blog', label: 'Editorial Blog' },
    { id: 'order-tracker', label: 'Track Order' },
    { id: 'about', label: 'Our Story' },
    { id: 'contact', label: 'Contact' }
  ];

  return (
    <header id="main-header" className="sticky top-0 z-50 bg-[#fdfdfb]/95 backdrop-blur-md border-b border-brand-charcoal/5">
      {/* Tiny Promotional Ticker */}
      <div className="bg-brand-charcoal text-[#fdfdfb] text-[10px] tracking-[0.2em] uppercase py-2 text-center font-mono">
        Complimentary worldwide shipping on orders exceeding $150
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-20">
          
          {/* Mobile Menu Trigger */}
          <button
            id="mobile-menu-trigger"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-2 text-brand-charcoal hover:opacity-70 transition-opacity"
            aria-label="Toggle mobile menu"
          >
            {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>

          {/* Core Brand Identity logo */}
          <div className="flex-1 md:flex-initial flex justify-center md:justify-start">
            <button
              id="brand-logo"
              onClick={() => { setActiveTab('home'); setMobileMenuOpen(false); }}
              className="text-2xl font-serif font-bold tracking-[0.15em] text-brand-charcoal uppercase cursor-pointer"
            >
              Urban Style
            </button>
          </div>

          {/* Desktop Navigation Link row */}
          <nav className="hidden md:flex space-x-8 items-center lg:space-x-10">
            {navigationItems.map((item) => (
              <button
                id={`nav-${item.id}`}
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`text-xs uppercase tracking-[0.18em] font-medium transition-colors cursor-pointer relative py-1 ${
                  activeTab === item.id
                    ? 'text-brand-charcoal font-semibold'
                    : 'text-brand-charcoal/60 hover:text-brand-charcoal'
                }`}
              >
                {item.label}
                {activeTab === item.id && (
                  <span className="absolute bottom-0 left-0 w-full h-[1px] bg-brand-charcoal" />
                )}
              </button>
            ))}
          </nav>

          {/* Functional Actions Row */}
          <div className="flex items-center space-x-3 sm:space-x-5">
            {/* Search Trigger */}
            <button
              id="header-search-btn"
              onClick={onOpenSearch}
              className="p-2 text-brand-charcoal hover:opacity-70 transition-opacity cursor-pointer"
              title="Search store"
            >
              <Search size={19} />
            </button>

            {/* AI Assistant Core Trigger */}
            <button
               id="header-ai-stylist-btn"
               onClick={() => { setActiveTab('ai-stylist'); setMobileMenuOpen(false); }}
               className={`p-2 flex items-center gap-1.5 px-3 rounded-full border text-xs uppercase font-mono tracking-[0.1em] cursor-pointer transition-all ${
                 activeTab === 'ai-stylist'
                   ? 'bg-brand-charcoal text-[#fdfdfb] border-brand-charcoal'
                   : 'bg-brand-beige/25 text-brand-bronze border-brand-beige/50 hover:bg-brand-beige/40'
               }`}
               title="AI Fashion Assistant"
             >
               <Sparkles size={14} className="animate-pulse" />
               <span className="hidden sm:inline">AI Stylist</span>
             </button>

             {/* Wishlist Icon */}
             <button
               id="header-wishlist-btn"
               onClick={() => { setActiveTab('wishlist'); setMobileMenuOpen(false); }}
               className="p-2 text-brand-charcoal hover:opacity-70 transition-opacity relative cursor-pointer"
               title="View Wishlist"
             >
               <Heart size={19} className={wishlistCount > 0 ? "fill-brand-charcoal text-brand-charcoal" : ""} />
               {wishlistCount > 0 && (
                 <span className="absolute -top-0.5 -right-0.5 bg-brand-charcoal text-[#fdfdfb] font-mono text-[8px] h-4 w-4 rounded-full flex items-center justify-center font-bold">
                   {wishlistCount}
                 </span>
               )}
             </button>

             {/* Dynamic Cart Icon */}
             <button
               id="header-cart-btn"
               onClick={() => { setActiveTab('cart'); setMobileMenuOpen(false); }}
               className="p-2 text-brand-charcoal hover:opacity-70 transition-opacity relative cursor-pointer"
               title="Shopping Cart"
             >
               <ShoppingBag size={19} />
               {cartCount > 0 && (
                 <span className="absolute -top-0.5 -right-0.5 bg-[#8c7853] text-[#fdfdfb] font-mono text-[8px] h-4 w-4 rounded-full flex items-center justify-center font-bold animate-bounce">
                   {cartCount}
                 </span>
               )}
             </button>

            {/* Profile trigger / Login status indicator */}
            {currentUser ? (
              <div className="flex items-center gap-2">
                <button
                  id="header-profile-btn"
                  onClick={() => { setActiveTab(currentUser.role === 'admin' ? 'admin' : 'profile'); setMobileMenuOpen(false); }}
                  className="p-2 text-brand-charcoal hover:opacity-70 transition-opacity flex items-center gap-1 cursor-pointer"
                  title={currentUser.role === 'admin' ? "Admin Controls" : `${currentUser.name}'s Profile`}
                >
                  {currentUser.role === 'admin' ? <Settings size={19} className="text-brand-bronze" /> : <User size={19} />}
                  <span className="hidden lg:inline text-xs font-mono font-medium max-w-[100px] truncate">
                    {currentUser.role === 'admin' ? 'Admin' : currentUser.name.split(' ')[0]}
                  </span>
                </button>
                <button
                  id="header-logout-btn"
                  onClick={onLogout}
                  className="hidden sm:inline-block text-[10px] uppercase tracking-[0.1em] text-red-700/80 hover:text-red-700 font-mono"
                >
                  Logout
                </button>
              </div>
            ) : (
              <button
                id="header-login-trigger"
                onClick={() => { setActiveTab('login'); setMobileMenuOpen(false); }}
                className="p-2 text-brand-charcoal hover:opacity-70 transition-opacity flex items-center gap-1 cursor-pointer"
                title="Account Login"
              >
                <User size={19} />
                <span className="hidden lg:inline text-xs uppercase tracking-[0.18em] font-medium">Login</span>
              </button>
            )}

          </div>
        </div>
      </div>

      {/* Mobile Menu Dropdown Panel */}
      {mobileMenuOpen && (
        <div id="mobile-navigation-menu" className="md:hidden bg-[#fdfdfb] border-t border-brand-charcoal/5 px-4 pt-4 pb-6 space-y-3 shadow-lg absolute w-full left-0">
          {navigationItems.map((item) => (
            <button
              id={`nav-mobile-${item.id}`}
              key={item.id}
              onClick={() => {
                setActiveTab(item.id);
                setMobileMenuOpen(false);
              }}
              className={`block w-full text-left px-3 py-2 text-xs uppercase tracking-[0.2em] font-medium transition-colors rounded-sm ${
                activeTab === item.id 
                  ? 'bg-brand-charcoal/5 font-semibold text-brand-charcoal'
                  : 'text-brand-charcoal/60 hover:text-brand-charcoal'
              }`}
            >
              {item.label}
            </button>
          ))}
          
          {currentUser && (
            <div className="border-t border-brand-charcoal/5 pt-3 mt-2 flex flex-col gap-2">
              <span className="px-3 text-[10px] uppercase font-mono text-brand-charcoal/40">Account Active</span>
              <button
                id="nav-mobile-logout"
                onClick={() => { onLogout(); setMobileMenuOpen(false); }}
                className="w-full text-left px-3 py-2 text-xs uppercase tracking-[0.2em] text-red-700/80 hover:text-red-700 font-medium"
              >
                Sign Out
              </button>
            </div>
          )}
        </div>
      )}
    </header>
  );
}
