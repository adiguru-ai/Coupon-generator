import React from 'react';
import prisma from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';
import Navbar from '@/components/navbar';
import { Shield, Users, Store, Ticket, DollarSign, Activity, FileSpreadsheet } from 'lucide-react';
import Link from 'next/link';

export default async function AdminDashboardPage() {
  const user = await getCurrentUser();

  if (!user || user.role !== 'ADMIN') {
    return (
      <div className="flex h-screen items-center justify-center">
        <p className="text-sm font-semibold text-slate-500">Access Denied.</p>
      </div>
    );
  }

  // Aggregate stats
  const totalUsers = await prisma.user.count();
  const totalBusinesses = await prisma.business.count();
  const activeOffers = await prisma.offer.count({ where: { active: true } });
  const totalSalesCount = await prisma.purchase.count();

  // Gross Transaction Volume
  const salesAggregate = await prisma.purchase.aggregate({
    _sum: { amount: true },
  });
  const grossVolume = salesAggregate._sum.amount || 0;
  const commissionEarned = Math.round(grossVolume * 0.05);

  // Fetch all Users (limit to 10 for clean presentation)
  const users = await prisma.user.findMany({
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      createdAt: true,
    },
    orderBy: { createdAt: 'desc' },
    take: 10,
  });

  // Fetch recent Redemption Audit Logs (last 10 fail/success events)
  const redemptionLogs = await prisma.redemptionLog.findMany({
    include: {
      business: { select: { name: true } },
      redeemedByUser: { select: { name: true } },
    },
    orderBy: { scannedAt: 'desc' },
    take: 10,
  });

  const propUser = {
    name: user.name,
    email: user.email,
    role: user.role,
  };

  return (
    <div className="flex flex-col min-h-screen">
      <Navbar user={propUser} />

      <main className="flex-1 max-w-none w-full px-4 md:px-12 lg:px-16 py-8 space-y-8">
        {/* Admin Title */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="space-y-1 text-center sm:text-left">
            <h2 className="text-2xl font-black tracking-tight text-slate-900 dark:text-white flex items-center justify-center sm:justify-start gap-2">
              <Shield className="h-6 w-6 text-indigo-550" /> Admin Command Center
            </h2>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Oversight, verification reviews, and audit tracking logs
            </p>
          </div>
          <Link
            href="/admin/approvals"
            className="rounded-xl bg-indigo-600 hover:bg-indigo-500 dark:bg-indigo-500 dark:hover:bg-indigo-600 px-4 py-2.5 text-xs font-bold text-white shadow-md transition-all text-center"
          >
            Review Business Approvals Queue
          </Link>
        </div>

        {/* Analytic Cards Row */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-100 dark:border-slate-800 flex items-center gap-4">
            <div className="p-3 rounded-xl bg-indigo-50 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400">
              <Users className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Total Users</p>
              <h3 className="text-xl font-black text-slate-900 dark:text-white">{totalUsers}</h3>
            </div>
          </div>

          <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-100 dark:border-slate-800 flex items-center gap-4">
            <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600 dark:text-emerald-400">
              <Store className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Registered Shops</p>
              <h3 className="text-xl font-black text-slate-900 dark:text-white">{totalBusinesses}</h3>
            </div>
          </div>

          <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-100 dark:border-slate-800 flex items-center gap-4">
            <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/20 text-amber-600 dark:text-amber-400">
              <Ticket className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Active Vouchers</p>
              <h3 className="text-xl font-black text-slate-900 dark:text-white">{activeOffers}</h3>
            </div>
          </div>

          <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-100 dark:border-slate-800 flex items-center gap-4">
            <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/20 text-rose-600 dark:text-rose-400">
              <DollarSign className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Est. Comm. Earned</p>
              <h3 className="text-xl font-black text-rose-500">₹{commissionEarned}</h3>
            </div>
          </div>
        </div>

        {/* Logs Tables Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* User management roster */}
          <div className="lg:col-span-1 bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-100 dark:border-slate-800 space-y-4">
            <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wider flex items-center gap-2">
              <Users className="h-4 w-4 text-indigo-500" /> Platform Users
            </h3>
            
            <div className="overflow-y-auto max-h-96">
              <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
                {users.map((u, idx) => (
                  <div key={idx} className="py-3 flex items-center justify-between text-xs">
                    <div className="space-y-0.5 max-w-[150px]">
                      <div className="font-bold text-slate-800 dark:text-slate-200 truncate">{u.name}</div>
                      <div className="text-slate-500 truncate">{u.email}</div>
                    </div>
                    <span className={`px-2 py-0.5 rounded-sm font-extrabold uppercase text-xxs ${
                      u.role === 'ADMIN'
                        ? 'bg-rose-50 dark:bg-rose-950/20 text-rose-600 dark:text-rose-400'
                        : u.role === 'MERCHANT'
                        ? 'bg-indigo-50 dark:bg-indigo-950/20 text-indigo-600 dark:text-indigo-400'
                        : 'bg-slate-105 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                    }`}>
                      {u.role}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Audit trail logs */}
          <div className="lg:col-span-2 bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-100 dark:border-slate-800 space-y-4">
            <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wider flex items-center gap-2">
              <Activity className="h-4 w-4 text-emerald-500" /> Redemption Security Audit Logs
            </h3>

            {redemptionLogs.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="min-w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-100 dark:border-slate-800 text-slate-450">
                      <th className="py-2.5 font-semibold">Store</th>
                      <th className="py-2.5 font-semibold">Status</th>
                      <th className="py-2.5 font-semibold">Details</th>
                      <th className="py-2.5 font-semibold text-right">Timestamp</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80 text-slate-600 dark:text-slate-400">
                    {redemptionLogs.map((log, idx) => (
                      <tr key={idx} className="hover:bg-slate-50/50 dark:hover:bg-slate-950/20">
                        <td className="py-3 font-semibold text-slate-850 dark:text-white">{log.business.name}</td>
                        <td className="py-3">
                          <span className={`px-2 py-0.5 rounded-sm font-extrabold text-xxs ${
                            log.status === 'SUCCESS'
                              ? 'bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600 dark:text-emerald-400'
                              : 'bg-rose-50 dark:bg-rose-950/20 text-rose-600 dark:text-rose-450'
                          }`}>
                            {log.status}
                          </span>
                        </td>
                        <td className="py-3 truncate max-w-xs">{log.details}</td>
                        <td className="py-3 text-right font-mono text-slate-400">
                          {new Date(log.scannedAt).toLocaleString('en-IN', {
                            day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit'
                          })}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="py-16 text-center text-xs text-slate-500">No system redemption audit logs recorded yet.</div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
