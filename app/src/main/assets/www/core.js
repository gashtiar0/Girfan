'use strict';
/* گیرفان — بنەمای داتا و هەژمارکردن (بەبێ DOM، لە Node تاقی دەکرێتەوە) */
const pad = n => String(n).padStart(2, '0');
const ymd = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
const pd = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d, 12); };
const addD = (s, n) => { const d = pd(s); d.setDate(d.getDate() + n); return ymd(d); };
const diffD = (a, b) => Math.round((pd(b) - pd(a)) / 864e5);
const dim = k => { const [y, m] = k.split('-').map(Number); return new Date(y, m, 0).getDate(); };
const addM = (k, n) => { const [y, m] = k.split('-').map(Number); const d = new Date(y, m - 1 + n, 1, 12); return d.getFullYear() + '-' + pad(d.getMonth() + 1); };
const diffM = (a, b) => { const [y, m] = a.split('-').map(Number), [Y, M] = b.split('-').map(Number); return (Y - y) * 12 + M - m; };
let NOW = null; // تەنها بۆ تاقیکردنەوە
const today = () => NOW || ymd(new Date());
const nowT = () => { const d = new Date(); return pad(d.getHours()) + ':' + pad(d.getMinutes()); };
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const MONTHS = ['کانوونی دووەم', 'شوبات', 'ئازار', 'نیسان', 'ئایار', 'حوزەیران', 'تەممووز', 'ئاب', 'ئەیلوول', 'تشرینی یەکەم', 'تشرینی دووەم', 'کانوونی یەکەم'];
const KMONTHS = ['خاکەلێوە', 'گوڵان', 'جۆزەردان', 'پووشپەڕ', 'گەلاوێژ', 'خەرمانان', 'ڕەزبەر', 'گەڵاڕێزان', 'سەرماوەز', 'بەفرانبار', 'ڕێبەندان', 'ڕەشەمە'];
const DAYS = ['یەکشەممە', 'دووشەممە', 'سێشەممە', 'چوارشەممە', 'پێنجشەممە', 'هەینی', 'شەممە'];

const SYS = ['debt', 'idebt', 'qura', 'iqura'];                 // پۆلی بەشە جیاکان، لە هەڵبژاردندا دەرناکەون
const defCats = () => [
  ['food', 'خواردن', 'utensils', 'e'], ['market', 'بازاڕ و ماڵ', 'shopping-basket', 'e'], ['fuel', 'بەنزین و هاتوچۆ', 'fuel', 'e'],
  ['rent', 'کرێ', 'house', 'e'], ['power', 'کارەبا و مۆلیدە', 'zap', 'e'], ['net', 'ئینتەرنێت و مۆبایل', 'wifi', 'e'],
  ['family', 'خێزان', 'users', 'e'], ['health', 'تەندروستی', 'heart-pulse', 'e'], ['cloth', 'جلوبەرگ', 'shirt', 'e'],
  ['car', 'ئۆتۆمبێل', 'car', 'e'], ['fun', 'کافێ و خۆشی', 'coffee', 'e'], ['gift', 'دیاری و بۆنە', 'gift', 'e'],
  ['edu', 'خوێندن', 'graduation-cap', 'e'], ['inst', 'قیست', 'credit-card', 'e'], ['qura', 'قورعە', 'refresh-cw', 'e'],
  ['debt', 'قەرز', 'hand-coins', 'e'], ['goods', 'کاڵای دوکان', 'package', 'e'], ['other', 'هیتر', 'circle-ellipsis', 'e'],
  ['salary', 'مووچە', 'briefcase', 'i'], ['sales', 'فرۆش', 'store', 'i'], ['iqura', 'قورعە', 'refresh-cw', 'i'], ['idebt', 'قەرز', 'hand-coins', 'i'], ['iother', 'داهاتی تر', 'circle-plus', 'i']
].map(([id, name, icon, type], i) => ({ id, name, icon, type, col: i % 8, budget: 0, sys: SYS.includes(id) }));

