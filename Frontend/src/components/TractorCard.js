'use client';

import React from 'react';
import Link from 'next/link';
import { Heart, Scale, ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCompare } from '../context/CompareContext';

const IMAGE_URL = process.env.NEXT_PUBLIC_IMAGE_URL || 'http://localhost:5000/uploads';

// Elegant SVG Tractor placeholder graphic
const TractorPlaceholder = () => (
  <div className="w-full h-full bg-slate-50 flex items-center justify-center flex-col text-slate-400 p-6">
    <svg viewBox="0 0 100 60" className="w-16 h-16 text-slate-300 fill-current" xmlns="http://www.w3.org/2000/svg">
      <circle cx="25" cy="45" r="10" stroke="currentColor" strokeWidth="2.5" fill="none" />
      <circle cx="25" cy="45" r="4" fill="currentColor" />
      <circle cx="75" cy="40" r="15" stroke="currentColor" strokeWidth="3" fill="none" />
      <circle cx="75" cy="40" r="6" fill="currentColor" />
      <path d="M 25 40 L 50 40 L 50 25 L 75 25 L 75 40 M 40 25 L 40 12 L 45 12 L 45 25" stroke="currentColor" strokeWidth="2.5" fill="none" strokeLinecap="round" />
      <rect x="52" y="10" width="18" height="15" stroke="currentColor" strokeWidth="2.5" fill="none" />
      <line x1="32" y1="20" x2="32" y2="6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
    <span className="text-[10px] font-black uppercase tracking-wider text-slate-400 mt-2">No Image Available</span>
  </div>
);

