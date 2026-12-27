'use strict';
/* گیرفان — وەسڵ، چیرۆک، ڕاپۆرتی PDF و Excel */
const TC = { lime: { a: '#1b1c1e', b: '#c6ff1f', on: '#17181a', t: '#eef0f3' }, green: { a: '#123c2d', b: '#cfe6b8', on: '#10231b', t: '#eef4ec' }, blue: { a: '#143a63', b: '#e8b23c', on: '#241a02', t: '#e9f0fa' } };
const cv = (w, hh) => { const c = document.createElement('canvas'); c.width = w; c.height = hh; const x = c.getContext('2d'); x.direction = 'rtl'; x.textBaseline = 'alphabetic'; return [c, x]; };
function T_(x, s, px, y, o = {}) { // دەق لەسەر کانڤاس، بە بچووککردنەوە ئەگەر جێی نەبوو
  let z = o.z || 34; s = dg(String(s)); x.fillStyle = o.c || '#17181a'; x.textAlign = o.a || 'right';
  const set = () => x.font = `${o.w || 500} ${z}px Vazir`; set();
  if (o.mx) { while (x.measureText(s).width > o.mx && z > (o.min || 22)) { z--; set(); } while (x.measureText(s).width > o.mx && s.length > 2) s = s.replace(/…$/, '').slice(0, -1) + '…'; }
  x.fillText(s, px, y); return x.measureText(s).width;
}
const RR = (x, a, b, w, hh, r, c) => { x.fillStyle = c; x.beginPath(); x.roundRect(a, b, w, hh, r); x.fill(); };
const fx = (a, c = S.set.cur, plus) => `\u2066${rnd(a, c) < 0 ? '−' : plus && a > 0 ? '+' : ''}${nf(a, c)}\u2069 ${cu(c)}`; // وەسڵ هەمیشە ژمارە نیشان دەدات

