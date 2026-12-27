'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Search, ShoppingBag, User } from 'lucide-react';
import { fetchProducts } from '@/lib/api';
import { useStore } from '@/store/useStore';
import { AuthModal } from '@/components/AuthModal';
import { ProfileDrawer } from '@/components/ProfileDrawer';
import { InfinitySectionToggle } from '@/components/InfinitySectionToggle';
import { StoreSection } from '@/lib/types';

export function Navbar() {
  const router = useRouter();
  const pathname = usePathname();
  const [query, setQuery] = useState('');
  const [showDropdown, setShowDropdown] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [authOpen, setAuthOpen] = useState(false);
  const [mounted, setMounted] = useState(false);

  const activeSection = useStore((s) => s.activeSection);
  const setActiveSection = useStore((s) => s.setActiveSection);
  const user = useStore((s) => s.user);
  const cart = useStore((s) => s.cart);

  useEffect(() => {
    setMounted(true);
  }, []);

  const isAdminRoute = pathname?.startsWith('/admin');
  const isThrift = activeSection === 'thrift';

  const totalBagCount = mounted
    ? cart.reduce((sum, item) => sum + item.quantity, 0)
    : 0;

  const { data: fetchedSuggestions = [] } = useQuery({
    queryKey: ['nav-suggestions', activeSection, query.trim()],
    queryFn: () =>
      fetchProducts({ section: activeSection, q: query.trim() }),
    enabled: !isAdminRoute && query.trim().length > 1,
    retry: false,
  });

  if (isAdminRoute) {
    return null;
  }

  const suggestions =
    query.trim().length > 1 ? fetchedSuggestions.slice(0, 5) : [];

  const switchSection = (next: StoreSection) => {
    setActiveSection(next);
    if (pathname.startsWith('/search')) {
      router.push(`/search?section=${next}`);
    } else if (pathname !== '/') {
      router.push('/');
    }
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setShowDropdown(false);
    const params = new URLSearchParams();
    params.set('section', activeSection);
    if (query.trim()) params.set('q', query.trim());
    router.push(`/search?${params.toString()}`);
  };

  return (
    <>
      <header
        className={`sticky top-0 z-40 border-b transition-colors duration-500 ${
          isThrift
            ? 'border-[#DFD6C5] bg-[#F4EFE6]/95 text-[#1B2A22] backdrop-blur-md'
            : 'border-[#EAE6DF] bg-white/95 text-[#111114] backdrop-blur-md'
        }`}
      >
        {/* Top Row: Brand, Search, Cart & Profile */}
        <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between gap-4 px-4 lg:px-8">
          <Link href="/" className="flex items-center gap-2.5 shrink-0">
            <div
              className={`flex h-9 w-9 items-center justify-center rounded-md text-xs font-black tracking-tight text-white transition-colors duration-500 ${
                isThrift ? 'bg-[#1B2A22]' : 'bg-[#111114]'
              }`}
            >
              AF
            </div>
            <div className="flex flex-col leading-none">
              <span className="text-base font-black tracking-wider uppercase">
                ASKFITS
              </span>
              <span
                className={`text-[9px] font-bold tracking-[0.22em] uppercase transition-colors duration-500 ${
                  isThrift ? 'text-[#C46D3B]' : 'text-[#9A7B4F]'
                }`}
              >
                {isThrift ? 'Archive Thrift' : 'Design Fashion'}
              </span>
            </div>
          </Link>

          {/* Center Search */}
          <div className="relative hidden sm:block flex-1 max-w-md">
            <form onSubmit={handleSearch} className="relative">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 opacity-50" />
              <input
                type="text"
                value={query}
                onFocus={() => setShowDropdown(true)}
                onBlur={() => setTimeout(() => setShowDropdown(false), 180)}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setShowDropdown(true);
                }}
                placeholder={`Search ${isThrift ? 'Thrift' : 'Design Fashion'}...`}
                className={`h-9 w-full rounded-full pl-10 pr-4 text-xs outline-none transition-colors duration-300 ${
                  isThrift
                    ? 'bg-[#EAE3D3] placeholder-[#6B7065] focus:bg-white focus:ring-1 focus:ring-[#1B2A22]'
                    : 'bg-[#F5F4F1] placeholder-[#7E818C] focus:bg-white focus:ring-1 focus:ring-[#111114]'
                }`}
              />
            </form>

            {showDropdown && suggestions.length > 0 && (
              <div className="absolute left-0 right-0 top-11 z-50 rounded-xl border border-[#EAEAEC] bg-white shadow-xl">
                {suggestions.map((p) => (
                  <Link
                    key={p.id}
                    href={`/product/${p.id}`}
                    className="flex items-center gap-3 px-4 py-2.5 hover:bg-[#FAF9F7]"
                  >
                    <img
                      src={p.images[0]}
                      alt={p.name}
                      className="h-10 w-8 rounded object-cover"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-xs font-bold text-[#111114]">
                        {p.brand}
                      </p>
                      <p className="truncate text-xs text-[#535766]">{p.name}</p>
                    </div>
                    <span className="text-xs font-bold text-[#111114]">
                      ₹{p.price}
                    </span>
                  </Link>
                ))}
              </div>
            )}
          </div>

          {/* Right: Only Cart (Bag) & Profile */}
          <div className="flex items-center gap-5">
            <Link
              href="/cart"
              className="relative flex flex-col items-center gap-0.5 text-[10px] font-bold tracking-wider transition hover:opacity-75"
            >
              <ShoppingBag className="h-5 w-5 stroke-[1.7]" />
              <span>BAG</span>
              {totalBagCount > 0 && (
                <span
                  className={`absolute -right-2 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full px-1 text-[10px] font-bold text-white transition-colors duration-500 ${
                    isThrift ? 'bg-[#C46D3B]' : 'bg-[#9A7B4F]'
                  }`}
                >
                  {totalBagCount}
                </span>
              )}
            </Link>

            <button
              type="button"
              onClick={() => setProfileOpen(true)}
              className="flex flex-col items-center gap-0.5 text-[10px] font-bold tracking-wider transition hover:opacity-75"
              aria-label="Open profile menu"
            >
              {mounted && user?.avatar ? (
                <img
                  src={user.avatar}
                  alt={user.name}
                  className="h-6 w-6 rounded-full object-cover ring-1 ring-black/15"
                />
              ) : (
                <User className="h-5 w-5 stroke-[1.7]" />
              )}
              <span>{mounted && user ? user.name.split(' ')[0].toUpperCase() : 'PROFILE'}</span>
            </button>
          </div>
        </div>

        {/* Full-Width Infinity (∞) Dual-Section Switcher */}
        <InfinitySectionToggle
          activeSection={activeSection}
          onSwitch={switchSection}
        />
      </header>

      <ProfileDrawer
        open={profileOpen}
        onClose={() => setProfileOpen(false)}
        onOpenAuth={() => setAuthOpen(true)}
      />
      <AuthModal open={authOpen} onClose={() => setAuthOpen(false)} />
    </>
  );
}
