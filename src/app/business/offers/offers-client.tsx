'use strict';

'use client';

import React, { useState } from 'react';
import { Tag, Calendar, Plus, X, ListPlus, ArrowRight, Loader2, Sparkles } from 'lucide-react';
import { useRouter } from 'next/navigation';

export interface Offer {
  id: string;
  title: string;
  description: string;
  originalPrice: number;
  discountedPrice: number;
  savingsAmount: number;
  imageUrl: string | null;
  category: string;
  active: boolean;
  terms: string;
  expirationDate: Date | string;
}

interface OffersClientProps {
  offers: Offer[];
}

export default function OffersClient({ offers }: OffersClientProps) {
  const router = useRouter();
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Form State
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [originalPrice, setOriginalPrice] = useState('');
  const [discountedPrice, setDiscountedPrice] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [category, setCategory] = useState('RESTAURANT');
  const [terms, setTerms] = useState('');
  const [expirationDate, setExpirationDate] = useState('');

  // Execution State
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleCreateOffer = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!title || !description || !originalPrice || !discountedPrice || !category || !terms || !expirationDate) {
      setError('Please fill out all required fields');
      return;
    }

    const orig = parseFloat(originalPrice);
    const disc = parseFloat(discountedPrice);

    if (isNaN(orig) || isNaN(disc) || orig <= 0 || disc <= 0) {
      setError('Prices must be valid positive numbers');
      return;
    }

    if (disc >= orig) {
      setError('Discounted price must be less than the original price to generate customer savings');
      return;
    }

    if (new Date(expirationDate) < new Date()) {
      setError('Expiration date must be in the future');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const res = await fetch('/api/offers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title,
          description,
          originalPrice: orig,
          discountedPrice: disc,
          imageUrl,
          category,
          terms,
          expirationDate,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Failed to create offer');
      }

      // Successful - reset form and close
      setTitle('');
      setDescription('');
      setOriginalPrice('');
      setDiscountedPrice('');
      setImageUrl('');
      setTerms('');
      setExpirationDate('');
      setIsModalOpen(false);

      // Reload Server Components
      router.refresh();
    } catch (err: any) {
      setError(err.message || 'Error occurred while saving offer');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-100 dark:border-slate-800">
        <div className="space-y-1 text-center sm:text-left">
          <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white flex items-center justify-center sm:justify-start gap-2">
            <ListPlus className="h-6 w-6 text-indigo-500" /> Offers Management
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Publish discounted vouchers to acquire new customers
          </p>
        </div>
        <button
          onClick={() => {
            setIsModalOpen(true);
            setError('');
          }}
          className="flex items-center gap-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 dark:bg-indigo-500 dark:hover:bg-indigo-600 px-4 py-2.5 text-xs font-bold text-white shadow-md shadow-indigo-500/10 transition-all hover:scale-102 active:scale-98"
        >
          <Plus className="h-4.5 w-4.5" /> Create New Offer
        </button>
      </div>

      {/* Catalog Grid */}
      {offers.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {offers.map((offer) => {
            const discount = Math.round(((offer.originalPrice - offer.discountedPrice) / offer.originalPrice) * 100);
            return (
              <div
                key={offer.id}
                className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800/80 rounded-2xl overflow-hidden shadow-xs flex flex-col justify-between"
              >
                {/* Visual Header */}
                <div className="relative h-40 bg-slate-100 dark:bg-slate-950">
                  {offer.imageUrl ? (
                    <img src={offer.imageUrl} alt={offer.title} className="h-full w-full object-cover" />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-slate-400">
                      <Tag className="h-10 w-10" />
                    </div>
                  )}
                  <span className="absolute top-3 right-3 px-2 py-0.5 rounded-md bg-rose-500 text-xxs font-extrabold text-white">
                    {discount}% OFF
                  </span>
                  <span className="absolute bottom-3 left-3 px-2 py-0.5 rounded-md bg-slate-950/70 text-xxs font-bold text-slate-200">
                    {offer.category}
                  </span>
                </div>

                {/* Offer Details */}
                <div className="p-5 space-y-3 flex-1 flex flex-col justify-between">
                  <div className="space-y-1">
                    <h3 className="text-base font-bold text-slate-850 dark:text-white line-clamp-1">
                      {offer.title}
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2">
                      {offer.description}
                    </p>
                  </div>

                  <div className="pt-4 border-t border-slate-100 dark:border-slate-850 space-y-2 mt-4">
                    <div className="flex justify-between items-baseline">
                      <span className="text-xs font-semibold text-slate-400">Pricing structure:</span>
                      <div className="flex items-baseline gap-1">
                        <span className="text-base font-extrabold text-slate-900 dark:text-white">₹{offer.discountedPrice}</span>
                        <span className="text-xs text-slate-400 line-through">₹{offer.originalPrice}</span>
                      </div>
                    </div>
                    <div className="flex justify-between text-xs">
                      <span className="text-slate-400">Expiration:</span>
                      <span className="font-semibold text-slate-700 dark:text-slate-350">
                        {new Date(offer.expirationDate).toLocaleDateString('en-IN', {
                          day: 'numeric',
                          month: 'short',
                          year: 'numeric',
                        })}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center text-center p-16 rounded-2xl border border-dashed border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-3">
          <ListPlus className="h-12 w-12 text-slate-300 dark:text-slate-700" />
          <h3 className="text-lg font-bold text-slate-900 dark:text-white">Catalog is empty</h3>
          <p className="text-sm text-slate-500 dark:text-slate-400 max-w-xs">
            Create your first offer to display vouchers in the customer discovery feed.
          </p>
        </div>
      )}

      {/* Creation Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 animate-fade-in">
          <div className="w-full max-w-lg bg-white dark:bg-slate-900 rounded-2xl shadow-2xl overflow-hidden border border-slate-100 dark:border-slate-800">
            {/* Modal Header */}
            <div className="flex justify-between items-center px-6 py-4 border-b border-slate-100 dark:border-slate-850">
              <div className="flex items-center gap-2">
                <div className="p-2 rounded-lg bg-indigo-50 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400">
                  <ListPlus className="h-5 w-5" />
                </div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white">Create Discount Offer</h3>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 transition-all"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Modal Form */}
            <form onSubmit={handleCreateOffer} className="p-6 space-y-4 max-h-[75vh] overflow-y-auto">
              {error && (
                <div className="p-3 rounded-lg bg-rose-50 dark:bg-rose-950/20 border border-rose-200 dark:border-rose-800 text-xs text-rose-600 dark:text-rose-400">
                  {error}
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400">Offer Title</label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="mt-1 block w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 py-2.5 px-3 text-sm text-slate-900 dark:text-white focus:border-indigo-500 focus:outline-hidden"
                  placeholder="e.g. ₹1000 Dinner Dining Voucher"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400">Short Description</label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  rows={2}
                  className="mt-1 block w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 py-2.5 px-3 text-sm text-slate-900 dark:text-white focus:border-indigo-500 focus:outline-hidden"
                  placeholder="Summarize what items or services are included in this voucher..."
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400">Original Price (₹)</label>
                  <input
                    type="number"
                    value={originalPrice}
                    onChange={(e) => setOriginalPrice(e.target.value)}
                    className="mt-1 block w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 py-2.5 px-3 text-sm text-slate-900 dark:text-white focus:border-indigo-500 focus:outline-hidden"
                    placeholder="1000"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400">Discounted Price (₹)</label>
                  <input
                    type="number"
                    value={discountedPrice}
                    onChange={(e) => setDiscountedPrice(e.target.value)}
                    className="mt-1 block w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 py-2.5 px-3 text-sm text-slate-900 dark:text-white focus:border-indigo-500 focus:outline-hidden"
                    placeholder="699"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400">Category</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="mt-1 block w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 py-2.5 px-3 text-sm text-slate-900 dark:text-white focus:border-indigo-500 focus:outline-hidden"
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
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400">Expiration Date</label>
                  <input
                    type="date"
                    value={expirationDate}
                    onChange={(e) => setExpirationDate(e.target.value)}
                    className="mt-1 block w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 py-2.5 px-3 text-sm text-slate-900 dark:text-white focus:border-indigo-500 focus:outline-hidden"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400">Image URL (Optional)</label>
                <input
                  type="url"
                  value={imageUrl}
                  onChange={(e) => setImageUrl(e.target.value)}
                  className="mt-1 block w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 py-2.5 px-3 text-sm text-slate-900 dark:text-white focus:border-indigo-500 focus:outline-hidden"
                  placeholder="https://images.unsplash.com/photo-..."
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400">Guidelines & Guidelines (One per line)</label>
                <textarea
                  value={terms}
                  onChange={(e) => setTerms(e.target.value)}
                  rows={3}
                  className="mt-1 block w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 py-2.5 px-3 text-sm text-slate-900 dark:text-white focus:border-indigo-500 focus:outline-hidden"
                  placeholder="Valid on dine-in only&#10;Cannot be combined with other offers&#10;Prior booking is mandatory"
                  required
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full flex items-center justify-center gap-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 dark:bg-indigo-50 dark:hover:bg-indigo-100 dark:text-slate-950 px-4 py-3 text-sm font-bold text-white shadow-lg shadow-indigo-500/10 transition-all hover:scale-102 active:scale-98 disabled:opacity-50"
              >
                {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : <>Publish Offer <ArrowRight className="h-4 w-4" /></>}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
