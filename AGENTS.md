## Deployment
- The cPanel configuration must select `index.html` as the default document and route the root directly to it, so leftover PHP entry points cannot take over the static app homepage.
- Keep Vercel hosting configuration in root `vercel.json`, with Vite output, SPA fallback, legacy redirects, and security headers; Vercel does not process cPanel `.htaccess`.