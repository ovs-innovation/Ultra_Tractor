'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { ShieldCheck, Mail, Lock, AlertCircle, LogIn } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export default function AdminLoginPage() {
  const { adminUser, login } = useAuth();
  const router = useRouter();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (adminUser) {
      router.push('/dashboard');
    }
  }, [adminUser, router]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !password) {
      setError('Please provide email and password.');
      return;
    }

    setSubmitting(true);
    setError('');

    const res = await login(email, password);
    setSubmitting(false);

    if (res.success) {
      router.push('/dashboard');
    } else {
      setError(res.message || 'Invalid administrator credentials.');
    }
  };

  return (
    <div className="min-h-screen bg-bg-custom flex items-center justify-center px-4 py-12">
      <div className="bg-white border border-gray-150 rounded-2xl p-8 shadow-sm space-y-6 w-full max-w-md">
        
        <div className="text-center space-y-2">
          <img
            src="/logo_processed.png"
            alt="Ultra Tractor Logo"
            className="h-32 w-auto mx-auto object-contain mb-2"
          />
          <h1 className="text-xl font-black text-gray-900 tracking-tight leading-none mt-1">
            ULTRA TRACTOR
          </h1>
          <p className="text-xs text-gray-400 font-bold uppercase tracking-wider">
            Admin Console Portal
          </p>
        </div>

        {error && (
          <div className="bg-danger/10 text-danger p-3 rounded-lg flex items-start gap-2 text-xs font-semibold leading-normal">
            <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4 text-xs font-bold text-gray-500">
          <div className="space-y-1">
            <label className="block">Administrator Email</label>
            <div className="relative text-sm font-normal">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="e.g. superadmin@ultratractor.com"
                className="w-full border border-gray-200 rounded-lg p-2.5 pl-10 text-gray-800 focus:outline-none focus:border-primary"
              />
              <Mail className="w-4 h-4 text-gray-400 absolute left-3 top-3.5" />
            </div>
          </div>

          <div className="space-y-1">
            <label className="block">Password</label>
            <div className="relative text-sm font-normal">
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••"
                className="w-full border border-gray-200 rounded-lg p-2.5 pl-10 text-gray-800 focus:outline-none focus:border-primary"
              />
              <Lock className="w-4 h-4 text-gray-400 absolute left-3 top-3.5" />
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full bg-primary hover:bg-secondary disabled:opacity-50 text-white font-extrabold py-3.5 rounded-full flex items-center justify-center gap-2 cursor-pointer shadow-md transition-colors text-sm"
          >
            {submitting ? 'Verifying access...' : 'Secure Login'}
            <LogIn className="w-4 h-4" />
          </button>
          <div className="text-center">
            <Link href="/forgot-password" className="text-xs text-gray-400 font-semibold hover:text-primary transition-colors">
              Forgot your password?
            </Link>
          </div>
        </form>

        <div className="text-center pt-2 text-[10px] text-gray-400 font-semibold leading-normal">
          * Unauthorized access attempts are monitored and logged to the central database.
        </div>

      </div>
    </div>
  );
}
