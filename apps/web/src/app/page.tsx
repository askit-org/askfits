'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { ArrowRight, ChevronLeft, ChevronRight, Sparkles, Tag } from 'lucide-react';
import { fetchProducts } from '@/lib/api';
import { CATEGORY_HIGHLIGHTS, HERO_BANNERS, SEED_PRODUCTS } from '@/lib/catalog';
import { ProductCard } from '@/components/ProductCard';

export default function HomePage() {
  const [slide, setSlide] = useState(0);

  const { data: products = SEED_PRODUCTS } = useQuery({
    queryKey: ['home-products'],
    queryFn: () => fetchProducts(),
    initialData: SEED_PRODUCTS,
  });

  useEffect(() => {
    const timer = setInterval(() => {
      setSlide((prev) => (prev + 1) % HERO_BANNERS.length);
    }, 5000);
    return () => clearInterval(timer);
  }, []);

  const banner = HERO_BANNERS[slide];

  return (
    <div className="pb-12">
      {/* Offer Strip */}
      <div className="bg-[#282C3F] py-2 text-center text-xs font-semibold tracking-wide text-white">
        USE CODE <span className="text-[#FF3F6C] font-extrabold">ASKFITS10</span>{' '}
        FOR EXTRA 10% OFF • FREE SHIPPING ABOVE ₹999
      </div>

      {/* Hero Carousel (Myntra Style) */}
      <section className="relative mx-auto mt-4 max-w-[1440px] px-4 lg:px-8">
        <div className="relative h-[360px] sm:h-[440px] lg:h-[500px] w-full overflow-hidden rounded-lg bg-[#F5F5F6]">
          <img
            src={banner.image}
            alt={banner.title}
            className="h-full w-full object-cover object-center transition-all duration-700"
          />
          <div
            className={`absolute inset-0 bg-gradient-to-r ${banner.accent} flex items-center`}
          >
            <div className="max-w-xl px-8 sm:px-14 text-white">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-[11px] font-bold tracking-widest uppercase backdrop-blur-sm">
                <Sparkles className="h-3.5 w-3.5 text-[#FF3F6C]" />
                {banner.eyebrow}
              </span>
              <h1 className="mt-4 text-3xl sm:text-5xl font-black tracking-tight leading-tight">
                {banner.title}
              </h1>
              <p className="mt-3 text-sm sm:text-base text-white/90 leading-relaxed">
                {banner.subtitle}
              </p>
              <Link
                href={banner.href}
                className="mt-6 inline-flex items-center gap-2 rounded bg-[#FF3F6C] px-7 py-3 text-xs font-extrabold tracking-widest text-white uppercase shadow-lg transition hover:bg-[#e7335e]"
              >
                {banner.cta}
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>

          {/* Prev/Next */}
          <button
            type="button"
            onClick={() =>
              setSlide(
                (prev) => (prev - 1 + HERO_BANNERS.length) % HERO_BANNERS.length
              )
            }
            className="absolute left-3 top-1/2 -translate-y-1/2 rounded-full bg-white/80 p-2 text-[#282C3F] shadow hover:bg-white"
            aria-label="Previous banner"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          <button
            type="button"
            onClick={() => setSlide((prev) => (prev + 1) % HERO_BANNERS.length)}
            className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full bg-white/80 p-2 text-[#282C3F] shadow hover:bg-white"
            aria-label="Next banner"
          >
            <ChevronRight className="h-5 w-5" />
          </button>

          {/* Dots */}
          <div className="absolute bottom-4 left-1/2 flex -translate-x-1/2 gap-2">
            {HERO_BANNERS.map((b, idx) => (
              <button
                key={b.id}
                type="button"
                onClick={() => setSlide(idx)}
                className={`h-2 rounded-full transition-all ${
                  idx === slide ? 'w-6 bg-[#FF3F6C]' : 'w-2 bg-white/70'
                }`}
                aria-label={`Go to slide ${idx + 1}`}
              />
            ))}
          </div>
        </div>
      </section>

      {/* Shop By Category (Myntra Crazy Deals Cards) */}
      <section className="mx-auto mt-12 max-w-[1440px] px-4 lg:px-8">
        <div className="mb-6 flex items-center justify-between">
          <h2 className="text-lg sm:text-xl font-extrabold tracking-[0.15em] text-[#3E4152] uppercase">
            Shop By Category
          </h2>
          <Link
            href="/search"
            className="text-xs font-bold text-[#FF3F6C] hover:underline"
          >
            VIEW ALL →
          </Link>
        </div>

        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
          {CATEGORY_HIGHLIGHTS.map((cat) => (
            <Link
              key={cat.name}
              href={`/search?category=${encodeURIComponent(cat.name)}`}
              className="group relative overflow-hidden rounded-md border border-[#EAEAEC] bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-md"
            >
              <div className="aspect-[4/5] overflow-hidden bg-[#F5F5F6]">
                <img
                  src={cat.image}
                  alt={cat.name}
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
              </div>
              <div className="bg-gradient-to-r from-[#FF3F6C] to-[#FF6E40] px-2 py-2.5 text-center text-white">
                <p className="text-xs font-bold uppercase tracking-wider">
                  {cat.name}
                </p>
                <p className="text-sm font-black">{cat.discount}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Trending Now Product Grid */}
      <section className="mx-auto mt-14 max-w-[1440px] px-4 lg:px-8">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h2 className="text-lg sm:text-xl font-extrabold tracking-[0.15em] text-[#3E4152] uppercase">
              Trending Now At AskFits
            </h2>
            <p className="mt-1 text-xs text-[#7E818C]">
              Handpicked silhouettes loved by our community
            </p>
          </div>
          <Link
            href="/search"
            className="rounded border border-[#D4D5D9] px-4 py-2 text-xs font-bold text-[#282C3F] transition hover:border-[#282C3F]"
          >
            EXPLORE ALL ({products.length})
          </Link>
        </div>

        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-4 xl:grid-cols-5">
          {products.slice(0, 10).map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* Studio Banner */}
      <section className="mx-auto mt-14 max-w-[1440px] px-4 lg:px-8">
        <div className="flex flex-col md:flex-row items-center justify-between gap-6 rounded-lg bg-[#FFF0F3] border border-[#FFD6DF] px-8 py-8">
          <div className="flex items-start gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#FF3F6C] text-white">
              <Tag className="h-6 w-6" />
            </div>
            <div>
              <h3 className="text-lg font-extrabold text-[#282C3F]">
                First Order? Get 20% Off Instantly
              </h3>
              <p className="mt-1 text-sm text-[#535766]">
                Apply code <strong className="text-[#FF3F6C]">FIRST20</strong> in
                your Shopping Bag for an extra 20% discount on any AskFits drop.
              </p>
            </div>
          </div>
          <Link
            href="/search"
            className="shrink-0 rounded bg-[#282C3F] px-6 py-3 text-xs font-bold tracking-wider text-white uppercase transition hover:bg-[#3E4152]"
          >
            START SHOPPING
          </Link>
        </div>
      </section>
    </div>
  );
}
