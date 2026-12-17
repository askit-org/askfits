import Link from 'next/link';
import { RefreshCw, ShieldCheck, Truck } from 'lucide-react';

export function Footer() {
  return (
    <footer className="mt-16 border-t border-[#EAEAEC] bg-[#FAFBFC] text-[#696B79]">
      <div className="mx-auto max-w-[1440px] px-4 py-12 lg:px-8">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-4">
          <div>
            <h4 className="mb-4 text-xs font-bold tracking-wider text-[#282C3F] uppercase">
              Online Shopping
            </h4>
            <ul className="space-y-2 text-xs">
              <li><Link href="/search?gender=Men" className="hover:text-[#282C3F]">Men</Link></li>
              <li><Link href="/search?gender=Women" className="hover:text-[#282C3F]">Women</Link></li>
              <li><Link href="/search?gender=Kids" className="hover:text-[#282C3F]">Kids</Link></li>
              <li><Link href="/search?q=Street" className="hover:text-[#282C3F]">AskFits Streetwear</Link></li>
              <li><Link href="/search?q=Studio" className="hover:text-[#282C3F]">AskFits Studio</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="mb-4 text-xs font-bold tracking-wider text-[#282C3F] uppercase">
              Customer Policies
            </h4>
            <ul className="space-y-2 text-xs">
              <li><Link href="/orders" className="hover:text-[#282C3F]">Track Orders</Link></li>
              <li><Link href="/cart" className="hover:text-[#282C3F]">Shopping Bag</Link></li>
              <li><span className="cursor-default">14-Day Easy Returns</span></li>
              <li><span className="cursor-default">Shipping &amp; Delivery</span></li>
            </ul>
          </div>

          <div>
            <h4 className="mb-4 text-xs font-bold tracking-wider text-[#282C3F] uppercase">
              Operations
            </h4>
            <ul className="space-y-2 text-xs">
              <li><Link href="/admin" className="font-semibold text-[#FF3F6C] hover:underline">Back Office / Admin Panel</Link></li>
              <li><span className="cursor-default">Askit Studio Org</span></li>
              <li><span className="cursor-default">Coupon: ASKFITS10 / FIRST20</span></li>
            </ul>
          </div>

          <div className="space-y-4">
            <div className="flex items-start gap-3">
              <ShieldCheck className="h-6 w-6 shrink-0 text-[#282C3F]" />
              <p className="text-xs">
                <strong className="text-[#282C3F]">100% ORIGINAL</strong>{' '}
                guarantee for all AskFits clothing &amp; studio drops.
              </p>
            </div>
            <div className="flex items-start gap-3">
              <RefreshCw className="h-6 w-6 shrink-0 text-[#282C3F]" />
              <p className="text-xs">
                <strong className="text-[#282C3F]">Return within 14 days</strong>{' '}
                of receiving your order.
              </p>
            </div>
            <div className="flex items-start gap-3">
              <Truck className="h-6 w-6 shrink-0 text-[#282C3F]" />
              <p className="text-xs">
                <strong className="text-[#282C3F]">Free Delivery</strong> on all
                orders above ₹999.
              </p>
            </div>
          </div>
        </div>

        <div className="mt-10 border-t border-[#EAEAEC] pt-6 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[#94969F]">
          <p>© 2026 AskFits by Askit Studio. All rights reserved.</p>
          <p>Built with Next.js, NestJS &amp; MongoDB</p>
        </div>
      </div>
    </footer>
  );
}
