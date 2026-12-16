// Smoke test every page: console errors, horizontal overflow (1440 + 390), reveal leftovers, and the bag flow.
// Needs a local server:  python -m http.server 5630 --bind 127.0.0.1   then   node _tools/smoke.mjs
import { spawn } from 'node:child_process';
import { mkdtempSync, rmSync, readdirSync } from 'node:fs';
import { tmpdir } from 'node:os'; import { join } from 'node:path';
const BASE = process.env.BASE || 'http://127.0.0.1:5630/';
const pages = readdirSync('.').filter(f => f.endsWith('.html'));
const prof = mkdtempSync(join(tmpdir(), 'sgsmoke-'));
const chrome = spawn('C:/Program Files/Google/Chrome/Application/chrome.exe',
  ['--headless=new', '--remote-debugging-port=9334', `--user-data-dir=${prof}`, '--window-size=1440,900', '--hide-scrollbars', 'about:blank'], { stdio: 'ignore' });
const sleep = ms => new Promise(r => setTimeout(r, ms));
let ws, id = 0; const pending = new Map(); let errors = [];
for (let i = 0; i < 40; i++) { try { const t = await (await fetch('http://127.0.0.1:9334/json')).json(); const p = t.find(x => x.type === 'page'); if (p) { ws = new WebSocket(p.webSocketDebuggerUrl); break; } } catch {} await sleep(250); }
await new Promise(r => ws.onopen = r);
ws.onmessage = m => { const d = JSON.parse(m.data); if (d.id && pending.has(d.id)) { pending.get(d.id)(d); pending.delete(d.id); }
  if (d.method === 'Runtime.exceptionThrown') errors.push('EXC ' + (d.params.exceptionDetails.exception?.description || d.params.exceptionDetails.text));
  if (d.method === 'Runtime.consoleAPICalled' && d.params.type === 'error') errors.push('console ' + d.params.args.map(a => a.value ?? a.description).join(' '));
  if (d.method === 'Log.entryAdded' && d.params.entry.level === 'error' && !/favicon/.test(d.params.entry.url || '')) errors.push('LOG ' + d.params.entry.text + ' ' + (d.params.entry.url || '')); };
const send = (method, params = {}) => new Promise(r => { const i = ++id; pending.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
const ev = async expr => (await send('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true })).result?.result?.value;
await send('Runtime.enable'); await send('Log.enable'); await send('Page.enable');
const report = {};
for (const W of [1440, 390]) {
  await send('Emulation.setDeviceMetricsOverride', { width: W, height: 900, deviceScaleFactor: 1, mobile: W < 600 });
  for (const p of pages) {
    errors = [];
    await send('Page.navigate', { url: BASE + p }); await sleep(1800);
    // scroll through so reveals fire
    const H = await ev('document.documentElement.scrollHeight');
    for (let y = 0; y < H; y += 700) { await ev(`scrollTo(0,${y})`); await sleep(60); }
    await sleep(800);
    const r = await ev(`({overflow: document.documentElement.scrollWidth - innerWidth,
      hidden: [...document.querySelectorAll('[data-reveal],[data-split]')].filter(e => !e.classList.contains('is-in') && e.offsetParent).length,
      title: document.title})`);
    (report[p] ||= {})[W] = { ...r, errors: [...new Set(errors)] };
  }
}
// bag flow
await send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
await send('Page.navigate', { url: BASE + 'index.html' }); await sleep(1500);
await ev(`localStorage.clear()`);
await send('Page.navigate', { url: BASE + 'index.html' }); await sleep(1500);
const flow = {};
flow.start = await ev(`document.querySelector('[data-bag-count]').textContent`);
await ev(`document.querySelector('.s-pen__step[aria-label*="ncrease"], .s-pen__step:last-of-type')?.click(); document.querySelector('.s-pen__add').click()`); await sleep(300);
flow.afterPencil = await ev(`document.querySelector('[data-bag-count]').textContent`);
await ev(`document.querySelectorAll('.s-hype__add')[2].click()`); await sleep(300);
flow.afterTins = await ev(`document.querySelector('[data-bag-count]').textContent`);
flow.storage = await ev(`localStorage.getItem('sg-bag-v1')`);
await send('Page.navigate', { url: BASE + 'bag.html' }); await sleep(1500);
flow.bagPage = await ev(`(document.querySelector('main').innerText.match(/\\$\\d+\\.\\d\\d/g)||[]).join(' ') + ' | count ' + document.querySelector('[data-bag-count]').textContent`);
console.log(JSON.stringify({ report, flow }, null, 1));
ws.close(); chrome.kill(); await sleep(1200); try { rmSync(prof, { recursive: true, force: true }); } catch {}
