'use client';

import Link from 'next/link';
import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { ArrowRight, Recycle, Sparkles } from 'lucide-react';
import { fetchProducts } from '@/lib/api';
import { ProductCard } from '@/components/ProductCard';
import { OfflineState } from '@/components/OfflineState';
import { useStore } from '@/store/useStore';

const CATEGORIES = ['All', 'Top', 'Bottom', 'Jackets'] as const;
const GENDERS = ['All', 'Men', 'Women', 'Unisex'] as const;

export default function HomePage() {
  const activeSection = useStore((s) => s.activeSection);
  const setActiveSection = useStore((s) => s.setActiveSection);

  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [selectedGender, setSelectedGender] = useState<string>('All');

  const isThrift = activeSection === 'thrift';

  const {
    data: products = [],
    isLoading,
    isError,
    refetch,
  } = useQuery({
    queryKey: ['home-products', activeSection, selectedCategory, selectedGender],
    queryFn: () =>
      fetchProducts({
        section: activeSection,
        category: selectedCategory,
        gender: selectedGender,
      }),
    retry: 1,
  });

  if (isLoading) {
    return (
      <div
        className={`min-h-[70vh] px-4 py-24 text-center text-sm font-semibold ${
          isThrift ? 'bg-[#F4EFE6] text-[#5B635B]' : 'bg-[#FAF9F7] text-[#7E818C]'
        }`}
      >
        Loading {isThrift ? 'AskFits Thrift Archive' : 'AskFits Design Fashion'}...
      </div>
    );
  }

  if (isError) {
    return (
      <div className="mx-auto max-w-[1440px] px-4 py-12">
        <OfflineState onRetry={() => refetch()} />
      </div>
    );
  }

  return (
    <div
      className={`min-h-screen pb-16 transition-colors duration-300 ${
        isThrift
          ? 'bg-[#F4EFE6] text-[#1B2A22]'
          : 'bg-[#FAF9F7] text-[#111114]'
      }`}
    >
      {/* Dedicated Section Hero */}
      <section className="mx-auto max-w-[1440px] px-4 pt-6 lg:px-8">
        <div
          className={`relative overflow-hidden rounded-2xl p-8 sm:p-14 ${
            isThrift
              ? 'bg-[#1B2A22] text-[#F4EFE6]'
              : 'bg-[#111114] text-[#FAF9F7]'
          }`}
        >
          <div className="relative z-10 flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3.5 py-1 text-[11px] font-bold tracking-[0.2em] uppercase">
                {isThrift ? (
                  <>
                    <Recycle className="h-3.5 w-3.5 text-[#E59866]" />
                    AskFits Thrift • 1-of-1 Authenticated Archive
                  </>
                ) : (
                  <>
                    <Sparkles className="h-3.5 w-3.5 text-[#D4AF37]" />
                    AskFits Atelier • Big &amp; Tall Designer Fashion
                  </>
                )}
              </div>

              <h1 className="mt-5 text-3xl font-black tracking-tight sm:text-5xl">
                {isThrift
                  ? 'Pre-Loved Archive Pieces Built For Big Frames'
                  : 'Tailored Designer Fashion For Big Guys & Curves'}
              </h1>
              <p className="mt-3 max-w-xl text-sm leading-relaxed text-white/75 sm:text-base">
                {isThrift
                  ? 'Curated vintage Tops, Bottoms & Jackets for Men, Women, and Unisex—steam-sanitized and authenticated in extended sizes.'
                  : 'Luxury Tops, Bottoms & Jackets in 2XL–6XL and waists 40–50. Engineered proportions for Men, Women, and Unisex.'}
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-3">
                <Link
                  href={`/search?section=${activeSection}`}
                  className={`inline-flex items-center gap-2 rounded-full px-6 py-3 text-xs font-extrabold tracking-widest uppercase transition ${
                    isThrift
                      ? 'bg-[#C46D3B] text-white hover:bg-[#b05d2f]'
                      : 'bg-[#FAF9F7] text-[#111114] hover:bg-[#E5E2DC]'
                  }`}
                >
                  Explore {isThrift ? 'Thrift' : 'Collection'}
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <button
                  type="button"
                  onClick={() => setActiveSection(isThrift ? 'shop' : 'thrift')}
                  className="inline-flex items-center gap-2 rounded-full border border-white/25 px-6 py-3 text-xs font-bold tracking-widest text-white uppercase transition hover:bg-white/10"
                >
                  Switch to {isThrift ? 'Design Fashion' : 'Thrift Store'}
                </button>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-4 border-t border-white/15 pt-5 text-left lg:border-t-0 lg:border-l lg:pl-8 lg:pt-0">
              <div>
                <p className="text-2xl font-black">2XL–6XL</p>
                <p className="text-[11px] uppercase tracking-wider text-white/60">
                  Extended Tops
                </p>
              </div>
              <div>
                <p className="text-2xl font-black">38–50&quot;</p>
                <p className="text-[11px] uppercase tracking-wider text-white/60">
                  Flex Bottoms
                </p>
              </div>
              <div>
                <p className="text-2xl font-black">3</p>
                <p className="text-[11px] uppercase tracking-wider text-white/60">
                  Pure Categories
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Clean Filter Bar: Only Top, Bottom, Jackets + Men, Women, Unisex */}
      <section className="mx-auto mt-10 max-w-[1440px] px-4 lg:px-8">
        <div className="flex flex-col gap-4 border-b border-black/10 pb-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-2">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`rounded-full px-4 py-1.5 text-xs font-extrabold tracking-wider uppercase transition ${
                  selectedCategory === cat
                    ? isThrift
                      ? 'bg-[#1B2A22] text-[#F4EFE6]'
                      : 'bg-[#111114] text-white'
                    : 'bg-black/5 hover:bg-black/10'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {GENDERS.map((g) => (
              <button
                key={g}
                type="button"
                onClick={() => setSelectedGender(g)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-bold tracking-wide transition ${
                  selectedGender === g
                    ? isThrift
                      ? 'bg-[#C46D3B] text-white'
                      : 'bg-[#9A7B4F] text-white'
                    : 'border border-black/15 hover:border-black/40'
                }`}
              >
                {g}
              </button>
            ))}
          </div>
        </div>

        {/* Product Grid */}
        {products.length === 0 ? (
          <div className="py-16 text-center text-sm opacity-70">
            No {isThrift ? 'Thrift' : 'Design Fashion'} pieces match this filter right now.
          </div>
        ) : (
          <div className="mt-8 grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-4">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
