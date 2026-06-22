import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding database...');

  // Clean existing tables
  await prisma.redemptionLog.deleteMany({});
  await prisma.voucher.deleteMany({});
  await prisma.purchase.deleteMany({});
  await prisma.offer.deleteMany({});
  await prisma.business.deleteMany({});
  await prisma.user.deleteMany({});

  // Hash passwords
  const adminHash = bcrypt.hashSync('AdminPassword123', 10);
  const merchantHash = bcrypt.hashSync('MerchantPassword123', 10);
  const customerHash = bcrypt.hashSync('CustomerPassword123', 10);

  // Create Users
  const admin = await prisma.user.create({
    data: {
      name: 'Hub Admin',
      email: 'admin@couponhub.com',
      passwordHash: adminHash,
      role: 'ADMIN',
    },
  });

  const merchant = await prisma.user.create({
    data: {
      name: 'John Merchant',
      email: 'merchant@gourmet.com',
      passwordHash: merchantHash,
      role: 'MERCHANT',
    },
  });

  const customer = await prisma.user.create({
    data: {
      name: 'Jane Customer',
      email: 'customer@couponhub.com',
      passwordHash: customerHash,
      role: 'CUSTOMER',
    },
  });

  console.log('Users created successfully:');
  console.log(`- Admin: ${admin.email}`);
  console.log(`- Merchant: ${merchant.email}`);
  console.log(`- Customer: ${customer.email}`);

  // Create Businesses
  const bistro = await prisma.business.create({
    data: {
      name: 'Gourmet Bistro & Cafe',
      description: 'Experience fine dining with artisan coffees, signature wood-fired pizzas, and exquisite desserts in a cozy glasshouse atmosphere.',
      address: '102 Green Glen Layout, Outer Ring Road, Bangalore, KA 560103',
      phone: '+91 98765 43210',
      category: 'RESTAURANT',
      logoUrl: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=400&q=80',
      status: 'APPROVED',
      ownerId: merchant.id,
    },
  });

  const auraSpa = await prisma.business.create({
    data: {
      name: 'Aura Luxury Spa & Salon',
      description: 'Rejuvenate your body and mind with our professional massages, organic skin facials, and luxury hair treatments.',
      address: '45 Lotus Boulevard, Sector 15, Bangalore, KA 560001',
      phone: '+91 87654 32109',
      category: 'SPA',
      logoUrl: 'https://images.unsplash.com/photo-1540555700478-4be289fbecef?auto=format&fit=crop&w=400&q=80',
      status: 'APPROVED',
      ownerId: merchant.id,
    },
  });

  const alphaGym = await prisma.business.create({
    data: {
      name: 'Alpha Fitness Gym & CrossFit',
      description: 'State-of-the-art strength equipment, certified coaches, HIIT, and dedicated crossfit zones for ultimate physical gains.',
      address: '89 Flex Road, HSR Sector 2, Bangalore, KA 560102',
      phone: '+91 76543 21098',
      category: 'GYM',
      logoUrl: 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&w=400&q=80',
      status: 'PENDING', // PENDING so that Admin approval dashboard has items to display!
      ownerId: merchant.id,
    },
  });

  console.log('Businesses created successfully:');
  console.log(`- Bistro (APPROVED): ${bistro.id}`);
  console.log(`- Aura Spa (APPROVED): ${auraSpa.id}`);
  console.log(`- Alpha Gym (PENDING approval): ${alphaGym.id}`);

  // Create Offers
  const now = new Date();
  const thirtyDaysLater = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);

  const offer1 = await prisma.offer.create({
    data: {
      title: '₹1000 Dinner Dining Voucher',
      description: 'Get a flat ₹1000 worth of delicious dining items on the entire food & beverage menu for only ₹699.',
      originalPrice: 1000,
      discountedPrice: 699,
      savingsAmount: 301,
      imageUrl: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=800&q=80',
      category: 'RESTAURANT',
      active: true,
      terms: 'Valid on dine-in only.\nCannot be combined with other offers/promotions.\nValid all days except major public holidays.\nOne voucher redeemable per table visit.',
      expirationDate: thirtyDaysLater,
      businessId: bistro.id,
    },
  });

  const offer2 = await prisma.offer.create({
    data: {
      title: 'Artisan Pizza & Coffee Combo for Two',
      description: 'Savor any 1 Large Wood-Fired Pizza and 2 Premium Brewed Coffees (worth ₹850) for just ₹499.',
      originalPrice: 850,
      discountedPrice: 499,
      savingsAmount: 351,
      imageUrl: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=800&q=80',
      category: 'RESTAURANT',
      active: true,
      terms: 'Valid for dine-in & takeaway.\nAvailable Monday to Friday between 11:00 AM and 6:00 PM.\nValid for any pizza on the standard menu.',
      expirationDate: thirtyDaysLater,
      businessId: bistro.id,
    },
  });

  const offer3 = await prisma.offer.create({
    data: {
      title: '90-min Full Body Swedish Massage & Aroma Therapy',
      description: 'Unwind and melt away stress with a full body massage + organic oils + custom herbal steam bath (worth ₹2000) for ₹1199.',
      originalPrice: 2000,
      discountedPrice: 1199,
      savingsAmount: 801,
      imageUrl: 'https://images.unsplash.com/photo-1519699047748-de8e457a634e?auto=format&fit=crop&w=800&q=80',
      category: 'SPA',
      active: true,
      terms: 'Prior booking (24h in advance) is mandatory.\nValid for both men and women.\nIncludes shower & green tea refreshments.',
      expirationDate: thirtyDaysLater,
      businessId: auraSpa.id,
    },
  });

  console.log('Offers created successfully:');
  console.log(`- Bistro Dining Offer: ${offer1.title}`);
  console.log(`- Bistro Pizza Combo: ${offer2.title}`);
  console.log(`- Aura Spa Swedish Massage: ${offer3.title}`);

  console.log('Database seeding completed successfully!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
