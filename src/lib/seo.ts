import { site } from '../data/site';

/** True when a value is filled in with real content (not blank and not a [placeholder]). */
export const isReal = (v?: string | null): v is string => typeof v === 'string' && v.trim() !== '' && !v.includes('[');

/** Search engines are told to ignore the site until PUBLIC_INDEXING=on is set (at launch). */
export const indexingOn = import.meta.env.PUBLIC_INDEXING === 'on';

const abs = (path: string, base: URL | string) => new URL(path, base).href;

export function clubSchema(origin: URL) {
  const a = site.addressParts;
  const hasAddress = isReal(a.street) && isReal(a.locality) && isReal(a.postcode);
  return {
    '@context': 'https://schema.org',
    '@type': 'SportsClub',
    '@id': abs('/#club', origin),
    name: site.name,
    url: origin.href,
    ...(isReal(site.description) && { description: site.description }),
    image: abs('/og-default.png', origin),
    ...(isReal(site.email) && { email: site.email }),
    ...(hasAddress && {
      address: { '@type': 'PostalAddress', streetAddress: a.street, addressLocality: a.locality, addressRegion: a.region, postalCode: a.postcode, addressCountry: a.country },
    }),
    areaServed: 'Central Coast, New South Wales, Australia',
    ...(site.social.length > 0 && { sameAs: site.social }),
  };
}

export function websiteSchema(origin: URL) {
  return { '@context': 'https://schema.org', '@type': 'WebSite', '@id': abs('/#website', origin), url: origin.href, name: site.name, inLanguage: 'en-AU', publisher: { '@id': abs('/#club', origin) } };
}

export function breadcrumbSchema(crumbs: { label: string; href: string }[], current: string, origin: URL, currentPath: string) {
  const items = [{ label: 'Home', href: '/' }, ...crumbs, { label: current, href: currentPath }];
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((c, i) => ({ '@type': 'ListItem', position: i + 1, name: c.label, item: abs(c.href, origin) })),
  };
}
