# Changing the shop

## In the kitchen dashboard (no code)

Open `/admin.html` and sign in.

- **Menu prices** and **sold-out** switches. Customers see changes straight away. The prices in `catalog.js` are only the starting prices, used until the first save.
- **Delivery areas:** zones and their price; areas (English and Arabic name, zone, an optional price of their own, on/off); the free-delivery amount and the minimum order. `delivery.zones` and `delivery.areas` in `catalog.js` are only the starting list.
- **Orders:** status goes new → confirmed → baking → out for delivery → delivered (or cancelled). Call or WhatsApp the customer from the order.
- **Promo codes:** status of each code and how many orders used it (codes themselves are set up in code, below).

Dashboard settings are saved in storage (the `settings` tab of the Google Sheet). If the dashboard says the Google Sheet script needs an update, follow the steps in [deployment](deployment.md#1-google-sheet-keeps-the-orders).

## In the code

After a change, push to `main` (Vercel redeploys) or restart the server locally.

| What | Where |
|---|---|
| Product names, photos, descriptions, new products, categories | `public/js/catalog.js` → `products`, `categories` |
| Delivery time slots, days ahead, notice for same-day orders | `public/js/catalog.js` → `delivery.slots` (`notFriday` hides a slot on Fridays), `daysAhead`, `leadHours` |
| Pickup on/off, location, hours, instructions | `public/js/catalog.js` → `delivery.pickup` |
| Payment options | `public/js/catalog.js` → `delivery.payments` |
| Promo codes | `config/promos.js` |
| WhatsApp number, phone, Instagram | `SITE` at the top of `public/js/shop/site.js` (`wa` is international format, digits only) |
| Page text and layout | `public/index.html`, `public/js/shop/pages.js` |
| Browser title, link preview text and image | top of `public/index.html`, `public/images/share.jpg` (1200 × 630) |
| Styles | `public/css/shop.css` (shop), `public/css/admin.css` (dashboard) |
| Order maths (discounts, delivery fee, totals) | `public/js/pricing.js` |

Prices are in piastres: `7500` = EGP 75. Set `"available": false` on a product to mark it sold out by default.

`public/css/tailwind.css` is a prebuilt Tailwind file with no build step in this repo, so Tailwind classes that aren't already used somewhere won't work. Add new styles to `shop.css` instead.

## Christmas

The gingerbread house home page, the lights and the four boxes show until the `lastDay` of the `christmas-boxes` category in `public/js/catalog.js` (7 January 2027, Egypt time). After that the boxes leave the menu, the server refuses them and the normal home page returns, with no change needed.

- **Last day:** change `lastDay` on the category and on each box.
- **Box prices and sold out:** in the kitchen dashboard, like any other product. The crossed-out price adds up the box's `contents` at the current menu prices.
- **Look and text:** `public/js/shop/christmas.js` and `public/css/christmas.css`.

## Promo codes

Each code in `config/promos.js` has a discount (percentage or fixed), start and end dates (Egypt dates; the end date is the last day it works), an on/off switch, an optional minimum order, a usage limit and an optional cap. `eligible` limits it to some products or categories, or leaves some out: `LOKI20` skips the Christmas boxes. To add one, copy the `LOKI20` block and give it a new `id` and `code`. To stop a code early, set `isActive: false`.

Customers type the code in the cart or at checkout. The server checks it again when the order is placed and works out the discount itself. One code per order. Free delivery counts the subtotal after the discount.

## WhatsApp

- **Order via WhatsApp** opens a chat with the order written out. It is not saved on the website.
- After a website order, the confirmation page has a **Get my confirmation on WhatsApp** button that opens a chat with the full order. Turn on a **Greeting message** in WhatsApp Business (Settings → Business tools → Greeting message) so customers get an instant reply. Fully automatic messages would need Meta's paid WhatsApp API, so it isn't used.
