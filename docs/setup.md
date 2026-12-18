# Running locally

You need [Node.js](https://nodejs.org) 18 or newer. Nothing else is installed.

## Start

**Windows:** double-click `START-HERE.bat`. It checks Node.js is installed, asks for a dashboard password the first time, starts the server and opens the shop.

**Any system:**

```bash
cp .env.example .env    # then set ADMIN_PASSWORD in .env
npm start               # same as: node server.js
```

- Shop: http://localhost:3000
- Kitchen dashboard: http://localhost:3000/admin.html
- Health check: http://localhost:3000/api/health (shows which storage is in use)

Without a Google Sheet or Upstash set up, orders and messages are saved as JSON files in `data/`, created automatically. **Back this folder up** if you use it for real orders.

If you open `public/index.html` straight from the folder without the server, the site still works; checkout and the contact form then send everything on WhatsApp instead.

## Tests

```bash
npm test
```

The tests start the real server on a free port with a temporary data folder, place an order, sign in to the dashboard and check prices, promo dates and phone numbers. They need no internet and leave nothing behind. GitHub runs them on every push and pull request.

## Settings (`.env`)

| Setting | What it does |
|---|---|
| `ADMIN_PASSWORD` | Turns on the dashboard. Use a long password. Changing it signs everyone out. |
| `PORT` | Port to listen on (default `3000`). |
| `DATA_DIR` | Where orders and messages are stored as files (default `./data`). Ignored when a Sheet or Upstash is set. |
| `GOOGLE_SHEET_URL` (+ optional `GOOGLE_SHEET_SECRET`) | Save everything in a Google Sheet. See [deployment](deployment.md). |
| `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN` | Alternative to the Sheet: a free Upstash Redis database. |
| `SITE_URL` | Your public address, added to notifications as a link to the dashboard. |
| `TRUST_PROXY` | Set to `1` behind a host or proxy so rate limits see real visitor addresses. Automatic on Vercel. |
| `NOTIFY_WEBHOOK_URL` | Optional. Posts each new order or message to a Slack, Discord, Make or Zapier webhook. |
| `RESEND_API_KEY`, `NOTIFY_EMAIL`, `MAIL_FROM` | Optional. Emails each new order or message through [Resend](https://resend.com). `MAIL_FROM` must use a domain verified there. |

Real values never go in git: `.env` is ignored. On Vercel they are set under **Settings → Environment Variables**.
