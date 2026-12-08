# Host Dreamstar on Vercel with Njalla DNS

## 1. Deploy the GitHub repository

In Vercel, open the imported `dream-star-spark` project. Use the `main` production branch, Vite framework, repository root, `bun run build`, and output directory `dist`. Deploy the commit containing root `vercel.json`; if an older deployment already exists, wait for GitHub sync and the next production deployment, or redeploy the latest commit.

Do not add a new database integration. The existing Lovable Cloud data and functions remain in use. This repository already tracks its public client environment settings; do not add private keys to GitHub or Vercel's client settings.

Before changing DNS, open the Vercel deployment URL and directly load and refresh `/`, `/products`, `/admin`, and an actual product URL. Confirm images, prices, and the admin sign-in page load. The Vercel configuration preserves static files and gives app pages an `index.html` fallback. Vercel permanent redirects use HTTP 308, preserving the permanent SEO intent of the cPanel 301 rules.

## 2. Add both domains in Vercel

Project → Settings → Domains → add `dreamstarsolution.com` and `www.dreamstarsolution.com`. Set the root domain as primary, and configure `www` to redirect to the root domain.

Vercel displays the exact DNS records required for this project. Copy those values, rather than relying on an IP or CNAME from an old guide.

## 3. Change only website DNS at Njalla

Sign in to Njalla → Domains → `dreamstarsolution.com` → DNS/manage records. Save a copy of current records first.

- For the root domain (`@`, or the root name Njalla shows), replace the old cPanel A record with Vercel's displayed A record value.
- Replace the `www` website record with a CNAME pointing to the exact target Vercel shows.
- Remove conflicting root/`www` website records, including old AAAA records if Vercel does not supply an IPv6 record.
- If Vercel requests ownership verification, add its displayed TXT record with the exact name and value.
- Leave MX, mail-related records, SPF/DKIM/DMARC TXT records, and unrelated subdomains unchanged. Keep Njalla nameservers; a nameserver switch is not necessary.

## 4. Verify before cancelling cPanel

Return to Vercel → Settings → Domains and refresh verification. DNS can take minutes to 48 hours; HTTPS is provisioned once verification succeeds.

Check `https://dreamstarsolution.com/`, `/products`, `/admin`, and a product page, including refreshes. Check `www` redirects to the root, and `/robots.txt` and `/sitemap.xml` are served as files. Existing canonical URLs already use the root domain.

For sign-in or password-reset redirect errors, add the production domain to the existing Lovable Cloud authentication redirect allowlist and use the root domain as the site URL. Do not create another backend.

Keep cPanel until the new site, admin sign-in, catalog, and payments work. Future changes on the GitHub production branch will trigger Vercel deployments. The old cPanel `.htaccess` is harmless but unused on Vercel.

## Official references

- https://vercel.com/docs/domains/working-with-domains/add-a-domain
- https://vercel.com/docs/rewrites