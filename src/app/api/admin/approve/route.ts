import { NextResponse } from 'next/server';
import prisma from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();

    if (!user || user.role !== 'ADMIN') {
      return NextResponse.json(
        { error: 'Unauthorized. Only platform admins can perform this action.' },
        { status: 403 }
      );
    }

    const { businessId, status } = await request.json();

    if (!businessId || !status) {
      return NextResponse.json(
        { error: 'Business ID and status are required' },
        { status: 400 }
      );
    }

    if (status !== 'APPROVED' && status !== 'REJECTED') {
      return NextResponse.json(
        { error: 'Invalid status selection. Must be APPROVED or REJECTED.' },
        { status: 400 }
      );
    }

    // Update status
    const updatedBusiness = await prisma.business.update({
      where: { id: businessId },
      data: { status },
    });

    return NextResponse.json({
      success: true,
      businessId: updatedBusiness.id,
      status: updatedBusiness.status,
    });
  } catch (error: any) {
    console.error('Admin approval error:', error);
    return NextResponse.json(
      { error: 'Internal server error processing business status' },
      { status: 500 }
    );
  }
}
