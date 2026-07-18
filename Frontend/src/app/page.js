'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { 
  Search, Scale, BadgePercent, Shield, Wrench, Newspaper, 
  Calculator, MapPin, Star, HelpCircle, ChevronRight, Play, ArrowRight 
} from 'lucide-react';
import TractorCard from '../components/TractorCard';
import LeadFormModal from '../components/LeadFormModal';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';
const IMAGE_URL = process.env.NEXT_PUBLIC_IMAGE_URL || 'http://localhost:5000/uploads';

export default function HomePage() {
  const router = useRouter();
  const [banners, setBanners] = useState([]);
  const [brands, setBrands] = useState([]);
  const [tractors, setTractors] = useState([]);
  const [blogs, setBlogs] = useState([]);
  const [activeTab, setActiveTab] = useState('popular'); // 'popular' | 'latest' | 'upcoming'
  const [loading, setLoading] = useState(true);

  // Hero search query state
  const [heroSearch, setHeroSearch] = useState('');

  // Enquiry modal state
  const [isEnquiryOpen, setIsEnquiryOpen] = useState(false);
  const [enquiryType, setEnquiryType] = useState('Get Best Price');
  const [selectedTractor, setSelectedTractor] = useState(null);

  // Compare selector state
  const [compareSelect1, setCompareSelect1] = useState('');
  const [compareSelect2, setCompareSelect2] = useState('');

  // EMI Quick Slider state
  const [loanAmount, setLoanAmount] = useState(500000); // 5 Lakhs
  const [interestRate, setInterestRate] = useState(9.5); // 9.5%
  const [tenure, setTenure] = useState(5); // 5 Years
  const [monthlyEmi, setMonthlyEmi] = useState(0);

  useEffect(() => {
    // Calculate quick EMI
    const p = loanAmount;
    const r = interestRate / 12 / 100;
    const n = tenure * 12;
    const emi = (p * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1);
    setMonthlyEmi(Math.round(emi));
  }, [loanAmount, interestRate, tenure]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [bannersRes, brandsRes, tractorsRes, blogsRes] = await Promise.all([
          fetch(`${API_URL}/banners?active=true`),
          fetch(`${API_URL}/brands`),
          fetch(`${API_URL}/tractors`),
          fetch(`${API_URL}/blogs?status=Published`)
        ]);

        const bannersJson = await bannersRes.json();
        const brandsJson = await brandsRes.json();
        const tractorsJson = await tractorsRes.json();
        const blogsJson = await blogsRes.json();

        if (bannersJson.success) setBanners(bannersJson.data);
        if (brandsJson.success) setBrands(brandsJson.data);
        if (tractorsJson.success) setTractors(tractorsJson.data);
        if (blogsJson.success) setBlogs(blogsJson.data);
      } catch (err) {
        console.error('Failed to fetch home page data:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const openEnquiry = (tractor, type = 'Get Best Price') => {
    setSelectedTractor(tractor);
    setEnquiryType(type);
    setIsEnquiryOpen(true);
  };

  const handleHeroSearchSubmit = (e) => {
    e.preventDefault();
    if (heroSearch.trim()) {
      router.push(`/tractors?search=${encodeURIComponent(heroSearch.trim())}`);
    }
  };

  const handleQuickCompare = (e) => {
    e.preventDefault();
    if (compareSelect1 && compareSelect2) {
      if (compareSelect1 === compareSelect2) {
        alert('Please select two different tractors to compare.');
        return;
      }
      const selectedTractor1 = tractors.find((t) => t._id === compareSelect1);
      const selectedTractor2 = tractors.find((t) => t._id === compareSelect2);
      if (selectedTractor1 && selectedTractor2) {
        localStorage.setItem('compareList', JSON.stringify([selectedTractor1, selectedTractor2]));
        router.push('/compare');
      }
    } else {
      alert('Please select both tractors first.');
    }
  };

  // Filtered Tractors
  const filteredTractors = tractors.filter((t) => {
    if (activeTab === 'popular') return t.popular;
    if (activeTab === 'latest') return t.latest;
    if (activeTab === 'upcoming') return t.upcoming;
    return true;
  });

  return (
    <div className="space-y-16">
      
      {/* 1. Large Hero Banner / Slider with Farming Image Background */}
      <section className="relative text-white overflow-hidden py-24 lg:py-32 px-4 min-h-[550px] flex items-center bg-slate-950">
        
        {/* Background Asset with Subtle Dark Overlay */}
        <div 
          className="absolute inset-0 bg-cover bg-center opacity-40 mix-blend-luminosity" 
          style={{ backgroundImage: "url('/images/hero_bg.png')" }}
        ></div>
        <div className="absolute inset-0 bg-gradient-to-r from-slate-950 via-slate-900/80 to-transparent"></div>
        <div className="absolute -bottom-20 -right-20 w-80 h-80 bg-primary/25 rounded-full blur-3xl"></div>

        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 items-center relative z-10 w-full">
          
          <div className="lg:col-span-7 space-y-6">
            <span className="bg-primary/30 border border-primary/40 text-accent font-extrabold text-[10px] uppercase px-3.5 py-1.5 rounded-full tracking-wider inline-flex items-center gap-1.5 shadow-sm">
              <BadgePercent className="w-3.5 h-3.5" /> Direct Callback Lead Quotes Active
            </span>
            <h1 className="text-4xl sm:text-6.5xl font-black tracking-tight leading-none text-white">
              Powering India\'s <br />
              <span className="text-accent">Agricultural Revolution</span>
            </h1>
            <p className="text-sm sm:text-base text-slate-300 leading-relaxed max-w-lg font-medium">
              Explore India\'s largest database of tractors, harvesters, and attachments. Check specifications, verify localized dealer price quotes, and check flexible financing rates.
            </p>

            {/* Quick Hero Search Input Box */}
            <form onSubmit={handleHeroSearchSubmit} className="max-w-md relative flex items-center mt-4">
              <input
                type="text"
                placeholder="Search models: Mahindra Oja, John Deere 5310..."
                value={heroSearch}
                onChange={(e) => setHeroSearch(e.target.value)}
                className="w-full bg-white border border-slate-200 rounded-full px-5 py-3.5 pl-11 text-xs text-slate-800 focus:outline-none focus:ring-4 focus:ring-primary/20 shadow-md font-semibold"
              />
              <Search className="w-4 h-4 text-slate-450 absolute left-4" />
              <button 
                type="submit"
                className="absolute right-2 bg-primary hover:bg-secondary text-white text-[10px] font-black uppercase tracking-wider px-4 py-2 rounded-full transition-all shadow-sm"
              >
                Search
              </button>
            </form>
          </div>

          {/* Quick Comparison Widget */}
          <div className="lg:col-span-5 bg-white text-slate-800 p-8 rounded-2xl border border-slate-100 shadow-2xl space-y-5 max-w-md lg:ml-auto w-full">
            <div>
              <span className="text-[10px] text-accent uppercase font-black tracking-widest leading-none">Compare & Choose</span>
              <h3 className="text-lg font-black text-slate-900 mt-1">Quick Tractor Compare</h3>
            </div>
            
            <form onSubmit={handleQuickCompare} className="space-y-4 font-semibold text-xs">
              <div className="space-y-3">
                <select
                  value={compareSelect1}
                  onChange={(e) => setCompareSelect1(e.target.value)}
                  className="w-full border border-slate-200 rounded-xl p-3 bg-slate-50 text-slate-805 focus:outline-none"
                >
                  <option value="">Select First Tractor</option>
                  {tractors.map((t) => (
                    <option key={t._id} value={t._id}>{t.modelName} ({t.horsepower} HP)</option>
                  ))}
                </select>

                <select
                  value={compareSelect2}
                  onChange={(e) => setCompareSelect2(e.target.value)}
                  className="w-full border border-slate-200 rounded-xl p-3 bg-slate-50 text-slate-805 focus:outline-none"
                >
                  <option value="">Select Second Tractor</option>
                  {tractors.map((t) => (
                    <option key={t._id} value={t._id}>{t.modelName} ({t.horsepower} HP)</option>
                  ))}
                </select>
              </div>

              <button
                type="submit"
                className="w-full bg-primary hover:bg-secondary text-white font-extrabold py-3.5 rounded-full flex items-center justify-center gap-2 cursor-pointer shadow-md transition-all uppercase tracking-wider text-[10px]"
              >
                <Scale className="w-4 h-4" />
                Compare Specifications
              </button>
            </form>
          </div>

        </div>
      </section>

      {/* 2. Featured Brands Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="flex justify-between items-end border-b border-slate-100 pb-3">
          <div>
            <span className="text-[10px] uppercase font-black text-accent tracking-widest block mb-0.5">Top Manufacturers</span>
            <h2 className="text-xl sm:text-2.5xl font-black text-slate-900 tracking-tight">Featured Brands</h2>
          </div>
          <Link href="/brands" className="text-primary hover:text-secondary text-xs font-black uppercase tracking-wider flex items-center gap-1.5">
            View All Brands <ChevronRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
          {brands.slice(0, 10).map((b) => (
            <Link
              key={b._id}
              href={`/brands/${b.slug}`}
              className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col items-center justify-center text-center gap-3 hover:border-primary transition-all shadow-sm cursor-pointer group"
            >
              <div className="h-12 w-full flex items-center justify-center text-primary bg-slate-50 rounded-lg font-black text-sm group-hover:bg-primary group-hover:text-white transition-all overflow-hidden p-2">
                {b.logo ? (
                  <img src={`${IMAGE_URL}/${b.logo}`} alt={b.name} className="h-full object-contain" />
                ) : (
                  b.name
                )}
              </div>
              <span className="text-xs font-black text-slate-800 tracking-tight leading-3 group-hover:text-primary transition-colors">{b.name}</span>
            </Link>
          ))}
        </div>
      </section>

      {/* 3. Popular / Latest / Upcoming Listings */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-4 border-b border-slate-100 pb-4">
          <div>
            <span className="text-[10px] uppercase font-black text-accent tracking-widest block mb-0.5">Best Choices</span>
            <h2 className="text-xl sm:text-2.5xl font-black text-slate-900 tracking-tight">Tractors by Requirement</h2>
          </div>
          <div className="flex gap-2">
            {[
              { id: 'popular', label: 'Popular Tractors' },
              { id: 'latest', label: 'Latest Launches' },
              { id: 'upcoming', label: 'Upcoming Models' },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`text-[10px] uppercase tracking-wider font-black px-4 py-2 rounded-full cursor-pointer transition-all ${
                  activeTab === tab.id
                    ? 'bg-primary text-white shadow-md'
                    : 'bg-white border border-slate-200 text-slate-500 hover:bg-slate-50'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="bg-slate-100 rounded-2xl h-80 animate-pulse"></div>
            ))}
          </div>
        ) : filteredTractors.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center text-slate-400 italic font-semibold text-xs">
            No tractors found in this section.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {filteredTractors.slice(0, 8).map((tractor) => (
              <TractorCard
                key={tractor._id}
                tractor={tractor}
                onEnquiryClick={(t) => openEnquiry(t, 'Get Best Price')}
              />
            ))}
          </div>
        )}
      </section>

      {/* 4. Tractor By HP Range */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <div>
          <span className="text-[10px] uppercase font-black text-accent tracking-widest block mb-0.5">Filter by Power</span>
          <h2 className="text-xl sm:text-2.5xl font-black text-slate-900 tracking-tight">Tractors by HP</h2>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs font-semibold">
          {[
            { label: 'Under 30 HP', sub: 'Mini & Orchard', query: 'maxHP=30' },
            { label: '30 HP - 45 HP', sub: 'Utility Farms', query: 'minHP=30&maxHP=45' },
            { label: '46 HP - 55 HP', sub: 'Heavy Agricultural', query: 'minHP=46&maxHP=55' },
            { label: 'Above 55 HP', sub: 'Commercial & Multi-Crop', query: 'minHP=55' },
          ].map((hp, idx) => (
            <Link
              key={idx}
              href={`/tractors?${hp.query}`}
              className="bg-white border border-slate-200 rounded-2xl p-6 text-center hover:border-primary transition-all shadow-sm flex flex-col justify-between items-center group cursor-pointer"
            >
              <div>
                <span className="text-sm font-black text-slate-800 group-hover:text-primary transition-colors block">
                  {hp.label}
                </span>
                <span className="text-[10px] text-slate-400 font-bold mt-1.5 block">{hp.sub}</span>
              </div>
              <ChevronRight className="w-4 h-4 text-slate-350 mt-4 group-hover:text-primary transition-colors" />
            </Link>
          ))}
        </div>
      </section>

      {/* 5. EMI Calculator Interlocking Section - Overhauled to white card */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 bg-white border border-slate-200 rounded-2xl shadow-md overflow-hidden grid grid-cols-1 lg:grid-cols-12 gap-0">
        <div className="p-8 lg:p-12 lg:col-span-7 space-y-6 flex flex-col justify-between">
          <div>
            <span className="text-[10px] uppercase font-black text-accent tracking-widest block mb-0.5">Financial Tool</span>
            <h2 className="text-xl sm:text-2.5xl font-black text-slate-900 tracking-tight">EMI Loan Calculator</h2>
            <p className="text-xs text-slate-500 font-semibold mt-1">
              Estimate your monthly expenses dynamically. Drag variables to configure a customized payment schedule.
            </p>
          </div>

          <div className="space-y-4">
            <div>
              <div className="flex justify-between text-xs font-bold text-slate-700 mb-1">
                <span>Loan Amount</span>
                <span className="text-primary font-black">₹ {(loanAmount / 100000).toFixed(2)} Lakh</span>
              </div>
              <input
                type="range"
                min="100000"
                max="2000000"
                step="50000"
                value={loanAmount}
                onChange={(e) => setLoanAmount(Number(e.target.value))}
                className="w-full accent-primary cursor-pointer"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <div className="flex justify-between text-xs font-bold text-slate-700 mb-1">
                  <span>Interest Rate</span>
                  <span className="text-primary font-black">{interestRate} %</span>
                </div>
                <input
                  type="range"
                  min="5"
                  max="18"
                  step="0.1"
                  value={interestRate}
                  onChange={(e) => setInterestRate(Number(e.target.value))}
                  className="w-full accent-primary cursor-pointer"
                />
              </div>
              <div>
                <div className="flex justify-between text-xs font-bold text-slate-700 mb-1">
                  <span>Tenure (Years)</span>
                  <span className="text-primary font-black">{tenure} Years</span>
                </div>
                <input
                  type="range"
                  min="1"
                  max="7"
                  step="1"
                  value={tenure}
                  onChange={(e) => setTenure(Number(e.target.value))}
                  className="w-full accent-primary cursor-pointer"
                />
              </div>
            </div>
          </div>

          <div className="text-[10px] text-slate-400 font-bold">
            * EMI loan forecasts are indicative references. Rates are subject to local dealership terms.
          </div>
        </div>

        {/* Right calculation results section - Light Slate Background */}
        <div className="bg-slate-50 p-8 lg:p-12 lg:col-span-5 flex flex-col justify-between items-center text-center border-t lg:border-t-0 lg:border-l border-slate-200">
          <div className="my-auto space-y-4">
            <Calculator className="w-12 h-12 text-primary mx-auto" />
            <h4 className="text-xs font-black uppercase text-slate-450 tracking-wider">Estimated Monthly Payment</h4>
            <p className="text-3.5xl sm:text-4.5xl font-black tracking-tight text-primary leading-none">
              ₹ {monthlyEmi.toLocaleString('en-IN')}
            </p>
            <p className="text-[10px] text-slate-400 font-bold max-w-xs mx-auto">
              For a total loan of ₹ {(loanAmount / 100000).toFixed(2)} Lakhs at {interestRate}% over {tenure} years.
            </p>
          </div>

          <Link 
            href="/finance" 
            className="bg-primary hover:bg-secondary text-white text-xs font-black uppercase tracking-wider px-8 py-3.5 rounded-full mt-6 shadow-md hover:shadow-lg transition-all w-full sm:w-auto"
          >
            Apply for Tractor Loan
          </Link>
        </div>
      </section>

      {/* 6. Agricultural Implements & Attachments */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="flex justify-between items-end border-b border-slate-100 pb-3">
          <div>
            <span className="text-[10px] uppercase font-black text-accent tracking-widest block mb-0.5">Attachments & Tools</span>
            <h2 className="text-xl sm:text-2.5xl font-black text-slate-900 tracking-tight">Popular Implements</h2>
          </div>
          <Link href="/implements" className="text-primary hover:text-secondary text-xs font-black uppercase tracking-wider flex items-center gap-1.5">
            View All Implements <ChevronRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {[
            { name: 'Rotavators', type: 'Rotavator' },
            { name: 'Cultivators', type: 'Cultivator' },
            { name: 'Ploughs', type: 'Plough' },
            { name: 'Disc Harrows', type: 'Disc Harrow' },
          ].map((imp, idx) => (
            <Link
              key={idx}
              href={`/implements?type=${encodeURIComponent(imp.type)}`}
              className="bg-white border border-slate-200 rounded-2xl overflow-hidden hover:border-primary transition-all shadow-sm group cursor-pointer text-center"
            >
              <div className="h-32 bg-slate-50 flex items-center justify-center p-6 text-slate-400">
                {/* Fallback Icon */}
                <Wrench className="w-8 h-8 text-slate-300 group-hover:scale-105 transition-transform" />
              </div>
              <div className="p-4 border-t border-slate-100 bg-white">
                <span className="text-xs font-black text-slate-800 block group-hover:text-primary transition-colors">{imp.name}</span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 7. Agricultural Tips & News */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="flex justify-between items-end border-b border-slate-100 pb-3">
          <div>
            <span className="text-[10px] uppercase font-black text-accent tracking-widest block mb-0.5">Farming Resources</span>
            <h2 className="text-xl sm:text-2.5xl font-black text-slate-900 tracking-tight">Latest News & Tips</h2>
          </div>
          <Link href="/news" className="text-primary hover:text-secondary text-xs font-black uppercase tracking-wider flex items-center gap-1.5">
            Go to Newsroom <ChevronRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {blogs.slice(0, 3).map((blog) => (
            <Link
              key={blog._id}
              href={`/news/${blog.slug}`}
              className="premium-card overflow-hidden flex flex-col group cursor-pointer bg-white"
            >
              <div className="h-44 bg-gradient-to-tr from-slate-50 to-slate-100/50 flex items-center justify-center p-6 text-center text-primary font-black relative border-b border-slate-100">
                <span className="absolute top-4 left-4 bg-primary/10 text-primary font-extrabold text-[8px] uppercase px-2 py-0.5 rounded">
                  {blog.type}
                </span>
                <span className="text-xs px-4 text-slate-800 leading-snug group-hover:scale-102 transition-transform">{blog.title}</span>
              </div>
              <div className="p-5 space-y-2 flex-1 flex flex-col justify-between text-xs font-semibold text-slate-500">
                <p className="text-[10px] text-slate-400 font-bold">{new Date(blog.createdAt).toLocaleDateString('en-IN')}</p>
                <h4 className="font-extrabold text-sm text-slate-900 leading-snug line-clamp-2 group-hover:text-primary transition-colors">
                  {blog.title}
                </h4>
                <p className="text-slate-400 line-clamp-2 leading-relaxed font-semibold">{blog.summary}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 8. FAQ Section */}
      <section className="max-w-3xl mx-auto px-4 space-y-6">
        <div className="text-center">
          <span className="text-[10px] uppercase font-black text-accent tracking-widest leading-none">Frequently Asked Questions</span>
          <h2 className="text-xl sm:text-2.5xl font-black text-slate-900 tracking-tight mt-1">Got Questions?</h2>
        </div>

        <div className="space-y-4 divide-y divide-slate-100 bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
          {[
            { q: 'How do I compare tractor specifications?', a: 'Select "Compare" on up to 4 tractors, or use our compare dropdown on the top navbar, to view their specifications side-by-side. Differences in engine, transmission, and pricing are highlighted.' },
            { q: 'Can I calculate tractor loan EMIs here?', a: 'Yes! Slide the loan amount, tenure, and interest rates on our interactive EMI calculator. If satisfied, click "Apply for Tractor Loan" to submit an enquiry.' },
            { q: 'How does Ultra Tractor gather prices?', a: 'We list average ex-showroom prices of all tractor variants. To get exact localized on-road pricing (with RTO, insurance, and municipal taxes), submit a "Get Best Price" enquiry.' }
          ].map((faq, idx) => (
            <div key={idx} className={`${idx > 0 ? 'pt-4 border-t border-slate-100' : ''}`}>
              <h4 className="font-extrabold text-slate-800 flex items-start gap-2.5 text-xs leading-snug">
                <HelpCircle className="w-4 h-4 text-primary flex-shrink-0 mt-0.5" />
                {faq.q}
              </h4>
              <p className="text-xs text-slate-500 mt-2 pl-6.5 leading-relaxed font-semibold">
                {faq.a}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Enquiry Form Modal Mount */}
      <LeadFormModal
        isOpen={isEnquiryOpen}
        onClose={() => setIsEnquiryOpen(false)}
        enquiryType={enquiryType}
        referenceItem={selectedTractor}
        referenceType="Tractor"
      />

    </div>
  );
}
