# Contact form setup

The form posts to `/api/contact`, a small Cloudflare Worker (`worker/index.ts`). It checks the Turnstile bot test, then emails the club inbox. Nothing is stored. The form stays switched off (button disabled, "email us" note shown) until the steps below are done.

## One-time setup

1. **Turnstile widget:** Cloudflare dashboard, Turnstile, Add widget. Add the preview hostname and later the real domain. Mode: Managed. Copy the **site key** into `turnstileSiteKey` in `src/data/site.ts`.
2. **Turnstile secret:** from the repo folder run `npx wrangler secret put TURNSTILE_SECRET` and paste the widget's secret key when asked. Never put it in the code or in chat.
3. **Email sending:** Cloudflare dashboard, Email Service, enable Email Sending for the club's domain (needs the domain on Cloudflare, so do this at launch). Then in `wrangler.jsonc` set `CONTACT_FROM` (an address on that domain, such as `website@yourdomain.au`) and `CONTACT_TO` (the club's shared inbox).
4. **Hostnames:** add the real domain to `ALLOWED_HOSTNAMES` in `wrangler.jsonc` (comma separated). Messages from any other hostname are rejected.
5. Deploy by merging to `main`, send a test message, and check it arrives and that Reply goes to the sender.

## Protection built in

- Turnstile checked on the server, with action and hostname matched; fails closed.
- Same-site posts only, hidden honeypot field, length and format checks.
- Line breaks stripped from the name before it reaches the email subject (blocks header injection).
- No database, no logging of message text, strict security headers.
- Only the Turnstile site (`challenges.cloudflare.com`) is allowed in the page policy, in addition to the club's own files.
