import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'CouponHub | Save Money & Support Local Businesses',
  description: 'The ultimate local commerce marketplace. Discover discounted dining, salon, gym, spa, and gaming offers. Purchase secure QR-based digital vouchers instantly.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col bg-[#fafafa] text-[#0f172a] dark:bg-[#090d16] dark:text-[#f8fafc]">
        {children}
      </body>
    </html>
  );
}
