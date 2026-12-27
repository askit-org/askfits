'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { fetchProducts } from '@/lib/api';
import { ProductCard } from '@/components/ProductCard';
import { OfflineState } from '@/components/OfflineState';
import { useStore } from '@/store/useStore';

const CATEGORIES = ['All', 'Jeans', 'Shirts', 'T-Shirts', 'Jackets'] as const;
const GENDERS = ['All', 'Men', 'Women'] as const;

export default function HomePage() {
  const activeSection = useStore((s) => s.activeSection);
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
        Loading {isThrift ? 'Thrift Store' : 'Design Fashion'}...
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
      {/* Direct Selling Catalog (No Banners / Zero Noise) */}
      <section className="mx-auto max-w-[1440px] px-4 pt-6 lg:px-8">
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
          <div className="py-20 text-center">
            <p className="text-sm font-bold">
              No {isThrift ? 'Thrift' : 'Design Fashion'} items in stock right now.
            </p>
            <p className="mt-1 text-xs opacity-65">
              New limited-stock drops are added directly by our team. Check back soon.
            </p>
          </div>
        ) : (
          <div className="mt-6 grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-4">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
