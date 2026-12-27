'use strict';
/* گیرفان — چوارچێوەی ڕووکار */
const $ = s => document.querySelector(s);
const h = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const ic = n => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${ICONS[n] || ICONS['circle-ellipsis']}</svg>`;
const attr = (a, p) => `data-a="${a}"` + (p === undefined ? '' : ` data-p="${h(typeof p === 'object' ? JSON.stringify(p) : p)}"`);

/* ژمارەکان: لاتینی یان کوردی، بەپێی ڕێکخستن */
const dg = s => S.set.digits === 'ku' ? String(s).replace(/\d/g, c => String.fromCharCode(1632 + +c)) : String(s).replace(/[٠-٩]/g, c => c.charCodeAt(0) - 1632);
function localize(el) {
  const w = document.createTreeWalker(el, 4); let n;
  while ((n = w.nextNode())) { if (n.parentNode.closest && n.parentNode.closest('textarea,.raw')) continue; const t = dg(n.data); if (t !== n.data) n.data = t; }
}
const cu = c => c === 'USD' ? '$' : 'د.ع';
const nf = (a, c) => { const v = rnd(a, c); return Math.abs(v).toLocaleString('en-US', { maximumFractionDigits: c === 'USD' ? 2 : 0 }); };
/* m = HTML، f = دەقی سادە */
const m = (a, c = S.set.cur, sg) => S.set.hide ? `<span class="m">••••</span>` : `<span class="m"><bdi dir="ltr">${rnd(a, c) < 0 ? '−' : sg && rnd(a, c) > 0 ? '+' : ''}${nf(a, c)}</bdi> <i>${cu(c)}</i></span>`;
const f = (a, c = S.set.cur) => S.set.hide ? '••••' : `\u2066${rnd(a, c) < 0 ? '−' : ''}${nf(a, c)}\u2069 ${cu(c)}`;
const kf = v => S.set.hide ? '•' : Math.abs(v) >= 1e6 ? +(v / 1e6).toFixed(1) + 'م' : Math.abs(v) >= 1e3 ? Math.round(v / 1e3) + 'هـ' : String(Math.round(v));
const big = (a, cls = '') => `<div class="big ${nf(a).length > 13 ? 'xl' : nf(a).length > 10 ? 'lg' : ''} ${cls}">${m(a)}</div>`;
const dayN = d => d === today() ? 'ئەمڕۆ' : d === addD(today(), -1) ? 'دوێنێ' : DAYS[pd(d).getDay()] + '، ' + dShort(d);
const full = d => `${DAYS[pd(d).getDay()]} ${+d.slice(8)}ی ${mName(d)}ی ${d.slice(0, 4)}`;

/* ---------- پردی ئەندرۆید (لە وێبگەڕدا جێگرەوەی سادە بەکاردێت) ---------- */
const A = window.Android, LS = { get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch (e) { } } };
const dl = (name, mime, b64) => { const a = document.createElement('a'); a.href = `data:${mime};base64,${b64}`; a.download = name; a.click(); };
const N = {
  load: () => A ? A.load() : LS.get('girfan'), save: s => A ? A.save(s) : LS.set('girfan', s),
  savePhoto: (id, b) => A ? A.savePhoto(id, b) : LS.set('ph_' + id, b), getPhoto: id => (A ? A.getPhoto(id) : LS.get('ph_' + id)) || '',
  cleanPhotos: l => A && A.cleanPhotos(JSON.stringify(l)),
  out: (how, name, mime, b64) => A ? A.out(how, name, mime, b64) : dl(name, mime, b64),
  pdf: (how, name, pages, a4) => A ? A.pdf(how, name, JSON.stringify(pages), !!a4) : dl(name.replace('.pdf', '.png'), 'image/png', pages[0]),
  hasPin: () => A ? A.hasPin() : false, setPin: p => A && A.setPin(p), clearPin: () => A && A.clearPin(),
  checkPin: p => A ? JSON.parse(A.checkPin(p)) : { ok: true }, canBio: () => A ? A.canBio() : false, bio: () => A && A.bio(), device: () => A && A.device(), relock: () => A && A.relock(),
  remind: l => A && A.remind(JSON.stringify(l)), askNotif: () => A && A.askNotif(), widget: o => A && A.widget(JSON.stringify(o)),
  bars: (light, c) => A && A.bars(light, c), url: u => A ? A.url(u) : window.open(u), buzz: () => A && A.buzz(), exit: () => A && A.exit(), autos: () => A ? JSON.parse(A.autos()) : [], loadAuto: n => A ? A.loadAuto(n) : null, version: () => A ? A.version() : '1.0'
};
const b64s = s => { const u = new TextEncoder().encode(s); return b64u(u); };
const b64u = u => { let r = ''; for (let i = 0; i < u.length; i += 0x8000) r += String.fromCharCode.apply(null, u.subarray(i, i + 0x8000)); return btoa(r); };

/* ---------- ڕێڕەو ---------- */
const P = {}, Act = {};
let ST = [{ p: 'home', a: {} }], syncT = 0;
const cur = () => ST[ST.length - 1];
const TABS = { home: 1, months: 1, reports: 1, more: 1 };
function go(p, a) { closeSheet(); if (TABS[p]) ST = p === 'home' ? [{ p, a: a || {} }] : [{ p: 'home', a: {} }, { p, a: a || {} }]; else ST.push({ p, a: a || {} }); render(true); }
function back() {
  if ($('#lock').classList.contains('on')) { N.exit(); return; }
  if ($('#sheet').classList.contains('on')) { closeSheet(); return; }
  if (S.set.onboard && ST.length > 1) { const s = ST.pop(); render(true); return s; }
  N.exit();
}
window.onBack = back;
function render(top) {
  const el = $('#app'), y = top ? 0 : el.scrollTop, hs = top ? [] : [...el.querySelectorAll('.chips,.qk')].map(x => x.scrollLeft);
  theme(); $('#scrim').className = S.set.onboard && cur().p === 'home' && S.set.theme !== 'green' ? 'h' : S.set.onboard ? '' : 'off';
  el.className = S.set.onboard ? '' : 'ob0';
  if (!S.set.onboard) { el.innerHTML = P.welcome(); $('#nav').className = 'off'; localize(el); return; }
  const c = cur(); el.innerHTML = `<div class="pg" ${top ? '' : 'style="animation:none"'}>${P[c.p](c.a)}</div>`; localize(el); el.scrollTop = y;
  if (!top) el.querySelectorAll('.chips,.qk').forEach((x, i) => x.scrollLeft = hs[i] || 0);
  nav(); if (P[c.p].after) P[c.p].after(c.a);
}
function nav() {
  const p = ST[Math.min(1, ST.length - 1)].p, a = ST.length < 2 ? 'home' : TABS[p] ? p : 'more';
  const t = (k, i, l) => `<button class="${a === k ? 'on' : ''}" ${attr('go', k)}>${ic(i)}${l}</button>`;
  $('#nav').className = ''; $('#nav').innerHTML = t('home', 'house', 'سەرەکی') + t('months', 'calendar-days', 'مانگەکان') + `<button class="pl" aria-label="زیادکردن" ${attr('add', 'e')}>${ic('plus')}</button>` + t('reports', 'chart-pie', 'ڕاپۆرت') + t('more', 'layout-grid', 'زیاتر');
}
const isDark = () => S.set.mode === 'dark' || (S.set.mode === 'auto' && matchMedia('(prefers-color-scheme:dark)').matches);
function theme() {
  const r = document.documentElement; r.dataset.theme = S.set.theme; isDark() ? r.dataset.dark = '' : delete r.dataset.dark;
  const lightIcons = isDark() || !S.set.onboard || (cur().p === 'home' && S.set.theme !== 'green');
  N.bars(lightIcons, isDark());
}
matchMedia('(prefers-color-scheme:dark)').addEventListener('change', () => render());
const top_ = (t, x = '') => `<div class="top"><button class="ib" aria-label="گەڕانەوە" ${attr('back')}>${ic('chevron-right')}</button><h1>${t}</h1>${x || '<span style="width:44px"></span>'}</div>`;
const topB = (t, i, a, p) => top_(t, `<button class="ib" aria-label="زیادکردن" ${attr(a, p)}>${ic(i)}</button>`);
const empty = (i, t, b = '') => `<div class="emp">${ic(i)}<div>${t}</div>${b}</div>`;

document.addEventListener('click', e => {
  const t = e.target.closest('[data-a]'); if (!t) return; const fn = Act[t.dataset.a]; if (!fn) return;
  let p = t.dataset.p; if (p && /^[[{]/.test(p)) try { p = JSON.parse(p); } catch (x) { }
  fn(p, t);
});
Act.go = (p) => typeof p === 'object' ? go(p.p, p.a) : go(p);
Act.back = back; Act.close = () => closeSheet();
Act.set = p => { Object.assign(cur().a, p); render(); };         // گۆڕینی فلتەری پەڕە
Act.hide = () => commit(() => S.set.hide = !S.set.hide);

/* ---------- پاشەکەوت + گەڕاندنەوە ---------- */
function save() {
  N.save(JSON.stringify(S)); clearTimeout(syncT); syncT = setTimeout(sync, 350);
}
function commit(fn, msg, undo) {
  const prev = undo ? JSON.stringify(S) : ''; const r = fn(); save(); render();
  if (msg) toast(msg, undo ? () => { S = JSON.parse(prev); save(); render(); } : 0); else $('#toast').innerHTML = '';
  return r;
}
let toT = 0, undoF = null;
function toast(t, un) { undoF = un || null; $('#toast').innerHTML = `<div>${h(t)}${un ? `<button ${attr('undo')}>${ic('undo-2')}گەڕاندنەوە</button>` : ''}</div>`; localize($('#toast')); clearTimeout(toT); toT = setTimeout(() => { $('#toast').innerHTML = ''; undoF = null; }, un ? 7000 : 2800); }
Act.undo = () => { const u = undoF; $('#toast').innerHTML = ''; undoF = null; if (u) u(); };
function sync() { // ویجێت و بیرخستنەوەکان
  const td = today(), c_ = ' ' + cu(S.set.cur), pk_ = hand().close, dy = daily_(), mk = v => (v < 0 ? '−' : '') + dg(nf(v)) + c_, days = [...Array(31)].map((_, i) => { const d = addD(td, i), al = allow(d); return { d, v: al ? mk(i ? al : dy.left) : '—', b: mk(pk_) }; });
  N.widget({ theme: S.set.theme, hide: S.set.hide || N.hasPin(), days });
  const L = [], at = (d, hr) => { const x = pd(d); x.setHours(hr, 0, 0, 0); return x.getTime(); }, now = Date.now(), put = (t, a, b) => t > now && L.push({ at: t, t: dg(a), x: dg(b.replace(/[\u2066\u2069]/g, '')) });
  const pv = N.hasPin(), am = b => pv || S.set.hide ? '' : f(b.a, b.cur);
  for (const b of bills(addD(td, -1), addD(td, 62))) if (!b.paid && !(b.o.auto)) { const n = b.o.remind == null ? 1 : +b.o.remind; if (n > 0) put(at(addD(b.d, -n), 10), `${b.name}: ${n === 1 ? 'سبەی' : n + ' ڕۆژی تر'} کاتیەتی`, am(b)); put(at(b.d, 10), `${b.name}: ئەمڕۆ کاتیەتی`, am(b)); }
  for (const d of S.debts) if (d.due && debtLeft(d) > 0) put(at(d.due, 11), d.dir === 'owe' ? `ئەمڕۆ کاتی دانەوەی قەرزی ${d.who}یە` : `ئەمڕۆ کاتی وەرگرتنەوەی قەرزە لە ${d.who}`, pv || S.set.hide ? '' : f(debtLeft(d), d.cur));
  if (S.set.daily) for (let i = 0; i < 30; i++) { const d = addD(td, i); if (i === 0 && S.tx.some(t => t.d === d)) continue; put(at(d, S.set.dailyAt), 'خەرجییەکانی ئەمڕۆت تۆمار کردووە؟', 'یەک خولەک بەسە بۆ تۆمارکردنیان'); }
  N.remind(L.sort((a, b) => a.at - b.at).slice(0, 120));
}

/* ---------- شیت و فۆرم ---------- */
let F = null, CF = null; // CF = ژمێرەری کراوە
function sheet(title, body, foot = '', na) { const s = $('#sheet'), o = s.classList.contains('on'); s.className = 'on'; s.innerHTML = `<div class="bk" ${attr('close')}></div><div class="sh ${na || o ? 'na' : ''}" role="dialog"><div class="st"><h3>${title}</h3><button class="ib" aria-label="داخستن" ${attr('close')}>${ic('x')}</button></div><div class="bd">${body}</div>${foot ? `<div class="ft">${foot}</div>` : ''}</div>`; localize(s); }
function closeSheet() { if (document.activeElement) document.activeElement.blur(); $('#sheet').className = ''; $('#sheet').innerHTML = ''; F = cur().a.v && CF ? CF : null; }
/* form({title, f:[خانەکان], v:{}, save(v), del()}) */
function form(o) { F = o; o.v = o.v || {}; for (const x of o.f) if (x.t === 'money') { if (o.v[x.k] == null) o.v[x.k] = ''; else o.v[x.k] = typeof o.v[x.k] === 'number' ? (o.v[x.k] ? nf(o.v[x.k], o.v[x.c || 'cur']) : '') : o.v[x.k]; if (x.c !== false && !o.v[x.c || 'cur']) o.v[x.c || 'cur'] = S.set.cur; } drawForm(); }
const togg = (on, a, p, l, s) => `<button class="tg ${on ? 'on' : ''}" role="switch" aria-checked="${!!on}" ${attr(a, p)}><div>${l}${s ? `<span>${s}</span>` : ''}</div><i></i></button>`;
function field(x) {
  const v = F.v[x.k], id = 'f_' + x.k; let b = '';
  if (x.if && !x.if(F.v)) return '';
  if (x.t === 'info') return `<div class="hint" style="margin-bottom:12px">${typeof x.l === 'function' ? x.l(F.v) : x.l}</div>`;
  if (x.t === 'tog') return `<div class="f">${togg(v, 'fv', { k: x.k, v: !v }, x.l, x.s)}</div>`;
  if (x.t === 'seg') b = `<div class="seg">${x.o.map(([a, l]) => `<button class="${String(v) === String(a) ? 'on' : ''}" ${attr('fv', { k: x.k, v: a })}>${l}</button>`).join('')}</div>`;
  else if (x.t === 'chips') b = `<div class="chips w">${x.o.map(([a, l, i]) => `<button class="${(x.multi ? (v || []).includes(a) : v === a) ? 'on' : ''}" ${attr('fv', { k: x.k, v: a, m: x.multi })}>${i ? ic(i) : ''}${h(l)}</button>`).join('')}</div>`;
  else if (x.t === 'icons') b = `<div class="chips w">${ICSET.map(i => `<button aria-label="${i}" class="${v === i ? 'on' : ''}" ${attr('fv', { k: x.k, v: i })}>${ic(i)}</button>`).join('')}</div>`;
  else if (x.t === 'money') { const c = x.c === false ? x.cc || S.set.cur : F.v[x.c || 'cur']; b = `<div class="mn"><input class="in" id="${id}" data-k="${x.k}" data-m="1" inputmode="tel" autocomplete="off" placeholder="0" value="${h(v)}"><button ${x.c === false ? 'disabled' : attr('fv', { k: x.c || 'cur', v: c === 'IQD' ? 'USD' : 'IQD' })}>${cu(c)}</button></div><div class="hint" id="h_${x.k}"></div>`; }
  else if (x.t === 'area') b = `<textarea class="in" id="${id}" data-k="${x.k}" placeholder="${h(x.ph || '')}">${h(v)}</textarea>`;
  else b = `<input class="in" id="${id}" data-k="${x.k}" type="${{ date: 'date', month: 'month', num: 'text' }[x.t] || 'text'}" ${x.t === 'num' ? 'inputmode="decimal"' : ''} ${x.max ? `max="${x.max}"` : ''} ${x.list ? 'list="dl"' : ''} maxlength="80" placeholder="${h(x.ph || '')}" value="${h(v)}">${x.list ? `<datalist id="dl">${x.list.map(p => `<option value="${h(p)}">`).join('')}</datalist>` : ''}`;
  return `<div class="f"><label for="${id}">${x.l}</label>${b}${x.h ? `<div class="hint">${x.h}</div>` : ''}</div>`;
}
function drawForm() {
  const o = F, sc = $('#sheet .bd'), y = sc ? sc.scrollTop : 0;
  sheet(o.title, o.f.map(field).join('') + `<div class="err" id="ferr" role="alert"></div>`, (o.del ? `<button class="btn d" aria-label="سڕینەوە" ${attr('fdel')}>${ic('trash-2')}</button>` : '') + `<button class="btn" ${attr('fsave')}>${o.ok || 'پاشەکەوت'}</button>`, !!sc);
  F = o; $('#sheet .bd').scrollTop = y;
}
Act.fv = p => { if (p.m) { const l = F.v[p.k] = (F.v[p.k] || []).slice(), i = l.indexOf(p.v); i < 0 ? l.push(p.v) : l.splice(i, 1); } else F.v[p.k] = p.v; if (F.on) F.on(p.k, F.v); drawForm(); };
const fmtIn = s => { const n = norm(s); return /^\d+$/.test(n) ? Number(n).toLocaleString('en-US') : n.replace(/\*/g, '×').replace(/\//g, '÷'); };
document.addEventListener('input', e => {
  const el = e.target;
  if (el.dataset.q) { cur().a.q = el.value; const r = $('#res'); if (r) { r.innerHTML = P.search.res(cur().a); localize(r); } return; }
  if (el.dataset.ad) { AD[el.dataset.ad] = el.value; return; }
  if (!F || !el.dataset.k) return;
  if (el.dataset.m) { el.value = fmtIn(el.value); const v = calc(el.value), hn = $('#h_' + el.dataset.k); if (hn) hn.textContent = /[-+×÷]/.test(el.value) ? (isNaN(v) ? '' : dg('= ' + v.toLocaleString('en-US'))) : ''; }
  F.v[el.dataset.k] = el.value; if (F.live) F.live(F.v);
});
document.addEventListener('change', e => { const el = e.target; if (el.dataset.ad) { AD[el.dataset.ad] = el.value; } if (el.id === 'pick') photoPick(el); if (el.id === 'imp') importPick(el); });
Act.fsave = () => {
  if (!F || F.calc) return;
  const v = Object.assign({}, F.v);
  for (const x of F.f) {
    if (x.if && !x.if(v)) continue;
    if (x.t === 'money') { v[x.k] = calc(v[x.k]); if (isNaN(v[x.k]) || v[x.k] < 0 || (x.req && !(v[x.k] > 0))) return ferr('بڕی پارەکە بە دروستی بنووسە'); }
    else if (x.t === 'num') { const n = v[x.k] === '' || v[x.k] == null ? (x.req ? NaN : 0) : calc(v[x.k]); if (isNaN(n) || (x.min != null && n < x.min) || (x.mx != null && n > x.mx)) return ferr(`«${x.l}» بە دروستی پڕ بکەوە${x.mx != null ? ` (${x.min || 0} تا ${x.mx})` : ''}`); v[x.k] = n; }
    else if (typeof v[x.k] === 'string') { v[x.k] = v[x.k].trim(); if (x.req && !v[x.k]) return ferr(`«${x.l}» پڕ بکەوە`); }
    else if (x.req && (v[x.k] == null || (Array.isArray(v[x.k]) && !v[x.k].length))) return ferr(`«${x.l}» هەڵبژێرە`);
  }
  const o = F, e = o.save(v); if (typeof e === 'string') return ferr(e); if (F === o) closeSheet();
};
const ferr = t => { $('#ferr').textContent = dg(t); $('#ferr').scrollIntoView({ block: 'center' }); };
Act.fdel = () => { const d = F.del; closeSheet(); d(); };
const ask = (t, b, ok, fn) => { sheet(t, `<p style="line-height:1.8">${b}</p>`, `<button class="btn s" ${attr('close')}>نەخێر</button><button class="btn" ${attr('yes')}>${ok}</button>`); yesF = fn; };
let yesF = null; Act.yes = () => { const y = yesF; closeSheet(); y && y(); };
/* دانان/دەستکاری لە لیستێکدا */
const upsert = (l, o, v) => { if (o) Object.assign(o, v); else l.push(Object.assign({ id: uid() }, v)); };
const remove = (key, id, msg) => commit(() => { S[key] = S[key].filter(x => x.id !== id); }, msg || 'سڕایەوە', true);
const wnm = id => (by(S.wallets, id) || {}).name || 'پێشتر هەبوو'; // جزدانی بەتاڵ: پارەیەک لە دەرەوەی گیرفان
const wOpts = all => S.wallets.filter(w => all || !w.box).map(w => [w.id, w.name, w.icon]);
const cOpts = t => S.cats.filter(c => c.type === t && !c.sys).map(c => [c.id, c.name, c.icon]);
const ICSET = ['utensils', 'shopping-basket', 'shopping-cart', 'coffee', 'fuel', 'car', 'bus', 'house', 'zap', 'plug', 'droplets', 'wifi', 'smartphone', 'tv', 'users', 'baby', 'heart-pulse', 'pill', 'shirt', 'scissors', 'gift', 'plane', 'ticket', 'dumbbell', 'graduation-cap', 'school', 'book-open', 'briefcase', 'store', 'package', 'wrench', 'hammer', 'sofa', 'dog', 'flower-2', 'cigarette', 'banknote', 'landmark', 'credit-card', 'gem', 'coins', 'target', 'star', 'piggy-bank', 'vault', 'circle-ellipsis'];

/* ---------- چارت ---------- */
let CH = {};
function bars(id, data, o = {}) { // یەک زنجیرە، یەک ڕەنگ؛ کرتە بۆ بینینی وردەکاری
  const mx = Math.max(1, ...data.map(d => d.v)), n = data.length, W = 340, H = 150, pt = 14, pb = 20, st = W / n, bw = Math.min(26, st - 2);
  const sel = CH[id] != null && CH[id] < n ? CH[id] : o.sel != null ? o.sel : data.reduce((b, d, i) => d.v > data[b].v ? i : b, 0);
  const x = i => W - (i + 1) * st + (st - bw) / 2, y = v => pt + (H - pt - pb) * (1 - v / mx), ev = Math.ceil(n / 8);
  const g = [.5, 1].map(q => `<line x1="0" x2="${W}" y1="${y(mx * q)}" y2="${y(mx * q)}" stroke="var(--line)"/>`).join('');
  const b = data.map((d, i) => { const hh = H - pb - y(d.v), r = Math.min(4, hh, bw / 2); return (hh > .5 ? `<path d="M${x(i)},${H - pb}v${-(hh - r)}q0,${-r} ${r},${-r}h${bw - 2 * r}q${r},0 ${r},${r}v${hh - r}z" fill="var(--mark)" opacity="${i === sel ? 1 : .42}"/>` : '') + (i % ev === 0 || n <= 12 ? `<text x="${x(i) + bw / 2}" y="${H - 4}" text-anchor="middle" ${i === sel ? 'style="fill:var(--ink);font-weight:800"' : ''}>${d.s}</text>` : '') + `<rect x="${W - (i + 1) * st}" y="0" width="${st}" height="${H}" fill="transparent" ${attr('bar', { id, i })}/>`; }).join('');
  return `<div class="ch"><div class="tip"><span>${data[sel].l}</span>${m(data[sel].v)}</div><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${h(o.t || 'چارت')}">${g}<line x1="0" x2="${W}" y1="${H - pb}" y2="${H - pb}" stroke="var(--mut)" opacity=".4"/>${b}</svg></div>`;
}
Act.bar = p => { CH[p.id] = p.i; render(); };
function slices(l) { // ڕەنگ بۆ پۆلەکەیە؛ ئەگەر بەرکەوت، یەکەم ڕەنگی بەتاڵ
  const top = l.slice(0, l.length > 6 ? 5 : 6), used = new Set();
  const r = top.map(x => { let c = cat(x.c).col % 8; while (used.has(c)) c = (c + 1) % 8; used.add(c); return { c: x.c, n: cat(x.c).name, v: x.v, col: c + 1 }; });
  const o = sum(l.slice(top.length), x => x.v); if (o > 0) r.push({ c: '', n: 'ئەوانی تر', v: o, col: 9 }); return r;
}
function donut(l, a) {
  const T = sum(l, x => x.v), s = slices(l), R = 74, C = 2 * Math.PI * R; let off = 0;
  const arcs = s.map(x => { const len = x.v / T * C, g = s.length > 1 ? 3 : 0; const r = `<circle cx="95" cy="95" r="${R}" fill="none" stroke="var(--s${x.col})" stroke-width="26" stroke-dasharray="${Math.max(1, len - g)} ${C}" stroke-dashoffset="${-off}" transform="rotate(-90 95 95)"/>`; off += len; return r; }).join('');
  return `<div class="dn"><svg viewBox="0 0 190 190" role="img" aria-label="دابەشبوونی خەرجی">${arcs}<foreignObject x="35" y="62" width="120" height="66"><div xmlns="http://www.w3.org/1999/xhtml" style="text-align:center;font-size:12px;line-height:1.5;color:var(--mut)">کۆی خەرجی<div style="font-size:17px;font-weight:800;color:var(--ink)">${m(T)}</div></div></foreignObject></svg><div class="lg">${s.map(x => `<button ${x.c ? attr('go', { p: 'search', a: { c: x.c, from: a.from, to: a.to, sc: a.sc } }) : ''}><i style="background:var(--s${x.col})"></i><span>${h(x.n)}</span>${m(x.v)}<small>${Math.round(x.v / T * 100)}٪</small></button>`).join('')}</div></div>`;
}
function ring(p, t) { const R = 27, C = 2 * Math.PI * R, q = Math.max(0, Math.min(1, p)); return `<svg class="ring" viewBox="0 0 66 66" aria-hidden="true"><circle cx="33" cy="33" r="${R}" fill="none" stroke="var(--soft)" stroke-width="8"/><circle cx="33" cy="33" r="${R}" fill="none" stroke="var(${q < .15 ? '--neg' : '--mark'})" stroke-width="8" stroke-linecap="round" stroke-dasharray="${q * C} ${C}" transform="rotate(-90 33 33)" ${q <= 0 ? 'opacity="0"' : ''}/><text x="33" y="38" text-anchor="middle" style="font:800 14px Vazir;fill:var(--ink)">${t}</text></svg>`; }
const pbar = (v, mx) => { const r = mx > 0 ? v / mx : 0; return `<div class="bar ${r > 1 ? 'o' : r >= .8 ? 'w' : ''}"><i style="width:${Math.min(100, Math.max(0, r * 100))}%"></i></div>`; };

