'use client';

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { AuthUser, CartItem, Product, StoreSection } from '@/lib/types';

interface AppState {
  activeSection: StoreSection;
  setActiveSection: (section: StoreSection) => void;
  user: AuthUser | null;
  authToken: string | null;
  setAuth: (user: AuthUser, token: string) => void;
  logout: () => void;
  cart: CartItem[];
  wishlist: string[];
  addToCart: (product: Product, size: string) => void;
  removeFromCart: (productId: string, size: string) => void;
  updateQuantity: (productId: string, size: string, quantity: number) => void;
  clearCart: () => void;
  toggleWishlist: (productId: string) => void;
}

export const useStore = create<AppState>()(
  persist(
    (set) => ({
      activeSection: 'shop',
      setActiveSection: (section) => set({ activeSection: section }),
      user: null,
      authToken: null,
      setAuth: (user, authToken) => set({ user, authToken }),
      logout: () => set({ user: null, authToken: null }),
      cart: [],
      wishlist: [],
      addToCart: (product, size) =>
        set((state) => {
          const existing = state.cart.find(
            (i) => i.product.id === product.id && i.size === size
          );
          if (existing) {
            return {
              cart: state.cart.map((i) =>
                i.product.id === product.id && i.size === size
                  ? { ...i, quantity: i.quantity + 1 }
                  : i
              ),
            };
          }
          return { cart: [...state.cart, { product, size, quantity: 1 }] };
        }),
      removeFromCart: (productId, size) =>
        set((state) => ({
          cart: state.cart.filter(
            (i) => !(i.product.id === productId && i.size === size)
          ),
        })),
      updateQuantity: (productId, size, quantity) =>
        set((state) => ({
          cart:
            quantity <= 0
              ? state.cart.filter(
                  (i) => !(i.product.id === productId && i.size === size)
                )
              : state.cart.map((i) =>
                  i.product.id === productId && i.size === size
                    ? { ...i, quantity }
                    : i
                ),
        })),
      clearCart: () => set({ cart: [] }),
      toggleWishlist: (productId) =>
        set((state) => ({
          wishlist: state.wishlist.includes(productId)
            ? state.wishlist.filter((id) => id !== productId)
            : [...state.wishlist, productId],
        })),
    }),
    {
      name: 'askfits-store-v3',
    }
  )
);
