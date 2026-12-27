'use strict';
/* گیرفان — پەڕە سەرەکییەکان */
/* ---------- بەخێرهاتن ---------- */
const ART = `<svg viewBox="0 0 300 250" fill="none"><ellipse cx="150" cy="228" rx="112" ry="15" fill="#061a13" opacity=".5"/><g transform="rotate(-9 150 130)"><rect x="92" y="28" width="132" height="92" rx="13" fill="#9fb8ab"/><rect x="92" y="50" width="132" height="15" fill="#5f7c6d"/><rect x="78" y="46" width="132" height="92" rx="13" fill="#cfe6b8"/><rect x="92" y="62" width="26" height="19" rx="5" fill="#f2c14b"/><path d="M92 71h26M105 62v19" stroke="#a87f1f" stroke-width="1.5"/><rect x="46" y="76" width="208" height="134" rx="24" fill="#0a2a1f"/><rect x="46" y="84" width="208" height="126" rx="24" fill="#17573f"/><rect x="55" y="93" width="190" height="108" rx="17" stroke="#4d9a79" stroke-width="2" stroke-dasharray="7 6"/><path d="M188 126h66v44h-66a22 22 0 0 1 0-44Z" fill="#0f4130"/><circle cx="194" cy="148" r="10" fill="#f2c14b"/><circle cx="194" cy="148" r="4.5" fill="#b98a22"/></g></svg>`;
let OB = 0;
P.welcome = () => {
  const pr = `<div class="pr">${[0, 1, 2].map(i => `<i class="${i <= OB ? 'on' : ''}"></i>`).join('')}</div>`, btn = t => `<button class="btn" ${attr('obn')}>${t}</button>`;
  if (OB === 0) return `<div class="ob">${pr}<h1>پارەکەت بزانە،<em>بە ئاسوودەیی خەرج بکە</em></h1><p>خەرجی، قەرز، قورعە و پارە مانگانەکانت لە یەک شوێندا، بەبێ ئینتەرنێت.</p><div class="art">${ART}</div>${btn('دەست پێبکە')}</div>`;
  if (OB === 1) return `<div class="ob">${pr}<h1 style="font-size:26px">دیزاینێک هەڵبژێرە</h1><p>هەر کاتێک بتەوێت لە ڕێکخستنەکان دەیگۆڕیت.</p><div style="flex:1">${themes()}</div>${btn('دواتر')}</div>`;
  return `<div class="ob">${pr}<h1 style="font-size:26px">ئێستا چەندت هەیە؟</h1><p>هەموو خەرجییەک لەم پارەیە کەم دەبێتەوە.</p><div style="flex:1">${[['obName', 'ناوت (بۆ سەر وەسڵەکان)', 'text', ''], ['obCash', 'چەند پارە لە گیرفانتدایە؟ (دینار)', 'tel', '0'], ['obRate', '١٠٠ دۆلار بە چەند دینارە؟', 'tel', '150,000']].map(([k, l, t, p]) => `<div class="f"><label for="${k}">${l}</label><input class="in" id="${k}" inputmode="${t}" placeholder="${p}"></div>`).join('')}<div class="hint">نرخی دۆلار خۆت دایدەنێیت؛ ئەپەکە ئینتەرنێتی نییە و خۆی نایگۆڕێت.</div></div>${btn('با دەست پێبکەین')}</div>`;
};
Act.obn = () => {
  if (OB < 2) { OB++; render(); return; }
  const c = calc($('#obCash').value), r = calc($('#obRate').value); if (isNaN(c) || isNaN(r)) return toast('ژمارەکە بە دروستی بنووسە');
  S.set.name = $('#obName').value.trim(); by(S.wallets, 'cash').init = c; if (r > 0) S.set.rate = r; S.set.onboard = true; S.set.since = today(); save(); go('home');
};
document.addEventListener('focusout', e => { if (/^ob(Cash|Rate)$/.test(e.target.id)) e.target.value = fmtIn(e.target.value); });
const TH = { lime: ['ڕەش و لیمۆیی', '#1b1c1e', '#f1f3f6', '#c6ff1f'], green: ['سەوز', '#123c2d', '#f6f4ee', '#cfe6b8'], blue: ['شینی تۆخ', '#143a63', '#dfe7f3', '#e8b23c'] };
const themes = () => `<div class="thm">${Object.entries(TH).map(([k, [n, a, b, c]]) => `<button class="${S.set.theme === k ? 'on' : ''}" ${attr('theme', k)}><div style="background:${b}"><i style="background:${a};height:46px;${k === 'green' ? 'margin:7px 7px 0;border-radius:9px;height:38px' : k === 'lime' ? 'border-radius:0 0 12px 12px' : ''};display:grid;place-items:center"><i style="width:34px;height:9px;border-radius:5px;background:${c}"></i></i><i style="background:#fff;height:15px;margin:0 7px;border-radius:5px"></i><i style="background:#fff;height:15px;margin:0 7px;border-radius:5px"></i></div>${n}</button>`).join('')}</div>`;
Act.theme = k => { S.set.theme = k; if (S.set.onboard) save(); render(); };

