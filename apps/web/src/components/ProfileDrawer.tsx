'use client';

import Link from 'next/link';
import {
  Heart,
  LogOut,
  Package,
  ShieldCheck,
  User,
  X,
} from 'lucide-react';
import { useStore } from '@/store/useStore';

interface ProfileDrawerProps {
  open: boolean;
  onClose: () => void;
  onOpenAuth: () => void;
}

export function ProfileDrawer({
  open,
  onClose,
  onOpenAuth,
}: ProfileDrawerProps) {
  const user = useStore((s) => s.user);
  const logout = useStore((s) => s.logout);
  const wishlist = useStore((s) => s.wishlist);

  return (
    <div
      className={`fixed inset-0 z-50 transition-opacity duration-300 ${
        open
          ? 'pointer-events-auto opacity-100'
          : 'pointer-events-none opacity-0'
      }`}
    >
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/45 backdrop-blur-xs"
        onClick={onClose}
      />

      {/* Right Slide-Over Panel */}
      <aside
        className={`absolute right-0 top-0 flex h-full w-full max-w-sm flex-col bg-white shadow-2xl transition-transform duration-300 ease-out ${
          open ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between border-b border-[#EAE6DF] px-6 py-5">
          <span className="text-xs font-extrabold tracking-[0.2em] text-[#111114] uppercase">
            Account
          </span>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full p-1.5 text-[#7E818C] transition hover:bg-[#F5F4F1] hover:text-[#111114]"
            aria-label="Close profile drawer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-6">
          {/* Profile Card */}
          {user ? (
            <div className="flex items-center gap-4 rounded-2xl border border-[#EAE6DF] bg-[#FAF9F7] p-4">
              {user.avatar ? (
                <img
                  src={user.avatar}
                  alt={user.name}
                  className="h-14 w-14 rounded-full object-cover ring-2 ring-white shadow-sm"
                />
              ) : (
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-[#111114] text-lg font-black text-white">
                  {user.name[0]?.toUpperCase()}
                </div>
              )}
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-extrabold text-[#111114]">
                  {user.name}
                </p>
                <p className="truncate text-xs text-[#696B79]">{user.email}</p>
                <span className="mt-1.5 inline-block rounded-full bg-[#111114] px-2.5 py-0.5 text-[10px] font-bold tracking-wider text-white uppercase">
                  {user.role}
                </span>
              </div>
            </div>
          ) : (
            <div className="rounded-2xl border border-[#EAE6DF] bg-[#FAF9F7] p-5 text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#111114]/5 text-[#111114]">
                <User className="h-6 w-6" />
              </div>
              <p className="mt-3 text-sm font-extrabold text-[#111114]">
                Welcome to AskFits
              </p>
              <p className="mt-1 text-xs text-[#696B79]">
                Sign in with Google to track orders and save your favorite fits.
              </p>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenAuth();
                }}
                className="mt-4 w-full rounded-full bg-[#111114] py-2.5 text-xs font-extrabold tracking-widest text-white uppercase transition hover:bg-[#282C3F]"
              >
                Sign In / Sign Up
              </button>
            </div>
          )}

          {/* Navigation Links: Orders, Wishlist, (Admin if admin) */}
          <nav className="mt-6 space-y-2">
            <Link
              href="/orders"
              onClick={onClose}
              className="flex items-center justify-between rounded-xl border border-[#EAE6DF] px-4 py-3.5 text-sm font-bold text-[#111114] transition hover:bg-[#FAF9F7]"
            >
              <span className="flex items-center gap-3">
                <Package className="h-4 w-4 text-[#535766]" />
                My Orders
              </span>
              <span className="text-xs text-[#94969F]">→</span>
            </Link>

            <Link
              href="/search?wishlist=1"
              onClick={onClose}
              className="flex items-center justify-between rounded-xl border border-[#EAE6DF] px-4 py-3.5 text-sm font-bold text-[#111114] transition hover:bg-[#FAF9F7]"
            >
              <span className="flex items-center gap-3">
                <Heart className="h-4 w-4 text-[#535766]" />
                Wishlist
              </span>
              <span className="rounded-full bg-[#F5F4F1] px-2.5 py-0.5 text-xs font-extrabold text-[#111114]">
                {wishlist.length}
              </span>
            </Link>

            {user?.role === 'admin' && (
              <Link
                href="/admin"
                onClick={onClose}
                className="flex items-center justify-between rounded-xl border border-[#111114]/15 bg-[#FAF9F7] px-4 py-3.5 text-sm font-bold text-[#111114] transition hover:bg-[#F1EFEA]"
              >
                <span className="flex items-center gap-3">
                  <ShieldCheck className="h-4 w-4 text-[#9A7B4F]" />
                  Admin Dashboard
                </span>
                <span className="text-xs text-[#9A7B4F]">→</span>
              </Link>
            )}
          </nav>
        </div>

        {user && (
          <div className="border-t border-[#EAE6DF] p-6">
            <button
              type="button"
              onClick={() => {
                logout();
                onClose();
              }}
              className="flex w-full items-center justify-center gap-2 rounded-full border border-[#D4D5D9] py-2.5 text-xs font-extrabold tracking-widest text-[#111114] uppercase transition hover:bg-[#FAF9F7]"
            >
              <LogOut className="h-4 w-4" />
              Sign Out
            </button>
          </div>
        )}
      </aside>
    </div>
  );
}
