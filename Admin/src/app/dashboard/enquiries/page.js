'use client';

import React, { useState, useEffect } from 'react';
import { Mail, Phone, MapPin, Edit2, AlertCircle, Check, Clock, X, Info } from 'lucide-react';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

export default function ManageEnquiriesPage() {
  const [enquiries, setEnquiries] = useState([]);
  const [loading, setLoading] = useState(true);

  // Status Filter
  const [statusFilter, setStatusFilter] = useState('');

  // Selected for status updates
  const [activeEnquiry, setActiveEnquiry] = useState(null);
  const [statusVal, setStatusVal] = useState('Pending');
  const [notesVal, setNotesVal] = useState('');
  const [updating, setUpdating] = useState(false);

  const fetchEnquiries = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('adminToken');
      const url = statusFilter ? `${API_URL}/enquiries?status=${statusFilter}` : `${API_URL}/enquiries`;
      const res = await fetch(url, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const json = await res.json();
      if (json.success) {
        setEnquiries(json.data);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEnquiries();
  }, [statusFilter]);

  const handleUpdateStatusSubmit = async (e) => {
    e.preventDefault();
    if (!activeEnquiry) return;

    setUpdating(true);
    try {
      const token = localStorage.getItem('adminToken');
      const res = await fetch(`${API_URL}/enquiries/${activeEnquiry._id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          status: statusVal,
          adminNotes: notesVal,
        }),
      });

      if (res.ok) {
        setActiveEnquiry(null);
        fetchEnquiries();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setUpdating(false);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to permanently delete this lead record?')) {
      try {
        const token = localStorage.getItem('adminToken');
        const res = await fetch(`${API_URL}/enquiries/${id}`, {
          method: 'DELETE',
          headers: { 'Authorization': `Bearer ${token}` }
        });
        if (res.ok) fetchEnquiries();
      } catch (e) {
        console.error(e);
      }
    }
  };

  return (
    <div className="space-y-6 text-xs font-semibold text-gray-500">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-gray-150 pb-4">
        <div>
          <span className="text-[10px] text-accent uppercase font-black tracking-widest block">Lead Routing</span>
          <h1 className="text-2.5xl font-black text-gray-900 tracking-tight mt-0.5">Enquiry Inbox</h1>
        </div>

        {/* Filter */}
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="border border-gray-200 bg-white rounded-full px-4 py-2 text-xs font-bold text-gray-805 focus:outline-none"
        >
          <option value="">All Leads</option>
          <option value="Pending">Pending</option>
          <option value="Contacted">Contacted</option>
          <option value="Closed">Closed</option>
        </select>
      </div>

      {/* Enquiries Grid */}
      {loading ? (
        <p className="p-12 text-center text-gray-400">Loading incoming leads...</p>
      ) : enquiries.length === 0 ? (
        <p className="p-12 text-center text-gray-400 italic">No enquiries match search filters.</p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {enquiries.map((enq) => (
            <div key={enq._id} className="bg-white border border-gray-150 rounded-2xl p-6 shadow-sm flex flex-col justify-between space-y-4">
              
              <div className="space-y-4">
                {/* Header: name & status */}
                <div className="flex justify-between items-start gap-4">
                  <div>
                    <span className="bg-primary/5 text-primary text-[9px] uppercase font-black px-2 py-0.5 rounded block w-max">
                      {enq.type}
                    </span>
                    <h3 className="font-extrabold text-gray-900 text-sm mt-1">{enq.name}</h3>
                  </div>
                  <span className={`text-[10px] font-black uppercase ${
                    enq.status === 'Pending' ? 'text-warning bg-warning/5 px-2.5 py-1 rounded border border-warning/10' :
                    enq.status === 'Contacted' ? 'text-blue-600 bg-blue-50 px-2.5 py-1 rounded border border-blue-100' :
                    'text-success bg-success/5 px-2.5 py-1 rounded border border-success/10'
                  }`}>
                    {enq.status}
                  </span>
                </div>

                {/* Reference details */}
                {enq.referenceId && (
                  <div className="bg-gray-50 border border-gray-100 rounded-lg p-2.5 flex items-center gap-2">
                    <Info className="w-4 h-4 text-primary flex-shrink-0" />
                    <div>
                      <span className="text-[9px] text-gray-400 block uppercase font-bold leading-3">Reference item</span>
                      <span className="text-gray-800 font-extrabold">
                        {enq.referenceId.modelName || enq.referenceId.name || enq.referenceId.dealerName || 'General System'}
                      </span>
                    </div>
                  </div>
                )}

                {/* Lead Contacts */}
                <div className="space-y-1.5 text-xs font-semibold text-gray-500">
                  <div className="flex items-center gap-2">
                    <Phone className="w-3.5 h-3.5 text-gray-400" />
                    <span className="text-gray-850">{enq.phone}</span>
                  </div>
                  {enq.email && (
                    <div className="flex items-center gap-2">
                      <Mail className="w-3.5 h-3.5 text-gray-400" />
                      <span className="text-gray-850">{enq.email}</span>
                    </div>
                  )}
                  <div className="flex items-center gap-2">
                    <MapPin className="w-3.5 h-3.5 text-gray-400" />
                    <span className="text-gray-805">
                      {enq.village ? `${enq.village}, ` : ''}
                      {enq.district ? `${enq.district}, ` : ''}
                      {enq.state}
                    </span>
                  </div>
                </div>

                {/* Message */}
                {enq.message && (
                  <div className="border-t border-gray-50 pt-3">
                    <span className="text-[10px] text-gray-400 font-bold block uppercase mb-1">Message Detail</span>
                    <p className="text-gray-600 font-medium leading-relaxed bg-bg-custom p-2.5 rounded-lg border border-border-custom">
                      {enq.message}
                    </p>
                  </div>
                )}

                {/* Notes */}
                {enq.adminNotes && (
                  <div className="border-t border-gray-50 pt-3">
                    <span className="text-[10px] text-danger font-bold block uppercase mb-1">Internal Admin Notes</span>
                    <p className="text-gray-800 font-medium leading-relaxed italic bg-orange-50/40 p-2.5 rounded-lg border border-orange-100/30">
                      {enq.adminNotes}
                    </p>
                  </div>
                )}
              </div>

              {/* Action Buttons */}
              <div className="border-t border-gray-100 pt-4 flex items-center justify-between gap-4">
                <button
                  onClick={() => {
                    setActiveEnquiry(enq);
                    setStatusVal(enq.status);
                    setNotesVal(enq.adminNotes || '');
                  }}
                  className="text-xs font-bold text-primary hover:underline flex items-center gap-1 cursor-pointer"
                >
                  <Edit2 className="w-3.5 h-3.5" /> Log Action Notes
                </button>
                <button
                  onClick={() => handleDelete(enq._id)}
                  className="text-xs font-bold text-danger hover:underline cursor-pointer"
                >
                  Delete Lead
                </button>
              </div>

            </div>
          ))}
        </div>
      )}

      {/* Action Notes Update Modal Overlay */}
      {activeEnquiry && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
          <form
            onSubmit={handleUpdateStatusSubmit}
            className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden relative border border-gray-150 p-6 space-y-4"
          >
            <h3 className="font-extrabold text-gray-900 text-sm border-b border-gray-50 pb-2 uppercase tracking-wide">
              Update Lead Status
            </h3>

            <div className="space-y-1">
              <label className="block text-xs text-gray-400">Lead Status</label>
              <select
                value={statusVal}
                onChange={(e) => setStatusVal(e.target.value)}
                className="w-full border border-gray-200 bg-white rounded-lg p-2.5 text-gray-800 text-xs focus:outline-none focus:border-primary"
              >
                <option value="Pending">Pending</option>
                <option value="Contacted">Contacted</option>
                <option value="Closed">Closed</option>
              </select>
            </div>

            <div className="space-y-1">
              <label className="block text-xs text-gray-400">Action Notes / Call logs</label>
              <textarea
                rows="3"
                value={notesVal}
                onChange={(e) => setNotesVal(e.target.value)}
                placeholder="e.g. Called customer, interested in test drive next Tuesday..."
                className="w-full border border-gray-200 rounded-lg p-2.5 text-gray-805 text-xs focus:outline-none focus:border-primary"
              />
            </div>

            <div className="pt-4 border-t border-gray-150 flex justify-end gap-2.5 text-xs">
              <button
                type="button"
                onClick={() => setActiveEnquiry(null)}
                className="border border-gray-200 text-gray-650 px-6 py-2.5 rounded-full font-bold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={updating}
                className="bg-primary hover:bg-secondary text-white font-extrabold px-8 py-2.5 rounded-full shadow-md cursor-pointer disabled:opacity-50"
              >
                {updating ? 'Updating...' : 'Save Notes'}
              </button>
            </div>

          </form>
        </div>
      )}

    </div>
  );
}
