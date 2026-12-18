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
| `DATA_DIR` | Where orders and messages are stored (default `./data`). Ignored when a Sheet or Upstash is set. |
| `GOOGLE_SHEET_URL` (+ optional `GOOGLE_SHEET_SECRET`) | Save orders and messages in a Google Sheet instead of `data/`. Needed on hosts that wipe their disk, like Render's free plan. See "Put it online". |
| `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN` | Alternative to the Sheet: a free Upstash Redis database. |
| `SITE_URL` | Your public address, added to notifications as a link to the dashboard. |
| `TRUST_PROXY` | Set to `1` when running behind a host or proxy (Render, Railway, Nginx…) so rate limits see real visitor addresses. Automatic on Vercel. |
| `NOTIFY_WEBHOOK_URL` | Optional. Posts each new order or message to a Slack, Discord, Make or Zapier webhook. |
| `RESEND_API_KEY`, `NOTIFY_EMAIL`, `MAIL_FROM` | Optional. Emails each new order or message through [Resend](https://resend.com). `MAIL_FROM` must use a domain you've verified there. |

## Change the menu, prices, delivery areas and times

Everything lives in **`public/js/catalog.js`**. The website and the server both read this one file, so prices can't be changed from the browser. The server always recalculates totals itself.

- Prices are in piastres: `7500` = EGP 75.
- `delivery.freeOverMinor` sets the free-delivery threshold, and `minOrderMinor` sets the minimum order.
- **Menu prices and sold-out items are edited in the kitchen dashboard** (`/admin.html` → **Menu prices**). The prices in `catalog.js` are only the starting prices, used until the first save. Names, photos and new products are still changed in `catalog.js`.
- **Delivery areas and prices are edited in the kitchen dashboard** (`/admin.html` → **Delivery areas**): zones and their price, areas (English and Arabic name, zone, an optional price of their own, on/off), the free-delivery amount and the minimum order. They are saved in storage (the "settings" tab of the Google Sheet) and used by the checkout straight away. `delivery.zones` and `delivery.areas` in `catalog.js` are only the starting list, used until the first save. `slots` lists the delivery windows (`notFriday` hides a slot on Fridays). `leadHours` is how much notice a same-day order needs.
- **Google Sheet users:** the dashboard can only save delivery settings with the current `google-sheet/Code.gs`. If you set the Sheet up before this, paste the new file into Apps Script, Save, then **Deploy → Manage deployments → pencil → Version: New version → Deploy**. The web app address stays the same.
- Set `"available": false` on a product to mark it sold out. The server then refuses orders for it.

Restart the server after editing.

## Promo codes, pickup and WhatsApp

- **Promo codes** live in **`promos.js`** (next to `server.js`, not in `public/`, so customers can't read the list). Each code has a discount (percentage or fixed), start and end dates (Egypt dates; the end date is the last day it works), an on/off switch, an optional minimum order and usage limit. Customers type the code in the cart or at checkout; the server checks it again when the order is placed and works out the discount itself. One code per order. The kitchen dashboard has a **Promo codes** tab that shows each code's status and how many orders used it.
- **Pickup** is set in `public/js/catalog.js` under `delivery.pickup`: `enabled` turns it on or off, and `location`, `instructions` and `hours` are shown at checkout. Pickup is always free.
- **WhatsApp**: the number is `wa` in `SITE` near the top of the script in `public/index.html` (international format, digits only). Every WhatsApp button uses it. "Order via WhatsApp" only opens a chat with the order written out; it is not saved on the website.
- Free delivery over `freeOverMinor` counts the subtotal after the promo discount.
- **WhatsApp confirmation (free)**: after an order is placed, the "Order received" page has a green **Get my confirmation on WhatsApp** button. It opens WhatsApp with the full order written out, addressed to the shop's number; the customer just presses send. Turn on a **Greeting message** in the WhatsApp Business app (Settings > Business tools > Greeting message) so they get an instant reply, then confirm the order from the chat. Sending fully automatic messages to customers would need Meta's paid WhatsApp API, so it isn't used.

## Put it online for free (Render + Google Sheet)

Free hosts like Render wipe their files on every restart, so the `data/` folder can't be used there. Instead the site saves every order and message as a row in a **Google Sheet** you own, which you can also open on your phone. There's still nothing to install.

### 1. Google Sheet (keeps the orders)

1. Create a new Google Sheet (sheets.new), e.g. "Loki's Cookies orders".
2. **Extensions → Apps Script**. Delete the code there, paste all of [`google-sheet/Code.gs`](google-sheet/Code.gs) and click **Save**.
3. **Deploy → New deployment**. Click the gear, choose **Web app**. Execute as **Me**, who has access **Anyone**. Click **Deploy** and allow access (Google warns that the app isn't verified: **Advanced → Go to … (unsafe)**; it's your own script).
4. Copy the **Web app URL** (ends in `/exec`). Keep it private: whoever has it can read the orders. For an extra lock you can also set `SECRET` in the script and the same value as `GOOGLE_SHEET_SECRET` on Render.

The site creates the `orders` and `messages` tabs on the first order. Change an order's status in the kitchen dashboard, not in the Sheet: the site reads a hidden `data` column, so edits elsewhere in a row get overwritten.

If you change the script later, use **Deploy → Manage deployments → Edit → New version**, so the URL stays the same.

### 2. Render (runs the site)

At [render.com](https://render.com), sign in with GitHub and click **New → Blueprint**. Pick this repository. Render reads `render.yaml` (free plan, Frankfurt, start command `node server.js`) and asks for:

- `ADMIN_PASSWORD`: password for the kitchen dashboard
- `GOOGLE_SHEET_URL`: the Web app URL from step 1

Click **Apply**. Every push to `main` redeploys. If you already made a plain Web Service, you can instead add these settings under its **Environment** tab, plus `TRUST_PROXY=1`.

The free plan sleeps after 15 minutes without visitors; the next visitor waits about a minute. Nothing is lost while it sleeps.

### 3. Check it

Open `https://<your-site>.onrender.com/api/health`. It should say `"storage":"google-sheet"`. If it says `"files"`, the Sheet settings are missing. Then place a test order and look for it in the Sheet.

### Other options

- **Upstash Redis** instead of a Sheet: set `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN` (from a free database at upstash.com). Used only when the Sheet settings aren't set.
- **Vercel** instead of Render: import the repo at vercel.com (framework **Other**, build settings untouched; `vercel.json` sets them) and add the same settings. Every `/api/...` request runs `server.js` through `api/index.js`. Vercel's free plan is meant for non-commercial sites.
- **Any other Node host**: start command `node server.js`, set `ADMIN_PASSWORD` and `TRUST_PROXY=1`, and either set up storage above or give `data/` a persistent disk.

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
google-sheet/Code.gs script to paste into your Google Sheet (stores orders)
render.yaml          Render settings (New → Blueprint)
api/index.js         Vercel entry point (runs server.js for /api requests)
vercel.json          Vercel settings
public/index.html    the website
public/shop.css      cart, checkout and confirmation styles
public/admin.html    kitchen dashboard
public/js/catalog.js menu, prices, delivery and pickup settings
public/js/pricing.js order maths shared by the website and the server
promos.js            promo codes (server only)
data/                orders.json and messages.json (created when needed, unless a Sheet or Upstash is used)
```

## Still to do before launch

Replace the demo content: real menu, prices, photos, allergens, delivery areas and fees, the pickup location, Instagram handle and hours (`SITE` near the top of the script in `index.html`). Then remove the "Phase 2 preview" bar at the top of `index.html`.
