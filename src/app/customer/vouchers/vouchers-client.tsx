'use strict';

'use client';

import React, { useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { Ticket, Calendar, Store, MapPin, Eye, EyeOff, X, ArrowLeft, ShieldAlert, CheckCircle2, AlertCircle } from 'lucide-react';
import Link from 'next/link';

export interface VoucherWithOffer {
  id: string;
  code: string;
  expirationDate: Date | string;
  status: string;
  redeemedAt: Date | string | null;
  createdAt: Date | string;
  offer: {
    title: string;
    description: string;
    terms: string;
    category: string;
    business: {
      name: string;
      address: string;
    };
  };
}

interface VouchersClientProps {
  vouchers: VoucherWithOffer[];
}

export default function VouchersClient({ vouchers }: VouchersClientProps) {
  const [selectedVoucher, setSelectedVoucher] = useState<VoucherWithOffer | null>(null);
  const [revealCode, setRevealCode] = useState(false);
  const [activeTab, setActiveTab] = useState<'ACTIVE' | 'REDEEMED' | 'EXPIRED'>('ACTIVE');

  const now = new Date();

  // Categorize Vouchers
  const categorized = vouchers.reduce(
    (acc, v) => {
      const isExpired = new Date(v.expirationDate) < now;
      if (v.status === 'REDEEMED') {
        acc.REDEEMED.push(v);
      } else if (isExpired || v.status === 'EXPIRED') {
        acc.EXPIRED.push(v);
      } else {
        acc.ACTIVE.push(v);
      }
      return acc;
    },
    { ACTIVE: [] as VoucherWithOffer[], REDEEMED: [] as VoucherWithOffer[], EXPIRED: [] as VoucherWithOffer[] }
  );

  const currentList = categorized[activeTab];

  const handleOpenTicket = (voucher: VoucherWithOffer) => {
    setSelectedVoucher(voucher);
    setRevealCode(false); // Reset mask state
  };

  const getStatusBadge = (voucher: VoucherWithOffer) => {
    const isExpired = new Date(voucher.expirationDate) < now;
    if (voucher.status === 'REDEEMED') {
      return (
        <span className="px-2.5 py-1 rounded-lg bg-emerald-50 dark:bg-emerald-950/20 text-xs font-bold text-emerald-600 dark:text-emerald-400 border border-emerald-200/50 dark:border-emerald-900/50">
          Redeemed
        </span>
      );
    }
    if (isExpired || voucher.status === 'EXPIRED') {
      return (
        <span className="px-2.5 py-1 rounded-lg bg-rose-50 dark:bg-rose-950/20 text-xs font-bold text-rose-600 dark:text-rose-400 border border-rose-200/50 dark:border-rose-900/50">
          Expired
        </span>
      );
    }
    return (
      <span className="px-2.5 py-1 rounded-lg bg-indigo-50 dark:bg-indigo-950/20 text-xs font-bold text-indigo-600 dark:text-indigo-400 border border-indigo-200/50 dark:border-indigo-900/50">
        Ready to Redeem
      </span>
    );
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-100 dark:border-slate-800">
        <div className="space-y-1 text-center sm:text-left">
          <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white flex items-center justify-center sm:justify-start gap-2">
            <Ticket className="h-6 w-6 text-indigo-500" /> Digital Voucher Wallet
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Show the QR codes below to merchants to redeem your offers
          </p>
        </div>
        <Link
          href="/customer/dashboard"
          className="text-sm font-bold text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-1"
        >
          <ArrowLeft className="h-4 w-4" /> Discover More Deals
        </Link>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-slate-200 dark:border-slate-800">
        {(['ACTIVE', 'REDEEMED', 'EXPIRED'] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`flex-1 sm:flex-none px-6 py-3 text-sm font-semibold border-b-2 transition-all -mb-px ${
              activeTab === tab
                ? 'border-indigo-600 dark:border-indigo-500 text-indigo-600 dark:text-indigo-400 font-extrabold'
                : 'border-transparent text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'
            }`}
          >
            {tab === 'ACTIVE'
              ? `Active (${categorized.ACTIVE.length})`
              : tab === 'REDEEMED'
              ? `Redeemed (${categorized.REDEEMED.length})`
              : `Expired (${categorized.EXPIRED.length})`}
          </button>
        ))}
      </div>

      {/* Vouchers Grid */}
      {currentList.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {currentList.map((voucher) => {
            const expiry = new Date(voucher.expirationDate).toLocaleDateString('en-IN', {
              day: 'numeric',
              month: 'short',
              year: 'numeric',
            });

            return (
              <div
                key={voucher.id}
                onClick={() => handleOpenTicket(voucher)}
                className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-100 dark:border-slate-800 hover:border-indigo-500 dark:hover:border-indigo-400 cursor-pointer shadow-xs transition-all flex flex-col justify-between group"
              >
                <div className="space-y-3">
                  <div className="flex justify-between items-start">
                    <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                      {voucher.offer.business.name}
                    </span>
                    {getStatusBadge(voucher)}
                  </div>
                  <h3 className="text-base font-bold text-slate-850 dark:text-white line-clamp-1 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-all">
                    {voucher.offer.title}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2">
                    {voucher.offer.description}
                  </p>
                </div>

                <div className="border-t border-slate-100 dark:border-slate-800/80 my-4" />

                <div className="flex items-center justify-between text-xs text-slate-400 font-semibold">
                  <div className="flex items-center gap-1">
                    <Calendar className="h-3.5 w-3.5" />
                    <span>Expires {expiry}</span>
                  </div>
                  <span className="text-indigo-500 dark:text-indigo-400 font-bold group-hover:underline">
                    View Ticket
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center text-center p-16 rounded-2xl border border-dashed border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-3">
          <Ticket className="h-12 w-12 text-slate-300 dark:text-slate-700" />
          <h3 className="text-lg font-bold text-slate-900 dark:text-white">No vouchers in this section</h3>
          <p className="text-sm text-slate-500 dark:text-slate-400 max-w-xs">
            {activeTab === 'ACTIVE'
              ? "You don't have any active vouchers. Explore some deals and make a purchase!"
              : activeTab === 'REDEEMED'
              ? "You haven't redeemed any vouchers yet."
              : "No expired vouchers."}
          </p>
        </div>
      )}

      {/* Ticket Modal */}
      {selectedVoucher && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 animate-fade-in">
          <div className="w-full max-w-md bg-white dark:bg-slate-900 rounded-2xl shadow-2xl overflow-hidden border border-slate-100 dark:border-slate-800 transform scale-100 transition-all duration-300">
            {/* Modal Header */}
            <div className="flex justify-between items-center px-5 py-4 border-b border-slate-100 dark:border-slate-800/80">
              <span className="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                Official Digital Ticket
              </span>
              <button
                onClick={() => setSelectedVoucher(null)}
                className="p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 transition-all"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Perforated Ticket Area */}
            <div className="bg-slate-50/50 dark:bg-slate-950/40 p-6 space-y-6 ticket-wrapper text-center border-b border-dashed border-slate-200 dark:border-slate-800 relative">
              {/* Circular cuts on the sides of ticket wrapper */}
              <div className="absolute -left-3 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full bg-slate-900 dark:bg-slate-950 border border-slate-100 dark:border-slate-800 z-10 hidden" />
              <div className="absolute -right-3 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full bg-slate-900 dark:bg-slate-950 border border-slate-100 dark:border-slate-800 z-10 hidden" />

              {/* Business details */}
              <div className="space-y-1 text-center">
                <h3 className="text-md font-extrabold text-slate-800 dark:text-slate-200 uppercase tracking-wide">
                  {selectedVoucher.offer.business.name}
                </h3>
                <div className="flex items-center justify-center gap-1 text-xs text-slate-500 dark:text-slate-400">
                  <MapPin className="h-3 w-3" />
                  <span>{selectedVoucher.offer.business.address}</span>
                </div>
              </div>

              {/* Offer Info */}
              <div className="space-y-1">
                <h2 className="text-xl font-black text-slate-900 dark:text-white leading-tight">
                  {selectedVoucher.offer.title}
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {selectedVoucher.offer.description}
                </p>
              </div>

              {/* QR Code Container */}
              <div className="flex flex-col items-center justify-center space-y-4">
                {selectedVoucher.status === 'ACTIVE' && new Date(selectedVoucher.expirationDate) >= now ? (
                  <div className="bg-white p-4 rounded-2xl shadow-md border border-slate-100">
                    <QRCodeSVG
                      value={selectedVoucher.code}
                      size={170}
                      level="H"
                      includeMargin={false}
                    />
                  </div>
                ) : (
                  <div className="h-[202px] w-[202px] bg-slate-100 dark:bg-slate-900 rounded-2xl flex flex-col items-center justify-center p-4 border border-dashed border-slate-200 dark:border-slate-800">
                    {selectedVoucher.status === 'REDEEMED' ? (
                      <>
                        <CheckCircle2 className="h-12 w-12 text-emerald-500 mb-2 animate-bounce" />
                        <span className="text-sm font-bold text-slate-700 dark:text-slate-350">Voucher Redeemed</span>
                        <span className="text-xxs text-slate-400 mt-1">
                          on {new Date(selectedVoucher.redeemedAt!).toLocaleDateString('en-IN', {
                            day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit'
                          })}
                        </span>
                      </>
                    ) : (
                      <>
                        <AlertCircle className="h-12 w-12 text-rose-500 mb-2" />
                        <span className="text-sm font-bold text-slate-700 dark:text-slate-350">Ticket Inactive</span>
                        <span className="text-xxs text-slate-400 mt-1">Voucher expired or cancelled</span>
                      </>
                    )}
                  </div>
                )}

                {/* Concealed / Hidden Code Section */}
                <div className="space-y-2">
                  <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                    Voucher ID / Code:
                  </div>
                  <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                    <span className="text-sm font-mono font-bold tracking-wider text-slate-800 dark:text-slate-200">
                      {revealCode ? selectedVoucher.code : 'CH-••••-••••'}
                    </span>
                    <button
                      type="button"
                      onClick={() => setRevealCode(!revealCode)}
                      className="text-slate-500 hover:text-indigo-600 dark:hover:text-indigo-400 p-0.5 rounded-sm focus:outline-hidden"
                      title={revealCode ? 'Hide Code' : 'Reveal Code'}
                    >
                      {revealCode ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Modal Footer (Terms & Conditions) */}
            <div className="p-5 bg-white dark:bg-slate-900 space-y-3">
              <div className="flex items-start gap-2 text-xs text-amber-600 dark:text-amber-500 bg-amber-50 dark:bg-amber-950/20 border border-amber-100 dark:border-amber-900/30 p-3 rounded-lg">
                <ShieldAlert className="h-4 w-4 shrink-0" />
                <span>
                  Present this QR code or revealed voucher code to the merchant staff on arrival. Do not share screenshots of active codes.
                </span>
              </div>
              <div className="space-y-1 text-left">
                <h4 className="text-xs font-bold text-slate-700 dark:text-slate-300">Guidelines & Fine Print:</h4>
                <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed whitespace-pre-line">
                  {selectedVoucher.offer.terms}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
