import React from 'react';
import prisma from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';
import Navbar from '@/components/navbar';
import OfferCard, { OfferWithBusiness } from '@/components/offer-card';
import { Tag, MapPin, Search, Sparkles, PhoneCall, Gift, ShieldCheck, Compass, HelpCircle, ChevronRight, Percent, Calendar, Heart, Clock } from 'lucide-react';
import Link from 'next/link';

interface SearchProps {
  searchParams: Promise<{
    search?: string;
    category?: string;
    location?: string;
  }>;
}

export default async function LandingPage({ searchParams }: SearchProps) {
  // 1. Read current user session
  const user = await getCurrentUser();

  // 2. Resolve search query parameters
  const { search = '', category = '', location = '' } = await searchParams;

  // 3. Fetch active deals from approved businesses
  const offersData = await prisma.offer.findMany({
    where: {
      active: true,
      business: {
        status: 'APPROVED',
      },
      AND: [
        category ? { category } : {},
        search
          ? {
              OR: [
                { title: { contains: search } },
                { description: { contains: search } },
                { business: { name: { contains: search } } },
              ],
            }
          : {},
        location
          ? {
              business: {
                address: { contains: location },
              },
            }
          : {},
      ],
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

  // 4. Fetch category counts dynamically to populate Left Sidebar
  const countCategory = async (catName: string) => {
    return await prisma.offer.count({
      where: {
        category: catName,
        active: true,
        business: { status: 'APPROVED' },
      },
    });
  };

  const catCounts = {
    RESTAURANT: await countCategory('RESTAURANT'),
    SPA: await countCategory('SPA'),
    SALON: await countCategory('SALON'),
    GYM: await countCategory('GYM'),
    GAMING: await countCategory('GAMING'),
    RETAIL: await countCategory('RETAIL'),
  };

  const categories = [
    { value: 'RESTAURANT', label: 'Restaurants & Cafe', count: catCounts.RESTAURANT },
    { value: 'SPA', label: 'Spas & Wellness', count: catCounts.SPA },
    { value: 'SALON', label: 'Salons & Hair Care', count: catCounts.SALON },
    { value: 'GYM', label: 'Fitness & Gyms', count: catCounts.GYM },
    { value: 'GAMING', label: 'Gaming Centers', count: catCounts.GAMING },
    { value: 'RETAIL', label: 'Retail & Shopping', count: catCounts.RETAIL },
  ];

  // 5. Select the Spotlight Deal (First offer in the array)
  const spotlightOffer = offers.length > 0 ? offers[0] : null;
  const remainingOffers = offers.length > 1 ? offers.slice(1) : [];

  // Recommended list (taking first few remaining deals)
  const recommendedDeals = remainingOffers.slice(0, 3);

  const propUser = user
    ? {
        name: user.name,
        email: user.email,
        role: user.role,
      }
    : null;

  return (
    <div className="flex flex-col min-h-screen bg-[#f8fafc] text-[#0f172a] dark:bg-[#090d16] dark:text-[#f8fafc]">
      {/* Navigation header */}
      <Navbar user={propUser} />

      {/* 1. GrabOn-Style Maroon Hero Banner */}
      <header className="relative bg-gradient-to-r from-[#991b1b] to-[#7f1d1d] dark:from-[#7f1d1d] dark:to-[#450a0a] text-white py-14 px-4 overflow-hidden border-b border-rose-955/20">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-white/10 via-transparent to-transparent -z-10" />
        <div className="max-w-none w-full px-4 md:px-12 lg:px-16 flex flex-col items-center justify-center text-center space-y-6">
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight leading-tight">
            Exclusive Vouchers, Real Local Savings
          </h1>
          <p className="text-sm sm:text-base text-rose-100 max-w-xl mx-auto leading-relaxed font-semibold">
            Save up to 50% at high-rated neighborhood restaurants, premium spas, salons, and gaming hubs near you.
          </p>

          {/* GrabOn double input search bar */}
          <form
            method="GET"
            action="/"
            className="flex flex-col sm:flex-row w-full max-w-3xl bg-white dark:bg-slate-900 rounded-2xl shadow-xl overflow-hidden divide-y sm:divide-y-0 sm:divide-x divide-slate-100 dark:divide-slate-800 border border-white/10 text-slate-800 dark:text-slate-200"
          >
            {/* Location selector */}
            <div className="flex items-center px-4 py-3 sm:py-4 flex-1 min-w-[200px]">
              <MapPin className="h-5 w-5 text-rose-600 dark:text-rose-500 mr-2 shrink-0" />
              <input
                name="location"
                type="text"
                defaultValue={location}
                placeholder="Search Location (e.g. Bangalore)..."
                className="bg-transparent text-sm w-full focus:outline-hidden text-slate-900 dark:text-white"
              />
            </div>

            {/* Keyword selector */}
            <div className="flex items-center px-4 py-3 sm:py-4 flex-2">
              <Search className="h-5 w-5 text-slate-400 mr-2 shrink-0" />
              <input
                name="search"
                type="text"
                defaultValue={search}
                placeholder="Find Offers, Deals, Coupons, Cafes..."
                className="bg-transparent text-sm w-full focus:outline-hidden text-slate-900 dark:text-white"
              />
              {category && <input type="hidden" name="category" value={category} />}
              <button
                type="submit"
                className="ml-2 rounded-xl bg-rose-600 hover:bg-rose-500 dark:bg-rose-700 dark:hover:bg-rose-600 text-white p-2.5 transition-all shadow-md shadow-rose-900/10 cursor-pointer"
              >
                <Search className="h-4.5 w-4.5" />
              </button>
            </div>
          </form>
        </div>
      </header>

      {/* 2. Glassmorphic Promo Feature Bar */}
      <section className="max-w-none w-full px-4 md:px-12 lg:px-16 -mt-6 z-10">
        <div className="grid grid-cols-1 md:grid-cols-3 bg-white dark:bg-slate-900 rounded-2xl shadow-lg border border-slate-100 dark:border-slate-800/80 divide-y md:divide-y-0 md:divide-x divide-slate-100 dark:divide-slate-800">
          <div className="flex items-center gap-3.5 p-5 justify-center">
            <div className="p-2.5 rounded-xl bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400">
              <PhoneCall className="h-5 w-5" />
            </div>
            <div className="text-left">
              <h4 className="text-sm font-extrabold text-slate-850 dark:text-white">24*7 Support Satisfaction</h4>
              <p className="text-xs text-slate-500 dark:text-slate-400 font-semibold">Immediate verification assistance</p>
            </div>
          </div>
          <div className="flex items-center gap-3.5 p-5 justify-center">
            <div className="p-2.5 rounded-xl bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400">
              <Gift className="h-5 w-5" />
            </div>
            <div className="text-left">
              <h4 className="text-sm font-extrabold text-slate-850 dark:text-white">Tell a Friend & Save 20%</h4>
              <p className="text-xs text-slate-500 dark:text-slate-400 font-semibold">Share active deal rewards</p>
            </div>
          </div>
          <div className="flex items-center gap-3.5 p-5 justify-center">
            <div className="p-2.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div className="text-left">
              <h4 className="text-sm font-extrabold text-slate-850 dark:text-white">Secure Redemption Check</h4>
              <p className="text-xs text-slate-500 dark:text-slate-400 font-semibold">Confidential QR-based verification</p>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Main Dashboard Body Layout */}
      <div className="max-w-none w-full px-4 md:px-12 lg:px-16 py-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* LEFT SIDEBAR: Categories Menu & Promo Banners */}
          <aside className="lg:col-span-3 space-y-6">
            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800/80 shadow-xs overflow-hidden">
              {/* Sidebar Header */}
              <div className="px-5 py-4 bg-slate-900 dark:bg-slate-950 text-white font-extrabold text-sm flex items-center justify-between">
                <span>Browse Categories</span>
                <Compass className="h-4 w-4 text-indigo-400" />
              </div>

              {/* Sidebar Options */}
              <div className="divide-y divide-slate-100 dark:divide-slate-800">
                <a
                  href="/"
                  className={`flex items-center justify-between px-5 py-3.5 text-xs font-bold transition-all ${
                    !category
                      ? 'bg-indigo-50/50 dark:bg-indigo-950/30 text-indigo-600 dark:text-indigo-400 border-l-4 border-indigo-600'
                      : 'text-slate-650 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-850/50 hover:text-slate-950'
                  }`}
                >
                  <span>All Active Offers</span>
                  <span className="text-xxs px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-500">
                    {offers.length}
                  </span>
                </a>

                {categories.map((cat, idx) => (
                  <a
                    key={idx}
                    href={`?category=${cat.value}${search ? `&search=${search}` : ''}${location ? `&location=${location}` : ''}`}
                    className={`flex items-center justify-between px-5 py-3.5 text-xs font-bold transition-all ${
                      category === cat.value
                        ? 'bg-indigo-50/50 dark:bg-indigo-950/30 text-indigo-600 dark:text-indigo-400 border-l-4 border-indigo-600'
                        : 'text-slate-650 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-850/50 hover:text-slate-950'
                    }`}
                  >
                    <span>{cat.label}</span>
                    <span className="text-xxs px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-500">
                      {cat.count}
                    </span>
                  </a>
                ))}
              </div>
            </div>

            {/* Sidebar Promo Ads (Domino's) */}
            <div className="bg-gradient-to-r from-blue-900 to-indigo-950 dark:from-blue-950 dark:to-slate-950 text-white rounded-2xl border border-slate-100 dark:border-slate-850/50 overflow-hidden relative shadow-xs p-5 space-y-4">
              <div className="absolute top-0 right-0 w-24 h-24 bg-blue-500/10 rounded-full blur-2xl" />
              <div className="inline-flex px-2 py-0.5 rounded-md bg-blue-500 text-[9px] font-black tracking-wider uppercase">
                Featured Partner
              </div>
              <div className="space-y-1">
                <h4 className="text-lg font-black tracking-tight leading-tight">Domino's Pizza</h4>
                <p className="text-[11px] text-blue-200/90 font-semibold leading-relaxed">
                  Get a **BUY 1 GET 1 FREE** offer on any medium/large specialty pizzas.
                </p>
              </div>
              <div className="flex justify-between items-baseline pt-2">
                <span className="text-[10px] text-blue-300 font-bold">Expires in 2 days</span>
                <span className="text-sm font-extrabold text-amber-400">BOGO Code</span>
              </div>
            </div>
          </aside>

          {/* CENTER CATALOG FEED: Spotlight Card & Grid */}
          <main className="lg:col-span-6 space-y-8">
            
            {/* GROUPON SPOTLIGHT SPOT: Large Spotlight Deal of the Day */}
            {spotlightOffer && !category && !search && (
              <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-md overflow-hidden flex flex-col">
                {/* Visual Label Banner */}
                <div className="px-5 py-2.5 bg-rose-600 text-white text-xs font-black uppercase tracking-wider flex items-center justify-between">
                  <span className="flex items-center gap-1">
                    <Sparkles className="h-4 w-4 animate-spin-slow" /> Spotlight Deal of the Day
                  </span>
                  <div className="flex items-center gap-1 font-mono text-[10px] font-bold">
                    <Clock className="h-3.5 w-3.5" /> 5 hrs 32 mins left
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-12 gap-6 p-6">
                  {/* Spotlight Image (Left / Top) */}
                  <div className="md:col-span-5 relative h-48 sm:h-56 rounded-xl overflow-hidden bg-slate-100 dark:bg-slate-950">
                    {spotlightOffer.imageUrl ? (
                      <img src={spotlightOffer.imageUrl} alt={spotlightOffer.title} className="h-full w-full object-cover" />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-slate-400">
                        <Tag className="h-10 w-10" />
                      </div>
                    )}
                    <span className="absolute top-3 left-3 px-2 py-0.5 rounded-md bg-rose-500 text-xxs font-black text-white shadow-xs">
                      {Math.round(((spotlightOffer.originalPrice - spotlightOffer.discountedPrice) / spotlightOffer.originalPrice) * 100)}% OFF
                    </span>
                  </div>

                  {/* Spotlight Pricing / Claim Details (Right / Bottom) */}
                  <div className="md:col-span-7 flex flex-col justify-between space-y-4">
                    <div className="space-y-1">
                      <span className="text-xxs font-bold text-slate-400 uppercase tracking-widest block">
                        {spotlightOffer.business.name}
                      </span>
                      <h3 className="text-lg font-black text-slate-900 dark:text-white leading-tight">
                        {spotlightOffer.title}
                      </h3>
                      <p className="text-xs text-slate-600 dark:text-slate-400 line-clamp-3">
                        {spotlightOffer.description}
                      </p>
                    </div>

                    {/* Pricing Grid */}
                    <div className="grid grid-cols-3 gap-2 bg-slate-50 dark:bg-slate-950/80 p-3 rounded-xl border border-slate-100 dark:border-slate-850/60 text-center">
                      <div className="flex flex-col">
                        <span className="text-[9px] text-slate-400 uppercase font-bold">Value</span>
                        <span className="text-xs font-bold text-slate-400 line-through">₹{spotlightOffer.originalPrice}</span>
                      </div>
                      <div className="flex flex-col">
                        <span className="text-[9px] text-slate-400 uppercase font-bold">Discount</span>
                        <span className="text-xs font-bold text-rose-500">
                          {Math.round(((spotlightOffer.originalPrice - spotlightOffer.discountedPrice) / spotlightOffer.originalPrice) * 100)}%
                        </span>
                      </div>
                      <div className="flex flex-col">
                        <span className="text-[9px] text-slate-400 uppercase font-bold">You Save</span>
                        <span className="text-xs font-bold text-emerald-500">₹{spotlightOffer.savingsAmount}</span>
                      </div>
                    </div>

                    {/* Bottom CTA Block */}
                    <div className="flex items-center justify-between pt-2">
                      <div className="flex flex-col">
                        <span className="text-xxs font-bold text-slate-400 uppercase tracking-wider">Spotlight Price</span>
                        <span className="text-2xl font-black text-slate-900 dark:text-white">₹{spotlightOffer.discountedPrice}</span>
                      </div>

                      {user ? (
                        <Link
                          href="/customer/dashboard"
                          className="flex items-center gap-1.5 rounded-xl bg-indigo-650 hover:bg-indigo-600 dark:bg-indigo-500 dark:hover:bg-indigo-600 text-white px-5 py-2.5 text-xs font-black shadow-md shadow-indigo-900/10 cursor-pointer transition-all hover:scale-102 active:scale-98"
                        >
                          Buy Voucher <ChevronRight className="h-4.5 w-4.5" />
                        </Link>
                      ) : (
                        <Link
                          href="/login"
                          className="flex items-center gap-1.5 rounded-xl bg-indigo-650 hover:bg-indigo-600 dark:bg-indigo-500 dark:hover:bg-indigo-600 text-white px-5 py-2.5 text-xs font-black shadow-md shadow-indigo-900/10 cursor-pointer transition-all hover:scale-102 active:scale-98"
                        >
                          Login to Claim <ChevronRight className="h-4.5 w-4.5" />
                        </Link>
                      )}
                    </div>
                  </div>
                </div>

                {/* Spotlight guidelines snippet */}
                <div className="px-6 py-3 bg-slate-50/50 dark:bg-slate-950/20 border-t border-slate-100 dark:border-slate-850 text-[10px] text-slate-500 dark:text-slate-450 flex items-center gap-1.5 font-semibold">
                  <Percent className="h-4.5 w-4.5 text-rose-500 shrink-0" />
                  <span>
                    Guidelines: Redeemable on all dine-in food items. Check fine print prior to voucher claim.
                  </span>
                </div>
              </div>
            )}

            {/* Title / Filters Subheader */}
            <div className="space-y-1">
              <h2 className="text-lg font-black text-slate-900 dark:text-white uppercase tracking-wider">
                {category ? `${category} Deals Catalog` : search ? 'Search Results Feed' : 'More Active Deals'}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Found {remainingOffers.length + (spotlightOffer && !category && !search ? 1 : 0)} coupons in current filter criteria
              </p>
            </div>

            {/* Standard Offers Grid */}
            {offers.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                {/* If there's a spotlight view, render other deals. Otherwise render all. */}
                {(!category && !search && spotlightOffer)
                  ? remainingOffers.map((offer) => (
                      <OfferCard key={offer.id} offer={offer} isLoggedIn={!!user} />
                    ))
                  : offers.map((offer) => (
                      <OfferCard key={offer.id} offer={offer} isLoggedIn={!!user} />
                    ))}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center text-center p-16 rounded-2xl border border-dashed border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-4">
                <Compass className="h-12 w-12 text-slate-400 dark:text-slate-650 animate-spin-slow" />
                <div className="space-y-1">
                  <h3 className="text-md font-bold text-slate-900 dark:text-white">No matches found</h3>
                  <p className="text-xs text-slate-550 dark:text-slate-400 max-w-xs leading-relaxed">
                    We couldn't locate any active offers matching your current location or keywords filters.
                  </p>
                </div>
                <Link href="/" className="text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:underline">
                  Clear search filters
                </Link>
              </div>
            )}
          </main>

          {/* RIGHT SIDEBAR: Recommended Carousel & How it Works */}
          <aside className="lg:col-span-3 space-y-6">
            
            {/* Recommended deals panel list */}
            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800/80 p-5 shadow-xs space-y-4">
              <h3 className="text-xs font-black text-slate-850 dark:text-white uppercase tracking-wider flex items-center gap-1.5">
                <Heart className="h-4 w-4 text-rose-500 fill-rose-500" /> Recommended For You
              </h3>

              {recommendedDeals.length > 0 ? (
                <div className="space-y-3.5">
                  {recommendedDeals.map((rec, idx) => {
                    const discount = Math.round(((rec.originalPrice - rec.discountedPrice) / rec.originalPrice) * 100);
                    return (
                      <Link
                        key={idx}
                        href="/customer/dashboard"
                        className="flex items-center gap-3.5 group hover:bg-slate-50/50 dark:hover:bg-slate-950/20 p-2 rounded-xl border border-transparent hover:border-slate-100 dark:hover:border-slate-850 transition-all"
                      >
                        {/* Thumbnail */}
                        <div className="h-12 w-12 rounded-lg bg-slate-100 dark:bg-slate-950 overflow-hidden shrink-0">
                          {rec.imageUrl ? (
                            <img src={rec.imageUrl} alt={rec.title} className="h-full w-full object-cover" />
                          ) : (
                            <div className="flex h-full w-full items-center justify-center text-slate-400">
                              <Tag className="h-5 w-5" />
                            </div>
                          )}
                        </div>

                        {/* Title and Pricing */}
                        <div className="flex-1 min-w-0 space-y-0.5">
                          <h4 className="text-xs font-extrabold text-slate-900 dark:text-white truncate group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-all">
                            {rec.title}
                          </h4>
                          <div className="flex items-center gap-1.5 text-[10px]">
                            <span className="font-black text-slate-800 dark:text-slate-200">₹{rec.discountedPrice}</span>
                            <span className="text-rose-500 font-extrabold">{discount}% OFF</span>
                          </div>
                        </div>
                      </Link>
                    );
                  })}
                </div>
              ) : (
                <p className="text-xxs text-slate-400 leading-relaxed">
                  More active deal listings will trigger recommended selections.
                </p>
              )}
            </div>

            {/* How it works banner */}
            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800/80 p-5 shadow-xs space-y-4">
              <h3 className="text-xs font-black text-slate-850 dark:text-white uppercase tracking-wider flex items-center gap-1.5">
                <HelpCircle className="h-4 w-4 text-indigo-500" /> How CouponHub Works
              </h3>
              
              <div className="space-y-4 pt-1">
                <div className="flex gap-3 text-xs leading-relaxed">
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-indigo-50 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400 font-extrabold">
                    1
                  </span>
                  <div>
                    <h5 className="font-bold text-slate-850 dark:text-white">Discover & Buy</h5>
                    <p className="text-xxs text-slate-500 dark:text-slate-400">Explore premium discounts and checkout securely via sandbox.</p>
                  </div>
                </div>

                <div className="flex gap-3 text-xs leading-relaxed">
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-indigo-50 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400 font-extrabold">
                    2
                  </span>
                  <div>
                    <h5 className="font-bold text-slate-850 dark:text-white">Get Secure Ticket</h5>
                    <p className="text-xxs text-slate-500 dark:text-slate-400">Find your ticket inside wallet. Alphanumeric code is masked for security.</p>
                  </div>
                </div>

                <div className="flex gap-3 text-xs leading-relaxed">
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-indigo-50 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400 font-extrabold">
                    3
                  </span>
                  <div>
                    <h5 className="font-bold text-slate-850 dark:text-white">Scan & Redeem</h5>
                    <p className="text-xxs text-slate-500 dark:text-slate-400">Present your QR code to the merchant staff on visit checks to redeem.</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Sidebar Promo Ads 2 (Nykaa/Beauty) */}
            <div className="bg-gradient-to-r from-rose-900 to-rose-950 dark:from-rose-950 dark:to-slate-950 text-white rounded-2xl border border-slate-100 dark:border-slate-850/50 overflow-hidden relative shadow-xs p-5 space-y-4">
              <div className="absolute top-0 right-0 w-24 h-24 bg-rose-500/10 rounded-full blur-2xl" />
              <div className="inline-flex px-2 py-0.5 rounded-md bg-rose-500 text-[9px] font-black tracking-wider uppercase">
                Featured Partner
              </div>
              <div className="space-y-1">
                <h4 className="text-lg font-black tracking-tight leading-tight">Nykaa Cosmetics</h4>
                <p className="text-[11px] text-rose-200/90 font-semibold leading-relaxed">
                  Pink Friday Sale is on! Enjoy flat **40% OFF** on luxury cosmetics.
                </p>
              </div>
              <div className="flex justify-between items-baseline pt-2">
                <span className="text-[10px] text-rose-300 font-bold">Valid for 3 days</span>
                <span className="text-sm font-extrabold text-rose-300">CLAIM DEAL</span>
              </div>
            </div>

          </aside>
        </div>
      </div>

      {/* Footer banner */}
      <footer className="bg-white dark:bg-slate-950 border-t border-slate-105 dark:border-slate-900/60 py-10 text-center text-xs text-slate-500 dark:text-slate-450 mt-auto">
        <div className="max-w-none w-full px-4 md:px-12 lg:px-16 space-y-3">
          <p>© {new Date().getFullYear()} CouponHub. Inspired by premium local deal networks.</p>
          <div className="flex items-center justify-center gap-4 font-bold text-indigo-600 dark:text-indigo-400">
            <Link href="/" className="hover:underline">Home</Link>
            <span>•</span>
            <Link href="/register" className="hover:underline">Business Sign Up</Link>
            <span>•</span>
            <Link href="/login" className="hover:underline">Autofill Sandbox Logins</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
