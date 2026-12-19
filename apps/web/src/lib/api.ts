import { AuthUser, Order, OrderStatus, Product } from './types';

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api';

export async function loginWithGoogleApi(
  credential: string
): Promise<{ token: string; user: AuthUser }> {
  const res = await fetch(`${API_BASE}/auth/google`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ credential }),
  });
  if (!res.ok) {
    throw new Error(`Google sign-in failed (${res.status})`);
  }
  return await res.json();
}

export interface ProductFilters {
  q?: string;
  section?: string;
  gender?: string;
  category?: string;
  maxPrice?: number;
  sort?: 'recommended' | 'price_asc' | 'price_desc' | 'rating';
}

export async function fetchProducts(filters: ProductFilters = {}): Promise<Product[]> {
  const params = new URLSearchParams();
  if (filters.q) params.set('q', filters.q);
  if (filters.section && filters.section !== 'All') params.set('section', filters.section);
  if (filters.gender && filters.gender !== 'All') params.set('gender', filters.gender);
  if (filters.category && filters.category !== 'All') params.set('category', filters.category);
  if (filters.maxPrice) params.set('maxPrice', String(filters.maxPrice));
  if (filters.sort) params.set('sort', filters.sort);

  const res = await fetch(`${API_BASE}/products?${params.toString()}`, {
    cache: 'no-store',
  });
  if (!res.ok) {
    throw new Error(`Failed to fetch products (${res.status})`);
  }
  const data = await res.json();
  return Array.isArray(data) ? data : [];
}

export async function fetchProductById(id: string): Promise<Product | null> {
  const res = await fetch(`${API_BASE}/products/${id}`, { cache: 'no-store' });
  if (res.status === 404) return null;
  if (!res.ok) {
    throw new Error(`Failed to fetch product (${res.status})`);
  }
  return await res.json();
}

export async function createOrderApi(
  payload: Omit<Order, '_id' | 'orderNumber' | 'status' | 'createdAt' | 'updatedAt'>
): Promise<Order> {
  const res = await fetch(`${API_BASE}/orders`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    throw new Error(`Failed to create order (${res.status})`);
  }
  return await res.json();
}

export async function fetchOrdersApi(status?: string): Promise<Order[]> {
  const qs = status && status !== 'All' ? `?status=${encodeURIComponent(status)}` : '';
  const res = await fetch(`${API_BASE}/orders${qs}`, { cache: 'no-store' });
  if (!res.ok) {
    throw new Error(`Failed to fetch orders (${res.status})`);
  }
  const orders = await res.json();
  return Array.isArray(orders) ? orders : [];
}

export async function updateOrderStatusApi(
  orderId: string,
  status: OrderStatus
): Promise<Order> {
  const res = await fetch(`${API_BASE}/orders/${orderId}/status`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ status }),
  });
  if (!res.ok) {
    throw new Error(`Failed to update order status (${res.status})`);
  }
  return await res.json();
}