/* ---------- ڕیزی مامەڵە ---------- */
function txRow(t, d) {
  const c = t.t === 'x' ? { name: 'گواستنەوە', icon: 'arrow-left-right' } : cat(t.c), w = by(S.wallets, t.w) || {}, w2 = by(S.wallets, t.w2) || {};
  const sub = [t.t === 'x' ? `${wnm(t.w)} ← ${wnm(t.w2)}` : t.n || t.p ? c.name : w.name, t.n && t.p ? t.p : '', d ? (t.d >= addD(today(), -1) ? dayN(t.d) : dShort(t.d)) : t.tm].filter(Boolean).join(' · ');
  return `<button class="li" ${attr('tx', t.id)}><span class="ic">${ic(c.icon)}</span><span class="tx"><b>${h(t.t === 'x' ? 'گواستنەوە' : t.n || t.p || c.name)}</b><span>${h(sub)}</span></span><span class="am ${t.t === 'i' ? 'pos' : ''}">${m(t.t === 'x' ? t.a : t.t === 'i' ? t.a : -t.a, t.cur, t.t === 'i')}${t.sc === 'shop' ? '<small>دوکان</small>' : t.ph ? '<small>وێنەی هەیە</small>' : ''}</span></button>`;
}
/* ---------- سەرەکی: سەرەوە تەنها پارەی ئەمڕۆ، خوارەوە بەشە جیاکان ---------- */
P.home = () => {
  const day = today(), L = hand(), Y = daily_(), al = alerts(f), k = pk(day), z = S.set.theme;
  const T = S.tx.filter(t => t.d === day && t.t !== 's' && t.t !== 'x' && !isMove(t)).sort(srt), nb = S.shop.filter(x => !x.done), est = sum(nb, x => x.e ? B(x.e, x.ec) : 0), av = Y.a ? Y.left : L.close, oth = elseOut(day);
  const tr = S.trips.find(t => t.active), bl = recBills(pStart(addM(k, -1)), pEnd(k)).filter(b => b.t === 'e' && (b.d >= pStart(k) || !b.paid)), ub = bl.filter(b => !b.paid);
  const D = x => sum(S.debts.filter(d => d.dir === x), d => B(Math.max(0, debtLeft(d)), d.cur)), c = day.slice(0, 7);
  const bell = `<button class="ib" aria-label="ئاگادارییەکان" ${attr('go', 'alerts')}>${ic('bell')}${al.length ? '<i class="dot"></i>' : ''}</button>`, srch = `<button class="ib" aria-label="گەڕان" ${attr('go', 'search')}>${ic('search')}</button>`;
  const eye = `<button aria-label="شاردنەوەی ژمارەکان" ${attr('hide')}>${ic(S.set.hide ? 'eye-off' : 'eye')}</button>`;
  const hi = `<div class="hrow"><div class="g"><b>${S.set.name ? 'سڵاو، ' + h(S.set.name) : 'سڵاو'}</b><span>${full(day)}</span></div>${srch}${bell}</div>`;
  const ac = (i, l, a, p, on) => `<button class="${on ? 'on' : ''}" ${attr(a, p)}><span>${ic(i)}</span>${l}</button>`;
  const lb = `<div class="lb">${!Y.a ? 'ڕۆژانەی ئەمڕۆ' : Y.left < 0 ? 'لە ڕۆژانەکەت زیاترت خەرج کرد بە' : 'لە ڕۆژانەی ئەمڕۆ ماوە'} ${eye}</div>`, bg = Y.a ? big(Math.abs(Y.left)) : '<div class="big lg" style="opacity:.75">دانەنراوە</div>';
  const pr = Y.a ? `<div class="dbar"><i style="width:${Math.min(100, Y.used / Y.a * 100)}%;${Y.left < 0 ? 'background:#ff8b8b' : ''}"></i></div>` : '';
  const st = `${pr}<div class="hs"><button ${attr('dayF')}><span>ڕۆژانەی ئەمڕۆ ${ic('pencil')}</span><b>${Y.a ? m(Y.a) : 'بینووسە'}</b></button><div><span>ئەمڕۆ خەرجم کرد</span><b>${m(Y.used)}</b></div></div><button class="pkt" ${attr('handF')}>${ic('banknote')}<span>لە گیرفانمدایە</span><b>${m(L.close)}</b>${ic('pencil')}</button>`;
  const a4 = [ac('arrow-down-left', 'داهات', 'add', 'i'), ac('arrow-left-right', 'گواستنەوە', 'add', 'x'), ac('receipt-text', 'وەسڵ', 'go', 'receipt'), ac('arrow-up-right', 'خەرجی', 'add', 'e', 1)].join('');
  let top;
  if (z === 'lime') top = `<div class="hero h-lime">${hi}<div class="c" style="padding-bottom:6px">${lb}${bg}</div>${st}<div class="acts" style="margin-top:10px">${a4}</div></div><div style="height:14px"></div>`;
  else if (z === 'green') top = `<div style="padding:calc(12px + var(--sat)) 16px 14px">${hi}</div><div class="hero h-green">${lb}${bg}${st}</div><div class="acts p-green">${a4}</div><div style="height:16px"></div>`;
  else top = `<div class="hero h-blue">${hi}<div style="margin-top:12px">${lb}${bg}</div>${st}<div class="acts" style="margin-top:10px">${ac('arrow-up-right', 'خەرجی', 'add', 'e')}${ac('arrow-down-left', 'داهات', 'add', 'i')}${ac('receipt-text', 'وەسڵ', 'go', 'receipt')}</div></div><div class="sheeted">`;
  const xt = [L.kept ? `${L.kept > 0 ? 'هەڵگیراو یان گواستراوە' : 'دەرهێنراو'}: ${m(Math.abs(L.kept))}` : '', L.mv ? `قەرز و قورعە: ${m(L.mv, S.set.cur, 1)}` : '', oth ? `لە جزدانی تر خەرج کراوە: ${m(oth)}` : ''].filter(Boolean);
  const sec = (i, t, s, a, p) => `<button class="sec" ${attr(a, p)}><span class="ic">${ic(i)}</span><span class="g"><b>${t}</b><span class="sm mut">${s}</span></span>${ic('chevron-left')}</button>`;
  return top + `<div class="qk">${S.quick.map(q => `<button ${attr('quick', q.id)}>${ic(cat(q.c).icon)}${h(q.n)} ${m(q.a, q.cur)}</button>`).join('')}<button aria-label="ڕێکخستنی دوگمە خێراکان" ${attr('go', 'quick')}>${ic('settings')}</button></div>
  <div class="pad">
  ${tr ? `<button class="al l1" style="margin-top:12px" ${attr('go', { p: 'trip', a: { id: tr.id } })}>${ic(tr.icon)}<span>«${h(tr.name)}» چالاکە؛ خەرجییە نوێیەکان دەچنە سەری</span></button>` : ''}
  <div class="hd"><h2>ئەمڕۆ کڕیومە</h2><button ${attr('go', 'search')}>ڕۆژانی پێشوو ${ic('chevron-left')}</button></div>
  <div class="card lst">${T.length ? T.map(t => txRow(t)).join('') : `<div class="emp" style="padding:20px">ئەمڕۆ هێشتا هیچت تۆمار نەکردووە<button class="btn" ${attr('add', 'e')}>${ic('plus')}خەرجی زیاد بکە</button></div>`}${xt.length ? `<div class="sm mut" style="padding:8px 0;text-align:center">${xt.join('<br>')}</div>` : ''}</div>
  <div class="hd"><h2>هێشتا نەمکڕیوە</h2>${est ? `<span class="sm mut">نزیکەی ${m(est)}</span>` : ''}</div>
  <div class="card lst">${nb.slice(0, 8).map(shopRow).join('')}<div class="nbuy"><input class="in" id="si" maxlength="60" aria-label="شتێک کە دەتەوێت بیکڕیت" placeholder="بۆ نموونە: شیر 2000"><button class="btn" aria-label="زیادکردن" ${attr('shA')}>${ic('plus')}</button></div>${est ? `<div class="sm ${av - est < 0 ? 'neg' : 'mut'}" style="padding:2px 0 10px">${av - est < 0 ? (Y.a ? 'ڕۆژانەکەت' : 'گیرفانت') + ' بەشی هەمووی ناکات، کەمە بە' : `ئەگەر هەمووی بکڕیت لە ${Y.a ? 'ڕۆژانەکەت' : 'گیرفانت'} دەمێنێتەوە:`} ${m(Math.abs(av - est))}</div>` : ''}</div>
  <div class="sep">بەشە جیاکان</div>
  ${boxes().length ? `<div class="card">${sec('piggy-bank', 'دەخیلە', `هەڵگیراو: ${m(stored())}`, 'go', 'boxes')}<div class="row" style="margin-top:12px"><button class="btn xs" style="flex:1" ${attr('boxIO', { d: 'in' })}>هەڵگرتن</button><button class="btn s xs" style="flex:1" ${attr('boxIO', { d: 'out' })}>دەرهێنان</button></div></div>` : ''}
  <div class="card">${sec('calendar-clock', 'پارە مانگانەکان', bl.length ? (ub.length ? `${ub.length} نەدراوە: ${m(sum(ub, b => B(b.a, b.cur)))}` : 'هەموویان دراون') : 'کرێ، ئینتەرنێت، مۆلیدە...', 'go', 'bills')}</div>
  <div class="card">${sec('hand-coins', 'قەرزەکان', S.debts.some(d => debtLeft(d) > 0) ? 'لەگەڵ گیرفان و ڕۆژانە حساب ناکرێن' : 'هیچ قەرزێک نییە', 'go', 'debts')}<div class="led s" style="grid-template-columns:1fr 1fr;margin-top:12px"><button ${attr('go', { p: 'debts', a: { dir: 'owe' } })}><span>قەرزارم</span><b>${m(D('owe'))}</b></button><button style="border-inline-start:1px solid var(--line)" ${attr('go', { p: 'debts', a: { dir: 'owed' } })}><span>قەرزارمن</span><b>${m(D('owed'))}</b></button></div></div>
  ${(S.qura.length ? S.qura : [0]).map(q => { if (!q) return `<div class="card">${sec('refresh-cw', 'قورعە', 'قورعەکەت لێرە زیاد بکە', 'go', 'qura')}</div>`; const on = quraOn(q, c), pd1 = (q.paid || {})[c], u = quraTurn(q, c); return `<div class="card">${sec('refresh-cw', 'قورعەی ' + h(q.name), on ? `مانگانە ${m(q.a, q.cur)} · نۆرەی ${u.me ? 'تۆیە!' : h(u.n)}` : diffM(q.start, c) < 0 ? 'هێشتا دەستی پێنەکردووە' : 'تەواو بووە', 'go', 'qura')}${on ? `<button class="btn ${pd1 ? 's' : ''} xs" style="width:100%;margin-top:12px" ${attr('bill', { k: 'qura', id: q.id, m: c })}>${pd1 ? ic('check') + 'ئەم مانگەم داوە' : 'پارەی ئەم مانگە بدە'}</button>` : ''}</div>`; }).join('')}
  <button class="btn c" ${attr('go', 'sum')}>${ic('calculator')}کۆی گشتی حساب بکە</button>
  </div>${z === 'blue' ? '</div>' : ''}`;
};
/* ---------- کۆی گشتی: تەنها کاتێک خۆت داوای دەکەیت ---------- */
const WL = { hand: ['لە گیرفانمدایە', 'banknote'], other: ['جزدانەکانی تر', 'wallet'], box: ['دەخیلە', 'piggy-bank'], shop: ['پارەی دوکان', 'store'], owed: ['قەرزارمن', 'arrow-down-left'], owe: ['قەرزارم', 'arrow-up-right'], qura: ['قورعە', 'refresh-cw'] };
P.sum = () => { const W = worth(), off = S.set.sumOff || [], ks = Object.keys(WL).filter(k => W[k] || !['other', 'shop', 'qura'].includes(k)), T = sum(ks.filter(k => !off.includes(k)), k => W[k]);
  return top_('کۆی گشتی') + `<div class="pad"><div class="card" style="text-align:center"><span class="mut">کۆی ئەوەی هەمە</span><div style="font-size:35px;font-weight:800" class="${T < 0 ? 'neg' : ''}">${m(T)}</div></div><div class="card lst">${ks.map(k => `<button class="li" role="switch" aria-checked="${!off.includes(k)}" ${attr('sumT', k)}><span class="${off.includes(k) ? 'mut' : 'pos'}">${ic(off.includes(k) ? 'circle' : 'circle-check')}</span><span class="tx"><b>${WL[k][0]}</b></span><span class="am ${off.includes(k) ? 'mut' : W[k] < 0 ? 'neg' : ''}">${m(W[k], S.set.cur, 1)}</span></button>`).join('')}</div><div class="hint">کرتە لە هەر بەشێک بکە بۆ ئەوەی لە کۆکەدا حساب بکرێت یان نا. ئەمە هیچ لە گیرفان و ڕۆژانە ناگۆڕێت.${W.qura ? ' قورعە: پێش وەرگرتن ئەوەی داوتە بۆت حساب دەکرێت، دوای وەرگرتن ئەوەی ماوە بیدەیت لێت کەم دەکرێتەوە.' : ''}</div></div>`; };
