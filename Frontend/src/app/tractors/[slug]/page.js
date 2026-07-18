'use client';

import React, { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { 
  Heart, Scale, ShieldCheck, Download, Calculator, Sparkles, 
  MessageCircle, FileText, CheckCircle2, AlertTriangle, ArrowRight, Play, Phone, HelpCircle,
  ChevronLeft, ChevronRight
} from 'lucide-react';
import { useAuth } from '../../../context/AuthContext';
import { useCompare } from '../../../context/CompareContext';
import LeadFormModal from '../../../components/LeadFormModal';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';
const IMAGE_URL = process.env.NEXT_PUBLIC_IMAGE_URL || 'http://localhost:5000/uploads';

const NO_IMAGE_PLACEHOLDER = "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIxMDAlIiBoZWlnaHQ9IjEwMCUiIHZpZXdCb3g9IjAgMCA0MDAgMzAwIiBmaWxsPSIjZjFmNWY5Ij48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZHRoPSIxMDAlIiByeD0iMTIiLz48ZyBmaWxsPSIjY2JkNWUxIj48cGF0aCBkPSJNMTAwIDIwMGwxMDAtODAgMTAwIDgwSDEwMHoiLz48Y2lyY2xlIGN4PSIyODAiIGN5PSIxMjAiIHI9IjMwIiBmaWxsPSIjOTRhM2I4IiBvcGFjaXR5PSIuMyIvPjwvZz48dGV4dCB4PSI1MCUiIHk9IjI0MCIgZG9taW5hbnQtYmFzZWxpbmU9Im1pZGRsZSIgdGV4dC1hbmNob3I9Im1pZGRsZSIgZm9udC1mYW1pbHk9InN5c3RlbS11aSwgc2Fucy1zZXJpZiIgZm9udC13ZWlnaHQ9IjYwMCIgZm9udC1zaXplPSIxNCIgZmlsbD0iIzY0NzQ4YiI+Tm8gSW1hZ2UgQXZhaWxhYmxlPC90ZXh0Pjwvc3ZnPg==";

const STATES_DISTRICTS = {
  Punjab: ['Amritsar', 'Ludhiana', 'Patiala', 'Jalandhar', 'Bathinda'],
  Haryana: ['Karnal', 'Ambala', 'Hisar', 'Rohtak', 'Panipat'],
  Rajasthan: ['Jaipur', 'Jodhpur', 'Udaipur', 'Kota', 'Alwar'],
  UttarPradesh: ['Meerut', 'Lucknow', 'Kanpur', 'Agra', 'Varanasi'],
  Maharashtra: ['Pune', 'Mumbai', 'Nagpur', 'Nashik', 'Aurangabad'],
  Karnataka: ['Bangalore', 'Mysore', 'Hubli', 'Belgaum', 'Mangalore'],
};

export default function TractorDetailsPage() {
  const { slug } = useParams();
  const router = useRouter();
  const { user, toggleWishlist } = useAuth();
  const { compareList, addToCompare, removeFromCompare } = useCompare();

  const [tractor, setTractor] = useState(null);
  const [similarTractors, setSimilarTractors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // Tab control
  const [activeTab, setActiveTab] = useState('specs'); // 'specs' | 'features' | 'crops' | 'procons'

  // Image Gallery control
  const [activeIdx, setActiveIdx] = useState(0);
  const [isImageLoading, setIsImageLoading] = useState(true);
  const [touchStart, setTouchStart] = useState(null);
  const [touchEnd, setTouchEnd] = useState(null);

  // Enquiry modal control (for top/mobile triggers)
  const [isEnquiryOpen, setIsEnquiryOpen] = useState(false);
  const [enquiryType, setEnquiryType] = useState('Get Best Price');

  // Inline sticky enquiry form state
  const [inlineForm, setInlineForm] = useState({
    name: '',
    phone: '',
    state: '',
    district: '',
    message: '',
  });
  const [inlineStatus, setInlineStatus] = useState('idle'); // 'idle' | 'submitting' | 'success' | 'error'
  const [inlineErrorMsg, setInlineErrorMsg] = useState('');

  // Scroll to top automatically when slug changes (Issue 1)
  useEffect(() => {
    window.scrollTo({
      top: 0,
      behavior: 'instant'
    });
  }, [slug]);

  // Sync inline form with logged-in user context
  useEffect(() => {
    if (user) {
      setInlineForm(prev => ({
        ...prev,
        name: user.name || '',
        phone: user.phone || '',
        state: user.state || '',
        district: user.district || '',
      }));
    }
  }, [user]);

  useEffect(() => {
    if (!slug) return;

    const fetchDetails = async () => {
      try {
        const res = await fetch(`${API_URL}/tractors/${slug}`);
        const json = await res.json();
        if (json.success) {
          setTractor(json.data);
          setActiveIdx(0);
          setIsImageLoading(true);
          
          // Log recently viewed
          if (localStorage.getItem('token')) {
            fetch(`${API_URL}/tractors/recent/${json.data._id}`, {
              method: 'POST',
              headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
            }).catch(e => console.error(e));
          }

          // Fetch similar tractors (+/- 10 HP range)
          const allRes = await fetch(`${API_URL}/tractors`);
          const allJson = await allRes.json();
          if (allJson.success) {
            const filtered = allJson.data.filter(t => 
              t._id !== json.data._id && 
              t.horsepower >= (json.data.horsepower - 15) && 
              t.horsepower <= (json.data.horsepower + 15)
            );
            setSimilarTractors(filtered.slice(0, 4));
          }

        } else {
          setError(json.message || 'Tractor details not found');
        }
      } catch (err) {
        setError('Failed to fetch tractor details');
      } finally {
        setLoading(false);
      }
    };

    fetchDetails();
  }, [slug]);

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center text-xs font-black uppercase text-slate-500">
        Loading tractor details...
      </div>
    );
  }

  if (error || !tractor) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center text-danger font-bold text-sm">
        {error || 'Selected model could not be loaded.'}
      </div>
    );
  }

  const isWishlisted = user?.wishlist?.some(item => item._id === tractor._id || item === tractor._id);
  const isInCompare = compareList?.some(item => item._id === tractor._id);

  const handleWishlist = async () => {
    const res = await toggleWishlist(tractor._id);
    if (!res.success) {
      alert(res.message || 'Please log in to manage your wishlist.');
    }
  };

  const handleCompare = () => {
    if (isInCompare) {
      removeFromCompare(tractor._id);
    } else {
      addToCompare(tractor);
    }
  };

  const handleEnquiry = (type) => {
    setEnquiryType(type);
    setIsEnquiryOpen(true);
  };

  const handleInlineSubmit = async (e) => {
    e.preventDefault();
    if (!inlineForm.name || !inlineForm.phone || !inlineForm.state || !inlineForm.district) {
      alert('Please fill in all required fields.');
      return;
    }

    if (!/^\d{10}$/.test(inlineForm.phone)) {
      alert('Please enter a valid 10-digit mobile number.');
      return;
    }

    setInlineStatus('submitting');
    setInlineErrorMsg('');

    try {
      const payload = {
        type: 'Dealer Enquiry',
        name: inlineForm.name,
        phone: inlineForm.phone,
        state: inlineForm.state,
        district: inlineForm.district,
        message: inlineForm.message || `Interested in buying details for ${tractor.modelName}`,
        referenceId: tractor._id,
        referenceType: 'Tractor',
      };

      const headers = { 'Content-Type': 'application/json' };
      const token = localStorage.getItem('token');
      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }

      const res = await fetch(`${API_URL}/enquiries`, {
        method: 'POST',
        headers,
        body: JSON.stringify(payload),
      });

      const json = await res.json();
      if (res.ok) {
        setInlineStatus('success');
        setInlineForm({ name: '', phone: '', state: '', district: '', message: '' });
      } else {
        throw new Error(json.message || 'Failed to submit enquiry');
      }
    } catch (err) {
      setInlineStatus('error');
      setInlineErrorMsg(err.message);
    }
  };

  // Image helpers
  const getFullImgPath = (file) => file ? `${IMAGE_URL}/${file}` : '';

  const getEmbedVideoUrl = (url) => {
    if (!url) return '';
    const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|\&v=)([^#\&\?]*).*/;
    const match = url.match(regExp);
    return (match && match[2].length === 11) ? `https://www.youtube.com/embed/${match[2]}` : '';
  };

  // Compile unified list of images (thumbnail + gallery)
  const galleryImages = [];
  if (tractor?.thumbnail) galleryImages.push(tractor.thumbnail);
  if (tractor?.gallery && Array.isArray(tractor.gallery)) {
    tractor.gallery.forEach(img => {
      if (img && !galleryImages.includes(img)) {
        galleryImages.push(img);
      }
    });
  }

  // Navigation handlers
  const handlePrev = () => {
    if (galleryImages.length <= 1) return;
    setIsImageLoading(true);
    setActiveIdx((prev) => (prev === 0 ? galleryImages.length - 1 : prev - 1));
  };

  const handleNext = () => {
    if (galleryImages.length <= 1) return;
    setIsImageLoading(true);
    setActiveIdx((prev) => (prev === galleryImages.length - 1 ? 0 : prev + 1));
  };

  // Swipe gesture handlers
  const handleTouchStart = (e) => {
    setTouchStart(e.targetTouches[0].clientX);
  };

  const handleTouchMove = (e) => {
    setTouchEnd(e.targetTouches[0].clientX);
  };

  const handleTouchEnd = () => {
    if (!touchStart || !touchEnd) return;
    const distance = touchStart - touchEnd;
    const isLeftSwipe = distance > 50;
    const isRightSwipe = distance < -50;
    if (isLeftSwipe) {
      handleNext();
    }
    if (isRightSwipe) {
      handlePrev();
    }
    setTouchStart(null);
    setTouchEnd(null);
  };

  const handleImageLoad = () => {
    setIsImageLoading(false);
  };

  const handleImageError = (e) => {
    e.target.src = NO_IMAGE_PLACEHOLDER;
    setIsImageLoading(false);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-12">
      
      {/* 1. Breadcrumbs */}
      <nav className="text-[10px] font-black uppercase text-slate-400 flex items-center gap-1.5 tracking-wider">
        <Link href="/" className="hover:text-primary">Home</Link>
        <span>/</span>
        <Link href="/tractors" className="hover:text-primary">Tractors</Link>
        <span>/</span>
        <span className="text-slate-600">{tractor.modelName}</span>
      </nav>

      {/* 2. Overhauled Info Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-slate-100 pb-6 bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <span className="bg-primary text-white text-[9px] uppercase font-black tracking-wider px-3 py-1 rounded">
              {tractor.brand?.name || 'Tractor'}
            </span>
            {tractor.warranty && (
              <span className="text-[10px] text-slate-500 font-extrabold flex items-center gap-1 bg-slate-100 px-2 py-0.5 rounded">
                <ShieldCheck className="w-4 h-4 text-primary" />
                {tractor.warranty}
              </span>
            )}
          </div>
          <h1 className="text-2xl sm:text-3.5xl font-black text-slate-900 tracking-tight leading-none">
            {tractor.modelName}
          </h1>
          <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">
            Series: {tractor.series || 'Standard'} • Power: {tractor.horsepower} HP Category
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleCompare}
            className={`border rounded-full px-5 py-2.5 text-xs font-black uppercase tracking-wider flex items-center gap-1.5 transition-all cursor-pointer ${
              isInCompare ? 'bg-primary text-white border-primary shadow-md' : 'bg-white hover:bg-slate-50 border-slate-200 text-slate-600'
            }`}
          >
            <Scale className="w-4 h-4" />
            {isInCompare ? 'Compare Added' : 'Compare Specification'}
          </button>
          
          <button
            onClick={handleWishlist}
            className={`border rounded-full p-2.5 transition-all cursor-pointer border-slate-250 ${
              isWishlisted ? 'bg-danger/10 border-danger text-danger' : 'bg-white hover:bg-slate-50 text-slate-400 hover:text-danger'
            }`}
          >
            <Heart className="w-4.5 h-4.5 fill-current" />
          </button>
        </div>
      </div>

      {/* 3. Grid: Left Gallery, Right Sticky Forms & specs */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start relative">
        
        {/* Left Column: Gallery & Details tabs */}
        <div className="lg:col-span-8 space-y-8">
          
          {/* Gallery View */}
          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm flex flex-col items-center">
            {/* Main Image Viewport */}
            <div className="h-96 w-full flex items-center justify-center overflow-hidden relative bg-slate-50 rounded-xl group select-none">
              
              {/* Shimmer / Spinner Loading Overlay */}
              {isImageLoading && galleryImages.length > 0 && (
                <div className="absolute inset-0 bg-slate-100/80 animate-pulse flex items-center justify-center z-10 rounded-xl">
                  <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin"></div>
                </div>
              )}

              {galleryImages.length > 0 ? (
                <img
                  src={getFullImgPath(galleryImages[activeIdx])}
                  alt={tractor.modelName}
                  className={`max-h-full max-w-full object-contain p-2 transition-all duration-500 ease-out cursor-zoom-in hover:scale-105 ${
                    isImageLoading ? 'opacity-0' : 'opacity-100'
                  }`}
                  onLoad={handleImageLoad}
                  onError={handleImageError}
                  onTouchStart={handleTouchStart}
                  onTouchMove={handleTouchMove}
                  onTouchEnd={handleTouchEnd}
                />
              ) : (
                <div className="text-slate-350 flex flex-col items-center gap-2.5 p-4">
                  <img
                    src={NO_IMAGE_PLACEHOLDER}
                    alt="No Image Available"
                    className="w-24 h-24 opacity-60"
                  />
                  <span className="text-[10px] uppercase font-black tracking-widest text-slate-400">No Photo Available</span>
                </div>
              )}

              {/* Prev / Next Arrows */}
              {galleryImages.length > 1 && (
                <>
                  <button
                    onClick={handlePrev}
                    className="absolute left-4 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white/90 hover:bg-white text-slate-800 shadow-md hover:scale-105 transition-all opacity-0 group-hover:opacity-100 focus:opacity-100 cursor-pointer hidden sm:flex items-center justify-center z-10 border border-slate-100"
                    aria-label="Previous image"
                  >
                    <ChevronLeft className="w-5 h-5 text-slate-650" />
                  </button>
                  <button
                    onClick={handleNext}
                    className="absolute right-4 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white/90 hover:bg-white text-slate-800 shadow-md hover:scale-105 transition-all opacity-0 group-hover:opacity-100 focus:opacity-100 cursor-pointer hidden sm:flex items-center justify-center z-10 border border-slate-100"
                    aria-label="Next image"
                  >
                    <ChevronRight className="w-5 h-5 text-slate-650" />
                  </button>
                  {/* Swipe Index Label */}
                  <div className="absolute bottom-4 right-4 bg-slate-900/70 text-white text-[10px] font-black px-2.5 py-1 rounded-full backdrop-blur-xs">
                    {activeIdx + 1} / {galleryImages.length}
                  </div>
                </>
              )}
            </div>

            {/* Thumbnail Carousel Slider */}
            {galleryImages.length > 1 && (
              <div className="flex gap-3 overflow-x-auto py-3 px-1 w-full border-t border-slate-100 mt-5 justify-center scrollbar-thin scrollbar-thumb-slate-200">
                {galleryImages.map((img, idx) => (
                  <button
                    key={idx}
                    onClick={() => {
                      if (activeIdx !== idx) {
                        setIsImageLoading(true);
                        setActiveIdx(idx);
                      }
                    }}
                    className={`w-16 h-16 rounded-xl border p-1 bg-white cursor-pointer transition-all flex-shrink-0 flex items-center justify-center overflow-hidden ${
                      activeIdx === idx ? 'border-primary ring-2 ring-primary/20 scale-95 shadow-xs' : 'border-slate-200 hover:border-slate-400'
                    }`}
                  >
                    <img 
                      src={getFullImgPath(img)} 
                      alt={`Thumbnail ${idx + 1}`} 
                      className="w-full h-full object-contain" 
                      onError={handleImageError}
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* specifications / reviews tabs overlay */}
          <div className="space-y-6">
            <div className="flex border-b border-slate-200 gap-1 overflow-x-auto">
              {[
                { id: 'specs', label: 'Mechanical Specs' },
                { id: 'features', label: 'Key Features' },
                { id: 'crops', label: 'Crops & Tools' },
                { id: 'procons', label: 'Pros & Cons' },
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`text-xs font-black uppercase tracking-wider py-3 px-5 cursor-pointer border-b-2 transition-all flex-shrink-0 ${
                    activeTab === tab.id
                      ? 'border-primary text-primary font-black'
                      : 'border-transparent text-slate-400 hover:text-primary'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Tab content bodies - clean layout */}
            <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-sm">
              {activeTab === 'specs' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-4 text-xs font-semibold text-slate-700">
                  <div className="space-y-3 divide-y divide-slate-100">
                    <div className="flex justify-between py-1.5">
                      <span className="text-slate-400">Horsepower Category</span>
                      <span className="text-slate-900 font-extrabold">{tractor.horsepower} HP</span>
                    </div>
                    <div className="flex justify-between py-1.5">
                      <span className="text-slate-400">Engine CC Displacement</span>
                      <span className="text-slate-900">{tractor.engineCC ? `${tractor.engineCC} CC` : 'N/A'}</span>
                    </div>
                    <div className="flex justify-between py-1.5">
                      <span className="text-slate-400">Power Take Off (PTO) HP</span>
                      <span className="text-slate-900">{tractor.ptoHP ? `${tractor.ptoHP} HP` : 'N/A'}</span>
                    </div>
                    <div className="flex justify-between py-1.5">
                      <span className="text-slate-400">Engine Cylinders</span>
                      <span className="text-slate-900">{tractor.cylinders || 'N/A'}</span>
                    </div>
                    <div className="flex justify-between py-1.5">
                      <span className="text-slate-400">Hydraulic Lifting</span>
                      <span className="text-slate-900">{tractor.liftCapacity ? `${tractor.liftCapacity} kg` : 'N/A'}</span>
                    </div>
                  </div>

                  <div className="space-y-3 divide-y divide-slate-100">
                    <div className="flex justify-between py-1.5">
                      <span className="text-slate-400">Gearbox Configuration</span>
                      <span className="text-slate-950 font-bold">{tractor.gearbox || 'N/A'}</span>
                    </div>
                    <div className="flex justify-between py-1.5">
                      <span className="text-slate-400">Clutch Options</span>
                      <span className="text-slate-900">{tractor.clutch || 'N/A'}</span>
                    </div>
                    <div className="flex justify-between py-1.5">
                      <span className="text-slate-400">Steering Control</span>
                      <span className="text-slate-900">{tractor.steering || 'N/A'}</span>
                    </div>
                    <div className="flex justify-between py-1.5">
                      <span className="text-slate-400">Fuel Reservoir</span>
                      <span className="text-slate-900">{tractor.fuelTank ? `${tractor.fuelTank} Liters` : 'N/A'}</span>
                    </div>
                    <div className="flex justify-between py-1.5">
                      <span className="text-slate-400">Ground Clearance</span>
                      <span className="text-slate-900">{tractor.groundClearance ? `${tractor.groundClearance} mm` : 'N/A'}</span>
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'features' && (
                <div className="space-y-5 text-xs font-semibold text-slate-700">
                  <p className="text-slate-500 leading-relaxed font-semibold italic">{tractor.overview}</p>
                  {tractor.features && tractor.features.length > 0 ? (
                    <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-4 border-t border-slate-50">
                      {tractor.features.map((feat, idx) => (
                        <li key={idx} className="flex items-start gap-2 text-slate-800">
                          <CheckCircle2 className="w-4.5 h-4.5 text-primary flex-shrink-0" />
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-slate-400 italic">No features listed.</p>
                  )}
                </div>
              )}

              {activeTab === 'crops' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 text-xs font-semibold text-slate-700">
                  <div className="space-y-3">
                    <h4 className="font-extrabold text-slate-900 border-b border-slate-100 pb-2 uppercase tracking-wider">Suitable Crops</h4>
                    {tractor.suitableCrops && tractor.suitableCrops.length > 0 ? (
                      <ul className="space-y-2">
                        {tractor.suitableCrops.map((c, i) => (
                          <li key={i} className="flex items-center gap-2">
                            <span className="w-1.5 h-1.5 bg-accent rounded-full"></span>
                            <span>{c}</span>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="text-slate-400 italic">Not specified.</p>
                    )}
                  </div>

                  <div className="space-y-3">
                    <h4 className="font-extrabold text-slate-900 border-b border-slate-100 pb-2 uppercase tracking-wider">Implement Attachments</h4>
                    {tractor.applications && tractor.applications.length > 0 ? (
                      <ul className="space-y-2">
                        {tractor.applications.map((app, i) => (
                          <li key={i} className="flex items-center gap-2">
                            <span className="w-1.5 h-1.5 bg-primary rounded-full"></span>
                            <span>{app}</span>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="text-slate-400 italic">Not specified.</p>
                    )}
                  </div>
                </div>
              )}

              {activeTab === 'procons' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 text-xs font-semibold text-slate-700">
                  <div className="space-y-3">
                    <h4 className="font-extrabold text-primary border-b border-slate-100 pb-2 uppercase tracking-wider">Advantages (Pros)</h4>
                    {tractor.pros && tractor.pros.length > 0 ? (
                      <ul className="space-y-2.5">
                        {tractor.pros.map((p, i) => (
                          <li key={i} className="flex items-start gap-2">
                            <span className="text-primary mt-0.5">✓</span>
                            <span>{p}</span>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="text-slate-400 italic">Not listed.</p>
                    )}
                  </div>

                  <div className="space-y-3">
                    <h4 className="font-extrabold text-danger border-b border-slate-100 pb-2 uppercase tracking-wider">Disadvantages (Cons)</h4>
                    {tractor.cons && tractor.cons.length > 0 ? (
                      <ul className="space-y-2.5">
                        {tractor.cons.map((c, i) => (
                          <li key={i} className="flex items-start gap-2">
                            <span className="text-danger mt-0.5">✗</span>
                            <span>{c}</span>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="text-slate-400 italic">Not listed.</p>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Walkthrough Video Box */}
          {tractor.videoUrl && (
            <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-4">
              <h3 className="text-xs font-black uppercase text-slate-805 border-b border-slate-100 pb-2 flex items-center gap-1.5 tracking-wider">
                <Play className="w-4 h-4 text-primary" /> Product Walkthrough
              </h3>
              <div className="relative aspect-video rounded-xl overflow-hidden shadow-inner">
                {getEmbedVideoUrl(tractor.videoUrl) ? (
                  <iframe
                    src={getEmbedVideoUrl(tractor.videoUrl)}
                    title="Walkthrough Video Player"
                    className="absolute inset-0 w-full h-full border-0"
                    allowFullScreen
                  ></iframe>
                ) : (
                  <div className="absolute inset-0 bg-slate-50 flex items-center justify-center text-xs text-slate-400">
                    Video link: {tractor.videoUrl}
                  </div>
                )}
              </div>
            </div>
          )}

        </div>

        {/* Right Column: Sticky Pricing & Inline Enquiry Form */}
        <div className="lg:col-span-4 lg:sticky lg:top-28 space-y-6">
          
          {/* Price details and secondary CTAs */}
          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-4">
            <div>
              <span className="text-[9px] text-slate-400 uppercase font-black tracking-wider block">Estimated Price</span>
              <div className="flex items-baseline gap-1 mt-1">
                <span className="text-2.5xl font-black text-primary">₹ {tractor.price} Lakh*</span>
                <span className="text-[10px] text-slate-400 font-bold">(Ex-Showroom)</span>
              </div>
              {tractor.onRoadPrice && (
                <p className="text-xs text-slate-500 font-bold mt-1">
                  Est. On-Road Price: <span className="text-slate-800">₹ {tractor.onRoadPrice} Lakh*</span>
                </p>
              )}
            </div>

            <div className="grid grid-cols-2 gap-2 text-xs font-bold uppercase tracking-wider border-t border-slate-100 pt-4">
              <button
                onClick={() => handleEnquiry('Book Test Drive')}
                className="border border-slate-200 hover:bg-slate-50 text-slate-700 py-2.5 rounded-full text-center transition-all cursor-pointer"
              >
                Test Drive
              </button>
              <button
                onClick={() => handleEnquiry('Download Brochure')}
                className="border border-slate-200 hover:bg-slate-50 text-slate-750 py-2.5 rounded-full text-center transition-all cursor-pointer flex items-center justify-center gap-1"
              >
                <Download className="w-3.5 h-3.5" /> Brochure
              </button>
            </div>
          </div>

          {/* Overhauled Inline Enquiry Form (Sticky Enquiry Form on Desktop) */}
          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-md space-y-4 text-xs">
            <div>
              <span className="text-[10px] text-accent uppercase font-black tracking-widest block">Direct Dealer Enquiry</span>
              <h3 className="text-sm font-black text-slate-905 mt-0.5">Request Price & Callback</h3>
            </div>

            {inlineStatus === 'success' ? (
              <div className="p-6 bg-success/5 border border-success/20 rounded-xl text-center space-y-2.5">
                <CheckCircle2 className="w-10 h-10 text-success mx-auto" />
                <h4 className="font-extrabold text-slate-900">Request Submitted</h4>
                <p className="text-[11px] text-slate-500 leading-normal font-semibold">
                  We have received your callback enquiry. A verified dealer executive will contact you soon.
                </p>
              </div>
            ) : (
              <form onSubmit={handleInlineSubmit} className="space-y-3.5 font-semibold text-slate-600">
                {inlineStatus === 'error' && (
                  <div className="bg-danger/10 text-danger p-3 rounded-lg flex items-center gap-2 font-bold text-[11px]">
                    <AlertTriangle className="w-4 h-4 flex-shrink-0" />
                    <span>{inlineErrorMsg}</span>
                  </div>
                )}

                <div className="space-y-1">
                  <label>Full Name *</label>
                  <input
                    type="text"
                    required
                    value={inlineForm.name}
                    onChange={(e) => setInlineForm({ ...inlineForm, name: e.target.value })}
                    placeholder="Enter your name"
                    className="w-full border border-slate-200 rounded-lg p-2.5 text-slate-800 focus:outline-none focus:border-primary focus:ring-4 focus:ring-primary/5"
                  />
                </div>

                <div className="space-y-1">
                  <label>Mobile Number *</label>
                  <input
                    type="tel"
                    required
                    value={inlineForm.phone}
                    onChange={(e) => setInlineForm({ ...inlineForm, phone: e.target.value })}
                    placeholder="10-digit mobile number"
                    className="w-full border border-slate-200 rounded-lg p-2.5 text-slate-800 focus:outline-none focus:border-primary focus:ring-4 focus:ring-primary/5"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div className="space-y-1">
                    <label>State *</label>
                    <select
                      required
                      value={inlineForm.state}
                      onChange={(e) => setInlineForm({ ...inlineForm, state: e.target.value, district: '' })}
                      className="w-full border border-slate-200 rounded-lg p-2.5 bg-white text-slate-800 focus:outline-none"
                    >
                      <option value="">Select State</option>
                      {Object.keys(STATES_DISTRICTS).map((st) => (
                        <option key={st} value={st}>{st}</option>
                      ))}
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label>District *</label>
                    <select
                      required
                      disabled={!inlineForm.state}
                      value={inlineForm.district}
                      onChange={(e) => setInlineForm({ ...inlineForm, district: e.target.value })}
                      className="w-full border border-slate-200 rounded-lg p-2.5 bg-white text-slate-800 disabled:opacity-50 focus:outline-none"
                    >
                      <option value="">Select District</option>
                      {inlineForm.state && STATES_DISTRICTS[inlineForm.state].map((dt) => (
                        <option key={dt} value={dt}>{dt}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="space-y-1">
                  <label>Message (Optional)</label>
                  <textarea
                    rows="2"
                    value={inlineForm.message}
                    onChange={(e) => setInlineForm({ ...inlineForm, message: e.target.value })}
                    placeholder="E.g. looking for loan options, Rotavator package deals..."
                    className="w-full border border-slate-200 rounded-lg p-2.5 text-slate-800 focus:outline-none focus:border-primary"
                  />
                </div>

                <button
                  type="submit"
                  disabled={inlineStatus === 'submitting'}
                  className="w-full bg-primary hover:bg-secondary text-white font-extrabold py-3 rounded-full flex items-center justify-center gap-2 cursor-pointer shadow-md transition-all uppercase tracking-wider text-[10px]"
                >
                  {inlineStatus === 'submitting' ? 'Submitting...' : 'Request Best Price Call'}
                </button>
              </form>
            )}
          </div>

        </div>
      </div>

      {/* 4. Similar Tractors Catalog display */}
      {similarTractors.length > 0 && (
        <section className="space-y-6 pt-6 border-t border-slate-100">
          <div>
            <span className="text-[10px] text-accent uppercase font-black tracking-widest block leading-none">Market Alternatives</span>
            <h3 className="text-xl sm:text-2.5xl font-black text-slate-905 tracking-tight mt-1">Similar Tractors</h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {similarTractors.map((tractor) => (
              <div key={tractor._id} className="premium-card relative flex flex-col justify-between overflow-hidden bg-white">
                <Link href={`/tractors/${tractor.slug}`} className="block relative aspect-video bg-slate-50">
                  <img 
                    src={getFullImgPath(tractor.thumbnail)} 
                    alt={tractor.modelName} 
                    className="w-full h-full object-contain p-4" 
                    onError={handleImageError}
                  />
                </Link>
                <div className="p-4 space-y-2 border-t border-slate-100 flex-1 flex flex-col justify-between text-xs font-semibold">
                  <div>
                    <span className="text-[8px] font-black uppercase text-primary tracking-wider">{tractor.brand?.name}</span>
                    <h4 className="font-extrabold text-slate-900 leading-snug line-clamp-1 mt-0.5">{tractor.modelName}</h4>
                    <p className="text-[10px] text-slate-400">{tractor.horsepower} HP Category</p>
                  </div>
                  <div className="flex items-baseline justify-between border-t border-slate-100 pt-3 mt-3">
                    <span className="font-black text-primary">₹ {tractor.price} Lakh*</span>
                    <Link href={`/tractors/${tractor.slug}`} className="text-primary font-black hover:underline uppercase text-[9px] tracking-wider">
                      View Details
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* 5. Mobile Floating Action Lead Button (Sticky on bottom only on Mobile) */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-slate-200 p-4 z-40 shadow-2xl flex gap-2 justify-center">
        <button
          onClick={() => handleEnquiry('Request Callback')}
          className="flex-1 border border-slate-350 text-slate-700 font-extrabold rounded-full py-3.5 text-center text-xs uppercase tracking-wider"
        >
          Request Callback
        </button>
        <button
          onClick={() => handleEnquiry('Get Best Price')}
          className="flex-1 bg-primary text-white font-extrabold rounded-full py-3.5 text-center text-xs uppercase tracking-wider shadow-md hover:bg-secondary"
        >
          Get Best Price
        </button>
      </div>

      {/* Leads modal trigger */}
      <LeadFormModal
        isOpen={isEnquiryOpen}
        onClose={() => setIsEnquiryOpen(false)}
        enquiryType={enquiryType}
        referenceItem={tractor}
        referenceType="Tractor"
      />

    </div>
  );
}