const recNo = key => { if (!S.receipts[key]) { S.receipts[key] = ++S.set.rno; save(); } return String(S.receipts[key]).padStart(5, '0'); };
function recData(a) {
  if (a.tx) {
    const t = by(S.tx, a.tx); if (!t) return null; const w = by(S.wallets, t.w) || {}, w2 = by(S.wallets, t.w2) || {};
    const rows = [['جۆر', { e: 'خەرجی', i: 'داهات', x: 'گواستنەوە' }[t.t]]]; if (t.t !== 'x') rows.push(['پۆل', cat(t.c).name]); if (t.n) rows.push(['تێبینی', t.n]); if (t.p) rows.push(['شوێن', t.p]); rows.push(['جزدان', t.t === 'x' ? `${wnm(t.w)} ← ${wnm(t.w2)}` : w.name || '']); if (t.cur !== S.set.cur) rows.push(['بەرامبەر', fx(base(t))]);
    return { key: 't' + t.id, title: t.t === 'i' ? 'وەسڵی وەرگرتن' : t.t === 'x' ? 'وەسڵی گواستنەوە' : 'وەسڵی خەرجی', sub: full(t.d) + (t.tm ? ' · ' + t.tm : ''), open: null, rows, sums: [], tl: 'کۆی گشتی', tv: fx(t.a, t.cur) };
  }
  const one = a.from === a.to, L = one ? hand(a.from) : ledger(a.from, a.to), oth = one ? elseOut(a.from) : 0, rows = [];
  if (L.rows.length <= 45) L.rows.forEach(({ t, v }) => rows.push([(t.t === 's' ? 'پارەی نووسراو' : t.t === 'x' ? (v < 0 ? 'هەڵگرتن / گواستنەوە' : 'دەرهێنان / گواستنەوە') : t.n || t.p || cat(t.c).name) + (one ? '' : '  ·  ' + dShort(t.d)), fx(v, S.set.cur, 1)]));
  else { const g = {}; L.rows.forEach(({ t, v }) => { const k = t.t === 's' ? 'پارەی نووسراو' : t.t === 'x' ? 'گواستنەوە' : (t.t === 'i' ? 'داهات: ' : '') + cat(t.c).name; g[k] = g[k] || [0, 0]; g[k][0] += v; g[k][1]++; }); Object.entries(g).sort((p, q) => p[1][0] - q[1][0]).forEach(([k, [v, n]]) => rows.push([`${k}  (${n})`, fx(v, S.set.cur, 1)])); }
  const sums = [['کۆی داهات', fx(L.inc)], ['کۆی خەرجی', fx(-L.out)]]; if (L.kept) sums.push([L.kept > 0 ? 'هەڵگیراو' : 'دەرهێنراو', fx(-L.kept, S.set.cur, 1)]); if (L.adj) sums.push(['پارەی نووسراو', fx(L.adj, S.set.cur, 1)]); if (L.mv) sums.push(['قەرز و قورعە', fx(L.mv, S.set.cur, 1)]); if (one && allow(a.from)) { const q = daily_(a.from); sums.push(['ڕۆژانە', fx(q.a)], ['لە ڕۆژانە ماوە', fx(q.left)]); } if (oth) sums.push(['لە جزدانی تر خەرج کراوە', fx(oth)]);
  return { key: a.from + '_' + a.to, title: one ? 'وەسڵی ڕۆژ' : a.k === 'w' ? 'وەسڵی هەفتە' : 'وەسڵی مانگ', sub: one ? full(a.from) : dShort(a.from) + ' تا ' + dShort(a.to) + 'ی ' + a.to.slice(0, 4), open: fx(L.open), ol: 'پارەی ناو گیرفان', rows, sums, tl: 'لە گیرفان ماوە', tv: fx(L.close) };
}
function drawReceipt(a) {
  const D = recData(a); if (!D) return null; const st = S.set.rstyle, C = TC[S.set.theme], W = 1080, rh = 74, n = Math.max(1, D.rows.length), no = recNo(D.key);
  const dark = st === 'dark', ink = dark ? '#f4f5f6' : '#17181a', mut = dark ? '#a9b0b8' : '#666c74', bg = st === 'paper' ? '#dcdfe3' : dark ? '#121417' : '#ffffff', ln = dark ? '#30353b' : '#dfe2e6';
  const hh = 330 + (D.open ? 100 : 0) + n * rh + 40 + D.sums.length * 62 + 190 + 190, [c, x] = cv(W, hh); x.fillStyle = bg; x.fillRect(0, 0, W, hh);
  const L = 110, R = W - 110; let y;
  if (st === 'paper') { x.shadowColor = 'rgba(0,0,0,.18)'; x.shadowBlur = 30; x.fillStyle = '#fffefa'; x.beginPath(); x.moveTo(50, 60); const k = 28, s = (W - 100) / 35; for (let i = 0; i < 35; i++) { x.lineTo(50 + s * (i + .5), 60 - k + 8); x.lineTo(50 + s * (i + 1), 60); } x.lineTo(W - 50, hh - 60); for (let i = 35; i > 0; i--) { x.lineTo(50 + s * (i - .5), hh - 60 + k - 8); x.lineTo(50 + s * (i - 1), hh - 60); } x.closePath(); x.fill(); x.shadowBlur = 0; }
  const line = (yy, d) => { x.strokeStyle = st === 'paper' ? '#b9bcc0' : ln; x.lineWidth = 2; x.setLineDash(d || st === 'paper' ? [10, 9] : []); x.beginPath(); x.moveTo(L, yy); x.lineTo(R, yy); x.stroke(); x.setLineDash([]); };
  if (st === 'modern') { x.fillStyle = C.a; x.beginPath(); x.roundRect(0, 0, W, 268, [0, 0, 56, 56]); x.fill(); T_(x, D.title, R, 118, { z: 58, w: 800, c: '#fff' }); T_(x, D.sub, R, 178, { z: 30, c: '#d3dadd', mx: 640 }); T_(x, S.set.name, R, 228, { z: 30, c: C.b, w: 700, mx: 600 }); RR(x, L, 74, 220, 66, 33, C.b); T_(x, '#' + no, L + 110, 119, { z: 32, w: 800, a: 'center', c: C.on }); y = 340; }
  else { T_(x, D.title, W / 2, 158, { z: 56, w: 800, a: 'center', c: dark ? C.b : ink }); T_(x, D.sub, W / 2, 210, { z: 30, a: 'center', c: mut, mx: 820 }); T_(x, S.set.name, R, 268, { z: 28, c: ink, w: 700, mx: 520 }); T_(x, 'ژمارە ' + no, L, 268, { z: 28, a: 'left', c: mut }); line(292, 1); y = 350; }
  if (D.open) { if (st !== 'paper') RR(x, L - 24, y - 50, W - 172, 78, 20, dark ? '#1f2328' : C.t); T_(x, D.ol, R, y, { w: 700, c: ink }); T_(x, D.open, L, y, { w: 800, a: 'left', c: ink }); y += 100; }
  if (!D.rows.length) { T_(x, 'هیچ مامەڵەیەک نییە', W / 2, y, { a: 'center', c: mut }); y += rh; }
  D.rows.forEach((r, i) => { const w = T_(x, r[1], L, y, { z: 32, w: 700, a: 'left', c: String(r[1]).includes('+') ? (dark ? '#62d072' : '#00751a') : ink, mx: 560 }); T_(x, r[0], R, y, { z: 32, c: ink, mx: W - 250 - w }); if (st !== 'paper' && i < D.rows.length - 1) line(y + 26); y += rh; });
  line(y - 24, 1); y += 36; D.sums.forEach(r => { T_(x, r[0], R, y, { z: 29, c: mut }); T_(x, r[1], L, y, { z: 29, a: 'left', c: mut, w: 700 }); y += 62; });
  y += 8; RR(x, L - 24, y - 46, W - 172, 120, 28, st === 'paper' ? '#17181a' : C.a); if (dark) { x.strokeStyle = C.b; x.lineWidth = 3; x.stroke(); }
  T_(x, D.tl, R - 14, y + 28, { z: 36, w: 700, c: '#fff' }); T_(x, D.tv, L + 14, y + 30, { z: 50, w: 800, a: 'left', c: C.b, mx: 560 }); y += 140;
  if (st === 'paper') { let s = 7; for (let i = 0, px = 330; px < 750; i++) { s = (s * 31 + no.charCodeAt(i % 5) + i) % 97; const w = 2 + s % 7; x.fillStyle = '#17181a'; if (i % 2 === 0) x.fillRect(px, y - 14, w, 56); px += w + 2; } y += 76; } else y += 34;
  T_(x, 'گیرفان  ·  گەشتیار یوسف و تیمی پرۆفیسۆر', W / 2, y, { z: 24, a: 'center', c: mut });
  return c;
}
P.receipt = a => {
  const k = a.k || 'd', at = a.d || today(); if (!a.tx && !a.from) { const R = range(k, at); a.from = R.from; a.to = R.to; }
  const mv = n => { const R = range(k, at), d = n < 0 ? R.prev : R.next, Q = range(k, d); return { d, from: Q.from, to: Q.to, k }; };
  const b = (i, l, w, p) => `<button class="btn ${p ? '' : 'c'}" ${attr('rout', w)}>${ic(i)}${l}</button>`;
  return top_('وەسڵ') + `<div class="pad">${a.tx ? '' : `<div class="seg" style="margin-bottom:12px">${[['d', 'ڕۆژ'], ['w', 'هەفتە'], ['m', 'مانگ']].map(([q, l]) => { const R = range(q, at); return `<button class="${k === q ? 'on' : ''}" ${attr('set', { k: q, d: at, from: R.from, to: R.to })}>${l}</button>`; }).join('')}</div><div class="sw"><button class="ib" aria-label="پێشوو" ${attr('set', mv(-1))}>${ic('chevron-right')}</button><b>${range(k, at).l}</b><button class="ib" aria-label="دواتر" ${attr('set', mv(1))}>${ic('chevron-left')}</button></div>`}
  <div class="chips" style="margin-bottom:12px">${[['paper', 'کاغەزی دوکان'], ['modern', 'مۆدێرن'], ['dark', 'تاریک']].map(([q, l]) => `<button class="${S.set.rstyle === q ? 'on' : ''}" ${attr('rstyle', q)}>${l}</button>`).join('')}</div>
  <img class="cv" id="rcv" alt="وەسڵ"><div class="row" style="margin-top:14px">${b('share-2', 'ناردن', 'share', 1)}${b('image', 'وێنە', 'img')}</div><div class="row" style="margin-top:8px">${b('download', 'PDF', 'pdf')}${b('printer', 'چاپ', 'print')}</div></div>`;
};
const png = c => c.toDataURL('image/png').split(',')[1];
P.receipt.after = a => document.fonts.ready.then(() => { const i = $('#rcv'); if (!i) return; const c = drawReceipt(a); if (c) i.src = c.toDataURL('image/png'); else go('home'); });
Act.rstyle = k => { S.set.rstyle = k; save(); render(); };
Act.rout = w => { const c = drawReceipt(cur().a), n = 'Girfan-' + String(S.set.rno && S.receipts[recData(cur().a).key]).padStart(5, '0'); if (w === 'share') N.out('share', n + '.png', 'image/png', png(c)); else if (w === 'img') N.out('save', n + '.png', 'image/png', png(c)); else N.pdf(w === 'pdf' ? 'save' : 'print', n + '.pdf', [png(c)], false); };

