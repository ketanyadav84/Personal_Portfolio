// Cloudflare Worker for www.ketan-yadav.com.
// Static pages are served straight from ./dist (see wrangler.jsonc); this script
// only runs for /api/* and handles the contact form.
//
// Setup (once, in the Cloudflare dashboard → Workers → personal-portfolio → Settings → Variables and Secrets):
//   RESEND_API_KEY      (Secret)  API key from https://resend.com
//   CONTACT_TO_EMAIL    (Text)    where messages go (default set in wrangler.jsonc)
//   CONTACT_FROM_EMAIL  (Text)    optional, e.g. "Website <contact@ketan-yadav.com>" once the domain
//                                 is verified in Resend. Default uses Resend's test sender.

interface Env {
  ASSETS: { fetch: (request: Request) => Promise<Response> };
  RESEND_API_KEY?: string;
  CONTACT_TO_EMAIL?: string;
  CONTACT_FROM_EMAIL?: string;
}

const LIMITS: Record<string, number> = { name: 120, email: 200, phone: 40, subject: 200, reason: 40, message: 5000 };

function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
  });
}

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

async function handleContact(request: Request, env: Env): Promise<Response> {
  const enabled = Boolean(env.RESEND_API_KEY);

  if (request.method === 'GET') return json({ enabled });
  if (request.method !== 'POST') return json({ success: false, error: 'Method not allowed.' }, 405);
  if (!enabled) return json({ success: false, error: 'The contact form is not configured yet.' }, 503);

  // Only accept submissions from our own pages.
  const origin = request.headers.get('Origin');
  if (origin && new URL(origin).host !== new URL(request.url).host) {
    return json({ success: false, error: 'Forbidden.' }, 403);
  }

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return json({ success: false, error: 'Invalid request.' }, 400);
  }

  // Honeypot: real visitors never fill this hidden field. Pretend success to bots.
  if (typeof body.website === 'string' && body.website.trim() !== '') return json({ success: true });

  const f: Record<string, string> = {};
  for (const [key, max] of Object.entries(LIMITS)) {
    const v = typeof body[key] === 'string' ? (body[key] as string).trim() : '';
    if (v.length > max) return json({ success: false, error: `The ${key} field is too long.` }, 400);
    f[key] = v;
  }
  if (!f.name || !f.email || !f.message) {
    return json({ success: false, error: 'Name, email and message are required.' }, 400);
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email)) {
    return json({ success: false, error: 'Please provide a valid email address.' }, 400);
  }

  const to = env.CONTACT_TO_EMAIL || 'ketanyadav@gmail.com';
  const from = env.CONTACT_FROM_EMAIL || 'Website Contact Form <onboarding@resend.dev>';
  const subject = `[Website: ${f.reason || 'General'}] ${f.subject || `Message from ${f.name}`}`.replace(/[\r\n]+/g, ' ');

  const fields = [
    ['Name', f.name],
    ['Email', f.email],
    ['Phone', f.phone],
    ['Reason', f.reason],
    ['Subject', f.subject],
  ].filter(([, v]) => v);
  const rows = fields.map(([k, v]) => `<p><strong>${k}:</strong> ${escapeHtml(v)}</p>`).join('');

  const html = `<div style="font-family:sans-serif;max-width:600px">
<h2 style="color:#2563eb">New message from ketan-yadav.com</h2>${rows}
<hr/><div style="white-space:pre-wrap">${escapeHtml(f.message)}</div>
<p style="color:#6b7280;font-size:12px">Reply to this email to answer ${escapeHtml(f.name)} directly.</p></div>`;

  const text = `${fields.map(([k, v]) => `${k}: ${v}`).join('\n')}\n\n${f.message}`;

  let res: Response;
  try {
    res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ from, to: [to], reply_to: f.email, subject, html, text }),
    });
  } catch (err) {
    console.error('Resend request failed', err);
    return json({ success: false, error: 'The message could not be sent right now.' }, 502);
  }

  if (!res.ok) {
    console.error('Resend error', res.status, await res.text());
    return json({ success: false, error: 'The message could not be sent right now.' }, 502);
  }
  return json({ success: true });
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    if (url.pathname === '/api/contact') return handleContact(request, env);
    if (url.pathname.startsWith('/api/')) return json({ error: 'Not found' }, 404);
    return env.ASSETS.fetch(request);
  },
};
