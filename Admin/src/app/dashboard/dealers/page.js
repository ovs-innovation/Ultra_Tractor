'use client';

import React, { useState, useEffect } from 'react';
import { Plus, Edit2, Trash2, X, AlertTriangle } from 'lucide-react';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

export default function ManageDealersPage() {
  const [dealers, setDealers] = useState([]);
  const [brands, setBrands] = useState([]);
  const [loading, setLoading] = useState(true);

  // Form Modal triggers
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null); // null means "Create"

  const [formData, setFormData] = useState({
    dealerName: '',
    address: '',
    state: '',
    district: '',
    village: '',
    phone: '',
    email: '',
    workingHours: '9:00 AM - 6:00 PM (Mon-Sat)',
    services: 'Sales, Service, Spare Parts',
    brandsAuthorized: [], // Array of brand IDs
  });

  const [errorMsg, setErrorMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const fetchDealers = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/dealers`);
      const json = await res.json();
      if (json.success) {
        setDealers(json.data);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const fetchBrands = async () => {
      try {
        const res = await fetch(`${API_URL}/brands`);
        const json = await res.json();
        if (json.success) setBrands(json.data);
      } catch (e) {
        console.error(e);
      }
    };
    fetchBrands();
    fetchDealers();
  }, []);

  const handleOpenCreate = () => {
    setEditingId(null);
    setFormData({
      dealerName: '',
      address: '',
      state: '',
      district: '',
      village: '',
      phone: '',
      email: '',
      workingHours: '9:00 AM - 6:00 PM (Mon-Sat)',
      services: 'Sales, Service, Spare Parts',
      brandsAuthorized: [],
    });
    setErrorMsg('');
    setIsModalOpen(true);
  };

  const handleOpenEdit = (dealer) => {
    setEditingId(dealer._id);
    setFormData({
      dealerName: dealer.dealerName || '',
      address: dealer.address || '',
      state: dealer.state || '',
      district: dealer.district || '',
      village: dealer.village || '',
      phone: dealer.phone || '',
      email: dealer.email || '',
      workingHours: dealer.workingHours || '9:00 AM - 6:00 PM (Mon-Sat)',
      services: Array.isArray(dealer.services) ? dealer.services.join(', ') : dealer.services || '',
      brandsAuthorized: Array.isArray(dealer.brandsAuthorized) 
        ? dealer.brandsAuthorized.map(b => b._id || b) 
        : [],
    });
    setErrorMsg('');
    setIsModalOpen(true);
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    if (!formData.dealerName || !formData.address || !formData.phone || !formData.state || !formData.district) {
      setErrorMsg('Please fill in Dealer Name, Address, Phone, State, and District.');
      return;
    }

    setSubmitting(true);
    setErrorMsg('');

    try {
      const token = localStorage.getItem('adminToken');
      const url = editingId ? `${API_URL}/dealers/${editingId}` : `${API_URL}/dealers`;
      const method = editingId ? 'PUT' : 'POST';

      const payload = {
        ...formData,
        services: formData.services.split(',').map(s => s.trim()),
      };

      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(payload),
      });

      const json = await res.json();
      if (res.ok) {
        setIsModalOpen(false);
        fetchDealers();
      } else {
        throw new Error(json.message || 'Saving failed');
      }
    } catch (err) {
      setErrorMsg(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to permanently delete this dealer?')) {
      try {
        const token = localStorage.getItem('adminToken');
        const res = await fetch(`${API_URL}/dealers/${id}`, {
          method: 'DELETE',
          headers: { 'Authorization': `Bearer ${token}` }
        });
        if (res.ok) fetchDealers();
      } catch (e) {
        console.error(e);
      }
    }
  };

  const handleBrandCheckbox = (brandId) => {
    const list = formData.brandsAuthorized;
    if (list.includes(brandId)) {
      setFormData({ ...formData, brandsAuthorized: list.filter(id => id !== brandId) });
    } else {
      setFormData({ ...formData, brandsAuthorized: [...list, brandId] });
    }
  };

  return (
    <div className="space-y-6 text-xs font-semibold text-gray-500">
      
      {/* Header */}
      <div className="flex justify-between items-center border-b border-gray-150 pb-4">
        <div>
          <span className="text-[10px] text-accent uppercase font-black tracking-widest block">Locator Directory</span>
          <h1 className="text-2.5xl font-black text-gray-900 tracking-tight mt-0.5">Manage Dealers</h1>
        </div>
        <button
          onClick={handleOpenCreate}
          className="bg-primary hover:bg-secondary text-white font-extrabold px-6 py-2.5 rounded-full flex items-center gap-1.5 shadow-md cursor-pointer text-xs"
        >
          <Plus className="w-4 h-4" /> Add Dealer
        </button>
      </div>

      {/* Dealers Table */}
      <div className="bg-white border border-gray-150 rounded-2xl shadow-sm overflow-hidden overflow-x-auto">
        {loading ? (
          <p className="p-12 text-center text-gray-400">Loading dealer profiles...</p>
        ) : dealers.length === 0 ? (
          <p className="p-12 text-center text-gray-400 italic">No dealers registered in database.</p>
        ) : (
          <table className="w-full text-left text-xs font-semibold text-gray-700 min-w-[700px] border-collapse">
            <thead>
              <tr className="bg-gray-50 text-gray-800 border-b border-gray-150">
                <th className="p-3.5">Dealer Name</th>
                <th className="p-3.5">State / District</th>
                <th className="p-3.5">Village Address</th>
                <th className="p-3.5">Phone</th>
                <th className="p-3.5">Brands Authorized</th>
                <th className="p-3.5">Rating</th>
                <th className="p-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {dealers.map((dealer) => (
                <tr key={dealer._id} className="hover:bg-gray-55">
                  <td className="p-3.5 font-extrabold text-gray-900">{dealer.dealerName}</td>
                  <td className="p-3.5">{dealer.state} / {dealer.district}</td>
                  <td className="p-3.5 text-gray-400">{dealer.village || 'N/A'}</td>
                  <td className="p-3.5 text-gray-800 font-bold">{dealer.phone}</td>
                  <td className="p-3.5">
                    <div className="flex flex-wrap gap-1">
                      {dealer.brandsAuthorized?.map(b => (
                        <span key={b._id} className="bg-primary/5 text-primary text-[8px] uppercase font-black px-1.5 py-0.5 rounded">
                          {b.name}
                        </span>
                      ))}
                    </div>
                  </td>
                  <td className="p-3.5 text-accent font-black">{dealer.ratings || 'N/A'} ★</td>
                  <td className="p-3.5 text-right">
                    <div className="flex justify-end gap-1.5">
                      <button
                        onClick={() => handleOpenEdit(dealer)}
                        className="p-1.5 text-gray-400 hover:text-primary hover:bg-primary/5 rounded"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(dealer._id)}
                        className="p-1.5 text-gray-400 hover:text-danger hover:bg-danger/5 rounded"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Editor Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden relative border border-gray-150 max-h-[90vh] flex flex-col">
            
            <div className="bg-primary text-white p-5 flex items-center justify-between">
              <div>
                <span className="text-[10px] text-accent uppercase font-black tracking-widest block mb-0.5">Configuration</span>
                <h3 className="text-lg font-black">{editingId ? 'Edit Dealer Profile' : 'Add Dealer'}</h3>
              </div>
              <button onClick={() => setIsModalOpen(false)} className="p-1 text-white hover:opacity-80">
                <X className="w-5 h-5" />
              </button>
            </div>

            {errorMsg && (
              <div className="bg-danger/10 text-danger p-3.5 m-5 mb-0 rounded-lg flex items-center gap-2 text-xs font-bold">
                <AlertTriangle className="w-4 h-4 flex-shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            <form onSubmit={handleFormSubmit} className="p-6 space-y-4 text-sm font-semibold text-gray-700 overflow-y-auto flex-1">
              
              <div>
                <label className="block text-xs text-gray-400 mb-1">Dealer Name *</label>
                <input
                  type="text"
                  required
                  value={formData.dealerName}
                  onChange={(e) => setFormData({ ...formData, dealerName: e.target.value })}
                  placeholder="e.g. Amritsar Tractor Agencies"
                  className="w-full border border-gray-200 rounded-lg p-2 text-gray-800 text-xs"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs text-gray-400 mb-1">Phone Number *</label>
                  <input
                    type="tel"
                    required
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    placeholder="e.g. 0183-2556677"
                    className="w-full border border-gray-200 rounded-lg p-2 text-gray-800 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs text-gray-400 mb-1">Email Address</label>
                  <input
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    placeholder="e.g. amritsar@dealers.com"
                    className="w-full border border-gray-200 rounded-lg p-2 text-gray-800 text-xs"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs text-gray-400 mb-1">State *</label>
                  <input
                    type="text"
                    required
                    value={formData.state}
                    onChange={(e) => setFormData({ ...formData, state: e.target.value })}
                    placeholder="Punjab"
                    className="w-full border border-gray-200 rounded-lg p-2 text-gray-800 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs text-gray-400 mb-1">District *</label>
                  <input
                    type="text"
                    required
                    value={formData.district}
                    onChange={(e) => setFormData({ ...formData, district: e.target.value })}
                    placeholder="Amritsar"
                    className="w-full border border-gray-200 rounded-lg p-2 text-gray-800 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs text-gray-400 mb-1">Village</label>
                  <input
                    type="text"
                    value={formData.village}
                    onChange={(e) => setFormData({ ...formData, village: e.target.value })}
                    placeholder="Verka"
                    className="w-full border border-gray-200 rounded-lg p-2 text-gray-800 text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs text-gray-400 mb-1">Postal Address *</label>
                <input
                  type="text"
                  required
                  value={formData.address}
                  onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                  placeholder="GT Road Bypass..."
                  className="w-full border border-gray-200 rounded-lg p-2 text-gray-800 text-xs"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs text-gray-400 mb-1">Working Hours</label>
                  <input
                    type="text"
                    value={formData.workingHours}
                    onChange={(e) => setFormData({ ...formData, workingHours: e.target.value })}
                    className="w-full border border-gray-200 rounded-lg p-2 text-gray-800 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs text-gray-400 mb-1">Services (comma-separated)</label>
                  <input
                    type="text"
                    value={formData.services}
                    onChange={(e) => setFormData({ ...formData, services: e.target.value })}
                    placeholder="Sales, Service, Spares"
                    className="w-full border border-gray-200 rounded-lg p-2 text-gray-800 text-xs"
                  />
                </div>
              </div>

              {/* Authorized Brands checkboxes */}
              <div>
                <label className="block text-xs text-gray-400 mb-2">Authorized Dealership Brands</label>
                <div className="grid grid-cols-2 gap-2 text-xs font-bold text-gray-700 bg-gray-50 p-3 rounded-lg border border-gray-150 max-h-32 overflow-y-auto">
                  {brands.map((b) => (
                    <label key={b._id} className="flex items-center gap-1.5 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={formData.brandsAuthorized.includes(b._id)}
                        onChange={() => handleBrandCheckbox(b._id)}
                        className="accent-primary w-4 h-4"
                      />
                      <span>{b.name}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Submit Buttons */}
              <div className="pt-4 border-t border-gray-150 flex justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="border border-gray-200 text-gray-600 hover:bg-gray-50 px-6 py-2.5 rounded-full font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="bg-primary hover:bg-secondary disabled:opacity-50 text-white font-extrabold px-8 py-2.5 rounded-full shadow-md transition-colors"
                >
                  {submitting ? 'Saving Dealer...' : 'Save Dealer'}
                </button>
              </div>

            </form>

          </div>
        </div>
      )}

    </div>
  );
}
