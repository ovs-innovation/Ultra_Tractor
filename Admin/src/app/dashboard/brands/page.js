'use client';

import React, { useState, useEffect } from 'react';
import { Plus, Edit2, Trash2, ShieldAlert, Sparkles, X, AlertTriangle } from 'lucide-react';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';
const IMAGE_URL = process.env.NEXT_PUBLIC_IMAGE_URL || 'http://localhost:5000/uploads';

export default function ManageBrandsPage() {
  const [brands, setBrands] = useState([]);
  const [loading, setLoading] = useState(true);

  // Form Modal triggers
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null); // null means "Create"

  const [formData, setFormData] = useState({
    name: '',
    description: '',
    isPopular: false,
    order: 0,
    status: 'Published',
  });

  const [logoFile, setLogoFile] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const fetchBrands = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/brands`);
      const json = await res.json();
      if (json.success) {
        setBrands(json.data);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBrands();
  }, []);

  const handleOpenCreate = () => {
    setEditingId(null);
    setFormData({
      name: '',
      description: '',
      isPopular: false,
      order: 0,
      status: 'Published',
    });
    setLogoFile(null);
    setErrorMsg('');
    setIsModalOpen(true);
  };

  const handleOpenEdit = (brand) => {
    setEditingId(brand._id);
    setFormData({
      name: brand.name || '',
      description: brand.description || '',
      isPopular: !!brand.isPopular,
      order: brand.order || 0,
      status: brand.status || 'Published',
    });
    setLogoFile(null);
    setErrorMsg('');
    setIsModalOpen(true);
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name) {
      setErrorMsg('Brand name is required.');
      return;
    }

    setSubmitting(true);
    setErrorMsg('');

    const bodyData = new FormData();
    Object.entries(formData).forEach(([key, val]) => {
      bodyData.append(key, val);
    });

    if (logoFile) {
      bodyData.append('logo', logoFile);
    }

    try {
      const token = localStorage.getItem('adminToken');
      const url = editingId ? `${API_URL}/brands/${editingId}` : `${API_URL}/brands`;
      const method = editingId ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Authorization': `Bearer ${token}` },
        body: bodyData,
      });

      const json = await res.json();
      if (res.ok) {
        setIsModalOpen(false);
        fetchBrands();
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
    if (window.confirm('Warning: Deleting a brand will leave existing tractors with orphaned links. Are you sure?')) {
      try {
        const token = localStorage.getItem('adminToken');
        const res = await fetch(`${API_URL}/brands/${id}`, {
          method: 'DELETE',
          headers: { 'Authorization': `Bearer ${token}` }
        });
        if (res.ok) fetchBrands();
      } catch (e) {
        console.error(e);
      }
    }
  };

  return (
    <div className="space-y-6 text-xs font-semibold text-gray-500">
      
      {/* Header */}
      <div className="flex justify-between items-center border-b border-gray-150 pb-4">
        <div>
          <span className="text-[10px] text-accent uppercase font-black tracking-widest block">Corporate Curation</span>
          <h1 className="text-2.5xl font-black text-gray-900 tracking-tight mt-0.5">Manage Brands</h1>
        </div>
        <button
          onClick={handleOpenCreate}
          className="bg-primary hover:bg-secondary text-white font-extrabold px-6 py-2.5 rounded-full flex items-center gap-1.5 shadow-md cursor-pointer text-xs"
        >
          <Plus className="w-4 h-4" /> Add Brand
        </button>
      </div>

      {/* Brands Table */}
      <div className="bg-white border border-gray-150 rounded-2xl shadow-sm overflow-hidden overflow-x-auto">
        {loading ? (
          <p className="p-12 text-center text-gray-400">Loading brand logs...</p>
        ) : brands.length === 0 ? (
          <p className="p-12 text-center text-gray-400 italic">No brands indexed in MongoDB database.</p>
        ) : (
          <table className="w-full text-left text-xs font-semibold text-gray-700 min-w-[600px] border-collapse">
            <thead>
              <tr className="bg-gray-50 text-gray-800 border-b border-gray-150">
                <th className="p-3.5">Logo</th>
                <th className="p-3.5">Brand Name</th>
                <th className="p-3.5">Slug</th>
                <th className="p-3.5">Order</th>
                <th className="p-3.5">Status</th>
                <th className="p-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {brands.map((brand) => (
                <tr key={brand._id} className="hover:bg-gray-50/50">
                  <td className="p-3.5">
                    {brand.logo ? (
                      <img src={`${IMAGE_URL}/${brand.logo}`} alt={brand.name} className="w-12 h-10 object-contain p-0.5 bg-gray-50 border border-gray-100 rounded" />
                    ) : (
                      <span className="text-[10px] text-gray-300">No Logo</span>
                    )}
                  </td>
                  <td className="p-3.5 font-extrabold text-gray-900">
                    <div className="flex items-center gap-2">
                      {brand.name}
                      {brand.isPopular && (
                        <span className="bg-orange-50 text-orange-600 text-[8px] px-1 py-0.5 rounded border border-orange-100">Popular</span>
                      )}
                    </div>
                  </td>
                  <td className="p-3.5 text-gray-400 font-bold">{brand.slug}</td>
                  <td className="p-3.5">{brand.order}</td>
                  <td className="p-3.5">
                    <span className={`text-[10px] font-black uppercase ${
                      brand.status === 'Published' ? 'text-success' : 'text-gray-400'
                    }`}>
                      {brand.status}
                    </span>
                  </td>
                  <td className="p-3.5 text-right">
                    <div className="flex justify-end gap-1.5">
                      <button
                        onClick={() => handleOpenEdit(brand)}
                        className="p-1.5 text-gray-400 hover:text-primary hover:bg-primary/5 rounded"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(brand._id)}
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
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden relative border border-gray-150">
            
            <div className="bg-primary text-white p-5 flex items-center justify-between">
              <div>
                <span className="text-[10px] text-accent uppercase font-black tracking-widest block mb-0.5">Configuration</span>
                <h3 className="text-lg font-black">{editingId ? 'Edit Brand Details' : 'Create Brand'}</h3>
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

            <form onSubmit={handleFormSubmit} className="p-6 space-y-4 text-sm font-semibold text-gray-700">
              
              <div>
                <label className="block text-xs text-gray-400 mb-1">Brand Name *</label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="e.g. John Deere"
                  className="w-full border border-gray-200 rounded-lg p-2 text-gray-800 text-xs"
                />
              </div>

              <div>
                <label className="block text-xs text-gray-400 mb-1">Description</label>
                <textarea
                  rows="3"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Provide corporate profile text..."
                  className="w-full border border-gray-200 rounded-lg p-2 text-gray-800 text-xs"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs text-gray-400 mb-1">Display Order</label>
                  <input
                    type="number"
                    value={formData.order}
                    onChange={(e) => setFormData({ ...formData, order: Number(e.target.value) })}
                    className="w-full border border-gray-200 rounded-lg p-2 text-gray-800 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs text-gray-400 mb-1">Status</label>
                  <select
                    value={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                    className="w-full border border-gray-200 bg-white rounded-lg p-2 text-gray-800 text-xs"
                  >
                    <option value="Published">Published</option>
                    <option value="Draft">Draft</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs text-gray-400 mb-1">Upload Brand Logo</label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => setLogoFile(e.target.files[0])}
                  className="text-xs text-gray-500 w-full"
                />
              </div>

              <div className="flex items-center gap-1.5 text-xs font-bold text-gray-700">
                <input
                  type="checkbox"
                  id="isPopular"
                  checked={formData.isPopular}
                  onChange={(e) => setFormData({ ...formData, isPopular: e.target.checked })}
                  className="accent-primary w-4 h-4"
                />
                <label htmlFor="isPopular" className="cursor-pointer">Mark as Popular Brand</label>
              </div>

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
                  {submitting ? 'Saving Brand...' : 'Save Brand'}
                </button>
              </div>

            </form>

          </div>
        </div>
      )}

    </div>
  );
}
