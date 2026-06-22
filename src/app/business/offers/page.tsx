import React from 'react';
import prisma from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';
import Navbar from '@/components/navbar';
import OffersClient from './offers-client';
import { Offer } from './offers-client';

export default async function BusinessOffersPage() {
  const user = await getCurrentUser();

  if (!user || user.role !== 'MERCHANT') {
    return (
      <div className="flex h-screen items-center justify-center">
        <p className="text-sm font-semibold text-slate-500">Access Denied. Redirecting...</p>
      </div>
    );
  }

  // Find Merchant Business
  const business = await prisma.business.findFirst({
    where: { ownerId: user.userId },
  });

  if (!business) {
    return (
      <div className="flex h-screen items-center justify-center">
        <p className="text-sm font-semibold text-slate-500">No active business associated with this merchant account.</p>
      </div>
    );
  }

  // Fetch Offers
  const offersData = await prisma.offer.findMany({
    where: { businessId: business.id },
    orderBy: { createdAt: 'desc' },
  });

  const offers = offersData as unknown as Offer[];

  const propUser = {
    name: user.name,
    email: user.email,
    role: user.role,
  };

  return (
    <div className="flex flex-col min-h-screen">
      <Navbar user={propUser} />
      <main className="flex-1 max-w-none w-full px-4 md:px-12 lg:px-16 py-8">
        <OffersClient offers={offers} />
      </main>
    </div>
  );
}
