// Screenshot an element's area while hovering it.  node _tools/hover.mjs page.html ".selector" index out.png
import { spawn } from 'node:child_process'; import { writeFileSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os'; import { join, resolve } from 'node:path'; import { pathToFileURL } from 'node:url';
const [page, sel, idx = '0', out] = process.argv.slice(2);
const prof = mkdtempSync(join(tmpdir(), 'sghover-'));
const chrome = spawn('C:/Program Files/Google/Chrome/Application/chrome.exe', ['--headless=new', '--remote-debugging-port=9335', `--user-data-dir=${prof}`, '--window-size=1440,900', '--hide-scrollbars', 'about:blank'], { stdio: 'ignore' });
const sleep = ms => new Promise(r => setTimeout(r, ms)); let ws, id = 0; const pend = new Map();
for (let i = 0; i < 40; i++) { try { const t = await (await fetch('http://127.0.0.1:9335/json')).json(); const p = t.find(x => x.type === 'page'); if (p) { ws = new WebSocket(p.webSocketDebuggerUrl); break; } } catch {} await sleep(250); }
await new Promise(r => ws.onopen = r); ws.onmessage = m => { const d = JSON.parse(m.data); if (d.id && pend.has(d.id)) { pend.get(d.id)(d); pend.delete(d.id); } };
const send = (method, params = {}) => new Promise(r => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
const ev = async e => (await send('Runtime.evaluate', { expression: e, returnByValue: true, awaitPromise: true })).result?.result?.value;
await send('Page.enable'); await send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
await send('Page.navigate', { url: pathToFileURL(resolve(page)).href + '?static=1' }); await sleep(3500); console.log(await ev('document.querySelectorAll(' + JSON.stringify(sel) + ').length'));
await ev(`document.querySelectorAll(${JSON.stringify(sel)})[${idx}].scrollIntoView({block:'center'})`); await sleep(600);
const r = await ev(`(()=>{const b=document.querySelectorAll(${JSON.stringify(sel)})[${idx}].getBoundingClientRect();return {x:b.x,y:b.y,w:b.width,h:b.height}})()`);
await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: r.x + r.w / 2, y: r.y + 60 }); await sleep(700);
const s = await send('Page.captureScreenshot', { format: 'png', clip: { x: 0, y: Math.max(0, r.y - 60) + (await ev('scrollY')), width: 1440, height: r.h + 120, scale: 1 } });
writeFileSync(out, Buffer.from(s.result.data, 'base64')); ws.close(); chrome.kill(); await sleep(800); try { rmSync(prof, { recursive: true, force: true }); } catch {}
