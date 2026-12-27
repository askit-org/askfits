'use client';

import { use, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import {
  Check,
  Heart,
  RefreshCw,
  Ruler,
  ShieldCheck,
  ShoppingBag,
  Star,
  Truck,
} from 'lucide-react';
import { fetchProductById } from '@/lib/api';
import { OfflineState } from '@/components/OfflineState';
import { SizeGuideModal } from '@/components/SizeGuideModal';
import { useStore } from '@/store/useStore';

export default function ProductDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();
  const [selectedSize, setSelectedSize] = useState<string>('');
  const [activeImage, setActiveImage] = useState(0);
  const [errorMsg, setErrorMsg] = useState('');
  const [addedToBag, setAddedToBag] = useState(false);
  const [sizeGuideOpen, setSizeGuideOpen] = useState(false);

  const addToCart = useStore((s) => s.addToCart);
  const wishlist = useStore((s) => s.wishlist);
  const toggleWishlist = useStore((s) => s.toggleWishlist);

  const {
    data: product,
    isLoading,
    isError,
    refetch,
  } = useQuery({
    queryKey: ['product', id],
    queryFn: () => fetchProductById(id),
    retry: 1,
  });

  if (isLoading) {
    return (
      <div className="mx-auto max-w-[1280px] px-4 py-16 text-sm text-[#7E818C]">
        Loading product details...
      </div>
    );
  }

  if (isError) {
    return (
      <div className="mx-auto max-w-[1280px] px-4 py-12">
        <OfflineState onRetry={() => refetch()} />
      </div>
    );
  }

  if (!product) {
    return (
      <div className="mx-auto max-w-[1280px] px-4 py-20 text-center">
        <h1 className="text-xl font-bold text-[#282C3F]">Product not found</h1>
        <Link
          href="/search"
          className="mt-4 inline-block rounded bg-[#FF3F6C] px-6 py-2.5 text-xs font-bold text-white"
        >
          BROWSE CATALOG
        </Link>
      </div>
    );
  }

  const isWishlisted = wishlist.includes(product.id);

  const handleAddToBag = () => {
    if (!selectedSize) {
      setErrorMsg('Please select a size');
      return;
    }
    setErrorMsg('');
    addToCart(product, selectedSize);
    setAddedToBag(true);
  };

  return (
    <div className="mx-auto max-w-[1280px] px-4 py-6 lg:px-8">
      {/* Breadcrumb */}
      <p className="mb-6 text-xs text-[#7E818C]">
        <Link href="/" className="hover:text-[#282C3F]">
          Home
        </Link>{' '}
        /{' '}
        <Link
          href={`/search?gender=${encodeURIComponent(product.gender)}`}
          className="hover:text-[#282C3F]"
        >
          {product.gender}
        </Link>{' '}
        / <span className="font-bold text-[#282C3F]">{product.name}</span>
      </p>

      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
        {/* Left: Images */}
        <div className="lg:col-span-7 flex flex-col-reverse sm:flex-row gap-4">
          <div className="flex sm:flex-col gap-3">
            {product.images.map((img, idx) => (
              <button
                key={img}
                type="button"
                onClick={() => setActiveImage(idx)}
                className={`h-20 w-16 overflow-hidden rounded border-2 ${
                  activeImage === idx
                    ? 'border-[#FF3F6C]'
                    : 'border-transparent opacity-75 hover:opacity-100'
                }`}
              >
                <img
                  src={img}
                  alt={`${product.name} ${idx + 1}`}
                  className="h-full w-full object-cover"
                />
              </button>
            ))}
          </div>

          <div className="flex-1 aspect-[3/4] overflow-hidden rounded-md bg-[#F5F5F6]">
            <img
              src={product.images[activeImage] || product.images[0]}
              alt={product.name}
              className="h-full w-full object-cover"
            />
          </div>
        </div>

        {/* Right: Info */}
        <div className="lg:col-span-5">
          <div className="mb-2 flex flex-wrap items-center gap-2">
            <span
              className={`rounded-sm px-2.5 py-0.5 text-[11px] font-extrabold tracking-wider uppercase ${
                product.section === 'thrift'
                  ? 'bg-[#0DB7AF]/15 text-[#0A8A84]'
                  : 'bg-[#282C3F] text-white'
              }`}
            >
              {product.section === 'thrift' ? 'Curated Thrift' : 'Big & Tall Designer'}
            </span>
            {product.condition && (
              <span className="rounded-sm bg-[#F5F5F6] px-2.5 py-0.5 text-[11px] font-bold text-[#535766]">
                {product.condition}
              </span>
            )}
          </div>
          <h1 className="text-2xl font-extrabold text-[#282C3F]">
            {product.brand}
          </h1>
          <p className="mt-1 text-lg text-[#535766]">{product.name}</p>
          {product.fitNote && (
            <p className="mt-2 rounded bg-[#FFF5F7] px-3 py-1.5 text-xs font-semibold text-[#D6335C]">
              Fit Note: {product.fitNote}
            </p>
          )}

          {/* Rating */}
          <div className="mt-3 inline-flex items-center gap-2 rounded border border-[#EAEAEC] px-2.5 py-1 text-xs">
            <span className="flex items-center gap-1 font-bold text-[#282C3F]">
              {product.rating.toFixed(1)}
              <Star className="h-3.5 w-3.5 fill-[#14958F] text-[#14958F]" />
            </span>
            <span className="text-[#D4D5D9]">|</span>
            <span className="text-[#535766]">
              {product.ratingCount.toLocaleString('en-IN')} Ratings
            </span>
          </div>

          <hr className="my-4 border-[#EAEAEC]" />

          {/* Price */}
          <div className="flex items-baseline gap-2.5">
            <span className="text-2xl font-extrabold text-[#282C3F]">
              ₹{product.price.toLocaleString('en-IN')}
            </span>
            <span className="text-base text-[#94969F]">
              MRP{' '}
              <span className="line-through">
                ₹{product.mrp.toLocaleString('en-IN')}
              </span>
            </span>
            <span className="text-base font-bold text-[#FF905A]">
              ({product.discountPercent}% OFF)
            </span>
          </div>
          <p className="mt-1 text-xs font-bold text-[#03A685]">
            inclusive of all taxes
          </p>

          {/* Size Selector */}
          <div className="mt-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <span className="text-xs font-extrabold tracking-wider text-[#282C3F] uppercase">
                  Select Size
                </span>
                <button
                  type="button"
                  onClick={() => setSizeGuideOpen(true)}
                  className="inline-flex items-center gap-1 text-xs font-bold text-[#9A7B4F] hover:underline"
                >
                  <Ruler className="h-3.5 w-3.5" />
                  Size Guide
                </button>
              </div>
              {errorMsg && (
                <span className="text-xs font-bold text-[#FF3F6C]">
                  {errorMsg}
                </span>
              )}
            </div>
            <div className="mt-3 flex flex-wrap gap-3">
              {product.sizes.map((size) => (
                <button
                  key={size}
                  type="button"
                  onClick={() => {
                    setSelectedSize(size);
                    setErrorMsg('');
                  }}
                  className={`flex h-12 min-w-12 items-center justify-center rounded-full border px-3 text-sm font-bold transition ${
                    selectedSize === size
                      ? 'border-[#FF3F6C] bg-[#FFF0F3] text-[#FF3F6C]'
                      : 'border-[#BFC0C6] text-[#282C3F] hover:border-[#FF3F6C]'
                  }`}
                >
                  {size}
                </button>
              ))}
            </div>
          </div>

          {/* CTA Buttons */}
          <div className="mt-7 flex flex-col sm:flex-row gap-3">
            {!product.inStock ? (
              <button
                type="button"
                disabled
                className="flex flex-1 cursor-not-allowed items-center justify-center gap-2 rounded bg-[#94969F] py-3.5 text-sm font-extrabold tracking-wider text-white uppercase"
              >
                SOLD OUT
              </button>
            ) : addedToBag ? (
              <button
                type="button"
                onClick={() => router.push('/cart')}
                className="flex flex-1 items-center justify-center gap-2 rounded bg-[#FF3F6C] py-3.5 text-sm font-extrabold tracking-wider text-white uppercase transition hover:bg-[#e7335e]"
              >
                <Check className="h-4 w-4" />
                GO TO BAG →
              </button>
            ) : (
              <button
                type="button"
                onClick={handleAddToBag}
                className="flex flex-1 items-center justify-center gap-2 rounded bg-[#FF3F6C] py-3.5 text-sm font-extrabold tracking-wider text-white uppercase transition hover:bg-[#e7335e]"
              >
                <ShoppingBag className="h-4 w-4" />
                ADD TO BAG
              </button>
            )}

            <button
              type="button"
              onClick={() => toggleWishlist(product.id)}
              className={`flex items-center justify-center gap-2 rounded border px-6 py-3.5 text-sm font-bold uppercase transition ${
                isWishlisted
                  ? 'border-[#FF3F6C] bg-[#FFF0F3] text-[#FF3F6C]'
                  : 'border-[#D4D5D9] text-[#282C3F] hover:border-[#282C3F]'
              }`}
            >
              <Heart
                className={`h-4 w-4 ${isWishlisted ? 'fill-[#FF3F6C]' : ''}`}
              />
              {isWishlisted ? 'WISHLISTED' : 'WISHLIST'}
            </button>
          </div>

          {/* Details */}
          <div className="mt-8 border-t border-[#EAEAEC] pt-6">
            <h3 className="text-xs font-extrabold tracking-wider text-[#282C3F] uppercase">
              Product Details
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[#535766]">
              {product.description}
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              {product.colors.map((c) => (
                <span
                  key={c}
                  className="rounded-full bg-[#F5F5F6] px-3 py-1 text-xs font-semibold text-[#535766]"
                >
                  Color: {c}
                </span>
              ))}
            </div>
          </div>

          <div className="mt-6 space-y-2.5 border-t border-[#EAEAEC] pt-5 text-xs text-[#535766]">
            <p className="flex items-center gap-2.5">
              <Truck className="h-4 w-4 text-[#282C3F]" />
              Free express delivery on orders above ₹999 • Cash on Delivery available
            </p>
            <p className="flex items-center gap-2.5">
              <RefreshCw className="h-4 w-4 text-[#282C3F]" />
              {product.section === 'thrift'
                ? '1-of-1 Curated Thrift: Steam-sanitized & authenticated (final sale)'
                : 'Easy 7-day size exchange on Design Fashion items'}
            </p>
            <p className="flex items-center gap-2.5">
              <ShieldCheck className="h-4 w-4 text-[#282C3F]" />
              100% Authentic AskFits Big &amp; Tall Guarantee
            </p>
          </div>
        </div>
      </div>

      <SizeGuideModal
        open={sizeGuideOpen}
        onClose={() => setSizeGuideOpen(false)}
        category={product.category}
        sizeChart={product.sizeChart}
      />
    </div>
  );
}
