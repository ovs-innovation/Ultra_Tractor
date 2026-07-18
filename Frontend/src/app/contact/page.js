'use client';

import React, { useState } from 'react';
import { Send, Mail, Phone, MapPin, CheckCircle, AlertCircle } from 'lucide-react';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

export default function ContactPage() {
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    email: '',
    state: '',
    district: '',
    message: '',
  });

  const [status, setStatus] = useState('idle'); // 'idle' | 'submitting' | 'success' | 'error'
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name || !formData.phone || !formData.message) {
      alert('Please fill in name, mobile number and your message.');
      return;
    }

    if (!/^\d{10}$/.test(formData.phone)) {
      alert('Please enter a valid 10-digit mobile number.');
      return;
    }

    setStatus('submitting');
    try {
      const payload = {
        type: 'General',
        name: formData.name,
        phone: formData.phone,
        email: formData.email,
        state: formData.state || 'N/A',
        district: formData.district || 'N/A',
        message: formData.message,
      };

      const res = await fetch(`${API_URL}/enquiries`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const json = await res.json();
      if (res.ok) {
        setStatus('success');
        setFormData({ name: '', phone: '', email: '', state: '', district: '', message: '' });
      } else {
        throw new Error(json.message || 'Submission failed');
      }
    } catch (err) {
      setStatus('error');
      setErrorMsg(err.message);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      
      {/* Contact information side panel */}
      <div className="lg:col-span-4 space-y-6 bg-primary text-white p-8 rounded-2xl border border-white/5 shadow-lg">
        <div>
          <span className="text-[10px] text-accent uppercase font-black tracking-widest block">Get in Touch</span>
          <h1 className="text-2xl sm:text-3.5xl font-black tracking-tight leading-none mt-1">Contact Us</h1>
          <p className="text-xs text-gray-200 mt-2 leading-relaxed">
            Have questions about a tractor spec, loan approval, or listing updates? Reach out to us.
          </p>
        </div>

        <div className="space-y-4 pt-4 border-t border-white/10 text-sm">
          <div className="flex items-start gap-3">
            <Phone className="w-5 h-5 text-accent mt-0.5" />
            <div>
              <p className="font-extrabold text-white">Call Helpline</p>
              <p className="text-xs text-gray-200">+91 1800-419-8765 (Toll Free)</p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <Mail className="w-5 h-5 text-accent mt-0.5" />
            <div>
              <p className="font-extrabold text-white">Email Address</p>
              <p className="text-xs text-gray-200">support@ultratractor.com</p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <MapPin className="w-5 h-5 text-accent mt-0.5" />
            <div>
              <p className="font-extrabold text-white">Head Office</p>
              <p className="text-xs text-gray-200">Chanakyapuri, New Delhi, India</p>
            </div>
          </div>
        </div>
      </div>

      {/* Support Enquiry Form */}
      <div className="lg:col-span-8 bg-white border border-gray-150 rounded-2xl p-8 shadow-sm space-y-6">
        <div>
          <h2 className="text-xl font-black text-gray-900 leading-tight">Send a Message</h2>
          <p className="text-xs text-gray-400 font-semibold mt-1">
            Fill in the details below and we will call you back within 24 business hours.
          </p>
        </div>

        {status === 'success' ? (
          <div className="bg-success/10 text-success p-6 rounded-xl flex items-center gap-3 text-sm">
            <CheckCircle className="w-8 h-8 flex-shrink-0" />
            <div>
              <h4 className="font-extrabold text-gray-900">Message Submitted!</h4>
              <p className="text-xs text-gray-500 mt-0.5">Thank you. Your enquiry has been registered in our database.</p>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4 text-sm">
            {status === 'error' && (
              <div className="bg-danger/10 text-danger p-3 rounded-lg flex items-center gap-2 text-xs font-semibold">
                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-gray-500 mb-1">Your Name *</label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="Gurpreet Singh"
                  className="w-full border border-gray-200 rounded-lg p-2.5 text-gray-800 focus:outline-none focus:border-primary"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-500 mb-1">Mobile Number *</label>
                <input
                  type="tel"
                  required
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  placeholder="10-digit number"
                  className="w-full border border-gray-200 rounded-lg p-2.5 text-gray-800 focus:outline-none focus:border-primary"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="sm:col-span-1">
                <label className="block text-xs font-bold text-gray-500 mb-1">Email</label>
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  placeholder="e.g. gurpreet@example.com"
                  className="w-full border border-gray-200 rounded-lg p-2.5 text-gray-800 focus:outline-none focus:border-primary"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-500 mb-1">State</label>
                <input
                  type="text"
                  value={formData.state}
                  onChange={(e) => setFormData({ ...formData, state: e.target.value })}
                  placeholder="Punjab"
                  className="w-full border border-gray-200 rounded-lg p-2.5 text-gray-800 focus:outline-none focus:border-primary"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-500 mb-1">District</label>
                <input
                  type="text"
                  value={formData.district}
                  onChange={(e) => setFormData({ ...formData, district: e.target.value })}
                  placeholder="Moga"
                  className="w-full border border-gray-200 rounded-lg p-2.5 text-gray-800 focus:outline-none focus:border-primary"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-500 mb-1">Message *</label>
              <textarea
                required
                rows="4"
                value={formData.message}
                onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                placeholder="Ask about a brand, model specs, EMI structure, or feedback..."
                className="w-full border border-gray-200 rounded-lg p-2.5 text-gray-800 focus:outline-none focus:border-primary"
              />
            </div>

            <button
              type="submit"
              disabled={status === 'submitting'}
              className="bg-primary hover:bg-secondary disabled:opacity-50 text-white font-extrabold px-8 py-3 rounded-full flex items-center justify-center gap-2 cursor-pointer shadow-md transition-colors w-full sm:w-auto"
            >
              {status === 'submitting' ? 'Submitting...' : 'Send Message'}
              <Send className="w-4 h-4" />
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
