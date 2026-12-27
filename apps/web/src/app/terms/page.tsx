import Link from 'next/link';

export const metadata = {
  title: 'Terms of Service — AskFits',
  description: 'Terms of Service for AskFits Design Fashion & Curated Thrift Store.',
};

export default function TermsOfServicePage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 text-[#111114] lg:px-8">
      <p className="text-xs font-bold tracking-widest text-[#9A7B4F] uppercase">
        Legal
      </p>
      <h1 className="mt-2 text-3xl font-black tracking-tight">
        Terms of Service
      </h1>
      <p className="mt-2 text-xs text-[#696B79]">
        Last updated: December 28, 2026
      </p>

      <div className="mt-8 space-y-6 text-sm leading-relaxed text-[#3E4152]">
        <section>
          <h2 className="text-base font-extrabold text-[#111114]">
            1. Store Sections &amp; Inventory
          </h2>
          <p className="mt-2">
            AskFits operates two sections for Men and Women across Jeans, Shirts,
            T-Shirts, and Jackets: <strong>Design Fashion</strong> (new
            extended-size apparel) and <strong>Thrift Store</strong> (curated
            1-of-1 pre-loved and archive items). All items are subject to live
            stock availability.
          </p>
        </section>

        <section>
          <h2 className="text-base font-extrabold text-[#111114]">
            2. Pricing &amp; Payments
          </h2>
          <p className="mt-2">
            All prices are listed in Indian Rupees (INR) inclusive of applicable
            taxes. Orders can be paid online via Razorpay or via Cash on Delivery
            (COD) where available. Free delivery applies on orders above ₹999.
          </p>
        </section>

        <section>
          <h2 className="text-base font-extrabold text-[#111114]">
            3. Exchanges &amp; Thrift Final Sale
          </h2>
          <p className="mt-2">
            <strong>Design Fashion:</strong> Eligible for a 7-day size exchange
            provided tags are intact and the garment is unworn.{' '}
            <strong>Thrift Store:</strong> Each piece is a 1-of-1 inspected,
            steam-sanitized item and is final sale (non-returnable).
          </p>
        </section>

        <section>
          <h2 className="text-base font-extrabold text-[#111114]">
            4. Contact
          </h2>
          <p className="mt-2">
            Questions about orders or these terms can be sent to{' '}
            <a
              href="mailto:amankaziak1999@gmail.com"
              className="font-bold text-[#111114] underline"
            >
              amankaziak1999@gmail.com
            </a>
            .
          </p>
        </section>
      </div>

      <div className="mt-10 border-t border-[#EAE6DF] pt-6">
        <Link
          href="/"
          className="text-xs font-bold text-[#111114] hover:underline"
        >
          ← Back to AskFits Store
        </Link>
      </div>
    </div>
  );
}