const blank = () => ({
  v: 3, days: {},
  set: { name: '', theme: 'lime', mode: 'auto', cur: 'IQD', rate: 150000, monthStart: 1, budget: 0, hide: false, digits: 'latin', onboard: false, shop: true, daily: false, dailyAt: 21, bio: false, rstyle: 'paper', rno: 0, lastBackup: '', since: today() },
  wallets: [{ id: 'cash', name: 'گیرفان', icon: 'banknote', cur: 'IQD', init: 0, shop: false }, { id: 'bank', name: 'بانک', icon: 'landmark', cur: 'IQD', init: 0, shop: false }, { id: 'fib', name: 'FIB', icon: 'smartphone', cur: 'IQD', init: 0, shop: false }, { id: 'box', name: 'دەخیلە', icon: 'piggy-bank', cur: 'IQD', init: 0, shop: false, box: true, target: 0, until: '' }],
  cats: defCats(), tx: [], debts: [], rec: [], qura: [], goals: [], env: [], trips: [], splits: [], shop: [], car: [], chal: [], medals: [],
  quick: [{ id: 'q1', n: 'نان', a: 1000, cur: 'IQD', c: 'food' }, { id: 'q2', n: 'چا و قاوە', a: 2000, cur: 'IQD', c: 'fun' }, { id: 'q3', n: 'بەنزین', a: 25000, cur: 'IQD', c: 'fuel' }, { id: 'q4', n: 'تەکسی', a: 4000, cur: 'IQD', c: 'fuel' }],
  counts: [], receipts: {}, carOil: 5000
});
let S = blank();

/* ---------- پارە ---------- */
const r1 = () => (S.set.rate || 150000) / 100;            // دینار بۆ ١ دۆلار
const conv = (a, from, to, r) => from === to ? a : from === 'USD' ? a * (r || r1()) : a / (r || r1());
const base = t => conv(t.a, t.cur, S.set.cur, t.r);        // بڕی مامەڵە بە دراوی سەرەکی
const B = (a, cur) => conv(a, cur, S.set.cur);
const rnd = (n, cur) => { const f = (cur || S.set.cur) === 'USD' ? 100 : 1; return Math.round(n * f) / f; };
const sum = (l, f) => l.reduce((s, x) => s + f(x), 0);
const by = (l, id) => l.find(x => x.id === id);
const cat = id => by(S.cats, id) || { id: 'x', name: 'سڕاوەتەوە', icon: 'circle-ellipsis', col: 7, type: 'e', budget: 0 };

/* ژمێرەری ناو خانەی بڕ — بەبێ eval */
const norm = s => String(s).replace(/[٠-٩]/g, c => c.charCodeAt(0) - 1632).replace(/[۰-۹]/g, c => c.charCodeAt(0) - 1776).replace(/[,،٬\s]/g, '').replace(/٫/g, '.').replace(/×/g, '*').replace(/÷/g, '/').replace(/−/g, '-');
function calc(s) {
  s = norm(s).replace(/[-+*/.]+$/, ''); if (!s) return 0;
  const tk = s.match(/\d+\.?\d*|\.\d+|[-+*/]/g); if (!tk || tk.join('') !== s) return NaN;
  let i = 0;
  const num = () => { let g = 1; while (tk[i] === '-') { g = -g; i++; } const v = parseFloat(tk[i++]); return g * v; };
  const term = () => { let v = num(); while (tk[i] === '*' || tk[i] === '/') { const o = tk[i++], n = num(); v = o === '*' ? v * n : v / n; } return v; };
  let v = term(); while (tk[i] === '+' || tk[i] === '-') { const o = tk[i++], n = term(); v = o === '+' ? v + n : v - n; }
  return isFinite(v) ? v : NaN;
}

/* ---------- ماوەی مانگ (بەپێی ڕۆژی مووچە) ---------- */
const pk = d => { const k = d.slice(0, 7); return +d.slice(8) >= S.set.monthStart ? k : addM(k, -1); };
const pStart = k => k + '-' + pad(S.set.monthStart);
const pEnd = k => addD(pStart(addM(k, 1)), -1);
const pDays = k => diffD(pStart(k), pEnd(k)) + 1;
const inR = (t, a, b) => t.d >= a && t.d <= b;
const mName = k => MONTHS[+k.slice(5, 7) - 1];
const kurd = s => { // بەرواری کوردی (ساڵی هەتاوی + ١٣٢١)
  const p = {}; new Intl.DateTimeFormat('en-u-ca-persian-nu-latn', { year: 'numeric', month: 'numeric', day: 'numeric' }).formatToParts(pd(s)).forEach(x => p[x.type] = x.value);
  return { y: parseInt(p.year) + 1321, m: +p.month, d: +p.day, name: KMONTHS[p.month - 1] };
};

