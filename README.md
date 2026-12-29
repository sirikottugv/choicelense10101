# ChoiceLens — AI-Powered Shopping Comparison Platform

> **Compare Clearly. Decide Confidently.**

ChoiceLens is a full-stack shopping comparison platform built with **React, TypeScript, Vite, Tailwind CSS, Node.js, Express, Firebase Auth, Cloud Firestore, and Google Gemini AI**.

It features global country & currency preferences, concurrent multi-platform marketplace search, variant-aware product matching, honest currency conversion (preserving original retailer prices), and server-side Gemini AI comparison analysis.

---

## Project Structure

```
.
├── src/                  # React + TypeScript + Vite + Tailwind frontend
│   ├── config/           # Firebase, countries, currencies, categories
│   ├── context/          # AuthContext, PreferencesContext (global!), ComparisonContext
│   ├── services/         # REST API client, currency helpers, Firebase Auth & Firestore
│   ├── components/       # Reusable UI (Layout, PriceDisplay, ProductGroupCard, AIAnalysisPanel...)
│   └── pages/            # Auth, CountrySetup, Dashboard, Search, ProductDetail, Compare, Saved, Settings, HowItWorks
├── server/               # Node.js + Express REST API backend
│   └── src/
│       ├── adapters/     # Amazon Creators API, Flipkart Affiliate API, SerpAPI Google Shopping + extensible slots
│       ├── services/     # Search orchestrator, productMatcher, exchangeRates (Frankfurter), geminiService
│       └── routes/       # /api/health, /api/platforms, /api/search, /api/product, /api/fx, /api/ai/analyze
├── firestore.rules       # User-scoped Cloud Firestore security rules
├── firebase.json         # Firebase project config
└── vercel.json           # SPA rewrite config for Vercel deployment
```

---

## Quick Start (Local Development)

### Prerequisites
- Node.js 20+ (22+ recommended for `@google/genai`)
- npm

### 1. Install Dependencies
```bash
# Frontend
npm install

# Backend
npm --prefix server install
```

### 2. Configure Environment Variables

**Frontend (`.env` in project root):**
Copy `.env.example` to `.env` and fill in your Firebase Web App credentials:
```env
VITE_API_BASE_URL=
VITE_FIREBASE_API_KEY=...
VITE_FIREBASE_AUTH_DOMAIN=...
VITE_FIREBASE_PROJECT_ID=...
VITE_FIREBASE_STORAGE_BUCKET=...
VITE_FIREBASE_MESSAGING_SENDER_ID=...
VITE_FIREBASE_APP_ID=...
```
> Without Firebase env vars, ChoiceLens automatically falls back to a clearly labeled **Local Session Mode** so you can still test authentication, onboarding, global preferences, and saved comparisons right away.

**Backend (`server/.env`):**
Copy `server/.env.example` to `server/.env` and add whichever official credentials you have:
- `GEMINI_API_KEY` — enables real server-side **Google Gemini** comparisons (`gemini-2.5-flash`).
- `AMAZON_CREATORS_CREDENTIAL_ID`, `AMAZON_CREATORS_CREDENTIAL_SECRET`, `AMAZON_PARTNER_TAG_<COUNTRY>` — connects to the official **Amazon Creators API** (OAuth 2.0 LwA tokens, `searchItems`, `getItems`, `getVariations`).
- `FLIPKART_AFFILIATE_ID`, `FLIPKART_AFFILIATE_TOKEN` — connects to the official **Flipkart Affiliate API** (`affiliate-api.flipkart.net/affiliate/1.0/search.json`).
- `SERPAPI_KEY` — optional live multi-retailer Google Shopping feed (`gl`/`hl`/location localized).

> **Integrity Guarantee:** Unconfigured adapters never fabricate live product data. Their real status (`Not Connected` / `Awaiting Integration` / `Error`) is reported transparently in the UI. You can also use **Add Listing** to paste genuine retailer product URLs and test side-by-side comparison + Gemini AI immediately.

### 3. Run Both Servers
```bash
# Terminal 1 — Backend API (http://localhost:3001)
npm run server:dev

# Terminal 2 — Frontend Vite dev server (http://localhost:5173)
npm run dev
```

---

## Deploying

### Frontend (Vercel)
1. Push this repo to GitHub.
2. Import into Vercel.
3. Set build command `npm run build` and output directory `dist`.
4. Add `VITE_API_BASE_URL` pointing to your deployed backend URL, plus your `VITE_FIREBASE_*` variables.

### Backend (Render / Railway / Fly.io / Cloud Run)
1. Deploy the `server/` directory (`npm run build && npm start`).
2. Set `ALLOWED_ORIGIN` to your Vercel frontend URL.
3. Add `GEMINI_API_KEY` and your official marketplace API credentials as server-side secrets.

### Firestore Security Rules
Deploy `firestore.rules` so users can only read/write their own preferences, saved comparisons, and browsing history:
```bash
firebase deploy --only firestore:rules
```
