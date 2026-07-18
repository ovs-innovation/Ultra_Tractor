import React from 'react';

export default function TermsPage() {
  return (
    <div className="max-w-3xl mx-auto px-4 py-12 space-y-6 text-sm text-gray-700 leading-relaxed font-semibold">
      <h1 className="text-3xl font-black text-gray-900 tracking-tight leading-none text-center">Terms of Use</h1>
      <p className="text-xs text-gray-400 font-bold border-b border-gray-100 pb-2">Last Updated: July 2026</p>
      
      <p>
        Welcome to Ultra Tractor (referred to as "the Platform"). By accessing or using our websites, comparison calculators, dealer locators, and lead submission tools, you agree to comply with and be bound by the following Terms of Use.
      </p>

      <div className="space-y-2">
        <h2 className="text-base font-black text-gray-900 uppercase tracking-wide">1. Pricing & Information Accuracy</h2>
        <p className="text-xs text-gray-500 font-medium">
          Tractor, implement, and harvester pricing information published on the Platform represent average ex-showroom forecasts. Local authorized dealers determine final on-road prices. We do not guarantee spec configurations and suggest cross-checking with official brochures.
        </p>
      </div>

      <div className="space-y-2">
        <h2 className="text-base font-black text-gray-900 uppercase tracking-wide">2. Lead Submission Consent</h2>
        <p className="text-xs text-gray-500 font-medium">
          By clicking "Submit Enquiry", "Get Best Price", or "Book Demo drive", you consent to let our representatives and authorized brand dealerships contact you via phone, SMS, or email.
        </p>
      </div>
    </div>
  );
}
