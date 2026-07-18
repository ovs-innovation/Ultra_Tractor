'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { ShieldCheck, Mail, AlertCircle, CheckCircle, ArrowLeft } from 'lucide-react';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

export default function AdminForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email) { setError('Please enter your administrator email address.'); return; }
    setSubmitting(true);
    setError('');
    try {
      const res = await fetch(`${API_URL}/auth/forgot-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.message || 'Failed to send reset email.');
      setSuccess(true);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-bg-custom flex items-center justify-center px-4 py-12">
      <div className="bg-white border border-gray-150 rounded-2xl p-8 shadow-sm space-y-6 w-full max-w-md">
        <div className="text-center space-y-2">
          <div className="bg-primary/10 rounded-full p-3.5 w-max mx-auto text-primary border border-primary/10">
            <ShieldCheck className="w-8 h-8" />
          </div>
          <h1 className="text-2xl font-black text-gray-900 tracking-tight leading-none mt-1">ULTRA TRACTOR</h1>
          <p className="text-xs text-gray-400 font-bold uppercase tracking-wider">Admin Password Recovery</p>
        </div>

        {success ? (
          <div className="space-y-4 text-center">
            <div className="bg-green-50 border border-green-200 rounded-xl p-5">
              <CheckCircle className="w-10 h-10 text-green-600 mx-auto mb-2" />
              <p className="text-sm font-extrabold text-green-700">Reset Link Sent!</p>
              <p className="text-xs text-green-600 mt-1 font-semibold">
                If an account exists for <strong>{email}</strong>, a password reset link has been sent. Please check your inbox.
              </p>
            </div>
            <Link href="/login" className="flex items-center justify-center gap-2 text-xs font-bold text-primary hover:underline">
              <ArrowLeft className="w-3.5 h-3.5" /> Back to Admin Login
            </Link>
          </div>
        ) : (
          <>
            <p className="text-xs text-gray-500 font-semibold text-center">
              Enter your administrator email address and we will send you a link to reset your password.
            </p>

            {error && (
              <div className="bg-danger/10 text-danger p-3 rounded-lg flex items-start gap-2 text-xs font-semibold">
                <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4 text-xs font-bold text-gray-500">
              <div className="space-y-1">
                <label className="block">Administrator Email</label>
                <div className="relative text-sm font-normal">
                  <input
                    type="email" required value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="e.g. admin@ultratractor.com"
                    className="w-full border border-gray-200 rounded-lg p-2.5 pl-10 text-gray-800 focus:outline-none focus:border-primary"
                  />
                  <Mail className="w-4 h-4 text-gray-400 absolute left-3 top-3.5" />
                </div>
              </div>
              <button type="submit" disabled={submitting}
                className="w-full bg-primary hover:bg-secondary disabled:opacity-50 text-white font-extrabold py-3.5 rounded-full flex items-center justify-center gap-2 cursor-pointer shadow-md transition-colors text-sm">
                {submitting ? 'Sending Link...' : 'Send Reset Link'}
              </button>
            </form>

            <div className="text-center">
              <Link href="/login" className="flex items-center justify-center gap-1 text-xs font-bold text-gray-500 hover:text-primary transition-colors">
                <ArrowLeft className="w-3.5 h-3.5" /> Back to Login
              </Link>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
