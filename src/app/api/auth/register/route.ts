import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import prisma from '@/lib/db';
import { hashPassword, signJWT } from '@/lib/auth';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { name, email, password, role } = body;

    if (!name || !email || !password || !role) {
      return NextResponse.json(
        { error: 'Name, email, password, and role are required' },
        { status: 400 }
      );
    }

    if (role !== 'CUSTOMER' && role !== 'MERCHANT') {
      return NextResponse.json(
        { error: 'Invalid role selection' },
        { status: 400 }
      );
    }

    // Check if email already exists
    const existingUser = await prisma.user.findUnique({
      where: { email: email.toLowerCase() },
    });

    if (existingUser) {
      return NextResponse.json(
        { error: 'Email already registered' },
        { status: 400 }
      );
    }

    // Hash password
    const hashedPassword = hashPassword(password);

    // Create user and (optional) business in a transaction
    const result = await prisma.$transaction(async (tx) => {
      // Create User
      const user = await tx.user.create({
        data: {
          name,
          email: email.toLowerCase(),
          passwordHash: hashedPassword,
          role,
        },
      });

      // If merchant, create their pending business profile
      if (role === 'MERCHANT') {
        const { businessName, businessCategory, businessPhone, businessAddress, businessDescription } = body;

        if (!businessName || !businessCategory || !businessPhone || !businessAddress || !businessDescription) {
          throw new Error('All business profile details are required for merchants');
        }

        await tx.business.create({
          data: {
            name: businessName,
            description: businessDescription,
            category: businessCategory,
            phone: businessPhone,
            address: businessAddress,
            status: 'PENDING',
            ownerId: user.id,
            logoUrl: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=400&q=80', // generic business image
          },
        });
      }

      return user;
    });

    // Sign session token
    const token = await signJWT({
      userId: result.id,
      name: result.name,
      email: result.email,
      role: result.role,
    });

    // Set cookie
    const cookieStore = await cookies();
    cookieStore.set('session-token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: 60 * 60 * 24 * 7, // 7 days
    });

    return NextResponse.json({
      user: {
        id: result.id,
        name: result.name,
        email: result.email,
        role: result.role,
      },
    });
  } catch (error: any) {
    console.error('Registration error:', error);
    return NextResponse.json(
      { error: error.message || 'Internal server error during registration' },
      { status: 500 }
    );
  }
}
