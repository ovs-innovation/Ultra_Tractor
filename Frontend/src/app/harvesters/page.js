'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { HelpCircle, SlidersHorizontal, Scale, RefreshCw } from 'lucide-react';
import LeadFormModal from '../../components/LeadFormModal';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';
const IMAGE_URL = process.env.NEXT_PUBLIC_IMAGE_URL || 'http://localhost:5000/uploads';

const HARVESTER_TYPES = [
  'Combine Harvester', 'Mini Harvester', 'Rice Harvester', 
  'Wheat Harvester', 'Sugarcane Harvester'
];

function HarvestersContent() {
  const searchParams = useSearchParams();

  const [harvesters, setHarvesters] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [selectedType, setSelectedType] = useState(searchParams.get('type') || '');
  const [selectedBrand, setSelectedBrand] = useState('');

  // Enquiry modal
  const [isEnquiryOpen, setIsEnquiryOpen] = useState(false);
  const [selectedHarvester, setSelectedHarvester] = useState(null);

  const fetchHarvesters = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      params.append('status', 'Published');
      if (selectedType) params.append('type', selectedType);
      if (selectedBrand) params.append('brand', selectedBrand);

      const res = await fetch(`${API_URL}/harvesters?${params.toString()}`);
      const json = await res.json();
      if (json.success) {
        setHarvesters(json.data);
      }
    } catch (e) {
      console.error('Failed fetching harvesters:', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHarvesters();
  }, [selectedType, selectedBrand]);

  const handleClearFilters = () => {
    setSelectedType('');
    setSelectedBrand('');
  };

  const handleOpenEnquiry = (harvester) => {
    setSelectedHarvester(harvester);
    setIsEnquiryOpen(true);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      
      {/* Title */}
      <div className="border-b border-gray-100 pb-6">
        <span className="text-[10px] text-accent uppercase font-black tracking-widest block">Heavy Machinery</span>
        <h1 className="text-3xl font-black text-gray-900 tracking-tight mt-0.5">Crop Harvesters Catalogue</h1>
        <p className="text-xs text-gray-500 font-semibold mt-1">
          Explore combine harvesters, mini-harvesters, paddy crawlers, and heavy sugarcane threshing machines.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Sidebar filters */}
        <aside className="lg:col-span-3 bg-white border border-gray-150 rounded-2xl p-6 shadow-sm space-y-6">
          <div className="flex items-center justify-between border-b border-gray-100 pb-3">
            <span className="font-extrabold text-gray-900 flex items-center gap-1.5 text-sm">
              <SlidersHorizontal className="w-4 h-4 text-primary" />
              Filter Tools
            </span>
            <button
              onClick={handleClearFilters}
              className="text-[10px] text-primary hover:underline font-bold uppercase cursor-pointer"
            >
              Clear
            </button>
          </div>

          <div>
            <label className="block text-xs font-black text-gray-800 uppercase tracking-wider mb-2">Harvester Type</label>
            <select
              value={selectedType}
              onChange={(e) => setSelectedType(e.target.value)}
              className="w-full border border-gray-200 rounded-lg p-2.5 bg-gray-50 text-xs text-gray-855 focus:outline-none"
            >
              <option value="">All Types</option>
              {HARVESTER_TYPES.map((type) => (
                <option key={type} value={type}>{type}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-black text-gray-800 uppercase tracking-wider mb-2">Brand / Maker</label>
            <input
              type="text"
              placeholder="e.g. Kartar, Preet"
              value={selectedBrand}
              onChange={(e) => setSelectedBrand(e.target.value)}
              className="w-full border border-gray-200 rounded-lg p-2.5 text-xs text-gray-800 focus:outline-none focus:border-primary"
            />
          </div>
        </aside>

        {/* Listings Grid */}
        <main className="lg:col-span-9">
          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
              {[1, 2, 3].map((i) => (
                <div key={i} className="bg-gray-100 rounded-2xl h-80 animate-pulse"></div>
              ))}
            </div>
          ) : harvesters.length === 0 ? (
            <div className="bg-white border border-gray-150 rounded-2xl p-16 text-center space-y-4 max-w-sm mx-auto">
              <RefreshCw className="w-10 h-10 text-gray-300 mx-auto animate-spin" />
              <h3 className="text-base font-black text-gray-800">No Harvesters Found</h3>
              <p className="text-xs text-gray-500">
                Try resetting parameters to fetch active listings.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {harvesters.map((harv) => (
                <div key={harv._id} className="bg-white border border-gray-150 rounded-2xl overflow-hidden shadow-sm flex flex-col justify-between group animate-fade-in">
                  <div className="h-44 bg-gray-50 flex items-center justify-center p-4 relative">
                    <span className="absolute top-3 left-3 bg-primary text-white text-[9px] uppercase font-black px-2 py-0.5 rounded shadow-sm">
                      {harv.type}
                    </span>
                    {harv.thumbnail ? (
                      <img src={`${IMAGE_URL}/${harv.thumbnail}`} alt={harv.name} className="max-h-full object-contain" />
                    ) : (
                      <div className="text-center p-4">
                        <span className="text-xs uppercase font-extrabold text-accent bg-primary px-2.5 py-0.5 rounded-full block mb-2">{harv.brand}</span>
                        <span className="text-xs font-black text-gray-700 leading-snug">{harv.name}</span>
                      </div>
                    )}
                  </div>

                  <div className="p-5 space-y-4">
                    <div>
                      <h3 className="font-extrabold text-gray-900 text-sm leading-snug">{harv.name}</h3>
                      <p className="text-[10px] text-gray-400 font-semibold mt-0.5">Engine Power: {harv.horsepower} HP</p>
                    </div>

                    <div className="border-t border-gray-50 pt-3 space-y-3.5">
                      <div className="flex justify-between items-baseline">
                        <span className="text-[10px] text-gray-400 font-extrabold">Price (INR)</span>
                        <span className="text-base font-black text-primary">₹ {harv.price?.toLocaleString('en-IN')}*</span>
                      </div>

                      <button
                        onClick={() => handleOpenEnquiry(harv)}
                        className="w-full bg-primary hover:bg-secondary text-white font-extrabold py-2 rounded-full text-xs shadow-sm transition-colors cursor-pointer"
                      >
                        Get Best Price
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </main>
      </div>

      <LeadFormModal
        isOpen={isEnquiryOpen}
        onClose={() => setIsEnquiryOpen(false)}
        enquiryType="Get Best Price"
        referenceItem={selectedHarvester}
        referenceType="Harvester"
      />

    </div>
  );
}

export default function HarvestersPage() {
  return (
    <Suspense fallback={<div className="p-12 text-center">Loading harvesters catalogue...</div>}>
      <HarvestersContent />
    </Suspense>
  );
}
