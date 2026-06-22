'use strict';

'use client';

import React, { useState } from 'react';
import OfferCard, { OfferWithBusiness } from '@/components/offer-card';
import { Tag, Compass, CreditCard, X, ShieldCheck, Sparkles, CheckCircle, ArrowRight, Loader2, Search } from 'lucide-react';
import Link from 'next/link';
import confetti from 'canvas-confetti';

interface CustomerDashboardClientProps {
  offers: OfferWithBusiness[];
  user: {
    name: string;
    email: string;
    role: string;
  };
}

export default function CustomerDashboardClient({ offers, user }: CustomerDashboardClientProps) {
  const [selectedOffer, setSelectedOffer] = useState<OfferWithBusiness | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');

  // Checkout Form State
  const [cardName, setCardName] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvv, setCardCvv] = useState('');

  // Execution States
  const [checkoutStep, setCheckoutStep] = useState<'IDLE' | 'PROCESSING' | 'SUCCESS'>('IDLE');
  const [loadingText, setLoadingText] = useState('Securing transaction...');
  const [error, setError] = useState('');

  // Categories
  const categories = [
    { value: '', label: 'All Deals' },
    { value: 'RESTAURANT', label: 'Restaurants' },
    { value: 'SPA', label: 'Spas & Wellness' },
    { value: 'SALON', label: 'Salons' },
    { value: 'GYM', label: 'Gyms & Fitness' },
    { value: 'GAMING', label: 'Gaming Centers' },
    { value: 'RETAIL', label: 'Retail & Shopping' },
  ];

  // Filters logic
  const filteredOffers = offers.filter((offer) => {
    const matchesCategory = selectedCategory ? offer.category === selectedCategory : true;
    const matchesSearch = searchQuery
      ? offer.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        offer.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        offer.business.name.toLowerCase().includes(searchQuery.toLowerCase())
      : true;
    return matchesCategory && matchesSearch;
  });

  // Card Number Auto-Formatter
  const handleCardNumberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.replace(/\s+/g, '').replace(/[^0-9]/gi, '');
    const matches = value.match(/\d{4,16}/g);
    const match = (matches && matches[0]) || '';
    const parts = [];

    for (let i = 0, len = match.length; i < len; i += 4) {
      parts.push(match.substring(i, i + 4));
    }

    if (parts.length > 0) {
      setCardNumber(parts.join(' '));
    } else {
      setCardNumber(value);
    }
  };

  // Card Expiration Auto-Formatter
  const handleExpiryChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.replace(/[^0-9]/g, '');
    if (value.length <= 2) {
      setCardExpiry(value);
    } else {
      setCardExpiry(`${value.slice(0, 2)}/${value.slice(2, 4)}`);
    }
  };

  const openCheckout = (offer: OfferWithBusiness) => {
    setSelectedOffer(offer);
    setQuantity(1);
    setError('');
    setCheckoutStep('IDLE');
    // Clear inputs
    setCardName('');
    setCardNumber('');
    setCardExpiry('');
    setCardCvv('');
  };

  const handleCheckoutSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedOffer) return;

    if (!cardName || cardNumber.length < 15 || cardExpiry.length < 5 || cardCvv.length < 3) {
      setError('Please fill out all billing information correctly');
      return;
    }

    setError('');
    setCheckoutStep('PROCESSING');

    // Simulate Processing
    setLoadingText('Securing connection...');
    await new Promise((r) => setTimeout(r, 800));

    setLoadingText('Authorizing payment with bank...');
    await new Promise((r) => setTimeout(r, 800));

    setLoadingText('Minting secure voucher codes...');

    try {
      const res = await fetch('/api/purchases', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          offerId: selectedOffer.id,
          quantity,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Checkout failed');
      }

      setCheckoutStep('SUCCESS');
      // Fire confetti
      confetti({
        particleCount: 120,
        spread: 80,
        origin: { y: 0.6 },
      });
    } catch (err: any) {
      setError(err.message || 'Payment simulation failed. Please try again.');
      setCheckoutStep('IDLE');
    }
  };

  return (
    <div className="space-y-8">
      {/* Welcome & Filter Bar */}
      <div className="flex flex-col md:flex-row items-center justify-between gap-4 bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-xs">
        <div className="space-y-1 text-center md:text-left">
          <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white">
            Hello, {user.name}!
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Browse, purchase, and redeem coupons instantly
          </p>
        </div>

        {/* Search */}
        <div className="relative w-full md:w-80">
          <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">
            <Search className="h-4 w-4" />
          </span>
          <input
            type="text"
            placeholder="Search deals, cafes, salons..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="block w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 py-2.5 pl-9 pr-3 text-sm focus:border-indigo-500 focus:bg-white dark:focus:bg-slate-950 focus:outline-hidden focus:ring-4 focus:ring-indigo-500/10 text-slate-900 dark:text-white"
          />
        </div>
      </div>

      {/* Category Horizontal Filter */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
        {categories.map((cat) => (
          <button
            key={cat.value}
            onClick={() => setSelectedCategory(cat.value)}
            className={`px-4.5 py-2.5 rounded-xl text-xs font-bold transition-all border shrink-0 ${
              selectedCategory === cat.value
                ? 'bg-indigo-600 border-indigo-600 text-white shadow-sm'
                : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:border-slate-300 dark:hover:border-slate-700'
            }`}
          >
            {cat.label}
          </button>
        ))}
      </div>

      {/* Grid of Offers */}
      {filteredOffers.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredOffers.map((offer) => (
            <OfferCard
              key={offer.id}
              offer={offer}
              isLoggedIn={true}
              onBuyClick={openCheckout}
            />
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center text-center p-16 rounded-2xl border border-dashed border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-4">
          <Compass className="h-12 w-12 text-slate-400 dark:text-slate-600 animate-spin-slow" />
          <h3 className="text-lg font-bold text-slate-900 dark:text-white">No active deals match filter</h3>
          <p className="text-sm text-slate-500 dark:text-slate-400 max-w-xs">
            Try searching for another keyword or select a different category.
          </p>
        </div>
      )}

      {/* Checkout Modal */}
      {selectedOffer && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 animate-fade-in">
          <div className="w-full max-w-xl bg-white dark:bg-slate-900 rounded-2xl shadow-2xl overflow-hidden border border-slate-100 dark:border-slate-800 transform scale-100 transition-all duration-300">
            {/* Modal Header */}
            <div className="flex justify-between items-center px-6 py-4 border-b border-slate-100 dark:border-slate-800/80 bg-slate-55/30 dark:bg-slate-950/20">
              <div className="flex items-center gap-2">
                <div className="p-2 rounded-lg bg-indigo-50 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400">
                  <CreditCard className="h-5 w-5" />
                </div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white">Secure Checkout</h3>
              </div>
              <button
                onClick={() => setSelectedOffer(null)}
                className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 transition-all"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Modal Body */}
            {checkoutStep === 'IDLE' && (
              <form onSubmit={handleCheckoutSubmit} className="p-6 space-y-6">
                {error && (
                  <div className="p-3 rounded-lg bg-rose-50 dark:bg-rose-950/20 border border-rose-200 dark:border-rose-800 text-xs text-rose-600 dark:text-rose-400">
                    {error}
                  </div>
                )}

                {/* Offer Summary */}
                <div className="bg-slate-50 dark:bg-slate-950 p-4 rounded-xl space-y-2">
                  <div className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase">Selected Deal</div>
                  <div className="text-base font-bold text-slate-900 dark:text-white">{selectedOffer.title}</div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">{selectedOffer.business.name}</div>
                  <div className="flex justify-between items-center pt-2">
                    <span className="text-sm font-semibold text-slate-700 dark:text-slate-300">Voucher Price:</span>
                    <span className="text-base font-black text-slate-900 dark:text-white">₹{selectedOffer.discountedPrice}</span>
                  </div>
                </div>

                {/* Quantity and Calculator */}
                <div className="flex items-center justify-between">
                  <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Voucher Quantity</label>
                  <div className="flex items-center border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
                    <button
                      type="button"
                      onClick={() => setQuantity(Math.max(1, quantity - 1))}
                      className="px-3.5 py-1.5 bg-slate-50 dark:bg-slate-950 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-900 font-bold transition-all"
                    >
                      -
                    </button>
                    <span className="px-5 py-1.5 font-bold text-slate-800 dark:text-slate-200">{quantity}</span>
                    <button
                      type="button"
                      onClick={() => setQuantity(quantity + 1)}
                      className="px-3.5 py-1.5 bg-slate-50 dark:bg-slate-950 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-900 font-bold transition-all"
                    >
                      +
                    </button>
                  </div>
                </div>

                {/* Simulated Card Fields */}
                <div className="space-y-4">
                  <h4 className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Simulated Payment Details</h4>
                  
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400">Cardholder Name</label>
                    <input
                      type="text"
                      value={cardName}
                      onChange={(e) => setCardName(e.target.value)}
                      className="mt-1 block w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 py-2.5 px-3 text-sm focus:border-indigo-500 focus:bg-white dark:focus:bg-slate-950 focus:outline-hidden text-slate-900 dark:text-white"
                      placeholder="e.g. Jane Doe"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400">Card Number</label>
                    <input
                      type="text"
                      maxLength={19}
                      value={cardNumber}
                      onChange={handleCardNumberChange}
                      className="mt-1 block w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 py-2.5 px-3 text-sm focus:border-indigo-500 focus:bg-white dark:focus:bg-slate-950 focus:outline-hidden text-slate-900 dark:text-white font-mono"
                      placeholder="4000 1234 5678 9010"
                      required
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400">Expiry (MM/YY)</label>
                      <input
                        type="text"
                        maxLength={5}
                        value={cardExpiry}
                        onChange={handleExpiryChange}
                        className="mt-1 block w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 py-2.5 px-3 text-sm focus:border-indigo-500 focus:bg-white dark:focus:bg-slate-950 focus:outline-hidden text-slate-900 dark:text-white font-mono"
                        placeholder="12/28"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400">CVV</label>
                      <input
                        type="password"
                        maxLength={3}
                        value={cardCvv}
                        onChange={(e) => setCardCvv(e.target.value.replace(/[^0-9]/g, ''))}
                        className="mt-1 block w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 py-2.5 px-3 text-sm focus:border-indigo-500 focus:bg-white dark:focus:bg-slate-950 focus:outline-hidden text-slate-900 dark:text-white font-mono"
                        placeholder="***"
                        required
                      />
                    </div>
                  </div>
                </div>

                {/* Pricing Summary */}
                <div className="pt-4 border-t border-slate-100 dark:border-slate-800/80 space-y-1.5">
                  <div className="flex justify-between text-xs text-slate-500 dark:text-slate-400">
                    <span>Subtotal</span>
                    <span>₹{selectedOffer.discountedPrice * quantity}</span>
                  </div>
                  <div className="flex justify-between text-xs text-slate-500 dark:text-slate-400">
                    <span>Acquisition Comm. Fee (Simulated 5%)</span>
                    <span>₹{Math.round(selectedOffer.discountedPrice * quantity * 0.05)}</span>
                  </div>
                  <div className="flex justify-between text-sm font-bold text-slate-900 dark:text-white pt-2 border-t border-dashed border-slate-100 dark:border-slate-800">
                    <span>Total Amount</span>
                    <span className="text-indigo-600 dark:text-indigo-400 text-lg">
                      ₹{selectedOffer.discountedPrice * quantity + Math.round(selectedOffer.discountedPrice * quantity * 0.05)}
                    </span>
                  </div>
                </div>

                {/* Submit button */}
                <button
                  type="submit"
                  className="w-full flex items-center justify-center gap-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 dark:bg-indigo-50 dark:hover:bg-indigo-100 dark:text-slate-950 px-4 py-3.5 text-sm font-bold text-white shadow-lg shadow-indigo-500/10 transition-all hover:scale-102 active:scale-98"
                >
                  Pay Securely via Mock Sandbox
                </button>
              </form>
            )}

            {/* Modal Loading state */}
            {checkoutStep === 'PROCESSING' && (
              <div className="flex flex-col items-center justify-center p-16 space-y-4 text-center">
                <Loader2 className="h-10 w-10 text-indigo-600 dark:text-indigo-400 animate-spin" />
                <div className="space-y-1">
                  <h4 className="text-md font-bold text-slate-900 dark:text-white">Simulating payment processing...</h4>
                  <p className="text-sm text-slate-500 dark:text-slate-400">{loadingText}</p>
                </div>
              </div>
            )}

            {/* Modal Success state */}
            {checkoutStep === 'SUCCESS' && (
              <div className="p-8 text-center space-y-6 flex flex-col items-center">
                <div className="flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400">
                  <CheckCircle className="h-10 w-10" />
                </div>
                <div className="space-y-2">
                  <h3 className="text-2xl font-extrabold text-slate-900 dark:text-white">Payment Successful!</h3>
                  <p className="text-sm text-slate-600 dark:text-slate-400 max-w-sm">
                    Your purchase has completed. {quantity} digital {quantity === 1 ? 'voucher' : 'vouchers'} with unique QR-codes have been minted and loaded to your wallet.
                  </p>
                </div>

                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 dark:bg-emerald-900/30 border border-emerald-200/50 dark:border-emerald-800 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                  <ShieldCheck className="h-3.5 w-3.5" /> Authentic Voucher Encrypted
                </div>

                <div className="w-full grid grid-cols-2 gap-4 pt-4">
                  <button
                    onClick={() => setSelectedOffer(null)}
                    className="px-4 py-2.5 text-sm font-semibold rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 transition-all text-center"
                  >
                    Keep Browsing
                  </button>
                  <Link
                    href="/customer/vouchers"
                    className="flex items-center justify-center gap-1 px-4 py-2.5 text-sm font-bold rounded-xl bg-indigo-600 hover:bg-indigo-500 dark:bg-indigo-500 dark:hover:bg-indigo-600 text-white shadow-md shadow-indigo-500/10 transition-all text-center"
                  >
                    Go to My Wallet <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
