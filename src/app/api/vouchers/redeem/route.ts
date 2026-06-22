import { NextResponse } from 'next/server';
import prisma from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';

export async function POST(request: Request) {
  let requestCode = '';
  let activeBusiness: any = null;
  const user = await getCurrentUser();

  try {
    // 1. Verify User Session is a Merchant
    if (!user || user.role !== 'MERCHANT') {
      return NextResponse.json(
        { error: 'Unauthorized. Only merchant accounts can redeem vouchers.' },
        { status: 403 }
      );
    }

    // 2. Fetch Merchant's Business Profile
    activeBusiness = await prisma.business.findFirst({
      where: { ownerId: user.userId },
    });

    if (!activeBusiness) {
      return NextResponse.json(
        { error: 'No business profile associated with this merchant account.' },
        { status: 400 }
      );
    }

    if (activeBusiness.status !== 'APPROVED') {
      return NextResponse.json(
        { error: `Redemption blocked. Your business status is currently: ${activeBusiness.status}` },
        { status: 403 }
      );
    }

    const { code } = await request.json();
    requestCode = code;

    if (!code) {
      return NextResponse.json(
        { error: 'Voucher code is required' },
        { status: 400 }
      );
    }

    // 3. Locate Voucher in Database
    const voucher = await prisma.voucher.findUnique({
      where: { code: code.trim() },
      include: {
        offer: true,
        user: {
          select: { name: true, email: true },
        },
      },
    });

    // VALIDATION RULE 1: Fake/Non-existent Voucher
    if (!voucher) {
      // Create failure log
      await prisma.redemptionLog.create({
        data: {
          voucherId: 'unknown',
          businessId: activeBusiness.id,
          redeemedByUserId: user.userId,
          status: 'FAILURE',
          details: `Attempted redemption of invalid code: "${code}"`,
        },
      });

      return NextResponse.json(
        { error: 'Invalid voucher code. This voucher does not exist in our records.' },
        { status: 404 }
      );
    }

    // VALIDATION RULE 2: Voucher belongs to another business
    if (voucher.offer.businessId !== activeBusiness.id) {
      await prisma.redemptionLog.create({
        data: {
          voucherId: voucher.id,
          businessId: activeBusiness.id,
          redeemedByUserId: user.userId,
          status: 'FAILURE',
          details: `Attempted to redeem a voucher for another business: Offer "${voucher.offer.title}" from Business ID ${voucher.offer.businessId}`,
        },
      });

      return NextResponse.json(
        { error: 'This voucher belongs to a different business and cannot be redeemed here.' },
        { status: 400 }
      );
    }

    // VALIDATION RULE 3: Voucher is already redeemed
    if (voucher.status === 'REDEEMED' || voucher.redeemedAt) {
      await prisma.redemptionLog.create({
        data: {
          voucherId: voucher.id,
          businessId: activeBusiness.id,
          redeemedByUserId: user.userId,
          status: 'FAILURE',
          details: `Double redemption attempt. Voucher code: "${code}"`,
        },
      });

      return NextResponse.json(
        { error: `Voucher was already redeemed on ${new Date(voucher.redeemedAt!).toLocaleDateString('en-IN', {
          day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit'
        })}` },
        { status: 400 }
      );
    }

    // VALIDATION RULE 4: Voucher has expired
    if (new Date(voucher.expirationDate) < new Date() || voucher.status === 'EXPIRED') {
      await prisma.redemptionLog.create({
        data: {
          voucherId: voucher.id,
          businessId: activeBusiness.id,
          redeemedByUserId: user.userId,
          status: 'FAILURE',
          details: `Attempted redemption of expired voucher. Code: "${code}", Expiry: ${voucher.expirationDate}`,
        },
      });

      return NextResponse.json(
        { error: `This voucher expired on ${new Date(voucher.expirationDate).toLocaleDateString('en-IN')}` },
        { status: 400 }
      );
    }

    // 4. Redemptions succeed - run in a transaction
    await prisma.$transaction(async (tx) => {
      // Update Voucher status
      await tx.voucher.update({
        where: { id: voucher.id },
        data: {
          status: 'REDEEMED',
          redeemedAt: new Date(),
          redeemedByBusinessId: activeBusiness.id,
        },
      });

      // Write audit log
      await tx.redemptionLog.create({
        data: {
          voucherId: voucher.id,
          businessId: activeBusiness.id,
          redeemedByUserId: user.userId,
          status: 'SUCCESS',
          details: `Voucher for "${voucher.offer.title}" successfully redeemed for customer ${voucher.user.name}`,
        },
      });
    });

    return NextResponse.json({
      success: true,
      offerTitle: voucher.offer.title,
      customerName: voucher.user.name,
      redeemedAt: new Date(),
    });
  } catch (error: any) {
    console.error('Redemption error:', error);
    
    // Log failure if possible
    if (activeBusiness && requestCode) {
      try {
        await prisma.redemptionLog.create({
          data: {
            voucherId: 'error',
            businessId: activeBusiness.id,
            redeemedByUserId: user?.userId || 'unknown',
            status: 'FAILURE',
            details: `Internal server error: ${error.message}`,
          },
        });
      } catch (logErr) {
        console.error('Failed logging redemption error', logErr);
      }
    }

    return NextResponse.json(
      { error: 'Internal server error processing redemption' },
      { status: 500 }
    );
  }
}
