// Cloudflare Pages Function: POST /api/contact
// Stores one email or phone number per submission in the D1 database bound as `DB`.
// Create the table with schema.sql before deploying.

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE = /^\+?[\d\s-]{8,16}$/;

function json(body, status) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
  });
}

export async function onRequestPost({ request, env }) {
  if (!env.DB) return json({ error: 'Database is not configured' }, 503);

  let payload;
  try {
    payload = await request.json();
  } catch {
    return json({ error: 'Send JSON' }, 400);
  }

  const contact = String(payload?.contact ?? '').trim().slice(0, 254);
  const kind = EMAIL.test(contact) ? 'email' : PHONE.test(contact) ? 'phone' : null;
  if (!kind) return json({ error: 'Enter an email address or a phone number' }, 400);

  const page = String(payload?.page ?? '').slice(0, 200);
  const country = request.cf?.country ?? null;
  const userAgent = (request.headers.get('User-Agent') ?? '').slice(0, 300);

  await env.DB.prepare(
    'INSERT INTO contact_requests (contact, kind, page, country, user_agent) VALUES (?1, ?2, ?3, ?4, ?5)'
  ).bind(contact, kind, page, country, userAgent).run();

  return json({ ok: true }, 201);
}

export function onRequest() {
  return json({ error: 'Method not allowed' }, 405);
}