/* ---------- جزدان ---------- */
function wDelta(t, w) { // کاریگەری مامەڵە لەسەر جزدان بە دراوی جزدانەکە
  let x = 0;
  if (t.t === 's') return t.w === w.id ? conv(t.a, t.cur, w.cur, t.r) : 0; // پارەی نووسراو: ڕاستکردنەوەی پارەی دەست
  if (t.w === w.id) x += (t.t === 'i' ? 1 : -1) * conv(t.a, t.cur, w.cur, t.r);
  if (t.t === 'x' && t.w2 === w.id) x += conv(t.a, t.cur, w.cur, t.r);
  return x;
}
const wBal = (w, before) => rnd(w.init + sum(S.tx.filter(t => !before || t.d < before), t => wDelta(t, w)), w.cur);
const myW = () => S.wallets.filter(w => !w.shop && !w.box);      // پارەی دەست
const boxes = () => S.wallets.filter(w => w.box);                // دەخیلەکان
const stored = () => sum(boxes(), w => B(wBal(w), w.cur));
const mainW = () => myW()[0] || S.wallets[0];
const total = before => sum(myW(), w => B(wBal(w, before), w.cur));
const saved = () => sum(S.goals, g => B(sum(g.adds, a => a.a), g.cur));
const wIn = t => sum(myW(), w => B(wDelta(t, w), w.cur));     // کاریگەری لەسەر پارەی کەسی

/* ---------- وەسڵی ڕۆژ: چەندم هەبوو، چەند خەرج کرا، چەند ماوە ----------
   قەرز و قورعە تەنها کاتێک دێنە ناوی کە بەکارهێنەر خۆی بڵێت لە پارەی دەستم */
function ledger(a, b, ws = myW()) {
  const V = t => sum(ws, w => B(wDelta(t, w), w.cur)), one = a === b;
  let open = sum(ws, w => B(wBal(w, a), w.cur)), inc = 0, out = 0, kept = 0, adj = 0, mv = 0; const rows = [];
  for (const t of S.tx.filter(t => inR(t, a, b)).sort(srt)) {
    const v = V(t); if (Math.abs(v) < .005) continue;
    if (t.t === 's') { if (one) { open += v; continue; } adj += v; } else if (t.t === 'x') kept -= v; else if (isMove(t)) mv += v; else if (v > 0) inc += v; else out -= v;
    rows.push({ t, v });
  }
  return { open: rnd(open), inc: rnd(inc), out: rnd(out), kept: rnd(kept), adj: rnd(adj), mv: rnd(mv), close: rnd(open + inc - out - kept + adj + mv), rows: rows.reverse() };
}
/* ڕۆژانە: ئەو بڕەی بۆ یەک ڕۆژ دایدەنێیت؛ جیاوازە لەو پارەیەی لە گیرفانتدایە */
const allow = d => S.days[d] != null ? S.days[d] : S.set.allow || 0;
function daily_(d = today()) {
  const a = allow(d), used = rnd(sum(txs(d, d, 'me', 'e').filter(t => !isBill(t)), base));
  return { a, used, left: rnd(a - used) };
}
const hand = (d = today()) => ledger(d, d, [mainW()]);          // پارەی دەستی یەک ڕۆژ
const elseOut = d => rnd(sum(txs(d, d, 'me', 'e').filter(t => t.w !== mainW().id), base)); // لە جزدانی تر
/* نووسینی پارەی ئەمڕۆ: v = ئەوەی هەمبوو پێش خەرجی، یان (now) ئەوەی ئێستا ماوە */
function setHand(v, now) {
  const w = mainW(), L = hand(), df = rnd(v - (now ? L.close : L.open)), d = today();
  let t = S.tx.find(x => x.t === 's' && x.d === d && x.w === w.id && x.cur === S.set.cur);
  if (!df) return; if (!t) t = addTx({ t: 's', a: 0, cur: S.set.cur, w: w.id, c: '', n: 'پارەی نووسراو' });
  t.a = rnd(t.a + df); if (!t.a) S.tx = S.tx.filter(x => x !== t);
}
/* قورعە: پێش وەرگرتن ئەوەی داومە هی منە، دوای وەرگرتن ئەوەی ماوە بیدەم لەسەرمە */
const quraNet = q => B(Object.keys(q.paid || {}).length * q.a - (q.got ? q.members.length * q.a : 0), q.cur);
const worth = () => { // کۆی گشتی: هەر بەشێک بە جیا
  const D = x => sum(S.debts.filter(d => d.dir === x), d => B(Math.max(0, debtLeft(d)), d.cur)), W = l => sum(l, w => B(wBal(w), w.cur)), mw = mainW();
  return { hand: rnd(W([mw])), other: rnd(W(myW().filter(w => w !== mw))), box: rnd(stored()), shop: rnd(W(S.wallets.filter(w => w.shop && w !== mw))), owed: rnd(D('owed')), owe: rnd(-D('owe')), qura: rnd(sum(S.qura, quraNet)) };
};
const shown = () => S.tx.filter(t => t.t !== 's');
const srt = (a, b) => a.d === b.d ? (b.tm || '').localeCompare(a.tm || '') || (a.id < b.id ? 1 : -1) : a.d < b.d ? 1 : -1;

