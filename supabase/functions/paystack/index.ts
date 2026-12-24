// VELO payments with Paystack.
// POST {action:'start', order} -> {url}   signed-in customer, own unpaid order
// POST {action:'check', reference} -> {paid}   after Paystack sends the customer back
// POST with x-paystack-signature -> Paystack's own confirmation (webhook)
// Sign-in and signatures are checked here, so the gateway check is off.
import { createClient } from 'npm:@supabase/supabase-js@2';

const SITES = ['https://newsky1.github.io/velo-chocolate/'];
const db = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, { auth: { persistSession: false } });
const KEY = () => Deno.env.get('PAYSTACK_SECRET_KEY') ?? '';

const origins = SITES.map((s) => new URL(s).origin);
const reply = (req: Request, body: unknown, status = 200) => {
  const o = req.headers.get('origin') ?? '';
  return new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json', 'vary': 'origin', 'access-control-allow-origin': origins.includes(o) ? o : origins[0], 'access-control-allow-headers': 'authorization, x-client-info, apikey, content-type', 'access-control-allow-methods': 'POST, OPTIONS' } });
};
const paystack = async (path: string, body?: unknown) => {
  const r = await fetch('https://api.paystack.co' + path, { method: body ? 'POST' : 'GET', headers: { authorization: 'Bearer ' + KEY(), 'content-type': 'application/json' }, body: body ? JSON.stringify(body) : undefined });
  return await r.json();
};
const settle = async (d: { status?: string; currency?: string; amount?: number; reference?: string }) => {
  if (d?.status !== 'success' || d.currency !== 'GHS' || !d.reference || !d.amount) return false;
  const { data, error } = await db.rpc('mark_paid', { p_ref: d.reference, p_ghs: d.amount / 100 });
  if (error) throw error;
  return data === true;
};
const same = (a: string, b: string) => { if (a.length !== b.length) return false; let n = 0; for (let i = 0; i < a.length; i++) n |= a.charCodeAt(i) ^ b.charCodeAt(i); return n === 0; };
const hmac = async (text: string) => {
  const k = await crypto.subtle.importKey('raw', new TextEncoder().encode(KEY()), { name: 'HMAC', hash: 'SHA-512' }, false, ['sign']);
  return [...new Uint8Array(await crypto.subtle.sign('HMAC', k, new TextEncoder().encode(text)))].map((x) => x.toString(16).padStart(2, '0')).join('');
};

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return reply(req, {});
  if (req.method !== 'POST') return reply(req, { error: 'Not found.' }, 404);
  try {
    if (!KEY()) return reply(req, { error: 'Online payment is not switched on yet. Please choose cash, or message us on WhatsApp.' }, 503);
    const raw = await req.text();
    const sig = req.headers.get('x-paystack-signature');
    if (sig) {
      if (!same(sig, await hmac(raw))) return reply(req, { error: 'Bad signature.' }, 401);
      const e = JSON.parse(raw);
      if (e.event === 'charge.success') await settle(e.data);
      return reply(req, { ok: true });
    }
    const token = (req.headers.get('authorization') ?? '').replace(/^Bearer /i, '');
    const { data: { user } } = await db.auth.getUser(token);
    if (!user) return reply(req, { error: 'Please sign in first.' }, 401);
    const b = JSON.parse(raw || '{}');
    if (b.action === 'start') {
      const { data: o } = await db.from('orders').select('id,code,paid,status,method,ghs_total').eq('id', String(b.order)).eq('customer_id', user.id).maybeSingle();
      if (!o || o.method !== 'paystack' || o.status === 'cancelled') return reply(req, { error: 'This order cannot be paid online.' }, 400);
      if (o.paid) return reply(req, { paid: true });
      const p = await paystack('/transaction/initialize', { email: user.email, amount: Math.round(Number(o.ghs_total) * 100), currency: 'GHS', reference: o.code + '.' + crypto.randomUUID().slice(0, 8), callback_url: SITES[0], channels: ['mobile_money', 'card'], metadata: { order_code: o.code } });
      if (!p.status) { console.error('paystack initialize', p.message); return reply(req, { error: 'Paystack could not start this payment. Please try again.' }, 502); }
      return reply(req, { url: p.data.authorization_url });
    }
    if (b.action === 'check') {
      const ref = String(b.reference ?? '');
      if (!/^VEL-[0-9A-F]{7}\.[0-9a-f]{8}$/.test(ref)) return reply(req, { error: 'Unknown payment.' }, 400);
      const { data: o } = await db.from('orders').select('id,paid').eq('code', ref.split('.')[0]).eq('customer_id', user.id).maybeSingle();
      if (!o) return reply(req, { error: 'Unknown payment.' }, 404);
      const p = o.paid ? null : await paystack('/transaction/verify/' + encodeURIComponent(ref));
      return reply(req, { order: o.id, paid: o.paid || await settle(p?.data) });
    }
    return reply(req, { error: 'Unknown request.' }, 400);
  } catch (e) {
    console.error(e);
    return reply(req, { error: 'Something went wrong with the payment. Please try again.' }, 500);
  }
});

