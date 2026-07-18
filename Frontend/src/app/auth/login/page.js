'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Lock, Mail, AlertCircle, LogIn } from 'lucide-react';
import { useAuth } from '../../../context/AuthContext';

export default function LoginPage() {
  const { user, login } = useAuth();
  const router = useRouter();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // If already logged in, redirect to profile
  useEffect(() => {
    if (user) {
      router.push('/profile');
    }
  }, [user, router]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !password) {
      setError('Please fill in both email and password.');
      return;
    }

    setSubmitting(true);
    setError('');

    const res = await login(email, password);
    setSubmitting(false);

    if (res.success) {
      router.push('/profile');
    } else {
      setError(res.message || 'Invalid credentials. Please try again.');
    }
  };

  return (
    <div className="max-w-md mx-auto my-16 px-4">
      <div className="bg-white border border-gray-150 rounded-2xl p-8 shadow-sm space-y-6">
        <div className="text-center">
          <img
            src="/logo_processed.png"
            alt="Ultra Tractor Logo"
            className="h-24 w-auto mx-auto object-contain mb-3"
          />
          <span className="text-[10px] text-accent uppercase font-black tracking-widest block">Access Account</span>
          <h1 className="text-2xl sm:text-3xl font-black text-gray-900 tracking-tight leading-none mt-1">Sign In</h1>
          <p className="text-xs text-gray-400 font-semibold mt-1">
            Login to save tractors to your wishlist and review dealers.
          </p>
        </div>

        {error && (
          <div className="bg-danger/10 text-danger p-3.5 rounded-lg flex items-center gap-2 text-xs font-bold">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4 text-sm">
          <div>
            <label className="block text-xs font-bold text-gray-500 mb-1">Email Address</label>
            <div className="relative">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="e.g. name@example.com"
                className="w-full border border-gray-200 rounded-lg p-2.5 pl-10 text-gray-800 focus:outline-none focus:border-primary"
              />
              <Mail className="w-4 h-4 text-gray-400 absolute left-3 top-3.5" />
            </div>
          </div>

          <div>
            <div className="flex justify-between items-center mb-1">
              <label className="block text-xs font-bold text-gray-500">Password</label>
              <Link href="/auth/forgot-password" className="text-xs text-primary hover:underline">
                Forgot Password?
              </Link>
            </div>
            <div className="relative">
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
            className="w-full bg-primary hover:bg-secondary text-white font-extrabold py-3 rounded-full flex items-center justify-center gap-2 cursor-pointer shadow-md transition-colors"
          >
            {submitting ? 'Authenticating...' : 'Login'}
            <LogIn className="w-4 h-4" />
          </button>
        </form>

        <div className="text-center pt-4 border-t border-gray-50 text-xs text-gray-500">
          New to Ultra Tractor?{' '}
          <Link href="/auth/signup" className="text-primary font-bold hover:underline">
            Create an Account
          </Link>
        </div>
      </div>
    </div>
  );
}
