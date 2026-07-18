'use client';

import React, { useState, useEffect } from 'react';
import { Plus, Edit2, Trash2, Check, X, AlertCircle, Play, PlayCircle } from 'lucide-react';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';
const EMPTY_FORM = { title: '', youtubeUrl: '', category: 'General', description: '', featured: false, status: 'Published' };

export default function ManageVideosPage() {
  const [videos, setVideos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState(EMPTY_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const fetchVideos = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('adminToken');
      const res = await fetch(`${API_URL}/videos`, { headers: { 'Authorization': `Bearer ${token}` } });
      const json = await res.json();
      if (json.success) setVideos(json.data);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchVideos(); }, []);

  const openCreate = () => { setEditingId(null); setFormData(EMPTY_FORM); setErrorMsg(''); setIsModalOpen(true); };
  const openEdit = (v) => {
    setEditingId(v._id);
    setFormData({ title: v.title, youtubeUrl: v.youtubeUrl, category: v.category || 'General', description: v.description || '', featured: v.featured, status: v.status });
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
      const url = editingId ? `${API_URL}/videos/${editingId}` : `${API_URL}/videos`;
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify(formData),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.message || 'Failed to save video');
      setIsModalOpen(false);
      fetchVideos();
    } catch (err) { setErrorMsg(err.message); }
    finally { setSubmitting(false); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this video permanently?')) return;
    try {
      const token = localStorage.getItem('adminToken');
      await fetch(`${API_URL}/videos/${id}`, { method: 'DELETE', headers: { 'Authorization': `Bearer ${token}` } });
      fetchVideos();
    } catch (e) { console.error(e); }
  };

  return (
    <div className="space-y-6 text-xs font-semibold text-gray-500">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-gray-150 pb-4">
        <div>
          <span className="text-[10px] text-accent uppercase font-black tracking-widest block">Media</span>
          <h1 className="text-2xl font-black text-gray-900 tracking-tight mt-0.5">Video Library</h1>
        </div>
        <button onClick={openCreate} className="bg-primary hover:bg-secondary text-white font-extrabold px-4 py-2 rounded-full flex items-center gap-2 cursor-pointer transition-colors shadow-md text-xs">
          <Plus className="w-4 h-4" /> Add Video
        </button>
      </div>

      {loading ? (
        <div className="bg-white rounded-2xl p-8 text-center text-gray-400 border border-gray-150">Loading videos...</div>
      ) : videos.length === 0 ? (
        <div className="bg-white rounded-2xl p-12 text-center border border-gray-150">
          <PlayCircle className="w-10 h-10 text-gray-300 mx-auto mb-3" />
          <p className="text-gray-400 font-bold">No videos yet. Add your first YouTube link.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
          {videos.map((v) => (
            <div key={v._id} className="bg-white border border-gray-150 rounded-2xl overflow-hidden shadow-sm group">
              <div className="relative aspect-video bg-gray-100">
                <img
                  src={v.thumbnail || `https://img.youtube.com/vi/${v.youtubeId}/hqdefault.jpg`}
                  alt={v.title}
                  className="w-full h-full object-cover"
                  onError={(e) => { e.target.src = 'https://via.placeholder.com/320x180?text=Video'; }}
                />
                <div className="absolute inset-0 flex items-center justify-center bg-black/20 group-hover:bg-black/40 transition-colors">
                  <a href={v.youtubeUrl} target="_blank" rel="noopener noreferrer"
                    className="bg-red-600 hover:bg-red-700 text-white rounded-full p-3 shadow-lg transition-transform group-hover:scale-110">
                    <Play className="w-5 h-5 fill-white" />
                  </a>
                </div>
                {v.featured && (
                  <span className="absolute top-2 left-2 bg-yellow-400 text-yellow-900 text-[9px] font-black uppercase px-2 py-0.5 rounded-full">Featured</span>
                )}
              </div>
              <div className="p-4">
                <p className="font-extrabold text-gray-900 line-clamp-2 leading-snug">{v.title}</p>
                <div className="flex items-center gap-2 mt-2">
                  <span className="text-[9px] font-bold text-gray-400">{v.category}</span>
                  <span className={`text-[9px] font-black uppercase px-2 py-0.5 rounded-full ${v.status === 'Published' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                    {v.status}
                  </span>
                </div>
                <div className="flex justify-end gap-1 mt-3 pt-3 border-t border-gray-100">
                  <button onClick={() => openEdit(v)} className="p-1.5 rounded-lg hover:bg-primary/10 text-primary cursor-pointer">
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>
                  <button onClick={() => handleDelete(v._id)} className="p-1.5 rounded-lg hover:bg-danger/10 text-danger cursor-pointer">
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
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg">
            <div className="flex justify-between items-center border-b border-gray-100 p-5">
              <h2 className="font-black text-gray-900 text-sm">{editingId ? 'Edit Video' : 'Add YouTube Video'}</h2>
              <button onClick={() => setIsModalOpen(false)} className="p-1 rounded-full hover:bg-gray-100 cursor-pointer"><X className="w-4 h-4 text-gray-500" /></button>
            </div>
            <form onSubmit={handleSubmit} className="p-5 space-y-4">
              {errorMsg && <div className="bg-danger/10 text-danger p-3 rounded-lg flex items-center gap-2 text-xs"><AlertCircle className="w-4 h-4 flex-shrink-0" /> {errorMsg}</div>}
              <div className="space-y-1">
                <label className="block text-xs font-black text-gray-700">Video Title *</label>
                <input type="text" required value={formData.title} onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  placeholder="e.g. Mahindra OJA 3132 - Full Review"
                  className="w-full border border-gray-200 rounded-lg p-2.5 text-xs text-gray-800 focus:outline-none focus:border-primary" />
              </div>
              <div className="space-y-1">
                <label className="block text-xs font-black text-gray-700">YouTube URL *</label>
                <input type="url" required value={formData.youtubeUrl} onChange={(e) => setFormData({ ...formData, youtubeUrl: e.target.value })}
                  placeholder="https://www.youtube.com/watch?v=..."
                  className="w-full border border-gray-200 rounded-lg p-2.5 text-xs text-gray-800 focus:outline-none focus:border-primary" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="block text-xs font-black text-gray-700">Category</label>
                  <input type="text" value={formData.category} onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    className="w-full border border-gray-200 rounded-lg p-2.5 text-xs text-gray-800 focus:outline-none focus:border-primary" />
                </div>
                <div className="space-y-1">
                  <label className="block text-xs font-black text-gray-700">Status</label>
                  <select value={formData.status} onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                    className="w-full border border-gray-200 rounded-lg p-2.5 bg-white text-xs text-gray-800 focus:outline-none focus:border-primary">
                    <option value="Published">Published</option>
                    <option value="Draft">Draft</option>
                  </select>
                </div>
              </div>
              <div className="space-y-1">
                <label className="block text-xs font-black text-gray-700">Description</label>
                <textarea rows={2} value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="w-full border border-gray-200 rounded-lg p-2.5 text-xs text-gray-800 focus:outline-none focus:border-primary resize-none" />
              </div>
              <div className="space-y-1">
                <label className="block text-xs font-black text-gray-700">Featured on Homepage</label>
                <select value={String(formData.featured)} onChange={(e) => setFormData({ ...formData, featured: e.target.value === 'true' })}
                  className="w-full border border-gray-200 rounded-lg p-2.5 bg-white text-xs text-gray-800 focus:outline-none focus:border-primary">
                  <option value="false">No</option>
                  <option value="true">Yes</option>
                </select>
              </div>
              <div className="flex justify-end gap-3 pt-2">
                <button type="button" onClick={() => setIsModalOpen(false)} className="border border-gray-200 text-gray-600 font-bold px-5 py-2 rounded-full hover:bg-gray-50 cursor-pointer text-xs">Cancel</button>
                <button type="submit" disabled={submitting} className="bg-primary hover:bg-secondary text-white font-extrabold px-5 py-2 rounded-full flex items-center gap-2 cursor-pointer disabled:opacity-50 text-xs">
                  <Check className="w-3.5 h-3.5" /> {submitting ? 'Saving...' : editingId ? 'Update' : 'Add Video'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
