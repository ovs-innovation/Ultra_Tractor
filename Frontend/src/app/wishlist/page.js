'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Heart, Scale, Trash2, ArrowRight } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import TractorCard from '../../components/TractorCard';
import LeadFormModal from '../../components/LeadFormModal';

export default function WishlistPage() {
  const { user, loading, toggleWishlist } = useAuth();

  const [isEnquiryOpen, setIsEnquiryOpen] = useState(false);
  const [selectedTractor, setSelectedTractor] = useState(null);

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center text-sm font-bold text-gray-500">
        Loading saved wishlist...
      </div>
    );
  }

  // Not Logged In State
  if (!user) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20 text-center space-y-6">
        <div className="bg-primary/5 rounded-full p-6 w-max mx-auto text-primary">
          <Heart className="w-16 h-16" />
        </div>
        <h1 className="text-2xl sm:text-3.5xl font-black text-gray-900 tracking-tight leading-none">
          My Saved Wishlist
        </h1>
        <p className="text-xs text-gray-500 max-w-sm mx-auto leading-relaxed">
          Please login or create an account to save tractors to your personal wishlist and track price changes.
        </p>
        <div className="flex justify-center gap-3">
          <Link
            href="/auth/login"
            className="bg-primary hover:bg-secondary text-white font-extrabold px-8 py-3 rounded-full shadow-md text-xs uppercase"
          >
            Sign In
          </Link>
          <Link
            href="/auth/signup"
            className="bg-white border border-gray-200 text-gray-600 hover:bg-gray-50 font-bold px-8 py-3 rounded-full text-xs uppercase"
          >
            Create Account
          </Link>
        </div>
      </div>
    );
  }

  const handleRemove = async (tractorId) => {
    await toggleWishlist(tractorId);
  };

  const handleOpenEnquiry = (tractor) => {
    setSelectedTractor(tractor);
    setIsEnquiryOpen(true);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      
      {/* Header */}
      <div className="border-b border-gray-100 pb-6">
        <span className="text-[10px] text-accent uppercase font-black tracking-widest block">User Space</span>
        <h1 className="text-3xl font-black text-gray-900 tracking-tight mt-0.5">My Wishlist</h1>
        <p className="text-xs text-gray-500 font-semibold mt-1">
          Review your {user.wishlist?.length || 0} saved tractor models.
        </p>
      </div>

      {/* Wishlist Grid */}
      {(!user.wishlist || user.wishlist.length === 0) ? (
        <div className="bg-white border border-gray-150 rounded-2xl p-16 text-center space-y-4 max-w-md mx-auto">
          <p className="text-xs text-gray-400 italic">
            You haven\'t added any tractors to your wishlist yet.
          </p>
          <Link
            href="/tractors"
            className="bg-primary hover:bg-secondary text-white font-bold px-6 py-2.5 rounded-full inline-flex items-center gap-1 text-xs"
          >
            Find Tractors <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {user.wishlist.map((tractor) => (
            <TractorCard
              key={tractor._id}
              tractor={tractor}
              onEnquiryClick={handleOpenEnquiry}
            />
          ))}
        </div>
      )}

      {/* Enquiry Capture Modal */}
      <LeadFormModal
        isOpen={isEnquiryOpen}
        onClose={() => setIsEnquiryOpen(false)}
        enquiryType="Get Best Price"
        referenceItem={selectedTractor}
        referenceType="Tractor"
      />

    </div>
  );
}
