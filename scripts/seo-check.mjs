// Zero-dependency SEO audit of the built site. Run: npm run build && npm run seo
// Errors fail the check (exit 1). Warnings are advice, e.g. placeholder text still in a title.
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';

const DIST = 'dist';
const launch = process.argv.includes('--launch'); // stricter: placeholders become errors, noindex is an error

const walk = (d) => readdirSync(d).flatMap((f) => (statSync(join(d, f)).isDirectory() ? walk(join(d, f)) : [join(d, f)]));
const files = walk(DIST).filter((f) => f.endsWith('.html'));
const pick = (html, re) => (html.match(re) || [])[1];
const decode = (s = '') => s.replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>');

const errors = [], warnings = [];
const titles = new Map(), descs = new Map();
const err = (p, m) => errors.push(`${p}: ${m}`);
const warn = (p, m) => warnings.push(`${p}: ${m}`);

for (const file of files) {
  const page = '/' + relative(DIST, file).replace(/index\.html$/, '').replace(/\.html$/, '');
  const html = readFileSync(file, 'utf8');
  const is404 = page === '/404';

  const title = decode(pick(html, /<title>([^<]*)<\/title>/));
  const desc = decode(pick(html, /<meta name="description" content="([^"]*)"/));
  const robots = pick(html, /<meta name="robots" content="([^"]*)"/) || '';
  const h1s = (html.match(/<h1[\s>]/g) || []).length;

  if (!title) err(page, 'missing <title>');
  else {
    if (title.length > 60) warn(page, `title is ${title.length} characters (aim for 60 or fewer)`);
    if (title.length < 20) warn(page, `title is only ${title.length} characters`);
    titles.set(title, [...(titles.get(title) || []), page]);
  }
  if (!desc) err(page, 'missing meta description');
  else {
    if (desc.length > 160) warn(page, `description is ${desc.length} characters (aim for 70 to 160)`);
    if (desc.length < 70) warn(page, `description is only ${desc.length} characters (aim for 70 to 160)`);
    descs.set(desc, [...(descs.get(desc) || []), page]);
  }
  if (h1s !== 1) err(page, `needs exactly one <h1>, found ${h1s}`);
  if (!/<html lang="/.test(html)) err(page, 'missing lang on <html>');
  if (!/<meta name="viewport"/.test(html)) err(page, 'missing viewport meta tag');
  if (!is404 && !/<link rel="canonical" href="https:\/\//.test(html)) err(page, 'missing absolute canonical link');
  if (!/<meta property="og:image" content="https:\/\//.test(html)) err(page, 'missing absolute og:image');
  for (const img of html.match(/<img\b[^>]*>/g) || []) if (!/\balt="/.test(img)) err(page, 'image without alt text');
  for (const m of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
    try { JSON.parse(m[1]); } catch { err(page, 'structured data is not valid JSON'); }
  }
  const noindex = /noindex/.test(robots);
  if (!is404 && noindex && launch) err(page, 'page is set to noindex (PUBLIC_INDEXING is not "on")');
  const placeholders = [title, desc].filter((t) => t && t.includes('['));
  if (placeholders.length) (launch ? err : warn)(page, 'title or description still contains [placeholder] text');
}

for (const [map, label] of [[titles, 'title'], [descs, 'description']])
  for (const [text, pages] of map) if (pages.length > 1) warn(pages.join(', '), `share the same ${label}: "${text.slice(0, 60)}"`);

for (const f of ['sitemap.xml', 'robots.txt', 'rss.xml', 'og-default.png']) {
  try { statSync(join(DIST, f)); } catch { err('/' + f, 'missing from the build'); }
}
const robotsTxt = readFileSync(join(DIST, 'robots.txt'), 'utf8');
if (launch && /Disallow: \/\s*$/m.test(robotsTxt)) err('/robots.txt', 'blocks all crawlers (PUBLIC_INDEXING is not "on")');
if (launch && !/Sitemap:/.test(robotsTxt)) err('/robots.txt', 'does not point to the sitemap');

console.log(`Checked ${files.length} pages${launch ? ' (launch mode)' : ''}.`);
if (warnings.length) console.log(`\n${warnings.length} warning(s):\n- ` + warnings.join('\n- '));
if (errors.length) { console.log(`\n${errors.length} error(s):\n- ` + errors.join('\n- ')); process.exit(1); }
console.log('\nNo errors.');
