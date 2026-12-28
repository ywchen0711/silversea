// node tools/battletest.mjs [mission index] — 自動戰鬥打完一場：羈絆調高、士氣調滿，看專屬技能、支援攻擊、掩護、戰鬥中的對話有沒有出現，不能有錯誤
import { createRequire } from 'module';
const require = createRequire('C:/WulinBricks/package.json');
const puppeteer = require('puppeteer-core'); const fs = require('fs'), path = require('path');
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Z]:)/, '$1')), '..');
const mi = +(process.argv[2] || 0);
const b = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: 'new', args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] });
const page = await b.newPage(); await page.setViewport({ width: 1280, height: 800 });
const errs = []; page.on('pageerror', (e) => errs.push(e.message)); page.on('console', (m) => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
await page.setRequestInterception(true);
page.on('request', (r) => { const u = new URL(r.url()); if (u.host !== 'local.test') return r.abort(); const f = path.join(root, decodeURIComponent(u.pathname === '/' ? '/index.html' : u.pathname));
  r.respond({ status: fs.existsSync(f) ? 200 : 404, contentType: { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp' }[path.extname(f)] || 'application/octet-stream', body: fs.existsSync(f) ? fs.readFileSync(f) : '' }); });
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
await page.goto('http://local.test/'); await page.evaluate(() => localStorage.clear()); await page.goto('http://local.test/'); await wait(2000);
await page.evaluate(() => { const o = new MutationObserver(() => { const t = document.querySelector('#banner')?.textContent; if (t) (window.__ban = window.__ban || []).push(t); }); o.observe(document.querySelector('#banner'), { childList: true, characterData: true, subtree: true }); });
await page.evaluate(() => document.querySelector('[data-act="new"]').click()); await wait(500);
for (let i = 0; i < 400; i++) { const vis = await page.evaluate(() => !document.querySelector('#story').hidden); if (!vis && await page.evaluate(() => !!document.querySelector('[data-act="sortie"]'))) break; if (vis) await page.evaluate(() => { const o = document.querySelector('#story .opt'); (o || document.querySelector('#story')).click(); }); await wait(40); }
await page.evaluate((mi) => { const S = IF.S; S.mi = mi; S.b = { sera: 8, barto: 8, holt: 8, dora: 8, theo: 8, alex: 8, mirei: 8, rein: 8 }; }, mi);
await page.evaluate(() => { document.querySelector('[data-act="sortie"]').click(); }); await wait(3000);
await page.evaluate(() => { for (const u of IF.B.units) if (u.side === 'p') u.will = 130; if (!IF.B.auto) document.querySelector('[data-act="auto"]').click(); });
let lines = 0, res = null;
for (let i = 0; i < 1500 && !res; i++) {
  const st = await page.evaluate(() => ({ story: !document.querySelector('#story').hidden, txt: document.querySelector('#story').innerText.slice(0, 40), res: !document.querySelector('#result').hidden && document.querySelector('#result').innerText.slice(0, 20) }));
  if (st.res) { res = st.res; break; }
  if (st.story) { lines++; console.log('  talk:', st.txt.replace(/\n/g, ' ')); await page.evaluate(() => document.querySelector('#story').click()); }
  await wait(200);
}
const ban = await page.evaluate(() => [...new Set(window.__ban || [])]);
console.log('banners:', ban.filter((t) => /✦|🤝|🛡/.test(t)).join(' | '));
console.log('result:', res, 'battle lines:', lines);
console.log(errs.length ? 'ERRORS ' + errs.slice(0, 4).join(' | ') : 'no errors');
await b.close();
