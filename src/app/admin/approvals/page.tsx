import React from 'react';
import prisma from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';
import Navbar from '@/components/navbar';
import ApprovalsClient from './approvals-client';
import { BusinessWithOwner } from './approvals-client';

export default async function AdminApprovalsPage() {
  const user = await getCurrentUser();

  if (!user || user.role !== 'ADMIN') {
    return (
      <div className="flex h-screen items-center justify-center">
        <p className="text-sm font-semibold text-slate-500">Access Denied. Redirecting...</p>
      </div>
    );
  }

  // Fetch all registered businesses along with their owner details
  const businessesData = await prisma.business.findMany({
    include: {
      owner: {
        select: {
          name: true,
          email: true,
        },
      },
    },
    orderBy: {
      createdAt: 'desc',
    },
  });

  const businesses = businessesData as unknown as BusinessWithOwner[];

  const propUser = {
    name: user.name,
    email: user.email,
    role: user.role,
  };

  return (
    <div className="flex flex-col min-h-screen">
      <Navbar user={propUser} />
      <main className="flex-1 max-w-none w-full px-4 md:px-12 lg:px-16 py-8">
        <ApprovalsClient businesses={businesses} />
      </main>
    </div>
  );
}
