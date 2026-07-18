'use client';

import React, { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import TractorCard from '../../../components/TractorCard';
import LeadFormModal from '../../../components/LeadFormModal';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';
const IMAGE_URL = process.env.NEXT_PUBLIC_IMAGE_URL || 'http://localhost:5000/uploads';

export default function BrandDetailsPage() {
  const { slug } = useParams();
  const router = useRouter();

  const [brand, setBrand] = useState(null);
  const [tractors, setTractors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Enquiry modal control
  const [isEnquiryOpen, setIsEnquiryOpen] = useState(false);
  const [selectedTractor, setSelectedTractor] = useState(null);

  useEffect(() => {
    if (!slug) return;

    const fetchBrandData = async () => {
      try {
        const brandRes = await fetch(`${API_URL}/brands/${slug}`);
        const brandJson = await brandRes.json();

        if (brandJson.success) {
          setBrand(brandJson.data);
          
          // Fetch tractors of this brand
          const tractorsRes = await fetch(`${API_URL}/tractors?brand=${brandJson.data._id}&status=Published`);
          const tractorsJson = await tractorsRes.json();
          if (tractorsJson.success) {
            setTractors(tractorsJson.data);
          }
        } else {
          setError(brandJson.message || 'Brand not found');
        }
      } catch (err) {
        setError('Failed to fetch brand catalog details');
      } finally {
        setLoading(false);
      }
    };

    fetchBrandData();
  }, [slug]);

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center text-sm font-bold text-gray-500">
        Loading brand catalog...
      </div>
    );
  }

  if (error || !brand) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center text-danger font-bold">
        {error || 'Selected manufacturer could not be loaded.'}
      </div>
    );
  }

  const openEnquiry = (tractor) => {
    setSelectedTractor(tractor);
    setIsEnquiryOpen(true);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-10">
      
      {/* Back button */}
      <button
        onClick={() => router.push('/brands')}
        className="flex items-center gap-1.5 text-xs font-bold text-gray-500 hover:text-primary uppercase cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" /> Back to Brands
      </button>

      {/* Brand Profile Banner */}
      <div className="bg-white border border-gray-150 rounded-2xl p-6 sm:p-8 shadow-sm flex flex-col md:flex-row items-center gap-6">
        <div className="w-32 h-32 flex items-center justify-center border border-gray-100 rounded-xl bg-gray-50 flex-shrink-0">
          {brand.logo ? (
            <img src={`${IMAGE_URL}/${brand.logo}`} alt={brand.name} className="max-h-24 max-w-24 object-contain" />
          ) : (
            <span className="text-xl font-black text-primary">{brand.name}</span>
          )}
        </div>
        <div className="text-center md:text-left space-y-2">
          <h1 className="text-3xl font-black text-gray-900 tracking-tight leading-none">
            {brand.name} Catalog
          </h1>
          <p className="text-xs text-gray-500 font-semibold max-w-2xl leading-relaxed">
            {brand.description || 'Explore prices, specifications, variants, and localized authorized dealer structures.'}
          </p>
        </div>
      </div>

      {/* Tractor grid */}
      <div className="space-y-6">
        <div>
          <h2 className="text-xl font-black text-gray-950 tracking-tight">
            Available Models ({tractors.length})
          </h2>
          <p className="text-[10px] text-gray-400 font-bold uppercase mt-0.5">
            Verified ex-showroom price configurations
          </p>
        </div>

        {tractors.length === 0 ? (
          <div className="bg-white border border-gray-150 rounded-2xl p-16 text-center text-gray-400 italic">
            Currently, no tractor models are published under this brand.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {tractors.map((tractor) => (
              <TractorCard
                key={tractor._id}
                tractor={tractor}
                onEnquiryClick={openEnquiry}
              />
            ))}
          </div>
        )}
      </div>

      {/* Enquiry Form */}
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
