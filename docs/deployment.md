# Deployment (Vercel + Google Sheet)

The live site runs on **Vercel** and keeps its orders, messages and dashboard settings in a **Google Sheet**. Vercel's servers don't keep files, so the `data/` folder can't be used there.

## 1. Google Sheet (keeps the orders)

1. Create a Google Sheet (sheets.new), e.g. "Loki's Cookies".
2. **Extensions → Apps Script** (الإضافات ← Apps Script). Delete the code there, paste all of [`google-sheet/Code.gs`](../google-sheet/Code.gs) and click **Save**.
3. **Deploy → New deployment**. Click the gear, choose **Web app**. Execute as **Me**, who has access **Anyone**. Click **Deploy** and allow access (Google warns the app isn't verified: **Advanced → Go to … (unsafe)**; it's your own script).
4. Copy the **Web app URL** (ends in `/exec`). Keep it private: whoever has it can read the orders. For an extra lock, set `SECRET` in the script and the same value as `GOOGLE_SHEET_SECRET` on Vercel.

The site creates the `orders`, `messages` and `settings` tabs itself. Change orders in the kitchen dashboard, not in the Sheet: the site reads a hidden `data` column, so edits elsewhere in a row get overwritten.

**Updating the script later:** paste the new `Code.gs`, Save, then **Deploy → Manage deployments** (نشر ← إدارة عمليات النشر) → pencil → **Version: New version** → **Deploy**. The web app address stays the same.

## 2. Vercel (runs the site)

1. At [vercel.com](https://vercel.com), **Add New → Project** and import this repository. Leave the build settings alone; `vercel.json` sets them.
2. Under **Settings → Environment Variables** add `ADMIN_PASSWORD` and `GOOGLE_SHEET_URL` (and `GOOGLE_SHEET_SECRET` if you set one).
3. Deploy. Every push to `main` redeploys automatically; every pull request gets its own preview address.

How it fits together: Vercel serves `public/` as static files, and `vercel.json` sends every `/api/...` request to `api/index.js`, which runs the same handler as `server.js`. The Framework Preset can be **Other** or **Node**; both work.

Vercel's free Hobby plan is meant for non-commercial sites. Upgrade to Pro if the shop outgrows it.

## 3. Check it

- `https://lokis-cookies.vercel.app/api/health` should say `"storage":"google-sheet"`. `"files"` means the Sheet settings are missing.
- Place a test order and look for it in the Sheet and the dashboard.

## Other options

- **Upstash Redis** instead of a Sheet: set `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN` from a free database at upstash.com. Used only when the Sheet settings aren't set.
- **Any other Node host:** start command `npm start`, set `ADMIN_PASSWORD` and `TRUST_PROXY=1`, and either set up a Sheet/Upstash or give `data/` a persistent disk.