const isMove = t => !!t.ref && ['debt', 'qura', 'quraIn'].includes(t.ref.k); // قەرز و قورعە بەشی جیان، نەک خەرجی
const txs = (a, b, sc, type) => S.tx.filter(t => inR(t, a, b) && !(type && isMove(t)) && (!sc || sc === 'all' || (t.sc || 'me') === sc) && (!type || t.t === type));
const spent = (a, b, sc) => rnd(sum(txs(a, b, sc, 'e'), base));
const income = (a, b, sc) => rnd(sum(txs(a, b, sc, 'i'), base));
function byCat(a, b, sc, type = 'e') {
  const m = {}; txs(a, b, sc, type).forEach(t => m[t.c] = (m[t.c] || 0) + base(t));
  return Object.entries(m).map(([c, v]) => ({ c, v: rnd(v) })).sort((x, y) => y.v - x.v);
}
function byPlace(a, b, sc) {
  const m = {}; txs(a, b, sc, 'e').forEach(t => { const p = (t.p || '').trim(); if (p) { m[p] = m[p] || { p, v: 0, n: 0 }; m[p].v += base(t); m[p].n++; } });
  return Object.values(m).sort((x, y) => y.v - x.v);
}

/* ---------- پارە مانگانەکان ---------- */
const dueD = (k, day) => k + '-' + pad(Math.min(day, dim(k)));
const recOn = (r, k) => k >= r.start && (!r.count || diffM(r.start, k) < r.count) && (!r.end || k <= r.end);
const recPaid = r => Object.keys(r.paid || {}).length;
const quraOn = (q, k) => k >= q.start && diffM(q.start, k) < q.members.length;
const quraTurn = (q, k) => q.members[diffM(q.start, k)];
function bills(a, b) { // هەموو پارەدانەکان لە نێوان دوو بەرواردا
  const out = [];
  for (let k = a.slice(0, 7); k <= b.slice(0, 7); k = addM(k, 1)) {
    for (const r of S.rec) if (recOn(r, k)) { const d = dueD(k, r.day); if (d >= a && d <= b) out.push({ kind: 'rec', o: r, k, d, a: r.a, cur: r.cur, t: r.type, name: r.name, c: r.c, sc: r.sc || 'me', paid: !!(r.paid || {})[k] }); }
    for (const q of S.qura) if (quraOn(q, k)) { const d = dueD(k, q.day); if (d >= a && d <= b) out.push({ kind: 'qura', o: q, k, d, a: q.a, cur: q.cur, t: 'e', name: 'قورعەی ' + q.name, c: 'qura', sc: 'me', paid: !!(q.paid || {})[k] }); }
  }
  return out.sort((x, y) => x.d < y.d ? -1 : 1);
}
const isBill = t => t.ref && (t.ref.k === 'rec' || t.ref.k === 'qura');
const recBills = (a, b) => bills(a, b).filter(x => x.kind === 'rec'); // بەبێ قورعە
const unpaid = (a, b) => sum(recBills(a, b).filter(x => !x.paid && x.t === 'e' && x.sc !== 'shop'), x => B(x.a, x.cur));
/* پارە مانگانە نەدراوەکانی ئەم ماوەیە، لەگەڵ دواکەوتووەکانی مانگی پێشوو */
const owedNow = (day = today()) => unpaid(pStart(addM(pk(day), -1)), pEnd(pk(day)));
const freeMoney = (day = today()) => rnd(total() - saved() - owedNow(day));

