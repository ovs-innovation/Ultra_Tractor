'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { ShieldCheck, Lock, AlertCircle, CheckCircle, Eye, EyeOff } from 'lucide-react';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

function ResetPasswordForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get('token');

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    if (!token) {
      setError('Invalid or missing reset token. Please request a new password reset link.');
    }
  }, [token]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (password.length < 6) { setError('Password must be at least 6 characters long.'); return; }
    if (password !== confirmPassword) { setError('Passwords do not match.'); return; }
    setSubmitting(true);
    setError('');
    try {
      const res = await fetch(`${API_URL}/auth/reset-password/${token}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.message || 'Failed to reset password.');
      setSuccess(true);
      setTimeout(() => router.push('/login'), 3000);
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
          <p className="text-xs text-gray-400 font-bold uppercase tracking-wider">Set New Admin Password</p>
        </div>

        {success ? (
          <div className="text-center space-y-4">
            <div className="bg-green-50 border border-green-200 rounded-xl p-5">
              <CheckCircle className="w-10 h-10 text-green-600 mx-auto mb-2" />
              <p className="text-sm font-extrabold text-green-700">Password Reset Successful!</p>
              <p className="text-xs text-green-600 mt-1 font-semibold">
                Your password has been updated. Redirecting to login...
              </p>
            </div>
          </div>
        ) : (
          <>
            {error && (
              <div className="bg-danger/10 text-danger p-3 rounded-lg flex items-start gap-2 text-xs font-semibold">
                <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4 text-xs font-bold text-gray-500">
              <div className="space-y-1">
                <label className="block">New Password</label>
                <div className="relative text-sm font-normal">
                  <input
                    type={showPassword ? 'text' : 'password'} required
                    value={password} onChange={(e) => setPassword(e.target.value)}
                    placeholder="Min. 6 characters"
                    className="w-full border border-gray-200 rounded-lg p-2.5 pl-10 pr-10 text-gray-800 focus:outline-none focus:border-primary"
                  />
                  <Lock className="w-4 h-4 text-gray-400 absolute left-3 top-3.5" />
                  <button type="button" onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-3.5 text-gray-400 hover:text-gray-600 cursor-pointer">
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div className="space-y-1">
                <label className="block">Confirm New Password</label>
                <div className="relative text-sm font-normal">
                  <input
                    type={showPassword ? 'text' : 'password'} required
                    value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Re-enter password"
                    className="w-full border border-gray-200 rounded-lg p-2.5 pl-10 text-gray-800 focus:outline-none focus:border-primary"
                  />
                  <Lock className="w-4 h-4 text-gray-400 absolute left-3 top-3.5" />
                </div>
              </div>

              <button type="submit" disabled={submitting || !token}
                className="w-full bg-primary hover:bg-secondary disabled:opacity-50 text-white font-extrabold py-3.5 rounded-full flex items-center justify-center gap-2 cursor-pointer shadow-md transition-colors text-sm">
                {submitting ? 'Updating Password...' : 'Reset Password'}
              </button>
            </form>

            <div className="text-center">
              <Link href="/login" className="text-xs font-bold text-gray-500 hover:text-primary transition-colors">
                Back to Login
              </Link>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export default function AdminResetPasswordPage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center text-sm font-bold text-gray-500">Loading...</div>}>
      <ResetPasswordForm />
    </Suspense>
  );
}
