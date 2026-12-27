'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState, useEffect } from 'react';
import {
  CheckCircle2,
  Minus,
  Plus,
  ShoppingBag,
  Tag,
  Trash2,
} from 'lucide-react';
import { useStore } from '@/store/useStore';
import {
  createOrderApi,
  createRazorpayOrderApi,
  verifyRazorpayPaymentApi,
} from '@/lib/api';

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => {
      open: () => void;
      on: (event: string, cb: (response: { error?: { description?: string } }) => void) => void;
    };
  }
}

function loadRazorpay(): Promise<boolean> {
  return new Promise((resolve) => {
    if (window.Razorpay) {
      resolve(true);
      return;
    }
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

export default function CartPage() {
  const router = useRouter();
  const [mounted, setMounted] = useState(false);
  const cart = useStore((s) => s.cart);
  const user = useStore((s) => s.user);
  const authToken = useStore((s) => s.authToken);
  const updateQuantity = useStore((s) => s.updateQuantity);
  const removeFromCart = useStore((s) => s.removeFromCart);
  const clearCart = useStore((s) => s.clearCart);

  const [couponInput, setCouponInput] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState('');
  const [couponMsg, setCouponMsg] = useState('');
  const [placing, setPlacing] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<'RAZORPAY' | 'COD'>('RAZORPAY');
  const [address, setAddress] = useState({
    fullName: '',
    phone: '',
    email: '',
    street: '',
    city: '',
    state: '',
    pincode: '',
  });
  const [formError, setFormError] = useState('');

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (user) {
      setAddress((prev) => ({
        ...prev,
        fullName: prev.fullName || user.name,
        email: prev.email || user.email,
      }));
    }
  }, [user]);

  if (!mounted) {
    return (
      <div className="mx-auto max-w-[1140px] px-4 py-16 text-sm text-[#7E818C]">
        Loading your bag...
      </div>
    );
  }

  const subtotalMrp = cart.reduce(
    (sum, item) => sum + item.product.mrp * item.quantity,
    0
  );
  const subtotalPrice = cart.reduce(
    (sum, item) => sum + item.product.price * item.quantity,
    0
  );
  const discountAmount = subtotalMrp - subtotalPrice;

  const couponRate =
    appliedCoupon === 'FIRST20'
      ? 0.2
      : appliedCoupon === 'ASKFITS10'
        ? 0.1
        : 0;
  const couponDiscount = Math.round(subtotalPrice * couponRate);
  const afterCoupon = subtotalPrice - couponDiscount;
  const deliveryFee = afterCoupon >= 999 || afterCoupon === 0 ? 0 : 79;
  const totalAmount = afterCoupon + deliveryFee;

  const handleApplyCoupon = () => {
    const code = couponInput.trim().toUpperCase();
    if (code === 'ASKFITS10' || code === 'FIRST20') {
      setAppliedCoupon(code);
      setCouponMsg(`Coupon ${code} applied!`);
    } else {
      setAppliedCoupon('');
      setCouponMsg('Invalid coupon. Try ASKFITS10 or FIRST20.');
    }
  };

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    if (
      !address.fullName.trim() ||
      !address.phone.trim() ||
      !address.email.trim() ||
      !address.street.trim() ||
      !address.city.trim() ||
      !address.pincode.trim()
    ) {
      setFormError('Please fill in all required shipping details.');
      return;
    }

    setFormError('');
    setPlacing(true);

    const orderPayload = {
      customerName: address.fullName,
      customerEmail: address.email,
      customerPhone: address.phone,
      shippingAddress: address,
      items: cart.map((i) => ({
        productId: i.product.id,
        brand: i.product.brand,
        name: i.product.name,
        image: i.product.images[0],
        size: i.size,
        quantity: i.quantity,
        price: i.product.price,
        mrp: i.product.mrp,
      })),
      subtotalMrp,
      discountAmount,
      couponDiscount,
      couponCode: appliedCoupon || undefined,
      deliveryFee,
      totalAmount,
      paymentMethod,
    };

    try {
      if (paymentMethod === 'COD') {
        const order = await createOrderApi(orderPayload, authToken);
        clearCart();
        setPlacing(false);
        router.push(`/orders?placed=${encodeURIComponent(order.orderNumber)}`);
        return;
      }

      // Razorpay Flow (matching HCMS PaymentModal pattern)
      const loaded = await loadRazorpay();
      if (!loaded || !window.Razorpay) {
        setPlacing(false);
        setFormError('Razorpay SDK failed to load. Please check your internet connection.');
        return;
      }

      const rzpOrder = await createRazorpayOrderApi(orderPayload, authToken);

      const options = {
        key: rzpOrder.keyId,
        amount: rzpOrder.amount,
        currency: rzpOrder.currency,
        name: 'AskFits',
        description: 'AskFits Big & Tall Order Payment',
        order_id: rzpOrder.razorpayOrderId,
        prefill: {
          name: address.fullName,
          email: address.email,
          contact: address.phone,
        },
        theme: { color: '#111114' },
        handler: async (response: {
          razorpay_order_id: string;
          razorpay_payment_id: string;
          razorpay_signature: string;
        }) => {
          try {
            const verifiedOrder = await verifyRazorpayPaymentApi(
              {
                orderPayload,
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
              },
              authToken
            );
            clearCart();
            setPlacing(false);
            router.push(
              `/orders?placed=${encodeURIComponent(verifiedOrder.orderNumber)}`
            );
          } catch (err) {
            setPlacing(false);
            setFormError(
              (err as Error).message || 'Payment verification failed.'
            );
          }
        },
        modal: {
          ondismiss: () => {
            setPlacing(false);
          },
        },
      };

      const rzp = new window.Razorpay(options);
      rzp.on('payment.failed', (response) => {
        setPlacing(false);
        setFormError(
          `Payment failed: ${response?.error?.description || 'Transaction failed'}`
        );
      });
      rzp.open();
    } catch (err) {
      setPlacing(false);
      setFormError(
        (err as Error).message ||
          "We're offline — we'll be back soon. Unable to place order right now."
      );
    }
  };

  if (cart.length === 0) {
    return (
      <div className="mx-auto flex max-w-[600px] flex-col items-center px-4 py-24 text-center">
        <div className="flex h-20 w-20 items-center justify-center rounded-full bg-[#FFF0F3] text-[#FF3F6C]">
          <ShoppingBag className="h-10 w-10" />
        </div>
        <h1 className="mt-6 text-xl font-extrabold text-[#282C3F]">
          Hey, it feels so light!
        </h1>
        <p className="mt-2 text-sm text-[#7E818C]">
          There is nothing in your bag. Let&apos;s add some AskFits styles.
        </p>
        <Link
          href="/search"
          className="mt-6 rounded border border-[#FF3F6C] px-7 py-3 text-xs font-extrabold tracking-wider text-[#FF3F6C] uppercase transition hover:bg-[#FF3F6C] hover:text-white"
        >
          EXPLORE CATALOG
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[1180px] px-4 py-8 lg:px-8">
      <div className="mb-6 flex items-center justify-between border-b border-[#EAEAEC] pb-4">
        <h1 className="text-lg font-extrabold tracking-wide text-[#282C3F] uppercase">
          Shopping Bag ({cart.reduce((s, i) => s + i.quantity, 0)} Items)
        </h1>
        <span className="text-xs font-semibold text-[#03A685]">
          100% Secure Checkout
        </span>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Left: Cart Items & Address Form */}
        <div className="lg:col-span-7 space-y-6">
          {/* Items */}
          <div className="space-y-4">
            {cart.map((item) => (
              <div
                key={`${item.product.id}-${item.size}`}
                className="flex gap-4 rounded border border-[#EAEAEC] bg-white p-4"
              >
                <Link
                  href={`/product/${item.product.id}`}
                  className="h-32 w-24 shrink-0 overflow-hidden rounded bg-[#F5F5F6]"
                >
                  <img
                    src={item.product.images[0]}
                    alt={item.product.name}
                    className="h-full w-full object-cover"
                  />
                </Link>

                <div className="flex flex-1 flex-col justify-between">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-sm font-bold text-[#282C3F]">
                        {item.product.brand}
                      </p>
                      <p className="text-xs text-[#535766]">
                        {item.product.name}
                      </p>
                      <div className="mt-2 flex items-center gap-3">
                        <span className="rounded bg-[#F5F5F6] px-2.5 py-1 text-xs font-bold text-[#282C3F]">
                          Size: {item.size}
                        </span>
                        <div className="flex items-center rounded border border-[#D4D5D9]">
                          <button
                            type="button"
                            onClick={() =>
                              updateQuantity(
                                item.product.id,
                                item.size,
                                item.quantity - 1
                              )
                            }
                            className="p-1 text-[#282C3F] hover:bg-[#F5F5F6]"
                            aria-label="Decrease quantity"
                          >
                            <Minus className="h-3.5 w-3.5" />
                          </button>
                          <span className="px-2.5 text-xs font-bold text-[#282C3F]">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              updateQuantity(
                                item.product.id,
                                item.size,
                                item.quantity + 1
                              )
                            }
                            className="p-1 text-[#282C3F] hover:bg-[#F5F5F6]"
                            aria-label="Increase quantity"
                          >
                            <Plus className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => removeFromCart(item.product.id, item.size)}
                      className="text-[#94969F] hover:text-[#FF3F6C]"
                      title="Remove item"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>

                  <div className="mt-3 flex items-baseline gap-2">
                    <span className="text-sm font-extrabold text-[#282C3F]">
                      ₹{(item.product.price * item.quantity).toLocaleString('en-IN')}
                    </span>
                    <span className="text-xs text-[#94969F] line-through">
                      ₹{(item.product.mrp * item.quantity).toLocaleString('en-IN')}
                    </span>
                    <span className="text-xs font-semibold text-[#FF905A]">
                      {item.product.discountPercent}% OFF
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Shipping Form */}
          <form
            id="checkout-form"
            onSubmit={handleCheckout}
            className="rounded border border-[#EAEAEC] bg-white p-5"
          >
            <h2 className="mb-4 text-xs font-extrabold tracking-wider text-[#282C3F] uppercase">
              Delivery &amp; Contact Details
            </h2>

            {formError && (
              <p className="mb-4 rounded bg-[#FFF0F3] px-3 py-2 text-xs font-bold text-[#FF3F6C]">
                {formError}
              </p>
            )}

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <input
                type="text"
                placeholder="Full Name *"
                value={address.fullName}
                onChange={(e) =>
                  setAddress({ ...address, fullName: e.target.value })
                }
                className="rounded border border-[#D4D5D9] px-3 py-2 text-sm outline-none focus:border-[#282C3F]"
              />
              <input
                type="tel"
                placeholder="Mobile Number *"
                value={address.phone}
                onChange={(e) =>
                  setAddress({ ...address, phone: e.target.value })
                }
                className="rounded border border-[#D4D5D9] px-3 py-2 text-sm outline-none focus:border-[#282C3F]"
              />
              <input
                type="email"
                placeholder="Email Address *"
                value={address.email}
                onChange={(e) =>
                  setAddress({ ...address, email: e.target.value })
                }
                className="sm:col-span-2 rounded border border-[#D4D5D9] px-3 py-2 text-sm outline-none focus:border-[#282C3F]"
              />
              <input
                type="text"
                placeholder="Street Address / House No. *"
                value={address.street}
                onChange={(e) =>
                  setAddress({ ...address, street: e.target.value })
                }
                className="sm:col-span-2 rounded border border-[#D4D5D9] px-3 py-2 text-sm outline-none focus:border-[#282C3F]"
              />
              <input
                type="text"
                placeholder="City *"
                value={address.city}
                onChange={(e) =>
                  setAddress({ ...address, city: e.target.value })
                }
                className="rounded border border-[#D4D5D9] px-3 py-2 text-sm outline-none focus:border-[#282C3F]"
              />
              <div className="grid grid-cols-2 gap-3">
                <input
                  type="text"
                  placeholder="State"
                  value={address.state}
                  onChange={(e) =>
                    setAddress({ ...address, state: e.target.value })
                  }
                  className="rounded border border-[#D4D5D9] px-3 py-2 text-sm outline-none focus:border-[#282C3F]"
                />
                <input
                  type="text"
                  placeholder="Pincode *"
                  value={address.pincode}
                  onChange={(e) =>
                    setAddress({ ...address, pincode: e.target.value })
                  }
                  className="rounded border border-[#D4D5D9] px-3 py-2 text-sm outline-none focus:border-[#282C3F]"
                />
              </div>
            </div>

            <div className="mt-5">
              <p className="mb-2 text-xs font-bold uppercase text-[#282C3F]">
                Payment Method
              </p>
              <div className="flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => setPaymentMethod('RAZORPAY')}
                  className={`rounded border px-4 py-2 text-xs font-bold transition ${
                    paymentMethod === 'RAZORPAY'
                      ? 'border-[#111114] bg-[#111114] text-white'
                      : 'border-[#D4D5D9] text-[#535766]'
                  }`}
                >
                  Pay Online (UPI / Card / Razorpay)
                </button>
                <button
                  type="button"
                  onClick={() => setPaymentMethod('COD')}
                  className={`rounded border px-4 py-2 text-xs font-bold transition ${
                    paymentMethod === 'COD'
                      ? 'border-[#111114] bg-[#111114] text-white'
                      : 'border-[#D4D5D9] text-[#535766]'
                  }`}
                >
                  Cash on Delivery (COD)
                </button>
              </div>
            </div>
          </form>
        </div>

        {/* Right: Coupons & Price Summary */}
        <div className="lg:col-span-5 space-y-4">
          {/* Coupons */}
          <div className="rounded border border-[#EAEAEC] bg-white p-5">
            <div className="flex items-center gap-2 text-xs font-extrabold uppercase text-[#282C3F]">
              <Tag className="h-4 w-4 text-[#FF3F6C]" />
              Apply Coupon
            </div>
            <div className="mt-3 flex gap-2">
              <input
                type="text"
                value={couponInput}
                onChange={(e) => setCouponInput(e.target.value)}
                placeholder="ASKFITS10 or FIRST20"
                className="flex-1 rounded border border-[#D4D5D9] px-3 py-2 text-xs uppercase outline-none focus:border-[#282C3F]"
              />
              <button
                type="button"
                onClick={handleApplyCoupon}
                className="rounded border border-[#FF3F6C] px-4 py-2 text-xs font-extrabold text-[#FF3F6C] hover:bg-[#FFF0F3]"
              >
                APPLY
              </button>
            </div>
            {couponMsg && (
              <p
                className={`mt-2 text-xs font-semibold ${
                  appliedCoupon ? 'text-[#03A685]' : 'text-[#FF3F6C]'
                }`}
              >
                {couponMsg}
              </p>
            )}
          </div>

          {/* Price Details */}
          <div className="rounded border border-[#EAEAEC] bg-white p-5">
            <h3 className="mb-4 text-xs font-extrabold tracking-wider text-[#535766] uppercase">
              Price Details ({cart.reduce((s, i) => s + i.quantity, 0)} Items)
            </h3>

            <div className="space-y-2.5 text-sm text-[#282C3F]">
              <div className="flex justify-between">
                <span>Total MRP</span>
                <span>₹{subtotalMrp.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between">
                <span>Discount on MRP</span>
                <span className="text-[#03A685]">
                  -₹{discountAmount.toLocaleString('en-IN')}
                </span>
              </div>
              {couponDiscount > 0 && (
                <div className="flex justify-between">
                  <span>Coupon Discount ({appliedCoupon})</span>
                  <span className="text-[#03A685]">
                    -₹{couponDiscount.toLocaleString('en-IN')}
                  </span>
                </div>
              )}
              <div className="flex justify-between">
                <span>Convenience / Delivery Fee</span>
                <span className={deliveryFee === 0 ? 'text-[#03A685]' : ''}>
                  {deliveryFee === 0 ? 'FREE' : `₹${deliveryFee}`}
                </span>
              </div>

              <hr className="my-3 border-[#EAEAEC]" />

              <div className="flex justify-between text-base font-extrabold text-[#282C3F]">
                <span>Total Amount</span>
                <span>₹{totalAmount.toLocaleString('en-IN')}</span>
              </div>
            </div>

            <button
              type="submit"
              form="checkout-form"
              disabled={placing}
              className="mt-6 flex w-full items-center justify-center gap-2 rounded bg-[#FF3F6C] py-3.5 text-xs font-extrabold tracking-widest text-white uppercase transition hover:bg-[#e7335e] disabled:opacity-60"
            >
              <CheckCircle2 className="h-4 w-4" />
              {placing ? 'PLACING ORDER...' : 'PLACE ORDER'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