function addTx(o) {
  const w = by(S.wallets, o.w) || mainW();
  const t = Object.assign({ id: uid(), t: 'e', cur: S.set.cur, w: w.id, c: 'other', n: '', p: '', d: today(), tm: nowT(), sc: w.shop ? 'shop' : 'me', r: r1() }, o);
  S.tx.push(t); return t;
}
function payBill(b, day = today()) {
  const tx = addTx({ t: b.t, a: b.a, cur: b.cur, w: b.o.w, c: b.c, n: b.name, d: day, sc: b.sc, ref: { k: b.kind, id: b.o.id, m: b.k } });
  (b.o.paid = b.o.paid || {})[b.k] = tx.id; return tx;
}
function unlinkTx(t) { // کاتێک مامەڵەیەک دەسڕێتەوە، پەیوەندییەکانیشی ڕاست دەکرێنەوە
  const f = t.ref; if (!f) return;
  if (f.k === 'rec' || f.k === 'qura') { const o = by(f.k === 'rec' ? S.rec : S.qura, f.id); if (o && o.paid && o.paid[f.m] === t.id) delete o.paid[f.m]; }
  if (f.k === 'quraIn') { const o = by(S.qura, f.id); if (o) o.got = ''; }
  if (f.k === 'debt') { const o = by(S.debts, f.id); if (o) { o.pays = o.pays.filter(p => p.tx !== t.id); if (o.tx === t.id) o.tx = ''; } }
  if (f.k === 'car') { const o = by(S.car, f.id); if (o) o.tx = ''; }
  if (f.k === 'shop') S.shop.forEach(x => { if (x.tx === t.id) { x.tx = ''; x.done = false; } });
}
const delTx = id => { const t = by(S.tx, id); if (!t) return; unlinkTx(t); S.tx = S.tx.filter(x => x.id !== id); };
function runAuto() { // تۆمارکردنی خۆکاری پارە دووبارەبووەکان
  const n = []; const td = today();
  for (const r of S.rec) if (r.auto) for (let k = r.start; k <= td.slice(0, 7); k = addM(k, 1)) {
    const d = dueD(k, r.day);
    if (recOn(r, k) && d <= td && !(r.paid || {})[k] && !(r.skip || {})[k]) { payBill({ kind: 'rec', o: r, k, a: r.a, cur: r.cur, t: r.type, name: r.name, c: r.c, sc: r.sc || 'me' }, d); n.push(r.name); }
  }
  return n;
}
const debtLeft = d => rnd(d.a - sum(d.pays, p => p.a), d.cur);

/* ---------- ئەمڕۆ چەندم بۆ ماوە؟ ---------- */
function todayLeft(day = today()) {
  const k = pk(day), end = pEnd(k), left = diffD(day, end) + 1;
  const me = t => t.t === 'e' && (t.sc || 'me') === 'me' && !isMove(t);
  const td = S.tx.filter(t => t.d === day && me(t));
  const used = sum(td.filter(t => !isBill(t)), base), billT = sum(td.filter(isBill), base);
  const owed = owedNow(day);
  let pool = total() - saved() - owed + sum(td.filter(t => !isBill(t)), t => -Math.min(0, wIn(t))), by_ = 'free';
  if (S.set.budget) {
    const p = S.set.budget - spent(pStart(k), addD(day, -1), 'me') - billT - owed;
    if (p < pool) { pool = p; by_ = 'budget'; }
  }
  const per = Math.max(0, pool) / left;
  return { per: rnd(per), used: rnd(used), left: rnd(per - used), days: left, by: by_, pool: rnd(pool) };
}

/* ---------- پێشبینی ---------- */
function predict(day = today()) {
  const k = pk(day), a = pStart(k), end = pEnd(k);
  const first = S.tx.reduce((m, t) => t.d < m ? t.d : m, day), from = first > a ? first : a;
  const n = diffD(from, day) + 1, left = diffD(day, end);
  if (n < 3 || !S.tx.length) return null;
  const vr = sum(txs(from, day, 'me', 'e').filter(t => !isBill(t)), base), rate = vr / n;
  const free = freeMoney(day), run = rate > 0 ? Math.floor(Math.max(0, free) / rate) : Infinity;
  return { rate: rnd(rate), total: rnd(spent(a, day, 'me') + rate * left + owedNow(day)), end: rnd(free - rate * left), out: run < left ? addD(day, run) : null };
}

