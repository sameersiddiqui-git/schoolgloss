// Design-consistency + content scan over every page (desktop 1440 + phone 390).
// Collects: headings (font/size per level), buttons (height/radius/font), pills, section paddings, colours outside the
// palette, fonts outside the 4 families, images without alt / broken / upscaled, placeholder text, empty or "#" links,
// meta (title/description/og/canonical/favicon/lang), duplicate ids, heading-order skips, small text on phone.
//   python -m http.server 5630 --bind 127.0.0.1   then   node _tools/consist.mjs  ->  _shots/consist.json
import { spawn } from 'node:child_process'; import { mkdtempSync, readdirSync, writeFileSync, mkdirSync } from 'node:fs';
import { tmpdir } from 'node:os'; import { join } from 'node:path';
const pages = readdirSync('.').filter(f => f.endsWith('.html'));
mkdirSync('_shots', { recursive: true });
const chrome = spawn('C:/Program Files/Google/Chrome/Application/chrome.exe', ['--headless=new', '--remote-debugging-port=9400', `--user-data-dir=${mkdtempSync(join(tmpdir(), 'sgcons-'))}`, '--hide-scrollbars', 'about:blank'], { stdio: 'ignore' });
const sleep = ms => new Promise(r => setTimeout(r, ms)); let ws, id = 0; const pend = new Map(); let errs = [];
for (let i = 0; i < 40; i++) { try { const t = await (await fetch('http://127.0.0.1:9400/json')).json(); const p = t.find(x => x.type === 'page'); if (p) { ws = new WebSocket(p.webSocketDebuggerUrl); break; } } catch {} await sleep(250); }
await new Promise(r => ws.onopen = r);
ws.onmessage = m => { const d = JSON.parse(m.data);
  if (d.method === 'Runtime.exceptionThrown') errs.push('JS: ' + d.params.exceptionDetails.exception?.description?.split('\n')[0]);
  if (d.method === 'Runtime.consoleAPICalled' && ['error', 'warning'].includes(d.params.type)) errs.push('console.' + d.params.type + ': ' + d.params.args.map(a => a.value || a.description).join(' '));
  if (d.method === 'Network.loadingFailed' && !d.params.canceled) errs.push('net fail: ' + d.params.errorText);
  if (d.method === 'Network.responseReceived' && d.params.response.status >= 400) errs.push('HTTP ' + d.params.response.status + ' ' + d.params.response.url);
  if (d.id && pend.has(d.id)) { pend.get(d.id)(d); pend.delete(d.id); } };
