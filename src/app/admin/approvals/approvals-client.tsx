'use strict';

'use client';

import React, { useState } from 'react';
import { Store, User, Phone, MapPin, AlignLeft, CheckCircle, XCircle, ArrowLeft, Loader2 } from 'lucide-react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export interface BusinessWithOwner {
  id: string;
  name: string;
  description: string;
  category: string;
  phone: string;
  address: string;
  status: string;
  createdAt: Date | string;
  owner: {
    name: string;
    email: string;
  };
}

interface ApprovalsClientProps {
  businesses: BusinessWithOwner[];
}

export default function ApprovalsClient({ businesses }: ApprovalsClientProps) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<'PENDING' | 'APPROVED' | 'REJECTED'>('PENDING');
  const [actioningId, setActioningId] = useState<string | null>(null);
  const [error, setError] = useState('');

  // Categorize
  const categorized = businesses.reduce(
    (acc, b) => {
      if (b.status === 'APPROVED') acc.APPROVED.push(b);
      else if (b.status === 'REJECTED') acc.REJECTED.push(b);
      else acc.PENDING.push(b);
      return acc;
    },
    { PENDING: [] as BusinessWithOwner[], APPROVED: [] as BusinessWithOwner[], REJECTED: [] as BusinessWithOwner[] }
  );

  const currentList = categorized[activeTab];

  const handleUpdateStatus = async (businessId: string, newStatus: 'APPROVED' | 'REJECTED') => {
    setActioningId(businessId);
    setError('');

    try {
      const res = await fetch('/api/admin/approve', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ businessId, status: newStatus }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Failed to update business status');
      }

      router.refresh();
    } catch (err: any) {
      setError(err.message || 'Error executing review action');
    } finally {
      setActioningId(null);
    }
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-100 dark:border-slate-800">
        <div className="space-y-1 text-center sm:text-left">
          <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white flex items-center justify-center sm:justify-start gap-2">
            <Store className="h-6 w-6 text-indigo-500" /> Business Review Queue
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Moderate and approve merchant profiles. Pending businesses cannot list active offers.
          </p>
        </div>
        <Link
          href="/admin/dashboard"
          className="text-sm font-bold text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-1"
        >
          <ArrowLeft className="h-4 w-4" /> Back to Admin Console
        </Link>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-rose-50 dark:bg-rose-950/20 border border-rose-200 dark:border-rose-900 text-sm text-rose-600 dark:text-rose-455">
          {error}
        </div>
      )}

      {/* Tabs */}
      <div className="flex border-b border-slate-200 dark:border-slate-800">
        {(['PENDING', 'APPROVED', 'REJECTED'] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`flex-1 sm:flex-none px-6 py-3 text-sm font-semibold border-b-2 transition-all -mb-px ${
              activeTab === tab
                ? 'border-indigo-600 dark:border-indigo-550 text-indigo-600 dark:text-indigo-400 font-extrabold'
                : 'border-transparent text-slate-500 hover:text-slate-700 dark:hover:text-slate-350'
            }`}
          >
            {tab === 'PENDING'
              ? `Pending Review (${categorized.PENDING.length})`
              : tab === 'APPROVED'
              ? `Approved (${categorized.APPROVED.length})`
              : `Rejected (${categorized.REJECTED.length})`}
          </button>
        ))}
      </div>

      {/* List */}
      {currentList.length > 0 ? (
        <div className="space-y-6">
          {currentList.map((business) => (
            <div
              key={business.id}
              className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-xs flex flex-col lg:flex-row justify-between gap-6"
            >
              {/* Business description info */}
              <div className="space-y-4 flex-1">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <h3 className="text-lg font-bold text-slate-900 dark:text-white">{business.name}</h3>
                    <span className="px-2 py-0.5 rounded-sm bg-indigo-50 dark:bg-indigo-950 text-xxs font-bold text-indigo-600 dark:text-indigo-400">
                      {business.category}
                    </span>
                  </div>
                  <p className="text-sm text-slate-650 dark:text-slate-400 leading-relaxed max-w-2xl">
                    {business.description}
                  </p>
                </div>

                {/* Metadata items */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-slate-500 dark:text-slate-400 font-semibold">
                  <div className="flex items-center gap-1.5">
                    <User className="h-4 w-4 text-slate-400" />
                    <span>Owner: {business.owner.name} ({business.owner.email})</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Phone className="h-4 w-4 text-slate-400" />
                    <span>Phone: {business.phone}</span>
                  </div>
                  <div className="flex items-center gap-1.5 sm:col-span-2">
                    <MapPin className="h-4 w-4 text-slate-400 shrink-0" />
                    <span>Address: {business.address}</span>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center lg:items-start gap-3 lg:self-start">
                {activeTab === 'PENDING' && (
                  <>
                    <button
                      onClick={() => handleUpdateStatus(business.id, 'APPROVED')}
                      disabled={actioningId !== null}
                      className="flex items-center justify-center gap-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 dark:bg-emerald-650 dark:hover:bg-emerald-600 px-4 py-2.5 text-xs font-bold text-white shadow-md shadow-emerald-500/10 transition-all hover:scale-102 active:scale-98 disabled:opacity-50"
                    >
                      {actioningId === business.id ? <Loader2 className="h-4 w-4 animate-spin" /> : <CheckCircle className="h-4 w-4" />}
                      Approve
                    </button>
                    <button
                      onClick={() => handleUpdateStatus(business.id, 'REJECTED')}
                      disabled={actioningId !== null}
                      className="flex items-center justify-center gap-1.5 rounded-xl bg-rose-600 hover:bg-rose-500 dark:bg-rose-650 dark:hover:bg-rose-600 px-4 py-2.5 text-xs font-bold text-white shadow-md shadow-rose-500/10 transition-all hover:scale-102 active:scale-98 disabled:opacity-50"
                    >
                      {actioningId === business.id ? <Loader2 className="h-4 w-4 animate-spin" /> : <XCircle className="h-4 w-4" />}
                      Reject
                    </button>
                  </>
                )}

                {activeTab === 'APPROVED' && (
                  <button
                    onClick={() => handleUpdateStatus(business.id, 'REJECTED')}
                    disabled={actioningId !== null}
                    className="flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 px-4 py-2.5 text-xs font-bold hover:bg-rose-50 dark:hover:bg-rose-950/20 hover:text-rose-600 hover:border-rose-200 transition-all"
                  >
                    Revoke Approval (Reject)
                  </button>
                )}

                {activeTab === 'REJECTED' && (
                  <button
                    onClick={() => handleUpdateStatus(business.id, 'APPROVED')}
                    disabled={actioningId !== null}
                    className="flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 px-4 py-2.5 text-xs font-bold hover:bg-emerald-50 dark:hover:bg-emerald-950/20 hover:text-emerald-600 hover:border-emerald-200 transition-all"
                  >
                    Re-Verify (Approve)
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center text-center p-16 rounded-2xl border border-dashed border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-3">
          <Store className="h-12 w-12 text-slate-350 dark:text-slate-700" />
          <h3 className="text-lg font-bold text-slate-900 dark:text-white">Review Queue is Empty</h3>
          <p className="text-sm text-slate-500 dark:text-slate-400 max-w-xs">
            {activeTab === 'PENDING'
              ? 'No businesses are currently pending approval. All caught up!'
              : activeTab === 'APPROVED'
              ? 'No approved businesses.'
              : 'No rejected business records.'}
          </p>
        </div>
      )}
    </div>
  );
}
