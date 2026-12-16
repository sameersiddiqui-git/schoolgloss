// Element screenshots for the audit report: node _tools/clips.mjs  (server on 5630) -> _shots/report/<name>.png
import { spawn } from 'node:child_process'; import { mkdtempSync, writeFileSync } from 'node:fs'; import { tmpdir } from 'node:os'; import { join } from 'node:path';
const SHOTS = process.argv[2] ? JSON.parse(process.argv[2]) : [
  ['table-1280', 'index.html', 1280, '.s-clean__card'],
  ['addbag-1280', 'index.html', 1280, '.s-pen__buy'],
  ['about-hero-1024', 'about.html', 1024, '.a-hero'],
  ['shop-grid-1024', 'shop.html', 1024, '.shop-grid .s-hype__track'],
  ['shop-grid-390', 'shop.html', 390, '.shop-grid .s-hype__track'],
  ['sizeit-768', 'index.html', 768, '.s-size__cards'],
  ['review-1024', 'index.html', 1024, '.s-review'],
  ['faq-390', 'faq.html', 390, '.s-faq__inner'],
  ['clean-1024', 'ingredients.html', 1024, '.s-clean__in'],
  ['charm-gallery', 'pencil-charm.html', 1440, '.pdp__gallery'],
  ['bulk-card', 'gift-sets.html', 1440, '.gift-card--bulk'],
  ['footer-1920', 'index.html', 1920, '.s-foot'],
  ['legal-hero', 'legal.html', 1440, '.p-hero'],
  ['faq-hero', 'faq.html', 1440, '.p-hero'],
  ['shop-hero', 'shop.html', 1440, '.p-hero'],
  ['shop-hero-390', 'shop.html', 390, '.p-hero'],
  ['review-1440', 'index.html', 1440, '.s-review'],
  ['notfound-1920', '404.html', 1920, 'main'],
];
const chrome = spawn('C:/Program Files/Google/Chrome/Application/chrome.exe', ['--headless=new', '--remote-debugging-port=9344', `--user-data-dir=${mkdtempSync(join(tmpdir(), 'sgclip-'))}`, '--hide-scrollbars', 'about:blank'], { stdio: 'ignore' });
const sleep = ms => new Promise(r => setTimeout(r, ms)); let ws, id = 0; const pend = new Map();
for (let i = 0; i < 40; i++) { try { const t = await (await fetch('http://127.0.0.1:9344/json')).json(); const p = t.find(x => x.type === 'page'); if (p) { ws = new WebSocket(p.webSocketDebuggerUrl); break; } } catch {} await sleep(250); }
await new Promise(r => ws.onopen = r); ws.onmessage = m => { const d = JSON.parse(m.data); if (d.id && pend.has(d.id)) { pend.get(d.id)(d); pend.delete(d.id); } };
const send = (method, params = {}) => new Promise(r => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
const ev = async e => (await send('Runtime.evaluate', { expression: e, returnByValue: true })).result?.result?.value;
for (const [name, page, w, sel] of SHOTS) {
  await send('Emulation.setDeviceMetricsOverride', { width: w, height: 900, deviceScaleFactor: w < 500 ? 2 : 1, mobile: w < 500 });
  await send('Page.navigate', { url: `http://127.0.0.1:5630/${page}?static=1` }); await sleep(2200);
  await ev(`(()=>{document.querySelectorAll('img[loading=lazy]').forEach(i=>i.loading='eager');const st=document.createElement('style');st.textContent='.s-hdr,.s-ann,.s-annc{position:relative!important;top:auto!important}';document.head.appendChild(st);document.querySelector(${JSON.stringify(sel)})?.scrollIntoView({block:'center'})})()`); await sleep(1200);
  const r = await ev(`(()=>{const e=document.querySelector(${JSON.stringify(sel)});if(!e)return null;const b=e.getBoundingClientRect();return {x:Math.max(0,b.x-8),y:Math.max(0,b.y+scrollY-8),w:Math.min(innerWidth,b.width+16),h:Math.min(2400,b.height+16)}})()`);
  if (!r) { console.log('missing', name); continue; }
  const s = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: true, clip: { x: r.x, y: r.y, width: r.w, height: r.h, scale: 1 } });
  writeFileSync(`_shots/${process.argv[3]||'report'}/${name}.png`, Buffer.from(s.result.data, 'base64')); console.log('ok', name, Math.round(r.w) + 'x' + Math.round(r.h));
}
ws.close(); chrome.kill();
