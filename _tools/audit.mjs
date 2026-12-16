// Responsive audit: every page x widths. Flags (1) page-level horizontal scroll, (2) visible elements poking past the
// viewport that no ancestor clips, (3) text that overflows its own box (long words / fixed widths), (4) tiny tap targets on mobile.
// Also saves a full-page screenshot per page/width to _shots/audit/<page>-<w>.png.
//   python -m http.server 5630 --bind 127.0.0.1   then   node _tools/audit.mjs [page.html ...]
import { spawn } from 'node:child_process'; import { mkdtempSync, rmSync, readdirSync, writeFileSync, mkdirSync } from 'node:fs';
import { tmpdir } from 'node:os'; import { join } from 'node:path';
const BASE = 'http://127.0.0.1:5630/', WIDTHS = (process.env.WIDTHS || '1920,1440,1280,1024,768,390').split(',').map(Number);
const pages = process.argv.slice(2).length ? process.argv.slice(2) : readdirSync('.').filter(f => f.endsWith('.html'));
mkdirSync('_shots/audit', { recursive: true });
const prof = mkdtempSync(join(tmpdir(), 'sgaudit-'));
const port = 9340 + Math.floor(Math.random() * 50);
const chrome = spawn('C:/Program Files/Google/Chrome/Application/chrome.exe', ['--headless=new', `--remote-debugging-port=${port}`, `--user-data-dir=${prof}`, '--window-size=1440,900', '--hide-scrollbars', 'about:blank'], { stdio: 'ignore' });
const sleep = ms => new Promise(r => setTimeout(r, ms)); let ws, id = 0; const pend = new Map();
for (let i = 0; i < 40; i++) { try { const t = await (await fetch(`http://127.0.0.1:${port}/json`)).json(); const p = t.find(x => x.type === 'page'); if (p) { ws = new WebSocket(p.webSocketDebuggerUrl); break; } } catch {} await sleep(250); }
await new Promise(r => ws.onopen = r); ws.onmessage = m => { const d = JSON.parse(m.data); if (d.id && pend.has(d.id)) { pend.get(d.id)(d); pend.delete(d.id); } };
const send = (method, params = {}) => new Promise(r => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
const ev = async e => (await send('Runtime.evaluate', { expression: e, returnByValue: true, awaitPromise: true })).result?.result?.value;
await send('Page.enable');
const PROBE = `(() => {
  const vw = innerWidth, out = [], seen = new Set();
  const path = el => { const s = el.closest('section,header,footer,nav'); const c = (el.className && typeof el.className === 'string') ? '.' + el.className.trim().split(/\\s+/)[0] : el.tagName.toLowerCase(); return (s ? (s.className.split(' ')[0] || s.tagName) + ' ' : '') + c; };
  const clipped = el => { for (let n = el.parentElement; n && n !== document.body; n = n.parentElement) { const cs = getComputedStyle(n); if (/(hidden|clip|auto|scroll)/.test(cs.overflowX)) { const r = n.getBoundingClientRect(); if (r.right <= vw + 1 && r.left >= -1) return true; } } return false; };
  for (const el of document.querySelectorAll('body *')) {
    const cs = getComputedStyle(el); if (cs.display === 'none' || cs.visibility === 'hidden' || +cs.opacity === 0) continue;
    if (el.closest('[aria-hidden="true"]')) continue;
    const r = el.getBoundingClientRect(); if (!r.width || !r.height) continue;
    if ((r.right > vw + 2 || r.left < -2) && !clipped(el)) { const k = 'OFF ' + path(el); if (!seen.has(k)) { seen.add(k); out.push(k + ' [' + Math.round(r.left) + '..' + Math.round(r.right) + ']'); } }
    if (/^(H1|H2|H3|P|A|BUTTON|SPAN|LI|LABEL)$/.test(el.tagName) && el.children.length < 3 && el.scrollWidth > el.clientWidth + 2 && cs.overflowX === 'visible' && cs.display !== 'inline' && el.textContent.trim()) {
      const k = 'TEXT ' + path(el); if (!seen.has(k)) { seen.add(k); out.push(k + ' "' + el.textContent.trim().slice(0, 40) + '" ' + el.scrollWidth + '>' + el.clientWidth); } }
    if (vw < 600 && /^(A|BUTTON|INPUT|SELECT)$/.test(el.tagName) && (r.height < 32 || r.width < 32) && !el.closest('p,li.s-ftr__item') ) { const k = 'TAP ' + path(el); if (!seen.has(k)) { seen.add(k); out.push(k + ' ' + Math.round(r.width) + 'x' + Math.round(r.height)); } }
  }
  return { hscroll: document.documentElement.scrollWidth - vw, issues: out.slice(0, 40) };
})()`;
const report = {};
for (const W of WIDTHS) {
  await send('Emulation.setDeviceMetricsOverride', { width: W, height: 900, deviceScaleFactor: 1, mobile: W < 600 });
  for (const p of pages) {
    await send('Page.navigate', { url: BASE + p + '?static=1' }); await sleep(1300);
    const r = await ev(PROBE);
    const H = await ev('document.documentElement.scrollHeight');
    await send('Emulation.setDeviceMetricsOverride', { width: W, height: Math.min(H, 16000), deviceScaleFactor: 1, mobile: W < 600 }); await sleep(300);
    const s = await send('Page.captureScreenshot', { format: 'png' }); writeFileSync(`_shots/audit/${p.replace('.html', '')}-${W}.png`, Buffer.from(s.result.data, 'base64'));
    await send('Emulation.setDeviceMetricsOverride', { width: W, height: 900, deviceScaleFactor: 1, mobile: W < 600 });
    if (r.hscroll > 0 || r.issues.length) (report[p] ||= {})[W] = r;
  }
}
writeFileSync('_shots/audit/report.json', JSON.stringify(report, null, 1));
for (const [p, v] of Object.entries(report)) for (const [w, r] of Object.entries(v)) console.log(p, w, 'hscroll=' + r.hscroll, '\n   ' + r.issues.join('\n   '));
ws.close(); chrome.kill(); await sleep(800); try { rmSync(prof, { recursive: true, force: true }); } catch {}
