# Loki's Cookies

Online shop and kitchen dashboard for **Loki's Cookies**, a delivery-only cookie kitchen in Alexandria, Egypt.

**Live site:** https://lokis-cookies.vercel.app · **Kitchen dashboard:** [/admin.html](https://lokis-cookies.vercel.app/admin.html)

[![CI](https://github.com/eyaddhatem/lokis-cookies/actions/workflows/ci.yml/badge.svg)](https://github.com/eyaddhatem/lokis-cookies/actions/workflows/ci.yml)

![The shop's home page](docs/images/shop.webp)

<details>
<summary>Kitchen dashboard (demo orders)</summary>

![Kitchen dashboard with a list of demo orders](docs/images/dashboard.webp)

</details>

## What it does

- **Shop:** menu with categories, cart, checkout (delivery or free pickup), promo codes, order confirmation with a WhatsApp button, contact form.
- **Payments:** cash or InstaPay on delivery. No card details are ever collected.
- **Kitchen dashboard:** password-protected. Orders and their status, messages, menu prices and sold-out items, delivery areas and prices, promo code usage.
- **Storage:** a Google Sheet the owner can open on their phone (Upstash Redis or local JSON files also work).

No dependencies: just Node.js 18 or newer. There is nothing to `npm install` to run the site.

## Quick start

```bash
cp .env.example .env     # then set ADMIN_PASSWORD
npm start                # http://localhost:3000  ·  dashboard: /admin.html
npm test                 # runs the automated tests
```

On Windows you can double-click **`START-HERE.bat`** instead.

## Project structure

```
lokis-cookies/
├── server.js               Entry point: starts the server locally, exports the handler for Vercel
├── api/index.js            Vercel function: sends every /api/... request to the handler
├── src/                    Server code
│   ├── app.js              Request handler: /api/... to the router, everything else from public/
│   ├── router.js           Every /api/... route in one place
│   ├── config.js           Settings from environment variables / .env
│   ├── catalog.js          Menu, delivery rules and promo codes for the server
│   ├── routes/             shop.js (orders, contact, promo check) · admin.js (dashboard sign-in)
│   ├── services/           Business logic: cart pricing, promos, delivery calendar, dashboard settings, notifications
│   ├── storage/            Google Sheet, Upstash Redis and JSON-file storage behind one interface
│   ├── lib/                HTTP and formatting helpers
│   └── static.js           Serves public/ when running locally
├── config/promos.js        Promo codes (server only, never sent to the browser)
├── public/                 The website, served as-is
│   ├── index.html          Shop
│   ├── admin.html          Kitchen dashboard
│   ├── css/                tailwind.css (prebuilt) · shop.css · admin.css
│   ├── js/                 catalog.js + pricing.js (shared with the server) · shop/ (one file per part of the shop) · admin.js
│   ├── images/ fonts/
├── google-sheet/Code.gs    Apps Script to paste into the Google Sheet
├── scripts/                check-syntax.js (npm run check)
├── test/                   Automated tests (node --test)
├── docs/                   Guides (see below)
├── START-HERE.bat          One-click start on Windows
└── vercel.json             Vercel settings
```

## Guides

| Guide | For |
|---|---|
| [Running locally](docs/setup.md) | Start the site on your computer, every `.env` setting |
| [Deployment](docs/deployment.md) | Vercel + Google Sheet, checking it works, other hosts |
| [Changing the shop](docs/customizing.md) | Menu, prices, delivery areas, promo codes, pickup, WhatsApp |
| [How it works](docs/architecture.md) | Code layout, request flow, storage, security |
| [Contributing](CONTRIBUTING.md) | Making a change, checks to run, house rules |

## License

Private and proprietary. All rights reserved.
