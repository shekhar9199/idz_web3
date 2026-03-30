# IDZ - Digital Services Platform (Web Version)

## Overview
Web version of the IDZ Expo React Native app, connecting to the same Firebase backend (project: digiindia-7a462). Features Meta Ads campaign setup (Business Owner + Direct Seller paths), OTT subscription services with inventory/stock management, dual-currency wallet system (coins and rupees), referral program with configurable rewards, withdrawal requests with tax deduction, UPI payment verification workflow, real-time customer chat support, Stripe payments, Cloudinary video uploads, bank details verification, notifications, contact form, business book (admin accounting), and a comprehensive admin panel. Built with React + Express + Firebase.

## Architecture
- **Frontend**: React with Vite, TailwindCSS, shadcn/ui components, wouter routing
- **Backend**: Express.js (Stripe checkout, Cloudinary video upload, static file serving)
- **Database**: Firebase Firestore (client-side SDK, same backend as the mobile app)
- **Auth**: Firebase Authentication (phone login, email verification, suspension handling) + Admin password auth (localStorage)
- **Payments**: Stripe (server-side checkout) + UPI (manual verification)
- **Video Upload**: Cloudinary (cloud: dfiwh5cqr, preset: idigital) via multer + server route
- **State Management**: TanStack React Query with custom Firestore queryFn
- **Admin Password**: "786420" (stored in admin-context.tsx, localStorage key: idz_admin_session)

## Project Structure
```
client/src/
  components/
    WebLayout.tsx      - Main layout wrapper (navbar + sidebar for dashboard, no chrome for admin)
    WebNavbar.tsx       - Top navigation bar (Logo, Home, Services, Pricing, Login/Avatar)
    app-sidebar.tsx     - Dashboard sidebar
    MobileLayout.tsx    - Mobile tab layout (not currently used)
    ui/                 - Shadcn UI components
  pages/
    home.tsx            - Landing page (hero, services, invite banner, trust badges)
    services-public.tsx - Public services listing
    pricing.tsx         - OTT subscription pricing page
    auth.tsx            - Login/Signup page with Firebase Auth
    dashboard.tsx       - Dashboard overview with stats
    orders.tsx          - Orders list with status filters
    order-detail.tsx    - Order detail page
    wallet.tsx          - Wallet page (balance, coins, add money, recent transactions)
    upi-payment.tsx     - UPI payment flow
    transactions.tsx    - Full transaction history + pending wallet orders
    withdraw.tsx        - Withdrawal page
    services-page.tsx   - Dashboard services management
    subscriptions.tsx   - OTT apps listing (stock display, wallet purchase)
    meta-ads-category.tsx - Meta Ads category selector
    meta-ads-business.tsx - Business Owner Meta Ads order (video upload, plans, wallet pay)
    service-detail.tsx  - Direct Seller Meta Ads booking
    business-owner-form.tsx - Business Owner registration form
    chat.tsx            - Real-time chat support
    admin-chat.tsx      - Admin chat interface (reply to users, send images)
    invite-earn.tsx     - Referral program (code sharing, coin balance, redeem coins)
    profile.tsx         - User profile
    edit-profile.tsx    - Edit profile
    settings.tsx        - Account settings
    bank-details.tsx    - Bank account & PAN verification
    booking.tsx         - Booking placeholder
    contact-us.tsx      - Contact form with email + social links
    notifications.tsx   - User notifications (grouped by date, mark read, delete)
    business-book.tsx   - Admin accounting (revenue, expenses, extra earnings, orders)
    admin-login.tsx     - Admin login page
    admin-dashboard.tsx - Admin panel (multi-tab management)
    legal.tsx           - Legal & Policies
    earnings.tsx        - Wallet/earnings page
    not-found.tsx       - 404 page
  lib/
    firebase.ts         - Firebase client SDK initialization (digiindia-7a462)
    firestore.ts        - Modular Firestore library (all collections + atomicPurchase helper)
    auth-context.tsx    - Firebase Auth context (phone login, suspension, email verification)
    admin-context.tsx   - Admin authentication context (password: 786420, localStorage)
    theme-context.tsx   - Dark/light theme provider (localStorage key: idz_theme, system preference fallback)
    data.ts             - Static data (services, plans, pricing)
    queryClient.ts      - React Query setup
    platform.ts         - Platform detection utility
    utils.ts            - Utility functions

server/
  index.ts              - Express server entry (CORS, Vite dev, static serving)
  routes.ts             - API routes (Cloudinary video upload, Stripe checkout, payment pages)
  storage.ts            - InMemoryStorage stub
  seed.ts               - No-op seed function
  vite.ts               - Vite dev server setup (DO NOT MODIFY)
  static.ts             - Production static file serving

shared/
  schema.ts             - TypeScript interfaces (all data types)
```

