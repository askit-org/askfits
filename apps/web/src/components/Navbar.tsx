'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState, useEffect } from 'react';
import {
  Search,
  ShoppingBag,
  Heart,
  Package,
  ShieldCheck,
  Menu,
  X,
} from 'lucide-react';
import { useStore } from '@/store/useStore';
import { SEED_PRODUCTS } from '@/lib/catalog';

const NAV_LINKS = [
  { label: 'MEN', href: '/search?gender=Men', border: 'hover:border-[#EE5F73]' },
  { label: 'WOMEN', href: '/search?gender=Women', border: 'hover:border-[#FB56C1]' },
  { label: 'KIDS', href: '/search?gender=Kids', border: 'hover:border-[#F26A10]' },
  { label: 'STREETWEAR', href: '/search?q=Street', border: 'hover:border-[#F2C210]' },
  { label: 'STUDIO', href: '/search?q=Studio', border: 'hover:border-[#0DB7AF]' },
];

export function Navbar() {
  const router = useRouter();
  const [query, setQuery] = useState('');
  const [showDropdown, setShowDropdown] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mounted, setMounted] = useState(false);

  const cart = useStore((s) => s.cart);
  const wishlist = useStore((s) => s.wishlist);

  useEffect(() => {
    setMounted(true);
  }, []);

  const totalBagCount = mounted
    ? cart.reduce((sum, item) => sum + item.quantity, 0)
    : 0;
  const wishlistCount = mounted ? wishlist.length : 0;

  const suggestions =
    query.trim().length > 1
      ? SEED_PRODUCTS.filter(
          (p) =>
            p.name.toLowerCase().includes(query.toLowerCase()) ||
            p.brand.toLowerCase().includes(query.toLowerCase()) ||
            p.category.toLowerCase().includes(query.toLowerCase())
        ).slice(0, 5)
      : [];

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setShowDropdown(false);
    router.push(`/search${query.trim() ? `?q=${encodeURIComponent(query.trim())}` : ''}`);
  };

  return (
    <header className="sticky top-0 z-50 bg-white shadow-[0_4px_12px_0_rgba(0,0,0,0.05)]">
      <div className="mx-auto flex h-20 max-w-[1440px] items-center justify-between gap-4 px-4 lg:px-8">
        {/* Left: Logo & Categories */}
        <div className="flex items-center gap-6 lg:gap-8">
          <button
            type="button"
            className="lg:hidden text-[#282C3F]"
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-label="Toggle menu"
          >
            {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>

          <Link href="/" className="flex items-center gap-2.5 shrink-0">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-gradient-to-br from-[#FF3F6C] via-[#FF6E40] to-[#F16565] text-white font-black text-xl tracking-tighter shadow-sm">
              AF
            </div>
            <div className="hidden sm:flex flex-col leading-none">
              <span className="text-lg font-extrabold tracking-tight text-[#282C3F]">
                ASK<span className="text-[#FF3F6C]">FITS</span>
              </span>
              <span className="text-[10px] font-semibold tracking-widest text-[#94969F] uppercase">
                Studio Store
              </span>
            </div>
          </Link>

          <nav className="hidden lg:flex items-center h-20 gap-1">
            {NAV_LINKS.map((item) => (
              <Link
                key={item.label}
                href={item.href}
                className={`flex h-full items-center border-b-4 border-transparent px-3.5 text-xs font-bold tracking-wider text-[#282C3F] transition-colors ${item.border}`}
              >
                {item.label}
              </Link>
            ))}
          </nav>
        </div>

        {/* Center: Search Bar */}
        <div className="relative flex-1 max-w-xl">
          <form onSubmit={handleSearch} className="relative">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#696E79]" />
            <input
              type="text"
              value={query}
              onFocus={() => setShowDropdown(true)}
              onBlur={() => setTimeout(() => setShowDropdown(false), 180)}
              onChange={(e) => {
                setQuery(e.target.value);
                setShowDropdown(true);
              }}
              placeholder="Search for tees, kurtas, cargos, brands and more"
              className="h-10 w-full rounded bg-[#F5F5F6] pl-10 pr-4 text-sm text-[#282C3F] placeholder-[#696E79] outline-none ring-1 ring-transparent transition focus:bg-white focus:ring-[#D4D5D9]"
            />
          </form>

          {showDropdown && suggestions.length > 0 && (
            <div className="absolute left-0 right-0 top-11 z-50 rounded-b-md border border-[#EAEAEC] bg-white shadow-lg">
              {suggestions.map((p) => (
                <Link
                  key={p.id}
                  href={`/product/${p.id}`}
                  className="flex items-center gap-3 px-4 py-2.5 hover:bg-[#F5F5F6]"
                >
                  <img
                    src={p.images[0]}
                    alt={p.name}
                    className="h-10 w-8 rounded object-cover"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-xs font-bold text-[#282C3F]">
                      {p.brand}
                    </p>
                    <p className="truncate text-xs text-[#535766]">{p.name}</p>
                  </div>
                  <span className="text-xs font-bold text-[#282C3F]">
                    ₹{p.price}
                  </span>
                </Link>
              ))}
              <button
                type="button"
                onMouseDown={handleSearch}
                className="w-full border-t border-[#EAEAEC] px-4 py-2 text-left text-xs font-bold text-[#FF3F6C] hover:bg-[#FFF0F3]"
              >
                See all results for &ldquo;{query}&rdquo;
              </button>
            </div>
          )}
        </div>

        {/* Right: Actions */}
        <div className="flex items-center gap-4 sm:gap-6 shrink-0">
          <Link
            href="/orders"
            className="flex flex-col items-center gap-0.5 text-[#282C3F] hover:text-[#FF3F6C] transition-colors"
          >
            <Package className="h-5 w-5 stroke-[1.75]" />
            <span className="hidden sm:block text-[11px] font-bold">Orders</span>
          </Link>

          <Link
            href="/search?wishlist=1"
            className="relative flex flex-col items-center gap-0.5 text-[#282C3F] hover:text-[#FF3F6C] transition-colors"
          >
            <Heart className="h-5 w-5 stroke-[1.75]" />
            {wishlistCount > 0 && (
              <span className="absolute -right-2 -top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#FF3F6C] px-1 text-[10px] font-bold text-white">
                {wishlistCount}
              </span>
            )}
            <span className="hidden sm:block text-[11px] font-bold">Wishlist</span>
          </Link>

          <Link
            href="/cart"
            className="relative flex flex-col items-center gap-0.5 text-[#282C3F] hover:text-[#FF3F6C] transition-colors"
          >
            <ShoppingBag className="h-5 w-5 stroke-[1.75]" />
            {totalBagCount > 0 && (
              <span className="absolute -right-2 -top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#FF3F6C] px-1 text-[10px] font-bold text-white">
                {totalBagCount}
              </span>
            )}
            <span className="hidden sm:block text-[11px] font-bold">Bag</span>
          </Link>

          <Link
            href="/admin"
            className="flex items-center gap-1.5 rounded-full border border-[#282C3F] px-3 py-1.5 text-xs font-bold text-[#282C3F] transition hover:bg-[#282C3F] hover:text-white"
          >
            <ShieldCheck className="h-4 w-4 text-[#FF3F6C]" />
            <span className="hidden md:inline">Back Office</span>
          </Link>
        </div>
      </div>

      {/* Mobile Nav */}
      {mobileOpen && (
        <div className="border-t border-[#EAEAEC] bg-white px-4 py-3 lg:hidden">
          <div className="flex flex-wrap gap-3">
            {NAV_LINKS.map((item) => (
              <Link
                key={item.label}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="rounded-full bg-[#F5F5F6] px-3.5 py-1.5 text-xs font-bold text-[#282C3F]"
              >
                {item.label}
              </Link>
            ))}
          </div>
        </div>
      )}
    </header>
  );
}
