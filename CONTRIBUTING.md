# Working on Loki's Cookies

1. Create a branch from `main`: `git switch -c short-description`.
2. Run the site with `npm run dev` (it restarts when server files change). See [docs/setup.md](docs/setup.md).
3. Before pushing, run `npm run check` and `npm test`.
4. Open a pull request into `main`. Merging it puts the change on the live site.

## House rules

- **No dependencies.** The server uses only Node's built-in modules, and the website has no build step.
- **The server decides prices.** Anything about money goes in `public/js/pricing.js` or `src/services/`, never only in the page.
- **Shop scripts load in order.** A new file in `public/js/shop/` needs a `<script>` tag in `public/index.html`, above `main.js`.
- **No secrets or customer data in git.** Settings go in `.env`, and orders stay in `data/` or the Google Sheet. Both `.env` and `data/` are ignored.
- **Update the guides** in `docs/` when you move or rename something they mention.