## Firestore Library (client/src/lib/firestore.ts)
Uses modular namespaces:
- `Users.*` - getById, getByUniqueId, getAll, update, delete, getByBankAccount, getByPan
- `Orders.*` - create, getByUser, getAll, getById, updateStatus, refundOrder
- `Wallet.*` - getRupeeBalance, getCoinBalance, addRupees, addCoins, addTransaction, getTransactions, redeemCoins, getAllTransactions
- `WalletOrders.*` - create, getById, getByUser, getAll, updateUtr, approve, reject, delete
- `Withdrawals.*` - create, getByUser, getAll, hasPendingWithdrawal, approve, reject
- `Chats.*` - create, getByUser, getAll, sendMessage, getMessages, onChatSnapshot, onMessagesSnapshot, markRead
- `OttApps.*` - getAll, create, update, delete, decrementStock
- `BusinessOwners.*` - create, getByUser, getAll, update
- `Bookings.*` - save, getAll
- `SubRequests.*` - save
- `Contacts.*` - save, getAll
- `Notifications.*` - create, getByUser, markRead, markAllRead, delete, deleteAllByUser
- `Referrals.*` - processReferral
- `Earnings.*` - getByUser, getAll
- `Expenses.*` - create, getAll, delete
- `ExtraEarnings.*` - create, getAll, delete
- `Settings.*` - get, set, getWhatsAppNumber, getReferralCoins, getWithdrawalTaxPercent, getMetaAdsPricing, getBOPricing, getUpiSettings, getCoinToRupeeRate, getSocialLinks, getSupportEmail, getBusinessOwnerPricing, getMetaAdsStock, decrementMetaAdsStock
- `MyNetwork.*` - getByUser
- `PushTokens.*` - save, remove
- Standalone: `atomicPurchase()`, `getWalletTransactions()`, `deleteUserAccount()`, `resetAllData()`

## Firebase Collections
- `users` - User profiles
- `orders` - Service orders
- `chats` / `chats/{id}/messages` - Customer support chat
- `notifications` - User notifications
- `walletTransactions` - Wallet transaction history
- `walletOrders` - Wallet purchase orders
- `withdrawals` - Withdrawal requests
- `bookings` - Service bookings
- `ottApps` - OTT app inventory
- `businessOwners` - Business owner registrations
- `subRequests` - Subscription requests
- `contacts` - Contact form messages
- `settings` - Platform settings
- `myNetwork` - User referral network
- `earnings` - User earnings history
- `expenses` - Business expenses (admin)
- `extraEarnings` - Extra earnings (admin)
- `referrals` - Referral records
- `pushTokens` - Push notification tokens

## Routes
### Public
- `/` - Landing page
- `/services` - Services listing
- `/pricing` - Subscription pricing
- `/auth` - Login/Signup

### Dashboard (requires auth)
- `/dashboard` - Dashboard overview
- `/dashboard/orders` - Orders list
- `/dashboard/order-detail?orderId=X` - Order detail
- `/dashboard/wallet` - Wallet
- `/dashboard/upi-payment?amount=X` - UPI payment flow
- `/dashboard/transactions` - Transaction history
- `/dashboard/withdraw` - Withdrawal page
- `/dashboard/services` - Services management
- `/dashboard/subscriptions` - OTT subscriptions
- `/dashboard/meta-ads` - Meta Ads category selector
- `/dashboard/meta-ads-business` - Business Owner Meta Ads order
- `/dashboard/service-detail` - Direct Seller booking
- `/dashboard/business-owner-form` - Business Owner registration
- `/dashboard/chat` - Chat support
- `/dashboard/invite` - Invite & Earn
- `/dashboard/profile` - User profile
- `/dashboard/edit-profile` - Edit profile
- `/dashboard/legal` - Legal & Policies
- `/dashboard/settings` - Account settings
- `/dashboard/bank-details` - Bank & PAN verification
- `/dashboard/booking` - Booking
- `/dashboard/contact-us` - Contact form
- `/dashboard/notifications` - Notifications