/* ---------- چیرۆکی مانگ و ساڵ ---------- */
function storyData(a) {
  const y = a.y, k = a.k || pk(today()), s = y ? pStart(y + '-01') : pStart(k), e = y ? pEnd(y + '-12') : pEnd(k), nm = y ? 'ساڵی ' + y : mName(k) + 'ی ' + k.slice(0, 4), E = spent(s, e, 'me'), I = income(s, e, 'me'), l = byCat(s, e, 'me'), T = txs(s, e, 'me', 'e'); if (!T.length) return null;
  const D = {}; T.forEach(t => D[t.d] = (D[t.d] || 0) + base(t)); const bd = Object.entries(D).sort((p, q) => q[1] - p[1])[0], mt = T.slice().sort((p, q) => base(q) - base(p))[0], pl = byPlace(s, e, 'me')[0], last = e < today() ? e : today(), first = S.tx.reduce((q, t) => t.d < q ? t.d : q, last), z = Math.max(0, diffD(first > s ? first : s, last) + 1 - Object.keys(D).length);
  return [{ t: 'چیرۆکی ' + nm, b: String(T.length), s: 'خەرجیت تۆمار کرد', x: ['کۆی گشتی ' + fx(E)] }, { t: 'زۆرترین پارەت بۆ', b: cat(l[0].c).name, s: `${fx(l[0].v)}، واتە ${Math.round(l[0].v / E * 100)}٪ی خەرجییەکانت`, x: l.slice(1, 4).map((q, i) => `${i + 2}.  ${cat(q.c).name}   ${fx(q.v)}`) }, { t: 'گرانترین ڕۆژت', b: dShort(bd[0]), s: fx(bd[1]) + ' لە یەک ڕۆژدا', x: ['گەورەترین خەرجی: ' + (mt.n || mt.p || cat(mt.c).name), fx(mt.a, mt.cur)] }, { t: 'ڕۆژانی بێ خەرجی', b: String(z), s: 'ڕۆژ هیچت خەرج نەکرد', x: pl ? ['زۆرترین شوێن: ' + pl.p, pl.n + ' جار'] : [] }, { t: I >= E ? 'ماوەتەوە' : 'زیاتر لە داهاتت خەرج کرد', b: fx(Math.abs(I - E)), s: `داهات ${fx(I)}`, x: ['خەرجی ' + fx(E)] }];
}
function drawStory(a) {
  const D = storyData(a); if (!D) return null; const i = a.i || 0, d = D[i], C = TC[S.set.theme], [c, x] = cv(1080, 1700), alt = i % 2; x.fillStyle = alt ? C.b : C.a; x.fillRect(0, 0, 1080, 1700); const fg = alt ? C.on : '#fff', hi = alt ? C.a : C.b;
  x.globalAlpha = .12; x.strokeStyle = fg; x.lineWidth = 46; for (let r = 120; r < 700; r += 130) { x.beginPath(); x.arc([60, 1040, 1040, 60, 540][i], [1600, 1620, 90, 120, 1700][i], r, 0, 7); x.stroke(); } x.globalAlpha = 1;
  D.forEach((_, j) => RR(x, 1080 - 70 - (j + 1) * 180 - j * 10, 70, 180, 10, 5, j <= i ? fg : alt ? 'rgba(0,0,0,.2)' : 'rgba(255,255,255,.25)'));
  T_(x, d.t, 990, 420, { z: 62, w: 700, c: fg, mx: 900 }); T_(x, d.b, 990, 680, { z: d.b.length < 4 ? 240 : 150, w: 900, c: hi, mx: 900, min: 60 }); T_(x, d.s, 990, 790, { z: 48, w: 600, c: fg, mx: 900 });
  d.x.forEach((s, j) => { RR(x, 90, 910 + j * 130, 900, 106, 30, alt ? 'rgba(0,0,0,.09)' : 'rgba(255,255,255,.1)'); T_(x, s, 950, 978 + j * 130, { z: 40, w: 600, c: fg, mx: 820 }); });
  T_(x, 'گیرفان', 540, 1610, { z: 38, w: 800, a: 'center', c: fg }); return c;
}
P.story = a => top_('چیرۆک') + `<div class="pad">${storyData(a) ? `<img class="cv" id="scv" alt="چیرۆک" ${attr('stn')}><div class="hint" style="text-align:center;margin:8px">کرتە لە وێنەکە بکە بۆ دواتر (${(a.i || 0) + 1} لە ٥)</div><div class="row"><button class="btn" ${attr('sto', 'share')}>${ic('share-2')}ناردن</button><button class="btn c" ${attr('sto', 'save')}>${ic('download')}پاشەکەوت</button></div>` : `<div class="card">${empty('sparkles', 'لەم ماوەیەدا هیچ خەرجییەک نییە بۆ دروستکردنی چیرۆک')}</div>`}</div>`;
P.story.after = a => document.fonts.ready.then(() => { const i = $('#scv'); if (i) i.src = drawStory(a).toDataURL('image/png'); });
Act.stn = () => { const a = cur().a; a.i = ((a.i || 0) + 1) % 5; render(); };
Act.sto = w => N.out(w, `Girfan-story-${(cur().a.i || 0) + 1}.png`, 'image/png', png(drawStory(cur().a)));

