'use client';

import React, { useState, useEffect } from 'react';
import { Plus, Edit2, Trash2, ShieldAlert, X, AlertTriangle } from 'lucide-react';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';
const IMAGE_URL = process.env.NEXT_PUBLIC_IMAGE_URL || 'http://localhost:5000/uploads';

const IMPLEMENT_TYPES = [
  'Rotavator', 'Cultivator', 'Plough', 'Disc Harrow', 'Seed Drill', 
  'Happy Seeder', 'Mulcher', 'Baler', 'Sprayer', 'Trailer', 
  'Power Tiller', 'Loader', 'Post Hole Digger', 'Subsoiler'
];

export default function ManageImplementsPage() {
  const [implementsList, setImplementsList] = useState([]);
  const [loading, setLoading] = useState(true);

  // Form Modal triggers
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null); // null means "Create"

  const [formData, setFormData] = useState({
    name: '',
    type: 'Rotavator',
    brand: '',
    price: '',
    horsepowerRequired: '',
    description: '',
    status: 'Published',
  });

  const [thumbnailFile, setThumbnailFile] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const fetchImplements = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/implements`);
      const json = await res.json();
      if (json.success) {
        setImplementsList(json.data);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchImplements();
  }, []);

  const handleOpenCreate = () => {
    setEditingId(null);
    setFormData({
      name: '',
      type: 'Rotavator',
      brand: '',
      price: '',
      horsepowerRequired: '',
      description: '',
      status: 'Published',
    });
    setThumbnailFile(null);
    setErrorMsg('');
    setIsModalOpen(true);
  };

  const handleOpenEdit = (item) => {
    setEditingId(item._id);
    setFormData({
      name: item.name || '',
      type: item.type || 'Rotavator',
      brand: item.brand || '',
      price: item.price || '',
      horsepowerRequired: item.horsepowerRequired || '',
      description: item.description || '',
      status: item.status || 'Published',
    });
    setThumbnailFile(null);
    setErrorMsg('');
    setIsModalOpen(true);
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name || !formData.price || !formData.horsepowerRequired) {
      setErrorMsg('Please fill in Name, Price, and Horsepower Required.');
      return;
    }

    setSubmitting(true);
    setErrorMsg('');

    const bodyData = new FormData();
    Object.entries(formData).forEach(([key, val]) => {
      bodyData.append(key, val);
    });

    if (thumbnailFile) {
      bodyData.append('thumbnail', thumbnailFile);
    }

    try {
      const token = localStorage.getItem('adminToken');
      const url = editingId ? `${API_URL}/implements/${editingId}` : `${API_URL}/implements`;
      const method = editingId ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Authorization': `Bearer ${token}` },
        body: bodyData,
      });

      const json = await res.json();
      if (res.ok) {
        setIsModalOpen(false);
        fetchImplements();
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
    if (window.confirm('Are you sure you want to delete this implement attachment?')) {
      try {
        const token = localStorage.getItem('adminToken');
        const res = await fetch(`${API_URL}/implements/${id}`, {
          method: 'DELETE',
          headers: { 'Authorization': `Bearer ${token}` }
        });
        if (res.ok) fetchImplements();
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
          <span className="text-[10px] text-accent uppercase font-black tracking-widest block">Tools Inventory</span>
          <h1 className="text-2.5xl font-black text-gray-900 tracking-tight mt-0.5">Manage Implements</h1>
        </div>
        <button
          onClick={handleOpenCreate}
          className="bg-primary hover:bg-secondary text-white font-extrabold px-6 py-2.5 rounded-full flex items-center gap-1.5 shadow-md cursor-pointer text-xs"
        >
          <Plus className="w-4 h-4" /> Add Implement
        </button>
      </div>

      {/* Implements Table */}
      <div className="bg-white border border-gray-150 rounded-2xl shadow-sm overflow-hidden overflow-x-auto">
        {loading ? (
          <p className="p-12 text-center text-gray-400">Loading attachments catalog...</p>
        ) : implementsList.length === 0 ? (
          <p className="p-12 text-center text-gray-400 italic">No implements indexed in the database.</p>
        ) : (
          <table className="w-full text-left text-xs font-semibold text-gray-700 min-w-[600px] border-collapse">
            <thead>
              <tr className="bg-gray-50 text-gray-800 border-b border-gray-150">
                <th className="p-3.5">Image</th>
                <th className="p-3.5">Implement Model</th>
                <th className="p-3.5">Category Type</th>
                <th className="p-3.5">Brand</th>
                <th className="p-3.5">Req. Power</th>
                <th className="p-3.5">Price (INR)</th>
                <th className="p-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {implementsList.map((item) => (
                <tr key={item._id} className="hover:bg-gray-55">
                  <td className="p-3.5">
                    {item.thumbnail ? (
                      <img src={`${IMAGE_URL}/${item.thumbnail}`} alt={item.name} className="w-12 h-10 object-contain p-0.5 bg-gray-50 border border-gray-100 rounded" />
                    ) : (
                      <span className="text-[10px] text-gray-300">No Image</span>
                    )}
                  </td>
                  <td className="p-3.5 font-extrabold text-gray-900">{item.name}</td>
                  <td className="p-3.5">
                    <span className="bg-primary/5 text-primary text-[10px] font-extrabold px-2 py-0.5 rounded">
                      {item.type}
                    </span>
                  </td>
                  <td className="p-3.5 text-gray-800">{item.brand}</td>
                  <td className="p-3.5 text-gray-600">{item.horsepowerRequired}</td>
                  <td className="p-3.5 font-bold text-primary">₹ {item.price?.toLocaleString('en-IN')}</td>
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
                <h3 className="text-lg font-black">{editingId ? 'Edit Implement Details' : 'Add Implement'}</h3>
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
                <label className="block text-xs text-gray-400 mb-1">Implement Name *</label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="e.g. Gyrovator ZXX 2.0m"
                  className="w-full border border-gray-200 rounded-lg p-2 text-gray-800 text-xs"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs text-gray-400 mb-1">Category Type</label>
                  <select
                    value={formData.type}
                    onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                    className="w-full border border-gray-200 bg-white rounded-lg p-2 text-gray-800 text-xs"
                  >
                    {IMPLEMENT_TYPES.map((type) => (
                      <option key={type} value={type}>{type}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs text-gray-400 mb-1">Manufacturer Brand</label>
                  <input
                    type="text"
                    value={formData.brand}
                    onChange={(e) => setFormData({ ...formData, brand: e.target.value })}
                    placeholder="e.g. Mahindra"
                    className="w-full border border-gray-200 rounded-lg p-2 text-gray-800 text-xs"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs text-gray-400 mb-1">Price (INR) *</label>
                  <input
                    type="number"
                    required
                    value={formData.price}
                    onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                    placeholder="e.g. 115000"
                    className="w-full border border-gray-200 rounded-lg p-2 text-gray-800 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs text-gray-400 mb-1">HP Required *</label>
                  <input
                    type="text"
                    required
                    value={formData.horsepowerRequired}
                    onChange={(e) => setFormData({ ...formData, horsepowerRequired: e.target.value })}
                    placeholder="e.g. 35 - 50 HP"
                    className="w-full border border-gray-200 rounded-lg p-2 text-gray-800 text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs text-gray-400 mb-1">Description</label>
                <textarea
                  rows="3"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Provide brief outline of functionality..."
                  className="w-full border border-gray-200 rounded-lg p-2 text-gray-800 text-xs"
                />
              </div>

              <div>
                <label className="block text-xs text-gray-400 mb-1">Upload Thumbnail Image</label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => setThumbnailFile(e.target.files[0])}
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
                  {submitting ? 'Saving Implement...' : 'Save Implement'}
                </button>
              </div>

            </form>

          </div>
        </div>
      )}

    </div>
  );
}
