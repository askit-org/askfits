'use client';

import Link from 'next/link';
import { Heart, ShoppingBag, Star } from 'lucide-react';
import { Product } from '@/lib/types';
import { useStore } from '@/store/useStore';
import { useState } from 'react';

export function ProductCard({ product }: { product: Product }) {
  const wishlist = useStore((s) => s.wishlist);
  const toggleWishlist = useStore((s) => s.toggleWishlist);
  const addToCart = useStore((s) => s.addToCart);
  const [added, setAdded] = useState(false);

  const isWishlisted = wishlist.includes(product.id);

  const handleQuickAdd = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const defaultSize = product.sizes[0] || '2XL';
    addToCart(product, defaultSize);
    setAdded(true);
    setTimeout(() => setAdded(false), 1200);
  };

  return (
    <Link
      href={`/product/${product.id}`}
      className="group flex flex-col overflow-hidden rounded-xl border border-black/5 bg-white transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_12px_28px_rgba(0,0,0,0.08)]"
    >
      <div className="relative aspect-[3/4] w-full overflow-hidden bg-[#F5F4F1]">
        <img
          src={product.images[0]}
          alt={product.name}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />

        <span
          className={`absolute left-3 top-3 rounded-full px-2.5 py-0.5 text-[10px] font-extrabold tracking-widest uppercase shadow-xs ${
            product.section === 'thrift'
              ? 'bg-[#1B2A22] text-[#F4EFE6]'
              : 'bg-[#111114] text-white'
          }`}
        >
          {product.section === 'thrift' ? 'THRIFT' : 'DESIGN'}
        </span>

        {(!product.inStock || (product.stock !== undefined && product.stock <= 0)) ? (
          <span className="absolute right-3 top-3 rounded-full bg-rose-600 px-2.5 py-0.5 text-[10px] font-extrabold tracking-wider text-white shadow-xs">
            SOLD OUT
          </span>
        ) : product.stock !== undefined && product.stock <= 3 ? (
          <span className="absolute right-3 top-3 rounded-full bg-amber-500 px-2.5 py-0.5 text-[10px] font-extrabold tracking-wider text-white shadow-xs">
            ONLY {product.stock} LEFT
          </span>
        ) : product.tag ? (
          <span className="absolute right-3 top-3 rounded-full bg-white/95 px-2.5 py-0.5 text-[10px] font-extrabold tracking-wider text-[#111114] shadow-xs">
            {product.tag}
          </span>
        ) : null}

        {/* Rating Badge (Myntra style) */}
        <div className="absolute bottom-2.5 left-2.5 flex items-center gap-1 rounded-sm bg-white/90 px-1.5 py-0.5 text-[11px] font-bold text-[#282C3F] shadow-sm backdrop-blur-sm">
          <span>{product.rating.toFixed(1)}</span>
          <Star className="h-3 w-3 fill-[#14958F] text-[#14958F]" />
          <span className="text-[#94969F]">|</span>
          <span>
            {product.ratingCount >= 1000
              ? `${(product.ratingCount / 1000).toFixed(1)}k`
              : product.ratingCount}
          </span>
        </div>

        {/* Hover Actions */}
        <div className="absolute inset-x-0 bottom-0 flex translate-y-full items-center gap-2 bg-white/95 p-2.5 backdrop-blur-sm transition-transform duration-200 group-hover:translate-y-0">
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              toggleWishlist(product.id);
            }}
            className={`flex items-center justify-center rounded border px-2.5 py-1.5 text-xs font-bold transition ${
              isWishlisted
                ? 'border-[#FF3F6C] bg-[#FFF0F3] text-[#FF3F6C]'
                : 'border-[#D4D5D9] text-[#282C3F] hover:border-[#282C3F]'
            }`}
            title="Wishlist"
          >
            <Heart
              className={`h-3.5 w-3.5 ${isWishlisted ? 'fill-[#FF3F6C]' : ''}`}
            />
          </button>
          <button
            type="button"
            disabled={!product.inStock}
            onClick={handleQuickAdd}
            className={`flex flex-1 items-center justify-center gap-1.5 rounded py-1.5 text-xs font-bold tracking-wide text-white transition ${
              product.inStock
                ? 'bg-[#FF3F6C] hover:bg-[#e7335e]'
                : 'cursor-not-allowed bg-[#94969F]'
            }`}
          >
            <ShoppingBag className="h-3.5 w-3.5" />
            {!product.inStock ? 'SOLD OUT' : added ? 'ADDED TO BAG!' : 'ADD TO BAG'}
          </button>
        </div>
      </div>

      <div className="flex flex-1 flex-col p-3">
        <h3 className="truncate text-sm font-bold text-[#282C3F]">
          {product.brand}
        </h3>
        <p className="mt-0.5 truncate text-xs text-[#535766]">{product.name}</p>
        <div className="mt-2 flex items-baseline gap-1.5">
          <span className="text-sm font-bold text-[#282C3F]">
            ₹{product.price.toLocaleString('en-IN')}
          </span>
          <span className="text-xs text-[#94969F] line-through">
            ₹{product.mrp.toLocaleString('en-IN')}
          </span>
          <span className="text-xs font-semibold text-[#FF905A]">
            ({product.discountPercent}% OFF)
          </span>
        </div>
      </div>
    </Link>
  );
}