/* ---------- ڕاپۆرتی PDF (A4) ---------- */
Act.rpdf = a => {
  const C = TC[S.set.theme], W = 1240, HH = 1754, pages = []; let c, x, y; const I = income(a.from, a.to, a.sc), E = spent(a.from, a.to, a.sc);
  const page = () => { [c, x] = cv(W, HH); x.fillStyle = '#fff'; x.fillRect(0, 0, W, HH); pages.push(c); y = 110; T_(x, 'گیرفان  ·  لاپەڕە ' + pages.length, W / 2, HH - 50, { z: 20, a: 'center', c: '#777' }); }, need = q => { if (y + q > HH - 100) page(); };
  page(); x.fillStyle = C.a; x.fillRect(0, 0, W, 210); T_(x, 'ڕاپۆرتی خەرجی', W - 80, 105, { z: 48, w: 800, c: '#fff' }); T_(x, a.l, W - 80, 160, { z: 28, c: C.b, mx: 700 }); T_(x, S.set.name, 80, 105, { z: 28, a: 'left', c: '#fff', mx: 400 }); T_(x, a.sc === 'me' ? 'کەسی' : a.sc === 'shop' ? 'دوکان' : '', 80, 160, { z: 24, a: 'left', c: '#ddd' }); y = 250;
  [['داهات', I], ['خەرجی', E], ['جیاوازی', I - E]].forEach(([l, v], i) => { const w = 350, px = W - 80 - (i + 1) * w - i * 15; RR(x, px, y, w, 130, 22, C.t); T_(x, l, px + w - 26, y + 48, { z: 24, c: '#555' }); T_(x, fx(v), px + w - 26, y + 98, { z: 34, w: 800, mx: w - 50 }); }); y += 200;
  const head = t => { need(120); T_(x, t, W - 80, y, { z: 32, w: 800 }); y += 50; };
  head('پۆلەکان'); const l = byCat(a.from, a.to, a.sc), mx = l[0] ? l[0].v : 1; l.forEach(q => { need(56); T_(x, cat(q.c).name, W - 80, y, { z: 25, mx: 260 }); RR(x, W - 370 - 440, y - 18, 440, 18, 9, '#edeff1'); const w = Math.max(9, 440 * q.v / mx); RR(x, W - 370 - w, y - 18, w, 18, 9, C.a); T_(x, fx(q.v), 80, y, { z: 25, w: 700, a: 'left' }); T_(x, Math.round(q.v / E * 100) + '٪', 390, y, { z: 23, a: 'right', c: '#666' }); y += 52; }); y += 34;
  head('مامەڵەکان'); shown().filter(t => inR(t, a.from, a.to) && (a.sc === 'all' || (t.sc || 'me') === a.sc)).sort(srt).forEach((t, i) => { need(48); if (i % 2 === 0) RR(x, 60, y - 32, W - 120, 46, 8, '#f6f7f8'); T_(x, t.d, W - 80, y, { z: 21, c: '#555' }); T_(x, t.t === 'x' ? 'گواستنەوە' : cat(t.c).name, W - 250, y, { z: 22, mx: 230 }); T_(x, [t.n, t.p].filter(Boolean).join(' · '), W - 500, y, { z: 21, c: '#555', mx: 380, min: 18 }); T_(x, (t.t === 'e' ? '−' : t.t === 'i' ? '+' : '') && fx(t.t === 'e' ? -t.a : t.a, t.cur, 1) || fx(t.a, t.cur), 80, y, { z: 22, w: 700, a: 'left' }); y += 46; });
  N.pdf('save', `Girfan-report-${a.from}.pdf`, pages.map(png), true);
};