const send = (method, params = {}) => new Promise(r => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
const ev = async e => { const r = await send('Runtime.evaluate', { expression: e, returnByValue: true, awaitPromise: true }); if (r.result?.exceptionDetails) return { evalError: r.result.exceptionDetails.exception?.description }; return r.result?.result?.value; };
await send('Runtime.enable'); await send('Network.enable');

const SCAN = String.raw`(async () => {
  const PALETTE = ['#170038','#6900ff','#ff00cf','#853dda','#ffffff','#000000','#f6f0ff','#eadbff','#d2b2ff','#4300a3','#f6dbff','#ebb2ff','#bd00ff',
    '#fff0fc','#ffdbf8','#ffb2f1','#ff80e7','#a30084'];
  const hex = c => { const m = c.match(/rgba?\(([^)]+)\)/); if (!m) return null; const p = m[1].split(',').map(s => parseFloat(s)); if (p.length > 3 && p[3] === 0) return null;
    return '#' + p.slice(0, 3).map(v => Math.round(v).toString(16).padStart(2, '0')).join(''); };
  const vis = el => { const r = el.getBoundingClientRect(); const s = getComputedStyle(el); return r.width > 0 && r.height > 0 && s.visibility !== 'hidden' && s.display !== 'none' && +s.opacity > 0.05; };
  const out = { vw: innerWidth };
  const d = document;
  out.meta = { title: d.title, desc: d.querySelector('meta[name=description]')?.content || null, og: !!d.querySelector('meta[property="og:title"]'),
    ogImage: d.querySelector('meta[property="og:image"]')?.content || null, canonical: !!d.querySelector('link[rel=canonical]'),
    icon: !!d.querySelector('link[rel~=icon]'), lang: d.documentElement.lang, viewport: !!d.querySelector('meta[name=viewport]'), h1: d.querySelectorAll('h1').length };
  // headings
  out.heads = [...d.querySelectorAll('h1,h2,h3')].filter(vis).map(h => { const s = getComputedStyle(h);
    return { tag: h.tagName, sec: h.closest('section,footer,header,nav')?.className.split(' ')[0] || '', t: h.textContent.trim().replace(/\s+/g, ' ').slice(0, 50),
      font: s.fontFamily.split(',')[0].replace(/"/g, ''), size: s.fontSize, lh: s.lineHeight, w: s.fontWeight, st: s.fontStyle, color: hex(s.color) }; });
  // heading level skips
  let prev = 0; out.skips = [];
  [...d.querySelectorAll('h1,h2,h3,h4,h5,h6')].forEach(h => { const l = +h.tagName[1]; if (prev && l > prev + 1) out.skips.push(h.tagName + ' after H' + prev + ': ' + h.textContent.trim().slice(0, 40)); prev = l; });
  // buttons
  out.btns = [...d.querySelectorAll('.btn, button, [class*="__btn"], [class*="__cta"], [class*="__add"]')].filter(vis).map(b => { const s = getComputedStyle(b); const r = b.getBoundingClientRect();
    return { cls: b.className.toString().split(' ').slice(0, 2).join('.'), t: (b.textContent || b.getAttribute('aria-label') || '').trim().replace(/\s+/g, ' ').slice(0, 28),
      h: Math.round(r.height), w: Math.round(r.width), rad: s.borderRadius, font: s.fontFamily.split(',')[0].replace(/"/g, '') + ' ' + s.fontWeight + ' ' + s.fontSize, bg: hex(s.backgroundColor), fg: hex(s.color) }; });
  // pills / eyebrows
  out.pills = [...d.querySelectorAll('.pill, [class*="eyebrow"], [class*="__kicker"]')].filter(vis).map(p => { const s = getComputedStyle(p); const r = p.getBoundingClientRect();
    return { cls: p.className.toString().split(' ').slice(0, 2).join('.'), t: p.textContent.trim().slice(0, 24), h: Math.round(r.height), font: s.fontWeight + ' ' + s.fontSize + ' ' + s.letterSpacing + ' ' + s.textTransform, bg: hex(s.backgroundColor), fg: hex(s.color) }; });
  // sections: vertical padding + background
  out.secs = [...d.querySelectorAll('main > section, body > section, section.sec, section[class^="s-"], section[class*="p-hero"], footer')].filter(vis).map(s => { const c = getComputedStyle(s); const r = s.getBoundingClientRect();
    return { cls: s.className.split(' ').slice(0, 2).join('.'), h: Math.round(r.height), pt: c.paddingTop, pb: c.paddingBottom, bg: hex(c.backgroundColor) }; });
  // colours + fonts in use
  const cols = {}, fonts = {}; const small = [];
  for (const el of d.querySelectorAll('body *')) { if (!vis(el)) continue; const s = getComputedStyle(el);
    const hasText = [...el.childNodes].some(n => n.nodeType === 3 && n.textContent.trim());
    if (hasText) { const c = hex(s.color); if (c) cols[c] = (cols[c] || 0) + 1; const f = s.fontFamily.split(',')[0].replace(/"/g, ''); fonts[f] = (fonts[f] || 0) + 1;
      if (parseFloat(s.fontSize) < 12 && !el.closest('[aria-hidden="true"]')) small.push(el.className.toString().split(' ')[0] + ' ' + s.fontSize + ' "' + el.textContent.trim().slice(0, 20) + '"'); }
    const b = hex(s.backgroundColor); if (b) cols['bg' + b] = (cols['bg' + b] || 0) + 1; }
  out.offPalette = Object.entries(cols).filter(([c]) => !PALETTE.includes(c.replace('bg', ''))).map(([c, n]) => c + ' x' + n);
  out.fonts = fonts; out.small = [...new Set(small)].slice(0, 15);
  // images
  const imgs = [...d.querySelectorAll('img')];
  for (const i of imgs) { i.loading = 'eager'; }
  await Promise.all(imgs.map(i => i.complete ? 0 : new Promise(r => { i.onload = i.onerror = r; setTimeout(r, 4000); })));
  out.imgs = { total: imgs.length,
    noAlt: imgs.filter(i => !i.hasAttribute('alt')).map(i => i.src.split('/').slice(-2).join('/')),
    broken: imgs.filter(i => i.complete && i.naturalWidth === 0).map(i => i.src.split('/').slice(-2).join('/')),
    upscaled: imgs.filter(i => vis(i) && i.naturalWidth && !/\.svg/.test(i.src) && i.getBoundingClientRect().width * devicePixelRatio > i.naturalWidth * 1.35 && i.getBoundingClientRect().width > 120)
      .map(i => i.src.split('/').slice(-2).join('/').split('?')[0] + ' shown ' + Math.round(i.getBoundingClientRect().width) + ' / natural ' + i.naturalWidth),
    noDims: imgs.filter(i => !i.getAttribute('width') || !i.getAttribute('height')).map(i => i.src.split('/').pop().split('?')[0]) };
  // links
  out.links = { hash: [...d.querySelectorAll('a[href="#"], a[href=""], a:not([href])')].filter(vis).map(a => a.className + ' "' + a.textContent.trim().slice(0, 24) + '"'),
    ext: [...d.querySelectorAll('a[target=_blank]')].filter(a => !/noopener/.test(a.rel)).map(a => a.href),
    mail: [...new Set([...d.querySelectorAll('a[href^="mailto:"]')].map(a => a.href))],
    noName: [...d.querySelectorAll('a,button')].filter(vis).filter(a => !(a.textContent.trim() || a.getAttribute('aria-label') || a.querySelector('img[alt]:not([alt=""])'))).map(a => a.tagName + '.' + a.className.toString().split(' ')[0]) };
  // placeholders / todo text visible to visitors
  const txt = d.body.innerText;
  out.placeholders = [...new Set((txt.match(/[^\n]{0,40}(\[[^\]]{3,60}\]|TODO|TBD|lorem|client to confirm|to come|coming soon|placeholder|xx+)[^\n]{0,30}/gi) || []).map(s => s.trim()))].slice(0, 20);
  // duplicate ids
  const ids = {}; d.querySelectorAll('[id]').forEach(e => ids[e.id] = (ids[e.id] || 0) + 1);
  out.dupIds = Object.entries(ids).filter(([, n]) => n > 1).map(([k, n]) => k + ' x' + n);
  // form fields without label
  out.unlabeled = [...d.querySelectorAll('input,select,textarea')].filter(i => i.type !== 'hidden' && !(i.labels?.length || i.getAttribute('aria-label') || i.getAttribute('aria-labelledby'))).map(i => i.name || i.id || i.type);
  out.hscroll = d.documentElement.scrollWidth - innerWidth;
  out.height = d.documentElement.scrollHeight;
  return out; })()`;

const report = {};
for (const p of pages) {
  report[p] = {};
  for (const w of [1440, 390]) {
    errs = [];
    await send('Emulation.setDeviceMetricsOverride', { width: w, height: 900, deviceScaleFactor: w < 500 ? 2 : 1, mobile: w < 500 });
    await send('Page.navigate', { url: 'http://127.0.0.1:5630/' + p + '?static=1' }); await sleep(2200);
    const r = await ev(SCAN); r.errors = [...new Set(errs)];
    report[p][w] = r;
    process.stdout.write(`${p}@${w} `);
  }
}
writeFileSync('_shots/consist.json', JSON.stringify(report, null, 1));
console.log('\nwritten _shots/consist.json');
ws.close(); chrome.kill();
