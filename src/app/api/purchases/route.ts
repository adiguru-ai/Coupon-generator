import { NextResponse } from 'next/server';
import prisma from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';

// Helper to generate a unique voucher code (e.g., CH-AAAA-BBBB)
function generateVoucherCode(): string {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  const segment1 = Array.from({ length: 4 }, () => chars[Math.floor(Math.random() * chars.length)]).join('');
  const segment2 = Array.from({ length: 4 }, () => chars[Math.floor(Math.random() * chars.length)]).join('');
  return `CH-${segment1}-${segment2}`;
}

export async function POST(request: Request) {
  try {
    // 1. Verify User Session
    const user = await getCurrentUser();
    if (!user || user.role !== 'CUSTOMER') {
      return NextResponse.json(
        { error: 'Unauthorized. Only customers can make purchases.' },
        { status: 403 }
      );
    }

    const { offerId, quantity = 1 } = await request.json();

    if (!offerId) {
      return NextResponse.json(
        { error: 'Offer ID is required' },
        { status: 400 }
      );
    }

    // 2. Fetch Offer Details
    const offer = await prisma.offer.findUnique({
      where: { id: offerId },
      include: { business: true },
    });

    if (!offer) {
      return NextResponse.json(
        { error: 'Offer not found' },
        { status: 404 }
      );
    }

    if (!offer.active) {
      return NextResponse.json(
        { error: 'This offer is no longer active' },
        { status: 400 }
      );
    }

    if (new Date(offer.expirationDate) < new Date()) {
      return NextResponse.json(
        { error: 'This offer has expired' },
        { status: 400 }
      );
    }

    const totalAmount = offer.discountedPrice * quantity;

    // 3. Create Purchase & Voucher in a Database Transaction
    const result = await prisma.$transaction(async (tx) => {
      // Create Purchase Record
      const purchase = await tx.purchase.create({
        data: {
          userId: user.userId,
          offerId: offer.id,
          amount: totalAmount,
          quantity,
          status: 'SUCCESS',
          paymentMethod: 'MOCK_CARD',
        },
      });

      // Create Vouchers based on quantity purchased
      const vouchers = [];
      for (let i = 0; i < quantity; i++) {
        let uniqueCode = generateVoucherCode();

        // Ensure uniqueness (loop check)
        let isUnique = false;
        let attempts = 0;
        while (!isUnique && attempts < 5) {
          const existing = await tx.voucher.findUnique({
            where: { code: uniqueCode },
          });
          if (!existing) {
            isUnique = true;
          } else {
            uniqueCode = generateVoucherCode();
            attempts++;
          }
        }

        const voucher = await tx.voucher.create({
          data: {
            code: uniqueCode,
            purchaseId: purchase.id,
            userId: user.userId,
            offerId: offer.id,
            expirationDate: offer.expirationDate,
            status: 'ACTIVE',
          },
        });
        vouchers.push(voucher);
      }

      return { purchase, vouchers };
    });

    return NextResponse.json({
      success: true,
      purchaseId: result.purchase.id,
      voucherCount: result.vouchers.length,
      vouchers: result.vouchers.map(v => ({ id: v.id, code: v.code })),
    });
  } catch (error: any) {
    console.error('Purchase processing error:', error);
    return NextResponse.json(
      { error: 'Internal server error processing purchase' },
      { status: 500 }
    );
  }
}