/* ---------- قوفڵ ---------- */
let pin = '', lockMsg = '', hidAt = 0;
function lock() { closeSheet(); pin = ''; $('#lock').className = 'on'; drawLock(); if (LS.get('bio') === '1' && N.canBio()) setTimeout(() => N.bio(), 250); }
function drawLock() {
  $('#lock').innerHTML = `${ic('wallet')}<h2 style="font-size:22px">گیرفان</h2><div class="ds">${[0, 1, 2, 3].map(i => `<i class="${pin.length > i ? 'on' : ''}"></i>`).join('')}</div><div class="sm" style="min-height:24px" role="alert">${lockMsg}</div><div class="kp">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => `<button ${attr('pk', n)}>${n}</button>`).join('')}<button class="n" aria-label="پەنجەمۆر" ${LS.get('bio') === '1' && N.canBio() ? attr('bio') : 'style="visibility:hidden"'}>${ic('fingerprint')}</button><button ${attr('pk', 0)}>0</button><button class="n" aria-label="سڕینەوە" ${attr('pk', 'd')}>${ic('delete')}</button></div><button class="sm" style="min-height:44px;opacity:.8" ${attr('device')}>PINـەکەم لەبیرکردووە</button>`; localize($('#lock'));
}
Act.pk = p => { lockMsg = ''; if (p === 'd') pin = pin.slice(0, -1); else if (pin.length < 4) pin += p; drawLock(); if (pin.length === 4) setTimeout(() => { const r = N.checkPin(pin); pin = ''; if (r.ok) unlocked(); else { N.buzz(); lockMsg = r.wait ? `زۆر هەوڵت دا. ${r.wait} چرکە چاوەڕێ بکە` : 'PINـەکە هەڵەیە'; drawLock(); } }, 80); };
Act.bio = () => N.bio(); Act.device = () => N.device();
window.onUnlock = () => unlocked();
function unlocked() { $('#lock').className = ''; lockMsg = ''; if (!READY) start(); else render(); }
window.onPauseApp = () => { hidAt = Date.now(); };
window.onResumeApp = () => { if (READY && N.hasPin() && hidAt && Date.now() - hidAt > 60000) { N.relock(); lock(); } else if (READY) { daily(); render(); } hidAt = 0; };

