// Opens the scrambled files of this page with the key that the password unlocked. Without the key it does nothing.
const ROOT = new URL('./', self.location).href, CHUNK = 262144, SEAL = 28; // each piece: 12 bytes nonce, data, 16 bytes tag
const db = () => new Promise((ok, no) => { const r = indexedDB.open('stag-lock', 1); r.onupgradeneeded = () => r.result.createObjectStore('k'); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
const store = async (mode, f) => { const d = await db(); try { return await new Promise((ok, no) => { const q = f(d.transaction('k', mode).objectStore('k')); q.onsuccess = () => ok(q.result); q.onerror = () => no(q.error); }); } finally { d.close(); } };
let key = null, list = null, asking = null;
// The key lies in the browser as plain bytes: Safari's worker cannot read a key object that the page has stored. Older devices still hold an object.
const asKey = v => v instanceof CryptoKey ? v : v ? crypto.subtle.importKey('raw', v, 'AES-GCM', false, ['decrypt']) : null;
const getKey = async () => key || (key = await store('readonly', s => s.get('key')).then(asKey).catch(() => null) || null);
const open = (k, buf, name, i) => crypto.subtle.decrypt({ name: 'AES-GCM', iv: new Uint8Array(buf, 0, 12), additionalData: new TextEncoder().encode(name + ':' + i) }, k, new Uint8Array(buf, 12));
const getList = (k, again) => { if (list && !again) return Promise.resolve(list); return asking || (asking = (async () => { try {
  const r = await fetch(ROOT + 'list', { cache: 'no-store' }); if (!r.ok) throw Error('list ' + r.status); const b = await r.arrayBuffer(); let t;
  try { t = await open(k, b, 'list', 0); } catch (e) { key = list = null; await store('readwrite', s => s.delete('key')); throw Error('locked'); } // the password was changed
  return list = JSON.parse(new TextDecoder().decode(t));
} finally { asking = null; } })()); };
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
// The page asks before it reloads: can the worker open the game? The answer is 'ok', or the reason why not.
self.addEventListener('message', e => { const say = t => { if (e.ports[0]) e.ports[0].postMessage(t); }; if (e.data !== 'key' && !(e.data && e.data.raw)) return;
  e.waitUntil((async () => { key = list = null; try { if (e.data.raw) key = await asKey(e.data.raw); if (!await getKey()) return say('no key'); await getList(key, true); say('ok'); } catch (x) { say(x.message === 'locked' ? 'locked' : 'list: ' + x.message); } })()); });
const OWN = /^(sw\.js|lock\.json|list|f\/.*)$/;
self.addEventListener('fetch', e => { const q = e.request; if (q.method !== 'GET' || !q.url.startsWith(ROOT)) return; const p = decodeURIComponent(new URL(q.url).pathname.slice(new URL(ROOT).pathname.length)); if (OWN.test(p)) return; e.respondWith(serve(q, p || 'index.html')); });
async function serve(q, p) {
  const k = await getKey(); if (!k) return fetch(q);
  let L; const page = q.mode === 'navigate' || p === 'index.html';
  try { L = await getList(k, page || p === 'version.txt'); } catch (e) { if (e.message === 'locked') return fetch(q); if (!list) return page ? fetch(q) : Response.error(); L = list; }
  let r = await give(k, L, q, p); if (r) return r;
  L = await getList(k, true).catch(() => null); r = L && await give(k, L, q, p); return r || new Response('', { status: 404 });
}
async function give(k, L, q, p) {
  const f = L.files[p]; if (!f) return null; const [name, size, type] = f, n = Math.max(1, Math.ceil(size / CHUNK));
  const piece = async i => { const a = i * (CHUNK + SEAL), z = Math.min(a + CHUNK + SEAL, size + n * SEAL) - 1, r = await fetch(ROOT + 'f/' + name, n > 1 ? { headers: { range: `bytes=${a}-${z}` } } : {}); if (!r.ok) throw Error('piece ' + r.status);
    let b = await r.arrayBuffer(); if (r.status === 200 && n > 1) b = b.slice(a, z + 1); return new Uint8Array(await open(k, b, name, i)); };
  const head = { 'content-type': type, 'accept-ranges': 'bytes', 'cache-control': 'no-cache' }, m = /^bytes=(\d*)-(\d*)$/.exec(q.headers.get('range') || '');
  try {
    if (n > 1 && (m || /^video/.test(type))) { // films: only the pieces that are asked for
      let a = 0, z = size - 1; if (m) { if (m[1]) { a = +m[1]; if (m[2]) z = Math.min(z, +m[2]); } else a = Math.max(0, size - m[2]); }
      if (a > z) return new Response('', { status: 416, headers: { 'content-range': `bytes */${size}` } });
      let i = Math.floor(a / CHUNK); const last = Math.floor(z / CHUNK), cut = (b, i) => b.subarray(Math.max(0, a - i * CHUNK), Math.min(b.length, z + 1 - i * CHUNK)), first = cut(await piece(i), i);
      head['content-length'] = String(z - a + 1); if (m) head['content-range'] = `bytes ${a}-${z}/${size}`;
      const body = i === last ? first : new ReadableStream({ start(c) { c.enqueue(first); i++; }, async pull(c) { try { c.enqueue(cut(await piece(i), i)); if (i++ === last) c.close(); } catch (e) { c.error(e); } } }, { highWaterMark: 1 });
      return new Response(body, { status: m ? 206 : 200, headers: head });
    }
    const r = await fetch(ROOT + 'f/' + name); if (!r.ok) return null; const b = await r.arrayBuffer(), out = new Uint8Array(size);
    await Promise.all(Array.from({ length: n }, async (_, i) => out.set(new Uint8Array(await open(k, b.slice(i * (CHUNK + SEAL), (i + 1) * (CHUNK + SEAL)), name, i)), i * CHUNK)));
    head['content-length'] = String(size); return new Response(out, { headers: head });
  } catch (e) { return null; }
}