/* ---------- نمرەی دارایی ---------- */
function score(k, day = today()) {
  const a = pStart(k), b = pEnd(k) < day ? pEnd(k) : day; if (a > day || !txs(a, b, 'me').length) return null;
  const inc = income(a, b, 'me'), exp = spent(a, b, 'me'), P = [];
  if (inc > 0) { const r = (inc - exp) / inc; P.push({ w: 40, v: Math.max(0, Math.min(1, r / .2)), n: 'پاشەکەوت', s: r >= .2 ? 'لانیکەم ٢٠٪ی داهاتەکەت ماوەتەوە' : r > 0 ? 'کەمتر لە ٢٠٪ی داهاتەکەت ماوەتەوە' : 'خەرجیت لە داهاتت زیاترە' }); }
  const bc = budgets(k); if (bc.length) { const ok = bc.filter(x => x.v <= x.b).length; P.push({ w: 25, v: ok / bc.length, n: 'بودجە', s: ok + ' لە ' + bc.length + ' بودجە تێنەپەڕیوە' }); }
  const bl = recBills(a, b).filter(x => x.t === 'e' && x.sc !== 'shop'); if (bl.length) { const ok = bl.filter(x => x.paid).length; P.push({ w: 20, v: ok / bl.length, n: 'پارە مانگانەکان', s: ok + ' لە ' + bl.length + ' دراون' }); }
  const dd = S.debts.filter(d => d.dir === 'owe'); if (dd.length) { const late = dd.filter(d => d.due && d.due < day && debtLeft(d) > 0).length; P.push({ w: 10, v: late ? 0 : 1, n: 'قەرز', s: late ? late + ' قەرزی دواکەوتووت هەیە' : 'هیچ قەرزێکی دواکەوتووت نییە' }); }
  const f = S.tx.reduce((m, t) => t.d < m ? t.d : m, day), st = f > a ? f : a, nd = diffD(st, b) + 1, rd = new Set(txs(st, b, 'me').map(t => t.d)).size;
  P.push({ w: 15, v: Math.min(1, rd / nd / .7), n: 'بەردەوامی تۆمار', s: rd + ' ڕۆژ لە ' + nd + ' ڕۆژ تۆمارت کردووە' });
  const W = sum(P, p => p.w);
  return { v: Math.round(sum(P, p => p.w * p.v) / W * 100), parts: P.map(p => Object.assign(p, { pts: Math.round(p.w * p.v / W * 100), max: Math.round(p.w / W * 100) })) };
}
function budgets(k) {
  const m = {}; byCat(pStart(k), pEnd(k), 'me').forEach(x => m[x.c] = x.v);
  return S.cats.filter(c => c.type === 'e' && c.budget > 0).map(c => ({ c, b: c.budget, v: m[c.id] || 0 }));
}
const envLeft = e => rnd(sum(e.fills, f => f.a) - sum(S.tx.filter(t => t.t === 'e' && (t.sc || 'me') === 'me' && t.d >= e.since && e.cats.includes(t.c) && !(t.d === e.since && t.id <= e.after)), t => conv(t.a, t.cur, e.cur, t.r)), e.cur);

