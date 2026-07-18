'use client';

import React, { useState, useEffect } from 'react';
import { Plus, Edit2, Trash2, Check, X, AlertCircle, Tag } from 'lucide-react';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

const EMPTY_FORM = { name: '', type: 'Tractor', sortOrder: 0, status: 'Active' };

export default function ManageCategoriesPage() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState(EMPTY_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [typeFilter, setTypeFilter] = useState('');

  const fetchCategories = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('adminToken');
      const url = typeFilter ? `${API_URL}/categories?type=${typeFilter}` : `${API_URL}/categories`;
      const res = await fetch(url, { headers: { 'Authorization': `Bearer ${token}` } });
      const json = await res.json();
      if (json.success) setCategories(json.data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchCategories(); }, [typeFilter]);

  const openCreate = () => {
    setEditingId(null);
    setFormData(EMPTY_FORM);
    setErrorMsg('');
    setIsModalOpen(true);
  };

  const openEdit = (cat) => {
    setEditingId(cat._id);
    setFormData({ name: cat.name, type: cat.type, sortOrder: cat.sortOrder, status: cat.status });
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
      const url = editingId ? `${API_URL}/categories/${editingId}` : `${API_URL}/categories`;
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify(formData),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.message || 'Failed to save category');
      setIsModalOpen(false);
      fetchCategories();
    } catch (err) {
      setErrorMsg(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this category permanently?')) return;
    try {
      const token = localStorage.getItem('adminToken');
      await fetch(`${API_URL}/categories/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` },
      });
      fetchCategories();
    } catch (e) {
      console.error(e);
    }
  };

  const TYPE_COLORS = { Tractor: 'bg-green-100 text-green-700', Implement: 'bg-blue-100 text-blue-700', Harvester: 'bg-orange-100 text-orange-700' };

  return (
    <div className="space-y-6 text-xs font-semibold text-gray-500">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-gray-150 pb-4">
        <div>
          <span className="text-[10px] text-accent uppercase font-black tracking-widest block">Taxonomy</span>
          <h1 className="text-2xl font-black text-gray-900 tracking-tight mt-0.5">Categories</h1>
        </div>
        <div className="flex items-center gap-3">
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="border border-gray-200 rounded-lg p-2 bg-white text-xs text-gray-700 focus:outline-none focus:border-primary"
          >
            <option value="">All Types</option>
            <option value="Tractor">Tractor</option>
            <option value="Implement">Implement</option>
            <option value="Harvester">Harvester</option>
          </select>
          <button
            onClick={openCreate}
            className="bg-primary hover:bg-secondary text-white font-extrabold px-4 py-2 rounded-full flex items-center gap-2 cursor-pointer transition-colors shadow-md text-xs"
          >
            <Plus className="w-4 h-4" /> Add Category
          </button>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white border border-gray-150 rounded-2xl shadow-sm overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-gray-400">Loading categories...</div>
        ) : categories.length === 0 ? (
          <div className="p-12 text-center">
            <Tag className="w-10 h-10 text-gray-300 mx-auto mb-3" />
            <p className="text-gray-400 font-bold">No categories found. Create the first one.</p>
          </div>
        ) : (
          <table className="w-full text-left text-xs font-semibold text-gray-700">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-150 text-gray-800 font-extrabold">
                <th className="p-4">Category Name</th>
                <th className="p-4">Type</th>
                <th className="p-4">Sort Order</th>
                <th className="p-4">Status</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {categories.map((cat) => (
                <tr key={cat._id} className="hover:bg-gray-50/50 transition-colors">
                  <td className="p-4 font-extrabold text-gray-900">{cat.name}</td>
                  <td className="p-4">
                    <span className={`text-[10px] font-black uppercase px-2.5 py-1 rounded-full ${TYPE_COLORS[cat.type] || 'bg-gray-100 text-gray-600'}`}>
                      {cat.type}
                    </span>
                  </td>
                  <td className="p-4 text-gray-600">{cat.sortOrder}</td>
                  <td className="p-4">
                    <span className={`text-[10px] font-black uppercase px-2.5 py-1 rounded-full ${cat.status === 'Active' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-600'}`}>
                      {cat.status}
                    </span>
                  </td>
                  <td className="p-4 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <button onClick={() => openEdit(cat)} className="p-1.5 rounded-lg hover:bg-primary/10 text-primary transition-colors cursor-pointer">
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button onClick={() => handleDelete(cat._id)} className="p-1.5 rounded-lg hover:bg-danger/10 text-danger transition-colors cursor-pointer">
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

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md">
            <div className="flex justify-between items-center border-b border-gray-100 p-5">
              <h2 className="font-black text-gray-900 text-sm">{editingId ? 'Edit Category' : 'Add New Category'}</h2>
              <button onClick={() => setIsModalOpen(false)} className="p-1 rounded-full hover:bg-gray-100 cursor-pointer">
                <X className="w-4 h-4 text-gray-500" />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="p-5 space-y-4">
              {errorMsg && (
                <div className="bg-danger/10 text-danger p-3 rounded-lg flex items-center gap-2 text-xs">
                  <AlertCircle className="w-4 h-4 flex-shrink-0" /> {errorMsg}
                </div>
              )}
              <div className="space-y-1">
                <label className="block text-xs font-black text-gray-700">Category Name *</label>
                <input
                  type="text" required value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="e.g. Mini Tractor"
                  className="w-full border border-gray-200 rounded-lg p-2.5 text-xs text-gray-800 focus:outline-none focus:border-primary"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="block text-xs font-black text-gray-700">Type *</label>
                  <select value={formData.type} onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                    className="w-full border border-gray-200 rounded-lg p-2.5 bg-white text-xs text-gray-800 focus:outline-none focus:border-primary">
                    <option value="Tractor">Tractor</option>
                    <option value="Implement">Implement</option>
                    <option value="Harvester">Harvester</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="block text-xs font-black text-gray-700">Sort Order</label>
                  <input type="number" value={formData.sortOrder}
                    onChange={(e) => setFormData({ ...formData, sortOrder: Number(e.target.value) })}
                    className="w-full border border-gray-200 rounded-lg p-2.5 text-xs text-gray-800 focus:outline-none focus:border-primary"
                  />
                </div>
              </div>
              <div className="space-y-1">
                <label className="block text-xs font-black text-gray-700">Status</label>
                <select value={formData.status} onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                  className="w-full border border-gray-200 rounded-lg p-2.5 bg-white text-xs text-gray-800 focus:outline-none focus:border-primary">
                  <option value="Active">Active</option>
                  <option value="Inactive">Inactive</option>
                </select>
              </div>
              <div className="flex justify-end gap-3 pt-2">
                <button type="button" onClick={() => setIsModalOpen(false)}
                  className="border border-gray-200 text-gray-600 font-bold px-5 py-2 rounded-full hover:bg-gray-50 cursor-pointer text-xs">
                  Cancel
                </button>
                <button type="submit" disabled={submitting}
                  className="bg-primary hover:bg-secondary text-white font-extrabold px-5 py-2 rounded-full flex items-center gap-2 cursor-pointer disabled:opacity-50 text-xs">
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
