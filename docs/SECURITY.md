# Security checklist: Mingara Lifesaving site

The site is static: no database, no logins, no plugins, and it collects no member data. Most risk sits in the accounts that can change it. Tick each item and record the date.

## Accounts (do these first)

- [ ] GitHub: two-factor authentication on, using a passkey where possible.
- [ ] Cloudflare: two-factor authentication on, and a second owner or recovery contact set.
- [ ] Domain registrar: two-factor authentication on.
- [ ] Everyone with access uses their own login. No shared passwords.

## Repository

- [ ] Repository is **private** before real content goes in (Settings, General, Danger Zone, Change visibility).
- [ ] `main` is protected: changes arrive by pull request only, no force pushes, no deleting the branch. Applied automatically at the time of writing; re-check under Settings, Branches.
- [ ] Volunteers get the lowest role they need (Write for content editors, never Admin). Review the list every season and remove people who have left.
- [ ] Secrets (API keys, form tokens) live in Cloudflare or GitHub secrets, never in the code.

## Cloudflare

- [ ] The preview stays behind Cloudflare Access until launch.
- [ ] At launch: HTTPS always on, HSTS stays on (set in `public/_headers`), and automatic HTTPS rewrites on.
- [ ] Previous deployments are kept, so a bad release can be rolled back from the Cloudflare dashboard.

- [ ] The nightly-rebuild secret `CF_DEPLOY_HOOK_URL` is stored only in GitHub secrets. Anyone with that URL can trigger a build, so regenerate it if it leaks.

## Domain (at launch)

- [ ] Registrar lock on.
- [ ] DNSSEC on.
- [ ] Auto-renew on, with a payment card that will not expire soon.

## Already built into the site

- Content Security Policy that blocks injected scripts and third-party content, plus HSTS, no-sniff, no framing and a strict referrer policy (`public/_headers`).
- No inline scripts or styles, no trackers, no cookies.
- Join links out to the official sign-up system, so no member details are held here.
- Contact form is off until a form service and Cloudflare Turnstile bot check are added.

## Rules for the committee

- Never put member names, phone numbers, health or child details in the repository, news or gallery.
- Only publish photos of people who have given consent for marketing use.
- If an account may be compromised: change the password, revoke sessions, remove the person from GitHub and Cloudflare, then tell the committee.
