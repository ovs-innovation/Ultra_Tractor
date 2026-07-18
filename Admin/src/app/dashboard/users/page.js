'use client';

import React, { useState, useEffect } from 'react';
import { Users, ShieldCheck, Mail, Phone, Edit2, ShieldAlert, X, AlertTriangle } from 'lucide-react';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

const SYSTEM_ROLES = ['Super Admin', 'Admin', 'Editor', 'Content Manager', 'Sales Executive', 'User'];

export default function ManageUsersPage() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  // Modal triggers
  const [activeUser, setActiveUser] = useState(null);
  const [roleVal, setRoleVal] = useState('User');
  const [statusVal, setStatusVal] = useState('Active');
  const [updating, setUpdating] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('adminToken');
      const res = await fetch(`${API_URL}/auth/users`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const json = await res.json();
      if (json.success) {
        setUsers(json.data);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleUpdateSubmit = async (e) => {
    e.preventDefault();
    if (!activeUser) return;

    setUpdating(true);
    setErrorMsg('');
    try {
      const token = localStorage.getItem('adminToken');
      const res = await fetch(`${API_URL}/auth/users/${activeUser._id}/role`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          role: roleVal,
          status: statusVal,
        }),
      });

      const json = await res.json();
      if (res.ok) {
        setActiveUser(null);
        fetchUsers();
      } else {
        throw new Error(json.message || 'Update failed');
      }
    } catch (err) {
      setErrorMsg(err.message);
    } finally {
      setUpdating(false);
    }
  };

  return (
    <div className="space-y-6 text-xs font-semibold text-gray-500">
      
      {/* Header */}
      <div className="border-b border-gray-150 pb-4">
        <span className="text-[10px] text-accent uppercase font-black tracking-widest block">Access Directory</span>
        <h1 className="text-2.5xl font-black text-gray-900 tracking-tight mt-0.5">Manage System Users</h1>
      </div>

      {/* Users Table */}
      <div className="bg-white border border-gray-150 rounded-2xl shadow-sm overflow-hidden overflow-x-auto">
        {loading ? (
          <p className="p-12 text-center text-gray-400">Loading user registry database...</p>
        ) : users.length === 0 ? (
          <p className="p-12 text-center text-gray-400 italic">No users found.</p>
        ) : (
          <table className="w-full text-left text-xs font-semibold text-gray-700 min-w-[700px] border-collapse">
            <thead>
              <tr className="bg-gray-50 text-gray-800 border-b border-gray-150">
                <th className="p-3.5">User Identity</th>
                <th className="p-3.5">System Role</th>
                <th className="p-3.5">State Location</th>
                <th className="p-3.5">Created Date</th>
                <th className="p-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {users.map((u) => (
                <tr key={u._id} className="hover:bg-gray-55">
                  <td className="p-3.5">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-full bg-primary/10 border border-primary/20 text-primary flex items-center justify-center font-bold text-sm uppercase">
                        {u.name.charAt(0)}
                      </div>
                      <div>
                        <p className="font-extrabold text-gray-900 leading-tight">{u.name}</p>
                        <p className="text-[10px] text-gray-400 mt-0.5">{u.email} {u.phone ? `| ${u.phone}` : ''}</p>
                      </div>
                    </div>
                  </td>
                  <td className="p-3.5">
                    <span className="bg-primary/5 text-primary text-[10px] font-black uppercase px-2.5 py-0.5 rounded-full border border-primary/10">
                      {u.role}
                    </span>
                  </td>
                  <td className="p-3.5 text-gray-800 font-bold">{u.state || 'N/A'}</td>
                  <td className="p-3.5 text-gray-400">
                    {new Date(u.createdAt).toLocaleDateString('en-IN')}
                  </td>
                  <td className="p-3.5 text-right">
                    <button
                      onClick={() => {
                        setActiveUser(u);
                        setRoleVal(u.role);
                        setStatusVal(u.status || 'Active');
                        setErrorMsg('');
                      }}
                      className="p-1.5 text-gray-400 hover:text-primary hover:bg-primary/5 rounded"
                      title="Edit access role"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Role Editor Modal Overlay */}
      {activeUser && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
          <form
            onSubmit={handleUpdateSubmit}
            className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden relative border border-gray-150 p-6 space-y-4"
          >
            <div className="flex justify-between items-center border-b border-gray-50 pb-2">
              <h3 className="font-extrabold text-gray-900 text-sm uppercase tracking-wide">
                Modify User Authority
              </h3>
              <button type="button" onClick={() => setActiveUser(null)} className="text-gray-400 hover:text-primary">
                <X className="w-4 h-4" />
              </button>
            </div>

            {errorMsg && (
              <div className="bg-danger/10 text-danger p-3 rounded-lg flex items-center gap-2 text-xs font-bold">
                <AlertTriangle className="w-4 h-4 flex-shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            <div>
              <p className="text-[10px] text-gray-400 uppercase font-black leading-3 mb-1">Target User</p>
              <p className="text-gray-900 font-extrabold text-sm">{activeUser.name}</p>
              <p className="text-gray-500 text-xs font-medium">{activeUser.email}</p>
            </div>

            <div className="space-y-1">
              <label className="block text-xs text-gray-400">System Role Level</label>
              <select
                value={roleVal}
                onChange={(e) => setRoleVal(e.target.value)}
                className="w-full border border-gray-200 bg-white rounded-lg p-2.5 text-gray-800 text-xs focus:outline-none focus:border-primary"
              >
                {SYSTEM_ROLES.map((role) => (
                  <option key={role} value={role}>{role}</option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <label className="block text-xs text-gray-400">User Account Status</label>
              <select
                value={statusVal}
                onChange={(e) => setStatusVal(e.target.value)}
                className="w-full border border-gray-200 bg-white rounded-lg p-2.5 text-gray-800 text-xs focus:outline-none focus:border-primary"
              >
                <option value="Active">Active</option>
                <option value="Blocked">Blocked</option>
              </select>
            </div>

            <div className="pt-4 border-t border-gray-150 flex justify-end gap-2.5 text-xs">
              <button
                type="button"
                onClick={() => setActiveUser(null)}
                className="border border-gray-200 text-gray-650 px-6 py-2.5 rounded-full font-bold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={updating}
                className="bg-primary hover:bg-secondary text-white font-extrabold px-8 py-2.5 rounded-full shadow-md cursor-pointer disabled:opacity-50"
              >
                {updating ? 'Updating...' : 'Save Modifications'}
              </button>
            </div>

          </form>
        </div>
      )}

    </div>
  );
}