/* ---------- ئاگاداری زیرەک ---------- */
function alerts(f) {
  const day = today(), k = pk(day), out = [], A = (l, ic, s, go) => out.push({ l, ic, s, go });
  const dy = daily_(day); if (dy.a && dy.left < 0) A(2, 'wallet', `ئەمڕۆ ${f(-dy.left)} زیاترت خەرج کرد لە ڕۆژانەکەت`, 'home');
  for (const b of budgets(k)) { const r = b.v / b.b; if (r > 1) A(2, 'triangle-alert', `بودجەی «${b.c.name}» بە ${f(b.v - b.b)} تێپەڕیوە`, 'budgets'); else if (r >= .8) A(1, 'gauge', `${Math.round(r * 100)}٪ی بودجەی «${b.c.name}» خەرج کراوە، ${f(b.b - b.v)} ماوە`, 'budgets'); }
  if (S.set.budget) { const v = spent(pStart(k), day, 'me'); if (v > S.set.budget) A(2, 'triangle-alert', `بودجەی گشتیی مانگ بە ${f(v - S.set.budget)} تێپەڕیوە`, 'budgets'); }
  for (const b of bills(pStart(addM(k, -1)), addD(day, 3))) if (!b.paid && b.t === 'e') { const n = diffD(day, b.d); A(n < 0 ? 2 : 1, 'calendar-clock', `«${b.name}» ${n < 0 ? -n + ' ڕۆژ دواکەوتووە' : n === 0 ? 'ئەمڕۆ کاتیەتی' : n + ' ڕۆژی ماوە'}`, 'bills'); }
  for (const d of S.debts) if (d.due && debtLeft(d) > 0 && diffD(day, d.due) <= 3) A(d.due < day ? 2 : 1, 'hand-coins', d.dir === 'owe' ? `کاتی دانەوەی قەرزی ${d.who}یە` : `کاتی وەرگرتنەوەی قەرزە لە ${d.who}`, 'debts');
  const w = byCat(addD(day, -6), day, 'me'), hist = S.tx.some(t => t.d <= addD(day, -34));
  if (hist) for (const x of w) { const c = cat(x.c); if (['rent', 'qura', 'inst', 'debt'].includes(x.c)) continue; const p = sum(txs(addD(day, -34), addD(day, -7), 'me', 'e').filter(t => t.c === x.c), base) / 4; if (p > 0 && x.v > p * 1.3) A(0, 'trending-up', `لە ٧ ڕۆژی ڕابردوودا «${c.name}» ${Math.round((x.v / p - 1) * 100)}٪ زیاترە لە ئاسایی`, 'reports'); }
  const p = predict(day); if (p && p.out) A(1, 'hourglass', `بەم خێراییە پارەی ئازادت ${dShort(p.out)} تەواو دەبێت`, 'today');
  for (const e of S.env) { const t = sum(e.fills, x => x.a), l = envLeft(e); if (t > 0 && l < t * .15) A(l < 0 ? 2 : 1, 'mail', l < 0 ? `زەرفی «${e.name}» لە پارەکەی تێپەڕیوە` : `زەرفی «${e.name}» نزیکە تەواو بێت`, 'env'); }
  for (const q of S.qura) { const c = day.slice(0, 7); if (quraOn(q, c) && quraTurn(q, c).me && !q.got) A(0, 'party-popper', `ئەم مانگە نۆرەی تۆیە لە قورعەی «${q.name}»`, 'qura'); }
  const o = oil(); if (o && o.left <= 500) A(o.left < 0 ? 2 : 1, 'car', o.left < 0 ? 'کاتی گۆڕینی ڕۆنی ئۆتۆمبێل تێپەڕیوە' : `${o.left} کم ماوە بۆ گۆڕینی ڕۆن`, 'car');
  const lb = S.set.lastBackup || S.set.since; if (S.tx.length > 15 && diffD(lb, day) >= 14) A(0, 'cloud-upload', `${diffD(lb, day)} ڕۆژە باکئەپت نەکردووە`, 'settings');
  return out.sort((a, b) => b.l - a.l);
}
const dShort = d => +d.slice(8) + 'ی ' + mName(d);
function oil() { const km = Math.max(0, ...S.car.map(c => c.km || 0)), l = S.car.filter(c => c.k === 'oil' && c.km).sort((a, b) => b.km - a.km)[0]; return l ? { left: l.km + S.carOil - km, km } : null; }
function fuelUse() { const f = S.car.filter(c => c.k === 'fuel' && c.km && c.l).sort((a, b) => a.km - b.km); if (f.length < 2) return null; const km = f[f.length - 1].km - f[0].km; return km > 0 ? sum(f.slice(1), x => x.l) / km * 100 : null; }

/* ---------- تەحەددی ---------- */
const CHAL = {
  noextra: { n: '٧ ڕۆژ بێ خەرجیی زیادە', s: 'هیچ خەرجییەک لە «کافێ و خۆشی» و «جلوبەرگ» و «دیاری»', days: 7, icon: 'shield-check', fail: t => ['fun', 'cloth', 'gift'].includes(t.c) },
  nocafe: { n: '١٤ ڕۆژ بێ کافێ', s: 'هیچ خەرجییەک لە «کافێ و خۆشی»', days: 14, icon: 'coffee', fail: t => t.c === 'fun' },
  zero: { n: 'یەک ڕۆژی سفر', s: 'یەک ڕۆژی تەواو بێ هیچ خەرجییەک', days: 1, icon: 'circle-off', fail: () => true },
  limit: { n: '٣٠ ڕۆژ لەژێر سنوور', s: 'هەموو ڕۆژێک کەمتر لە سنوورێک کە خۆت دایدەنێیت', days: 30, icon: 'gauge', lim: true },
  log: { n: '٢١ ڕۆژ تۆمارکردن', s: 'هەموو ڕۆژێک لانیکەم یەک مامەڵە تۆمار بکە', days: 21, icon: 'pencil-line', need: true }
};
function chalState(c) {
  const K = CHAL[c.kind], end = addD(c.start, K.days - 1), day = today(), last = day < end ? day : end;
  let bad = '';
  for (let d = c.start; d <= last && !bad; d = addD(d, 1)) {
    const T = S.tx.filter(t => t.d === d && t.t === 'e' && (t.sc || 'me') === 'me' && !isBill(t) && !isMove(t));
    if (K.need) { if (d < day && !S.tx.some(t => t.d === d)) bad = d; }
    else if (K.lim) { if (sum(T, base) > c.lim) bad = d; }
    else if (T.some(K.fail)) bad = d;
  }
  const n = Math.max(0, Math.min(K.days, diffD(c.start, day)));
  return { bad, end, done: !bad && day > end, n: bad ? diffD(c.start, bad) : n, days: K.days };
}

