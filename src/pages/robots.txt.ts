import type { APIContext } from 'astro';
import { indexingOn } from '../lib/seo';

// While PUBLIC_INDEXING is not "on", every crawler is asked to stay out (preview and staging).
export function GET({ site }: APIContext) {
  const body = indexingOn
    ? `User-agent: *\nAllow: /\n\nSitemap: ${new URL('sitemap.xml', site).href}\n`
    : `User-agent: *\nDisallow: /\n`;
  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}
