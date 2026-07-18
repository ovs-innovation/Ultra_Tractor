'use client';

import React, { useState, useEffect } from 'react';
import { Plus, Edit2, Trash2, ShieldAlert, X, AlertTriangle, Eye, Calendar } from 'lucide-react';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

export default function ManageBlogsPage() {
  const [blogs, setBlogs] = useState([]);
  const [loading, setLoading] = useState(true);

  // Form Modal triggers
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null); // null means "Create"

  const [formData, setFormData] = useState({
    title: '',
    summary: '',
    content: '',
    type: 'Blog', // 'Blog' | 'News' | 'Tip'
    tags: '',
    status: 'Published',
  });

  const [errorMsg, setErrorMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const fetchBlogs = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/blogs`);
      const json = await res.json();
      if (json.success) {
        setBlogs(json.data);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBlogs();
  }, []);

  const handleOpenCreate = () => {
    setEditingId(null);
    setFormData({
      title: '',
      summary: '',
      content: '',
      type: 'Blog',
      tags: '',
      status: 'Published',
    });
    setErrorMsg('');
    setIsModalOpen(true);
  };

  const handleOpenEdit = (article) => {
    setEditingId(article._id);
    setFormData({
      title: article.title || '',
      summary: article.summary || '',
      content: article.content || '',
      type: article.type || 'Blog',
      tags: Array.isArray(article.tags) ? article.tags.join(', ') : article.tags || '',
      status: article.status || 'Published',
    });
    setErrorMsg('');
    setIsModalOpen(true);
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    if (!formData.title || !formData.content) {
      setErrorMsg('Please fill in Title and Content.');
      return;
    }

    setSubmitting(true);
    setErrorMsg('');

    try {
      const token = localStorage.getItem('adminToken');
      const url = editingId ? `${API_URL}/blogs/${editingId}` : `${API_URL}/blogs`;
      const method = editingId ? 'PUT' : 'POST';

      const payload = {
        ...formData,
        tags: formData.tags.split(',').map(t => t.trim()).filter(Boolean),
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
        fetchBlogs();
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
    if (window.confirm('Are you sure you want to permanently delete this article?')) {
      try {
        const token = localStorage.getItem('adminToken');
        const res = await fetch(`${API_URL}/blogs/${id}`, {
          method: 'DELETE',
          headers: { 'Authorization': `Bearer ${token}` }
        });
        if (res.ok) fetchBlogs();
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
          <span className="text-[10px] text-accent uppercase font-black tracking-widest block">Knowledge Editor</span>
          <h1 className="text-2.5xl font-black text-gray-900 tracking-tight mt-0.5">Manage Blogs & News</h1>
        </div>
        <button
          onClick={handleOpenCreate}
          className="bg-primary hover:bg-secondary text-white font-extrabold px-6 py-2.5 rounded-full flex items-center gap-1.5 shadow-md cursor-pointer text-xs"
        >
          <Plus className="w-4 h-4" /> Add Article
        </button>
      </div>

      {/* Blogs Table */}
      <div className="bg-white border border-gray-150 rounded-2xl shadow-sm overflow-hidden overflow-x-auto">
        {loading ? (
          <p className="p-12 text-center text-gray-400">Loading newsroom logs...</p>
        ) : blogs.length === 0 ? (
          <p className="p-12 text-center text-gray-400 italic">No news or blogs published yet.</p>
        ) : (
          <table className="w-full text-left text-xs font-semibold text-gray-700 min-w-[650px] border-collapse">
            <thead>
              <tr className="bg-gray-50 text-gray-800 border-b border-gray-150">
                <th className="p-3.5">Article Title</th>
                <th className="p-3.5">Type</th>
                <th className="p-3.5">Status</th>
                <th className="p-3.5">Views</th>
                <th className="p-3.5">Publish Date</th>
                <th className="p-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {blogs.map((blog) => (
                <tr key={blog._id} className="hover:bg-gray-55">
                  <td className="p-3.5 font-extrabold text-gray-900 max-w-sm truncate">{blog.title}</td>
                  <td className="p-3.5">
                    <span className="bg-primary/5 text-primary text-[10px] font-extrabold px-2 py-0.5 rounded">
                      {blog.type}
                    </span>
                  </td>
                  <td className="p-3.5">
                    <span className={`text-[10px] font-black uppercase ${
                      blog.status === 'Published' ? 'text-success' : 'text-gray-400'
                    }`}>
                      {blog.status}
                    </span>
                  </td>
                  <td className="p-3.5 flex items-center gap-1 mt-3">
                    <Eye className="w-3.5 h-3.5 text-gray-400" />
                    <span>{blog.views || 0}</span>
                  </td>
                  <td className="p-3.5 text-gray-400">
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5" />
                      {new Date(blog.createdAt).toLocaleDateString('en-IN')}
                    </span>
                  </td>
                  <td className="p-3.5 text-right">
                    <div className="flex justify-end gap-1.5">
                      <button
                        onClick={() => handleOpenEdit(blog)}
                        className="p-1.5 text-gray-400 hover:text-primary hover:bg-primary/5 rounded"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(blog._id)}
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
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl overflow-hidden relative border border-gray-150 max-h-[90vh] flex flex-col">
            
            <div className="bg-primary text-white p-5 flex items-center justify-between">
              <div>
                <span className="text-[10px] text-accent uppercase font-black tracking-widest block mb-0.5">Configuration</span>
                <h3 className="text-lg font-black">{editingId ? 'Edit Article Details' : 'Add Article'}</h3>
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
                <label className="block text-xs text-gray-400 mb-1">Article Title *</label>
                <input
                  type="text"
                  required
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  placeholder="e.g. 5 Maintenance Tips for Tractor Engines"
                  className="w-full border border-gray-200 rounded-lg p-2 text-gray-800 text-xs focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs text-gray-400 mb-1">Article Type</label>
                  <select
                    value={formData.type}
                    onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                    className="w-full border border-gray-200 bg-white rounded-lg p-2 text-gray-800 text-xs focus:outline-none"
                  >
                    <option value="Blog">Blog Post</option>
                    <option value="News">Launch News</option>
                    <option value="Tip">Farming Tip</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs text-gray-400 mb-1">Tags (comma-separated)</label>
                  <input
                    type="text"
                    value={formData.tags}
                    onChange={(e) => setFormData({ ...formData, tags: e.target.value })}
                    placeholder="maintenance, farming, mileage"
                    className="w-full border border-gray-200 rounded-lg p-2 text-gray-800 text-xs focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs text-gray-400 mb-1">Summary / Excerpt</label>
                <input
                  type="text"
                  value={formData.summary}
                  onChange={(e) => setFormData({ ...formData, summary: e.target.value })}
                  placeholder="Short 2-sentence summary for feeds..."
                  className="w-full border border-gray-200 rounded-lg p-2 text-gray-800 text-xs focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs text-gray-400 mb-1">Content Body (HTML Supported) *</label>
                <textarea
                  rows="10"
                  required
                  value={formData.content}
                  onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                  placeholder="<p>Write your detailed blog text or guidelines here...</p>"
                  className="w-full border border-gray-200 rounded-lg p-2.5 text-gray-805 text-xs font-mono focus:outline-none"
                />
              </div>

              <div className="pt-4 border-t border-gray-150 flex justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="border border-gray-200 text-gray-600 hover:bg-gray-50 px-6 py-2.5 rounded-full font-bold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="bg-primary hover:bg-secondary disabled:opacity-50 text-white font-extrabold px-8 py-2.5 rounded-full shadow-md transition-colors"
                >
                  {submitting ? 'Saving Article...' : 'Save Article'}
                </button>
              </div>

            </form>

          </div>
        </div>
      )}

    </div>
  );
}