Act.sumT = k => commit(() => { const l = S.set.sumOff = (S.set.sumOff || []).slice(), i = l.indexOf(k); i < 0 ? l.push(k) : l.splice(i, 1); });
Act.dayF = () => form({ title: 'ڕۆژانەی ئەمڕۆ', v: { a: allow(today()) || '', ev: S.days[today()] == null && S.set.allow > 0 }, f: [{ k: 'a', t: 'money', l: 'ئەمڕۆ چەند خەرج بکەم؟', c: false }, { t: 'info', l: 'هەر خەرجییەک لەم بڕە کەم دەبێتەوە. ئەم ژمارەیە پارەی گیرفانت ناگۆڕێت.' }, { k: 'ev', t: 'tog', l: 'هەموو ڕۆژێک هەمان بڕ', s: 'سبەی خۆکارانە لە سەرەتاوە دەست پێدەکاتەوە' }], save: v => { commit(() => { if (v.ev) { S.set.allow = v.a; delete S.days[today()]; } else { S.days[today()] = v.a; if (S.set.allow && F && S.set.allow === v.a) S.set.allow = 0; } }, 'ڕۆژانە دانرا', true); } });
Act.handF = () => form({ title: 'پارەی ناو گیرفان', v: { a: '' }, f: [{ k: 'a', t: 'money', l: 'ئێستا چەند پارە لە گیرفانتدایە؟', c: false }, { t: 'info', l: `بەپێی ئەپەکە: <b>${m(hand().close)}</b>. پارەکەت بژمێرە و بینووسە، ئەپەکە خۆی ڕاستی دەکاتەوە. پارەی دەخیلە و قەرزی تێدا مەژمێرە.` }], save: v => { if (String(F.v.a).trim() === '') return 'بڕی پارەکە بنووسە'; commit(() => setHand(v.a, true), 'پارەی گیرفان نووسرا', true); } });
const keptL = L => (L.adj || L.mv ? `<div class="sm mut" style="text-align:center;margin-top:8px">${[L.adj ? `پارەی نووسراو: ${m(L.adj, S.set.cur, 1)}` : '', L.mv ? `قەرز و قورعە: ${m(L.mv, S.set.cur, 1)}` : ''].filter(Boolean).join(' · ')}</div>` : '') + (L.kept ? `<div class="sm mut" style="text-align:center;margin-top:8px">${L.kept > 0 ? 'هەڵگیراو لە دەخیلە' : 'دەرهێنراو لە دەخیلە'}: ${m(Math.abs(L.kept))}</div>` : '');
const alRow = a => `<button class="al l${a.l}" ${attr('go', a.go)}>${ic(a.ic)}<span>${h(a.s)}</span></button>`;
P.alerts = () => { const l = alerts(f); return top_('ئاگادارییەکان') + `<div class="pad">${l.length ? l.map(alRow).join('') : empty('circle-check', 'هەموو شتێک باشە، هیچ ئاگادارییەک نییە')}</div>`; };
Act.quick = id => { const q = by(S.quick, id), tr = S.trips.find(t => t.active); N.buzz(); commit(() => addTx({ a: q.a, cur: q.cur, c: q.c, n: q.n, w: q.w || mainW().id, trip: tr ? tr.id : undefined }), `${q.n}: ${f(q.a, q.cur)} تۆمار کرا`, true); };

