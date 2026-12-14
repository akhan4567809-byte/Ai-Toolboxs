# Free AI Tools

Static site (HTML/CSS/JS) + one Cloudflare Pages Function (`functions/api/generate.js`) using Workers AI.

## Deploy on Cloudflare Pages (free)
1. Put this folder in a GitHub repo.
2. Cloudflare dashboard > Workers & Pages > Create > Pages > Connect to Git > pick the repo.
3. Build command: leave empty. Output directory: `/` (the root). Deploy.
4. Pages project > Settings > Bindings > Add > Workers AI. Variable name: `AI`. Save, then redeploy.
5. Open your `*.pages.dev` URL and test a tool.

No-Git option: Create > Pages > Upload assets. Direct upload with functions needs Wrangler:
`npx wrangler pages deploy .`

## Run locally
`npx wrangler pages dev . --ai AI`

## Before going live
- Set `CONTACT_EMAIL` and `SITE_NAME` in `js/app.js`.
- Review the Privacy Policy and Terms.
- Add a Cloudflare rate-limiting rule for `/api/generate` (Security > WAF) to prevent abuse.
