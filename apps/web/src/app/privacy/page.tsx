import Link from 'next/link';

export const metadata = {
  title: 'Privacy Policy — AskFits',
  description: 'Privacy Policy for AskFits Design Fashion & Curated Thrift Store.',
};

export default function PrivacyPolicyPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 text-[#111114] lg:px-8">
      <p className="text-xs font-bold tracking-widest text-[#9A7B4F] uppercase">
        Legal
      </p>
      <h1 className="mt-2 text-3xl font-black tracking-tight">Privacy Policy</h1>
      <p className="mt-2 text-xs text-[#696B79]">
        Last updated: December 28, 2026
      </p>

      <div className="mt-8 space-y-6 text-sm leading-relaxed text-[#3E4152]">
        <section>
          <h2 className="text-base font-extrabold text-[#111114]">
            1. Information We Collect
          </h2>
          <p className="mt-2">
            When you sign in to AskFits using Google OAuth, we collect your name,
            email address, and profile picture to create and manage your account.
            When you place an order, we also collect your shipping address and
            mobile number for order fulfillment and delivery updates.
          </p>
        </section>

        <section>
          <h2 className="text-base font-extrabold text-[#111114]">
            2. Payments &amp; Security
          </h2>
          <p className="mt-2">
            Online payments (UPI, Cards, Netbanking) are processed securely
            through Razorpay. AskFits does not store your card numbers, CVV, or
            UPI PINs on our servers. We only store your Razorpay order and
            payment reference IDs to verify and track your order.
          </p>
        </section>

        <section>
          <h2 className="text-base font-extrabold text-[#111114]">
            3. How We Use Your Information
          </h2>
          <p className="mt-2">
            We use your information strictly to process orders, ship packages,
            manage exchanges, prevent duplicate purchases on 1-of-1 thrift items,
            and display your order history. We do not sell or rent your personal
            data to third parties.
          </p>
        </section>

        <section>
          <h2 className="text-base font-extrabold text-[#111114]">
            4. Contact Us
          </h2>
          <p className="mt-2">
            For any privacy questions or data deletion requests, contact us at{' '}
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
