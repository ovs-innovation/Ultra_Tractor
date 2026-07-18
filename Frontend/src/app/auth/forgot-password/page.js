'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Mail, Key, Lock, AlertCircle, CheckCircle, ArrowRight } from 'lucide-react';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [step, setStep] = useState(1); // 1 = request, 2 = reset form
  
  const [resetCode, setResetCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleRequestCode = async (e) => {
    e.preventDefault();
    if (!email) return;

    setSubmitting(true);
    setError('');
    try {
      const res = await fetch(`${API_URL}/auth/forgot-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Forgot password request failed');

      // Setup mock code and alert
      setSuccess(`Reset instructions sent. Your mock OTP code is: ${data.data.resetCode}`);
      setStep(2);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    if (!resetCode || !newPassword || !confirmPassword) return;

    if (newPassword !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setSubmitting(true);
    setError('');
    try {
      const res = await fetch(`${API_URL}/auth/reset-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, resetCode, newPassword }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Reset password failed');

      setSuccess('Your password has been reset successfully. You can now login.');
      setStep(3);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-md mx-auto my-16 px-4">
      <div className="bg-white border border-gray-150 rounded-2xl p-8 shadow-sm space-y-6">
        <div className="text-center">
          <span className="text-[10px] text-accent uppercase font-black tracking-widest block">Security</span>
          <h1 className="text-2xl sm:text-3xl font-black text-gray-900 tracking-tight leading-none mt-1">Reset Password</h1>
          <p className="text-xs text-gray-400 font-semibold mt-1">
            Follow the prompts to configure a new account password.
          </p>
        </div>

        {error && (
          <div className="bg-danger/10 text-danger p-3.5 rounded-lg flex items-center gap-2 text-xs font-bold">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {step === 1 && (
          <form onSubmit={handleRequestCode} className="space-y-4 text-sm">
            <div>
              <label className="block text-xs font-bold text-gray-500 mb-1">Your Registered Email</label>
              <div className="relative">
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="gurpreet@example.com"
                  className="w-full border border-gray-200 rounded-lg p-2.5 pl-10 text-gray-800 focus:outline-none focus:border-primary"
                />
                <Mail className="w-4 h-4 text-gray-400 absolute left-3 top-3.5" />
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full bg-primary hover:bg-secondary text-white font-extrabold py-3 rounded-full flex items-center justify-center gap-2 cursor-pointer shadow-md transition-colors"
            >
              {submitting ? 'Sending Request...' : 'Get Reset Code'}
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>
        )}

        {step === 2 && (
          <form onSubmit={handleResetPassword} className="space-y-4 text-sm">
            {success && (
              <div className="bg-success/10 text-success p-3 rounded-lg flex items-start gap-2 text-[11px] leading-normal font-bold">
                <CheckCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
                <span>{success}</span>
              </div>
            )}

            <div>
              <label className="block text-xs font-bold text-gray-500 mb-1">Reset Code (OTP) *</label>
              <div className="relative">
                <input
                  type="text"
                  required
                  value={resetCode}
                  onChange={(e) => setResetCode(e.target.value)}
                  placeholder="Enter 6-digit code"
                  className="w-full border border-gray-200 rounded-lg p-2.5 pl-10 text-gray-800 focus:outline-none focus:border-primary"
                />
                <Key className="w-4 h-4 text-gray-400 absolute left-3 top-3.5" />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-500 mb-1">New Password *</label>
              <div className="relative">
                <input
                  type="password"
                  required
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Enter new password"
                  className="w-full border border-gray-200 rounded-lg p-2.5 pl-10 text-gray-800 focus:outline-none focus:border-primary"
                />
                <Lock className="w-4 h-4 text-gray-400 absolute left-3 top-3.5" />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-500 mb-1">Confirm New Password *</label>
              <div className="relative">
                <input
                  type="password"
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Confirm new password"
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
              {submitting ? 'Resetting Password...' : 'Save New Password'}
            </button>
          </form>
        )}

        {step === 3 && (
          <div className="space-y-4 text-center">
            <div className="bg-success/10 text-success p-4 rounded-xl flex items-center justify-center gap-2 text-xs font-bold">
              <CheckCircle className="w-5 h-5" />
              <span>Password updated successfully!</span>
            </div>
            <Link
              href="/auth/login"
              className="w-full bg-primary hover:bg-secondary text-white font-extrabold py-3 rounded-full flex items-center justify-center gap-2 cursor-pointer shadow-md transition-colors text-sm"
            >
              Go to Login
            </Link>
          </div>
        )}

        <div className="text-center pt-4 border-t border-gray-50 text-xs text-gray-500">
          Remembered password?{' '}
          <Link href="/auth/login" className="text-primary font-bold hover:underline">
            Login here
          </Link>
        </div>
      </div>
    </div>
  );
}
