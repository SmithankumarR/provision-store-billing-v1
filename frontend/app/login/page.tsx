'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ShoppingCart, Lock, Sparkles, AlertCircle } from 'lucide-react';

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('owner@store.com');
  const [password, setPassword] = useState('password123');
  const [error, setError] = useState<string | null>(null);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!email || !password) {
      setError('Please enter both email and password.');
      return;
    }

    // Authenticated session state
    const userName = email.split('@')[0] || 'Store Owner';
    const userSession = {
      email,
      name: userName.charAt(0).toUpperCase() + userName.slice(1),
      role: 'Owner',
    };

    localStorage.setItem('posAuthState', JSON.stringify({ isAuthenticated: true, user: userSession }));
    router.push('/pos');
  };

  const handleQuickSkip = () => {
    const userSession = {
      email: 'owner@store.com',
      name: 'Store Owner',
      role: 'Owner',
    };
    localStorage.setItem('posAuthState', JSON.stringify({ isAuthenticated: true, user: userSession }));
    router.push('/pos');
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center p-4 bg-gradient-to-br from-[#0b0f19] via-[#1b4332] to-[#0b0f19]">
      <div className="w-full max-w-md bg-white rounded-3xl p-8 md:p-10 shadow-2xl border border-slate-100/10 flex flex-col animate-in fade-in duration-300">
        
        {/* Brand Logo & Title */}
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-emerald-100 text-emerald-800 rounded-full flex items-center justify-center mx-auto mb-4 shadow-inner">
            <ShoppingCart className="w-8 h-8" />
          </div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">Provision Store POS</h1>
          <p className="text-xs text-slate-500 font-medium mt-1">Next.js 15 & React 19 Store Billing Portal</p>
        </div>

        {/* Error Alert */}
        {error && (
          <div className="mb-6 p-3.5 bg-red-50 border border-red-200 rounded-xl text-xs font-semibold text-red-700 flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 text-red-600" />
            <span>{error}</span>
          </div>
        )}

        {/* Login Form */}
        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Email or Phone Number *
            </label>
            <input
              type="text"
              value={email}
              onChange={(e) => { setEmail(e.target.value); setError(null); }}
              placeholder="e.g. owner@store.com"
              className="w-full h-12 px-4 rounded-xl border border-slate-300 text-slate-900 text-sm font-sans focus:outline-none focus:border-emerald-700 focus:ring-4 focus:ring-emerald-700/15 transition-all"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Password *
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => { setPassword(e.target.value); setError(null); }}
              placeholder="Enter password"
              className="w-full h-12 px-4 rounded-xl border border-slate-300 text-slate-900 text-sm font-sans focus:outline-none focus:border-emerald-700 focus:ring-4 focus:ring-emerald-700/15 transition-all"
              required
            />
          </div>

          <button
            type="submit"
            className="w-full h-12 mt-2 bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-bold rounded-xl shadow-lg shadow-emerald-700/20 flex items-center justify-center gap-2 transition-all active:scale-[0.98]"
          >
            <Lock className="w-4 h-4" />
            Unlock Billing Counter
          </button>

          <button
            type="button"
            onClick={handleQuickSkip}
            className="w-full h-11 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-xl flex items-center justify-center gap-2 transition-all"
          >
            <Sparkles className="w-4 h-4 text-emerald-600" />
            Direct POS Counter Access
          </button>
        </form>

        {/* Card Footer */}
        <div className="mt-8 text-center text-[11px] text-slate-400 font-medium">
          Provision Store POS v2.0 • Next.js 15 & Supabase
        </div>
      </div>
    </div>
  );
}
