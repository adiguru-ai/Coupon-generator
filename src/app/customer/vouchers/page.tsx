import React from 'react';
import prisma from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';
import Navbar from '@/components/navbar';
import VouchersClient from './vouchers-client';
import { VoucherWithOffer } from './vouchers-client';

export default async function CustomerVouchersPage() {
  const user = await getCurrentUser();

  if (!user || user.role !== 'CUSTOMER') {
    return (
      <div className="flex h-screen items-center justify-center">
        <p className="text-sm font-semibold text-slate-500">Access Denied. Redirecting...</p>
      </div>
    );
  }

  // Fetch current user vouchers
  const vouchersData = await prisma.voucher.findMany({
    where: {
      userId: user.userId,
    },
    include: {
      offer: {
        select: {
          title: true,
          description: true,
          terms: true,
          category: true,
          business: {
            select: {
              name: true,
              address: true,
            },
          },
        },
      },
    },
    orderBy: {
      createdAt: 'desc',
    },
  });

  const vouchers = vouchersData as unknown as VoucherWithOffer[];

  const propUser = {
    name: user.name,
    email: user.email,
    role: user.role,
  };

  return (
    <div className="flex flex-col min-h-screen">
      <Navbar user={propUser} />
      <main className="flex-1 max-w-none w-full px-4 md:px-12 lg:px-16 py-8">
        <VouchersClient vouchers={vouchers} />
      </main>
    </div>
  );
}
