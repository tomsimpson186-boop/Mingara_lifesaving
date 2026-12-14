// Contact form handler. Static pages are served by Cloudflare assets; only POST /api/contact runs this code.
// Flow: browser form -> here -> Turnstile check -> email to the club inbox -> redirect to a static thank-you page.
// Nothing is stored. Message text is only passed to the email service.

interface Env {
  ASSETS: { fetch(request: Request): Promise<Response> };
  EMAIL: {
    send(message: { to: string; from: string | { email: string; name: string }; replyTo?: string; subject: string; text: string }): Promise<unknown>;
  };
  TURNSTILE_SECRET?: string;
  CONTACT_TO: string;
  CONTACT_FROM: string;
  ALLOWED_HOSTNAMES: string;
}

const isReal = (v: string | undefined) => !!v && v.trim() !== '' && !v.includes('[');
const oneLine = (s: string) => s.replace(/[\r\n\t]+/g, ' ').trim();
const EMAIL_RE = /^[^\s@<>"]+@[^\s@<>"]+\.[^\s@<>"]+$/;

const go = (url: URL, path: string) => Response.redirect(new URL(path, url).href, 303);

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    if (url.pathname !== '/api/contact') return env.ASSETS.fetch(request);
    if (request.method !== 'POST') return new Response('Method not allowed', { status: 405, headers: { Allow: 'POST' } });

    // Same-site posts only.
    const origin = request.headers.get('Origin');
    if (!origin || new URL(origin).host !== url.host) return new Response('Forbidden', { status: 403 });

    let form: FormData;
    try {
      form = await request.formData();
    } catch {
      return go(url, '/contact/problem/');
    }

    // Honeypot: real people never fill this in. Pretend it worked so bots learn nothing.
    if (String(form.get('website') ?? '').trim() !== '') return go(url, '/contact/thanks/');

    const name = oneLine(String(form.get('name') ?? ''));
    const email = oneLine(String(form.get('email') ?? ''));
    const message = String(form.get('message') ?? '').trim();
    if (name.length < 1 || name.length > 100 || email.length > 254 || !EMAIL_RE.test(email) || message.length < 5 || message.length > 4000) {
      return go(url, '/contact/problem/');
    }

    if (!env.TURNSTILE_SECRET || !isReal(env.CONTACT_TO) || !isReal(env.CONTACT_FROM)) return go(url, '/contact/problem/');

    // Bot check, done here and never in the browser. Fail closed.
    const token = String(form.get('cf-turnstile-response') ?? '');
    if (!token || token.length > 2048) return go(url, '/contact/problem/');
    let verdict: { success?: boolean; action?: string; hostname?: string };
    try {
      const r = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        signal: AbortSignal.timeout(10_000),
        body: new URLSearchParams({ secret: env.TURNSTILE_SECRET, response: token, remoteip: request.headers.get('CF-Connecting-IP') ?? '' }),
      });
      if (!r.ok) throw new Error(`siteverify ${r.status}`);
      verdict = await r.json();
    } catch {
      return go(url, '/contact/problem/');
    }
    const hosts = env.ALLOWED_HOSTNAMES.split(',').map((h) => h.trim()).filter(Boolean);
    if (!verdict.success || verdict.action !== 'contact' || !verdict.hostname || !hosts.includes(verdict.hostname)) {
      return go(url, '/contact/problem/');
    }

    try {
      await env.EMAIL.send({
        to: env.CONTACT_TO,
        from: { email: env.CONTACT_FROM, name: 'Mingara Lifesaving website' },
        replyTo: email,
        subject: `Website message from ${name}`.slice(0, 120),
        text: `From: ${name} <${email}>\n\n${message}\n\n---\nSent from the contact form on ${url.host}.`,
      });
    } catch {
      return go(url, '/contact/problem/');
    }
    return go(url, '/contact/thanks/');
  },
};
