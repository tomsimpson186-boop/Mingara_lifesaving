import type { APIContext } from 'astro';
import { getCollection } from 'astro:content';
import { allNews, upcomingEvents } from '../lib/content';

export async function GET({ site }: APIContext) {
  const fixed = ['/', '/about/', '/about/committee/', '/about/news/', '/programs/', '/events/', '/gallery/', '/sponsors/', '/join/', '/contact/', '/privacy/'];
  const dynamic = [
    ...(await getCollection('programs')).map((p) => `/programs/${p.id}/`),
    ...(await upcomingEvents()).map((e) => `/events/${e.id}/`),
    ...(await allNews()).map((n) => `/about/news/${n.id}/`),
  ];
  const urls = [...fixed, ...dynamic].map((p) => `  <url><loc>${new URL(p, site).href}</loc></url>`).join('\n');
  return new Response(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`, {
    headers: { 'Content-Type': 'application/xml' },
  });
}
