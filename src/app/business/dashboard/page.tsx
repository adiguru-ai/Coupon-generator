import React from 'react';
import prisma from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';
import Navbar from '@/components/navbar';
import { Store, CreditCard, Ticket, TrendingUp, AlertTriangle, Clock, ShieldCheck, CheckCircle2 } from 'lucide-react';
import Link from 'next/link';

export default async function BusinessDashboardPage() {
  const user = await getCurrentUser();

  if (!user || user.role !== 'MERCHANT') {
    return (
      <div className="flex h-screen items-center justify-center">
        <p className="text-sm font-semibold text-slate-500">Access Denied.</p>
      </div>
    );
  }

  // Fetch Business
  const business = await prisma.business.findFirst({
    where: { ownerId: user.userId },
  });

  if (!business) {
    return (
      <div className="flex h-screen items-center justify-center text-center p-8">
        <div className="max-w-md space-y-4">
          <AlertTriangle className="mx-auto h-12 w-12 text-amber-500" />
          <h3 className="text-lg font-bold">No Business Found</h3>
          <p className="text-sm text-slate-500">Please contact support or register your business profile.</p>
        </div>
      </div>
    );
  }

  // Aggregate Metrics
  // 1. Total Vouchers Sold
  const totalSold = await prisma.purchase.count({
    where: { offer: { businessId: business.id } },
  });

  // 2. Gross Revenue (sum of purchase amounts)
  const revenueAggregate = await prisma.purchase.aggregate({
    where: { offer: { businessId: business.id } },
    _sum: { amount: true },
  });
  const grossRevenue = revenueAggregate._sum.amount || 0;

  // 3. Redeemed Vouchers Count
  const totalRedeemed = await prisma.voucher.count({
    where: {
      offer: { businessId: business.id },
      status: 'REDEEMED',
    },
  });

  // 4. Active (Unredeemed) Vouchers Count
  const totalActive = await prisma.voucher.count({
    where: {
      offer: { businessId: business.id },
      status: 'ACTIVE',
      expirationDate: { gte: new Date() },
    },
  });

  // Fetch Recent Sales Transactions (last 5)
  const recentSales = await prisma.purchase.findMany({
    where: { offer: { businessId: business.id } },
    include: {
      user: { select: { name: true, email: true } },
      offer: { select: { title: true } },
    },
    orderBy: { createdAt: 'desc' },
    take: 5,
  });

  // Fetch Recent Redemption Logs (last 5)
  const recentRedemptions = await prisma.redemptionLog.findMany({
    where: { businessId: business.id },
    include: {
      voucher: {
        include: {
          offer: { select: { title: true } },
          user: { select: { name: true } },
        },
      },
    },
    orderBy: { scannedAt: 'desc' },
    take: 5,
  });

  // Offer breakdown data for Custom SVG Charting
  const offersWithSales = await prisma.offer.findMany({
    where: { businessId: business.id },
    select: {
      title: true,
      _count: {
        select: { purchases: true },
      },
    },
  });

  const chartMaxVal = Math.max(...offersWithSales.map((o) => o._count.purchases), 5);

  const propUser = {
    name: user.name,
    email: user.email,
    role: user.role,
  };

  return (
    <div className="flex flex-col min-h-screen">
      <Navbar user={propUser} />

      <main className="flex-1 max-w-none w-full px-4 md:px-12 lg:px-16 py-8 space-y-8">
        {/* Verification Alert Banner */}
        {business.status === 'PENDING' && (
          <div className="flex items-start gap-3 p-4 rounded-xl bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-900/40 text-amber-800 dark:text-amber-400">
            <AlertTriangle className="h-5 w-5 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <h4 className="text-sm font-bold">Business Approval Pending</h4>
              <p className="text-xs text-amber-700 dark:text-amber-500 leading-relaxed">
                Your business <strong>"{business.name}"</strong> is currently awaiting administrative approval. 
                You can create offers and prepare your dashboard, but your offers will not be visible to consumers on the marketplace until your status is approved.
              </p>
            </div>
          </div>
        )}

        {business.status === 'REJECTED' && (
          <div className="flex items-start gap-3 p-4 rounded-xl bg-rose-50 dark:bg-rose-950/20 border border-rose-200 dark:border-rose-900/40 text-rose-800 dark:text-rose-400">
            <AlertTriangle className="h-5 w-5 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <h4 className="text-sm font-bold">Business Profile Rejected</h4>
              <p className="text-xs text-rose-700 dark:text-rose-500 leading-relaxed">
                Administrative review has rejected your business registration. Please contact support to resolve licensing/documentation compliance.
              </p>
            </div>
          </div>
        )}

        {/* Dashboard Title */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="space-y-1 text-center sm:text-left">
            <h2 className="text-2xl font-black tracking-tight text-slate-900 dark:text-white flex items-center justify-center sm:justify-start gap-2">
              <Store className="h-6 w-6 text-indigo-500" /> {business.name} Panel
            </h2>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Overviewing category: <span className="font-semibold">{business.category}</span> | Status:{' '}
              <span className={`font-bold ${business.status === 'APPROVED' ? 'text-emerald-500' : 'text-amber-500'}`}>
                {business.status}
              </span>
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Link
              href="/business/redeem"
              className="rounded-xl bg-indigo-600 hover:bg-indigo-500 dark:bg-indigo-500 dark:hover:bg-indigo-600 px-4 py-2.5 text-xs font-bold text-white shadow-md shadow-indigo-500/10 transition-all text-center"
            >
              Open Scan Gateway
            </Link>
          </div>
        </div>

        {/* Analytics Card Row */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-100 dark:border-slate-800 flex items-center gap-4">
            <div className="p-3 rounded-xl bg-indigo-50 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400">
              <CreditCard className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Gross Revenue</p>
              <h3 className="text-xl font-black text-slate-900 dark:text-white">₹{grossRevenue}</h3>
            </div>
          </div>

          <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-100 dark:border-slate-800 flex items-center gap-4">
            <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/20 text-rose-600 dark:text-rose-400">
              <Ticket className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Vouchers Sold</p>
              <h3 className="text-xl font-black text-slate-900 dark:text-white">{totalSold}</h3>
            </div>
          </div>

          <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-100 dark:border-slate-800 flex items-center gap-4">
            <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600 dark:text-emerald-400">
              <CheckCircle2 className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Total Redeemed</p>
              <h3 className="text-xl font-black text-slate-900 dark:text-white">{totalRedeemed}</h3>
            </div>
          </div>

          <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-100 dark:border-slate-800 flex items-center gap-4">
            <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/20 text-amber-600 dark:text-amber-400">
              <Clock className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Active Vouchers</p>
              <h3 className="text-xl font-black text-slate-900 dark:text-white">{totalActive}</h3>
            </div>
          </div>
        </div>

        {/* Charts & Breakdown Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Custom SVG Bar Chart */}
          <div className="lg:col-span-2 bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-100 dark:border-slate-800 space-y-4">
            <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wider flex items-center gap-2">
              <TrendingUp className="h-4 w-4 text-indigo-500" /> Sales Breakdown by Offer
            </h3>

            {offersWithSales.length > 0 ? (
              <div className="space-y-4 pt-4">
                {offersWithSales.map((offer, idx) => {
                  const widthPercent = Math.min(100, Math.max(8, (offer._count.purchases / chartMaxVal) * 100));
                  return (
                    <div key={idx} className="space-y-1.5">
                      <div className="flex justify-between text-xs font-semibold">
                        <span className="text-slate-700 dark:text-slate-350 truncate max-w-sm">{offer.title}</span>
                        <span className="text-slate-950 dark:text-white font-bold">{offer._count.purchases} sales</span>
                      </div>
                      <div className="h-3 w-full bg-slate-100 dark:bg-slate-950 rounded-full overflow-hidden">
                        <div
                          style={{ width: `${widthPercent}%` }}
                          className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-indigo-600 transition-all duration-500"
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="h-48 flex items-center justify-center text-xs text-slate-500">
                Create and publish offers to populate graphs.
              </div>
            )}
          </div>

          {/* Quick Actions / Summary info */}
          <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-100 dark:border-slate-800 space-y-4 flex flex-col justify-between">
            <div className="space-y-3">
              <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wider">
                Acquisition Metrics
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                CouponHub works on a pay-for-performance model. 
                Vouchers sold translate directly to customer acquisition. Use the Redemption Center tab during table visit checks.
              </p>
            </div>
            
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-850 space-y-3 mt-4">
              <div className="flex justify-between text-xs">
                <span className="text-slate-500 dark:text-slate-400">Commission Rate:</span>
                <span className="font-bold">5.0% flat</span>
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-slate-500 dark:text-slate-400">Total Commissions Due:</span>
                <span className="font-bold text-rose-500">₹{Math.round(grossRevenue * 0.05)}</span>
              </div>
            </div>

            <Link
              href="/business/offers"
              className="mt-6 w-full py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 text-xs font-bold hover:bg-slate-50 dark:hover:bg-slate-850 text-slate-800 dark:text-slate-200 text-center block transition-all"
            >
              Manage Offers Catalog
            </Link>
          </div>
        </div>

        {/* Logs Tables Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Recent Sales purchases */}
          <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-100 dark:border-slate-800 space-y-4">
            <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wider flex items-center gap-2">
              <Clock className="h-4 w-4 text-indigo-500" /> Recent Sales
            </h3>

            {recentSales.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="min-w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-100 dark:border-slate-800 text-slate-400">
                      <th className="py-2.5 font-semibold">Offer</th>
                      <th className="py-2.5 font-semibold">Customer</th>
                      <th className="py-2.5 font-semibold">Qty</th>
                      <th className="py-2.5 font-semibold">Amount</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                    {recentSales.map((sale, idx) => (
                      <tr key={idx} className="text-slate-700 dark:text-slate-350">
                        <td className="py-3 font-semibold truncate max-w-xs">{sale.offer.title}</td>
                        <td className="py-3">{sale.user.name}</td>
                        <td className="py-3 font-mono">{sale.quantity}</td>
                        <td className="py-3 font-mono font-bold text-slate-900 dark:text-white">₹{sale.amount}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="py-12 text-center text-xs text-slate-500">No recent sales records.</div>
            )}
          </div>

          {/* Recent Redemptions */}
          <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-100 dark:border-slate-800 space-y-4">
            <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wider flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-emerald-500" /> Redemption History
            </h3>

            {recentRedemptions.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="min-w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-100 dark:border-slate-800 text-slate-400">
                      <th className="py-2.5 font-semibold">Customer</th>
                      <th className="py-2.5 font-semibold">Offer</th>
                      <th className="py-2.5 font-semibold">Redeemed At</th>
                      <th className="py-2.5 font-semibold text-right">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                    {recentRedemptions.map((log, idx) => (
                      <tr key={idx} className="text-slate-700 dark:text-slate-350">
                        <td className="py-3 font-bold">{log.voucher.user.name}</td>
                        <td className="py-3 truncate max-w-xs">{log.voucher.offer.title}</td>
                        <td className="py-3 font-mono text-slate-500">
                          {new Date(log.scannedAt).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
                        </td>
                        <td className="py-3 text-right">
                          <span className={`px-2 py-0.5 rounded-sm text-xxs font-bold ${
                            log.status === 'SUCCESS'
                              ? 'bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600 dark:text-emerald-400'
                              : 'bg-rose-50 dark:bg-rose-950/20 text-rose-600 dark:text-rose-400'
                          }`}>
                            {log.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="py-12 text-center text-xs text-slate-500">No vouchers verified yet.</div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
