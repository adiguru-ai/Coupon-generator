'use strict';

'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Tag, User, Lock, Mail, Store, Phone, MapPin, AlignLeft, ArrowRight, Loader2 } from 'lucide-react';

export default function RegisterPage() {
  const router = useRouter();

  const [role, setRole] = useState<'CUSTOMER' | 'MERCHANT'>('CUSTOMER');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  // Business Profile Info (Merchant Only)
  const [businessName, setBusinessName] = useState('');
  const [businessCategory, setBusinessCategory] = useState('RESTAURANT');
  const [businessPhone, setBusinessPhone] = useState('');
  const [businessAddress, setBusinessAddress] = useState('');
  const [businessDescription, setBusinessDescription] = useState('');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!name || !email || !password) {
      setError('Please fill in all core user fields');
      return;
    }

    if (role === 'MERCHANT') {
      if (!businessName || !businessPhone || !businessAddress || !businessDescription) {
        setError('Please fill in all business profile details');
        return;
      }
    }

    setLoading(true);

    try {
      const payload = {
        name,
        email,
        password,
        role,
        ...(role === 'MERCHANT' && {
          businessName,
          businessCategory,
          businessPhone,
          businessAddress,
          businessDescription,
        }),
      };

      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Registration failed');
      }

      // Successful registration
      if (role === 'MERCHANT') {
        router.push('/business/dashboard');
        router.refresh();
      } else {
        router.push('/customer/dashboard');
        router.refresh();
      }
    } catch (err: any) {
      setError(err.message || 'Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-radial from-slate-50 to-slate-100 dark:from-slate-900 dark:to-zinc-950 px-4 py-12 sm:px-6 lg:px-8">
      <div className="w-full max-w-md space-y-6">
        {/* Logo */}
        <div className="flex flex-col items-center text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-500 text-white shadow-lg shadow-indigo-500/20">
            <Tag className="h-6 w-6" />
          </div>
          <h2 className="mt-6 text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            Create an Account
          </h2>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
            Join CouponHub to save money or attract new customers
          </p>
        </div>

        {/* Tab Selector */}
        <div className="flex rounded-xl bg-slate-100 dark:bg-slate-900 p-1 border border-slate-200/50 dark:border-slate-800">
          <button
            type="button"
            onClick={() => {
              setRole('CUSTOMER');
              setError('');
            }}
            className={`flex flex-1 items-center justify-center rounded-lg py-2.5 text-sm font-semibold transition-all ${
              role === 'CUSTOMER'
                ? 'bg-white dark:bg-slate-800 text-indigo-600 dark:text-indigo-400 shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
            }`}
          >
            <User className="mr-2 h-4 w-4" /> Customer
          </button>
          <button
            type="button"
            onClick={() => {
              setRole('MERCHANT');
              setError('');
            }}
            className={`flex flex-1 items-center justify-center rounded-lg py-2.5 text-sm font-semibold transition-all ${
              role === 'MERCHANT'
                ? 'bg-white dark:bg-slate-800 text-indigo-600 dark:text-indigo-400 shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
            }`}
          >
            <Store className="mr-2 h-4 w-4" /> Business Owner
          </button>
        </div>

        {/* Card wrapper */}
        <div className="bg-white dark:bg-slate-900 shadow-xl rounded-2xl p-8 border border-slate-100 dark:border-slate-800">
          {error && (
            <div className="mb-6 rounded-lg bg-rose-50 dark:bg-rose-950/20 border border-rose-200 dark:border-rose-800 p-4 text-sm text-rose-600 dark:text-rose-400">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Core User Fields */}
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">Your Full Name</label>
              <div className="relative mt-1">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">
                  <User className="h-5 w-5" />
                </span>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="block w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 py-3 pl-10 pr-3 text-sm placeholder-slate-400 focus:border-indigo-500 focus:bg-white focus:outline-hidden dark:focus:bg-slate-950 focus:ring-4 focus:ring-indigo-500/10 text-slate-950 dark:text-white"
                  placeholder="John Doe"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">Email Address</label>
              <div className="relative mt-1">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">
                  <Mail className="h-5 w-5" />
                </span>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="block w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 py-3 pl-10 pr-3 text-sm placeholder-slate-400 focus:border-indigo-500 focus:bg-white focus:outline-hidden dark:focus:bg-slate-950 focus:ring-4 focus:ring-indigo-500/10 text-slate-950 dark:text-white"
                  placeholder="john@example.com"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">Password</label>
              <div className="relative mt-1">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">
                  <Lock className="h-5 w-5" />
                </span>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="block w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 py-3 pl-10 pr-3 text-sm placeholder-slate-400 focus:border-indigo-500 focus:bg-white focus:outline-hidden dark:focus:bg-slate-950 focus:ring-4 focus:ring-indigo-500/10 text-slate-950 dark:text-white"
                  placeholder="••••••••"
                  required
                />
              </div>
            </div>

            {/* Merchant-Only Fields */}
            {role === 'MERCHANT' && (
              <div className="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-4">
                <h3 className="text-md font-bold text-indigo-600 dark:text-indigo-400 mb-2">Business Profile Details</h3>

                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">Business Name</label>
                  <div className="relative mt-1">
                    <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">
                      <Store className="h-5 w-5" />
                    </span>
                    <input
                      type="text"
                      value={businessName}
                      onChange={(e) => setBusinessName(e.target.value)}
                      className="block w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 py-3 pl-10 pr-3 text-sm placeholder-slate-400 focus:border-indigo-500 focus:bg-white focus:outline-hidden dark:focus:bg-slate-950 focus:ring-4 focus:ring-indigo-500/10 text-slate-950 dark:text-white"
                      placeholder="e.g. Gourmet Bistro & Cafe"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">Category</label>
                  <select
                    value={businessCategory}
                    onChange={(e) => setBusinessCategory(e.target.value)}
                    className="mt-1 block w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 py-3 px-3 text-sm focus:border-indigo-500 focus:outline-hidden focus:ring-4 focus:ring-indigo-500/10 text-slate-950 dark:text-white"
                  >
                    <option value="RESTAURANT">Restaurant & Cafe</option>
                    <option value="SALON">Salon</option>
                    <option value="GYM">Gym & Fitness</option>
                    <option value="SPA">Spa & Wellness</option>
                    <option value="GAMING">Gaming Center</option>
                    <option value="RETAIL">Shopping & Retail</option>
                    <option value="OTHER">Other Services</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">Business Phone</label>
                  <div className="relative mt-1">
                    <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">
                      <Phone className="h-5 w-5" />
                    </span>
                    <input
                      type="text"
                      value={businessPhone}
                      onChange={(e) => setBusinessPhone(e.target.value)}
                      className="block w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 py-3 pl-10 pr-3 text-sm placeholder-slate-400 focus:border-indigo-500 focus:bg-white focus:outline-hidden dark:focus:bg-slate-950 focus:ring-4 focus:ring-indigo-500/10 text-slate-950 dark:text-white"
                      placeholder="+91 99999 99999"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">Business Address</label>
                  <div className="relative mt-1">
                    <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">
                      <MapPin className="h-5 w-5" />
                    </span>
                    <input
                      type="text"
                      value={businessAddress}
                      onChange={(e) => setBusinessAddress(e.target.value)}
                      className="block w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 py-3 pl-10 pr-3 text-sm placeholder-slate-400 focus:border-indigo-500 focus:bg-white focus:outline-hidden dark:focus:bg-slate-950 focus:ring-4 focus:ring-indigo-500/10 text-slate-950 dark:text-white"
                      placeholder="Full street address, building, city"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">Description</label>
                  <div className="relative mt-1">
                    <span className="absolute inset-y-0 left-0 pl-3 pt-3 text-slate-400">
                      <AlignLeft className="h-5 w-5" />
                    </span>
                    <textarea
                      value={businessDescription}
                      onChange={(e) => setBusinessDescription(e.target.value)}
                      rows={3}
                      className="block w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 py-3 pl-10 pr-3 text-sm placeholder-slate-400 focus:border-indigo-500 focus:bg-white focus:outline-hidden dark:focus:bg-slate-950 focus:ring-4 focus:ring-indigo-500/10 text-slate-950 dark:text-white"
                      placeholder="Describe what your business offers..."
                      required
                    />
                  </div>
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center rounded-xl bg-indigo-600 hover:bg-indigo-500 dark:bg-indigo-500 dark:hover:bg-indigo-600 px-4 py-3 text-sm font-semibold text-white shadow-md shadow-indigo-500/10 hover:shadow-indigo-500/20 active:scale-98 transition-all disabled:opacity-50 disabled:pointer-events-none"
            >
              {loading ? (
                <Loader2 className="h-5 w-5 animate-spin" />
              ) : (
                <>
                  Register Now <ArrowRight className="ml-2 h-4 w-4" />
                </>
              )}
            </button>
          </form>

          <div className="mt-6 text-center">
            <p className="text-sm text-slate-600 dark:text-slate-400">
              Already have an account?{' '}
              <Link href="/login" className="font-semibold text-indigo-600 dark:text-indigo-400 hover:underline">
                Sign In
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