/* ---------- ئەمڕۆ چەندم بۆ ماوە ---------- */
P.today = () => {
  const T = todayLeft(), p = predict(), k = pk(today());
  const r = (l, v, c = '') => `<div class="li"><span class="tx"><b>${l}</b></span><span class="am ${c}">${v}</span></div>`;
  return top_('ئەمڕۆ چەندم بۆ ماوە؟') + `<div class="pad"><div class="card" style="text-align:center"><span class="mut">${T.left < 0 ? 'زیادت خەرج کردووە بە' : 'بۆ ئەمڕۆت ماوە'}</span><div class="big ${T.left < 0 ? 'neg' : ''}" style="font-size:36px;font-weight:800">${m(Math.abs(T.left))}</div></div>
  <div class="card lst">${r('بەشی هەر ڕۆژێک', m(T.per))}${r('ئەمڕۆ خەرجکراو', m(T.used))}${r('ڕۆژی ماوە تا ' + dShort(pEnd(k)), T.days)}${r('پارەی ماوە', m(total()))}${r('پارە مانگانە نەدراوەکان', m(-owedNow()))}${r('پاشەکەوتی ئامانجەکان', m(-saved()))}${r('پارەی ئازاد', m(freeMoney()))}</div>
  <div class="hint">${T.by === 'budget' ? 'ئەم ژمارەیە لە بودجەی مانگەکەتەوە هاتووە، چونکە کەمترە لە پارەی ئازادت.' : 'پارەی ئازادت دابەش کراوە بەسەر ڕۆژە ماوەکانی مانگدا.'} داهاتێک کە هێشتا نەهاتووە ناژمێردرێت.</div>
  <div class="hd"><h2>پێشبینی کۆتایی مانگ</h2></div><div class="card lst">${p ? r('تێکڕای خەرجی ڕۆژانە', m(p.rate)) + r('کۆی خەرجی پێشبینیکراو', m(p.total)) + r('پارەی ئازاد لە کۆتایی مانگ', m(p.end), p.end < 0 ? 'neg' : 'pos') + (p.out ? r('پارەی ئازاد تەواو دەبێت لە', dShort(p.out), 'neg') : '') : empty('hourglass', 'دوای ٣ ڕۆژ تۆمارکردن پێشبینی دەردەکەوێت')}</div></div>`;
};

