'use strict';

'use client';

import React from 'react';
import { Tag, Calendar, ChevronRight, Utensils, Scissors, Dumbbell, Sparkles, Gamepad, ShoppingBag, HelpCircle } from 'lucide-react';

export interface OfferWithBusiness {
  id: string;
  title: string;
  description: string;
  originalPrice: number;
  discountedPrice: number;
  savingsAmount: number;
  imageUrl: string | null;
  category: string;
  terms: string;
  expirationDate: Date | string;
  business: {
    name: string;
    address: string;
  };
}

interface OfferCardProps {
  offer: OfferWithBusiness;
  onBuyClick?: (offer: OfferWithBusiness) => void;
  isLoggedIn: boolean;
}

const CATEGORY_ICONS: Record<string, any> = {
  RESTAURANT: Utensils,
  SALON: Scissors,
  GYM: Dumbbell,
  SPA: Sparkles,
  GAMING: Gamepad,
  RETAIL: ShoppingBag,
  OTHER: HelpCircle,
};

export default function OfferCard({ offer, onBuyClick, isLoggedIn }: OfferCardProps) {
  const IconComponent = CATEGORY_ICONS[offer.category] || HelpCircle;
  const expiryDate = new Date(offer.expirationDate).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });

  const discountPercentage = Math.round(
    ((offer.originalPrice - offer.discountedPrice) / offer.originalPrice) * 100
  );

  return (
    <div className="flex flex-col bg-white dark:bg-slate-900 rounded-2xl overflow-hidden premium-card border border-slate-100 dark:border-slate-800 transition-all duration-300">
      {/* Card Header Image & Badges */}
      <div className="relative h-48 w-full bg-slate-100 dark:bg-slate-950 overflow-hidden">
        {offer.imageUrl ? (
          <img
            src={offer.imageUrl}
            alt={offer.title}
            className="h-full w-full object-cover transition-transform duration-500 hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-slate-400">
            <Tag className="h-12 w-12" />
          </div>
        )}

        {/* Floating Category Badge */}
        <div className="absolute top-3 left-3 flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/90 dark:bg-slate-900/90 backdrop-blur-xs text-xs font-semibold text-indigo-600 dark:text-indigo-400 shadow-xs">
          <IconComponent className="h-3.5 w-3.5" />
          {offer.category}
        </div>

        {/* Floating Discount Percentage Badge */}
        <div className="absolute top-3 right-3 px-2.5 py-1 rounded-lg bg-rose-500 text-xs font-extrabold text-white shadow-md glow-badge">
          {discountPercentage}% OFF
        </div>
      </div>

      {/* Card Content */}
      <div className="flex flex-col flex-1 p-5 space-y-3">
        {/* Business details */}
        <div className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
          {offer.business.name}
        </div>

        {/* Title & description */}
        <div className="space-y-1">
          <h3 className="text-lg font-bold text-slate-900 dark:text-white line-clamp-1">
            {offer.title}
          </h3>
          <p className="text-sm text-slate-600 dark:text-slate-400 line-clamp-2">
            {offer.description}
          </p>
        </div>

        {/* Expiration warning */}
        <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
          <Calendar className="h-3.5 w-3.5" />
          <span>Valid till {expiryDate}</span>
        </div>

        {/* Divider */}
        <div className="border-t border-slate-100 dark:border-slate-800/80 my-2" />

        {/* Pricing Layout */}
        <div className="flex items-center justify-between mt-auto pt-2">
          <div className="flex flex-col">
            <div className="flex items-baseline gap-1.5">
              <span className="text-2xl font-extrabold text-slate-900 dark:text-white">
                ₹{offer.discountedPrice}
              </span>
              <span className="text-sm text-slate-400 line-through">
                ₹{offer.originalPrice}
              </span>
            </div>
            <span className="text-xs font-semibold text-rose-500">
              Save ₹{offer.savingsAmount}
            </span>
          </div>

          {/* CTA Trigger */}
          {isLoggedIn ? (
            onBuyClick ? (
              <button
                type="button"
                onClick={() => onBuyClick(offer)}
                className="flex items-center gap-1 rounded-xl bg-indigo-600 hover:bg-indigo-500 dark:bg-indigo-500 dark:hover:bg-indigo-600 px-4 py-2.5 text-sm font-bold text-white shadow-md shadow-indigo-500/10 hover:shadow-indigo-500/20 active:scale-95 transition-all cursor-pointer"
              >
                Buy Voucher <ChevronRight className="h-4 w-4" />
              </button>
            ) : (
              <a
                href="/customer/dashboard"
                className="flex items-center gap-1 rounded-xl bg-indigo-600 hover:bg-indigo-500 dark:bg-indigo-500 dark:hover:bg-indigo-600 px-4 py-2.5 text-sm font-bold text-white shadow-md shadow-indigo-500/10 hover:shadow-indigo-500/20 active:scale-95 transition-all text-center"
              >
                Buy Voucher <ChevronRight className="h-4 w-4" />
              </a>
            )
          ) : (
            <a
              href="/login"
              className="flex items-center gap-1 rounded-xl bg-slate-100 dark:bg-slate-850 hover:bg-indigo-500 hover:text-white dark:hover:bg-indigo-600 dark:text-slate-200 px-4 py-2.5 text-sm font-bold transition-all text-center animate-fade-in"
            >
              Login to Claim <ChevronRight className="h-4 w-4" />
            </a>
          )}
        </div>
      </div>
    </div>
  );
}
