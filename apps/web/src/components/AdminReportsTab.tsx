'use client';

import { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { AlertTriangle, IndianRupee, PackageCheck, TrendingUp } from 'lucide-react';
import { fetchProducts } from '@/lib/api';
import { Order } from '@/lib/types';

interface AdminReportsTabProps {
  orders: Order[];
}

export function AdminReportsTab({ orders }: AdminReportsTabProps) {
  const { data: products = [], isLoading } = useQuery({
    queryKey: ['admin-products-report'],
    queryFn: () => fetchProducts(),
  });

  const stats = useMemo(() => {
    const activeOrders = orders.filter((o) => o.status !== 'Cancelled');
    const cancelledOrders = orders.filter((o) => o.status === 'Cancelled').length;
    const totalSales = activeOrders.reduce((s, o) => s + o.totalAmount, 0);
    const paidOnline = activeOrders
      .filter((o) => o.paymentStatus === 'Paid')
      .reduce((s, o) => s + o.totalAmount, 0);
    const codPending = activeOrders
      .filter((o) => o.paymentMethod === 'COD' && o.paymentStatus !== 'Paid')
      .reduce((s, o) => s + o.totalAmount, 0);
    const unitsSold = activeOrders.reduce(
      (s, o) => s + o.items.reduce((acc, i) => acc + i.quantity, 0),
      0
    );
    const avgOrderValue =
      activeOrders.length > 0 ? Math.round(totalSales / activeOrders.length) : 0;

    return {
      totalSales,
      paidOnline,
      codPending,
      totalOrders: activeOrders.length,
      cancelledOrders,
      unitsSold,
      avgOrderValue,
    };
  }, [orders]);

  const shelfInventory = useMemo(() => {
    const now = Date.now();
    return products
      .filter((p) => p.inStock && (p.stock ?? 1) > 0)
      .map((p) => {
        const addedTime = p.createdAt ? new Date(p.createdAt).getTime() : now;
        const daysOnShelf = Math.max(
          0,
          Math.floor((now - addedTime) / (1000 * 60 * 60 * 24))
        );
        return { ...p, daysOnShelf };
      })
      .sort((a, b) => b.daysOnShelf - a.daysOnShelf);
  }, [products]);

  const totalUnitsOnShelf = shelfInventory.reduce(
    (sum, p) => sum + (p.stock ?? 1),
    0
  );

  return (
    <div className="space-y-8">
      {/* Sales KPIs */}
      <div>
        <h2 className="mb-4 text-sm font-extrabold tracking-wider text-[#111114] uppercase">
          Sales &amp; Payment Performance
        </h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-xl border border-[#EAE6DF] bg-white p-5">
            <div className="flex items-center justify-between text-xs font-bold text-[#696B79] uppercase">
              <span>Total Sales</span>
              <IndianRupee className="h-4 w-4 text-[#111114]" />
            </div>
            <p className="mt-2 text-2xl font-black text-[#111114]">
              ₹{stats.totalSales.toLocaleString('en-IN')}
            </p>
            <p className="mt-1 text-[11px] text-[#7E818C]">
              {stats.totalOrders} active orders ({stats.cancelledOrders} cancelled)
            </p>
          </div>

          <div className="rounded-xl border border-[#EAE6DF] bg-white p-5">
            <div className="flex items-center justify-between text-xs font-bold text-[#696B79] uppercase">
              <span>Razorpay Paid</span>
              <TrendingUp className="h-4 w-4 text-emerald-600" />
            </div>
            <p className="mt-2 text-2xl font-black text-emerald-700">
              ₹{stats.paidOnline.toLocaleString('en-IN')}
            </p>
            <p className="mt-1 text-[11px] text-[#7E818C]">
              Collected online via Razorpay
            </p>
          </div>

          <div className="rounded-xl border border-[#EAE6DF] bg-white p-5">
            <div className="flex items-center justify-between text-xs font-bold text-[#696B79] uppercase">
              <span>COD Pending</span>
              <IndianRupee className="h-4 w-4 text-amber-600" />
            </div>
            <p className="mt-2 text-2xl font-black text-amber-700">
              ₹{stats.codPending.toLocaleString('en-IN')}
            </p>
            <p className="mt-1 text-[11px] text-[#7E818C]">
              To collect on delivery
            </p>
          </div>

          <div className="rounded-xl border border-[#EAE6DF] bg-white p-5">
            <div className="flex items-center justify-between text-xs font-bold text-[#696B79] uppercase">
              <span>Units Sold &amp; AOV</span>
              <PackageCheck className="h-4 w-4 text-[#111114]" />
            </div>
            <p className="mt-2 text-2xl font-black text-[#111114]">
              {stats.unitsSold} units
            </p>
            <p className="mt-1 text-[11px] text-[#7E818C]">
              Avg order value: ₹{stats.avgOrderValue.toLocaleString('en-IN')}
            </p>
          </div>
        </div>
      </div>

      {/* Shelf-Age / Unsold Stock Report */}
      <div>
        <div className="mb-4 flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="flex items-center gap-2 text-sm font-extrabold tracking-wider text-[#111114] uppercase">
              <AlertTriangle className="h-4 w-4 text-amber-600" />
              Shelf-Age Report (Unsold Stock — Oldest First)
            </h2>
            <p className="text-xs text-[#696B79]">
              Tracks how long each unsold item has been sitting on the shelf since added
            </p>
          </div>
          <span className="text-xs font-bold text-[#111114]">
            {shelfInventory.length} SKUs • {totalUnitsOnShelf} units on shelf
          </span>
        </div>

        <div className="overflow-x-auto rounded-xl border border-[#EAE6DF] bg-white">
          {isLoading ? (
            <p className="p-8 text-center text-xs text-[#7E818C]">
              Loading shelf report...
            </p>
          ) : shelfInventory.length === 0 ? (
            <p className="p-8 text-center text-xs text-[#7E818C]">
              No unsold inventory on shelf right now.
            </p>
          ) : (
            <table className="w-full text-left text-xs">
              <thead className="bg-[#FAF9F7] text-[11px] font-bold uppercase text-[#535766]">
                <tr>
                  <th className="px-4 py-3">Product</th>
                  <th className="px-4 py-3">Section</th>
                  <th className="px-4 py-3">Gender / Category</th>
                  <th className="px-4 py-3">Added On</th>
                  <th className="px-4 py-3">Shelf Age</th>
                  <th className="px-4 py-3">Stock Left</th>
                  <th className="px-4 py-3 text-right">Price</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F0F0F2]">
                {shelfInventory.map((p) => (
                  <tr key={p.id} className="hover:bg-[#FAF9F7]">
                    <td className="px-4 py-3">
                      <p className="font-bold text-[#111114]">{p.name}</p>
                      <p className="text-[11px] text-[#7E818C]">
                        {p.brand} • Sizes: {p.sizes.join(', ')}
                      </p>
                    </td>
                    <td className="px-4 py-3 font-bold uppercase">
                      {p.section === 'thrift' ? 'Thrift' : 'Design Fashion'}
                    </td>
                    <td className="px-4 py-3">
                      {p.gender} • {p.category}
                    </td>
                    <td className="px-4 py-3 text-[#535766]">
                      {p.createdAt
                        ? new Date(p.createdAt).toLocaleDateString('en-IN', {
                            day: '2-digit',
                            month: 'short',
                            year: 'numeric',
                          })
                        : '—'}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[10px] font-extrabold uppercase ${
                          p.daysOnShelf >= 30
                            ? 'bg-rose-100 text-rose-800'
                            : p.daysOnShelf >= 14
                              ? 'bg-amber-100 text-amber-800'
                              : 'bg-emerald-100 text-emerald-800'
                        }`}
                      >
                        {p.daysOnShelf === 0
                          ? 'Added Today'
                          : `${p.daysOnShelf} days`}
                      </span>
                    </td>
                    <td className="px-4 py-3 font-extrabold text-[#111114]">
                      {p.stock ?? 1}
                    </td>
                    <td className="px-4 py-3 text-right font-bold">
                      ₹{p.price.toLocaleString('en-IN')}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}
