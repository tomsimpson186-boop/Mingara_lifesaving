# Mingara Lifesaving website

Static website built with [Astro](https://astro.build). No database, no plugins, no logins on the site itself.

## Commands

| Command | What it does |
| --- | --- |
| `npm install` | Install dependencies (use `npm ci` for exact versions) |
| `npm run dev` | Local preview at http://localhost:4321 |
| `npm run build` | Build the site into `dist/` |

## Where things live

- `src/data/site.ts` – club name, contact details, alert banner, join link, menu
- `src/content/` – events, news, programs, sponsors, committee, gallery (one file each)
- `src/styles/global.css` – design tokens (colours, type scale, spacing)
- `public/_headers` – security headers for Cloudflare Pages

Anything in `[square brackets]` is placeholder text to replace.

## Content rules built in

- Past events disappear automatically.
- News older than 30 days drops off the home page (it stays in the News library). The site must be rebuilt regularly for this to take effect.
- No member data is collected on the site. Joining links out to the official system.