export default function TractorCard({ tractor, onEnquiryClick }) {
  const { user, toggleWishlist } = useAuth();
  const { compareList, addToCompare, removeFromCompare } = useCompare();

  const isWishlisted = user?.wishlist?.some((item) => item._id === tractor._id || item === tractor._id);
  const isInCompare = compareList?.some((item) => item._id === tractor._id);

  const handleWishlist = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    const res = await toggleWishlist(tractor._id);
    if (!res.success) {
      alert(res.message || 'Please log in to add items to your wishlist.');
    }
  };

  const handleCompareChange = (e) => {
    e.stopPropagation();
    if (isInCompare) {
      removeFromCompare(tractor._id);
    } else {
      addToCompare(tractor);
    }
  };

  // Build secure path
  const imageSrc = tractor.thumbnail ? `${IMAGE_URL}/${tractor.thumbnail}` : null;

  return (
    <div className="premium-card relative flex flex-col justify-between group overflow-hidden bg-white">
      
      {/* Compare Badge Trigger */}
      <div className="absolute top-4 left-4 z-10 bg-white/95 backdrop-blur-sm rounded-full py-1 px-3.5 flex items-center gap-1.5 shadow-sm border border-slate-100">
        <input
          type="checkbox"
          id={`compare-${tractor._id}`}
          checked={isInCompare}
          onChange={handleCompareChange}
          className="w-3.5 h-3.5 accent-primary cursor-pointer rounded"
        />
        <label htmlFor={`compare-${tractor._id}`} className="text-[10px] font-black uppercase tracking-wider text-slate-700 cursor-pointer select-none flex items-center gap-1">
          <Scale className="w-3 h-3 text-slate-400" />
          Compare
        </label>
      </div>

      {/* Wishlist Heart Icon */}
      <button
        onClick={handleWishlist}
        className={`absolute top-4 right-4 z-10 p-2 rounded-full shadow-sm cursor-pointer border border-slate-100 transition-all ${
          isWishlisted ? 'bg-danger/10 text-danger' : 'bg-white/95 hover:bg-slate-100 text-slate-400 hover:text-danger'
        }`}
      >
        <Heart className="w-4 h-4 fill-current" />
      </button>

      {/* Tractor Image Container */}
      <Link href={`/tractors/${tractor.slug}`} className="block relative aspect-video bg-slate-50 overflow-hidden border-b border-slate-50">
        {imageSrc ? (
          <img
            src={imageSrc}
            alt={tractor.modelName}
            className="w-full h-full object-contain p-4 group-hover:scale-105 transition-transform duration-300"
            loading="lazy"
            onError={(e) => {
              e.target.onerror = null;
              e.target.style.display = 'none';
              e.target.nextSibling.style.display = 'flex';
            }}
          />
        ) : null}
        <div
          className="absolute inset-0 flex items-center justify-center"
          style={{ display: imageSrc ? 'none' : 'flex' }}
        >
          <TractorPlaceholder />
        </div>
      </Link>

      {/* Card Details Body */}
      <div className="p-5 flex-1 flex flex-col justify-between">
        
        {/* Brand & HP Info */}
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <span className="text-[9px] uppercase font-black tracking-wider text-primary bg-primary/10 px-2 py-0.5 rounded">
              {tractor.brand?.name || 'Tractor'}
            </span>
            {tractor.warranty && (
              <span className="text-[9px] text-slate-500 font-extrabold flex items-center gap-0.5 bg-slate-100 px-2 py-0.5 rounded">
                <ShieldCheck className="w-3 h-3 text-primary" />
                {tractor.warranty.split(' ')[0]} Years
              </span>
            )}
          </div>
          
          <Link href={`/tractors/${tractor.slug}`} className="block">
            <h3 className="font-extrabold text-slate-900 group-hover:text-primary transition-colors text-sm tracking-tight leading-snug line-clamp-1">
              {tractor.modelName}
            </h3>
          </Link>
          <p className="text-[10px] text-slate-400 font-black uppercase tracking-wider leading-none">
            {tractor.category || 'Utility Tractor'}
          </p>

          {/* Quick Specifications Table Layout */}
          <div className="grid grid-cols-2 gap-y-2 gap-x-4 border-t border-slate-100 pt-3 text-[11px] font-bold text-slate-500">
            <div>
              <span className="text-[10px] text-slate-400 font-medium block">Horsepower</span>
              <span className="text-slate-800 font-extrabold">{tractor.horsepower} HP</span>
            </div>
            <div>
              <span className="text-[10px] text-slate-400 font-medium block">Drive Type</span>
              <span className="text-slate-800 font-semibold">{tractor.variant || '2WD'}</span>
            </div>
            <div>
              <span className="text-[10px] text-slate-400 font-medium block">Lift Capacity</span>
              <span className="text-slate-800 font-semibold">{tractor.liftCapacity ? `${tractor.liftCapacity} kg` : 'N/A'}</span>
            </div>
            <div>
              <span className="text-[10px] text-slate-400 font-medium block">Fuel Tank</span>
              <span className="text-slate-800 font-semibold">{tractor.fuelTank ? `${tractor.fuelTank} L` : 'N/A'}</span>
            </div>
          </div>
        </div>

        {/* Pricing & Enquiry CTAs */}
        <div className="border-t border-slate-100 pt-4 mt-4">
          <div className="flex items-baseline justify-between gap-1 mb-3">
            <div>
              <span className="text-[9px] text-slate-400 font-black uppercase tracking-wider block leading-none mb-1">Est. Price</span>
              <span className="text-base font-black text-primary">₹ {tractor.price} Lakh*</span>
            </div>
            {tractor.emi && (
              <span className="text-[10px] text-slate-500 font-semibold">
                EMI: <span className="text-primary font-black">₹{tractor.emi}K*</span>/mo
              </span>
            )}
          </div>

          <div className="grid grid-cols-2 gap-2 text-xs font-bold uppercase tracking-wider">
            <Link
              href={`/tractors/${tractor.slug}`}
              className="border border-slate-200 hover:border-slate-350 text-slate-700 hover:bg-slate-50 rounded-full py-2.5 text-center transition-colors shadow-sm"
            >
              Details
            </Link>
            <button
              onClick={() => onEnquiryClick(tractor)}
              className="bg-primary hover:bg-secondary text-white rounded-full py-2.5 transition-all text-center cursor-pointer shadow-md hover:shadow-lg"
            >
              Get Best Price
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}
