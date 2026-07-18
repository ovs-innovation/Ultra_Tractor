'use client';

import React, { useState, useEffect } from 'react';
import {
  Plus, Search, Edit2, Copy, Trash2, RotateCcw, AlertTriangle, Eye, Upload, Download, Check, X, FileText, CheckSquare, Square
} from 'lucide-react';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';
const IMAGE_URL = process.env.NEXT_PUBLIC_IMAGE_URL || 'http://localhost:5000/uploads';

export default function ManageTractorsPage() {
  const [tractors, setTractors] = useState([]);
  const [brands, setBrands] = useState([]);
  const [loading, setLoading] = useState(true);

  // Search & Filter
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('Published'); // 'Published' | 'Draft' | 'Trash'

  // Selection list for bulk actions
  const [selectedIds, setSelectedIds] = useState([]);

  // Form Modal triggers
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null); // null means "Create"

  const [formData, setFormData] = useState({
    modelName: '',
    brand: '',
    series: '',
    variant: '',
    horsepower: '',
    price: '',
    onRoadPrice: '',
    overview: '',
    features: '',
    suitableCrops: '',
    pros: '',
    cons: '',
    status: 'Published',
    popular: false,
    latest: false,
    upcoming: false,
    featured: false,
  });

  const [thumbnailFile, setThumbnailFile] = useState(null);
  const [brochureFile, setBrochureFile] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const fetchTractors = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('adminToken');
      // Fetch all status options including Trash
      const statusParam = selectedStatus ? `&status=${selectedStatus}` : '';
      const searchParam = searchQuery ? `&search=${searchQuery}` : '';
      const res = await fetch(`${API_URL}/tractors?isDeleted=${selectedStatus === 'Trash'}${statusParam}${searchParam}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const json = await res.json();
      if (json.success) {
        // Mongoose getTractors defaults to isDeleted: false. If selected status is Trash, fetch by raw query
        if (selectedStatus === 'Trash') {
          // Filter in memory for simplicity or show matching Trash items
          setTractors(json.data.filter(t => t.status === 'Trash'));
        } else {
          setTractors(json.data.filter(t => t.status === selectedStatus));
        }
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
  }, []);

  useEffect(() => {
    fetchTractors();
    setSelectedIds([]);
  }, [selectedStatus, searchQuery]);

  const handleOpenCreate = () => {
    setEditingId(null);
    setFormData({
      modelName: '',
      brand: brands[0]?._id || '',
      series: '',
      variant: '2WD',
      horsepower: '',
      price: '',
      onRoadPrice: '',
      overview: '',
      features: '',
      suitableCrops: '',
      pros: '',
      cons: '',
      status: 'Published',
      popular: false,
      latest: false,
      upcoming: false,
      featured: false,
    });
    setThumbnailFile(null);
    setBrochureFile(null);
    setErrorMsg('');
    setIsModalOpen(true);
  };

  const handleOpenEdit = (tractor) => {
    setEditingId(tractor._id);
    setFormData({
      modelName: tractor.modelName || '',
      brand: tractor.brand?._id || tractor.brand || '',
      series: tractor.series || '',
      variant: tractor.variant || '',
      horsepower: tractor.horsepower || '',
      price: tractor.price || '',
      onRoadPrice: tractor.onRoadPrice || '',
      overview: tractor.overview || '',
      features: Array.isArray(tractor.features) ? tractor.features.join(', ') : '',
      suitableCrops: Array.isArray(tractor.suitableCrops) ? tractor.suitableCrops.join(', ') : '',
      pros: Array.isArray(tractor.pros) ? tractor.pros.join(', ') : '',
      cons: Array.isArray(tractor.cons) ? tractor.cons.join(', ') : '',
      status: tractor.status || 'Published',
      popular: !!tractor.popular,
      latest: !!tractor.latest,
      upcoming: !!tractor.upcoming,
      featured: !!tractor.featured,
    });
    setThumbnailFile(null);
    setBrochureFile(null);
    setErrorMsg('');
    setIsModalOpen(true);
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    if (!formData.modelName || !formData.brand || !formData.horsepower || !formData.price) {
      setErrorMsg('Please fill in Model Name, Brand, Horsepower, and Price.');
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
    if (brochureFile) {
      bodyData.append('brochurePdf', brochureFile);
    }

    try {
      const token = localStorage.getItem('adminToken');
      const url = editingId ? `${API_URL}/tractors/${editingId}` : `${API_URL}/tractors`;
      const method = editingId ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Authorization': `Bearer ${token}` },
        body: bodyData,
      });

      const json = await res.json();
      if (res.ok) {
        setIsModalOpen(false);
        fetchTractors();
      } else {
        throw new Error(json.message || 'Saving failed');
      }
    } catch (err) {
      setErrorMsg(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDuplicate = async (id) => {
    try {
      const token = localStorage.getItem('adminToken');
      const res = await fetch(`${API_URL}/tractors/${id}/duplicate`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) fetchTractors();
    } catch (e) {
      console.error(e);
    }
  };

  const handleSoftDelete = async (id) => {
    if (window.confirm('Are you sure you want to move this tractor to Trash?')) {
      try {
        const token = localStorage.getItem('adminToken');
        const res = await fetch(`${API_URL}/tractors/${id}/soft`, {
          method: 'DELETE',
          headers: { 'Authorization': `Bearer ${token}` }
        });
        if (res.ok) fetchTractors();
      } catch (e) {
        console.error(e);
      }
    }
  };

  const handleRestore = async (id) => {
    try {
      const token = localStorage.getItem('adminToken');
      const res = await fetch(`${API_URL}/tractors/${id}/restore`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) fetchTractors();
    } catch (e) {
      console.error(e);
    }
  };

  const handlePermanentDelete = async (id) => {
    if (window.confirm('Warning: This permanently deletes the tractor from MongoDB. Are you sure?')) {
      try {
        const token = localStorage.getItem('adminToken');
        const res = await fetch(`${API_URL}/tractors/${id}`, {
          method: 'DELETE',
          headers: { 'Authorization': `Bearer ${token}` }
        });
        if (res.ok) fetchTractors();
      } catch (e) {
        console.error(e);
      }
    }
  };

  // Bulk Actions
  const handleBulkPublish = async () => {
    if (selectedIds.length === 0) return;
    try {
      const token = localStorage.getItem('adminToken');
      const res = await fetch(`${API_URL}/tractors/bulk-publish`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ ids: selectedIds })
      });
      if (res.ok) {
        setSelectedIds([]);
        fetchTractors();
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleBulkDelete = async () => {
    if (selectedIds.length === 0) return;
    if (window.confirm(`Are you sure you want to move the selected ${selectedIds.length} tractors to Trash?`)) {
      try {
        const token = localStorage.getItem('adminToken');
        const res = await fetch(`${API_URL}/tractors/bulk-delete`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify({ ids: selectedIds })
        });
        if (res.ok) {
          setSelectedIds([]);
          fetchTractors();
        }
      } catch (e) {
        console.error(e);
      }
    }
  };

  const handleSelectAll = () => {
    if (selectedIds.length === tractors.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(tractors.map(t => t._id));
    }
  };

  const handleSelectOne = (id) => {
    if (selectedIds.includes(id)) {
      setSelectedIds(selectedIds.filter(x => x !== id));
    } else {
      setSelectedIds([...selectedIds, id]);
    }
  };

  return (
    <div className="space-y-6 text-xs font-semibold text-gray-500">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-gray-150 pb-4">
        <div>
          <span className="text-[10px] text-accent uppercase font-black tracking-widest block">CMS Manager</span>
          <h1 className="text-2.5xl font-black text-gray-900 tracking-tight mt-0.5">Tractors Inventory</h1>
        </div>

        <div className="flex gap-2">
          <button
            onClick={handleOpenCreate}
            className="bg-primary hover:bg-secondary text-white font-extrabold px-6 py-2.5 rounded-full flex items-center gap-1.5 shadow-md cursor-pointer text-xs"
          >
            <Plus className="w-4 h-4" /> Add Tractor
          </button>
        </div>
      </div>

      {/* Filter Row */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white border border-gray-150 rounded-2xl p-4 shadow-sm">
        
        {/* Left Side: status tabs */}
        <div className="flex gap-1.5">
          {['Published', 'Draft', 'Trash'].map((status) => (
            <button
              key={status}
              onClick={() => setSelectedStatus(status)}
              className={`px-4 py-2 rounded-full cursor-pointer transition-all ${
                selectedStatus === status
                  ? 'bg-primary text-white shadow-sm'
                  : 'bg-gray-50 text-gray-500 hover:bg-gray-100'
              }`}
            >
              {status} ({status === 'Published' ? tractors.filter(t => t.status === 'Published').length : status === 'Draft' ? tractors.filter(t => t.status === 'Draft').length : tractors.filter(t => t.status === 'Trash').length})
            </button>
          ))}
        </div>

        {/* Right Side: search & bulk actions */}
        <div className="flex items-center gap-3.5 w-full sm:w-auto">
          {selectedIds.length > 0 && (
            <div className="flex gap-2 mr-2">
              {selectedStatus === 'Draft' && (
                <button
                  onClick={handleBulkPublish}
                  className="bg-primary text-white px-3.5 py-1.5 rounded-lg hover:bg-secondary cursor-pointer"
                >
                  Publish Selected
                </button>
              )}
              {selectedStatus !== 'Trash' && (
                <button
                  onClick={handleBulkDelete}
                  className="bg-danger text-white px-3.5 py-1.5 rounded-lg hover:opacity-90 cursor-pointer"
                >
                  Trash Selected
                </button>
              )}
            </div>
          )}

          <div className="relative w-full sm:max-w-xs">
            <input
              type="text"
              placeholder="Search tractors..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-gray-50 border border-gray-200 rounded-full px-4 py-2 pl-9 focus:outline-none"
            />
            <Search className="w-3.5 h-3.5 text-gray-400 absolute left-3 top-2.5" />
          </div>
        </div>
      </div>

      {/* Database Inventory Table */}
      <div className="bg-white border border-gray-150 rounded-2xl shadow-sm overflow-hidden overflow-x-auto">
        {loading ? (
          <p className="p-12 text-center text-gray-400">Loading catalog inventory...</p>
        ) : tractors.length === 0 ? (
          <p className="p-12 text-center text-gray-400 italic">No tractors found in this status level.</p>
        ) : (
          <table className="w-full text-left text-xs font-semibold text-gray-700 min-w-[700px] border-collapse">
            <thead>
              <tr className="bg-gray-50 text-gray-800 border-b border-gray-150">
                <th className="p-3.5 w-10 text-center">
                  <button onClick={handleSelectAll} className="text-gray-400 hover:text-primary">
                    {selectedIds.length === tractors.length ? <CheckSquare className="w-4 h-4" /> : <Square className="w-4 h-4" />}
                  </button>
                </th>
                <th className="p-3.5">Tractor Model</th>
                <th className="p-3.5">Brand</th>
                <th className="p-3.5">Horsepower</th>
                <th className="p-3.5">Price (Lakhs)</th>
                <th className="p-3.5">Promotions</th>
                <th className="p-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {tractors.map((t) => (
                <tr key={t._id} className="hover:bg-gray-50/50">
                  <td className="p-3.5 text-center">
                    <button onClick={() => handleSelectOne(t._id)} className="text-gray-400 hover:text-primary">
                      {selectedIds.includes(t._id) ? <CheckSquare className="w-4 h-4 text-primary" /> : <Square className="w-4 h-4" />}
                    </button>
                  </td>
                  <td className="p-3.5">
                    <div className="flex items-center gap-3">
                      {t.thumbnail ? (
                        <img src={`${IMAGE_URL}/${t.thumbnail}`} alt={t.modelName} className="w-12 h-12 object-contain bg-gray-50 border border-gray-100 rounded-lg p-0.5" />
                      ) : (
                        <div className="w-12 h-12 rounded-lg bg-gray-100 border border-gray-200 text-gray-400 flex items-center justify-center font-bold text-[9px] uppercase">
                          No Image
                        </div>
                      )}
                      <div>
                        <p className="font-extrabold text-gray-900 leading-tight">{t.modelName}</p>
                        <p className="text-[10px] text-gray-400 mt-0.5">{t.category}</p>
                      </div>
                    </div>
                  </td>
                  <td className="p-3.5 text-gray-800 font-extrabold">{t.brand?.name || 'Mahindra'}</td>
                  <td className="p-3.5 text-gray-900">{t.horsepower} HP</td>
                  <td className="p-3.5 text-primary font-bold">₹ {t.price} Lakh</td>
                  <td className="p-3.5">
                    <div className="flex flex-wrap gap-1">
                      {t.popular && <span className="bg-orange-50 text-orange-600 text-[8px] uppercase font-black px-1.5 py-0.5 rounded border border-orange-100">Popular</span>}
                      {t.latest && <span className="bg-green-50 text-green-600 text-[8px] uppercase font-black px-1.5 py-0.5 rounded border border-green-100">Latest</span>}
                      {t.upcoming && <span className="bg-blue-50 text-blue-600 text-[8px] uppercase font-black px-1.5 py-0.5 rounded border border-blue-100">Upcoming</span>}
                    </div>
                  </td>
                  <td className="p-3.5 text-right">
                    <div className="flex justify-end gap-1.5">
                      {selectedStatus === 'Trash' ? (
                        <>
                          <button
                            onClick={() => handleRestore(t._id)}
                            className="p-1.5 text-gray-400 hover:text-success hover:bg-success/5 rounded"
                            title="Restore"
                          >
                            <RotateCcw className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handlePermanentDelete(t._id)}
                            className="p-1.5 text-gray-400 hover:text-danger hover:bg-danger/5 rounded"
                            title="Permanent Delete"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </>
                      ) : (
                        <>
                          <button
                            onClick={() => handleOpenEdit(t)}
                            className="p-1.5 text-gray-400 hover:text-primary hover:bg-primary/5 rounded"
                            title="Edit"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDuplicate(t._id)}
                            className="p-1.5 text-gray-400 hover:text-primary hover:bg-primary/5 rounded"
                            title="Duplicate"
                          >
                            <Copy className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleSoftDelete(t._id)}
                            className="p-1.5 text-gray-400 hover:text-danger hover:bg-danger/5 rounded"
                            title="Trash"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Editor Drawer Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl overflow-hidden relative max-h-[90vh] flex flex-col border border-gray-150">
            
            {/* Header */}
            <div className="bg-primary text-white p-5 flex items-center justify-between">
              <div>
                <span className="text-[10px] text-accent uppercase font-black tracking-widest block mb-0.5">Configuration</span>
                <h3 className="text-lg font-black">{editingId ? 'Edit Tractor Details' : 'Create New Tractor'}</h3>
              </div>
              <button onClick={() => setIsModalOpen(false)} className="p-1 text-white hover:opacity-80">
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Error Message */}
            {errorMsg && (
              <div className="bg-danger/10 text-danger p-3.5 m-5 mb-0 rounded-lg flex items-center gap-2 text-xs font-bold">
                <AlertTriangle className="w-4 h-4 flex-shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            {/* Form Fields */}
            <form onSubmit={handleFormSubmit} className="p-6 overflow-y-auto space-y-4 flex-1 text-sm font-semibold text-gray-700">
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs text-gray-400 mb-1">Model Name *</label>
                  <input
                    type="text"
                    required
                    value={formData.modelName}
                    onChange={(e) => setFormData({ ...formData, modelName: e.target.value })}
                    placeholder="e.g. Mahindra 575 DI"
                    className="w-full border border-gray-200 rounded-lg p-2 text-gray-800 text-xs"
                  />
                </div>

                <div>
                  <label className="block text-xs text-gray-400 mb-1">Brand Maker *</label>
                  <select
                    required
                    value={formData.brand}
                    onChange={(e) => setFormData({ ...formData, brand: e.target.value })}
                    className="w-full border border-gray-200 bg-white rounded-lg p-2 text-gray-800 text-xs"
                  >
                    {brands.map((b) => (
                      <option key={b._id} value={b._id}>{b.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs text-gray-400 mb-1">Horsepower *</label>
                  <input
                    type="number"
                    required
                    value={formData.horsepower}
                    onChange={(e) => setFormData({ ...formData, horsepower: e.target.value })}
                    placeholder="e.g. 47"
                    className="w-full border border-gray-200 rounded-lg p-2 text-gray-800 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs text-gray-400 mb-1">Price (INR Lakhs) *</label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    value={formData.price}
                    onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                    placeholder="e.g. 6.85"
                    className="w-full border border-gray-200 rounded-lg p-2 text-gray-800 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs text-gray-400 mb-1">On Road Price (Lakhs)</label>
                  <input
                    type="number"
                    step="0.01"
                    value={formData.onRoadPrice}
                    onChange={(e) => setFormData({ ...formData, onRoadPrice: e.target.value })}
                    placeholder="e.g. 7.25"
                    className="w-full border border-gray-200 rounded-lg p-2 text-gray-800 text-xs"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs text-gray-400 mb-1">Series</label>
                  <input
                    type="text"
                    value={formData.series}
                    onChange={(e) => setFormData({ ...formData, series: e.target.value })}
                    placeholder="e.g. XP Plus"
                    className="w-full border border-gray-200 rounded-lg p-2 text-gray-800 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs text-gray-400 mb-1">Variant layout</label>
                  <input
                    type="text"
                    value={formData.variant}
                    onChange={(e) => setFormData({ ...formData, variant: e.target.value })}
                    placeholder="e.g. 4WD / Standard"
                    className="w-full border border-gray-200 rounded-lg p-2 text-gray-800 text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs text-gray-400 mb-1">Overview Description</label>
                <textarea
                  rows="2"
                  value={formData.overview}
                  onChange={(e) => setFormData({ ...formData, overview: e.target.value })}
                  placeholder="Tell us about this tractor model..."
                  className="w-full border border-gray-200 rounded-lg p-2 text-gray-800 text-xs"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs text-gray-400 mb-1">Features (comma-separated)</label>
                  <input
                    type="text"
                    value={formData.features}
                    onChange={(e) => setFormData({ ...formData, features: e.target.value })}
                    placeholder="High torque, dual clutch, OIB"
                    className="w-full border border-gray-200 rounded-lg p-2 text-gray-800 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs text-gray-400 mb-1">Suitable Crops (comma-separated)</label>
                  <input
                    type="text"
                    value={formData.suitableCrops}
                    onChange={(e) => setFormData({ ...formData, suitableCrops: e.target.value })}
                    placeholder="Wheat, Paddy, Cotton"
                    className="w-full border border-gray-200 rounded-lg p-2 text-gray-800 text-xs"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs text-gray-400 mb-1">Pros (comma-separated)</label>
                  <input
                    type="text"
                    value={formData.pros}
                    onChange={(e) => setFormData({ ...formData, pros: e.target.value })}
                    placeholder="Fuel efficient, High resale"
                    className="w-full border border-gray-200 rounded-lg p-2 text-gray-800 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs text-gray-400 mb-1">Cons (comma-separated)</label>
                  <input
                    type="text"
                    value={formData.cons}
                    onChange={(e) => setFormData({ ...formData, cons: e.target.value })}
                    placeholder="Basic cabin layout"
                    className="w-full border border-gray-200 rounded-lg p-2 text-gray-800 text-xs"
                  />
                </div>
              </div>

              {/* Uploads */}
              <div className="grid grid-cols-2 gap-4 border-t border-gray-50 pt-4">
                <div>
                  <label className="block text-xs text-gray-400 mb-1">Thumbnail Image File</label>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => setThumbnailFile(e.target.files[0])}
                    className="text-xs text-gray-500 w-full"
                  />
                </div>
                <div>
                  <label className="block text-xs text-gray-400 mb-1">Brochure PDF File</label>
                  <input
                    type="file"
                    accept="application/pdf"
                    onChange={(e) => setBrochureFile(e.target.files[0])}
                    className="text-xs text-gray-500 w-full"
                  />
                </div>
              </div>

              {/* Promotional Checkboxes */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 border-t border-gray-50 pt-4 text-xs font-bold text-gray-700">
                <label className="flex items-center gap-1.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.popular}
                    onChange={(e) => setFormData({ ...formData, popular: e.target.checked })}
                    className="accent-primary w-4 h-4"
                  />
                  <span>Popular List</span>
                </label>
                <label className="flex items-center gap-1.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.latest}
                    onChange={(e) => setFormData({ ...formData, latest: e.target.checked })}
                    className="accent-primary w-4 h-4"
                  />
                  <span>Latest Launch</span>
                </label>
                <label className="flex items-center gap-1.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.upcoming}
                    onChange={(e) => setFormData({ ...formData, upcoming: e.target.checked })}
                    className="accent-primary w-4 h-4"
                  />
                  <span>Upcoming model</span>
                </label>
                <label className="flex items-center gap-1.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.featured}
                    onChange={(e) => setFormData({ ...formData, featured: e.target.checked })}
                    className="accent-primary w-4 h-4"
                  />
                  <span>Featured listing</span>
                </label>
              </div>

              {/* Submit Buttons */}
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
                  className="bg-primary hover:bg-secondary disabled:opacity-50 text-white font-extrabold px-8 py-2.5 rounded-full shadow-md cursor-pointer transition-colors"
                >
                  {submitting ? 'Saving Configuration...' : 'Save Configuration'}
                </button>
              </div>

            </form>

          </div>
        </div>
      )}

    </div>
  );
}
