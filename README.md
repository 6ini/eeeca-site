# EEECA — Ebenezer Ethiopian Evangelical Church Atlanta

A minimal, high-accessibility web redesign for **Ebenezer Ethiopian Evangelical Church Atlanta** (`eeeca.org`), built with zero frontend frameworks and deployed on **Cloudflare Workers**.

**Live Demo:** https://eeeca.biniyamrun.workers.dev

## Highlights

- **Ultra-Minimal 3-Page Architecture (`SUNDAY` · `WATCH` · `CHURCH`)** — Fixed 2-row navigation with zero clutter, built for effortless readability across mobile and desktop.
- **Accessible by Design (Ages 30–80)** — Bilingual **English / Amharic (`አማርኛ`)** switching across all views and dates, Light/Dark mode toggle, and a single-button 5-step text zoom (`A` → `A+` → `A++` bold + enhanced contrast → `A−−` → `A−` → `A`) that never breaks the header layout.
- **Live On-Page YouTube Integration (`@EEEC_ATLANTA`)** — Edge-cached YouTube RSS sync (`/api/videos`) with `playlist_id` fallback, 24-hour Cloudflare Cache API backup, UTC-to-Atlanta (`America/New_York`) DST date reconciliation, and lag-free lazy thumbnail grid with click-to-focus on-page playback.
- **100% On-Site Giving (Stripe + Zelle)** — Embedded **Stripe Express Checkout** (Apple Pay, Google Pay, Link) and **Payment Element** (Card / Bank), supporting both One-Time `PaymentIntents` and `MONTHLY` Stripe Subscriptions alongside a zero-fee Zelle QR panel. All secrets remain server-side in Cloudflare Worker Secrets.

## Architecture

| File | Purpose |
| --- | --- |
| `index.html` | Self-contained, zero-dependency frontend (also works offline directly via `file://`) |
| `worker.js` | Cloudflare Worker serving HTML config injection, `/api/videos`, `/api/config`, `/api/create-payment-intent`, `/logo.png`, and `/.well-known/apple-developer-merchantid-domain-association` |
| `logo.png` / `logo.b64` | Official EEECA emblem served with immutable cache headers |
| `wrangler.jsonc` | Cloudflare Workers deployment configuration with observability enabled |

## Architecture & Page Wireframes

Open and edit interactively in **[draw.io](https://app.diagrams.net/?splash=0#Uhttps%3A%2F%2Fraw.githubusercontent.com%2F6ini%2Feeeca-site%2Fmain%2Fdocs%2Feeeca-website-pitch.drawio)** (source: [`docs/eeeca-website-pitch.drawio`](docs/eeeca-website-pitch.drawio)):

![EEECA Website Architecture & Pitch](docs/eeeca-pitch-overview.png)

![EEECA Page-by-Page Visual Screens](docs/eeeca-pitch-screens.png)

## Open Offline on MacBook

Double-click `index.html` to open directly in Safari or Chrome — no build step or server required. Edit `index.html` in any editor and refresh the browser to see updates immediately.

## Local Development & Deployment

Requires [Node.js](https://nodejs.org/):

```bash
# Run full local Worker preview (including /api/videos and Stripe endpoints)
npx wrangler dev

# Deploy to Cloudflare Workers
npx wrangler deploy
```

## Environment Variables & Secrets

Configure these in **Cloudflare Dashboard → Workers & Pages → `eeeca` → Settings → Variables and Secrets** (or locally in `.dev.vars`, which is gitignored):

| Variable | Type | Purpose |
| --- | --- | --- |
| `STRIPE_PUBLISHABLE_KEY` | Plain Text | Public Stripe key (`pk_test_...` or `pk_live_...`) for Express Checkout & Payment Element |
| `STRIPE_SECRET_KEY` | **Secret** | Server-side Stripe key (`sk_test_...` or `sk_live_...`) for creating PaymentIntents & Subscriptions |
| `STRIPE_TEST_CUSTOMER_ID` | Plain Text *(optional)* | Default Stripe Test Mode customer ID |
| `ZELLE_EMAIL` | Plain Text *(optional)* | Church Zelle recipient email/handle (defaults to `info@eeeca.org`) |
| `ZELLE_QR_URL` | Plain Text *(optional)* | URL/path to official Zelle QR image |
