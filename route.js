import { createClient } from '@supabase/supabase-js';
import { validateProduct, isUuid } from '../../../lib/validation.mjs';

const respond = (data, status = 200) => Response.json(data, { status, headers: { 'Cache-Control': 'no-store' } });
async function authenticate(request) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) return { response: respond({ error: 'Database configuration missing.' }, 503) };
  const header = request.headers.get('authorization');
  if (!header?.startsWith('Bearer ')) return { response: respond({ error: 'Please sign in.' }, 401) };
  const token = header.slice(7);
  // The caller's JWT is forwarded to Postgres so RLS applies. Never use the service role key.
  const db = createClient(url, key, { global: { headers: { Authorization: header } }, auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false } });
  const { data, error } = await db.auth.getUser(token);
  if (error || !data.user) return { response: respond({ error: 'Invalid or expired session.' }, 401) };
  return { db, user: data.user };
}
function dbError(error) {
  if (error.code === '23505') return respond({ error: 'This SKU already exists.' }, 409);
  console.error('Database request failed:', error.code);
  return respond({ error: 'Database operation failed. Check your setup.' }, 500);
}
async function handle(request, operation) {
  try {
    const ctx = await authenticate(request);
    if (ctx.response) return ctx.response;
    return await operation(ctx);
  } catch (error) {
    console.error('Inventory API failed:', error.name);
    return respond({ error: 'Unable to complete request.' }, 500);
  }
}
async function readBody(request) {
  try { return await request.json(); } catch { return null; }
}
export async function GET(request) {
  return handle(request, async ({ db }) => {
    const { data, error } = await db.from('products').select('id,name,sku,category,quantity,price,created_at').order('created_at', { ascending: false }).limit(1000);
    return error ? dbError(error) : respond({ products: data });
  });
}
export async function POST(request) {
  return handle(request, async ({ db, user }) => {
    const product = validateProduct(await readBody(request));
    if (!product) return respond({ error: 'Enter valid product details.' }, 400);
    const { data, error } = await db.from('products').insert({ ...product, user_id: user.id }).select('id,name,sku,category,quantity,price,created_at').single();
    return error ? dbError(error) : respond({ product: data }, 201);
  });
}
export async function PATCH(request) {
  return handle(request, async ({ db }) => {
    const body = await readBody(request);
    const product = validateProduct(body);
    if (!isUuid(body?.id) || !product) return respond({ error: 'Invalid product ID or details.' }, 400);
    const { data, error } = await db.from('products').update(product).eq('id', body.id).select('id').maybeSingle();
    return error ? dbError(error) : !data ? respond({ error: 'Product not found.' }, 404) : respond({ updated: true });
  });
}
export async function DELETE(request) {
  return handle(request, async ({ db }) => {
    const id = new URL(request.url).searchParams.get('id');
    if (!isUuid(id)) return respond({ error: 'Invalid product ID.' }, 400);
    const { data, error } = await db.from('products').delete().eq('id', id).select('id').maybeSingle();
    return error ? dbError(error) : !data ? respond({ error: 'Product not found.' }, 404) : respond({ deleted: true });
  });
}
