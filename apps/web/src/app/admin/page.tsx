'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useStore } from '@/store/useStore';
import {
  CheckCircle2,
  Clock,
  Database,
  Eye,
  IndianRupee,
  Package,
  RefreshCw,
  Search,
  ShieldCheck,
  X,
} from 'lucide-react';
import { fetchOrdersApi, updateOrderStatusApi } from '@/lib/api';
import { OfflineState } from '@/components/OfflineState';
import { Order, OrderStatus } from '@/lib/types';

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
  const [mounted, setMounted] = useState(false);
  const [statusFilter, setStatusFilter] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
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
    queryKey: ['admin-orders'],
    queryFn: () => fetchOrdersApi(),
    enabled: mounted && user?.role === 'admin',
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
        o.shippingAddress.city.toLowerCase().includes(q);
      return matchesStatus && matchesSearch;
    });
  }, [allOrders, statusFilter, searchQuery]);

  const totalRevenue = allOrders
    .filter((o) => o.status !== 'Cancelled')
    .reduce((sum, o) => sum + o.totalAmount, 0);
  const pendingCount = allOrders.filter(
    (o) => o.status === 'Pending' || o.status === 'Confirmed'
  ).length;
  const deliveredCount = allOrders.filter(
    (o) => o.status === 'Delivered'
  ).length;

  const handleStatusChange = async (order: Order, nextStatus: OrderStatus) => {
    if (!order._id) return;
    const id = order._id;
    setUpdatingId(id);
    try {
      await updateOrderStatusApi(order._id, nextStatus);
      await queryClient.invalidateQueries({ queryKey: ['admin-orders'] });
      await queryClient.invalidateQueries({ queryKey: ['customer-orders'] });
      if (selectedOrder && (selectedOrder._id || selectedOrder.orderNumber) === id) {
        setSelectedOrder({ ...selectedOrder, status: nextStatus });
      }
    } finally {
      setUpdatingId(null);
    }
  };

  if (!mounted) {
    return (
      <div className="mx-auto max-w-[1440px] px-8 py-16 text-sm text-[#7E818C]">
        Loading Back Office...
      </div>
    );
  }

  if (user?.role !== 'admin') {
    return (
      <div className="mx-auto max-w-lg px-4 py-24 text-center">
        <ShieldCheck className="mx-auto h-12 w-12 text-[#111114]" />
        <h1 className="mt-4 text-2xl font-extrabold text-[#111114]">
          Admin Access Required
        </h1>
        <p className="mt-2 text-sm text-[#696B79]">
          This dashboard is restricted to the AskFits administrator. Please sign in with the admin Google account.
        </p>
        <Link
          href="/"
          className="mt-6 inline-block rounded-full bg-[#111114] px-6 py-2.5 text-xs font-extrabold tracking-wider text-white uppercase"
        >
          Back to Store
        </Link>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="mx-auto max-w-[1440px] px-8 py-16 text-sm text-[#7E818C]">
        Loading Back Office...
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
    <div className="mx-auto max-w-[1440px] px-4 py-8 lg:px-8">
      {/* Header */}
      <div className="mb-8 flex flex-col gap-4 border-b border-[#EAEAEC] pb-6 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-6 w-6 text-[#FF3F6C]" />
            <h1 className="text-2xl font-extrabold text-[#282C3F]">
              AskFits Back Office
            </h1>
          </div>
          <p className="mt-1 text-xs text-[#7E818C]">
            Order management, fulfillment tracking &amp; store operations
          </p>
        </div>

        <div className="flex items-center gap-3">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700">
            <Database className="h-3.5 w-3.5" />
            NestJS + MongoDB Live
          </span>

          <button
            type="button"
            onClick={() => refetch()}
            className="inline-flex items-center gap-1.5 rounded border border-[#D4D5D9] bg-white px-3.5 py-1.5 text-xs font-bold text-[#282C3F] hover:border-[#282C3F]"
          >
            <RefreshCw
              className={`h-3.5 w-3.5 ${isFetching ? 'animate-spin' : ''}`}
            />
            Refresh
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-lg border border-[#EAEAEC] bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase text-[#7E818C]">
              Total Revenue
            </span>
            <IndianRupee className="h-5 w-5 text-[#FF3F6C]" />
          </div>
          <p className="mt-2 text-2xl font-black text-[#282C3F]">
            ₹{totalRevenue.toLocaleString('en-IN')}
          </p>
          <p className="mt-1 text-[11px] text-[#03A685] font-semibold">
            Excludes cancelled orders
          </p>
        </div>

        <div className="rounded-lg border border-[#EAEAEC] bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase text-[#7E818C]">
              Total Orders
            </span>
            <Package className="h-5 w-5 text-[#282C3F]" />
          </div>
          <p className="mt-2 text-2xl font-black text-[#282C3F]">
            {allOrders.length}
          </p>
          <p className="mt-1 text-[11px] text-[#7E818C]">
            All time placed orders
          </p>
        </div>

        <div className="rounded-lg border border-[#EAEAEC] bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase text-[#7E818C]">
              Needs Fulfillment
            </span>
            <Clock className="h-5 w-5 text-amber-500" />
          </div>
          <p className="mt-2 text-2xl font-black text-[#282C3F]">
            {pendingCount}
          </p>
          <p className="mt-1 text-[11px] text-amber-700 font-semibold">
            Pending &amp; Confirmed
          </p>
        </div>

        <div className="rounded-lg border border-[#EAEAEC] bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase text-[#7E818C]">
              Delivered
            </span>
            <CheckCircle2 className="h-5 w-5 text-emerald-600" />
          </div>
          <p className="mt-2 text-2xl font-black text-[#282C3F]">
            {deliveredCount}
          </p>
          <p className="mt-1 text-[11px] text-emerald-700 font-semibold">
            Completed deliveries
          </p>
        </div>
      </div>

      {/* Filters & Search */}
      <div className="mb-5 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap gap-2">
          {['All', ...ALL_STATUSES].map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                statusFilter === st
                  ? 'bg-[#282C3F] text-white'
                  : 'bg-[#F5F5F6] text-[#535766] hover:bg-[#EAEAEC]'
              }`}
            >
              {st}
            </button>
          ))}
        </div>

        <div className="relative w-full lg:w-80">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#94969F]" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search order #, customer, city..."
            className="w-full rounded border border-[#D4D5D9] py-2 pl-9 pr-3 text-xs text-[#282C3F] outline-none focus:border-[#282C3F]"
          />
        </div>
      </div>

      {/* Orders Table */}
      <div className="overflow-x-auto rounded-lg border border-[#EAEAEC] bg-white shadow-sm">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-[#EAEAEC] bg-[#FAFBFC] text-[11px] font-extrabold uppercase tracking-wider text-[#535766]">
            <tr>
              <th className="px-4 py-3.5">Order</th>
              <th className="px-4 py-3.5">Customer</th>
              <th className="px-4 py-3.5">Items</th>
              <th className="px-4 py-3.5">Amount</th>
              <th className="px-4 py-3.5">Status</th>
              <th className="px-4 py-3.5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#EAEAEC]">
            {orders.length === 0 ? (
              <tr>
                <td
                  colSpan={6}
                  className="px-4 py-12 text-center text-sm text-[#7E818C]"
                >
                  No orders match the current filter.
                </td>
              </tr>
            ) : (
              orders.map((order) => {
                const id = order._id || order.orderNumber;
                return (
                  <tr key={id} className="hover:bg-[#FAFBFC]">
                    <td className="px-4 py-3.5">
                      <p className="font-extrabold text-[#282C3F]">
                        #{order.orderNumber}
                      </p>
                      <p className="text-[11px] text-[#7E818C]">
                        {new Date(order.createdAt).toLocaleDateString('en-IN', {
                          day: 'numeric',
                          month: 'short',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </p>
                    </td>

                    <td className="px-4 py-3.5">
                      <p className="font-bold text-[#282C3F]">
                        {order.customerName}
                      </p>
                      <p className="text-[11px] text-[#7E818C]">
                        {order.shippingAddress.city} • {order.customerPhone}
                      </p>
                    </td>

                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-2">
                        <div className="flex -space-x-2">
                          {order.items.slice(0, 2).map((item, idx) => (
                            <img
                              key={idx}
                              src={item.image}
                              alt={item.name}
                              className="h-9 w-7 rounded border border-white object-cover shadow-sm"
                            />
                          ))}
                        </div>
                        <span className="font-semibold text-[#535766]">
                          {order.items.reduce((s, i) => s + i.quantity, 0)}{' '}
                          item(s)
                        </span>
                      </div>
                    </td>

                    <td className="px-4 py-3.5">
                      <p className="font-extrabold text-[#282C3F]">
                        ₹{order.totalAmount.toLocaleString('en-IN')}
                      </p>
                      <p className="text-[11px] text-[#7E818C]">
                        {order.paymentMethod}
                      </p>
                    </td>

                    <td className="px-4 py-3.5">
                      <select
                        value={order.status}
                        disabled={updatingId === id}
                        onChange={(e) =>
                          handleStatusChange(
                            order,
                            e.target.value as OrderStatus
                          )
                        }
                        className={`rounded-full border px-2.5 py-1 text-[11px] font-bold outline-none ${STATUS_BADGE[order.status]}`}
                      >
                        {ALL_STATUSES.map((st) => (
                          <option key={st} value={st}>
                            {st}
                          </option>
                        ))}
                      </select>
                    </td>

                    <td className="px-4 py-3.5 text-right">
                      <button
                        type="button"
                        onClick={() => setSelectedOrder(order)}
                        className="inline-flex items-center gap-1 rounded border border-[#D4D5D9] px-2.5 py-1.5 text-[11px] font-bold text-[#282C3F] hover:border-[#FF3F6C] hover:text-[#FF3F6C]"
                      >
                        <Eye className="h-3.5 w-3.5" />
                        Inspect
                      </button>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Order Detail Modal */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-lg bg-white p-6 shadow-xl">
            <div className="flex items-start justify-between border-b border-[#EAEAEC] pb-4">
              <div>
                <h2 className="text-lg font-extrabold text-[#282C3F]">
                  Order #{selectedOrder.orderNumber}
                </h2>
                <p className="text-xs text-[#7E818C]">
                  {selectedOrder.customerName} • {selectedOrder.customerEmail}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedOrder(null)}
                className="rounded p-1 text-[#7E818C] hover:bg-[#F5F5F6]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 text-xs">
              <div className="rounded bg-[#FAFBFC] p-3">
                <p className="font-bold uppercase text-[#7E818C]">
                  Shipping Address
                </p>
                <p className="mt-1 font-bold text-[#282C3F]">
                  {selectedOrder.shippingAddress.fullName}
                </p>
                <p className="text-[#535766]">
                  {selectedOrder.shippingAddress.street}
                </p>
                <p className="text-[#535766]">
                  {selectedOrder.shippingAddress.city},{' '}
                  {selectedOrder.shippingAddress.state} -{' '}
                  {selectedOrder.shippingAddress.pincode}
                </p>
                <p className="mt-1 text-[#535766]">
                  Phone: {selectedOrder.shippingAddress.phone}
                </p>
              </div>

              <div className="rounded bg-[#FAFBFC] p-3">
                <p className="font-bold uppercase text-[#7E818C]">
                  Update Status
                </p>
                <select
                  value={selectedOrder.status}
                  onChange={(e) =>
                    handleStatusChange(
                      selectedOrder,
                      e.target.value as OrderStatus
                    )
                  }
                  className="mt-2 w-full rounded border border-[#D4D5D9] bg-white px-3 py-2 text-xs font-bold text-[#282C3F]"
                >
                  {ALL_STATUSES.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
                <p className="mt-2 text-[11px] text-[#7E818C]">
                  Payment: {selectedOrder.paymentMethod} • Total: ₹
                  {selectedOrder.totalAmount.toLocaleString('en-IN')}
                </p>
              </div>
            </div>

            <div className="mt-5">
              <p className="mb-2 text-xs font-bold uppercase text-[#7E818C]">
                Order Items
              </p>
              <div className="space-y-2.5">
                {selectedOrder.items.map((item, idx) => (
                  <div
                    key={idx}
                    className="flex items-center gap-3 rounded border border-[#EAEAEC] p-2.5"
                  >
                    <img
                      src={item.image}
                      alt={item.name}
                      className="h-14 w-11 rounded object-cover"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-bold text-[#282C3F]">
                        {item.brand}
                      </p>
                      <p className="truncate text-xs text-[#535766]">
                        {item.name}
                      </p>
                      <p className="text-[11px] text-[#7E818C]">
                        Size: {item.size} × {item.quantity}
                      </p>
                    </div>
                    <span className="text-xs font-bold text-[#282C3F]">
                      ₹{(item.price * item.quantity).toLocaleString('en-IN')}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
