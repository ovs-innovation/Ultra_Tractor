'use client';

import React, { useState, useEffect } from 'react';
import { Plus, Edit2, Trash2, Check, X, AlertCircle, Star, MessageSquare } from 'lucide-react';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';
const EMPTY_FORM = { name: '', designation: '', location: '', rating: 5, message: '', featured: false, status: 'Active' };

export default function ManageTestimonialsPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState(EMPTY_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const fetchItems = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('adminToken');
      const res = await fetch(`${API_URL}/testimonials`, { headers: { 'Authorization': `Bearer ${token}` } });
      const json = await res.json();
      if (json.success) setItems(json.data);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchItems(); }, []);

  const openCreate = () => { setEditingId(null); setFormData(EMPTY_FORM); setErrorMsg(''); setIsModalOpen(true); };
  const openEdit = (item) => {
    setEditingId(item._id);
    setFormData({ name: item.name, designation: item.designation || '', location: item.location || '', rating: item.rating, message: item.message, featured: item.featured, status: item.status });
    setErrorMsg('');
    setIsModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setErrorMsg('');
    try {
      const token = localStorage.getItem('adminToken');
      const method = editingId ? 'PUT' : 'POST';
      const url = editingId ? `${API_URL}/testimonials/${editingId}` : `${API_URL}/testimonials`;
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify(formData),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.message || 'Failed to save testimonial');
      setIsModalOpen(false);
      fetchItems();
    } catch (err) { setErrorMsg(err.message); }
    finally { setSubmitting(false); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this testimonial permanently?')) return;
    try {
      const token = localStorage.getItem('adminToken');
      await fetch(`${API_URL}/testimonials/${id}`, { method: 'DELETE', headers: { 'Authorization': `Bearer ${token}` } });
      fetchItems();
    } catch (e) { console.error(e); }
  };

  const toggleFeatured = async (item) => {
    try {
      const token = localStorage.getItem('adminToken');
      await fetch(`${API_URL}/testimonials/${item._id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({ featured: !item.featured }),
      });
      fetchItems();
    } catch (e) { console.error(e); }
  };

  return (
    <div className="space-y-6 text-xs font-semibold text-gray-500">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-gray-150 pb-4">
        <div>
          <span className="text-[10px] text-accent uppercase font-black tracking-widest block">Social Proof</span>
          <h1 className="text-2xl font-black text-gray-900 tracking-tight mt-0.5">Testimonials</h1>
        </div>
        <button onClick={openCreate} className="bg-primary hover:bg-secondary text-white font-extrabold px-4 py-2 rounded-full flex items-center gap-2 cursor-pointer transition-colors shadow-md text-xs">
          <Plus className="w-4 h-4" /> Add Testimonial
        </button>
      </div>

      {loading ? (
        <div className="bg-white rounded-2xl p-8 text-center text-gray-400 border border-gray-150">Loading testimonials...</div>
      ) : items.length === 0 ? (
        <div className="bg-white rounded-2xl p-12 text-center border border-gray-150">
          <MessageSquare className="w-10 h-10 text-gray-300 mx-auto mb-3" />
          <p className="text-gray-400 font-bold">No testimonials yet. Add the first customer review.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {items.map((item) => (
            <div key={item._id} className="bg-white border border-gray-150 rounded-2xl p-5 shadow-sm flex flex-col gap-3">
              <div className="flex justify-between items-start">
                <div>
                  <p className="font-extrabold text-gray-900">{item.name}</p>
                  <p className="text-[10px] text-gray-400 mt-0.5">{item.designation}{item.location ? ` · ${item.location}` : ''}</p>
                </div>
                <div className="flex gap-1">
                  {[1,2,3,4,5].map(s => (
                    <Star key={s} className={`w-3 h-3 ${s <= item.rating ? 'text-yellow-400 fill-yellow-400' : 'text-gray-200'}`} />
                  ))}
                </div>
              </div>
              <p className="text-gray-600 leading-relaxed line-clamp-3 flex-1">"{item.message}"</p>
              <div className="flex justify-between items-center pt-2 border-t border-gray-100">
                <div className="flex items-center gap-2">
                  <span className={`text-[9px] font-black uppercase px-2 py-0.5 rounded-full ${item.status === 'Active' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-500'}`}>
                    {item.status}
                  </span>
                  <button onClick={() => toggleFeatured(item)}
                    className={`text-[9px] font-black uppercase px-2 py-0.5 rounded-full cursor-pointer ${item.featured ? 'bg-yellow-100 text-yellow-700' : 'bg-gray-100 text-gray-500'}`}>
                    {item.featured ? '★ Featured' : 'Feature'}
                  </button>
                </div>
                <div className="flex gap-1">
                  <button onClick={() => openEdit(item)} className="p-1.5 rounded-lg hover:bg-primary/10 text-primary cursor-pointer">
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>
                  <button onClick={() => handleDelete(item._id)} className="p-1.5 rounded-lg hover:bg-danger/10 text-danger cursor-pointer">
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center border-b border-gray-100 p-5 sticky top-0 bg-white z-10">
              <h2 className="font-black text-gray-900 text-sm">{editingId ? 'Edit Testimonial' : 'Add Testimonial'}</h2>
              <button onClick={() => setIsModalOpen(false)} className="p-1 rounded-full hover:bg-gray-100 cursor-pointer"><X className="w-4 h-4 text-gray-500" /></button>
            </div>
            <form onSubmit={handleSubmit} className="p-5 space-y-4">
              {errorMsg && <div className="bg-danger/10 text-danger p-3 rounded-lg flex items-center gap-2 text-xs"><AlertCircle className="w-4 h-4 flex-shrink-0" /> {errorMsg}</div>}
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="block text-xs font-black text-gray-700">Customer Name *</label>
                  <input type="text" required value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full border border-gray-200 rounded-lg p-2.5 text-xs text-gray-800 focus:outline-none focus:border-primary" />
                </div>
                <div className="space-y-1">
                  <label className="block text-xs font-black text-gray-700">Rating (1-5)</label>
                  <select value={formData.rating} onChange={(e) => setFormData({ ...formData, rating: Number(e.target.value) })}
                    className="w-full border border-gray-200 rounded-lg p-2.5 bg-white text-xs text-gray-800 focus:outline-none focus:border-primary">
                    {[5,4,3,2,1].map(r => <option key={r} value={r}>{r} Star{r > 1 ? 's' : ''}</option>)}
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="block text-xs font-black text-gray-700">Designation</label>
                  <input type="text" value={formData.designation} onChange={(e) => setFormData({ ...formData, designation: e.target.value })}
                    placeholder="e.g. Farmer, Punjab"
                    className="w-full border border-gray-200 rounded-lg p-2.5 text-xs text-gray-800 focus:outline-none focus:border-primary" />
                </div>
                <div className="space-y-1">
                  <label className="block text-xs font-black text-gray-700">Location</label>
                  <input type="text" value={formData.location} onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                    placeholder="e.g. Ludhiana, Punjab"
                    className="w-full border border-gray-200 rounded-lg p-2.5 text-xs text-gray-800 focus:outline-none focus:border-primary" />
                </div>
              </div>
              <div className="space-y-1">
                <label className="block text-xs font-black text-gray-700">Message *</label>
                <textarea required rows={4} value={formData.message} onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                  placeholder="Customer testimonial text..."
                  className="w-full border border-gray-200 rounded-lg p-2.5 text-xs text-gray-800 focus:outline-none focus:border-primary resize-none" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="block text-xs font-black text-gray-700">Status</label>
                  <select value={formData.status} onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                    className="w-full border border-gray-200 rounded-lg p-2.5 bg-white text-xs text-gray-800 focus:outline-none focus:border-primary">
                    <option value="Active">Active</option>
                    <option value="Inactive">Inactive</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="block text-xs font-black text-gray-700">Featured</label>
                  <select value={String(formData.featured)} onChange={(e) => setFormData({ ...formData, featured: e.target.value === 'true' })}
                    className="w-full border border-gray-200 rounded-lg p-2.5 bg-white text-xs text-gray-800 focus:outline-none focus:border-primary">
                    <option value="false">No</option>
                    <option value="true">Yes – Show on Homepage</option>
                  </select>
                </div>
              </div>
              <div className="flex justify-end gap-3 pt-2">
                <button type="button" onClick={() => setIsModalOpen(false)} className="border border-gray-200 text-gray-600 font-bold px-5 py-2 rounded-full hover:bg-gray-50 cursor-pointer text-xs">Cancel</button>
                <button type="submit" disabled={submitting} className="bg-primary hover:bg-secondary text-white font-extrabold px-5 py-2 rounded-full flex items-center gap-2 cursor-pointer disabled:opacity-50 text-xs">
                  <Check className="w-3.5 h-3.5" /> {submitting ? 'Saving...' : editingId ? 'Update' : 'Create'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