/* ---------- زیادکردن / دەستکاری ---------- */
let AD = null;
Act.add = (t, el, o) => { const tr = S.trips.find(x => x.active); AD = Object.assign({ t, x: '', cur: S.set.cur, c: '', w: mainW().id, w2: (S.wallets.find(w => w.box) || S.wallets[1] || mainW()).id, n: '', p: '', d: today(), sc: mainW().shop ? 'shop' : 'me', trip: tr ? tr.id : '', ph: '' }, o); drawAdd(); };
Act.tx = id => { const t = by(S.tx, id); if (!t) return; if (t.t === 's') { if (t.d === today()) Act.handF(); return; } Act.add(t.t, 0, { id, x: String(rnd(t.a, t.cur)), cur: t.cur, c: t.c, w: t.w, w2: t.w2, n: t.n, p: t.p, d: t.d, sc: t.sc || 'me', trip: t.trip || '', ph: t.ph || '', ref: t.ref }); };
function drawAdd() {
  const a = AD, sc = $('#sheet .bd'), y = sc && sc.dataset.add ? sc.scrollTop : 0, v = calc(a.x), ex = /[-+×÷]/.test(a.x.slice(1));
  const ch = (l, k, o) => `<div class="f"><label>${l}</label><div class="chips">${o.map(([i, n, c]) => `<button class="${a[k] === i ? 'on' : ''}" ${attr('ad', { k, v: i })}>${c ? ic(c) : ''}${h(n)}</button>`).join('')}</div></div>`;
  const places = [...new Set(S.tx.map(t => t.p).filter(Boolean))].slice(-40);
  sheet(a.id ? 'دەستکاری' : 'مامەڵەی نوێ', `${a.ref ? '' : `<div class="seg" style="margin-bottom:8px">${[['e', 'خەرجی'], ['i', 'داهات'], ['x', 'گواستنەوە']].map(([k, l]) => `<button class="${a.t === k ? 'on' : ''}" ${attr('ad', { k: 't', v: k })}>${l}</button>`).join('')}</div>`}
  <div class="amt"><div class="x">${ex ? h(a.x) : ''}</div><div class="y"><bdi dir="ltr">${isNaN(v) ? '—' : ex || !a.x ? nf(v, 'USD') : h(fmtIn(a.x))}</bdi> <i>${cu(a.cur)}</i></div>${a.cur !== S.set.cur && v > 0 ? `<span class="sm mut">≈ ${m(B(v, a.cur))}</span>` : ''}</div>
  <div class="kp">${['7', '8', '9', '÷', '4', '5', '6', '×', '1', '2', '3', '−', '000', '0', '.', '+'].map(k => `<button class="${'÷×−+'.includes(k) ? 'op' : ''}" ${attr('key', k)}>${k}</button>`).join('')}<button style="grid-column:span 2;font-size:15px" ${attr('ad', { k: 'cur', v: a.cur === 'IQD' ? 'USD' : 'IQD' })}>${a.cur === 'IQD' ? 'گۆڕین بۆ دۆلار' : 'گۆڕین بۆ دینار'}</button><button style="grid-column:span 2" aria-label="سڕینەوە" ${attr('key', 'd')}>${ic('delete')}</button></div>
  ${a.t !== 'x' && !(a.ref && isMove(a)) ? `<div class="f"><label>پۆل</label><div class="cg">${S.cats.filter(c => c.type === a.t && !c.sys).map(c => `<button class="${a.c === c.id ? 'on' : ''}" ${attr('ad', { k: 'c', v: c.id })}>${ic(c.icon)}${h(c.name)}</button>`).join('')}</div></div>` : ''}
  <div class="f"><label for="an">تێبینی</label><input class="in" id="an" data-ad="n" maxlength="80" value="${h(a.n)}" placeholder="بۆچی بوو؟"></div>
  ${a.t !== 'x' ? `<div class="f"><label for="ap">شوێن</label><input class="in" id="ap" data-ad="p" maxlength="60" list="pl" value="${h(a.p)}" placeholder="ناوی دوکان یان بازاڕ"><datalist id="pl">${places.map(p => `<option value="${h(p)}">`).join('')}</datalist></div>` : ''}
  <div class="f"><label for="adt">بەروار</label><input class="in" id="adt" data-ad="d" type="date" max="${today()}" value="${a.d}"></div>
  ${ch(a.t === 'x' ? 'لە جزدانی' : 'جزدان', 'w', wOpts(a.t === 'x'))}${a.t === 'x' ? ch('بۆ جزدانی', 'w2', wOpts(1)) : ''}
  ${S.set.shop && a.t !== 'x' ? ch('هی کێیە؟', 'sc', [['me', 'کەسی', 'user'], ['shop', 'دوکان', 'store']]) : ''}
  ${a.t === 'e' && S.trips.length ? ch('گەشت یان بۆنە', 'trip', [['', 'هیچ']].concat(S.trips.map(t => [t.id, t.name, t.icon]))) : ''}
  <div class="f"><label>وێنەی پسوولە</label><div class="row">${a.ph ? `<img class="ph" alt="پسوولە" src="${phSrc(a)}" ${attr('phv')}><button class="btn d xs" ${attr('ad', { k: 'ph', v: '' })}>لابردن</button>` : `<label class="btn s xs" for="pick">${ic('camera')}زیادکردنی وێنە</label>`}<input id="pick" type="file" accept="image/*" hidden></div></div>
  <div class="err" id="ferr" role="alert"></div>${a.id ? `<button class="btn s" ${attr('go', { p: 'receipt', a: { tx: a.id } })}>${ic('receipt-text')}وەسڵی ئەم مامەڵەیە</button>` : ''}`,
    (a.id ? `<button class="btn d" aria-label="سڕینەوە" ${attr('txdel')}>${ic('trash-2')}</button>` : '') + `<button class="btn" ${attr('adsave')}>پاشەکەوت</button>`, !!y);
  const b = $('#sheet .bd'); b.dataset.add = 1; b.scrollTop = y;
}
const phSrc = a => 'data:image/jpeg;base64,' + (a.phd || (a.phd = N.getPhoto(a.ph)));
Act.phv = () => { const s = phSrc(AD); $('#lock').className = 'on'; $('#lock').innerHTML = `<img alt="پسوولە" src="${s}" style="max-width:100%;max-height:80vh;border-radius:14px"><button class="btn c" style="max-width:200px" ${attr('phx')}>داخستن</button>`; };
Act.phx = () => { $('#lock').className = ''; $('#lock').innerHTML = ''; };
Act.key = k => { let x = AD.x; if (k === 'd') x = x.slice(0, -1); else if ('÷×−+'.includes(k)) { if (!x) return; x = x.replace(/[÷×−+.]$/, '') + k; } else if (k === '.') { if (/\.\d*$/.test(x)) return; x += /\d$/.test(x) ? '.' : '0.'; } else { if (k === '000' && !/\d$/.test(x)) return; x = (x === '0' ? '' : x) + k; } if (x.replace(/\D/g, '').length > 18) return; AD.x = x; drawAdd(); };
Act.ad = p => { AD[p.k] = p.v; if (p.k === 't') { AD.c = ''; if (p.v !== 'x' && (by(S.wallets, AD.w) || {}).box) AD.w = mainW().id; } if (p.k === 'w') { const w = by(S.wallets, p.v); AD.sc = w.shop ? 'shop' : 'me'; } drawAdd(); };
Act.adsave = () => {
  const a = AD, v = calc(a.x); if (!(v > 0)) return ferr('بڕی پارەکە بنووسە'); if (a.t !== 'x' && !a.c) return ferr('پۆلێک هەڵبژێرە'); if (a.t === 'x' && a.w === a.w2) return ferr('دوو جزدانی جیاواز هەڵبژێرە'); if (!a.d || a.d > today()) return ferr('بەروارێکی دروست هەڵبژێرە');
  const o = { t: a.t, a: rnd(v, a.cur), cur: a.cur, c: a.t === 'x' ? '' : a.c, w: a.w, w2: a.t === 'x' ? a.w2 : undefined, n: a.n.trim(), p: a.t === 'x' ? '' : a.p.trim(), d: a.d, sc: a.t === 'x' ? 'me' : a.sc, trip: a.t === 'e' && a.trip ? a.trip : undefined, ph: a.ph || undefined };
  closeSheet(); N.buzz();
  commit(() => {
    if (a.id) { const t = by(S.tx, a.id); if (t.cur !== o.cur) t.r = r1(); Object.assign(t, o); if (t.ref && t.ref.k === 'debt') { const d = by(S.debts, t.ref.id), p = d && d.pays.find(p => p.tx === t.id); if (p) { p.a = rnd(conv(t.a, t.cur, d.cur, t.r), d.cur); p.d = t.d; } else if (d && d.tx === t.id) d.a = rnd(conv(t.a, t.cur, d.cur, t.r), d.cur); } }
    else { if (o.d !== today()) o.tm = ''; addTx(o); }
  }, a.id ? 'گۆڕدرا' : 'تۆمار کرا', true);
};
Act.txdel = () => { const id = AD.id; closeSheet(); commit(() => delTx(id), 'سڕایەوە', true); };
function photoPick(el) {
  const file = el.files[0]; if (!file) return; const u = URL.createObjectURL(file), im = new Image();
  im.onload = () => { const s = Math.min(1, 1400 / Math.max(im.width, im.height)), c = document.createElement('canvas'); c.width = im.width * s; c.height = im.height * s; c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); URL.revokeObjectURL(u); const id = uid(), d = c.toDataURL('image/jpeg', .78).split(',')[1]; N.savePhoto(id, d); if (AD) { AD.ph = id; AD.phd = d; drawAdd(); } };
  im.onerror = () => toast('ئەم وێنەیە نەکرایەوە'); im.src = u;
}

/* ---------- گەڕان ---------- */
P.search = a => top_('گەڕان') + `<div class="pad"><div class="row" style="margin-bottom:10px;background:var(--card);border-radius:17px;padding:0 14px">${ic('search')}<input class="in" style="background:none;box-shadow:none" data-q="1" value="${h(a.q || '')}" placeholder="ناو، شوێن، پۆل یان بڕ"></div>
  <div class="chips" style="margin-bottom:6px">${[['', 'هەموو'], ['e', 'خەرجی'], ['i', 'داهات'], ['x', 'گواستنەوە']].map(([k, l]) => `<button class="${(a.t || '') === k ? 'on' : ''}" ${attr('set', { t: k, c: '' })}>${l}</button>`).join('')}${a.c ? `<button class="on" ${attr('set', { c: '' })}>${h(cat(a.c).name)} ${ic('x')}</button>` : ''}${a.from ? `<button class="on" ${attr('set', { from: '', to: '' })}>${dShort(a.from)} – ${dShort(a.to)} ${ic('x')}</button>` : ''}</div><div id="res">${P.search.res(a)}</div></div>`;