/* ---------- دەستپێک ---------- */
let READY = false, pending = '';
window.onIntent = a => { pending = a; if (READY) runIntent(); };
function runIntent() { const p = pending; pending = ''; if (!S.set.onboard || !p) return; if (p === 'add') Act.add('e'); else if (p === 'inc') Act.add('i'); else if (p === 'bills') go('bills'); else if (p === 'receipt') go('receipt'); }
function daily() { const n = runAuto(); if (n.length) { save(); toast(`${n.length} پارەی دووبارەبوو خۆکارانە تۆمار کرا`); } }
function start() {
  const s = N.load(); if (s && s !== 'LOCKED') { try { S = clean(JSON.parse(s)); } catch (e) { S = blank(); const l = N.autos(); let ok = 0; for (const x of l) try { S = clean(JSON.parse(N.loadAuto(x.n))); ok = 1; break; } catch (z) { } if (l.length) setTimeout(() => toast(ok ? 'داتاکە لە دوایین پاشەکەوتی خۆکار گەڕێنرایەوە' : 'داتاکە نەخوێنرایەوە'), 500); } }
  READY = true; if (S.set.onboard) { daily(); N.cleanPhotos(S.tx.filter(t => t.ph).map(t => t.ph)); sync(); } render(true); runIntent();
}
function boot() { document.fonts.load('700 20px Vazir', 'گیرفان'); document.fonts.load('700 20px Vazir', '0123'); if (N.hasPin()) { theme(); lock(); } else start(); }
window.onInsets = (t, b) => { document.documentElement.style.setProperty('--sat', t + 'px'); document.documentElement.style.setProperty('--sab', b + 'px'); };
