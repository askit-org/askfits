'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { RefreshCw, ShieldCheck, Truck } from 'lucide-react';

export function Footer() {
  const pathname = usePathname();

  if (pathname?.startsWith('/admin')) {
    return null;
  }
  return (
    <footer className="mt-16 border-t border-[#EAE6DF] bg-[#FAF9F7] text-[#696B79]">
      <div className="mx-auto max-w-[1440px] px-4 py-12 lg:px-8">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-4">
          <div>
            <h4 className="mb-4 text-xs font-bold tracking-wider text-[#111114] uppercase">
              Sections &amp; Genders
            </h4>
            <ul className="space-y-2 text-xs">
              <li><Link href="/search?section=shop" className="hover:text-[#111114]">Design Fashion</Link></li>
              <li><Link href="/search?section=thrift" className="hover:text-[#111114]">Thrift Store (1-of-1)</Link></li>
              <li><Link href="/search?gender=Men" className="hover:text-[#111114]">Men (2XL–6XL)</Link></li>
              <li><Link href="/search?gender=Women" className="hover:text-[#111114]">Women (2XL–6XL)</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="mb-4 text-xs font-bold tracking-wider text-[#111114] uppercase">
              Categories
            </h4>
            <ul className="space-y-2 text-xs">
              <li><Link href="/search?category=Jeans" className="hover:text-[#111114]">Jeans</Link></li>
              <li><Link href="/search?category=Shirts" className="hover:text-[#111114]">Shirts</Link></li>
              <li><Link href="/search?category=T-Shirts" className="hover:text-[#111114]">T-Shirts</Link></li>
              <li><Link href="/search?category=Jackets" className="hover:text-[#111114]">Jackets</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="mb-4 text-xs font-bold tracking-wider text-[#111114] uppercase">
              Customer Care
            </h4>
            <ul className="space-y-2 text-xs">
              <li><Link href="/orders" className="hover:text-[#111114]">Track Orders</Link></li>
              <li><Link href="/cart" className="hover:text-[#111114]">Shopping Bag</Link></li>
              <li><Link href="/privacy" className="hover:text-[#111114]">Privacy Policy</Link></li>
              <li><Link href="/terms" className="hover:text-[#111114]">Terms of Service</Link></li>
            </ul>
          </div>

          <div className="space-y-4">
            <div className="flex items-start gap-3">
              <ShieldCheck className="h-5 w-5 shrink-0 text-[#111114]" />
              <p className="text-xs">
                <strong className="text-[#111114]">AUTHENTICATED THRIFT</strong>{' '}
                — 1-of-1 vintage pieces, steam-sanitized &amp; inspected.
              </p>
            </div>
            <div className="flex items-start gap-3">
              <RefreshCw className="h-5 w-5 shrink-0 text-[#111114]" />
              <p className="text-xs">
                <strong className="text-[#111114]">7-DAY SIZE EXCHANGE</strong>{' '}
                on all Design Fashion items.
              </p>
            </div>
            <div className="flex items-start gap-3">
              <Truck className="h-5 w-5 shrink-0 text-[#111114]" />
              <p className="text-xs">
                <strong className="text-[#111114]">FREE DELIVERY</strong> above
                ₹999 across India.
              </p>
            </div>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-2 border-t border-[#EAE6DF] pt-6 text-xs text-[#94969F] sm:flex-row">
          <p>© 2026 AskFits by Askit Studio. Built for Big &amp; Tall Fits.</p>
          <p>Men &amp; Women • Jeans, Shirts, T-Shirts &amp; Jackets</p>
        </div>
      </div>
    </footer>
  );
}
