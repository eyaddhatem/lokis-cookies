# How it works

A zero-dependency Node.js server (only Node's built-in modules) and a static website. The same request handler runs locally (`node server.js`) and on Vercel (`api/index.js`).

## Request flow

```
browser ──► /api/...  ──► src/app.js ──► src/router.js ──► routes/ + services/ ──► storage/
        └─► anything else ──► public/  (Vercel serves it; locally src/static.js does)
```

- `src/app.js` puts back the original address when Vercel's rewrite (`/api/index?path=...`) changes it, turns thrown `HttpError`s into JSON replies, and logs anything unexpected.
- `src/router.js` lists every route. Public: `GET /api/health`, `/api/menu`, `/api/delivery`, `/api/delivery-slots`; `POST /api/promo`, `/api/orders`, `/api/contact`. Dashboard (signed-in): `/api/admin/*`.

## Folders

| Path | Contents |
|---|---|
| `src/config.js` | Reads `.env` and environment variables into `CFG` |
| `src/catalog.js` | Loads the shared menu (`public/js/catalog.js`), order maths (`public/js/pricing.js`) and promo codes (`config/promos.js`) |
| `src/routes/shop.js` | Placing orders, contact messages, promo check |
| `src/routes/admin.js` | Dashboard sign-in (signed session cookie) |
| `src/services/cart.js` | Prices a cart from the menu; browser prices are ignored |
| `src/services/promos.js` | Promo code rules and checks |
| `src/services/calendar.js` | Delivery days and time slots on Egypt time |
| `src/services/settings.js` | Menu prices and delivery areas edited in the dashboard, layered over `catalog.js` |
| `src/services/notify.js` | Optional webhook and email alerts |
| `src/storage/` | `Store` (one per collection: orders, messages, settings) over Google Sheets, Upstash Redis or JSON files |
| `src/lib/` | HTTP helpers (replies, body parsing, origin check, rate limits, cookies) and formatting |

`public/js/catalog.js` and `public/js/pricing.js` are loaded by both the browser and the server, so the live order summary and the saved order always use the same maths. The server always recalculates totals itself.

## Shop scripts

`public/js/shop/` holds the shop page, one file per part. They are plain scripts that share one scope, so `public/index.html` must load them in this order:

| File | Contents |
|---|---|
| `site.js` | Shop details (`SITE`) and small helpers |
| `ui.js` | Icons, buttons, product cards, page headers |
| `pages.js` | Home, menu, product, about, contact, footer |
| `cart.js` | Cart, totals, cart drawer, live menu and delivery settings |
| `calendar.js` | Delivery and pickup days and time slots |
| `checkout.js` | Checkout form and placing the order |
| `promo.js` | Promo codes |
| `confirmation.js` | Order received page |
| `main.js` | Routing, header, forms, start-up. Loads last, and is the only file that sends requests while loading |

They aren't ES modules because the page also has to work when opened as a local file.

## Storage

The first one configured wins: Google Sheet (`GOOGLE_SHEET_URL`), then Upstash Redis, then JSON files in `data/`. Each `Store` keeps a cached copy, queues writes so two orders can't clash, and sends only records that changed. On Vercel, many short-lived copies of the server run at once, so orders and messages are re-read on every request and settings at most every 30 seconds.

## Security

- Prices, delivery fees, discounts and totals are calculated on the server.
- Every field is checked again on the server. Phone numbers must be Egyptian mobiles and are saved as `+20…`.
- Rate limits: 8 orders and 5 messages per 10 minutes per visitor, 30 promo checks per 10 minutes, 6 sign-in attempts per 15 minutes.
- A hidden "honeypot" field catches spam bots.
- Requests that change data from other websites are refused (Origin check).
- The dashboard session cookie is signed (HMAC), HttpOnly, SameSite=Strict, and lasts 12 hours.
- The server only serves files inside `public/`; promo codes and server code are never reachable.
- Security headers (`nosniff`, `SAMEORIGIN`, referrer and permissions policy) are set both by the server and in `vercel.json`.
