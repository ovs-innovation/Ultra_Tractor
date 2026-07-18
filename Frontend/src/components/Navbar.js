'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { 
  Search, Heart, Sparkles, User, Menu, X, ChevronRight, ChevronDown, 
  LogOut, LayoutDashboard, Calculator, Scale, Settings, Bell 
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCompare } from '../context/CompareContext';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

export default function Navbar() {
  const { user, logout } = useAuth();
  const { compareList } = useCompare();
  const router = useRouter();

  const [searchQuery, setSearchQuery] = useState('');
  const [suggestions, setSuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);

  const suggestionRef = useRef(null);
  const profileDropdownRef = useRef(null);

  // Fetch search suggestions
  useEffect(() => {
    if (searchQuery.trim().length < 2) {
      setSuggestions([]);
      return;
    }

    const delayDebounce = setTimeout(async () => {
      try {
        const res = await fetch(`${API_URL}/tractors/search/suggestions?q=${encodeURIComponent(searchQuery)}`);
        const json = await res.json();
        if (json.success) {
          setSuggestions(json.data);
        }
      } catch (err) {
        console.error('Error fetching suggestions:', err);
      }
    }, 300);

    return () => clearTimeout(delayDebounce);
  }, [searchQuery]);

  // Click outside listeners
  useEffect(() => {
    function handleClickOutside(event) {
      if (suggestionRef.current && !suggestionRef.current.contains(event.target)) {
        setShowSuggestions(false);
      }
      if (profileDropdownRef.current && !profileDropdownRef.current.contains(event.target)) {
        setProfileDropdownOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/tractors?search=${encodeURIComponent(searchQuery.trim())}`);
      setShowSuggestions(false);
    }
  };

  const handleSuggestionClick = (slug) => {
    router.push(`/tractors/${slug}`);
    setSearchQuery('');
    setShowSuggestions(false);
  };

  return (
    <header className="sticky top-0 z-50 glass-header border-b border-slate-100 shadow-sm transition-all">
      {/* Top Utility Belt Bar */}
      <div className="bg-primary text-white text-[11px] py-2 px-4 sm:px-6 lg:px-8 flex justify-between items-center font-semibold">
        <div className="flex items-center gap-2">
          <Sparkles className="w-3.5 h-3.5 text-accent animate-pulse" />
          <span>India\'s Trusted Agricultural Marketplace & Dealer Network</span>
        </div>
        <div className="flex items-center gap-5">
          <Link href="/finance" className="hover:text-accent transition-colors flex items-center gap-1">
            <Calculator className="w-3.5 h-3.5" />
            <span>EMI Loan Calculator</span>
          </Link>
          <span className="text-white/20">|</span>
          <Link href="/about" className="hover:text-accent transition-colors">About Us</Link>
          <Link href="/contact" className="hover:text-accent transition-colors">Contact Support</Link>
        </div>
      </div>

      {/* Main Bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between gap-6">
        
        {/* Premium Brand Logo */}
        <Link href="/" className="flex flex-col flex-shrink-0 group" onClick={() => setMobileMenuOpen(false)}>
          <img
            src="/logo_processed.png"
            alt="Ultra Tractor"
            className="h-16 w-auto object-contain transition-all duration-200 group-hover:opacity-90"
          />
        </Link>

        {/* Overhauled Centered Autocomplete Search */}
        <form onSubmit={handleSearchSubmit} className="hidden md:flex flex-1 max-w-lg relative" ref={suggestionRef}>
          <div className="w-full relative">
            <input
              type="text"
              placeholder="Search tractor models, horsepower, implements..."
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setShowSuggestions(true);
              }}
              onFocus={() => setShowSuggestions(true)}
              className="w-full bg-slate-50 border border-slate-200 rounded-full px-5 py-2.5 pl-11 text-xs font-semibold text-slate-800 focus:outline-none focus:border-primary focus:bg-white focus:ring-4 focus:ring-primary/10 transition-all"
            />
            <Search className="w-4 h-4 text-slate-400 absolute left-4 top-3.5" />
          </div>

          {/* Autocomplete Suggestions Box */}
          {showSuggestions && suggestions.length > 0 && (
            <div className="absolute top-full left-0 right-0 mt-2 bg-white border border-slate-100 rounded-2xl shadow-xl z-50 overflow-hidden divide-y divide-slate-50">
              {suggestions.map((item) => (
                <button
                  key={item._id}
                  type="button"
                  onClick={() => handleSuggestionClick(item.slug)}
                  className="w-full px-5 py-3 hover:bg-slate-50 flex items-center justify-between text-left text-xs transition-colors"
                >
                  <div>
                    <p className="font-extrabold text-slate-900">{item.modelName}</p>
                    <p className="text-[10px] text-slate-400 font-bold mt-0.5">{item.category} • {item.horsepower} HP</p>
                  </div>
                  <ChevronRight className="w-4 h-4 text-slate-300" />
                </button>
              ))}
            </div>
          )}
        </form>

        {/* Desktop Navigation Links */}
        <nav className="hidden lg:flex items-center gap-6">
          <Link href="/tractors" className="text-xs font-black text-slate-600 hover:text-primary uppercase tracking-wider transition-colors">Tractors</Link>
          <Link href="/implements" className="text-xs font-black text-slate-600 hover:text-primary uppercase tracking-wider transition-colors">Implements</Link>
          <Link href="/harvesters" className="text-xs font-black text-slate-600 hover:text-primary uppercase tracking-wider transition-colors">Harvesters</Link>
          <Link href="/dealers" className="text-xs font-black text-slate-600 hover:text-primary uppercase tracking-wider transition-colors">Dealers</Link>
          <Link href="/finance" className="text-xs font-black text-slate-600 hover:text-primary uppercase tracking-wider transition-colors">Finance & Loan</Link>
          <Link href="/news" className="text-xs font-black text-slate-600 hover:text-primary uppercase tracking-wider transition-colors">Blogs</Link>
        </nav>

        {/* Wishlist, Compare, and Profile Actions */}
        <div className="flex items-center gap-3">
          
          {/* Redesigned Compare Link button (Replaces circular VS badge) */}
          <Link 
            href="/compare" 
            className="p-2 text-slate-500 hover:text-primary transition-colors flex items-center gap-1 bg-slate-50 hover:bg-slate-100 rounded-full px-3 py-1.5"
          >
            <Scale className="w-4 h-4 text-slate-500" />
            <span className="text-[11px] font-black uppercase tracking-wider hidden xl:inline">Compare</span>
            {compareList.length > 0 && (
              <span className="bg-primary text-white text-[9px] font-extrabold px-1.5 py-0.5 rounded-full">
                {compareList.length}
              </span>
            )}
          </Link>

          {/* Wishlist Link button */}
          <Link 
            href="/wishlist" 
            className="p-2 text-slate-500 hover:text-primary transition-colors relative bg-slate-50 hover:bg-slate-100 rounded-full"
          >
            <Heart className="w-4.5 h-4.5" />
            {user?.wishlist?.length > 0 && (
              <span className="absolute -top-1 -right-1 bg-danger text-white font-black rounded-full text-[9px] w-4.5 h-4.5 flex items-center justify-center border-2 border-white shadow-sm">
                {user.wishlist.length}
              </span>
            )}
          </Link>

          {/* Premium Profile Dropdown Menu */}
          {user ? (
            <div className="relative pl-2 border-l border-slate-100" ref={profileDropdownRef}>
              <button
                onClick={() => setProfileDropdownOpen(!profileDropdownOpen)}
                className="flex items-center gap-2 hover:opacity-90 cursor-pointer focus:outline-none"
              >
                <div className="w-9 h-9 rounded-full bg-primary/10 border-2 border-primary/20 text-primary flex items-center justify-center font-extrabold text-sm uppercase shadow-sm">
                  {user.name.charAt(0)}
                </div>
                <ChevronDown className="w-3.5 h-3.5 text-slate-400 hidden sm:block" />
              </button>

              {/* Profile Action Dropdown List */}
              {profileDropdownOpen && (
                <div className="absolute right-0 mt-3.5 w-56 bg-white border border-slate-100 rounded-2xl shadow-xl py-2 z-50 overflow-hidden divide-y divide-slate-50 animate-fade-in">
                  <div className="px-4 py-3 bg-slate-50/50">
                    <p className="text-xs font-black text-slate-900 truncate leading-none">{user.name}</p>
                    <span className="text-[10px] text-slate-450 font-bold uppercase tracking-wider mt-1.5 inline-block">
                      {user.role}
                    </span>
                  </div>
                  <div className="py-1 text-xs font-semibold text-slate-600">
                    <Link 
                      href="/profile" 
                      onClick={() => { setProfileDropdownOpen(false); }}
                      className="flex items-center gap-2.5 px-4 py-2.5 hover:bg-slate-50 transition-colors"
                    >
                      <LayoutDashboard className="w-4 h-4 text-slate-400" />
                      <span>Dashboard Overview</span>
                    </Link>
                  </div>
                  <div className="py-1">
                    <button
                      onClick={() => {
                        setProfileDropdownOpen(false);
                        logout();
                      }}
                      className="w-full text-left flex items-center gap-2.5 px-4 py-2.5 text-xs font-bold text-danger hover:bg-danger/5 transition-colors cursor-pointer"
                    >
                      <LogOut className="w-4 h-4 text-danger" />
                      <span>Sign Out</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="flex items-center gap-1.5 pl-2 border-l border-slate-100">
              <Link
                href="/auth/login"
                className="hidden sm:inline-flex text-xs font-black uppercase tracking-wider text-slate-655 hover:text-primary px-3 py-2 transition-colors"
              >
                Login
              </Link>
              <Link
                href="/auth/signup"
                className="bg-primary hover:bg-secondary text-white text-xs font-black uppercase tracking-wider px-5 py-2.5 rounded-full shadow-md hover:shadow-lg transition-all"
              >
                Register
              </Link>
            </div>
          )}

          {/* Mobile Drawer Menu Trigger */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="lg:hidden p-2 text-slate-600 hover:text-primary focus:outline-none"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-t border-slate-100 bg-white py-5 px-6 absolute top-full left-0 right-0 shadow-xl space-y-4 animate-fade-in">
          {/* Mobile Search input */}
          <form onSubmit={handleSearchSubmit} className="relative">
            <input
              type="text"
              placeholder="Search tractors, brands..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 pl-10 text-xs font-semibold text-slate-800"
            />
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3.5" />
          </form>

          <nav className="flex flex-col gap-3.5 text-xs font-black uppercase tracking-wider text-slate-600">
            <Link href="/tractors" className="hover:text-primary" onClick={() => setMobileMenuOpen(false)}>Tractors Listing</Link>
            <Link href="/implements" className="hover:text-primary" onClick={() => setMobileMenuOpen(false)}>Farm Implements</Link>
            <Link href="/harvesters" className="hover:text-primary" onClick={() => setMobileMenuOpen(false)}>Crop Harvesters</Link>
            <Link href="/dealers" className="hover:text-primary" onClick={() => setMobileMenuOpen(false)}>Dealers Directory</Link>
            <Link href="/finance" className="hover:text-primary" onClick={() => setMobileMenuOpen(false)}>EMI Calculator</Link>
            <Link href="/news" className="hover:text-primary" onClick={() => setMobileMenuOpen(false)}>Blogs & News</Link>
          </nav>
        </div>
      )}
    </header>
  );
}
