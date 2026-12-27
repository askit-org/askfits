'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import {
  BarChart3,
  Boxes,
  ClipboardList,
  LogOut,
  MapPin,
  Phone,
  RefreshCw,
  Search,
  ShieldCheck,
  Store,
} from 'lucide-react';
import { fetchOrdersApi, updateOrderStatusApi } from '@/lib/api';
import { OfflineState } from '@/components/OfflineState';
import { AdminProductsTab } from '@/components/AdminProductsTab';
import { AdminReportsTab } from '@/components/AdminReportsTab';
import { AuthModal } from '@/components/AuthModal';
import { Order, OrderStatus } from '@/lib/types';
import { useStore } from '@/store/useStore';

const ALL_STATUSES: OrderStatus[] = [
  'Pending',
  'Confirmed',
  'Packed',
  'Shipped',
  'Delivered',
  'Cancelled',
];

const STATUS_BADGE: Record<OrderStatus, string> = {
  Pending: 'bg-amber-100 text-amber-800 border-amber-200',
  Confirmed: 'bg-blue-100 text-blue-800 border-blue-200',
  Packed: 'bg-indigo-100 text-indigo-800 border-indigo-200',
  Shipped: 'bg-purple-100 text-purple-800 border-purple-200',
  Delivered: 'bg-emerald-100 text-emerald-800 border-emerald-200',
  Cancelled: 'bg-rose-100 text-rose-800 border-rose-200',
};

