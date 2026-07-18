'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { X, Scale, Calculator, ArrowLeft, RefreshCw, MessageSquare } from 'lucide-react';
import { useCompare } from '../../context/CompareContext';
import LeadFormModal from '../../components/LeadFormModal';

export default function ComparePage() {
  const { compareList, removeFromCompare, clearCompare } = useCompare();

  const [isEnquiryOpen, setIsEnquiryOpen] = useState(false);
  const [selectedTractor, setSelectedTractor] = useState(null);

  const triggerEnquiry = (tractor) => {
    setSelectedTractor(tractor);
    setIsEnquiryOpen(true);
  };

  if (compareList.length === 0) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20 text-center space-y-6">
        <div className="bg-primary/5 rounded-full p-6 w-max mx-auto text-primary">
          <Scale className="w-16 h-16" />
        </div>
        <h1 className="text-2xl sm:text-3.5xl font-black text-gray-900 tracking-tight leading-none">
          Comparison Queue is Empty
        </h1>
        <p className="text-xs text-gray-500 max-w-sm mx-auto leading-relaxed">
          Please explore tractors and select the "Compare" checkbox on up to 4 models to compare their specifications side-by-side.
        </p>
        <Link
          href="/tractors"
          className="bg-primary hover:bg-secondary text-white font-bold px-8 py-3 rounded-full inline-flex items-center gap-2 shadow-md"
        >
          Browse Tractors
        </Link>
      </div>
    );
  }

  // Specification Keys to render in table rows
  const specFields = [
    { label: 'Ex-Showroom Price', key: 'price', suffix: ' Lakh*' },
    { label: 'Horsepower', key: 'horsepower', suffix: ' HP' },
    { label: 'PTO Power', key: 'ptoHP', suffix: ' HP' },
    { label: 'Engine Capacity', key: 'engineCC', suffix: ' CC' },
    { label: 'No. of Cylinders', key: 'cylinders', suffix: '' },
    { label: 'Gearbox', key: 'gearbox', suffix: '' },
    { label: 'Transmission', key: 'transmission', suffix: '' },
    { label: 'Clutch Type', key: 'clutch', suffix: '' },
    { label: 'Steering', key: 'steering', suffix: '' },
    { label: 'Brakes', key: 'brakes', suffix: '' },
    { label: 'Fuel Tank', key: 'fuelTank', suffix: ' Liters' },
    { label: 'Lift Capacity', key: 'liftCapacity', suffix: ' kg' },
    { label: 'Ground Clearance', key: 'groundClearance', suffix: ' mm' },
    { label: 'Wheelbase', key: 'wheelbase', suffix: ' mm' },
    { label: 'Warranty', key: 'warranty', suffix: '' },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-4 border-b border-gray-100 pb-6">
        <div>
          <span className="text-[10px] text-accent uppercase font-black tracking-widest block">Compare Tool</span>
          <h1 className="text-3xl font-black text-gray-900 tracking-tight mt-0.5">Tractor Specifications Comparison</h1>
          <p className="text-xs text-gray-500 font-semibold mt-1">
            Analyzing {compareList.length} model specs. Highlight variations to choose the best option.
          </p>
        </div>

        <div className="flex gap-2">
          <Link
            href="/tractors"
            className="border border-gray-200 text-gray-600 hover:bg-gray-50 text-xs font-bold px-4 py-2.5 rounded-full inline-flex items-center gap-1 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Back to Search
          </Link>
          <button
            onClick={clearCompare}
            className="bg-primary hover:bg-secondary text-white text-xs font-bold px-4 py-2.5 rounded-full inline-flex items-center gap-1 cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" /> Reset Matrix
          </button>
        </div>
      </div>

      {/* Comparison Grid Table */}
      <div className="bg-white border border-gray-150 rounded-2xl shadow-sm overflow-hidden overflow-x-auto">
        <table className="w-full text-left border-collapse text-xs font-semibold text-gray-700 min-w-[700px]">
          
          {/* Card Headings */}
          <thead>
            <tr className="bg-primary/5 text-gray-900 border-b border-gray-150">
              <th className="p-4 w-1/5 font-black text-sm uppercase tracking-wider text-gray-500 border-r border-gray-100">
                Specifications
              </th>
              {compareList.map((tractor) => (
                <th key={tractor._id} className="p-4 text-center border-r border-gray-100 relative group min-w-[200px] vertical-align-top">
                  
                  {/* Remove Button */}
                  <button
                    onClick={() => removeFromCompare(tractor._id)}
                    className="absolute top-2 right-2 p-1 rounded-full hover:bg-gray-100 text-gray-400 hover:text-danger cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>

                  <div className="space-y-2 mt-4">
                    <span className="text-[9px] uppercase font-extrabold text-accent bg-primary px-2 py-0.5 rounded-md">
                      {tractor.brand?.name || 'Tractor'}
                    </span>
                    <h3 className="font-extrabold text-gray-900 line-clamp-1 leading-snug">{tractor.modelName}</h3>
                    <p className="text-[10px] text-gray-400">{tractor.category} • {tractor.horsepower} HP</p>
                    <p className="text-sm font-black text-primary">₹ {tractor.price} Lakh*</p>
                  </div>

                  <div className="pt-3 border-t border-gray-50 mt-3 flex flex-col gap-1.5 max-w-[160px] mx-auto">
                    <button
                      onClick={() => triggerEnquiry(tractor)}
                      className="bg-primary hover:bg-secondary text-white font-extrabold py-2 rounded-full text-[10px] shadow-sm transition-colors cursor-pointer flex items-center justify-center gap-1"
                    >
                      <MessageSquare className="w-3.5 h-3.5" /> Best Price
                    </button>
                    <Link
                      href={`/tractors/${tractor.slug}`}
                      className="border border-primary text-primary hover:bg-primary/5 font-bold py-2 rounded-full text-[10px] text-center"
                    >
                      View Details
                    </Link>
                  </div>

                </th>
              ))}
              {/* Pad empty columns if less than 4 compared */}
              {Array.from({ length: Math.max(0, 4 - compareList.length) }).map((_, i) => (
                <th key={i} className="p-4 border-r border-gray-100 bg-gray-50/50 min-w-[200px] text-center text-gray-300 italic font-medium">
                  Select model to compare
                </th>
              ))}
            </tr>
          </thead>

          {/* Table Body rows */}
          <tbody className="divide-y divide-gray-100">
            {specFields.map((field) => (
              <tr key={field.key} className="hover:bg-gray-50/50">
                <td className="p-4 font-black text-gray-800 border-r border-gray-100 bg-gray-50/50 uppercase tracking-wide text-[10px]">
                  {field.label}
                </td>
                {compareList.map((tractor) => (
                  <td key={tractor._id} className="p-4 text-center border-r border-gray-100 text-gray-900 font-bold">
                    {tractor[field.key] !== undefined && tractor[field.key] !== null
                      ? `${tractor[field.key]}${field.suffix}`
                      : 'N/A'}
                  </td>
                ))}
                {/* Empty cells padding */}
                {Array.from({ length: Math.max(0, 4 - compareList.length) }).map((_, i) => (
                  <td key={i} className="p-4 border-r border-gray-100 bg-gray-50/20 text-center text-gray-200">
                    -
                  </td>
                ))}
              </tr>
            ))}
          </tbody>

        </table>
      </div>

      {/* Enquiry popup */}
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
