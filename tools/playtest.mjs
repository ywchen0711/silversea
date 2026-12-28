// node tools/playtest.mjs [截圖資料夾] — 開新遊戲，點完第一章開場和第一場簡報，看基地和隊員分頁，開一場戰鬥；不能有錯誤
import { createRequire } from 'module';
const require = createRequire('C:/WulinBricks/package.json');
const puppeteer = require('puppeteer-core'); const fs = require('fs'), path = require('path');
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Z]:)/, '$1')), '..'), out = process.argv[2];
const b = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: 'new', args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] });
const page = await b.newPage(); await page.setViewport({ width: 1280, height: 800 });
const errs = []; page.on('pageerror', (e) => errs.push(e.message)); page.on('console', (m) => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
await page.setRequestInterception(true);
page.on('request', (r) => { const u = new URL(r.url()); if (u.host !== 'local.test') return r.abort(); const f = path.join(root, decodeURIComponent(u.pathname === '/' ? '/index.html' : u.pathname));
  r.respond({ status: fs.existsSync(f) ? 200 : 404, contentType: { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp' }[path.extname(f)] || 'application/octet-stream', body: fs.existsSync(f) ? fs.readFileSync(f) : '' }); });
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) process.exitCode = 1; };
const shot = async (n) => out && page.screenshot({ path: path.join(out, n + '.png') });
await page.goto('http://local.test/'); await page.evaluate(() => localStorage.clear()); await page.goto('http://local.test/'); await wait(2500);
await shot('title');
await page.evaluate(() => document.querySelector('[data-act="new"]').click()); await wait(800);
let faces = 0, picks = 0;
for (let i = 0; i < 200; i++) {
  const st = await page.evaluate(() => { const s = document.querySelector('#story'); if (!s || s.hidden) return null; return { face: !!s.querySelector('img.face'), opt: !!s.querySelector('.opt') }; });
  if (!st) { await wait(400); const again = await page.evaluate(() => !document.querySelector('#story').hidden); if (!again) break; continue; }
  if (st.face) { faces++; if (faces === 3) await shot('talk'); }
  if (st.opt) { picks++; if (picks === 1) await shot('choice'); await page.evaluate(() => document.querySelector('#story .opt').click()); } else await page.click('#story');
  await wait(60);
}
ok(faces > 5, `story with portraits (${faces} lines with a face, ${picks} choices)`);
ok(await page.evaluate(() => !!document.querySelector('[data-act="sortie"]')), 'reached the base');
await page.evaluate(() => document.querySelector('[data-tab="squad"]').click()); await wait(500); await shot('squad');
ok(await page.evaluate(() => document.querySelectorAll('.mate').length >= 3), 'squad tab lists the mates');
await page.evaluate(() => document.querySelector('[data-tab="hangar"]').click()); await wait(400);
await page.evaluate(() => document.querySelector('[data-act="sortie"]').click()); await wait(5000); await shot('battle');
ok(await page.evaluate(() => !!window.IF.B && window.IF.B.units.length > 4), 'battle started');
ok(await page.evaluate(() => window.IF.S.f !== undefined && window.IF.S.b !== undefined), 'save has flags and bonds');
ok(errs.length === 0, 'no errors ' + errs.slice(0, 3).join(' | '));
await b.close();
