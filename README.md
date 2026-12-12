# Loki's Cookies, Phase 2

Phase 2 makes the website take real orders and messages.

- **Cart.** A slide-out drawer you open from the bag icon. It remembers what's in it between visits and shows how close the order is to free delivery.
- **Checkout.** The customer gives name, mobile, area, address, delivery day and time, and payment (cash or InstaPay on delivery). No card details are ever collected.
- **Order confirmation.** It shows the order number, what happens next and a link to message the shop on WhatsApp.
- **Contact form.** Messages are saved, and you can optionally get them by email or chat alert.
- **Kitchen dashboard** at `/admin.html`. It is password-protected. You can see orders and change their status (new → confirmed → baking → out for delivery → delivered), call or WhatsApp customers, and read messages.

The server has **no dependencies**. You only need Node.js 18 or newer, and there's nothing to `npm install`.

## Run it

**Easiest (Windows):** double-click `START-HERE.bat`. It checks Node.js is installed, asks for an admin password the first time, starts the server and opens the shop.

**Or by hand:**

```bash
cp .env.example .env        # then set ADMIN_PASSWORD in .env
node server.js
```

Open http://localhost:3000 for the shop and http://localhost:3000/admin.html for the dashboard.

Orders and messages are saved as JSON files in `data/`, which is created automatically. **Back this folder up.**

If you open `public/index.html` straight from the folder without the server, the site still works. Checkout and the contact form then send everything on WhatsApp instead.

## Settings (`.env`)

| Setting | What it does |
|---|---|
| `ADMIN_PASSWORD` | Turns on the dashboard. Use a long password. |
| `PORT` | Port to listen on (default `3000`). |
| `DATA_DIR` | Where orders and messages are stored (default `./data`). Ignored when Upstash is set. |
| `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN` | Store orders and messages in a free Upstash Redis database instead of `data/`. Needed on hosts that wipe their disk, like Render's free plan. |
| `SITE_URL` | Your public address, added to notifications as a link to the dashboard. |
| `TRUST_PROXY` | Set to `1` when running behind a host or proxy (Render, Railway, Nginx…) so rate limits see real visitor addresses. Automatic on Vercel. |
| `NOTIFY_WEBHOOK_URL` | Optional. Posts each new order or message to a Slack, Discord, Make or Zapier webhook. |
| `RESEND_API_KEY`, `NOTIFY_EMAIL`, `MAIL_FROM` | Optional. Emails each new order or message through [Resend](https://resend.com). `MAIL_FROM` must use a domain you've verified there. |

## Change the menu, prices, delivery areas and times

Everything lives in **`public/js/catalog.js`**. The website and the server both read this one file, so prices can't be changed from the browser. The server always recalculates totals itself.

- Prices are in piastres: `7500` = EGP 75.
- `delivery.freeOverMinor` sets the free-delivery threshold, and `minOrderMinor` sets the minimum order.
- `delivery.zones` lists the delivery zones and the fee for each zone. `delivery.areas` lists the areas (English and Arabic name) and which zone each belongs to; an area's fee comes from its zone. `slots` lists the delivery windows (`notFriday` hides a slot on Fridays). `leadHours` is how much notice a same-day order needs.
- Set `"available": false` on a product to mark it sold out. The server then refuses orders for it.

Restart the server after editing.

## Put it online for free

Free hosts wipe their files, so the `data/` folder can't be used there. Instead the server keeps orders and messages in a free **Upstash Redis** database. Set two settings and it switches over automatically. There's still nothing to install.

### 1. Upstash (keeps the orders)

Sign up free at [upstash.com](https://upstash.com) and create a Redis database (Free plan, region Frankfurt). On the database page, find the **REST API** section and copy `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN`.

### 2a. Render (recommended)

At [render.com](https://render.com), sign in with GitHub and click **New → Blueprint**. Pick this repository. Render reads `render.yaml` (free plan, Frankfurt, start command `node server.js`) and asks for `ADMIN_PASSWORD`, `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN`. Click **Apply**. Every push to `main` redeploys.

The free plan sleeps after 15 minutes without visitors; the next visitor waits about a minute. Nothing is lost while it sleeps.

### 2b. Vercel (alternative)

Sign up at [vercel.com](https://vercel.com) with GitHub, click **Add New → Project** and import this repository. Leave the framework as **Other** and the build settings as they are (`vercel.json` already sets them). Under **Environment Variables** add `ADMIN_PASSWORD`, `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN`, then **Deploy**.

On Vercel the website is served as static files from `public/`, and every `/api/...` request runs `server.js` through `api/index.js`. Admin sign-ins use a signed cookie, so they work across Vercel's many copies of the server.

### 3. Check it

Open `https://<your-site>/api/health`. It should say `"storage":"redis"`. If it says `"files"`, the two Upstash settings are missing (on Vercel, redeploy after adding them).

Any other Node host works too: start command `node server.js`, set `ADMIN_PASSWORD` and `TRUST_PROXY=1`, and either set the Upstash settings or give `data/` a **persistent disk**.

## Built-in protections

- Prices, delivery fees and totals are calculated on the server.
- Every field is checked again on the server. Phone numbers must be Egyptian mobiles and are saved as `+20…`.
- Rate limits: 8 orders and 5 messages per 10 minutes per visitor, and 6 sign-in attempts per 15 minutes.
- A hidden "honeypot" field catches spam bots.
- Requests from other websites are refused.
- The admin session cookie is signed, HttpOnly and SameSite=Strict, and lasts 12 hours. Changing `ADMIN_PASSWORD` signs everyone out.
- The server can only serve files inside `public/`.

## Files

```
server.js            the server (API + website)
render.yaml          Render settings (New → Blueprint)
api/index.js         Vercel entry point (runs server.js for /api requests)
vercel.json          Vercel settings
public/index.html    the website
public/shop.css      cart, checkout and confirmation styles
public/admin.html    kitchen dashboard
public/js/catalog.js menu, prices and delivery settings
data/                orders.json and messages.json (created when needed, unless Upstash is used)
```

## Still to do before launch

Replace the demo content: real menu, prices, photos, allergens, delivery areas and fees, phone, WhatsApp number, Instagram handle, address and hours (`SITE` near the top of the script in `index.html`). Then remove the "Phase 2 preview" bar at the top of `index.html`.
