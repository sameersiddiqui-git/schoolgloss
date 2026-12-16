// Scroll the landing slowly and capture frames of the hero -> The Pencil flight.  node _tools/flytest.mjs out-prefix [width]
import { spawn } from 'node:child_process'; import { writeFileSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os'; import { join, resolve } from 'node:path'; import { pathToFileURL } from 'node:url';
const [out, W = '1440'] = process.argv.slice(2);
const prof = mkdtempSync(join(tmpdir(), 'sgfly-'));
const chrome = spawn('C:/Program Files/Google/Chrome/Application/chrome.exe', ['--headless=new', '--remote-debugging-port=9336', `--user-data-dir=${prof}`, `--window-size=${W},900`, '--hide-scrollbars', 'about:blank'], { stdio: 'ignore' });
const sleep = ms => new Promise(r => setTimeout(r, ms)); let ws, id = 0; const pend = new Map(); const errs = [];
for (let i = 0; i < 40; i++) { try { const t = await (await fetch('http://127.0.0.1:9336/json')).json(); const p = t.find(x => x.type === 'page'); if (p) { ws = new WebSocket(p.webSocketDebuggerUrl); break; } } catch {} await sleep(250); }
await new Promise(r => ws.onopen = r); ws.onmessage = m => { const d = JSON.parse(m.data); if (d.id && pend.has(d.id)) { pend.get(d.id)(d); pend.delete(d.id); } if (d.method === 'Runtime.exceptionThrown') errs.push(d.params.exceptionDetails.exception?.description); };
const send = (method, params = {}) => new Promise(r => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
const ev = async e => (await send('Runtime.evaluate', { expression: e, returnByValue: true, awaitPromise: true })).result?.result?.value;
await send('Runtime.enable'); await send('Page.enable'); await send('Emulation.setDeviceMetricsOverride', { width: +W, height: 900, deviceScaleFactor: 1, mobile: +W < 600 });
await send('Page.navigate', { url: pathToFileURL(resolve('index.html')).href }); await sleep(3500);
const ready = await ev(`!!document.querySelector('.s-hero__fx.is-ready')`);
const end = await ev(`(()=>{const c=document.getElementById('s-pen-card').getBoundingClientRect();return Math.round(scrollY+c.top+c.height/2-innerHeight/2)})()`);
let y = 0; const marks = [0, .2, .4, .6, .8, 1].map(f => Math.round(f * end));
for (const [i, m] of marks.entries()) { while (y < m) { y = Math.min(m, y + 60); await ev(`scrollTo(0,${y})`); await sleep(25); } await sleep(900);
  const s = await send('Page.captureScreenshot', { format: 'png' }); writeFileSync(`${out}-${i}.png`, Buffer.from(s.result.data, 'base64')); }
console.log(JSON.stringify({ ready, end, errs }));
ws.close(); chrome.kill(); await sleep(800); try { rmSync(prof, { recursive: true, force: true }); } catch {}
