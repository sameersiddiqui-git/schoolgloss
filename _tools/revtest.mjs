// Review carousel check: click each pager mark, capture the section.  node _tools/revtest.mjs page.html width outprefix
import { spawn } from 'node:child_process'; import { writeFileSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os'; import { join, resolve } from 'node:path'; import { pathToFileURL } from 'node:url';
const [page, W = '1440', out] = process.argv.slice(2); const w = +W;
const prof = mkdtempSync(join(tmpdir(), 'sgrev-'));
const chrome = spawn('C:/Program Files/Google/Chrome/Application/chrome.exe', ['--headless=new', '--remote-debugging-port=9337', `--user-data-dir=${prof}`, '--window-size=1440,900', '--hide-scrollbars', 'about:blank'], { stdio: 'ignore' });
const sleep = ms => new Promise(r => setTimeout(r, ms)); let ws, id = 0; const pend = new Map(); const errs = [];
for (let i = 0; i < 40; i++) { try { const t = await (await fetch('http://127.0.0.1:9337/json')).json(); const p = t.find(x => x.type === 'page'); if (p) { ws = new WebSocket(p.webSocketDebuggerUrl); break; } } catch {} await sleep(250); }
await new Promise(r => ws.onopen = r); ws.onmessage = m => { const d = JSON.parse(m.data); if (d.method === 'Runtime.exceptionThrown') errs.push(d.params.exceptionDetails.exception?.description); if (d.id && pend.has(d.id)) { pend.get(d.id)(d); pend.delete(d.id); } };
const send = (method, params = {}) => new Promise(r => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
const ev = async e => (await send('Runtime.evaluate', { expression: e, returnByValue: true, awaitPromise: true })).result?.result?.value;
await send('Page.enable'); await send('Runtime.enable'); await send('Emulation.setDeviceMetricsOverride', { width: w, height: 900, deviceScaleFactor: 1, mobile: w < 500 });
await send('Page.navigate', { url: pathToFileURL(resolve(page)).href }); await sleep(3000);
await ev(`document.querySelector('.s-review').scrollIntoView({block:'center'})`); await sleep(1500);
console.log('marks', await ev(`document.querySelectorAll('.s-review__pager button').length`));
for (let k = 0; k < 3; k++) {
  await ev(`document.querySelectorAll('.s-review__pager button')[${k}]?.click()`); await sleep(1000);
  const r = await ev(`(()=>{const b=document.querySelector('.s-review').getBoundingClientRect();return {y:b.y+scrollY,h:b.height,act:[...document.querySelectorAll('.s-review__slide')].findIndex(s=>s.classList.contains('is-active'))}})()`);
  console.log(k, JSON.stringify(r));
  const s = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: true, clip: { x: 0, y: r.y, width: w, height: r.h, scale: 1 } });
  writeFileSync(`${out}-${k}.png`, Buffer.from(s.result.data, 'base64'));
}
console.log('errors', errs);
ws.close(); chrome.kill(); await sleep(800); try { rmSync(prof, { recursive: true, force: true }); } catch {}