export default function AdminBackOfficePage() {
  const queryClient = useQueryClient();
  const user = useStore((s) => s.user);
  const authToken = useStore((s) => s.authToken);
  const logout = useStore((s) => s.logout);

  const [mounted, setMounted] = useState(false);
  const [authOpen, setAuthOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<'orders' | 'inventory' | 'reports'>(
    'orders'
  );
  const [statusFilter, setStatusFilter] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  const {
    data: allOrders = [],
    isLoading,
    isError,
    isFetching,
    refetch,
  } = useQuery({
    queryKey: ['admin-orders', authToken],
    queryFn: () => fetchOrdersApi(undefined, authToken),
    enabled: mounted && user?.role === 'admin' && Boolean(authToken),
    retry: 1,
  });

  const orders: Order[] = useMemo(() => {
    return allOrders.filter((o) => {
      const matchesStatus =
        statusFilter === 'All' || o.status === statusFilter;
      const q = searchQuery.trim().toLowerCase();
      const matchesSearch =
        !q ||
        o.orderNumber.toLowerCase().includes(q) ||
        o.customerName.toLowerCase().includes(q) ||
        o.customerEmail.toLowerCase().includes(q) ||
        o.customerPhone.toLowerCase().includes(q) ||
        o.shippingAddress.city.toLowerCase().includes(q);
      return matchesStatus && matchesSearch;
    });
  }, [allOrders, statusFilter, searchQuery]);

  const handleStatusChange = async (order: Order, nextStatus: OrderStatus) => {
    if (!order._id) return;
    setUpdatingId(order._id);
    try {
      await updateOrderStatusApi(order._id, nextStatus, authToken);
      await queryClient.invalidateQueries({ queryKey: ['admin-orders'] });
      await queryClient.invalidateQueries({ queryKey: ['customer-orders'] });
    } finally {
      setUpdatingId(null);
    }
  };

  if (!mounted) {
    return (
      <div className="min-h-screen bg-[#FAF9F7] px-8 py-16 text-sm text-[#7E818C]">
        Loading AskFits Admin...
      </div>
    );
  }

  if (user?.role !== 'admin') {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#FAF9F7] px-4 text-center">
        <div className="w-full max-w-md rounded-2xl border border-[#EAE6DF] bg-white p-8 shadow-sm">
          <ShieldCheck className="mx-auto h-12 w-12 text-[#111114]" />
          <h1 className="mt-4 text-xl font-black text-[#111114]">
            Admin Access Only
          </h1>
          <p className="mt-2 text-xs leading-relaxed text-[#696B79]">
            {user
              ? `Signed in as ${user.email} (customer). Only the configured administrator can access AskFits Back Office.`
              : 'Sign in with your administrator Google account to manage orders, inventory, and sales reports.'}
          </p>
          <div className="mt-6 flex flex-col gap-2.5">
            <button
              type="button"
              onClick={() => setAuthOpen(true)}
              className="w-full rounded-full bg-[#111114] py-2.5 text-xs font-extrabold tracking-widest text-white uppercase hover:bg-[#282C3F]"
            >
              Sign In With Admin Google Account
            </button>
            {user && (
              <button
                type="button"
                onClick={logout}
                className="w-full rounded-full border border-[#D4D5D9] py-2 text-xs font-bold text-[#535766] hover:text-[#111114]"
              >
                Sign Out Current Account
              </button>
            )}
            <Link
              href="/"
              className="mt-1 text-xs font-bold text-[#696B79] hover:text-[#111114]"
            >
              ← Return to Customer Store
            </Link>
          </div>
        </div>
        <AuthModal open={authOpen} onClose={() => setAuthOpen(false)} />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FAF9F7]">
      {/* Dedicated Admin Header (No Customer Navbar / No Footer) */}
      <header className="sticky top-0 z-30 border-b border-[#EAE6DF] bg-[#111114] text-white">
        <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between px-4 lg:px-8">
          <div className="flex items-center gap-3">
            <ShieldCheck className="h-6 w-6 text-[#D4AF37]" />
            <div>
              <span className="text-sm font-black tracking-wider uppercase">
                AskFits Admin
              </span>
              <span className="ml-3 hidden rounded-full bg-white/10 px-2.5 py-0.5 text-[10px] font-semibold text-white/80 sm:inline">
                {user.email}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-full border border-white/20 px-3.5 py-1.5 text-xs font-bold text-white/90 hover:bg-white/10"
            >
              <Store className="h-3.5 w-3.5" />
              Customer Store
            </Link>
            <button
              type="button"
              onClick={() => refetch()}
              className="inline-flex items-center gap-1.5 rounded-full border border-white/20 px-3.5 py-1.5 text-xs font-bold text-white/90 hover:bg-white/10"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${isFetching ? 'animate-spin' : ''}`}
              />
              Refresh
            </button>
            <button
              type="button"
              onClick={logout}
              className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3.5 py-1.5 text-xs font-bold text-white hover:bg-white/20"
            >
              <LogOut className="h-3.5 w-3.5" />
              Sign Out
            </button>
          </div>
        </div>

        {/* Admin Navigation Tabs */}
        <div className="border-t border-white/10 bg-[#18181C]">
          <div className="mx-auto flex max-w-[1440px] gap-2 px-4 py-2.5 lg:px-8">
            <button
              type="button"
              onClick={() => setActiveTab('orders')}
              className={`inline-flex items-center gap-2 rounded-full px-5 py-1.5 text-xs font-extrabold tracking-wider uppercase transition ${
                activeTab === 'orders'
                  ? 'bg-white text-[#111114]'
                  : 'text-white/70 hover:text-white'
              }`}
            >
              <ClipboardList className="h-3.5 w-3.5" />
              Live Orders ({allOrders.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('inventory')}
              className={`inline-flex items-center gap-2 rounded-full px-5 py-1.5 text-xs font-extrabold tracking-wider uppercase transition ${
                activeTab === 'inventory'
                  ? 'bg-white text-[#111114]'
                  : 'text-white/70 hover:text-white'
              }`}
            >
              <Boxes className="h-3.5 w-3.5" />
              Inventory
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('reports')}
              className={`inline-flex items-center gap-2 rounded-full px-5 py-1.5 text-xs font-extrabold tracking-wider uppercase transition ${
                activeTab === 'reports'
                  ? 'bg-white text-[#111114]'
                  : 'text-white/70 hover:text-white'
              }`}
            >
              <BarChart3 className="h-3.5 w-3.5" />
              Reports
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1440px] px-4 py-8 lg:px-8">
        {isLoading ? (
          <div className="py-16 text-center text-sm text-[#7E818C]">
            Loading admin data...
          </div>
        ) : isError ? (
          <OfflineState onRetry={() => refetch()} />
        ) : activeTab === 'inventory' ? (
          <AdminProductsTab />
        ) : activeTab === 'reports' ? (
          <AdminReportsTab orders={allOrders} />
        ) : (
          <div>
            {/* Filters */}
            <div className="mb-6 flex flex-col gap-4 rounded-xl border border-[#EAE6DF] bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex flex-wrap gap-2">
                {['All', ...ALL_STATUSES].map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setStatusFilter(st)}
                    className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                      statusFilter === st
                        ? 'bg-[#111114] text-white'
                        : 'bg-[#F5F4F1] text-[#535766] hover:bg-[#EAE6DF]'
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </div>

              <div className="relative w-full sm:w-72">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#94969F]" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search order #, name, phone, city..."
                  className="h-9 w-full rounded-lg border border-[#D4D5D9] pl-9 pr-3 text-xs outline-none focus:border-[#111114]"
                />
              </div>
            </div>

            {/* Detailed Live Orders List (All Shipping, Payment & Packing Info Visible) */}
            {orders.length === 0 ? (
              <div className="rounded-xl border border-[#EAE6DF] bg-white py-16 text-center text-sm text-[#7E818C]">
                No orders found.
              </div>
            ) : (
              <div className="space-y-4">
                {orders.map((order) => {
                  const id = order._id || order.orderNumber;
                  return (
                    <div
                      key={id}
                      className="rounded-xl border border-[#EAE6DF] bg-white p-5 shadow-2xs"
                    >
                      {/* Top Bar: Order #, Time, Payment & Status Control */}
                      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#F0F0F2] pb-4">
                        <div className="flex flex-wrap items-center gap-3">
                          <span className="text-base font-black text-[#111114]">
                            {order.orderNumber}
                          </span>
                          <span
                            className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${STATUS_BADGE[order.status]}`}
                          >
                            {order.status}
                          </span>
                          <span
                            className={`rounded-full px-2.5 py-0.5 text-[11px] font-extrabold ${
                              order.paymentStatus === 'Paid'
                                ? 'bg-emerald-100 text-emerald-800'
                                : order.paymentStatus === 'Failed'
                                  ? 'bg-rose-100 text-rose-800'
                                  : 'bg-amber-100 text-amber-800'
                            }`}
                          >
                            {order.paymentMethod} • {order.paymentStatus || 'Pending'}
                          </span>
                          {order.razorpayPaymentId && (
                            <span className="font-mono text-[11px] text-[#7E818C]">
                              RZP: {order.razorpayPaymentId}
                            </span>
                          )}
                          <span className="text-xs text-[#7E818C]">
                            {new Date(order.createdAt).toLocaleString('en-IN', {
                              day: '2-digit',
                              month: 'short',
                              hour: '2-digit',
                              minute: '2-digit',
                            })}
                          </span>
                        </div>

                        <div className="flex items-center gap-3">
                          <span className="text-base font-black text-[#111114]">
                            ₹{order.totalAmount.toLocaleString('en-IN')}
                          </span>
                          <select
                            value={order.status}
                            disabled={updatingId === id}
                            onChange={(e) =>
                              handleStatusChange(order, e.target.value as OrderStatus)
                            }
                            className="rounded-lg border border-[#111114] bg-white px-3 py-1.5 text-xs font-extrabold text-[#111114] outline-none"
                          >
                            {ALL_STATUSES.map((st) => (
                              <option key={st} value={st}>
                                {st}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>

                      {/* Middle: Shipping Address + Packing Items Side-by-Side */}
                      <div className="mt-4 grid grid-cols-1 gap-6 lg:grid-cols-12">
                        {/* Customer & Full Shipping Address */}
                        <div className="lg:col-span-4 rounded-lg bg-[#FAF9F7] p-4 text-xs">
                          <p className="font-extrabold tracking-wider text-[#111114] uppercase">
                            Customer &amp; Shipping Address
                          </p>
                          <p className="mt-2 text-sm font-bold text-[#111114]">
                            {order.shippingAddress.fullName}
                          </p>
                          <p className="mt-1 flex items-center gap-1.5 text-[#535766]">
                            <Phone className="h-3.5 w-3.5" />
                            {order.customerPhone} • {order.customerEmail}
                          </p>
                          <p className="mt-2 flex items-start gap-1.5 leading-relaxed text-[#535766]">
                            <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                            <span>
                              {order.shippingAddress.street},{' '}
                              {order.shippingAddress.city}
                              {order.shippingAddress.state
                                ? `, ${order.shippingAddress.state}`
                                : ''}{' '}
                              — <strong>{order.shippingAddress.pincode}</strong>
                            </span>
                          </p>
                        </div>

                        {/* Packing List: Section, Gender, Category, Size, Qty */}
                        <div className="lg:col-span-8">
                          <p className="mb-2 text-xs font-extrabold tracking-wider text-[#111114] uppercase">
                            Items to Pack ({order.items.length})
                          </p>
                          <div className="space-y-2">
                            {order.items.map((item, idx) => (
                              <div
                                key={idx}
                                className="flex items-center gap-3 rounded-lg border border-[#F0F0F2] p-2.5"
                              >
                                <img
                                  src={item.image}
                                  alt={item.name}
                                  className="h-14 w-11 rounded object-cover"
                                />
                                <div className="min-w-0 flex-1">
                                  <div className="flex flex-wrap items-center gap-1.5">
                                    <span
                                      className={`rounded px-1.5 py-0.5 text-[10px] font-extrabold uppercase ${
                                        item.section === 'thrift'
                                          ? 'bg-[#1B2A22] text-[#F4EFE6]'
                                          : 'bg-[#111114] text-white'
                                      }`}
                                    >
                                      {item.section === 'thrift'
                                        ? 'THRIFT 1-OF-1'
                                        : 'DESIGN FASHION'}
                                    </span>
                                    {item.gender && (
                                      <span className="rounded bg-[#F5F4F1] px-1.5 py-0.5 text-[10px] font-bold text-[#111114]">
                                        {item.gender}
                                      </span>
                                    )}
                                    {item.category && (
                                      <span className="rounded bg-[#F5F4F1] px-1.5 py-0.5 text-[10px] font-bold text-[#535766]">
                                        {item.category}
                                      </span>
                                    )}
                                  </div>
                                  <p className="mt-1 truncate text-xs font-bold text-[#111114]">
                                    {item.brand} — {item.name}
                                  </p>
                                  <p className="mt-0.5 text-xs font-extrabold text-[#111114]">
                                    Size: {item.size} &nbsp;•&nbsp; Qty: {item.quantity}
                                  </p>
                                </div>
                                <span className="text-xs font-extrabold text-[#111114]">
                                  ₹{(item.price * item.quantity).toLocaleString('en-IN')}
                                </span>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
