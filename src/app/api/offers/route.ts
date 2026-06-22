import { NextResponse } from 'next/server';
import prisma from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();

    if (!user || user.role !== 'MERCHANT') {
      return NextResponse.json(
        { error: 'Unauthorized. Only merchant accounts can create offers.' },
        { status: 403 }
      );
    }

    const business = await prisma.business.findFirst({
      where: { ownerId: user.userId },
    });

    if (!business) {
      return NextResponse.json(
        { error: 'No business profile associated with this account. Please register your business.' },
        { status: 400 }
      );
    }

    const {
      title,
      description,
      originalPrice,
      discountedPrice,
      imageUrl,
      category,
      terms,
      expirationDate,
    } = await request.json();

    if (!title || !description || originalPrice === undefined || discountedPrice === undefined || !category || !terms || !expirationDate) {
      return NextResponse.json(
        { error: 'Please provide all required fields' },
        { status: 400 }
      );
    }

    const origPrice = parseFloat(originalPrice);
    const discPrice = parseFloat(discountedPrice);

    if (isNaN(origPrice) || isNaN(discPrice) || origPrice <= 0 || discPrice <= 0) {
      return NextResponse.json(
        { error: 'Prices must be valid positive numbers' },
        { status: 400 }
      );
    }

    if (discPrice >= origPrice) {
      return NextResponse.json(
        { error: 'Discounted price must be less than the original price' },
        { status: 400 }
      );
    }

    const savingsAmount = origPrice - discPrice;

    // Create the offer
    const offer = await prisma.offer.create({
      data: {
        title,
        description,
        originalPrice: origPrice,
        discountedPrice: discPrice,
        savingsAmount,
        imageUrl: imageUrl || 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=800&q=80', // default grocery/shop image
        category,
        terms,
        expirationDate: new Date(expirationDate),
        businessId: business.id,
      },
    });

    return NextResponse.json({
      success: true,
      offerId: offer.id,
    });
  } catch (error: any) {
    console.error('Create offer error:', error);
    return NextResponse.json(
      { error: 'Internal server error creating offer' },
      { status: 500 }
    );
  }
}

export async function GET(request: Request) {
  try {
    const user = await getCurrentUser();

    if (!user || user.role !== 'MERCHANT') {
      return NextResponse.json(
        { error: 'Unauthorized.' },
        { status: 403 }
      );
    }

    const business = await prisma.business.findFirst({
      where: { ownerId: user.userId },
    });

    if (!business) {
      return NextResponse.json([], { status: 200 });
    }

    const offers = await prisma.offer.findMany({
      where: { businessId: business.id },
      orderBy: { createdAt: 'desc' },
    });

    return NextResponse.json(offers);
  } catch (error) {
    console.error('Fetch merchant offers error:', error);
    return NextResponse.json(
      { error: 'Internal server error fetching offers' },
      { status: 500 }
    );
  }
}
