'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { Search, SlidersHorizontal, Scale, RefreshCw } from 'lucide-react';
import TractorCard from '../../components/TractorCard';
import LeadFormModal from '../../components/LeadFormModal';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

function TractorsContent() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const [tractors, setTractors] = useState([]);
  const [brands, setBrands] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filters State
  const [selectedBrand, setSelectedBrand] = useState(searchParams.get('brand') || '');
  const [selectedCategory, setSelectedCategory] = useState(searchParams.get('category') || '');
  const [minHP, setMinHP] = useState(searchParams.get('minHP') || '');
  const [maxHP, setMaxHP] = useState(searchParams.get('maxHP') || '');
  const [minPrice, setMinPrice] = useState(searchParams.get('minPrice') || '');
  const [maxPrice, setMaxPrice] = useState(searchParams.get('maxPrice') || '');
  const [selectedTransmission, setSelectedTransmission] = useState(searchParams.get('transmission') || '');
  const [selectedFuel, setSelectedFuel] = useState(searchParams.get('fuel') || '');
  const [sortBy, setSortBy] = useState(searchParams.get('sort') || '-createdAt');
  const [searchQuery, setSearchQuery] = useState(searchParams.get('search') || '');

  // Enquiry modal
  const [isEnquiryOpen, setIsEnquiryOpen] = useState(false);
  const [selectedTractor, setSelectedTractor] = useState(null);

  // Fetch Brands and initial Tractors
  useEffect(() => {
    const fetchBrands = async () => {
      try {
        const res = await fetch(`${API_URL}/brands`);
        const json = await res.json();
        if (json.success) setBrands(json.data);
      } catch (e) {
        console.error('Failed fetching brands:', e);
      }
    };
    fetchBrands();
  }, []);

  // Fetch Tractors based on filters
  const fetchTractors = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      params.append('status', 'Published');
      if (selectedBrand) params.append('brand', selectedBrand);
      if (selectedCategory) params.append('category', selectedCategory);
      if (minHP) params.append('minHP', minHP);
      if (maxHP) params.append('maxHP', maxHP);
      if (minPrice) params.append('minPrice', minPrice);
      if (maxPrice) params.append('maxPrice', maxPrice);
      if (selectedTransmission) params.append('transmission', selectedTransmission);
      if (selectedFuel) params.append('search', selectedFuel); // map fuel as keyword search if not separate field
      if (sortBy) params.append('sort', sortBy);
      if (searchQuery) params.append('search', searchQuery);

      const res = await fetch(`${API_URL}/tractors?${params.toString()}`);
      const json = await res.json();
      if (json.success) {
        setTractors(json.data);
      }
    } catch (e) {
      console.error('Failed fetching tractors:', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTractors();
  }, [selectedBrand, selectedCategory, minHP, maxHP, minPrice, maxPrice, selectedTransmission, selectedFuel, sortBy, searchQuery]);

  const handleClearFilters = () => {
    setSelectedBrand('');
    setSelectedCategory('');
    setMinHP('');
    setMaxHP('');
    setMinPrice('');
    setMaxPrice('');
    setSelectedTransmission('');
    setSelectedFuel('');
    setSortBy('-createdAt');
    setSearchQuery('');
    router.push('/tractors');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      
      {/* Page Title & Search Bar */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border-b border-gray-100 pb-6">
        <div>
          <span className="text-[10px] text-accent uppercase font-black tracking-widest block">Marketplace</span>
          <h1 className="text-3xl font-black text-gray-900 tracking-tight mt-0.5">Explore All Tractors</h1>
          <p className="text-xs text-gray-500 font-semibold mt-1">
            Browse through {tractors.length} matches. Filter by brand, budget or power.
          </p>
        </div>

        {/* Local search input */}
        <div className="relative w-full md:max-w-xs">
          <input
            type="text"
            placeholder="Search within results..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-white border border-gray-200 rounded-full px-4 py-2.5 pl-10 text-sm text-gray-800 focus:outline-none focus:border-primary"
          />
          <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-3.5" />
        </div>
      </div>

      {/* Main Grid: Left Filters, Right Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Left Side: Filter Sidebar */}
        <aside className="lg:col-span-3 bg-white border border-gray-150 rounded-2xl p-6 shadow-sm space-y-6 lg:sticky lg:top-24">
          <div className="flex items-center justify-between border-b border-gray-100 pb-3">
            <span className="font-extrabold text-gray-900 flex items-center gap-1.5 text-sm">
              <SlidersHorizontal className="w-4 h-4 text-primary" />
              Filter Tools
            </span>
            <button
              onClick={handleClearFilters}
              className="text-[10px] text-primary hover:underline font-bold uppercase"
            >
              Clear All
            </button>
          </div>

          {/* Brands Filter */}
          <div className="space-y-2.5">
            <label className="block text-xs font-black text-gray-800 uppercase tracking-wider">Brand Name</label>
            <select
              value={selectedBrand}
              onChange={(e) => setSelectedBrand(e.target.value)}
              className="w-full border border-gray-200 rounded-lg p-2.5 bg-gray-50 text-xs text-gray-850 focus:outline-none"
            >
              <option value="">Select Brand</option>
              {brands.map((b) => (
                <option key={b._id} value={b._id}>{b.name}</option>
              ))}
            </select>
          </div>

          {/* Category Filter */}
          <div className="space-y-2.5">
            <label className="block text-xs font-black text-gray-800 uppercase tracking-wider">Category</label>
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="w-full border border-gray-200 rounded-lg p-2.5 bg-gray-50 text-xs text-gray-855 focus:outline-none"
            >
              <option value="">Select Category</option>
              <option value="Mini Tractor">Mini Tractor</option>
              <option value="Utility Tractor">Utility Tractor</option>
              <option value="4WD Tractor">4WD Tractor</option>
            </select>
          </div>

          {/* HP Range Filter */}
          <div className="space-y-2.5">
            <label className="block text-xs font-black text-gray-800 uppercase tracking-wider">Horsepower (HP)</label>
            <div className="grid grid-cols-2 gap-2">
              <input
                type="number"
                placeholder="Min HP"
                value={minHP}
                onChange={(e) => setMinHP(e.target.value)}
                className="w-full border border-gray-200 rounded-lg p-2 text-xs text-gray-800 focus:outline-none focus:border-primary"
              />
              <input
                type="number"
                placeholder="Max HP"
                value={maxHP}
                onChange={(e) => setMaxHP(e.target.value)}
                className="w-full border border-gray-200 rounded-lg p-2 text-xs text-gray-800 focus:outline-none focus:border-primary"
              />
            </div>
          </div>

          {/* Price Range Filter */}
          <div className="space-y-2.5">
            <label className="block text-xs font-black text-gray-800 uppercase tracking-wider">Price (Lakhs)</label>
            <div className="grid grid-cols-2 gap-2">
              <input
                type="number"
                placeholder="Min Lakhs"
                value={minPrice}
                onChange={(e) => setMinPrice(e.target.value)}
                className="w-full border border-gray-200 rounded-lg p-2 text-xs text-gray-800 focus:outline-none focus:border-primary"
              />
              <input
                type="number"
                placeholder="Max Lakhs"
                value={maxPrice}
                onChange={(e) => setMaxPrice(e.target.value)}
                className="w-full border border-gray-200 rounded-lg p-2 text-xs text-gray-800 focus:outline-none focus:border-primary"
              />
            </div>
          </div>

          {/* Sort By Selector */}
          <div className="space-y-2.5">
            <label className="block text-xs font-black text-gray-800 uppercase tracking-wider">Sort Order</label>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="w-full border border-gray-200 rounded-lg p-2.5 bg-gray-50 text-xs text-gray-855 focus:outline-none"
            >
              <option value="-createdAt">New Arrivals</option>
              <option value="price">Price: Low to High</option>
              <option value="-price">Price: High to Low</option>
              <option value="horsepower">HP: Low to High</option>
              <option value="-horsepower">HP: High to Low</option>
            </select>
          </div>

          {/* Transmission Filter */}
          <div className="space-y-2.5">
            <label className="block text-xs font-black text-gray-800 uppercase tracking-wider">Transmission</label>
            <select
              value={selectedTransmission}
              onChange={(e) => setSelectedTransmission(e.target.value)}
              className="w-full border border-gray-200 rounded-lg p-2.5 bg-gray-50 text-xs text-gray-855 focus:outline-none"
            >
              <option value="">Any Transmission</option>
              <option value="Constant Mesh">Constant Mesh</option>
              <option value="Partial Constant Mesh">Partial Constant Mesh</option>
              <option value="Synchromesh">Synchromesh</option>
              <option value="Collar Shift">Collar Shift</option>
            </select>
          </div>

          {/* Fuel Selector */}
          <div className="space-y-2.5">
            <label className="block text-xs font-black text-gray-800 uppercase tracking-wider">Fuel / Drive Type</label>
            <select
              value={selectedFuel}
              onChange={(e) => setSelectedFuel(e.target.value)}
              className="w-full border border-gray-200 rounded-lg p-2.5 bg-gray-50 text-xs text-gray-855 focus:outline-none"
            >
              <option value="">Any Fuel Type</option>
              <option value="Diesel">Diesel Power</option>
              <option value="Electric">Electric / Green Power</option>
            </select>
          </div>
        </aside>

        {/* Right Side: Tractors Grid */}
        <main className="lg:col-span-9 space-y-6">
          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <div key={i} className="bg-gray-100 rounded-2xl h-96 animate-pulse"></div>
              ))}
            </div>
          ) : tractors.length === 0 ? (
            <div className="bg-white border border-gray-150 rounded-2xl p-16 text-center space-y-4">
              <RefreshCw className="w-12 h-12 text-gray-300 mx-auto" />
              <h3 className="text-lg font-black text-gray-800">No Tractors Found</h3>
              <p className="text-xs text-gray-500 max-w-xs mx-auto">
                We could not find any models matching your query parameters. Try resetting your filter tools.
              </p>
              <button
                onClick={handleClearFilters}
                className="bg-primary hover:bg-secondary text-white text-xs font-bold px-6 py-2 rounded-full cursor-pointer"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
              {tractors.map((tractor) => (
                <TractorCard
                  key={tractor._id}
                  tractor={tractor}
                  onEnquiryClick={(t) => {
                    setSelectedTractor(t);
                    setIsEnquiryOpen(true);
                  }}
                />
              ))}
            </div>
          )}
        </main>
      </div>

      {/* Enquiry Form modal */}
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

export default function TractorsPage() {
  return (
    <Suspense fallback={<div className="p-12 text-center">Loading tractors marketplace...</div>}>
      <TractorsContent />
    </Suspense>
  );
}