P.search.res = a => {
  const q = norm(a.q || '').toLowerCase(), l = shown().filter(t => (!a.t || t.t === a.t) && (!a.c || t.c === a.c) && (!a.from || inR(t, a.from, a.to)) && (!a.sc || a.sc === 'all' || (t.sc || 'me') === a.sc) && (!q || norm([t.n, t.p, t.t === 'x' ? 'گواستنەوە' : cat(t.c).name, t.a].join(' ')).toLowerCase().includes(q))).sort(srt);
  if (!l.length) return empty('search', 'هیچ نەدۆزرایەوە');
  const e = sum(l.filter(t => t.t === 'e' && !isMove(t)), base), i = sum(l.filter(t => t.t === 'i' && !isMove(t)), base);
  return `<div class="card sm row" style="justify-content:space-between"><span>${l.length} مامەڵە</span>${e ? `<span>خەرجی ${m(e)}</span>` : ''}${i ? `<span class="pos">داهات ${m(i)}</span>` : ''}</div>` + groups(l.slice(0, 200)) + (l.length > 200 ? '<div class="hint">تەنها ٢٠٠ی یەکەم نیشان دەدرێن؛ گەڕانەکەت وردتر بکەوە.</div>' : '');
};
function groups(l) { const g = {}; l.forEach(t => (g[t.d] = g[t.d] || []).push(t)); return Object.keys(g).sort().reverse().map(d => `<div class="hd" style="margin-top:14px"><b class="sm">${dayN(d)}</b><span class="sm mut">${m(-sum(g[d].filter(t => t.t === 'e' && !isMove(t)), base))}</span></div><div class="card lst">${g[d].map(t => txRow(t)).join('')}</div>`).join(''); }

/* ---------- مانگەکان ---------- */
P.months = a => {
  const now = pk(today()), y = a.y || +now.slice(0, 4), first = S.tx.length ? pk(S.tx.reduce((q, t) => t.d < q ? t.d : q, '9999')) : now, ks = [...Array(12)].map((_, i) => y + '-' + pad(i + 1));
  const M = ks.map(k => ({ k, i: income(pStart(k), pEnd(k)), e: spent(pStart(k), pEnd(k)) })), I = sum(M, x => x.i), E = sum(M, x => x.e);
  return `<div class="top"><h1>هەموو مانگەکان</h1></div><div class="pad"><div class="sw"><button class="ib" aria-label="ساڵی پێشوو" ${attr('set', { y: y - 1 })}>${ic('chevron-right')}</button><b>${y}<span>ساڵی کوردی ${kurd(y + '-01-15').y}–${kurd(y + '-06-15').y}</span></b><button class="ib" aria-label="ساڵی دواتر" ${attr('set', { y: y + 1 })}>${ic('chevron-left')}</button></div>
  <div class="card"><div class="led s"><div><span>داهاتی ساڵ</span><b>${m(I)}</b></div><div><span>خەرجی ساڵ</span><b>${m(E)}</b></div><div><span>جیاوازی</span><b class="${I - E < 0 ? 'neg' : 'pos'}">${m(I - E)}</b></div></div></div>
  <div class="mg">${M.map(x => { const fu = x.k > now, has = x.i || x.e, z = x.i - x.e, ka = kurd(pStart(x.k)), kb = kurd(pEnd(x.k)); return `<button class="mc ${has ? z >= 0 ? 'g' : 'r' : ''} ${x.k === now ? 'now' : ''} ${fu ? 'fu' : ''}" ${attr('go', { p: 'month', a: { k: x.k } })}><h4>${mName(x.k)}</h4><small>${ka.name}${ka.m !== kb.m ? ' – ' + kb.name : ''}</small>${has ? `<p><span>داهات</span><b>${m(x.i)}</b></p><p><span>خەرجی</span><b>${m(x.e)}</b></p><p><span>${z >= 0 ? 'ماوە' : 'زیادە'}</span><b class="${z >= 0 ? 'pos' : 'neg'}">${m(Math.abs(z))}</b></p>` : `<p class="mut">${fu ? 'هێشتا نەهاتووە' : 'هیچ تۆمارێک نییە'}</p>`}</button>`; }).join('')}</div>
  <div class="row" style="margin-top:14px"><button class="btn c" ${attr('go', { p: 'compare', a: { mode: 'm' } })}>${ic('scale')}بەراورد</button><button class="btn c" ${attr('go', { p: 'story', a: { y } })}>${ic('sparkles')}چیرۆکی ساڵ</button></div></div>`;
};
P.month = a => {
  const k = a.k, s = pStart(k), e = pEnd(k), I = income(s, e), E = spent(s, e), D = {}; txs(s, e, 0, 'e').forEach(t => D[t.d] = (D[t.d] || 0) + base(t));
  const mx = Math.max(1, ...Object.values(D)), pad0 = (pd(s).getDay() + 1) % 7, n = pDays(k), dk = isDark();
  const lv = v => v ? Math.min(4, Math.ceil(Math.sqrt(v / mx) * 4)) : 0, mix = i => i ? `color-mix(in oklab,var(--mark) ${[0, 24, 46, 70, 100][i]}%,var(--card))` : 'var(--soft)', ink = i => i > 2 ? (dk ? '#0d1512' : '#fff') : 'var(--ink)';
  const l = shown().filter(t => !isMove(t) && (a.d ? t.d === a.d : inR(t, s, e))).sort(srt), L = a.d ? hand(a.d) : ledger(s, e), sc = score(k), kr = kurd(addD(s, 14));
  return top_('وردەکاری مانگ') + `<div class="pad"><div class="sw"><button class="ib" aria-label="مانگی پێشوو" ${attr('set', { k: addM(k, -1), d: '' })}>${ic('chevron-right')}</button><b>${mName(k)} ${k.slice(0, 4)}<span>${S.set.monthStart > 1 ? dShort(s) + ' تا ' + dShort(e) : kr.name + 'ی ' + kr.y + 'ی کوردی'}</span></b><button class="ib" aria-label="مانگی دواتر" ${attr('set', { k: addM(k, 1), d: '' })}>${ic('chevron-left')}</button></div>
  <div class="card"><div class="led s"><div><span>داهات</span><b>${m(I)}</b></div><div><span>خەرجی</span><b>${m(E)}</b></div><div><span>جیاوازی</span><b class="${I - E < 0 ? 'neg' : 'pos'}">${m(I - E)}</b></div></div></div>
  <div class="card"><div class="cal">${['شەم', 'یەک', 'دوو', 'سێ', 'چوار', 'پێنج', 'هەینی'].map(x => `<span>${x}</span>`).join('')}${'<i></i>'.repeat(pad0)}${[...Array(n)].map((_, i) => { const d = addD(s, i), q = lv(D[d]); return `<button aria-label="${dShort(d)}" class="${a.d === d ? 'sel' : ''} ${d === today() ? 'td' : ''}" style="background:${mix(q)};color:${ink(q)}" ${attr('set', { d: a.d === d ? '' : d })}>${+d.slice(8)}</button>`; }).join('')}</div><div class="leg">کەم ${[0, 1, 2, 3, 4].map(i => `<i style="background:${mix(i)}"></i>`).join('')} زۆر</div></div>
  <div class="row wrap" style="margin-bottom:12px"><button class="btn c xs" ${attr('go', { p: 'receipt', a: { from: a.d || s, to: a.d || e, k: a.d ? 'd' : 'm', d: a.d || s } })}>${ic('receipt-text')}وەسڵ</button><button class="btn c xs" ${attr('go', { p: 'story', a: { k } })}>${ic('sparkles')}چیرۆک</button>${sc ? `<button class="btn c xs" ${attr('go', { p: 'score', a: { k } })}>${ic('gauge')}نمرە: ${sc.v}</button>` : ''}<button class="btn c xs" ${attr('go', { p: 'reports', a: { r: 'm', at: s } })}>${ic('chart-pie')}ڕاپۆرت</button></div>
  <div class="card"><div class="sm mut" style="margin-bottom:8px">${a.d ? full(a.d) : 'پارەی گیرفانت لەم مانگەدا'}</div><div class="led s"><div><span>هەمبوو</span><b>${m(L.open)}</b></div><div><span>هات / چوو</span><b>${m(L.inc)}<br>${m(-L.out)}</b></div><div><span>ماوە</span><b>${m(L.close)}</b></div></div>${keptL(L)}</div>
  ${l.length ? groups(l) : empty('receipt', 'هیچ مامەڵەیەک نییە')}</div>`;
};