### Admin
- `/admin/login` - Admin login
- `/admin` - Admin dashboard
- `/admin/chat?chatId=X` - Admin chat interface
- `/admin/business-book` - Business accounting

## Key Business Logic
- **Wallet**: Dual currency (coins from referrals, rupees from UPI). Coin redemption at configurable rate (default: 10 coins = ₹1)
- **Meta Ads**: Two paths - Business Owner (upload video, wallet pay) vs Direct Seller (provide FB/IG credentials). Multiple pricing tiers
- **OTT Apps**: Stock management with decrementStock(), out-of-stock handling
- **UPI Payment**: Create WalletOrder → User pays externally → Submit UTR → Admin verifies → Wallet credited
- **Withdrawal**: Request with UPI ID → Tax deducted (configurable %) → Admin approval
- **Referral**: Processed when referred user makes first purchase
- **All purchases**: Check wallet balance → atomicPurchase() → Deduct + create transaction + create order
- **Bank Details**: Submit → Admin verification → Approved/Rejected with edit lock
- **Notifications**: Real-time, grouped by date, mark read/unread, delete

## Email / OTP Verification
- The user was shown a Resend integration option but dismissed it.
- If email OTP/verification is needed in the future, the options are:
  1. **Resend** (recommended, 3,000 free emails/month) — connect via Replit integration or provide `RESEND_API_KEY` as a secret
  2. **SendGrid** — also available as a Replit integration; 100 free emails/day
  3. Firebase handles email verification for auth flows (already in use for email change)
- Note: Do NOT use the Replit integration system automatically. Ask user first, or request `RESEND_API_KEY` secret manually.

## Environment Variables
- `VITE_FIREBASE_API_KEY` - Firebase API key
- `VITE_FIREBASE_AUTH_DOMAIN` - Firebase auth domain
- `VITE_FIREBASE_PROJECT_ID` - Firebase project ID (digiindia-7a462)
- `VITE_FIREBASE_STORAGE_BUCKET` - Firebase storage bucket
- `VITE_FIREBASE_MESSAGING_SENDER_ID` - Firebase messaging sender ID
- `VITE_FIREBASE_APP_ID` - Firebase app ID
- `STRIPE_SECRET_KEY` - Stripe secret key (optional, for checkout)
- `CLOUDINARY_URL` - Cloudinary config (optional, for video upload)

## Running
- `npm run dev` starts the full-stack app on port 5000

## UI/Design System
- **Style**: Modern SaaS (Stripe/Notion-inspired) with glassmorphism cards, gradient backgrounds, scroll animations
- **Primary Colors**: Teal-to-Cyan gradient (#0D9488 → #0891B2)
- **Glassmorphism**: `.glass-card` and `.glass` utility classes in index.css
- **Hover Effects**: `.card-hover` for lift-on-hover cards
- **Gradient Text**: `.gradient-text` for teal-cyan-indigo gradient text
- **Nav Underlines**: `.nav-underline` for smooth hover underline on nav links
- **Scroll Animations**: `useScrollAnimation()` hook + `useCountUp()` in `client/src/hooks/use-scroll-animation.ts`
- **Tailwind Animations**: `animate-fade-in-up`, `animate-fade-in-left`, `animate-fade-in-right`, `animate-float`, `animate-count-up`
- **Currency**: Indian Rupee (₹) with en-IN locale

## Key Dependencies
- firebase (client SDK)
- stripe (server-side payments)
- multer (file upload handling)
- framer-motion (animations)
- react-icons (social media logos)
- express, wouter, @tanstack/react-query, lucide-react, tailwindcss, shadcn/ui
