import type { APIContext } from 'astro';
import { allNews } from '../lib/content';
import { site } from '../data/site';

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export async function GET({ site: origin }: APIContext) {
  const news = (await allNews()).slice(0, 20);
  const items = news
    .map((n) => {
      const url = new URL(`/about/news/${n.id}/`, origin).href;
      return `    <item><title>${esc(n.data.title)}</title><link>${url}</link><guid>${url}</guid><pubDate>${n.data.date.toUTCString()}</pubDate><description>${esc(n.data.summary)}</description></item>`;
    })
    .join('\n');
  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0">\n  <channel>\n    <title>${esc(site.name)} news</title>\n    <link>${origin!.href}</link>\n    <description>News from ${esc(site.name)}</description>\n    <language>en-AU</language>\n${items}\n  </channel>\n</rss>\n`,
    { headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' } },
  );
}
