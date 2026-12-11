# PG Life

PG Life is a responsive React and Vite demo for finding PG accommodations. It includes local sample listings, URL-synced search and filters, PG detail pages, demo authentication, booking requests, a user dashboard, and About and Contact pages.

## Features

- Home page with search, featured listings, city shortcuts, facilities, testimonials, and FAQs.
- Explore page with city/name search, budget, PG preference, AC, room sharing, amenities, sorting, and pagination. Filters are reflected in the URL.
- Dynamic PG detail pages at `/pg/:id`, with favorites and similar stays.
- Demo signup/login, profile editing, protected booking/dashboard routes, and logout.
- Booking requests stored in local storage with a booking ID, status, confirmation, and cancellation.
- Contact submissions stored in local storage.
- Optional API integration with an 18-listing local JSON fallback.

## Requirements

- Node.js 20.19+ or 22.12+ recommended.
- npm.

## Installation

Clone the GitHub repository and enter the project directory:

```bash
git clone <your-github-repository-url>
cd <repository-folder>
```

Install dependencies:

```bash
npm install
```

Optional: copy `.env.example` to `.env` and configure a dummy API endpoint. Leave both variables empty to use the included local dataset:

```env
VITE_API_BASE_URL=
VITE_DUMMY_API_KEY=
```

The key is optional. Never put private server secrets in `VITE_*` variables; Vite exposes these values to browser code.

## Run commands

Start the development server:

```bash
npm run dev
```

Run lint checks:

```bash
npm run lint
```

Preview a production build locally:

```bash
npm run preview
```

## Build

Create the production bundle in `dist/`:

```bash
npm run build
```

## Deploy with GitHub and Vercel

1. Push the project to GitHub. Make sure `package.json`, `src/`, and `vercel.json` are in the repository root.
2. In Vercel, choose **Add New > Project**, import the GitHub repository, and select the `main` branch.
3. Use these project settings:
   - **Root Directory:** `./`
   - **Framework Preset:** Vite
   - **Install Command:** `npm install` (or leave Vercel's detected default)
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
4. Leave the Environment Variables section empty for local JSON fallback. Add `VITE_API_BASE_URL` only if using a reachable API that implements `GET /pgs` and `GET /pgs/:id`. `VITE_DUMMY_API_KEY` is optional.
5. Select **Deploy**. Vercel builds the GitHub branch and provides a deployment URL. Later pushes to the connected branch trigger new deployments.

`vercel.json` rewrites application paths to `index.html`, so direct navigation and refreshes on routes such as `/explore`, `/pg/pg-001`, `/booking/pg-001`, and `/dashboard` load the React app.

## Folder structure

```text
.
├── public/                 Static public assets
├── src/
│   ├── assets/              App assets
│   ├── context/
│   │   └── AuthContext.jsx  Demo auth context and local storage session
│   ├── data/
│   │   └── pgData.json      18 local sample PG records
│   ├── services/
│   │   └── pgService.js     API client, filters, and local fallback
│   ├── App.jsx              Pages, routes, and page-level UI
│   ├── App.css              Component and responsive styles
│   ├── index.css            Global styles
│   └── main.jsx             React entry point
├── .env.example             Optional public API configuration template
├── package.json
└── vercel.json               SPA deep-link rewrite for Vercel
```

## Known limitations

- Authentication is a browser-only demo. Local storage is not production authentication or secure account storage.
- PGs, reviews, and facilities are sample data. Availability is not connected to a real inventory system.
- Bookings are demo requests saved in the current browser. There is no payment processing, email delivery, or backend booking service.
- Contact form submissions are stored in the current browser and are not sent to PG Life.
- The API service expects `GET {VITE_API_BASE_URL}/pgs` to return an array or an object containing `data` or `pgs`; detail requests use `GET {VITE_API_BASE_URL}/pgs/:id`. Failed API requests fall back to the local JSON records.
- Local storage data is browser- and device-specific and can be cleared by the user.