/* ---------- ڕاپۆرت ---------- */
const RNG = { w: 'هەفتە', m: 'مانگ', y: 'ساڵ', all: 'ساڵەکان' };
function range(r, at) {
  if (r === 'd') return { from: at, to: at, l: dayN(at), prev: addD(at, -1), next: addD(at, 1) };
  if (r === 'w') { const s = addD(at, -((pd(at).getDay() + 1) % 7)); return { from: s, to: addD(s, 6), l: dShort(s) + ' – ' + dShort(addD(s, 6)), prev: addD(s, -7), next: addD(s, 7) }; }
  if (r === 'm') { const k = pk(at); return { from: pStart(k), to: pEnd(k), l: mName(k) + ' ' + k.slice(0, 4), prev: pStart(addM(k, -1)), next: pStart(addM(k, 1)) }; }
  const y = +pk(at).slice(0, 4); if (r === 'y') return { from: pStart(y + '-01'), to: pEnd(y + '-12'), l: String(y), prev: pStart(y - 1 + '-01'), next: pStart(y + 1 + '-01') };
  const ys = seasonYears(), a = Math.min(...ys), b = Math.max(...ys); return { from: pStart(a + '-01'), to: pEnd(b + '-12'), l: a === b ? String(a) : a + ' – ' + b };
}
function series(r, R, sc) {
  if (r === 'all') return seasonYears().reverse().map(y => ({ s: y, l: 'ساڵی ' + y, v: spent(pStart(y + '-01'), pEnd(y + '-12'), sc) }));
  if (r === 'y') { const y = pk(R.from).slice(0, 4); return [...Array(12)].map((_, i) => { const k = y + '-' + pad(i + 1); return { s: i + 1, l: mName(k), v: spent(pStart(k), pEnd(k), sc) }; }); }
  const D = {}; txs(R.from, R.to, sc, 'e').forEach(t => D[t.d] = (D[t.d] || 0) + base(t));
  return [...Array(diffD(R.from, R.to) + 1)].map((_, i) => { const d = addD(R.from, i); return { s: r === 'w' ? ['شەممە', '١', '٢', '٣', '٤', '٥', 'هەینی'][i] : +d.slice(8), l: dayN(d), v: D[d] || 0 }; });
}
P.reports = a => {
  const r = a.r || 'm', at = a.at || today(), R = range(r, at), sc = a.sc || 'all', I = income(R.from, R.to, sc), E = spent(R.from, R.to, sc), l = byCat(R.from, R.to, sc), pl = byPlace(R.from, R.to, sc).slice(0, 5), id = 'rep' + r + R.from;
  let dl_ = ''; if (r !== 'all') { const Q = range(r, R.prev), cutN = today() >= R.from && today() < R.to ? diffD(R.from, today()) : null, qe = spent(Q.from, cutN == null ? Q.to : (addD(Q.from, cutN) < Q.to ? addD(Q.from, cutN) : Q.to), sc); if (qe > 0) { const p = Math.round((E / qe - 1) * 100); dl_ = p ? `<small>${Math.abs(p)}٪ ${p > 0 ? 'زیاتر' : 'کەمتر'} لە ${cutN == null ? 'پێشوو' : 'هەمان کاتی پێشوو'}</small>` : '<small>وەک پێشوو</small>'; } }
  const dn = today() < R.from ? 0 : diffD(R.from, today() < R.to ? today() : R.to) + 1;
  const big5 = txs(R.from, R.to, sc, 'e').sort((x, y) => base(y) - base(x)).slice(0, 5), sr = series(r, R, sc), ti = sr.findIndex(x => x.l === 'ئەمڕۆ');
  const wk = r === 'm' && E ? (() => { const o = []; for (let s = R.from, i = 1; s <= R.to; s = addD(s, 7), i++) { const e = addD(s, 6) < R.to ? addD(s, 6) : R.to; o.push({ s: i, l: dShort(s) + ' – ' + dShort(e), v: spent(s, e, sc) }); } return o; })() : null;
  return `<div class="top"><h1>ڕاپۆرت</h1></div><div class="pad"><div class="seg" style="margin-bottom:12px">${Object.entries(RNG).map(([k, n]) => `<button class="${r === k ? 'on' : ''}" ${attr('set', { r: k, at: at > today() ? today() : at })}>${n}</button>`).join('')}</div>
  <div class="sw">${R.prev ? `<button class="ib" aria-label="پێشوو" ${attr('set', { at: R.prev })}>${ic('chevron-right')}</button>` : '<span></span>'}<b>${R.l}</b>${R.next ? `<button class="ib" aria-label="دواتر" ${attr('set', { at: R.next })}>${ic('chevron-left')}</button>` : '<span></span>'}</div>
  ${S.set.shop ? `<div class="chips" style="margin-bottom:12px">${[['all', 'هەمووی'], ['me', 'کەسی'], ['shop', 'دوکان']].map(([k, n]) => `<button class="${sc === k ? 'on' : ''}" ${attr('set', { sc: k })}>${n}</button>`).join('')}</div>` : ''}
  <div class="tiles"><div class="tile"><span>خەرجی</span><b>${m(E)}</b>${dl_}</div><div class="tile"><span>داهات</span><b>${m(I)}</b></div><div class="tile"><span>جیاوازی</span><b class="${I - E < 0 ? 'neg' : 'pos'}">${m(I - E)}</b></div><div class="tile"><span>تێکڕای ڕۆژانە</span><b>${m(dn ? E / dn : 0)}</b></div></div>
  ${E ? `<div class="card"><b>خەرجی ${{ w: 'ڕۆژانە', m: 'ڕۆژانە', y: 'مانگانە', all: 'ساڵانە' }[r]}</b>${bars(id, sr, { t: 'خەرجی', sel: ti > -1 && sr[ti].v ? ti : undefined })}</div>${wk ? `<div class="card"><b>خەرجی هەفتانە</b>${bars(id + 'w', wk, { t: 'خەرجی هەفتانە' })}</div>` : ''}<div class="card"><b style="display:block;margin-bottom:12px">پۆلەکان</b>${donut(l, { from: R.from, to: R.to, sc })}</div>
  ${pl.length ? `<div class="hd"><h2>زۆرترین شوێن</h2></div><div class="card">${pl.map(p => `<div style="margin-bottom:8px"><div class="row" style="justify-content:space-between"><span class="b">${h(p.p)} <span class="mut sm">${p.n} جار</span></span>${m(p.v)}</div><div class="bar"><i style="width:${p.v / pl[0].v * 100}%"></i></div></div>`).join('')}</div>` : ''}
  <div class="hd"><h2>گەورەترین خەرجییەکان</h2></div><div class="card lst">${big5.map(t => txRow(t, 1)).join('')}</div>` : `<div class="card">${empty('chart-pie', 'لەم ماوەیەدا هیچ خەرجییەک نییە')}</div>`}
  <div class="row wrap"><button class="btn c" ${attr('xlsx', { from: R.from, to: R.to, sc })}>${ic('download')}Excel</button><button class="btn c" ${attr('rpdf', { from: R.from, to: R.to, sc, l: R.l })}>${ic('download')}PDF</button><button class="btn c" ${attr('go', { p: 'compare', a: { mode: r === 'y' ? 'y' : 'm' } })}>${ic('scale')}بەراورد</button></div></div>`;
};
P.compare = a => {
  const md = a.mode || 'm', now = pk(today()), ds = md === 'm' ? [addM(now, -1), now] : [String(+now.slice(0, 4) - 1), now.slice(0, 4)], x = a['x' + md] || ds[0], y = a['y' + md] || ds[1];
  const rg = k => md === 'm' ? [pStart(k), pEnd(k)] : [pStart(k + '-01'), pEnd(k + '-12')], nm = k => md === 'm' ? mName(k) + ' ' + k.slice(0, 4) : k, st = (k, n) => md === 'm' ? addM(k, n) : String(+k + n);
  const X = rg(x), Y = rg(y), rows = [['خەرجی', spent(...X), spent(...Y)], ['داهات', income(...X), income(...Y)]], cx = byCat(...X), cy = byCat(...Y), ids = [...new Set([...cx, ...cy].map(q => q.c))], mxv = Math.max(1, ...cx.map(q => q.v), ...cy.map(q => q.v));
  const pick = (k, key, c) => `<div class="tile" style="border-top:5px solid var(${c})"><div class="row" style="justify-content:space-between"><button aria-label="پێشوو" ${attr('set', { [key + md]: st(k, -1) })} style="width:40px;height:44px;display:grid;place-items:center">${ic('chevron-right')}</button><b style="text-align:center;font-size:14.5px">${nm(k)}</b><button aria-label="دواتر" ${attr('set', { [key + md]: st(k, 1) })} style="width:40px;height:44px;display:grid;place-items:center">${ic('chevron-left')}</button></div></div>`;
  const row = (n, p, q, bar) => `<div style="padding:9px 0;border-bottom:1px solid var(--line)"><div class="row" style="justify-content:space-between"><b>${h(n)}</b><span class="tag">${p ? (q === p ? 'یەکسان' : `${Math.abs(Math.round((q / p - 1) * 100))}٪ ${q > p ? 'زیاتر' : 'کەمتر'}`) : q ? 'نوێ' : '—'}</span></div>${[[p, '--s9'], [q, '--mark']].map(([v, c]) => `<div class="row" style="margin-top:5px"><div style="flex:1;height:9px"><i style="display:block;height:9px;border-radius:9px 4px 4px 9px;background:var(${c});width:${bar ? v / bar * 100 : 0}%"></i></div><span class="sm" style="min-width:104px;text-align:end">${m(v)}</span></div>`).join('')}</div>`;
  return top_('بەراورد') + `<div class="pad"><div class="seg" style="margin-bottom:12px">${[['m', 'دوو مانگ'], ['y', 'دوو ساڵ']].map(([k, l]) => `<button class="${md === k ? 'on' : ''}" ${attr('set', { mode: k })}>${l}</button>`).join('')}</div><div class="tiles">${pick(x, 'x', '--s9')}${pick(y, 'y', '--mark')}</div>
  <div class="card">${rows.map(q => row(...q, Math.max(1, rows[0][1], rows[0][2], rows[1][1], rows[1][2]))).join('')}</div><div class="hd"><h2>بەپێی پۆل</h2></div><div class="card">${ids.length ? ids.map(i => [cat(i).name, (cx.find(q => q.c === i) || { v: 0 }).v, (cy.find(q => q.c === i) || { v: 0 }).v]).sort((p, q) => Math.max(q[1], q[2]) - Math.max(p[1], p[2])).map(q => row(...q, mxv)).join('') : empty('scale', 'هیچ خەرجییەک نییە')}</div></div>`;
};
P.score = a => {
  const k = a.k || pk(today()), s = score(k), old = [...Array(6)].map((_, i) => addM(k, i - 5)).map(q => ({ q, s: score(q) }));
  return top_('نمرەی دارایی') + `<div class="pad"><div class="sw"><button class="ib" aria-label="پێشوو" ${attr('set', { k: addM(k, -1) })}>${ic('chevron-right')}</button><b>${mName(k)} ${k.slice(0, 4)}</b><button class="ib" aria-label="دواتر" ${attr('set', { k: addM(k, 1) })}>${ic('chevron-left')}</button></div>
  ${s ? `<div class="card" style="text-align:center"><div style="font-size:64px;font-weight:800;line-height:1.15">${s.v}</div><div class="mut">لە ١٠٠</div><b>${s.v >= 85 ? 'نایابە' : s.v >= 70 ? 'زۆر باشە' : s.v >= 50 ? 'باشە، دەتوانیت باشتری بکەیت' : 'پێویستی بە سەرنجە'}</b></div><div class="card">${s.parts.map(p => `<div style="margin-bottom:12px"><div class="row" style="justify-content:space-between"><b>${p.n}</b><span class="mut">${p.pts} لە ${p.max}</span></div><div class="bar"><i style="width:${p.v * 100}%"></i></div><div class="sm mut">${p.s}</div></div>`).join('')}</div>${old.filter(o => o.s).length > 1 ? `<div class="card"><b style="display:block;margin-bottom:6px">مانگەکانی پێشوو</b>${old.filter(o => o.s).map(o => `<div class="row" style="justify-content:space-between;min-height:36px"><span>${mName(o.q)}</span><b>${o.s.v}</b></div>`).join('')}</div>` : ''}` : `<div class="card">${empty('gauge', 'لەم مانگەدا هیچ تۆمارێک نییە')}</div>`}</div>`;
};
