'use client';

import React, { useState, useEffect } from 'react';
import { Plus, Edit2, Trash2, ShieldAlert, X, AlertTriangle } from 'lucide-react';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';
const IMAGE_URL = process.env.NEXT_PUBLIC_IMAGE_URL || 'http://localhost:5000/uploads';

export default function ManageBannersPage() {
  const [banners, setBanners] = useState([]);
  const [loading, setLoading] = useState(true);

  // Form Modal triggers
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null); // null means "Create"

  const [formData, setFormData] = useState({
    title: '',
    subtitle: '',
    link: '',
    order: 0,
    status: 'Active',
  });

  const [imageFile, setImageFile] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const fetchBanners = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/banners`);
      const json = await res.json();
      if (json.success) {
        setBanners(json.data);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBanners();
  }, []);

  const handleOpenCreate = () => {
    setEditingId(null);
    setFormData({
      title: '',
      subtitle: '',
      link: '',
      order: 0,
      status: 'Active',
    });
    setImageFile(null);
    setErrorMsg('');
    setIsModalOpen(true);
  };

  const handleOpenEdit = (banner) => {
    setEditingId(banner._id);
    setFormData({
      title: banner.title || '',
      subtitle: banner.subtitle || '',
      link: banner.link || '',
      order: banner.order || 0,
      status: banner.status || 'Active',
    });
    setImageFile(null);
    setErrorMsg('');
    setIsModalOpen(true);
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    if (!formData.title) {
      setErrorMsg('Banner title is required.');
      return;
    }

    setSubmitting(true);
    setErrorMsg('');

    const bodyData = new FormData();
    Object.entries(formData).forEach(([key, val]) => {
      bodyData.append(key, val);
    });

    if (imageFile) {
      bodyData.append('image', imageFile);
    }

    try {
      const token = localStorage.getItem('adminToken');
      const url = editingId ? `${API_URL}/banners/${editingId}` : `${API_URL}/banners`;
      const method = editingId ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Authorization': `Bearer ${token}` },
        body: bodyData,
      });

      const json = await res.json();
      if (res.ok) {
        setIsModalOpen(false);
        fetchBanners();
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
    if (window.confirm('Are you sure you want to permanently delete this banner?')) {
      try {
        const token = localStorage.getItem('adminToken');
        const res = await fetch(`${API_URL}/banners/${id}`, {
          method: 'DELETE',
          headers: { 'Authorization': `Bearer ${token}` }
        });
        if (res.ok) fetchBanners();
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
          <span className="text-[10px] text-accent uppercase font-black tracking-widest block">Homepage Slides</span>
          <h1 className="text-2.5xl font-black text-gray-900 tracking-tight mt-0.5">Manage Promo Banners</h1>
        </div>
        <button
          onClick={handleOpenCreate}
          className="bg-primary hover:bg-secondary text-white font-extrabold px-6 py-2.5 rounded-full flex items-center gap-1.5 shadow-md cursor-pointer text-xs"
        >
          <Plus className="w-4 h-4" /> Add Banner
        </button>
      </div>

      {/* Banners Table */}
      <div className="bg-white border border-gray-150 rounded-2xl shadow-sm overflow-hidden overflow-x-auto">
        {loading ? (
          <p className="p-12 text-center text-gray-400">Loading banner configurations...</p>
        ) : banners.length === 0 ? (
          <p className="p-12 text-center text-gray-400 italic">No banners active on homepage.</p>
        ) : (
          <table className="w-full text-left text-xs font-semibold text-gray-700 min-w-[600px] border-collapse">
            <thead>
              <tr className="bg-gray-50 text-gray-800 border-b border-gray-150">
                <th className="p-3.5">Banner Image</th>
                <th className="p-3.5">Title Details</th>
                <th className="p-3.5">Redirect URL</th>
                <th className="p-3.5">Display Order</th>
                <th className="p-3.5">Status</th>
                <th className="p-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {banners.map((item) => (
                <tr key={item._id} className="hover:bg-gray-55">
                  <td className="p-3.5">
                    {item.imageUrl ? (
                      <img src={`${IMAGE_URL}/${item.imageUrl}`} alt={item.title} className="w-24 h-12 object-cover border border-gray-150 rounded" />
                    ) : (
                      <span className="text-[10px] text-gray-300">No Image</span>
                    )}
                  </td>
                  <td className="p-3.5">
                    <p className="font-extrabold text-gray-900 leading-tight">{item.title}</p>
                    <p className="text-[10px] text-gray-400 mt-0.5">{item.subtitle}</p>
                  </td>
                  <td className="p-3.5 text-gray-550 font-bold">{item.link}</td>
                  <td className="p-3.5">{item.order}</td>
                  <td className="p-3.5">
                    <span className={`text-[10px] font-black uppercase ${
                      item.status === 'Active' ? 'text-success' : 'text-gray-400'
                    }`}>
                      {item.status}
                    </span>
                  </td>
                  <td className="p-3.5 text-right">
                    <div className="flex justify-end gap-1.5">
                      <button
                        onClick={() => handleOpenEdit(item)}
                        className="p-1.5 text-gray-400 hover:text-primary hover:bg-primary/5 rounded"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(item._id)}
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
                <h3 className="text-lg font-black">{editingId ? 'Edit Banner' : 'Add Banner'}</h3>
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
                <label className="block text-xs text-gray-400 mb-1">Banner Title *</label>
                <input
                  type="text"
                  required
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  placeholder="e.g. Monsoon Tractor Sale"
                  className="w-full border border-gray-200 rounded-lg p-2 text-gray-800 text-xs"
                />
              </div>

              <div>
                <label className="block text-xs text-gray-400 mb-1">Subtitle</label>
                <input
                  type="text"
                  value={formData.subtitle}
                  onChange={(e) => setFormData({ ...formData, subtitle: e.target.value })}
                  placeholder="e.g. Up to 15% discount on HDFC loan options"
                  className="w-full border border-gray-200 rounded-lg p-2 text-gray-800 text-xs"
                />
              </div>

              <div>
                <label className="block text-xs text-gray-400 mb-1">Redirect Link URL</label>
                <input
                  type="text"
                  value={formData.link}
                  onChange={(e) => setFormData({ ...formData, link: e.target.value })}
                  placeholder="e.g. /finance"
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
                    <option value="Active">Active</option>
                    <option value="Inactive">Inactive</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs text-gray-400 mb-1">Upload Banner Image *</label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => setImageFile(e.target.files[0])}
                  className="text-xs text-gray-500 w-full"
                />
              </div>

              <div className="pt-4 border-t border-gray-150 flex justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="border border-gray-200 text-gray-600 hover:bg-gray-55 px-6 py-2.5 rounded-full font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="bg-primary hover:bg-secondary disabled:opacity-50 text-white font-extrabold px-8 py-2.5 rounded-full shadow-md transition-colors"
                >
                  {submitting ? 'Saving Banner...' : 'Save Banner'}
                </button>
              </div>

            </form>

          </div>
        </div>
      )}

    </div>
  );
}