/* ---------- Excel (xlsx) بەبێ کتێبخانە ---------- */
const CRC = (() => { const t = new Uint32Array(256); for (let i = 0; i < 256; i++) { let c = i; for (let j = 0; j < 8; j++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[i] = c >>> 0; } return u => { let c = ~0; for (const b of u) c = t[(c ^ b) & 255] ^ (c >>> 8); return ~c >>> 0; }; })();
function zip(files) {
  const out = [], cd = []; let off = 0; const E = new TextEncoder(), le = (v, n) => [...Array(n)].map((_, i) => (v >>> (8 * i)) & 255);
  for (const [n, s] of files) { const nb = E.encode(n), d = E.encode(s), c = CRC(d), hd = [...le(20, 2), ...le(0x800, 2), ...le(0, 2), ...le(0, 2), ...le(0x5C21, 2), ...le(c, 4), ...le(d.length, 4), ...le(d.length, 4), ...le(nb.length, 2), ...le(0, 2)]; out.push(new Uint8Array([0x50, 0x4b, 3, 4, ...hd]), nb, d); cd.push(new Uint8Array([0x50, 0x4b, 1, 2, ...le(20, 2), ...hd, ...le(0, 2), ...le(0, 2), ...le(0, 2), ...le(0, 4), ...le(off, 4)]), nb); off += 30 + nb.length + d.length; }
  const cs = cd.reduce((q, u) => q + u.length, 0); const all = [...out, ...cd, new Uint8Array([0x50, 0x4b, 5, 6, 0, 0, 0, 0, ...le(files.length, 2), ...le(files.length, 2), ...le(cs, 4), ...le(off, 4), 0, 0])], r = new Uint8Array(all.reduce((q, u) => q + u.length, 0)); let p = 0; all.forEach(u => { r.set(u, p); p += u.length; }); return r;
}
function xlsx(sheets) {
  const xe = s => h(s).replace(/[\x00-\x08\x0b\x0c\x0e-\x1f]/g, ''), col = i => String.fromCharCode(65 + i), X = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n', ns = 'http://schemas.openxmlformats.org/spreadsheetml/2006/main', rn = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships';
  const cell = (v, r, i, hd) => typeof v === 'number' ? `<c r="${col(i)}${r}" s="2"><v>${v}</v></c>` : `<c r="${col(i)}${r}" t="inlineStr"${hd ? ' s="1"' : ''}><is><t xml:space="preserve">${xe(v)}</t></is></c>`;
  const f = [['[Content_Types].xml', X + `<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>${sheets.map((_, i) => `<Override PartName="/xl/worksheets/sheet${i + 1}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`).join('')}</Types>`],
  ['_rels/.rels', X + `<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="${rn}/officeDocument" Target="xl/workbook.xml"/></Relationships>`],
  ['xl/workbook.xml', X + `<workbook xmlns="${ns}" xmlns:r="${rn}"><sheets>${sheets.map((s, i) => `<sheet name="${xe(s.n)}" sheetId="${i + 1}" r:id="rId${i + 1}"/>`).join('')}</sheets></workbook>`],
  ['xl/_rels/workbook.xml.rels', X + `<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${sheets.map((_, i) => `<Relationship Id="rId${i + 1}" Type="${rn}/worksheet" Target="worksheets/sheet${i + 1}.xml"/>`).join('')}<Relationship Id="rId99" Type="${rn}/styles" Target="styles.xml"/></Relationships>`],
  ['xl/styles.xml', X + `<styleSheet xmlns="${ns}"><numFmts count="1"><numFmt numFmtId="164" formatCode="#,##0.##"/></numFmts><fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><color rgb="FFFFFFFF"/><sz val="11"/><name val="Calibri"/></font></fonts><fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FF${TC[S.set.theme].a.slice(1).toUpperCase()}"/></patternFill></fill></fills><borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="3"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf numFmtId="0" fontId="1" fillId="2" borderId="0" xfId="0" applyFont="1" applyFill="1"/><xf numFmtId="3" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/></cellXfs></styleSheet>`]];
  sheets.forEach((s, i) => f.push([`xl/worksheets/sheet${i + 1}.xml`, X + `<worksheet xmlns="${ns}"><sheetViews><sheetView rightToLeft="1" workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews><cols>${s.r[0].map((_, j) => `<col min="${j + 1}" max="${j + 1}" width="18" customWidth="1"/>`).join('')}</cols><sheetData>${s.r.map((r, k) => `<row r="${k + 1}">${r.map((v, j) => cell(v, k + 1, j, !k)).join('')}</row>`).join('')}</sheetData></worksheet>`]));
  return zip(f);
}
Act.xlsx = a => {
  const T = shown().filter(t => inR(t, a.from, a.to) && (a.sc === 'all' || (t.sc || 'me') === a.sc)).sort(srt), cn = S.set.cur === 'USD' ? 'دۆلار' : 'دینار', wn = wnm, ks = []; for (let k = pk(a.from); k <= pk(a.to); k = addM(k, 1)) ks.push(k);
  const l = byCat(a.from, a.to, a.sc), E = sum(l, q => q.v) || 1;
  const u = xlsx([{ n: 'مامەڵەکان', r: [['بەروار', 'کات', 'جۆر', 'پۆل', 'بڕ', 'دراو', 'بە ' + cn, 'تێبینی', 'شوێن', 'جزدان', 'هی']].concat(T.map(t => [t.d, t.tm || '', { e: 'خەرجی', i: 'داهات', x: 'گواستنەوە' }[t.t], t.t === 'x' ? '' : cat(t.c).name, t.a, t.cur === 'USD' ? 'دۆلار' : 'دینار', rnd(base(t)), t.n || '', t.p || '', wn(t.w) + (t.t === 'x' ? ' ← ' + wn(t.w2) : ''), t.sc === 'shop' ? 'دوکان' : 'کەسی'])) },
  { n: 'مانگەکان', r: [['مانگ', 'داهات', 'خەرجی', 'جیاوازی']].concat(ks.map(k => { const i = income(pStart(k), pEnd(k), a.sc), e = spent(pStart(k), pEnd(k), a.sc); return [mName(k) + ' ' + k.slice(0, 4), i, e, rnd(i - e)]; })) },
  { n: 'پۆلەکان', r: [['پۆل', 'بڕ', '٪']].concat(l.map(q => [cat(q.c).name, q.v, Math.round(q.v / E * 100)])) },
  { n: 'قەرزەکان', r: [['ناو', 'جۆر', 'بڕ', 'ماوە', 'دراو', 'کاتی دانەوە']].concat(S.debts.map(d => [d.who, d.dir === 'owe' ? 'قەرزارم' : 'قەرزارمە', d.a, debtLeft(d), d.cur === 'USD' ? 'دۆلار' : 'دینار', d.due || ''])) }]);
  N.out('save', `Girfan-${a.from}.xlsx`, 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', b64u(u)); return u;
};
