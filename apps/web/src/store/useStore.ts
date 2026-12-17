'use client';

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { CartItem, Order, OrderStatus, Product } from '@/lib/types';

interface AppState {
  cart: CartItem[];
  wishlist: string[];
  orders: Order[];
  addToCart: (product: Product, size: string) => void;
  removeFromCart: (productId: string, size: string) => void;
  updateQuantity: (productId: string, size: string, quantity: number) => void;
  clearCart: () => void;
  toggleWishlist: (productId: string) => void;
  addOrder: (order: Order) => void;
  updateLocalOrderStatus: (orderIdOrNumber: string, status: OrderStatus) => void;
}

const DEMO_ORDERS: Order[] = [
  {
    _id: 'demo-ord-1',
    orderNumber: 'AF-849201',
    customerName: 'Aarav Sharma',
    customerEmail: 'aarav.sharma@example.com',
    customerPhone: '+91 98765 43210',
    shippingAddress: {
      fullName: 'Aarav Sharma',
      phone: '+91 98765 43210',
      email: 'aarav.sharma@example.com',
      street: '42 Linking Road, Bandra West',
      city: 'Mumbai',
      state: 'Maharashtra',
      pincode: '400050',
    },
    items: [
      {
        productId: 'af-men-01',
        brand: 'AskFits Originals',
        name: 'Heavyweight Boxy Drop-Shoulder Tee',
        image: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=700&q=80',
        size: 'L',
        quantity: 2,
        price: 899,
        mrp: 1499,
      },
      {
        productId: 'af-men-03',
        brand: 'AskFits Street',
        name: 'Utility Multi-Pocket Parachute Cargos',
        image: 'https://images.unsplash.com/photo-1624378439575-d8705ad7ae80?auto=format&fit=crop&w=700&q=80',
        size: '32',
        quantity: 1,
        price: 1899,
        mrp: 3299,
      },
    ],
    subtotalMrp: 6297,
    discountAmount: 2600,
    couponDiscount: 0,
    deliveryFee: 0,
    totalAmount: 3697,
    paymentMethod: 'UPI',
    status: 'Shipped',
    createdAt: new Date(Date.now() - 86400000 * 2).toISOString(),
    updatedAt: new Date(Date.now() - 3600000 * 6).toISOString(),
  },
  {
    _id: 'demo-ord-2',
    orderNumber: 'AF-731045',
    customerName: 'Meera Nair',
    customerEmail: 'meera.nair@example.com',
    customerPhone: '+91 91234 56789',
    shippingAddress: {
      fullName: 'Meera Nair',
      phone: '+91 91234 56789',
      email: 'meera.nair@example.com',
      street: '18 Indiranagar 100ft Road',
      city: 'Bengaluru',
      state: 'Karnataka',
      pincode: '560038',
    },
    items: [
      {
        productId: 'af-women-02',
        brand: 'AskFits Ethnic',
        name: 'Chanderi Embroidered Kurta Set',
        image: 'https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?auto=format&fit=crop&w=700&q=80',
        size: 'M',
        quantity: 1,
        price: 2399,
        mrp: 4799,
      },
    ],
    subtotalMrp: 4799,
    discountAmount: 2400,
    couponDiscount: 240,
    couponCode: 'ASKFITS10',
    deliveryFee: 0,
    totalAmount: 2159,
    paymentMethod: 'CARD',
    status: 'Pending',
    createdAt: new Date(Date.now() - 3600000 * 4).toISOString(),
    updatedAt: new Date(Date.now() - 3600000 * 4).toISOString(),
  },
];

export const useStore = create<AppState>()(
  persist(
    (set) => ({
      cart: [],
      wishlist: [],
      orders: DEMO_ORDERS,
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
      addOrder: (order) =>
        set((state) => ({
          orders: [order, ...state.orders],
        })),
      updateLocalOrderStatus: (orderIdOrNumber, status) =>
        set((state) => ({
          orders: state.orders.map((o) =>
            o._id === orderIdOrNumber || o.orderNumber === orderIdOrNumber
              ? { ...o, status, updatedAt: new Date().toISOString() }
              : o
          ),
        })),
    }),
    {
      name: 'askfits-store-v1',
    }
  )
);
