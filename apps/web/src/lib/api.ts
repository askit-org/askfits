import { SEED_PRODUCTS } from './catalog';
import { Order, OrderStatus, Product } from './types';

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api';

export interface ProductFilters {
  q?: string;
  gender?: string;
  category?: string;
  maxPrice?: number;
  sort?: 'recommended' | 'price_asc' | 'price_desc' | 'rating';
}

export async function fetchProducts(filters: ProductFilters = {}): Promise<Product[]> {
  try {
    const params = new URLSearchParams();
    if (filters.q) params.set('q', filters.q);
    if (filters.gender && filters.gender !== 'All') params.set('gender', filters.gender);
    if (filters.category && filters.category !== 'All') params.set('category', filters.category);
    if (filters.maxPrice) params.set('maxPrice', String(filters.maxPrice));
    if (filters.sort) params.set('sort', filters.sort);

    const res = await fetch(`${API_BASE}/products?${params.toString()}`, {
      cache: 'no-store',
    });
    if (!res.ok) throw new Error('API error');
    const data = await res.json();
    if (Array.isArray(data) && data.length > 0) return data;
  } catch {
    // Fallback to local seed catalog when API/MongoDB is offline
  }

  let list = [...SEED_PRODUCTS];
  if (filters.q) {
    const q = filters.q.toLowerCase();
    list = list.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.brand.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.gender.toLowerCase().includes(q)
    );
  }
  if (filters.gender && filters.gender !== 'All') {
    list = list.filter((p) => p.gender.toLowerCase() === filters.gender!.toLowerCase());
  }
  if (filters.category && filters.category !== 'All') {
    list = list.filter((p) => p.category.toLowerCase() === filters.category!.toLowerCase());
  }
  if (filters.maxPrice) {
    list = list.filter((p) => p.price <= filters.maxPrice!);
  }
  if (filters.sort === 'price_asc') list.sort((a, b) => a.price - b.price);
  else if (filters.sort === 'price_desc') list.sort((a, b) => b.price - a.price);
  else if (filters.sort === 'rating') list.sort((a, b) => b.rating - a.rating);

  return list;
}

export async function fetchProductById(id: string): Promise<Product | null> {
  try {
    const res = await fetch(`${API_BASE}/products/${id}`, { cache: 'no-store' });
    if (res.ok) return await res.json();
  } catch {
    // Fallback to seed catalog
  }
  return SEED_PRODUCTS.find((p) => p.id === id || p._id === id) || null;
}

export async function createOrderApi(
  payload: Omit<Order, '_id' | 'orderNumber' | 'status' | 'createdAt' | 'updatedAt'>
): Promise<{ order: Order; syncedWithApi: boolean }> {
  try {
    const res = await fetch(`${API_BASE}/orders`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (res.ok) {
      const order = await res.json();
      return { order, syncedWithApi: true };
    }
  } catch {
    // Fallback to local order creation
  }

  const now = new Date().toISOString();
  const fallbackOrder: Order = {
    ...payload,
    _id: `local-${Date.now()}`,
    orderNumber: `AF-${Math.floor(100000 + Math.random() * 900000)}`,
    status: 'Confirmed',
    createdAt: now,
    updatedAt: now,
  };
  return { order: fallbackOrder, syncedWithApi: false };
}

export async function fetchOrdersApi(status?: string): Promise<{ orders: Order[]; fromApi: boolean }> {
  try {
    const qs = status && status !== 'All' ? `?status=${encodeURIComponent(status)}` : '';
    const res = await fetch(`${API_BASE}/orders${qs}`, { cache: 'no-store' });
    if (res.ok) {
      const orders = await res.json();
      return { orders, fromApi: true };
    }
  } catch {
    // Fallback handled by caller using local store
  }
  return { orders: [], fromApi: false };
}

export async function updateOrderStatusApi(
  orderId: string,
  status: OrderStatus
): Promise<{ order: Order | null; syncedWithApi: boolean }> {
  try {
    const res = await fetch(`${API_BASE}/orders/${orderId}/status`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      const order = await res.json();
      return { order, syncedWithApi: true };
    }
  } catch {
    // Fallback handled locally
  }
  return { order: null, syncedWithApi: false };
}
