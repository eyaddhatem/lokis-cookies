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
| `DATA_DIR` | Where orders and messages are stored (default `./data`). |
| `SITE_URL` | Your public address, added to notifications as a link to the dashboard. |
| `TRUST_PROXY` | Set to `1` when running behind a host or proxy (Render, Railway, Nginx…) so rate limits see real visitor addresses. |
| `NOTIFY_WEBHOOK_URL` | Optional. Posts each new order or message to a Slack, Discord, Make or Zapier webhook. |
| `RESEND_API_KEY`, `NOTIFY_EMAIL`, `MAIL_FROM` | Optional. Emails each new order or message through [Resend](https://resend.com). `MAIL_FROM` must use a domain you've verified there. |

## Change the menu, prices, delivery areas and times

Everything lives in **`public/js/catalog.js`**. The website and the server both read this one file, so prices can't be changed from the browser. The server always recalculates totals itself.

- Prices are in piastres: `7500` = EGP 75.
- `delivery.freeOverMinor` sets the free-delivery threshold, and `minOrderMinor` sets the minimum order.
- `delivery.zones` lists the delivery zones and the fee for each zone. `delivery.areas` lists the areas (English and Arabic name) and which zone each belongs to; an area's fee comes from its zone. `slots` lists the delivery windows (`notFriday` hides a slot on Fridays). `leadHours` is how much notice a same-day order needs.
- Set `"available": false` on a product to mark it sold out. The server then refuses orders for it.

Restart the server after editing.

## Put it online

Any host that runs Node works, for example Render, Railway, Fly.io or a small VPS. Use the start command `node server.js`. Set `ADMIN_PASSWORD` and `TRUST_PROXY=1`, and give the `data/` folder a **persistent disk**, otherwise orders are lost when the host restarts. Use HTTPS (most hosts include it).

## Built-in protections

- Prices, delivery fees and totals are calculated on the server.
- Every field is checked again on the server. Phone numbers must be Egyptian mobiles and are saved as `+20…`.
- Rate limits: 8 orders and 5 messages per 10 minutes per visitor, and 6 sign-in attempts per 15 minutes.
- A hidden "honeypot" field catches spam bots.
- Requests from other websites are refused.
- The admin session cookie is HttpOnly and SameSite=Strict.
- The server can only serve files inside `public/`.

## Files

```
server.js            the server (API + website)
public/index.html    the website
public/shop.css      cart, checkout and confirmation styles
public/admin.html    kitchen dashboard
public/js/catalog.js menu, prices and delivery settings
data/                orders.json and messages.json (created when needed)
```

## Still to do before launch

Replace the demo content: real menu, prices, photos, allergens, delivery areas and fees, phone, WhatsApp number, Instagram handle, address and hours (`SITE` near the top of the script in `index.html`). Then remove the "Phase 2 preview" bar at the top of `index.html`.
