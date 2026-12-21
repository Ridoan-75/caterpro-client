# CaterPro: Catering Service Management Platform

CaterPro is an online marketplace that connects customers with professional catering businesses in Bangladesh. Customers compare fixed-price catering packages, see every dish before booking, request a date, track their event live and **pay only after the food is served**. Catering managers run their packages, menus, requests, events and revenue from a dedicated dashboard, and admins moderate the whole platform.

- **Live site:** `https://<your-client-deployment>.vercel.app` _(update after deployment)_
- **API repository:** CaterPro server (Express)

### Demo accounts

| Role | Email | Password |
| --- | --- | --- |
| Admin | admin@caterpro.com | Admin@123 |
| Catering Manager | manager@caterpro.com | Manager@123 |
| Customer | customer@caterpro.com | Customer@123 |

The login page has one-click buttons that fill in these accounts. The demo customer already has a completed booking awaiting payment, so the Stripe flow can be tested straight away with card `4242 4242 4242 4242`.

## Key features

**For customers**
- Landing page with dynamic featured packages, categories, testimonials and platform stats. Animations use Motion.
- Package search, category and price-range filters, guest-count filter, price sorting and pagination. All of it runs in MongoDB through the API, not in the browser.
- Package details with the full menu grouped by course (name, description, category, image), inclusions, caterer profile, reviews and a live total estimator.
- Booking form with event date, guest-count and phone validation. The total is calculated on the server and cannot be manipulated.
- Dashboard: overview stats, bookings by status, booking details with a progress tracker and status timeline, cancel while pending, report an issue, Stripe payment after completion, payment history, reviews, wishlist and profile.
- Downloadable PDF quotation or invoice for every booking.
- **CaterPro Assistant:** an AI chat that recommends real packages from the live catalog for an event type, guest count, budget and food preferences, with exact totals.

**For catering managers**
- Overview with revenue chart, booking-status and popular-package breakdowns, upcoming events and awaiting payments.
- Package CRUD with a built-in menu builder (add, edit and remove dishes inside each package), photo gallery, inclusions and availability toggle.
- Booking requests: accept or reject with a reason, and a warning when other events fall on the same date. Managers cannot change prices.
- Confirmed events: Confirmed → Preparation → In Progress → Completed, plus an event calendar.
- Payments and revenue, transaction details and the business profile.

**For admins**
- Platform statistics from MongoDB aggregation pipelines: monthly revenue, bookings per manager, status distribution, popular packages and awaiting payments.
- Partner applications, authorizing existing accounts as managers, and activating or deactivating managers. A deactivated manager can't sign in and their packages are hidden.
- User search and role changes. Users can never assign roles to themselves.
- Package moderation: view menus, edit details, hide or show, feature on the homepage, remove.
- Category CRUD, booking search and filters (caterer, date range, booking status, payment status, reported or flagged), issue resolution, fraud flags and admin cancellation.
- Transactions with status breakdowns and Stripe refunds.

**Platform**
- **Authentication:** BetterAuth (email/password and Google) with the MongoDB adapter. New users are always customers, because the `role` field is `input: false`. Passwords need 8+ characters with an uppercase letter, a lowercase letter and a number, and this is enforced on the server too.
- **JWTs:** the BetterAuth JWT plugin issues short-lived EdDSA tokens. These are attached to every API call and verified by Express through JWKS.
- **Route protection:** `proxy.ts` checks for a session cookie, and server layouts check roles. Refreshing a private page keeps you logged in.
- **Feedback:** toast notifications, an in-app notification bell, and loading skeletons, empty states and error states everywhere. Custom 404, unauthorized and error pages.
- **Responsive:** the navbar sheet, dashboard sidebar sheet and scrollable tables work from mobile to desktop.

## Tech stack

Next.js 16 (App Router) · TypeScript · Tailwind CSS v4 · shadcn/ui (Radix) · Motion · TanStack Query · React Hook Form + Zod · BetterAuth · Recharts · Stripe Checkout (via API) · Gemini (via API)

## npm packages

| Package | Purpose |
| --- | --- |
| `next`, `react`, `react-dom` | Framework |
| `better-auth`, `@better-auth/mongo-adapter`, `mongodb` | Authentication, sessions, JWT plugin, MongoDB storage |
| `@tanstack/react-query` | Data fetching, caching and loading states |
| `react-hook-form`, `@hookform/resolvers`, `zod` | Forms and validation |
| `motion` | Animations (Framer Motion) |
| `tailwindcss`, `shadcn`, `radix-ui`, `class-variance-authority`, `cn`, `tw-animate-css` | Styling and UI primitives |
| `lucide-react`, `react-icons` | Icons (including the X logo) |
| `recharts` | Dashboard charts |
| `sonner` | Toast notifications |
| `date-fns` | Date formatting and calendar |
| `jspdf` | PDF quotations and invoices |
| `server-only` | Keeps server modules out of the browser bundle |

## Getting started

```bash
npm install
cp .env.example .env.local   # fill in the values
npm run dev                  # http://localhost:3000
```

Run the CaterPro API alongside it (see the server repository) and seed demo data with `npm run seed` there.

### Environment variables

| Variable | Description |
| --- | --- |
| `BETTER_AUTH_URL`, `NEXT_PUBLIC_APP_URL` | Public URL of this app |
| `BETTER_AUTH_SECRET` | Long random secret for BetterAuth |
| `MONGODB_URI`, `DB_NAME` | MongoDB connection (same database as the API) |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | Google OAuth. Callback URL: `<BETTER_AUTH_URL>/api/auth/callback/google` |
| `NEXT_PUBLIC_API_URL` | Express API base URL |
| `NEXT_PUBLIC_IMGBB_KEY` | Optional imgbb key for image uploads (image URLs can always be pasted instead) |

## Deployment (Vercel)

1. Import the repository and add the environment variables above.
2. Set `BETTER_AUTH_URL` and `NEXT_PUBLIC_APP_URL` to the production URL. Add that URL to Google OAuth's authorized origins, and add the callback URL as a redirect URI.
3. On the API, set `CLIENT_URL`, `CORS_ORIGINS` and `AUTH_URL` to this URL.
