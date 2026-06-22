import React from 'react';
import prisma from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';
import Navbar from '@/components/navbar';
import CustomerDashboardClient from './customer-dashboard-client';
import { OfferWithBusiness } from '@/components/offer-card';

export default async function CustomerDashboardPage() {
  const user = await getCurrentUser();

  if (!user || user.role !== 'CUSTOMER') {
    // Middleware handles redirection, this is a fallback
    return (
      <div className="flex h-screen items-center justify-center">
        <p className="text-sm font-semibold text-slate-500">Access Denied. Redirecting...</p>
      </div>
    );
  }

  // Fetch approved offers
  const offersData = await prisma.offer.findMany({
    where: {
      active: true,
      business: {
        status: 'APPROVED',
      },
    },
    include: {
      business: {
        select: {
          name: true,
          address: true,
        },
      },
    },
    orderBy: {
      createdAt: 'desc',
    },
  });

  const offers = offersData as unknown as OfferWithBusiness[];

  // Clean user format for prop passing
  const propUser = {
    name: user.name,
    email: user.email,
    role: user.role,
  };

  return (
    <div className="flex flex-col min-h-screen">
      <Navbar user={propUser} />
      <main className="flex-1 max-w-none w-full px-4 md:px-12 lg:px-16 py-8">
        <CustomerDashboardClient offers={offers} user={propUser} />
      </main>
    </div>
  );
}
