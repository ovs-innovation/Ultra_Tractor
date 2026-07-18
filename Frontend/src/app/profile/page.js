'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { 
  User, Phone, MapPin, Mail, AlertCircle, CheckCircle, Camera, LogOut, Trash2, 
  LayoutDashboard, Heart, Scale, Bell, Settings, Lock, Eye, ArrowRight, RefreshCw, FileText
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useCompare } from '../../context/CompareContext';
import TractorCard from '../../components/TractorCard';
import LeadFormModal from '../../components/LeadFormModal';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';
const IMAGE_URL = process.env.NEXT_PUBLIC_IMAGE_URL || 'http://localhost:5000/uploads';

export default function ProfilePage() {
  const { user, loading, updateProfile, logout, deleteAccount } = useAuth();
  const { compareList, removeFromCompare, clearCompare } = useCompare();
  const router = useRouter();

  // Active Dashboard Tab
  const [activeTab, setActiveTab] = useState('overview');

  // Profile Edit fields
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    address: '',
    state: '',
    district: '',
    village: '',
  });
  const [profileImageFile, setProfileImageFile] = useState(null);
  const [profileImagePreview, setProfileImagePreview] = useState('');
  const [profileEditing, setProfileEditing] = useState(false);
  const [profileSubmitting, setProfileSubmitting] = useState(false);
  const [profileStatusMsg, setProfileStatusMsg] = useState({ type: '', text: '' });

  // Enquiries list
  const [enquiries, setEnquiries] = useState([]);
  const [enquiriesLoading, setEnquiriesLoading] = useState(false);

  // Security password change fields
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [passwordSubmitting, setPasswordSubmitting] = useState(false);
  const [passwordStatusMsg, setPasswordStatusMsg] = useState({ type: '', text: '' });

  // Enquiry modal trigger for recently viewed list
  const [isEnquiryOpen, setIsEnquiryOpen] = useState(false);
  const [selectedTractor, setSelectedTractor] = useState(null);

  // Sync profile form data when user context is loaded
  useEffect(() => {
    if (user) {
      setFormData({
        name: user.name || '',
        phone: user.phone || '',
        address: user.address || '',
        state: user.state || '',
        district: user.district || '',
        village: user.village || '',
      });
      if (user.profileImage) {
        setProfileImagePreview(`${IMAGE_URL}/${user.profileImage}`);
      }
    }
  }, [user]);

  // Fetch enquiries submitted by user
  const fetchMyEnquiries = async () => {
    setEnquiriesLoading(true);
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`${API_URL}/enquiries/my`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      const json = await res.json();
      if (json.success) {
        setEnquiries(json.data);
      }
    } catch (err) {
      console.error('Failed fetching user enquiries:', err);
    } finally {
      setEnquiriesLoading(false);
    }
  };

  useEffect(() => {
    if (user && activeTab === 'enquiries') {
      fetchMyEnquiries();
    }
  }, [activeTab, user]);

  // Redirect to login if user is not authenticated
  useEffect(() => {
    if (!loading && !user) {
      router.push('/auth/login');
    }
  }, [user, loading, router]);

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center text-sm font-bold text-gray-500">
        Loading user account dashboard...
      </div>
    );
  }

  if (!user) return null;

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setProfileImageFile(file);
      setProfileImagePreview(URL.createObjectURL(file));
    }
  };

  const handleProfileSave = async (e) => {
    e.preventDefault();
    setProfileSubmitting(true);
    setProfileStatusMsg({ type: '', text: '' });

    const data = new FormData();
    data.append('name', formData.name);
    data.append('phone', formData.phone);
    data.append('address', formData.address);
    data.append('state', formData.state);
    data.append('district', formData.district);
    data.append('village', formData.village);
    if (profileImageFile) {
      data.append('profileImage', profileImageFile);
    }

    const res = await updateProfile(data);
    setProfileSubmitting(false);

    if (res.success) {
      setProfileStatusMsg({ type: 'success', text: 'Profile details saved successfully.' });
      setProfileEditing(false);
    } else {
      setProfileStatusMsg({ type: 'error', text: res.message || 'Failed to save changes.' });
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      setPasswordStatusMsg({ type: 'error', text: 'New passwords do not match.' });
      return;
    }

    setPasswordSubmitting(true);
    setPasswordStatusMsg({ type: '', text: '' });

    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`${API_URL}/auth/change-password`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          currentPassword: passwordForm.currentPassword,
          newPassword: passwordForm.newPassword,
        }),
      });

      const json = await res.json();
      if (res.ok) {
        setPasswordStatusMsg({ type: 'success', text: 'Your account password has been updated.' });
        setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
      } else {
        throw new Error(json.message || 'Failed to change password');
      }
    } catch (err) {
      setPasswordStatusMsg({ type: 'error', text: err.message });
    } finally {
      setPasswordSubmitting(false);
    }
  };

  const handleDeleteAccount = async () => {
    const confirm = window.confirm(
      'Warning: Are you absolutely sure you want to delete your account? This action is permanent and cannot be undone.'
    );
    if (confirm) {
      const res = await deleteAccount();
      if (res.success) {
        router.push('/');
      } else {
        alert(res.message || 'Failed to delete account.');
      }
    }
  };

  const openEnquiry = (tractor) => {
    setSelectedTractor(tractor);
    setIsEnquiryOpen(true);
  };

  const tabsConfig = [
    { id: 'overview', label: 'Dashboard', icon: <LayoutDashboard className="w-4 h-4" /> },
    { id: 'profile', label: 'My Profile', icon: <User className="w-4 h-4" /> },
    { id: 'enquiries', label: 'My Enquiries', icon: <Mail className="w-4 h-4" /> },
    { id: 'wishlist', label: 'Saved Wishlist', icon: <Heart className="w-4 h-4" /> },
    { id: 'compare', label: 'Active Compare', icon: <Scale className="w-4 h-4" /> },
    { id: 'notifications', label: 'Alerts', icon: <Bell className="w-4 h-4" /> },
    { id: 'settings', label: 'Security & Options', icon: <Settings className="w-4 h-4" /> },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      
      {/* Upper Dashboard Welcome Hero */}
      <div className="bg-white border border-gray-150 rounded-2xl p-6 sm:p-8 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-6">
        <div className="flex items-center gap-4 text-center sm:text-left flex-col sm:flex-row">
          <div className="relative w-20 h-20 group">
            {profileImagePreview ? (
              <img
                src={profileImagePreview}
                alt={user.name}
                className="w-full h-full object-cover rounded-full border-2 border-primary/20 shadow-inner"
              />
            ) : (
              <div className="w-full h-full rounded-full bg-primary/10 border border-primary/20 text-primary flex items-center justify-center font-black text-2.5xl uppercase">
                {user.name.charAt(0)}
              </div>
            )}
          </div>
          <div className="space-y-1">
            <h1 className="text-2xl font-black text-gray-905 tracking-tight leading-none">
              Hello, {user.name}
            </h1>
            <p className="text-xs text-gray-400 font-semibold flex items-center justify-center sm:justify-start gap-1">
              <Mail className="w-3.5 h-3.5" /> {user.email}
            </p>
          </div>
        </div>

        <div className="flex gap-2">
          <button
            onClick={logout}
            className="border border-gray-200 hover:bg-gray-50 text-gray-650 font-bold px-5 py-2.5 rounded-full text-xs flex items-center gap-1.5 cursor-pointer"
          >
            <LogOut className="w-4 h-4" /> Sign Out
          </button>
        </div>
      </div>

      {/* Main tabbed dashboard grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Left Side: Sidebar navigation tab selectors */}
        <aside className="lg:col-span-3 bg-white border border-gray-150 rounded-2xl p-4 shadow-sm space-y-1">
          {tabsConfig.map((t) => (
            <button
              key={t.id}
              onClick={() => setActiveTab(t.id)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                activeTab === t.id
                  ? 'bg-primary text-white shadow-md'
                  : 'text-gray-500 hover:bg-gray-50 hover:text-gray-900'
              }`}
            >
              {t.icon}
              <span>{t.label}</span>
              {t.id === 'wishlist' && user.wishlist?.length > 0 && (
                <span className="ml-auto bg-accent text-gray-900 text-[9px] font-black px-1.5 py-0.5 rounded-full">
                  {user.wishlist.length}
                </span>
              )}
              {t.id === 'compare' && compareList?.length > 0 && (
                <span className="ml-auto bg-accent text-gray-900 text-[9px] font-black px-1.5 py-0.5 rounded-full">
                  {compareList.length}
                </span>
              )}
            </button>
          ))}
        </aside>

        {/* Right Side: Tab Contents Panel */}
        <main className="lg:col-span-9 bg-white border border-gray-150 rounded-2xl p-6 sm:p-8 shadow-sm">
          
          {/* 1. OVERVIEW TAB */}
          {activeTab === 'overview' && (
            <div className="space-y-8 text-xs font-semibold text-gray-505 animate-fade-in">
              <div>
                <h3 className="font-extrabold text-gray-900 text-sm uppercase tracking-wider">Dashboard Overview</h3>
                <p className="text-[10px] text-gray-400 mt-0.5">Quick lookup of your marketplace activities</p>
              </div>

              {/* Stats Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="border border-gray-150 rounded-2xl p-5 bg-gray-50/50 flex flex-col justify-between">
                  <div className="bg-primary/10 p-2.5 rounded-xl w-max text-primary">
                    <Heart className="w-5 h-5" />
                  </div>
                  <div className="mt-4">
                    <span className="text-gray-400 block text-[9px] uppercase tracking-wider mb-0.5">Saved Tractors</span>
                    <span className="text-2xl font-black text-gray-900">{user.wishlist?.length || 0} Models</span>
                  </div>
                </div>

                <div className="border border-gray-150 rounded-2xl p-5 bg-gray-50/50 flex flex-col justify-between">
                  <div className="bg-accent/15 p-2.5 rounded-xl w-max text-accent">
                    <Mail className="w-5 h-5" />
                  </div>
                  <div className="mt-4">
                    <span className="text-gray-400 block text-[9px] uppercase tracking-wider mb-0.5">Enquiry Callbacks</span>
                    <span className="text-2xl font-black text-gray-900">{enquiries.length || user.enquiriesSubmitted || 0} Submitted</span>
                  </div>
                </div>

                <div className="border border-gray-150 rounded-2xl p-5 bg-gray-50/50 flex flex-col justify-between">
                  <div className="bg-blue-50 p-2.5 rounded-xl w-max text-blue-600">
                    <Scale className="w-5 h-5" />
                  </div>
                  <div className="mt-4">
                    <span className="text-gray-400 block text-[9px] uppercase tracking-wider mb-0.5">Comparison Widget</span>
                    <span className="text-2xl font-black text-gray-900">{compareList?.length || 0} Models Active</span>
                  </div>
                </div>
              </div>

              {/* Recently Viewed Block */}
              {user.recentlyViewed && user.recentlyViewed.length > 0 && (
                <div className="space-y-4 border-t border-gray-100 pt-6">
                  <h4 className="font-extrabold text-gray-900 text-xs uppercase tracking-wide">Recently Viewed Models</h4>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    {user.recentlyViewed.slice(0, 3).map((tractor) => (
                      <div key={tractor._id} className="border border-gray-150 rounded-xl p-3 bg-white flex flex-col justify-between text-center gap-2">
                        <span className="text-[8px] uppercase font-bold text-primary">{tractor.brand?.name}</span>
                        <h5 className="font-extrabold text-gray-900 leading-snug line-clamp-1">{tractor.modelName}</h5>
                        <p className="text-[9px] text-gray-400">{tractor.horsepower} HP | ₹ {tractor.price} L</p>
                        <button
                          onClick={() => router.push(`/tractors/${tractor.slug}`)}
                          className="bg-primary/5 hover:bg-primary hover:text-white text-primary text-[9px] py-1.5 rounded-lg font-black transition-colors"
                        >
                          View Details
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* 2. MY PROFILE TAB */}
          {activeTab === 'profile' && (
            <div className="space-y-6 animate-fade-in">
              <div className="flex justify-between items-center border-b border-gray-50 pb-2">
                <div>
                  <h3 className="font-extrabold text-gray-900 text-sm uppercase tracking-wider">My Profile Details</h3>
                  <p className="text-[10px] text-gray-400 mt-0.5">Manage your personal demographics info</p>
                </div>
                <button
                  onClick={() => {
                    setProfileEditing(!profileEditing);
                    setProfileStatusMsg({ type: '', text: '' });
                  }}
                  className="text-xs font-black text-primary hover:underline"
                >
                  {profileEditing ? 'Cancel' : 'Edit Details'}
                </button>
              </div>

              {profileStatusMsg.text && (
                <div className={`p-3.5 rounded-lg flex items-center gap-2 text-xs font-bold ${
                  profileStatusMsg.type === 'success' ? 'bg-success/10 text-success' : 'bg-danger/10 text-danger'
                }`}>
                  {profileStatusMsg.type === 'success' ? <CheckCircle className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
                  <span>{profileStatusMsg.text}</span>
                </div>
              )}

              <form onSubmit={handleProfileSave} className="space-y-4 text-xs font-bold text-gray-500">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-gray-400">Full Name *</label>
                    <input
                      type="text"
                      disabled={!profileEditing}
                      required
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      className="w-full border border-gray-200 rounded-lg p-2.5 text-gray-800 disabled:opacity-75 disabled:bg-gray-50 focus:outline-none"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-gray-400">Mobile Number *</label>
                    <input
                      type="tel"
                      disabled={!profileEditing}
                      required
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      className="w-full border border-gray-200 rounded-lg p-2.5 text-gray-800 disabled:opacity-75 disabled:bg-gray-50 focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="space-y-1">
                    <label className="text-gray-400">State</label>
                    <input
                      type="text"
                      disabled={!profileEditing}
                      value={formData.state}
                      onChange={(e) => setFormData({ ...formData, state: e.target.value })}
                      className="w-full border border-gray-200 rounded-lg p-2.5 text-gray-800 disabled:opacity-75 disabled:bg-gray-50 focus:outline-none"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-gray-400">District</label>
                    <input
                      type="text"
                      disabled={!profileEditing}
                      value={formData.district}
                      onChange={(e) => setFormData({ ...formData, district: e.target.value })}
                      className="w-full border border-gray-200 rounded-lg p-2.5 text-gray-800 disabled:opacity-75 disabled:bg-gray-50 focus:outline-none"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-gray-400">Village</label>
                    <input
                      type="text"
                      disabled={!profileEditing}
                      value={formData.village}
                      onChange={(e) => setFormData({ ...formData, village: e.target.value })}
                      className="w-full border border-gray-200 rounded-lg p-2.5 text-gray-800 disabled:opacity-75 disabled:bg-gray-50 focus:outline-none"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-gray-400">Postal Address</label>
                  <textarea
                    rows="2.5"
                    disabled={!profileEditing}
                    value={formData.address}
                    onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                    className="w-full border border-gray-200 rounded-lg p-2.5 text-gray-800 disabled:opacity-75 disabled:bg-gray-50 focus:outline-none"
                  />
                </div>

                {profileEditing && (
                  <div className="space-y-4 border-t border-gray-50 pt-4">
                    <div className="space-y-1">
                      <label className="text-gray-400 block">Upload Profile Photo</label>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleImageChange}
                        className="text-xs text-gray-400 w-full"
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={profileSubmitting}
                      className="bg-primary hover:bg-secondary text-white font-extrabold px-8 py-3 rounded-full cursor-pointer disabled:opacity-50 text-xs uppercase"
                    >
                      {profileSubmitting ? 'Saving settings...' : 'Save Settings'}
                    </button>
                  </div>
                )}
              </form>
            </div>
          )}

          {/* 3. MY ENQUIRIES TAB */}
          {activeTab === 'enquiries' && (
            <div className="space-y-6 animate-fade-in text-xs font-semibold text-gray-500">
              <div className="flex justify-between items-center border-b border-gray-50 pb-2">
                <div>
                  <h3 className="font-extrabold text-gray-900 text-sm uppercase tracking-wider">My Submitted Enquiries</h3>
                  <p className="text-[10px] text-gray-400 mt-0.5">Callback queries sent to dealers</p>
                </div>
                <button
                  onClick={fetchMyEnquiries}
                  className="p-1.5 text-gray-400 hover:text-primary rounded flex items-center gap-1 cursor-pointer"
                  title="Reload list"
                >
                  <RefreshCw className="w-3.5 h-3.5" /> Reload
                </button>
              </div>

              {enquiriesLoading ? (
                <p className="p-8 text-center text-gray-400">Loading callback details...</p>
              ) : enquiries.length === 0 ? (
                <div className="p-12 text-center text-gray-400 italic">
                  Currently, you have not submitted any enquiries. Explore tractors and click "Get Best Price".
                </div>
              ) : (
                <div className="space-y-4">
                  {enquiries.map((enq) => (
                    <div key={enq._id} className="border border-gray-150 rounded-xl p-5 space-y-3.5">
                      <div className="flex justify-between items-start gap-4">
                        <div>
                          <span className="bg-primary/5 text-primary text-[8px] uppercase font-black px-2 py-0.5 rounded">
                            {enq.type}
                          </span>
                          <h4 className="font-extrabold text-gray-900 text-xs mt-1">Submitted on: {new Date(enq.createdAt).toLocaleDateString('en-IN')}</h4>
                        </div>
                        <span className={`text-[9px] font-black uppercase px-2 py-0.5 rounded ${
                          enq.status === 'Pending' ? 'text-warning bg-warning/5 border border-warning/10' :
                          enq.status === 'Closed' ? 'text-success bg-success/5 border border-success/10' :
                          'text-primary bg-primary/5 border border-primary/10'
                        }`}>
                          {enq.status}
                        </span>
                      </div>

                      {enq.referenceId && (
                        <div className="bg-gray-50 rounded-lg p-2.5 flex items-center gap-2.5">
                          <FileText className="w-4 h-4 text-primary flex-shrink-0" />
                          <div>
                            <span className="text-[9px] text-gray-400 block leading-3">Target Reference</span>
                            <span className="text-gray-805 font-extrabold">
                              {enq.referenceId.modelName || enq.referenceId.name || enq.referenceId.dealerName || 'General System'}
                            </span>
                          </div>
                        </div>
                      )}

                      {enq.message && (
                        <p className="text-gray-600 font-medium leading-relaxed italic bg-gray-50/50 p-2.5 rounded-lg">
                          "{enq.message}"
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* 4. SAVED TRACTORS TAB */}
          {activeTab === 'wishlist' && (
            <div className="space-y-6 animate-fade-in">
              <div>
                <h3 className="font-extrabold text-gray-900 text-sm uppercase tracking-wider">My Saved Wishlist</h3>
                <p className="text-[10px] text-gray-400 mt-0.5">Tractors you added to favorites list</p>
              </div>

              {!user.wishlist || user.wishlist.length === 0 ? (
                <p className="p-12 text-center text-gray-400 italic">No saved tractors in your list.</p>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                  {user.wishlist.map((tractor) => (
                    <TractorCard
                      key={tractor._id}
                      tractor={tractor}
                      onEnquiryClick={openEnquiry}
                    />
                  ))}
                </div>
              )}
            </div>
          )}

          {/* 5. ACTIVE COMPARE TAB */}
          {activeTab === 'compare' && (
            <div className="space-y-6 animate-fade-in text-xs font-semibold text-gray-500">
              <div>
                <h3 className="font-extrabold text-gray-900 text-sm uppercase tracking-wider">Compare Matrix Widget</h3>
                <p className="text-[10px] text-gray-400 mt-0.5">Active models in your comparison bucket</p>
              </div>

              {compareList.length === 0 ? (
                <p className="p-12 text-center text-gray-400 italic">No tractors in comparison list.</p>
              ) : (
                <div className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {compareList.map((tractor) => (
                      <div key={tractor._id} className="border border-gray-150 rounded-xl p-4 flex items-center justify-between gap-4">
                        <div>
                          <span className="text-[8px] uppercase font-bold text-primary">{tractor.brand?.name}</span>
                          <h4 className="font-extrabold text-gray-900 text-xs mt-0.5">{tractor.modelName}</h4>
                          <p className="text-[10px] text-gray-400">{tractor.horsepower} HP | ₹ {tractor.price} L</p>
                        </div>
                        <button
                          onClick={() => removeFromCompare(tractor._id)}
                          className="text-[10px] text-danger hover:underline font-bold uppercase"
                        >
                          Remove
                        </button>
                      </div>
                    ))}
                  </div>

                  <div className="pt-4 border-t border-gray-100 flex gap-2">
                    <button
                      onClick={() => router.push('/compare')}
                      className="bg-primary hover:bg-secondary text-white font-extrabold px-6 py-2.5 rounded-full cursor-pointer shadow-sm text-xs flex items-center gap-1.5"
                    >
                      Compare Specifications <ArrowRight className="w-4 h-4" />
                    </button>
                    <button
                      onClick={clearCompare}
                      className="border border-gray-250 text-gray-600 hover:bg-gray-50 px-5 py-2.5 rounded-full text-xs font-bold"
                    >
                      Clear All
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* 6. ALERTS / NOTIFICATIONS TAB */}
          {activeTab === 'notifications' && (
            <div className="space-y-6 animate-fade-in text-xs font-semibold text-gray-500">
              <div>
                <h3 className="font-extrabold text-gray-900 text-sm uppercase tracking-wider">System Alerts</h3>
                <p className="text-[10px] text-gray-400 mt-0.5">Notification updates relating to inquiries and listings</p>
              </div>

              <div className="space-y-3">
                <div className="border border-primary/20 bg-primary/5 rounded-xl p-4 flex gap-3">
                  <CheckCircle className="w-5 h-5 text-primary flex-shrink-0" />
                  <div>
                    <h4 className="font-extrabold text-gray-900">Welcome to Ultra Tractor</h4>
                    <p className="text-gray-550 leading-relaxed font-semibold mt-1">
                      Your account profile has been fully registered. Explore tractors, filter models, and compare specifications.
                    </p>
                    <span className="text-[9px] text-gray-400 block mt-2">Received: Just Now</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* 7. SECURITY & OPTIONS TAB */}
          {activeTab === 'settings' && (
            <div className="space-y-8 animate-fade-in text-xs font-semibold text-gray-500">
              
              {/* Password update form */}
              <div className="space-y-4">
                <div>
                  <h3 className="font-extrabold text-gray-900 text-sm uppercase tracking-wider">Change Password</h3>
                  <p className="text-[10px] text-gray-400 mt-0.5">Update credentials to secure account access</p>
                </div>

                {passwordStatusMsg.text && (
                  <div className={`p-3.5 rounded-lg flex items-center gap-2 text-xs font-bold ${
                    passwordStatusMsg.type === 'success' ? 'bg-success/10 text-success' : 'bg-danger/10 text-danger'
                  }`}>
                    {passwordStatusMsg.type === 'success' ? <CheckCircle className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
                    <span>{passwordStatusMsg.text}</span>
                  </div>
                )}

                <form onSubmit={handlePasswordChange} className="space-y-4 max-w-md font-bold text-gray-500">
                  <div className="space-y-1">
                    <label>Current Password</label>
                    <div className="relative text-sm font-normal">
                      <input
                        type="password"
                        required
                        value={passwordForm.currentPassword}
                        onChange={(e) => setPasswordForm({ ...passwordForm, currentPassword: e.target.value })}
                        className="w-full border border-gray-200 rounded-lg p-2.5 pl-10 text-gray-800 focus:outline-none"
                      />
                      <Lock className="w-4 h-4 text-gray-400 absolute left-3 top-3.5" />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label>New Password</label>
                    <div className="relative text-sm font-normal">
                      <input
                        type="password"
                        required
                        value={passwordForm.newPassword}
                        onChange={(e) => setPasswordForm({ ...passwordForm, newPassword: e.target.value })}
                        className="w-full border border-gray-200 rounded-lg p-2.5 pl-10 text-gray-800 focus:outline-none"
                      />
                      <Lock className="w-4 h-4 text-gray-400 absolute left-3 top-3.5" />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label>Confirm New Password</label>
                    <div className="relative text-sm font-normal">
                      <input
                        type="password"
                        required
                        value={passwordForm.confirmPassword}
                        onChange={(e) => setPasswordForm({ ...passwordForm, confirmPassword: e.target.value })}
                        className="w-full border border-gray-200 rounded-lg p-2.5 pl-10 text-gray-800 focus:outline-none"
                      />
                      <Lock className="w-4 h-4 text-gray-400 absolute left-3 top-3.5" />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={passwordSubmitting}
                    className="bg-primary hover:bg-secondary text-white font-extrabold px-8 py-3 rounded-full cursor-pointer disabled:opacity-50 uppercase text-xs shadow-sm"
                  >
                    {passwordSubmitting ? 'Updating password...' : 'Update Password'}
                  </button>
                </form>
              </div>

              {/* Delete Account confirmation */}
              <div className="border-t border-gray-100 pt-6 space-y-4">
                <div>
                  <h3 className="font-extrabold text-danger text-sm uppercase tracking-wider">Danger Zone</h3>
                  <p className="text-[10px] text-gray-400 mt-0.5">Actions here are permanent and cannot be undone</p>
                </div>

                <div className="bg-danger/5 border border-danger/20 rounded-xl p-4 flex justify-between items-center gap-4 flex-col sm:flex-row">
                  <div>
                    <h4 className="font-extrabold text-gray-900 text-xs">Delete My Ultra Tractor Account</h4>
                    <p className="text-gray-550 font-medium leading-normal mt-0.5">
                      This will remove all account settings, saved wishlists, and enquiries callback history.
                    </p>
                  </div>
                  <button
                    onClick={handleDeleteAccount}
                    className="bg-danger hover:opacity-90 text-white font-extrabold px-6 py-2.5 rounded-full text-xs flex items-center gap-1.5 cursor-pointer shadow-sm flex-shrink-0"
                  >
                    <Trash2 className="w-4 h-4" /> Delete Account
                  </button>
                </div>
              </div>

            </div>
          )}

        </main>
      </div>

      {/* Leads callback form overlay */}
      <LeadFormModal
        isOpen={isEnquiryOpen}
        onClose={() => setIsEnquiryOpen(false)}
        enquiryType="Get Best Price"
        referenceItem={selectedTractor}
        referenceType="Tractor"
      />

    </div>
  );
}
