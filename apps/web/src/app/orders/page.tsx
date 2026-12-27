'use client';

import Link from 'next/link';
import { Suspense, useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { CheckCircle2, Package, Truck } from 'lucide-react';
import { fetchMyOrdersApi } from '@/lib/api';
import { OfflineState } from '@/components/OfflineState';
import { Order, OrderStatus } from '@/lib/types';
import { useStore } from '@/store/useStore';

const STATUS_STEPS: OrderStatus[] = [
  'Pending',
  'Confirmed',
  'Packed',
  'Shipped',
  'Delivered',
];

const STATUS_COLORS: Record<OrderStatus, string> = {
  Pending: 'bg-amber-100 text-amber-800',
  Confirmed: 'bg-blue-100 text-blue-800',
  Packed: 'bg-indigo-100 text-indigo-800',
  Shipped: 'bg-purple-100 text-purple-800',
  Delivered: 'bg-emerald-100 text-emerald-800',
  Cancelled: 'bg-rose-100 text-rose-800',
};

function OrdersContent() {
  const searchParams = useSearchParams();
  const placedOrderNumber = searchParams.get('placed');
  const [mounted, setMounted] = useState(false);
  const user = useStore((s) => s.user);
  const authToken = useStore((s) => s.authToken);

  useEffect(() => {
    setMounted(true);
  }, []);

  const {
    data: orders = [],
    isLoading,
    isError,
    refetch,
  } = useQuery({
    queryKey: ['customer-orders', authToken],
    queryFn: () => fetchMyOrdersApi(authToken),
    enabled: mounted && Boolean(authToken),
    retry: 1,
  });

  if (!mounted || (Boolean(authToken) && isLoading)) {
    return (
      <div className="mx-auto max-w-[1040px] px-4 py-16 text-sm text-[#7E818C]">
        Loading orders...
      </div>
    );
  }

  if (!authToken || !user) {
    return (
      <div className="mx-auto max-w-lg px-4 py-24 text-center">
        <Package className="mx-auto h-12 w-12 text-[#111114]" />
        <h1 className="mt-4 text-xl font-extrabold text-[#111114]">
          Sign in to view your orders
        </h1>
        <p className="mt-2 text-xs text-[#696B79]">
          Open your Profile in the top-right corner and sign in with Google to track your AskFits orders.
        </p>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="mx-auto max-w-[1040px] px-4 py-12">
        <OfflineState onRetry={() => refetch()} />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[1040px] px-4 py-8 lg:px-8">
      {placedOrderNumber && (
        <div className="mb-6 flex items-center gap-3 rounded-md border border-emerald-200 bg-emerald-50 p-4 text-emerald-900">
          <CheckCircle2 className="h-6 w-6 shrink-0 text-emerald-600" />
          <div>
            <p className="text-sm font-bold">
              Order {placedOrderNumber} placed successfully!
            </p>
            <p className="text-xs text-emerald-700">
              You can track live updates here or manage it from the{' '}
              <Link href="/admin" className="underline font-semibold">
                Back Office Admin Panel
              </Link>
              .
            </p>
          </div>
        </div>
      )}

      <div className="mb-6 flex items-center justify-between border-b border-[#EAEAEC] pb-4">
        <div>
          <h1 className="text-xl font-extrabold text-[#282C3F]">My Orders</h1>
          <p className="text-xs text-[#7E818C]">
            Track, manage, and review your AskFits purchases
          </p>
        </div>
        <Link
          href="/search"
          className="rounded border border-[#FF3F6C] px-4 py-2 text-xs font-bold text-[#FF3F6C] hover:bg-[#FFF0F3]"
        >
          CONTINUE SHOPPING
        </Link>
      </div>

      {orders.length === 0 ? (
        <div className="rounded-lg border border-dashed border-[#D4D5D9] py-20 text-center">
          <Package className="mx-auto h-10 w-10 text-[#94969F]" />
          <p className="mt-3 text-sm font-bold text-[#282C3F]">
            No orders placed yet
          </p>
          <Link
            href="/search"
            className="mt-4 inline-block rounded bg-[#FF3F6C] px-6 py-2.5 text-xs font-bold text-white"
          >
            SHOP NOW
          </Link>
        </div>
      ) : (
        <div className="space-y-6">
          {orders.map((order) => {
            const currentStepIdx = STATUS_STEPS.indexOf(order.status);
            return (
              <div
                key={order._id || order.orderNumber}
                className="rounded-md border border-[#EAEAEC] bg-white p-5 shadow-sm"
              >
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#EAEAEC] pb-4">
                  <div>
                    <div className="flex items-center gap-2.5">
                      <span className="text-sm font-extrabold text-[#282C3F]">
                        Order #{order.orderNumber}
                      </span>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${STATUS_COLORS[order.status]}`}
                      >
                        {order.status}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-[#7E818C]">
                      Placed on{' '}
                      {new Date(order.createdAt).toLocaleDateString('en-IN', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric',
                      })}{' '}
                      • Payment: {order.paymentMethod} ({order.paymentStatus || 'Pending'})
                    </p>
                  </div>

                  <div className="text-right">
                    <p className="text-xs text-[#7E818C]">Total Paid</p>
                    <p className="text-base font-extrabold text-[#282C3F]">
                      ₹{order.totalAmount.toLocaleString('en-IN')}
                    </p>
                  </div>
                </div>

                {/* Status Progress */}
                {order.status !== 'Cancelled' && (
                  <div className="my-5">
                    <div className="flex items-center justify-between text-[11px] font-bold text-[#7E818C]">
                      {STATUS_STEPS.map((step, idx) => {
                        const active = idx <= currentStepIdx;
                        return (
                          <div
                            key={step}
                            className="flex flex-1 flex-col items-center"
                          >
                            <div
                              className={`flex h-6 w-6 items-center justify-center rounded-full text-[10px] ${
                                active
                                  ? 'bg-[#03A685] text-white'
                                  : 'bg-[#EAEAEC] text-[#94969F]'
                              }`}
                            >
                              {idx + 1}
                            </div>
                            <span
                              className={`mt-1 ${active ? 'text-[#282C3F]' : ''}`}
                            >
                              {step}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Items */}
                <div className="mt-4 space-y-3">
                  {order.items.map((item, idx) => (
                    <div
                      key={`${item.productId}-${item.size}-${idx}`}
                      className="flex items-center gap-4 rounded bg-[#FAFBFC] p-3"
                    >
                      <img
                        src={item.image}
                        alt={item.name}
                        className="h-16 w-12 rounded object-cover"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-bold text-[#282C3F]">
                          {item.brand}
                        </p>
                        <p className="truncate text-xs text-[#535766]">
                          {item.name}
                        </p>
                        <p className="mt-1 text-[11px] text-[#7E818C]">
                          Size: {item.size} • Qty: {item.quantity}
                        </p>
                      </div>
                      <span className="text-xs font-bold text-[#282C3F]">
                        ₹{(item.price * item.quantity).toLocaleString('en-IN')}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="mt-4 flex items-center gap-2 text-xs text-[#535766]">
                  <Truck className="h-4 w-4 text-[#FF3F6C]" />
                  <span>
                    Delivering to:{' '}
                    <strong className="text-[#282C3F]">
                      {order.shippingAddress.fullName}
                    </strong>
                    , {order.shippingAddress.street},{' '}
                    {order.shippingAddress.city} -{' '}
                    {order.shippingAddress.pincode}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default function OrdersPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-[1040px] px-4 py-16 text-sm text-[#7E818C]">
          Loading orders...
        </div>
      }
    >
      <OrdersContent />
    </Suspense>
  );
}
