'use client';

import React, { useState } from 'react';
import { Save, ShieldCheck, Mail, Phone, Settings, Globe, ShieldAlert } from 'lucide-react';

export default function SystemSettingsPage() {
  const [formData, setFormData] = useState({
    companyName: 'Ultra Tractor',
    tagline: 'Powering Modern Agriculture',
    email: 'info@ultratractor.com',
    phone: '+91 98765 43210',
    address: 'Phase 8, Industrial Area, Mohali, Punjab - 160055',
    seoTitle: 'Ultra Tractor | India\'s Premium Tractor & Agricultural Marketplace',
    seoDescription: 'Find and compare new tractors, implements, crop harvesters, prices, and authorized showrooms in India.',
    rateInterestDefault: '10.5',
  });

  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleSave = (e) => {
    e.preventDefault();
    setSaving(true);
    setSuccess(false);
    
    // Simulate updating settings in database
    setTimeout(() => {
      setSaving(false);
      setSuccess(true);
    }, 1000);
  };

  return (
    <div className="space-y-6 text-xs font-semibold text-gray-500">
      
      {/* Header */}
      <div className="border-b border-gray-150 pb-4">
        <span className="text-[10px] text-accent uppercase font-black tracking-widest block">System Configuration</span>
        <h1 className="text-2.5xl font-black text-gray-900 tracking-tight mt-0.5">Control Settings</h1>
      </div>

      {success && (
        <div className="bg-success/10 text-success p-4 rounded-xl flex items-center gap-2 text-xs font-bold border border-success/15 max-w-xl">
          <ShieldCheck className="w-5 h-5" />
          <span>System SEO and company metadata settings updated successfully.</span>
        </div>
      )}

      {/* Settings form split */}
      <form onSubmit={handleSave} className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Left Side: General Profile & Details */}
        <div className="lg:col-span-8 bg-white border border-gray-150 rounded-2xl p-6 sm:p-8 shadow-sm space-y-6">
          <h3 className="font-extrabold text-gray-900 text-sm border-b border-gray-50 pb-2.5 uppercase tracking-wide">
            Corporate Profile Details
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs font-bold">
            <div className="space-y-1">
              <label className="text-gray-400">Company Name</label>
              <input
                type="text"
                required
                value={formData.companyName}
                onChange={(e) => setFormData({ ...formData, companyName: e.target.value })}
                className="w-full border border-gray-200 rounded-lg p-2.5 text-gray-800 text-xs focus:outline-none"
              />
            </div>
            <div className="space-y-1">
              <label className="text-gray-400">Company Tagline</label>
              <input
                type="text"
                required
                value={formData.tagline}
                onChange={(e) => setFormData({ ...formData, tagline: e.target.value })}
                className="w-full border border-gray-200 rounded-lg p-2.5 text-gray-800 text-xs focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs font-bold">
            <div className="space-y-1">
              <label className="text-gray-400">Public Contact Phone</label>
              <input
                type="text"
                required
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                className="w-full border border-gray-200 rounded-lg p-2.5 text-gray-800 text-xs focus:outline-none"
              />
            </div>
            <div className="space-y-1">
              <label className="text-gray-400">Public Contact Email</label>
              <input
                type="email"
                required
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                className="w-full border border-gray-200 rounded-lg p-2.5 text-gray-800 text-xs focus:outline-none"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-gray-400">Corporate Office Address</label>
            <input
              type="text"
              required
              value={formData.address}
              onChange={(e) => setFormData({ ...formData, address: e.target.value })}
              className="w-full border border-gray-200 rounded-lg p-2.5 text-gray-800 text-xs focus:outline-none"
            />
          </div>

          <div className="pt-2">
            <button
              type="submit"
              disabled={saving}
              className="bg-primary hover:bg-secondary disabled:opacity-50 text-white font-extrabold px-8 py-3 rounded-full flex items-center justify-center gap-1.5 shadow-md cursor-pointer transition-colors"
            >
              <Save className="w-4 h-4" />
              {saving ? 'Saving System configurations...' : 'Save Configurations'}
            </button>
          </div>
        </div>

        {/* Right Side: SEO & Financing */}
        <div className="lg:col-span-4 space-y-6">
          
          {/* SEO Metadata */}
          <div className="bg-white border border-gray-150 rounded-2xl p-6 shadow-sm space-y-4">
            <h3 className="font-extrabold text-gray-900 text-sm border-b border-gray-50 pb-2 uppercase tracking-wide">
              Global SEO Parameters
            </h3>

            <div className="space-y-1">
              <label className="text-gray-400">Meta Title Title Tag</label>
              <input
                type="text"
                required
                value={formData.seoTitle}
                onChange={(e) => setFormData({ ...formData, seoTitle: e.target.value })}
                className="w-full border border-gray-200 rounded-lg p-2 text-gray-800 text-xs focus:outline-none"
              />
            </div>

            <div className="space-y-1">
              <label className="text-gray-400">Meta Description</label>
              <textarea
                rows="4"
                required
                value={formData.seoDescription}
                onChange={(e) => setFormData({ ...formData, seoDescription: e.target.value })}
                className="w-full border border-gray-200 rounded-lg p-2 text-gray-800 text-xs focus:outline-none"
              />
            </div>
          </div>

          {/* EMI Defaults */}
          <div className="bg-white border border-gray-150 rounded-2xl p-6 shadow-sm space-y-4">
            <h3 className="font-extrabold text-gray-900 text-sm border-b border-gray-50 pb-2 uppercase tracking-wide">
              EMI defaults
            </h3>

            <div className="space-y-1">
              <label className="text-gray-400">Default Interest rate p.a. (%)</label>
              <input
                type="number"
                step="0.01"
                required
                value={formData.rateInterestDefault}
                onChange={(e) => setFormData({ ...formData, rateInterestDefault: e.target.value })}
                className="w-full border border-gray-200 rounded-lg p-2 text-gray-800 text-xs focus:outline-none"
              />
            </div>
          </div>

        </div>

      </form>

    </div>
  );
}
