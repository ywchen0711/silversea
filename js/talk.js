// 劇情對話：頭像、選擇、條件、羈絆。
//   「名字|台詞」          有人在說話（有頭像的人會顯示頭像）
//   「旁白」                沒有 | 的就是旁白
//   「?|選項>效果|選項>效果」 選擇；效果用逗號分開：sera+2、rein-1、just+1、order+1、flag:xxx
//   「[條件]台詞」          條件成立才出現：flag:xxx、!flag:xxx、sera>=6、just>order、order>=just（前面加 ! 是相反）
// 狀態存在存檔裡：S.f（旗標）、S.b（羈絆，鍵是人物 id）、S.just、S.order。

export const FACE = { 凱: 'kai', 瑟菲: 'sera', 雷恩: 'rein', 霍特: 'holt', 朵拉: 'dora', 巴托: 'barto', 希歐: 'theo', 米蕾: 'mirei', 艾莉絲: 'elise', 薇拉: 'vera', 維斯: 'august', 克雷: 'kray', 沃倫: 'voren', 亞歷克斯: 'alex', 莉娜: 'lena', 柯德: 'kord', 澤夫: 'zev', 院長: 'matron' };
export const NAMES = Object.fromEntries(Object.entries(FACE).map(([n, id]) => [id, n]));
export const facePath = (id) => `art/cut/${id}.webp`;

export function ensure(S) { S.f = S.f || {}; S.b = S.b || {}; S.just = S.just || 0; S.order = S.order || 0; return S; }
function val(S, k) { if (k === 'just' || k === 'order') return S[k] || 0; return S.b[k] || 0; }
export function test(S, cond) {
  ensure(S);
  let neg = false, c = cond.trim();
  if (c.startsWith('!')) { neg = true; c = c.slice(1); }
  let ok;
  if (c.startsWith('flag:')) ok = !!S.f[c.slice(5)];
  else {
    const m = c.match(/^([a-z]+)\s*(>=|<=|>|<|==)\s*([a-z]+|-?\d+)$/);
    if (!m) throw new Error('bad condition: ' + cond);
    const a = val(S, m[1]), b = /^-?\d+$/.test(m[3]) ? +m[3] : val(S, m[3]);
    ok = { '>=': a >= b, '<=': a <= b, '>': a > b, '<': a < b, '==': a === b }[m[2]];
  }
  return neg ? !ok : ok;
}
export function apply(S, fx) {
  ensure(S);
  for (const e of (fx || '').split(',').map((x) => x.trim()).filter(Boolean)) {
    if (e.startsWith('flag:')) { S.f[e.slice(5)] = true; continue; }
    const m = e.match(/^([a-z]+)([+-]\d+)$/); if (!m) throw new Error('bad effect: ' + e);
    if (m[1] === 'just' || m[1] === 'order') S[m[1]] = (S[m[1]] || 0) + +m[2];
    else S.b[m[1]] = (S.b[m[1]] || 0) + +m[2];
  }
}
// one line, parsed: { cond, kind: 'say' | 'narr' | 'choice', who, face, text, opts }
export function parse(line) {
  let cond = null, rest = line;
  const m = rest.match(/^\[([^\]]+)\]/); if (m) { cond = m[1]; rest = rest.slice(m[0].length); }
  if (rest.startsWith('?|')) return { cond, kind: 'choice', opts: rest.slice(2).split('|').map((o) => { const i = o.lastIndexOf('>'); return { text: i < 0 ? o : o.slice(0, i), fx: i < 0 ? '' : o.slice(i + 1) }; }) };
  const bar = rest.indexOf('|');
  if (bar > 0 && bar < 12) { const who = rest.slice(0, bar); return { cond, kind: 'say', who, face: FACE[who] || null, text: rest.slice(bar + 1) }; }
  return { cond, kind: 'narr', text: rest };
}

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
// plays lines in the #story box; resolves when done. onPick(fx) after a choice (to save).
export async function play(box, S, ls, { tap = '點畫面繼續', onPick = null, sfx = null } = {}) {
  ensure(S);
  for (const line of ls) {
    const L = parse(line);
    if (L.cond && !test(S, L.cond)) continue;
    if (L.kind === 'choice') {
      box.innerHTML = `<div class="talk choice"><p class="narr">——你的選擇——</p>${L.opts.map((o, i) => `<button class="opt" data-o="${i}">${esc(o.text)}</button>`).join('')}</div>`; box.hidden = false;
      const i = await new Promise((r) => { box.onclick = (e) => { const b = e.target.closest('[data-o]'); if (b) r(+b.dataset.o); }; });
      apply(S, L.opts[i].fx); if (sfx) sfx('click'); if (onPick) onPick();
      continue;
    }
    const face = L.kind === 'say' && L.face ? `<img class="face" src="${facePath(L.face)}" alt="">` : '';
    box.innerHTML = `<div class="talk ${face ? 'hasface' : ''}">${face}<div class="tx">${L.kind === 'say' ? `<b>${esc(L.who)}</b>` : ''}<p class="${L.kind === 'say' ? '' : 'narr'}">${esc(L.text)}</p><small>${tap} ▶</small></div></div>`; box.hidden = false;
    await new Promise((r) => { box.onclick = r; });
  }
  box.hidden = true;
}
// every line, for the tests: throws on a bad condition or effect
export function check(ls) { const S = ensure({}); const bad = []; for (const l of ls) { try { const L = parse(l); if (L.cond) test(S, L.cond); if (L.kind === 'choice') for (const o of L.opts) apply(ensure({}), o.fx); } catch (e) { bad.push(e.message + ' :: ' + l); } } return bad; }
