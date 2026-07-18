'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { ChevronRight } from 'lucide-react';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';
const IMAGE_URL = process.env.NEXT_PUBLIC_IMAGE_URL || 'http://localhost:5000/uploads';

export default function BrandsPage() {
  const [brands, setBrands] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchBrands = async () => {
      try {
        const res = await fetch(`${API_URL}/brands`);
        const json = await res.json();
        if (json.success) {
          setBrands(json.data);
        }
      } catch (err) {
        console.error('Failed to fetch brands:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchBrands();
  }, []);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
      
      {/* Header */}
      <div className="text-center max-w-xl mx-auto space-y-2">
        <span className="text-[10px] text-accent uppercase font-black tracking-widest block">Manufacturers</span>
        <h1 className="text-3xl sm:text-4.5xl font-black text-gray-900 tracking-tight leading-none">Tractor Brands in India</h1>
        <p className="text-xs text-gray-500 font-semibold leading-relaxed">
          Compare specifications and explore full tractor catalogs of India\'s leading agricultural companies.
        </p>
      </div>

      {loading ? (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-6">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="bg-gray-100 rounded-2xl h-36 animate-pulse"></div>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6">
          {brands.map((brand) => (
            <Link
              key={brand._id}
              href={`/brands/${brand.slug}`}
              className="bg-white border border-gray-150 rounded-2xl p-6 flex flex-col justify-between items-center text-center gap-4 hover:border-primary transition-all shadow-sm group cursor-pointer"
            >
              <div className="h-16 w-full flex items-center justify-center text-primary bg-primary/5 rounded-xl font-black text-lg group-hover:bg-primary group-hover:text-white transition-colors">
                {brand.logo ? (
                  <img src={`${IMAGE_URL}/${brand.logo}`} alt={brand.name} className="h-12 object-contain p-1" />
                ) : (
                  brand.name
                )}
              </div>
              <div>
                <h3 className="font-extrabold text-gray-900 text-sm leading-snug group-hover:text-primary transition-colors">
                  {brand.name}
                </h3>
                <p className="text-[10px] text-gray-400 font-semibold mt-1.5 line-clamp-2">
                  {brand.description || 'Explore verified pricing and catalogs.'}
                </p>
              </div>
              <ChevronRight className="w-5 h-5 text-gray-300 mt-2 group-hover:text-primary transition-colors" />
            </Link>
          ))}
        </div>
      )}

    </div>
  );
}
