'use client';

import React, { useState, useEffect } from 'react';
import { Search, MapPin, Phone, Mail, Clock, ShieldAlert, Star, MessageSquare, AlertCircle } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import LeadFormModal from '../../components/LeadFormModal';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

const STATES_DISTRICTS = {
  Punjab: ['Amritsar', 'Ludhiana', 'Patiala', 'Jalandhar', 'Bathinda'],
  Haryana: ['Karnal', 'Ambala', 'Hisar', 'Rohtak', 'Panipat'],
  Rajasthan: ['Jaipur', 'Jodhpur', 'Udaipur', 'Kota', 'Alwar'],
  UttarPradesh: ['Meerut', 'Lucknow', 'Kanpur', 'Agra', 'Varanasi'],
  Maharashtra: ['Pune', 'Mumbai', 'Nagpur', 'Nashik', 'Aurangabad'],
  Karnataka: ['Bangalore', 'Mysore', 'Hubli', 'Belgaum', 'Mangalore'],
};

export default function DealersPage() {
  const { user } = useAuth();

  const [dealers, setDealers] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filter states
  const [selectedState, setSelectedState] = useState('');
  const [selectedDistrict, setSelectedDistrict] = useState('');

  // Enquiry modal triggers
  const [isEnquiryOpen, setIsEnquiryOpen] = useState(false);
  const [selectedDealer, setSelectedDealer] = useState(null);

  // Review panel triggers
  const [activeDealerForReview, setActiveDealerForReview] = useState(null);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [reviewSubmitting, setReviewSubmitting] = useState(false);
  const [reviewError, setReviewError] = useState('');

  const fetchDealers = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (selectedState) params.append('state', selectedState);
      if (selectedDistrict) params.append('district', selectedDistrict);

      const res = await fetch(`${API_URL}/dealers?${params.toString()}`);
      const json = await res.json();
      if (json.success) {
        setDealers(json.data);
      }
    } catch (e) {
      console.error('Failed fetching dealers:', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDealers();
  }, [selectedState, selectedDistrict]);

  const handleStateChange = (e) => {
    setSelectedState(e.target.value);
    setSelectedDistrict('');
  };

  const handleOpenEnquiry = (dealer) => {
    setSelectedDealer(dealer);
    setIsEnquiryOpen(true);
  };

  const handleReviewSubmit = async (e, dealerId) => {
    e.preventDefault();
    const token = localStorage.getItem('token');
    if (!token) {
      alert('Please log in first to write a dealer review.');
      return;
    }

    if (!reviewComment.trim()) {
      alert('Please enter a comment.');
      return;
    }

    setReviewSubmitting(true);
    setReviewError('');
    try {
      const res = await fetch(`${API_URL}/dealers/${dealerId}/reviews`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({
          rating: Number(reviewRating),
          comment: reviewComment.trim(),
        }),
      });

      const json = await res.json();
      if (res.ok) {
        setReviewComment('');
        setActiveDealerForReview(null);
        alert('Thank you! Review added successfully.');
        fetchDealers(); // Reload dealer list to update average ratings
      } else {
        throw new Error(json.message || 'Failed to submit review');
      }
    } catch (err) {
      setReviewError(err.message);
    } finally {
      setReviewSubmitting(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      
      {/* Header */}
      <div className="border-b border-gray-100 pb-6 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <span className="text-[10px] text-accent uppercase font-black tracking-widest block">Locator Directory</span>
          <h1 className="text-3xl font-black text-gray-900 tracking-tight mt-0.5">Find Local Tractor Dealers</h1>
          <p className="text-xs text-gray-500 font-semibold mt-1">
            Search authorized showrooms and workshop centers in your vicinity.
          </p>
        </div>

        {/* Directory selectors */}
        <div className="flex flex-wrap gap-2.5 w-full md:w-auto">
          <select
            value={selectedState}
            onChange={handleStateChange}
            className="border border-gray-200 rounded-full px-4 py-2 bg-white text-xs font-bold text-gray-805 focus:outline-none"
          >
            <option value="">All States</option>
            {Object.keys(STATES_DISTRICTS).map((st) => (
              <option key={st} value={st}>{st}</option>
            ))}
          </select>

          <select
            value={selectedDistrict}
            onChange={(e) => setSelectedDistrict(e.target.value)}
            disabled={!selectedState}
            className="border border-gray-200 rounded-full px-4 py-2 bg-white text-xs font-bold text-gray-805 focus:outline-none disabled:opacity-50"
          >
            <option value="">All Districts</option>
            {selectedState &&
              STATES_DISTRICTS[selectedState]?.map((dst) => (
                <option key={dst} value={dst}>{dst}</option>
              ))}
          </select>
        </div>
      </div>

      {/* Main Grid display */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-gray-100 rounded-2xl h-64 animate-pulse"></div>
          <div className="bg-gray-100 rounded-2xl h-64 animate-pulse"></div>
        </div>
      ) : dealers.length === 0 ? (
        <div className="bg-white border border-gray-150 rounded-2xl p-16 text-center space-y-4 max-w-lg mx-auto">
          <ShieldAlert className="w-12 h-12 text-gray-300 mx-auto" />
          <h3 className="text-lg font-black text-gray-800">No Dealers Found</h3>
          <p className="text-xs text-gray-500">
            We currently don\'t have registered dealers in {selectedDistrict || selectedState || 'this region'}. Try broadening your search.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {dealers.map((dealer) => (
            <div key={dealer._id} className="bg-white border border-gray-150 rounded-2xl p-6 shadow-sm flex flex-col justify-between space-y-6">
              
              <div className="space-y-4">
                {/* Dealer title & authorized brands list */}
                <div className="flex justify-between items-start gap-4">
                  <div>
                    <h3 className="font-extrabold text-gray-900 text-base leading-snug">{dealer.dealerName}</h3>
                    <p className="text-xs text-gray-400 font-semibold mt-0.5">{dealer.village}, {dealer.district}, {dealer.state}</p>
                  </div>
                  {/* Rating Badge */}
                  <div className="bg-accent/15 border border-accent/30 rounded-lg p-1.5 flex items-center gap-1.5 text-accent">
                    <Star className="w-4 h-4 fill-current" />
                    <span className="text-xs font-black leading-3">{dealer.ratings || 'N/A'}</span>
                  </div>
                </div>

                {/* Brands authorized */}
                {dealer.brandsAuthorized && dealer.brandsAuthorized.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 pt-1.5">
                    {dealer.brandsAuthorized.map((b) => (
                      <span key={b._id} className="bg-primary/5 text-primary text-[9px] uppercase font-extrabold px-2 py-0.5 rounded">
                        {b.name}
                      </span>
                    ))}
                  </div>
                )}

                {/* Contacts & working hours */}
                <div className="space-y-2 border-t border-gray-50 pt-4 text-xs font-semibold text-gray-500">
                  <div className="flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-gray-400" />
                    <span className="text-gray-800">{dealer.address}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Phone className="w-4 h-4 text-gray-400" />
                    <span className="text-gray-800">{dealer.phone}</span>
                  </div>
                  {dealer.email && (
                    <div className="flex items-center gap-2">
                      <Mail className="w-4 h-4 text-gray-400" />
                      <span className="text-gray-800">{dealer.email}</span>
                    </div>
                  )}
                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4 text-gray-400" />
                    <span>{dealer.workingHours}</span>
                  </div>
                </div>

                {/* Reviews listing inside dealer */}
                {dealer.reviews && dealer.reviews.length > 0 && (
                  <div className="border-t border-gray-50 pt-4 space-y-3">
                    <p className="text-[10px] text-gray-400 font-extrabold uppercase tracking-wide">Customer Reviews</p>
                    <div className="space-y-2 max-h-32 overflow-y-auto">
                      {dealer.reviews.map((rev) => (
                        <div key={rev._id} className="bg-bg-custom rounded-lg p-2.5 text-[11px] font-semibold text-gray-700">
                          <div className="flex justify-between items-center mb-1">
                            <span className="text-gray-900 font-extrabold">{rev.name}</span>
                            <span className="text-accent font-bold flex items-center gap-0.5">
                              {rev.rating} ★
                            </span>
                          </div>
                          <p className="text-gray-500 font-medium leading-normal">{rev.comment}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Action Buttons */}
              <div className="border-t border-gray-100 pt-4 flex items-center justify-between gap-4">
                <button
                  onClick={() => {
                    setActiveDealerForReview(
                      activeDealerForReview === dealer._id ? null : dealer._id
                    );
                    setReviewError('');
                  }}
                  className="text-xs font-bold text-primary hover:underline flex items-center gap-1 cursor-pointer"
                >
                  <MessageSquare className="w-3.5 h-3.5" />
                  {activeDealerForReview === dealer._id ? 'Cancel Review' : 'Write a Review'}
                </button>
                
                <button
                  onClick={() => handleOpenEnquiry(dealer)}
                  className="bg-primary hover:bg-secondary text-white text-xs font-bold px-6 py-2 rounded-full cursor-pointer shadow-sm"
                >
                  Contact Dealer
                </button>
              </div>

              {/* Review Form Drawer/Panel */}
              {activeDealerForReview === dealer._id && (
                <form
                  onSubmit={(e) => handleReviewSubmit(e, dealer._id)}
                  className="bg-bg-custom border border-border-custom rounded-xl p-4 space-y-3.5 text-xs font-bold mt-4"
                >
                  <h4 className="font-extrabold text-gray-900">Add Rating & Review</h4>
                  {reviewError && (
                    <div className="bg-danger/10 text-danger p-2.5 rounded-lg flex items-center gap-1.5 text-[10px]">
                      <AlertCircle className="w-3.5 h-3.5" />
                      <span>{reviewError}</span>
                    </div>
                  )}

                  <div className="flex items-center gap-2">
                    <span className="text-gray-500">Rating:</span>
                    <select
                      value={reviewRating}
                      onChange={(e) => setReviewRating(e.target.value)}
                      className="border border-gray-200 rounded p-1.5 bg-white text-gray-800"
                    >
                      <option value="5">5 Stars (Excellent)</option>
                      <option value="4">4 Stars (Very Good)</option>
                      <option value="3">3 Stars (Average)</option>
                      <option value="2">2 Stars (Poor)</option>
                      <option value="1">1 Star (Very Bad)</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-gray-500 mb-1">Your Comment:</label>
                    <textarea
                      rows="2"
                      required
                      value={reviewComment}
                      onChange={(e) => setReviewComment(e.target.value)}
                      placeholder="Share your buying/servicing experience..."
                      className="w-full border border-gray-200 rounded p-2 focus:outline-none focus:border-primary text-gray-800 bg-white"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={reviewSubmitting}
                    className="bg-primary hover:bg-secondary text-white font-extrabold px-4 py-2 rounded-lg cursor-pointer disabled:opacity-50"
                  >
                    {reviewSubmitting ? 'Submitting...' : 'Submit Rating'}
                  </button>
                </form>
              )}

            </div>
          ))}
        </div>
      )}

      {/* Enquiry Capture Modal */}
      <LeadFormModal
        isOpen={isEnquiryOpen}
        onClose={() => setIsEnquiryOpen(false)}
        enquiryType="Dealer Enquiry"
        referenceItem={selectedDealer}
        referenceType="Dealer"
      />

    </div>
  );
}
