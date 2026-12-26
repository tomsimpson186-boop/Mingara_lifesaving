import type { APIContext } from 'astro';
import { getCollection } from 'astro:content';
import { allNews, upcomingEvents } from '../lib/content';

export async function GET({ site }: APIContext) {
  const fixed = ['/', '/about/', '/about/committee/', '/about/news/', '/programs/', '/events/', '/events/calendar/', '/results/', '/gallery/', '/sponsors/', '/join/', '/contact/', '/privacy/'];
  const news = await allNews();
  const entries: { path: string; lastmod?: Date }[] = [
    ...fixed.map((path) => ({ path })),
    ...(await getCollection('results')).map((r) => ({ path: `/results/${r.data.year}/` })),
    ...(await getCollection('programs')).map((p) => ({ path: `/programs/${p.id}/` })),
    ...(await upcomingEvents()).map((e) => ({ path: `/events/${e.id}/` })),
    ...news.map((n) => ({ path: `/about/news/${n.id}/`, lastmod: n.data.updated ?? n.data.date })),
  ];
  const urls = entries
    .map((e) => `  <url><loc>${new URL(e.path, site).href}</loc>${e.lastmod ? `<lastmod>${e.lastmod.toISOString().slice(0, 10)}</lastmod>` : ''}</url>`)
    .join('\n');
  return new Response(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`, {
    headers: { 'Content-Type': 'application/xml; charset=utf-8' },
  });
}