/* ---------- دابەشکردن ---------- */
function settle(g) {
  const bal = {}; g.people.forEach(p => bal[p] = 0);
  g.items.forEach(i => { const am = i.among.length ? i.among : g.people; bal[i.who] += i.a; am.forEach(p => bal[p] -= i.a / am.length); });
  const m = Object.entries(bal).map(([p, v]) => ({ p, v })), res = [];
  for (let n = 0; n < 99; n++) { m.sort((a, b) => a.v - b.v); const lo = m[0], hi = m[m.length - 1]; if (!lo || hi.v < .5 || lo.v > -.5) break; const x = Math.min(-lo.v, hi.v); lo.v += x; hi.v -= x; res.push({ from: lo.p, to: hi.p, a: rnd(x, g.cur) }); }
  return { bal, res };
}
const instal = (price, down, months, pct) => { const rest = Math.max(0, price - down), tot = rest * (1 + pct / 100); return { rest, tot, per: months > 0 ? tot / months : 0, extra: tot - rest }; };
const zakat = (cash, goldG, price, owed, debt) => { const w = cash + goldG * price + owed - debt, nis = 85 * price; return { w, nis, due: price > 0 && w >= nis ? w * .025 : 0 }; };
function seasonYears() { const y = new Set(S.tx.map(t => +pk(t.d).slice(0, 4))); y.add(+pk(today()).slice(0, 4)); return [...y].sort((a, b) => b - a); }

/* ---------- باکئەپ ---------- */
function clean(o) { // پشکنینی فایلی هێنراو پێش بەکارهێنانی
  if (!o || typeof o !== 'object' || !Array.isArray(o.tx) || !Array.isArray(o.wallets) || !o.wallets.length || !o.set) throw new Error('bad');
  const b = blank(), r = Object.assign(b, o); r.set = Object.assign(blank().set, o.set);
  for (const k of Object.keys(blank())) if (Array.isArray(blank()[k]) && !Array.isArray(r[k])) r[k] = [];
  r.tx = r.tx.filter(t => t && /^\d{4}-\d\d-\d\d$/.test(t.d) && isFinite(t.a) && 'eixs'.includes(t.t));
  r.tx.forEach(t => { t.a = +t.a; });
  if (!r.cats.length) r.cats = defCats();
  if (!(o.v >= 2)) { // وەشانی یەکەم قەرزە کۆنەکانی لە پارەی دەست کەم دەکردەوە؛ لێرە جیا دەکرێنەوە
    const old = new Set(r.tx.filter(t => t.ref && t.ref.k === 'debt' && t.d < r.set.since).map(t => t.id));
    r.tx = r.tx.filter(t => !old.has(t.id));
    r.debts.forEach(d => { if (old.has(d.tx)) d.tx = ''; (d.pays || []).forEach(p => { if (old.has(p.tx)) p.tx = ''; }); });
    r.cats.forEach(c => { if (SYS.includes(c.id)) c.sys = true; });
  }
  if (!r.days || typeof r.days !== 'object' || Array.isArray(r.days)) r.days = {};
  if (!(o.v >= 3)) { // پارەی کۆنی ناو دەخیلە لە گیرفان کەم کرابووەوە؛ لێرە ڕاست دەکرێتەوە
    const bx = new Set(r.wallets.filter(w => w.box).map(w => w.id)), sv = S; S = r;
    r.tx.forEach(t => { if (t.t === 'x' && bx.has(t.w2) && !bx.has(t.w) && t.d < r.set.since) t.w = ''; });
    const c = by(r.wallets, 'cash'); if (c && c.name === 'کاش') c.name = 'گیرفان';
    const w = mainW(), v = wBal(w); if (v < 0) w.init = rnd(w.init - v, w.cur);
    S = sv; r.v = 3;
  }
  return r;
}
if (typeof module !== 'undefined') module.exports = { blank, stored, hand, setHand, daily: daily_, worth, calc, addTx, delTx, payBill, bills, ledger, total, todayLeft, predict, score, alerts, settle, zakat, instal, runAuto, kurd, pk, pStart, pEnd, freeMoney, envLeft, chalState, conv, wBal, clean, spent, income, budgets, debtLeft, addD, get S() { return S; }, set S(v) { S = v; }, set NOW(v) { NOW = v; } };
