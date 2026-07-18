'use client';

import React, { useState, useEffect } from 'react';
import { Plus, Edit2, Trash2, Check, X, AlertCircle, HelpCircle, ChevronDown, ChevronUp } from 'lucide-react';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';
const EMPTY_FORM = { question: '', answer: '', category: 'General', sortOrder: 0, status: 'Active' };

export default function ManageFAQsPage() {
  const [faqs, setFaqs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState(EMPTY_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [expandedId, setExpandedId] = useState(null);

  const fetchFAQs = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('adminToken');
      const res = await fetch(`${API_URL}/faqs`, { headers: { 'Authorization': `Bearer ${token}` } });
      const json = await res.json();
      if (json.success) setFaqs(json.data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchFAQs(); }, []);

  const openCreate = () => {
    setEditingId(null);
    setFormData(EMPTY_FORM);
    setErrorMsg('');
    setIsModalOpen(true);
  };

  const openEdit = (faq) => {
    setEditingId(faq._id);
    setFormData({ question: faq.question, answer: faq.answer, category: faq.category, sortOrder: faq.sortOrder, status: faq.status });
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
      const url = editingId ? `${API_URL}/faqs/${editingId}` : `${API_URL}/faqs`;
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify(formData),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.message || 'Failed to save FAQ');
      setIsModalOpen(false);
      fetchFAQs();
    } catch (err) {
      setErrorMsg(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this FAQ permanently?')) return;
    try {
      const token = localStorage.getItem('adminToken');
      await fetch(`${API_URL}/faqs/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` },
      });
      fetchFAQs();
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className="space-y-6 text-xs font-semibold text-gray-500">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-gray-150 pb-4">
        <div>
          <span className="text-[10px] text-accent uppercase font-black tracking-widest block">Support</span>
          <h1 className="text-2xl font-black text-gray-900 tracking-tight mt-0.5">FAQ Manager</h1>
        </div>
        <button onClick={openCreate}
          className="bg-primary hover:bg-secondary text-white font-extrabold px-4 py-2 rounded-full flex items-center gap-2 cursor-pointer transition-colors shadow-md text-xs">
          <Plus className="w-4 h-4" /> Add FAQ
        </button>
      </div>

      <div className="space-y-3">
        {loading ? (
          <div className="bg-white rounded-2xl p-8 text-center text-gray-400 border border-gray-150">Loading FAQs...</div>
        ) : faqs.length === 0 ? (
          <div className="bg-white rounded-2xl p-12 text-center border border-gray-150">
            <HelpCircle className="w-10 h-10 text-gray-300 mx-auto mb-3" />
            <p className="text-gray-400 font-bold">No FAQs found. Add your first question.</p>
          </div>
        ) : (
          faqs.map((faq) => (
            <div key={faq._id} className="bg-white border border-gray-150 rounded-2xl shadow-sm overflow-hidden">
              <div className="flex items-start justify-between p-4 gap-3">
                <button
                  onClick={() => setExpandedId(expandedId === faq._id ? null : faq._id)}
                  className="flex-1 text-left cursor-pointer"
                >
                  <div className="flex items-center gap-2">
                    <span className={`text-[9px] font-black uppercase px-2 py-0.5 rounded-full ${faq.status === 'Active' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-500'}`}>
                      {faq.status}
                    </span>
                    <span className="text-[9px] text-gray-400 font-bold">{faq.category}</span>
                  </div>
                  <p className="font-extrabold text-gray-900 mt-1 text-sm leading-snug">{faq.question}</p>
                </button>
                <div className="flex items-center gap-1 flex-shrink-0">
                  <button onClick={() => openEdit(faq)} className="p-1.5 rounded-lg hover:bg-primary/10 text-primary transition-colors cursor-pointer">
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>
                  <button onClick={() => handleDelete(faq._id)} className="p-1.5 rounded-lg hover:bg-danger/10 text-danger transition-colors cursor-pointer">
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                  <button onClick={() => setExpandedId(expandedId === faq._id ? null : faq._id)} className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-400 cursor-pointer">
                    {expandedId === faq._id ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                  </button>
                </div>
              </div>
              {expandedId === faq._id && (
                <div className="px-4 pb-4 border-t border-gray-100 pt-3">
                  <p className="text-gray-600 leading-relaxed">{faq.answer}</p>
                </div>
              )}
            </div>
          ))
        )}
      </div>

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg">
            <div className="flex justify-between items-center border-b border-gray-100 p-5">
              <h2 className="font-black text-gray-900 text-sm">{editingId ? 'Edit FAQ' : 'Add New FAQ'}</h2>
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
                <label className="block text-xs font-black text-gray-700">Question *</label>
                <input type="text" required value={formData.question}
                  onChange={(e) => setFormData({ ...formData, question: e.target.value })}
                  placeholder="e.g. What is the warranty on Mahindra tractors?"
                  className="w-full border border-gray-200 rounded-lg p-2.5 text-xs text-gray-800 focus:outline-none focus:border-primary"
                />
              </div>
              <div className="space-y-1">
                <label className="block text-xs font-black text-gray-700">Answer *</label>
                <textarea required rows={4} value={formData.answer}
                  onChange={(e) => setFormData({ ...formData, answer: e.target.value })}
                  placeholder="Enter the detailed answer..."
                  className="w-full border border-gray-200 rounded-lg p-2.5 text-xs text-gray-800 focus:outline-none focus:border-primary resize-none"
                />
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div className="space-y-1">
                  <label className="block text-xs font-black text-gray-700">Category</label>
                  <input type="text" value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    className="w-full border border-gray-200 rounded-lg p-2.5 text-xs text-gray-800 focus:outline-none focus:border-primary"
                  />
                </div>
                <div className="space-y-1">
                  <label className="block text-xs font-black text-gray-700">Sort</label>
                  <input type="number" value={formData.sortOrder}
                    onChange={(e) => setFormData({ ...formData, sortOrder: Number(e.target.value) })}
                    className="w-full border border-gray-200 rounded-lg p-2.5 text-xs text-gray-800 focus:outline-none focus:border-primary"
                  />
                </div>
                <div className="space-y-1">
                  <label className="block text-xs font-black text-gray-700">Status</label>
                  <select value={formData.status} onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                    className="w-full border border-gray-200 rounded-lg p-2.5 bg-white text-xs text-gray-800 focus:outline-none focus:border-primary">
                    <option value="Active">Active</option>
                    <option value="Inactive">Inactive</option>
                  </select>
                </div>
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
