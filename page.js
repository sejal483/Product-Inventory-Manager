'use client';

import { useEffect, useState, useRef } from 'react';
import { createBrowserClient } from '../lib/supabase';

const empty = { name: '', sku: '', category: '', quantity: '', price: '' };
const money = value => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 2 }).format(value);

export default function Home() {
  const client = useRef(null);
  const [ready, setReady] = useState(false);
  const [configured, setConfigured] = useState(true);
  const [session, setSession] = useState(null);
  const [products, setProducts] = useState([]);
  const [form, setForm] = useState(empty);
  const [editId, setEditId] = useState(null);
  const [query, setQuery] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const userId = session?.user.id;

  useEffect(() => {
    let db;
    try { db = client.current = createBrowserClient(); } catch { db = null; }
    if (!db) { setConfigured(false); setReady(true); return; }
    const { data: { subscription } } = db.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
      setReady(true);
    });
    return () => subscription.unsubscribe();
  }, []);

  async function api(method = 'GET', payload, id, signal) {
    const { data: { session: active } } = await client.current.auth.getSession();
    if (!active) throw new Error('Sign in again to continue.');
    const response = await fetch('/api/products' + (id ? '?id=' + encodeURIComponent(id) : ''), {
      method, signal, headers: { Authorization: 'Bearer ' + active.access_token, 'Content-Type': 'application/json' },
      ...(payload ? { body: JSON.stringify(payload) } : {})
    });
    const result = await response.json();
    if (!response.ok) throw new Error(result.error || 'Request failed.');
    return result;
  }

  useEffect(() => {
    setProducts([]); setForm(empty); setEditId(null); setQuery(''); setNotice(''); setError('');
    if (!userId) return;
    const controller = new AbortController();
    setLoading(true);
    api('GET', undefined, undefined, controller.signal)
      .then(result => { if (!controller.signal.aborted) setProducts(result.products); })
      .catch(err => { if (!controller.signal.aborted) setError(err.message); })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [userId]);

  async function login(event) {
    event.preventDefault(); setBusy(true); setError('');
    try {
      const { error: authError } = await client.current.auth.signInWithPassword({ email, password });
      if (authError) throw authError;
      setPassword('');
    } catch (err) { setError(err.message); } finally { setBusy(false); }
  }
  async function logout() {
    setBusy(true); setError('');
    const { error: authError } = await client.current.auth.signOut();
    if (authError) setError(authError.message);
    setBusy(false);
  }
  async function refresh() {
    const result = await api();
    setProducts(result.products);
  }
  async function save(event) {
    event.preventDefault(); setBusy(true); setError(''); setNotice('');
    try {
      const data = { ...form, quantity: Number(form.quantity), price: Number(form.price) };
      await api(editId ? 'PATCH' : 'POST', editId ? { ...data, id: editId } : data);
      setForm(empty); setEditId(null); setNotice(editId ? 'Product updated.' : 'Product added.');
      await refresh();
    } catch (err) { setError(err.message); } finally { setBusy(false); }
  }
  function edit(product) {
    setForm({ name: product.name, sku: product.sku, category: product.category, quantity: String(product.quantity), price: String(product.price) });
    setEditId(product.id); setError(''); setNotice('');
    document.getElementById('editor')?.scrollIntoView({ behavior: 'smooth' });
  }
  async function remove(product) {
    if (!window.confirm('Delete ' + product.name + '?')) return;
    setBusy(true); setError(''); setNotice('');
    try {
      await api('DELETE', undefined, product.id);
      if (editId === product.id) { setEditId(null); setForm(empty); }
      setNotice('Product deleted.'); await refresh();
    } catch (err) { setError(err.message); } finally { setBusy(false); }
  }
  const visible = products.filter(p => [p.name, p.sku, p.category].some(v => v.toLowerCase().includes(query.toLowerCase().trim())));

  return <>
    <header><a href="/" className="brand"><span className="mark">S</span> stockroom</a>{session && <div className="account"><span>{session.user.email}</span><button className="secondary" disabled={busy} onClick={logout}>Sign out</button></div>}</header>
    {!ready ? <main className="center">Loading workspace…</main> : !configured ? <main className="center"><section className="panel signin"><h1>Connect your database</h1><p>Copy <code>.env.example</code> to <code>.env.local</code>, enter your Supabase URL and publishable key, then restart the development server. Follow README.md.</p></section></main> : !session ? <main className="center"><section className="panel signin"><h1>Welcome to Stockroom</h1><p>Sign in to manage your inventory. Create your test account in Supabase Authentication first.</p><form onSubmit={login}><label>Email<input type="email" required value={email} onChange={e => setEmail(e.target.value)} autoComplete="email"/></label><label>Password<input type="password" required value={password} onChange={e => setPassword(e.target.value)} autoComplete="current-password"/></label>{error && <p role="alert" className="error">{error}</p>}<button disabled={busy}>{busy ? 'Signing in…' : 'Sign in'}</button></form></section></main> :
    <main className="dashboard">
      <div className="heading"><div><h1>Inventory overview</h1><p>Track products, stock levels and inventory value.</p></div><span className="subtle">My workspace</span></div>
      <section className="metrics" aria-label="Inventory statistics">
        <div className="panel metric"><span>Products</span><strong>{products.length}</strong></div>
        <div className="panel metric"><span>Units in stock</span><strong>{products.reduce((s,p) => s+p.quantity,0)}</strong></div>
        <div className="panel metric"><span>Low stock (≤ 5)</span><strong>{products.filter(p=>p.quantity<=5).length}</strong></div>
        <div className="panel metric"><span>Inventory value</span><strong>{money(products.reduce((s,p)=>s+p.quantity*Number(p.price),0))}</strong></div>
      </section>
      {error && <p className="error" role="alert">{error}</p>}{notice && <p className="success" role="status">{notice}</p>}
      <div className="workspace">
        <section className="panel catalog"><div className="table-head"><div><h2>Products</h2><p>{visible.length} of {products.length} items</p></div><input aria-label="Search products" placeholder="Search name, SKU, category" value={query} onChange={e=>setQuery(e.target.value)}/></div>
        <div className="table-scroll"><table><thead><tr><th>Product / SKU</th><th>Category</th><th>Stock</th><th>Price</th><th>Actions</th></tr></thead><tbody>
        {visible.map(p=><tr key={p.id}><td><strong>{p.name}</strong><small>{p.sku}</small></td><td>{p.category}</td><td><span className={p.quantity<=5?'low':'in-stock'}>{p.quantity}</span></td><td>{money(p.price)}</td><td><div className="actions"><button className="secondary small" disabled={busy} onClick={()=>edit(p)}>Edit</button><button className="danger small" disabled={busy} onClick={()=>remove(p)}>Delete</button></div></td></tr>)}
        </tbody></table>{!visible.length && <div className="empty">{loading?'Loading products…':query?'No matching products.':'No products yet. Add your first product using the form.'}</div>}</div></section>
        <section className="panel editor" id="editor"><h2>{editId?'Edit product':'Add product'}</h2><p>Enter the product and stock details.</p><form onSubmit={save}>
        {[['name','Product name',100],['sku','SKU',40],['category','Category',60]].map(([key,label,max])=><label key={key}>{label}<input required maxLength={max} value={form[key]} onChange={e=>setForm({...form,[key]:e.target.value})}/></label>)}
        <label>Quantity<input type="number" min="0" max="1000000" step="1" required value={form.quantity} onChange={e=>setForm({...form,quantity:e.target.value})}/></label>
        <label>Unit price (₹)<input type="number" min="0" max="10000000" step="0.01" required value={form.price} onChange={e=>setForm({...form,price:e.target.value})}/></label>
        <button disabled={busy || loading}>{busy?'Please wait…':editId?'Save changes':'Add product'}</button>{editId&&<button className="secondary" type="button" disabled={busy} onClick={()=>{setEditId(null);setForm(empty);}}>Cancel edit</button>}</form></section>
      </div>
    </main>}
  </>;
}
