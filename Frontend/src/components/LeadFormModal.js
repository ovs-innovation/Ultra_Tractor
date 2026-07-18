'use client';

import React, { useState } from 'react';
import { X, Send, CheckCircle, AlertCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

const STATES_DISTRICTS = {
  Punjab: ['Amritsar', 'Ludhiana', 'Patiala', 'Jalandhar', 'Bathinda'],
  Haryana: ['Karnal', 'Ambala', 'Hisar', 'Rohtak', 'Panipat'],
  Rajasthan: ['Jaipur', 'Jodhpur', 'Udaipur', 'Kota', 'Alwar'],
  UttarPradesh: ['Meerut', 'Lucknow', 'Kanpur', 'Agra', 'Varanasi'],
  Maharashtra: ['Pune', 'Mumbai', 'Nagpur', 'Nashik', 'Aurangabad'],
  Karnataka: ['Bangalore', 'Mysore', 'Hubli', 'Belgaum', 'Mangalore'],
};

export default function LeadFormModal({ isOpen, onClose, enquiryType, referenceItem, referenceType }) {
  const { user } = useAuth();

  const [formData, setFormData] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
    email: user?.email || '',
    state: user?.state || '',
    district: user?.district || '',
    message: '',
  });

  const [status, setStatus] = useState('idle'); // 'idle' | 'submitting' | 'success' | 'error'
  const [errorMsg, setErrorMsg] = useState('');

  if (!isOpen) return null;

  const handleStateChange = (e) => {
    setFormData({
      ...formData,
      state: e.target.value,
      district: '', // Reset district when state changes
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name || !formData.phone || !formData.state || !formData.district) {
      alert('Please fill in all required fields.');
      return;
    }

    if (!/^\d{10}$/.test(formData.phone)) {
      alert('Please enter a valid 10-digit mobile number.');
      return;
    }

    setStatus('submitting');
    try {
      const payload = {
        type: enquiryType || 'General',
        name: formData.name,
        phone: formData.phone,
        email: formData.email,
        state: formData.state,
        district: formData.district,
        message: formData.message || `Interested in: ${referenceItem?.modelName || referenceItem?.name || referenceItem?.dealerName || 'General Enquiry'}`,
      };

      if (referenceItem?._id) {
        payload.referenceId = referenceItem._id;
        payload.referenceType = referenceType || 'General';
      }

      const headers = { 'Content-Type': 'application/json' };
      const token = localStorage.getItem('token');
      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }

      const res = await fetch(`${API_URL}/enquiries`, {
        method: 'POST',
        headers,
        body: JSON.stringify(payload),
      });

      const json = await res.json();
      if (res.ok) {
        setStatus('success');
      } else {
        throw new Error(json.message || 'Submission failed');
      }
    } catch (err) {
      setStatus('error');
      setErrorMsg(err.message);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl w-full max-w-lg shadow-2xl overflow-hidden border border-gray-100 flex flex-col relative max-h-[90vh]">
        
        {/* Header */}
        <div className="bg-primary text-white p-6 border-b border-white/10 flex items-center justify-between">
          <div>
            <span className="text-[10px] text-accent uppercase font-black tracking-widest block mb-0.5">
              Enquiry Form
            </span>
            <h3 className="text-lg font-black tracking-tight leading-snug">
              {enquiryType}
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-white/10 transition-colors text-white cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Success / Error Message Banner */}
        {status === 'success' ? (
          <div className="p-10 flex flex-col items-center justify-center text-center space-y-4">
            <CheckCircle className="w-16 h-16 text-success animate-bounce" />
            <h4 className="text-xl font-extrabold text-gray-900">Enquiry Received!</h4>
            <p className="text-sm text-gray-500 max-w-sm">
              Thank you for choosing Ultra Tractor. Our sales executive will call you within 24 hours to guide you forward.
            </p>
            <button
              onClick={onClose}
              className="bg-primary hover:bg-secondary text-white font-bold px-6 py-2 rounded-full mt-4 cursor-pointer"
            >
              Close Window
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="p-6 overflow-y-auto space-y-4 flex-1">
            {status === 'error' && (
              <div className="bg-danger/10 text-danger p-3 rounded-lg flex items-center gap-2 text-xs font-semibold">
                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                <span>{errorMsg || 'Failed to submit enquiry. Please try again.'}</span>
              </div>
            )}

            {/* Reference info if available */}
            {referenceItem && (
              <div className="bg-bg-custom border border-border-custom rounded-xl p-3.5 flex items-center justify-between">
                <div>
                  <span className="text-[9px] uppercase font-bold text-gray-400 block leading-3">Selected Item</span>
                  <span className="text-sm font-extrabold text-gray-800">
                    {referenceItem.modelName || referenceItem.name || referenceItem.dealerName}
                  </span>
                </div>
                {referenceItem.price && (
                  <span className="text-xs font-black text-primary">₹ {referenceItem.price} Lakh*</span>
                )}
              </div>
            )}

            {/* Form Fields */}
            <div className="space-y-3.5 text-sm">
              <div>
                <label className="block text-xs font-bold text-gray-500 mb-1">Your Full Name *</label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="e.g. Gurpreet Singh"
                  className="w-full border border-gray-200 rounded-lg p-2.5 focus:outline-none focus:border-primary text-gray-800"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-bold text-gray-500 mb-1">Mobile Number *</label>
                  <input
                    type="tel"
                    required
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    placeholder="10-digit number"
                    className="w-full border border-gray-200 rounded-lg p-2.5 focus:outline-none focus:border-primary text-gray-800"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-500 mb-1">Email Address</label>
                  <input
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    placeholder="e.g. info@farm.com"
                    className="w-full border border-gray-200 rounded-lg p-2.5 focus:outline-none focus:border-primary text-gray-800"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-bold text-gray-500 mb-1">State *</label>
                  <select
                    required
                    value={formData.state}
                    onChange={handleStateChange}
                    className="w-full border border-gray-200 rounded-lg p-2.5 bg-white text-gray-800 focus:outline-none focus:border-primary"
                  >
                    <option value="">Select State</option>
                    {Object.keys(STATES_DISTRICTS).map((st) => (
                      <option key={st} value={st}>{st}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-500 mb-1">District *</label>
                  <select
                    required
                    value={formData.district}
                    onChange={(e) => setFormData({ ...formData, district: e.target.value })}
                    disabled={!formData.state}
                    className="w-full border border-gray-200 rounded-lg p-2.5 bg-white text-gray-800 focus:outline-none focus:border-primary disabled:opacity-50"
                  >
                    <option value="">Select District</option>
                    {formData.state &&
                      STATES_DISTRICTS[formData.state]?.map((dst) => (
                        <option key={dst} value={dst}>{dst}</option>
                      ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-500 mb-1">Message / Requirements</label>
                <textarea
                  rows="3"
                  value={formData.message}
                  onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                  placeholder="Tell us about your farming needs, soil type, or query details..."
                  className="w-full border border-gray-200 rounded-lg p-2.5 focus:outline-none focus:border-primary text-gray-800"
                />
              </div>
            </div>

            {/* Submit Button */}
            <div className="pt-4 border-t border-gray-100 flex items-center justify-between">
              <span className="text-[10px] text-gray-400">
                * We keep your details safe & secure.
              </span>
              <button
                type="submit"
                disabled={status === 'submitting'}
                className="bg-primary hover:bg-secondary disabled:opacity-50 text-white font-bold px-6 py-2.5 rounded-full flex items-center gap-2 shadow-md cursor-pointer transition-colors"
              >
                {status === 'submitting' ? 'Sending...' : 'Submit Enquiry'}
                <Send className="w-4 h-4" />
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
