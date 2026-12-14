// Site-wide settings. Volunteers edit alert banner and contact details here (or via the editor later).
// Anything in [square brackets] is a placeholder to replace with real club details.

export const site = {
  name: 'Mingara Lifesaving',
  shortName: 'Mingara',
  tagline: '[Club headline goes here]',
  description:
    '[One or two sentences on what the club does and who it is for.] Mingara Lifesaving is connected with Surf Life Saving Central Coast.',
  email: '[club email]',
  address: '[Club address]',
  // Structured address for search engines. Fill all four to enable it; leave blank until real.
  addressParts: { street: '', locality: '', region: 'NSW', postcode: '', country: 'AU' },
  // Official social profiles (full URLs). Used as `sameAs` in search data once filled in.
  social: [] as string[],
  slsUrl: 'https://www.surflifesaving.com.au/',
  // Official sign-up / membership system. Replace with the real link when confirmed.
  joinUrl: '/contact/',
  // Where the contact form posts to (leave empty until a form service is chosen).
  formEndpoint: '/api/contact',
  // Public Turnstile site key (safe to publish). Create the widget in Cloudflare, then paste the key here.
  turnstileSiteKey: '',
  alert: {
    enabled: true,
    message: 'Alert banner: cancellations and weather notices appear here.',
  },
  // News older than this many days drops off the home page (it stays in the News library).
  newsHighlightDays: 30,
};

export const nav = [
  {
    label: 'About',
    href: '/about/',
    children: [
      { label: 'Our club', href: '/about/' },
      { label: 'Committee', href: '/about/committee/' },
      { label: 'News library', href: '/about/news/' },
    ],
  },
  { label: 'Programs', href: '/programs/' },
  { label: 'Events', href: '/events/' },
  { label: 'Gallery', href: '/gallery/' },
  { label: 'Sponsors', href: '/sponsors/' },
  { label: 'Contact', href: '/contact/' },
];
