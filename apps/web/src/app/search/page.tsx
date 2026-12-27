'use client';

import { Suspense, useMemo, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { SlidersHorizontal, X } from 'lucide-react';
import { fetchProducts } from '@/lib/api';
import { ProductCard } from '@/components/ProductCard';
import { OfflineState } from '@/components/OfflineState';
import { useStore } from '@/store/useStore';

const SECTIONS = [
  { value: 'All', label: 'All Sections' },
  { value: 'thrift', label: 'Thrift' },
  { value: 'shop', label: 'Design Fashion' },
];
const GENDERS = ['All', 'Men', 'Women'];
const CATEGORIES = ['All', 'Jeans', 'Shirts', 'T-Shirts', 'Jackets'];

function SearchContent() {
  const searchParams = useSearchParams();
  const initialQ = searchParams.get('q') || '';
  const initialSection = searchParams.get('section') || 'All';
  const initialGender = searchParams.get('gender') || 'All';
  const initialCategory = searchParams.get('category') || 'All';
  const wishlistOnly = searchParams.get('wishlist') === '1';

  const [section, setSection] = useState(initialSection);
  const [gender, setGender] = useState(initialGender);
  const [category, setCategory] = useState(initialCategory);
  const [maxPrice, setMaxPrice] = useState<number>(5000);
  const [sort, setSort] = useState<
    'recommended' | 'price_asc' | 'price_desc' | 'rating'
  >('recommended');
  const [localQuery, setLocalQuery] = useState(initialQ);

  const wishlist = useStore((s) => s.wishlist);

  const {
    data: allProducts = [],
    isLoading,
    isError,
    refetch,
  } = useQuery({
    queryKey: ['products', localQuery, section, gender, category, maxPrice, sort],
    queryFn: () =>
      fetchProducts({
        q: localQuery || undefined,
        section,
        gender,
        category,
        maxPrice,
        sort,
      }),
    retry: 1,
  });

  const displayedProducts = useMemo(() => {
    if (!wishlistOnly) return allProducts;
    return allProducts.filter((p) => wishlist.includes(p.id));
  }, [allProducts, wishlistOnly, wishlist]);

  const clearFilters = () => {
    setSection('All');
    setGender('All');
    setCategory('All');
    setMaxPrice(5000);
    setLocalQuery('');
    setSort('recommended');
  };

  if (isLoading) {
    return (
      <div className="mx-auto max-w-[1440px] px-4 py-20 text-center text-sm font-semibold text-[#7E818C]">
        Loading products from server...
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
    <div className="mx-auto max-w-[1440px] px-4 py-6 lg:px-8">
      {/* Breadcrumb & Header */}
      <div className="mb-6 flex flex-col gap-3 border-b border-[#EAEAEC] pb-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs text-[#7E818C]">
            Home / <span className="font-bold text-[#282C3F]">Clothing</span>
            {gender !== 'All' && ` / ${gender}`}
            {category !== 'All' && ` / ${category}`}
          </p>
          <h1 className="mt-1 text-lg font-bold text-[#282C3F]">
            {wishlistOnly
              ? 'My Wishlist'
              : localQuery
                ? `Search results for "${localQuery}"`
                : 'AskFits Fashion Catalog'}{' '}
            <span className="font-normal text-[#7E818C]">
              - {displayedProducts.length} items
            </span>
          </h1>
        </div>

        {/* Sort */}
        <div className="flex items-center gap-2">
          <label className="text-xs font-bold text-[#535766]">Sort by:</label>
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value as typeof sort)}
            className="rounded border border-[#D4D5D9] bg-white px-3 py-1.5 text-xs font-semibold text-[#282C3F] outline-none focus:border-[#282C3F]"
          >
            <option value="recommended">Recommended</option>
            <option value="rating">Customer Rating</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
          </select>
        </div>
      </div>

      <div className="flex flex-col gap-6 lg:flex-row">
        {/* Left Sidebar Filters (Myntra Style) */}
        <aside className="w-full shrink-0 lg:w-64 lg:border-r lg:border-[#EAEAEC] lg:pr-6">
          <div className="mb-4 flex items-center justify-between">
            <span className="flex items-center gap-1.5 text-xs font-extrabold tracking-wider text-[#282C3F] uppercase">
              <SlidersHorizontal className="h-3.5 w-3.5" />
              Filters
            </span>
            <button
              type="button"
              onClick={clearFilters}
              className="text-xs font-bold text-[#FF3F6C] hover:underline"
            >
              CLEAR ALL
            </button>
          </div>

          {/* Search inside results */}
          <div className="mb-5 border-b border-[#EAEAEC] pb-5">
            <p className="mb-2 text-xs font-bold uppercase text-[#282C3F]">
              Keyword
            </p>
            <div className="relative">
              <input
                type="text"
                value={localQuery}
                onChange={(e) => setLocalQuery(e.target.value)}
                placeholder="Filter by name or brand..."
                className="w-full rounded border border-[#D4D5D9] px-3 py-1.5 pr-7 text-xs text-[#282C3F] outline-none focus:border-[#FF3F6C]"
              />
              {localQuery && (
                <button
                  type="button"
                  onClick={() => setLocalQuery('')}
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-[#94969F]"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          </div>

          {/* Section Filter */}
          <div className="mb-5 border-b border-[#EAEAEC] pb-5">
            <p className="mb-2.5 text-xs font-bold uppercase text-[#282C3F]">
              Section
            </p>
            <div className="space-y-2">
              {SECTIONS.map((s) => (
                <label
                  key={s.value}
                  className="flex cursor-pointer items-center gap-2.5 text-xs text-[#282C3F]"
                >
                  <input
                    type="radio"
                    name="section"
                    checked={section === s.value}
                    onChange={() => setSection(s.value)}
                    className="accent-[#FF3F6C]"
                  />
                  <span>{s.label}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Gender Filter */}
          <div className="mb-5 border-b border-[#EAEAEC] pb-5">
            <p className="mb-2.5 text-xs font-bold uppercase text-[#282C3F]">
              Gender
            </p>
            <div className="space-y-2">
              {GENDERS.map((g) => (
                <label
                  key={g}
                  className="flex cursor-pointer items-center gap-2.5 text-xs text-[#282C3F]"
                >
                  <input
                    type="radio"
                    name="gender"
                    checked={gender === g}
                    onChange={() => setGender(g)}
                    className="accent-[#FF3F6C]"
                  />
                  <span className={gender === g ? 'font-bold' : ''}>{g}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Category Filter */}
          <div className="mb-5 border-b border-[#EAEAEC] pb-5">
            <p className="mb-2.5 text-xs font-bold uppercase text-[#282C3F]">
              Categories
            </p>
            <div className="space-y-2">
              {CATEGORIES.map((cat) => (
                <label
                  key={cat}
                  className="flex cursor-pointer items-center gap-2.5 text-xs text-[#282C3F]"
                >
                  <input
                    type="radio"
                    name="category"
                    checked={category === cat}
                    onChange={() => setCategory(cat)}
                    className="accent-[#FF3F6C]"
                  />
                  <span className={category === cat ? 'font-bold' : ''}>
                    {cat}
                  </span>
                </label>
              ))}
            </div>
          </div>

          {/* Price Filter */}
          <div>
            <div className="mb-2 flex items-center justify-between">
              <p className="text-xs font-bold uppercase text-[#282C3F]">
                Max Price
              </p>
              <span className="text-xs font-bold text-[#FF3F6C]">
                ₹{maxPrice.toLocaleString('en-IN')}
              </span>
            </div>
            <input
              type="range"
              min={500}
              max={5000}
              step={250}
              value={maxPrice}
              onChange={(e) => setMaxPrice(Number(e.target.value))}
              className="w-full accent-[#FF3F6C]"
            />
            <div className="mt-1 flex justify-between text-[10px] text-[#94969F]">
              <span>₹500</span>
              <span>₹5,000</span>
            </div>
          </div>
        </aside>

        {/* Product Grid */}
        <div className="flex-1">
          {displayedProducts.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-[#D4D5D9] py-20 text-center">
              <p className="text-base font-bold text-[#282C3F]">
                No matching products found
              </p>
              <p className="mt-1 text-xs text-[#7E818C]">
                Try clearing some filters or searching for another style.
              </p>
              <button
                type="button"
                onClick={clearFilters}
                className="mt-4 rounded bg-[#FF3F6C] px-5 py-2 text-xs font-bold text-white"
              >
                RESET FILTERS
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-3 xl:grid-cols-4">
              {displayedProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function SearchPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-[1440px] px-8 py-16 text-sm text-[#7E818C]">
          Loading catalog...
        </div>
      }
    >
      <SearchContent />
    </Suspense>
  );
}
