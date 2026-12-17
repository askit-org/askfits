# AskFits Monorepo

Myntra-inspired clothing brand e-commerce storefront & back-office order management system under **Askit Studio**.

## Tech Stack
- **Frontend (`apps/web`)**: Next.js (App Router), TypeScript, Tailwind CSS, TanStack Query, Zustand, Lucide Icons
- **Backend (`apps/api`)**: NestJS, Mongoose, MongoDB

## Features
1. **Home Page (`/`)**: Hero carousel, Shop by Category cards, Trending Now product grid, and promo banners.
2. **Search & Catalog (`/search`)**: Keyword search, Gender/Category/Max-Price sidebar filters, Wishlist view, and sorting.
3. **Product Detail (`/product/[id]`)**: Image gallery, rating badge, MRP/discount pricing, size selector, Add to Bag & Wishlist.
4. **Shopping Bag (`/cart`)**: Quantity controls, coupon codes (`ASKFITS10`, `FIRST20`), price breakdown, and checkout form.
5. **Customer Orders (`/orders`)**: Order history with 5-stage delivery progress tracker.
6. **Back Office / Admin Panel (`/admin`)**: Revenue & order KPIs, status filters, order detail inspector, and live order status updates.

## Running Locally

1. Configure MongoDB in `apps/api/.env`:
   ```env
   PORT=4000
   MONGODB_URI=mongodb://127.0.0.1:27017/askfits
   ```
2. Start the NestJS API:
   ```bash
   npm run dev:api
   ```
3. Start the Next.js Web App:
   ```bash
   npm run dev:web
   ```
