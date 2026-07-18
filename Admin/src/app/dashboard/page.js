'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  TrendingUp, Scale, Wrench, Shield, Users, Mail, Award, AlertCircle, RefreshCw, Star
} from 'lucide-react';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

export default function DashboardOverviewPage() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchStats = async () => {
    setLoading(true);
    setError('');
    try {
      const token = localStorage.getItem('adminToken');
      const res = await fetch(`${API_URL}/analytics/stats`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      const json = await res.json();
      if (json.success) {
        setStats(json.data);
      } else {
        throw new Error(json.message || 'Failed to fetch analytics');
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  if (loading) {
    return (
      <div className="text-center py-12 text-sm font-bold text-gray-500">
        Loading management metrics database...
      </div>
    );
  }

  if (error || !stats) {
    return (
      <div className="bg-danger/10 text-danger p-6 rounded-2xl border border-danger/10 text-center font-bold">
        {error || 'Failed to load system metrics.'}
      </div>
    );
  }

  const { cards, latestUsers, latestEnquiries, popularTractors } = stats;

  const cardItems = [
    { label: 'Total Tractors', value: cards.totalTractors, icon: <Scale className="w-5 h-5 text-primary" />, path: '/dashboard/tractors' },
    { label: 'Active Brands', value: cards.totalBrands, icon: <Award className="w-5 h-5 text-accent" />, path: '/dashboard/brands' },
    { label: 'Implements', value: cards.totalImplements, icon: <Wrench className="w-5 h-5 text-green-600" />, path: '/dashboard/implements' },
    { label: 'Harvesters', value: cards.totalHarvesters, icon: <Shield className="w-5 h-5 text-blue-600" />, path: '/dashboard/harvesters' },
    { label: 'Dealers', value: cards.totalDealers, icon: <TrendingUp className="w-5 h-5 text-indigo-600" />, path: '/dashboard/dealers' },
    { label: 'Registered Users', value: cards.totalUsers, icon: <Users className="w-5 h-5 text-purple-600" />, path: '/dashboard/users' },
    { label: 'Total Leads', value: cards.totalEnquiries, icon: <Mail className="w-5 h-5 text-orange-600" />, path: '/dashboard/enquiries' },
  ];

  return (
    <div className="space-y-8 text-xs font-semibold text-gray-500">
      
      {/* Page Title */}
      <div className="flex justify-between items-center border-b border-gray-150 pb-4">
        <div>
          <span className="text-[10px] text-accent uppercase font-black tracking-widest block">System Overview</span>
          <h1 className="text-2.5xl font-black text-gray-900 tracking-tight mt-0.5">Management Dashboard</h1>
        </div>
        <button
          onClick={fetchStats}
          className="border border-gray-200 hover:bg-gray-50 text-gray-650 font-bold px-4 py-2 rounded-full flex items-center gap-1.5 cursor-pointer text-xs"
        >
          <RefreshCw className="w-3.5 h-3.5" /> Refresh Stats
        </button>
      </div>

      {/* Metrics Cards Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-4">
        {cardItems.map((c, idx) => (
          <Link
            key={idx}
            href={c.path}
            className="bg-white border border-gray-150 rounded-2xl p-5 flex flex-col justify-between hover:border-primary transition-all shadow-sm cursor-pointer"
          >
            <div className="bg-gray-50 p-2.5 rounded-xl w-max">{c.icon}</div>
            <div className="mt-4">
              <span className="text-gray-400 block text-[10px] font-bold uppercase leading-3 mb-1">{c.label}</span>
              <span className="text-xl font-black text-gray-900 leading-none">{c.value}</span>
            </div>
          </Link>
        ))}
      </div>

      {/* Amortized Grid: Left Enquiries Inbox, Right Users */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Latest Leads Table */}
        <section className="lg:col-span-8 bg-white border border-gray-150 rounded-2xl p-6 shadow-sm space-y-4">
          <div className="flex justify-between items-center border-b border-gray-50 pb-3">
            <h3 className="font-extrabold text-gray-900 text-sm uppercase tracking-wide">Recent Lead Enquiries</h3>
            <Link href="/dashboard/enquiries" className="text-xs text-primary font-bold hover:underline">
              View Inbox
            </Link>
          </div>

          {latestEnquiries.length === 0 ? (
            <p className="text-xs text-gray-400 italic py-6 text-center">No inquiries submitted yet.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs font-semibold text-gray-700 min-w-[500px]">
                <thead>
                  <tr className="bg-gray-50 border-b border-gray-150 text-gray-800 font-extrabold">
                    <th className="p-3">Customer</th>
                    <th className="p-3">Type</th>
                    <th className="p-3">Referenced Item</th>
                    <th className="p-3">Status</th>
                    <th className="p-3 text-right">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {latestEnquiries.map((enq) => (
                    <tr key={enq._id} className="hover:bg-gray-50/50">
                      <td className="p-3">
                        <p className="font-extrabold text-gray-900">{enq.name}</p>
                        <p className="text-[10px] text-gray-400">{enq.phone}</p>
                      </td>
                      <td className="p-3">
                        <span className="bg-primary/5 text-primary text-[10px] font-extrabold px-2 py-0.5 rounded">
                          {enq.type}
                        </span>
                      </td>
                      <td className="p-3 text-gray-900 font-bold max-w-[150px] truncate">
                        {enq.referenceId?.modelName || enq.referenceId?.name || enq.referenceId?.dealerName || 'General'}
                      </td>
                      <td className="p-3">
                        <span className={`text-[10px] font-black uppercase ${
                          enq.status === 'Pending' ? 'text-warning' : enq.status === 'Closed' ? 'text-success' : 'text-primary'
                        }`}>
                          {enq.status}
                        </span>
                      </td>
                      <td className="p-3 text-right text-[10px] text-gray-400">
                        {new Date(enq.createdAt).toLocaleDateString('en-IN')}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {/* Latest System Users */}
        <section className="lg:col-span-4 bg-white border border-gray-150 rounded-2xl p-6 shadow-sm space-y-4">
          <div className="flex justify-between items-center border-b border-gray-50 pb-3">
            <h3 className="font-extrabold text-gray-900 text-sm uppercase tracking-wide">New Registrations</h3>
            <Link href="/dashboard/users" className="text-xs text-primary font-bold hover:underline">
              All Users
            </Link>
          </div>

          <div className="divide-y divide-gray-100 space-y-3.5">
            {latestUsers.map((u) => (
              <div key={u._id} className="flex justify-between items-center gap-3 pt-3 first:pt-0">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-full bg-primary/10 border border-primary/20 text-primary flex items-center justify-center font-bold text-xs uppercase">
                    {u.name.charAt(0)}
                  </div>
                  <div>
                    <h4 className="font-extrabold text-gray-900">{u.name}</h4>
                    <p className="text-[10px] text-gray-400">{u.email}</p>
                  </div>
                </div>
                <div>
                  <span className="bg-primary/5 text-primary text-[9px] uppercase font-extrabold px-2 py-0.5 rounded-full">
                    {u.role}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </section>

      </div>

      {/* Lower Row: Popular Tractors listed on Admin */}
      <section className="bg-white border border-gray-150 rounded-2xl p-6 shadow-sm space-y-4">
        <h3 className="font-extrabold text-gray-900 text-sm border-b border-gray-50 pb-2.5 uppercase tracking-wide">Featured & Popular Tractor Stats</h3>
        {popularTractors.length === 0 ? (
          <p className="text-xs text-gray-400 italic text-center py-6">No popular tractors toggled yet.</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-5 gap-4">
            {popularTractors.map((tractor) => (
              <div key={tractor._id} className="bg-gray-50 border border-gray-100 rounded-xl p-4 flex flex-col justify-between gap-3 text-center">
                <span className="text-[9px] uppercase font-bold text-primary">{tractor.brand?.name}</span>
                <h4 className="font-extrabold text-gray-900 leading-snug line-clamp-1">{tractor.modelName}</h4>
                <div className="text-[10px] text-gray-400">
                  <span className="text-gray-700 font-bold block">{tractor.horsepower} HP</span>
                  <span>Price: ₹ {tractor.price} Lakhs</span>
                </div>
                <Link
                  href={`/dashboard/tractors?search=${encodeURIComponent(tractor.modelName)}`}
                  className="bg-primary hover:bg-secondary text-white py-1.5 rounded-lg text-[10px] font-bold"
                >
                  Edit Model
                </Link>
              </div>
            ))}
          </div>
        )}
      </section>

    </div>
  );
}
