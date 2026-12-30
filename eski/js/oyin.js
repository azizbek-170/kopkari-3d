// ───────────── ASOSIY FAYL: menyu, boshqaruv, sikl ─────────────
import { DALALAR, OTLAR } from './sozlama.js';
import * as M from './mantiq.js';
import { dalaQoy, sifatTekshir, FASL } from './sahna.js';
import * as K from './korinish.js';
import * as O from './ovoz.js';
const $ = id => document.getElementById(id), KALIT = 'kopkari-saqlash', TEL = matchMedia('(pointer: coarse)').matches, el = (t, m, k = '') => { const e = document.createElement(t); e.textContent = m; e.className = k; return e; };
let xot = { yulduz: {}, ot: [0, 1] }; try { xot = { ...xot, ...JSON.parse(localStorage.getItem(KALIT)) }; } catch { /* birinchi marta */ } const saqla = () => { try { localStorage.setItem(KALIT, JSON.stringify(xot)); } catch { /* saqlanmasa ham o'yin ishlaydi */ } };
export const H = { G: null, holat: 'menyu', rejim: 'bir', b: 0 };
let bosh = null, xabarV = 0;
const TUG = () => TEL ? 'Doira: yurish. OLISH: uloqni ko\'tarish, tortishganda tez-tez bosing. CHOPISH: tez yurish. TURTKI: raqibni urib o\'tish.' : null;
const JAD = { bir: [['Yurish', 'WASD yoki strelkalar'], ['Olish, tortish', "Bo'shliq"], ['Choptirish', 'Shift yoki Q'], ['Turtki', 'E']], ikki: [['', "1-o'yinchi", "2-o'yinchi"], ['Yurish', 'WASD', 'strelkalar'], ['Olish, tortish', "Bo'shliq", 'K'], ['Choptirish', 'Shift yoki Q', 'I'], ['Turtki', 'E', 'L']] };
function yordam() { $('yordam').replaceChildren(); if (TEL) { $('yordam').append(el('p', TUG())); return; } const t = el('table', ''); for (const q of JAD[H.rejim === 'bir' ? 'bir' : 'ikki']) { const r = el('tr', ''); q.forEach((m, i) => r.append(el(i ? 'td' : 'th', m))); t.append(r); } $('yordam').append(t); }
function oyna(sar, matn, t1, f1, t2, f2) { $('oyna').hidden = false; $('oyna').className = H.holat; $('sarlavha').textContent = sar; $('matn').textContent = matn; $('natija').replaceChildren(); $('tanlov').hidden = H.holat !== 'menyu'; yordam(); $('yordam').hidden = H.holat === 'tugadi'; bosh = f1; $('boshla').textContent = t1; $('ikkinchi').hidden = !t2; $('ikkinchi').textContent = t2 ?? ''; $('ikkinchi').onclick = () => { O.ovozniYoq(); O.chal('bos'); f2(); }; }
const ochiq = i => H.rejim === 'qarshi' || i === 0 || xot.yulduz[i - 1] > 0;
function yangi() { H.G = M.oyinYasa(H.b, H.rejim, xot.ot); H.G.hodisalar.length = 0; dalaQoy(H.G.b.korinish); K.tozala(); }
function menyu() { H.holat = 'menyu'; $('hud').hidden = $('telefon').hidden = true; if (!ochiq(H.b)) H.b = 0; yangi(); oyna("KO'PKARI", "Uloqni oling, bayroqni aylaning va marraga yetkazing. Boshqalar uni tortib olmoqchi!", 'OTLANDIK!', boshla); tanlov(); }
const tugma = (tan, f) => { const t = el('button', '', tan ? 'tanlangan' : ''); t.onclick = () => { O.ovozniYoq(); O.chal('bos'); f(); }; return t; };
function tanlov() {
  $('rejimlar').hidden = TEL; $('rejimlar').replaceChildren(...[['bir', 'Bir kishi'], ['qarshi', 'Bir-biriga qarshi'], ['birga', 'Ikki kishi birga']].map(([r, n]) => { const t = tugma(H.rejim === r, () => { H.rejim = r; menyu(); }); t.textContent = n; return t; }));
  $('dalalar').replaceChildren(...DALALAR.map((b, i) => { const t = tugma(H.b === i, () => { H.b = i; yangi(); tanlov(); }), f = FASL[b.korinish], y = xot.yulduz[i] ?? 0, s = el('i', ''); s.style.background = `linear-gradient(${f.tepa}, ${f.ufq} 45%, ${f.tog} 46%, ${f.tog} 58%, ${f.dala} 59%)`; t.disabled = !ochiq(i); t.append(s, el('b', b.nom), el('small', ochiq(i) ? '★'.repeat(y) + '☆'.repeat(3 - y) : 'yopiq')); return t; }));
  $('otlar').replaceChildren(...(H.rejim === 'bir' ? [0] : [0, 1]).map(p => { const q = el('div', '', 'x'); q.className = 'otqator'; q.append(el('span', H.rejim === 'bir' ? 'Otingiz' : `${p + 1}-o'yinchi oti`, `o${p}`), ...OTLAR.map((o, i) => { const t = tugma(xot.ot[p] === i, () => { xot.ot[p] = i; saqla(); yangi(); tanlov(); }), d = el('i', ''); d.style.background = o.rang; t.append(d, o.nom); t.title = o.izoh; return t; }), el('small', OTLAR[xot.ot[p]].izoh)); return q; }));
}
function boshla() { yangi(); H.G = M.oyinYasa(H.b, H.rejim, xot.ot); H.holat = 'oyin'; $('oyna').hidden = true; $('hud').hidden = false; $('telefon').hidden = !TEL; $('k2').hidden = H.rejim === 'bir'; tozaKir(); const T = TEL ? 'OLISH tugmasini' : H.rejim === 'bir' ? "Bo'shliqni" : "Bo'shliq yoki K ni"; dars = [[3.2, H.G.b.dars.replace('{ol}', T)], [9, H.b ? null : `Tortishganda ${T} tez-tez bosing`], [16, H.b ? null : 'Raqib yonida turtki bering: qo\'li bo\'shashadi']].filter(d => d[1]); }
let dars = [];
function pauza() { if (H.holat === 'pauza') { H.holat = 'oyin'; $('oyna').hidden = true; tozaKir(); } else if (H.holat === 'oyin' && H.G.holat !== 'tugadi') { H.holat = 'pauza'; oyna('PAUZA', '', 'DAVOM ETISH', pauza, 'MENYU', menyu); } }
function xabar(m, v = 4) { $('xabar').textContent = m; $('xabar').classList.add('kor'); xabarV = v; }
function tugadi(h) {
  const G = H.G; if (h.yutdi && H.rejim !== 'qarshi') { xot.yulduz[H.b] = Math.max(xot.yulduz[H.b] ?? 0, h.yulduz); saqla(); } $('telefon').hidden = true; $('xabar').classList.remove('kor');
  setTimeout(() => { if (H.G !== G || H.holat === 'menyu') return; H.holat = 'tugadi'; $('hud').hidden = true; const ox = H.b === DALALAR.length - 1, kel = h.yutdi && !ox && H.rejim !== 'qarshi', sar = H.rejim === 'bir' ? (h.yutdi ? "G'OLIB SIZ!" : `${h.g.nom.toUpperCase()} YUTDI`) : h.g.jamoa === 'biz' ? "IKKINGIZ G'OLIBSIZ!" : `${h.g.nom.toUpperCase()} YUTDI`;
    oyna(sar, h.yutdi && H.rejim !== 'qarshi' ? `${'★'.repeat(h.yulduz)}${'☆'.repeat(3 - h.yulduz)}   Yulduzlar: g'alaba, 2 ochko farq, bosh sovrin` : h.yutdi ? '' : "Uloqni birinchi olish shart emas: marraga yaqin joyda tortib olish osonroq.", kel ? 'KEYINGI DALA' : 'YANA BIR BOR', kel ? () => { H.b++; boshla(); } : boshla, 'MENYU', menyu);
    const t = el('table', ''); for (const q of M.jadval(G)) { const r = el('tr', '', ''); if (q.kim.oyinchi >= 0) r.className = q.kim.jamoa === 'biz' ? 'o0' : `o${q.kim.oyinchi}`; r.append(el('th', q.nom), el('td', q.sovrinlar.join(', ')), el('td', q.ball)); t.append(r); } $('natija').append(t); }, 2600);
}
// ── Boshqaruv ──
const bos = new Set(), bir = [{ bos: 0 }, { bos: 0 }], joy = { x: 0, z: 0, ol: false, chop: false }; function tozaKir() { bos.clear(); bir[0] = { bos: 0 }; bir[1] = { bos: 0 }; Object.assign(joy, { x: 0, z: 0, ol: false, chop: false }); }
addEventListener('keydown', e => {
  if (e.ctrlKey || e.metaKey || e.altKey) return; const k = e.code; if (H.holat === 'oyin' && (k === 'Space' || k.startsWith('Arrow'))) e.preventDefault(); if (e.repeat) return; O.ovozniYoq(); if (k === 'KeyP' || k === 'Escape') return pauza(); if (k === 'KeyM') return ovozT(); bos.add(k); const i = H.rejim === 'bir' ? 0 : 1;
  if (k === 'Space') bir[0].bos++; if (k === 'KeyE') bir[0].turt = true; if (k === 'KeyK') bir[i].bos++; if (k === 'KeyL') bir[i].turt = true;
}); addEventListener('keyup', e => bos.delete(e.code)); addEventListener('blur', () => { tozaKir(); if (H.holat === 'oyin') pauza(); }); addEventListener('contextmenu', e => e.preventDefault());
function ovozT() { $('ovoz').textContent = O.ovozAlmash() ? '🔊' : '🔇'; } $('pauza').onclick = pauza; $('ovoz').onclick = ovozT; $('boshla').onclick = () => { O.ovozniYoq(); O.chal('bos'); bosh?.(); };
{ const d = $('joystik'), n = d.firstElementChild; let id = null; const sur = e => { const r = d.getBoundingClientRect(); let x = (e.clientX - r.left) / r.width * 2 - 1, z = (e.clientY - r.top) / r.height * 2 - 1; const l = Math.max(1, Math.hypot(x, z)); joy.x = x / l; joy.z = z / l; n.style.transform = `translate(${joy.x * 42}px,${joy.z * 42}px)`; }, qoy = e => { if (e.pointerId !== id) return; id = null; joy.x = joy.z = 0; n.style.transform = ''; }; d.onpointerdown = e => { id = e.pointerId; d.setPointerCapture(id); sur(e); }; d.onpointermove = e => e.pointerId === id && sur(e); d.onpointerup = d.onpointercancel = qoy;
  for (const t of $('amal').children) { const a = t.dataset.a; t.onpointerdown = e => { t.setPointerCapture(e.pointerId); O.ovozniYoq(); if (a === 'turt') bir[0].turt = true; else joy[a] = true; if (a === 'ol') bir[0].bos++; }; t.onpointerup = t.onpointercancel = () => { if (a !== 'turt') joy[a] = false; }; } }
function kirish() {
  const b = (...k) => k.some(q => bos.has(q)), q = bir.map(x => ({ ...x })); bir[0] = { bos: 0 }; bir[1] = { bos: 0 }; const a = { x: b('KeyD') - b('KeyA'), z: b('KeyS') - b('KeyW'), ol: b('Space'), chop: b('ShiftLeft', 'KeyQ'), ...q[0] }, c = { x: b('ArrowRight') - b('ArrowLeft'), z: b('ArrowDown') - b('ArrowUp'), ol: b('KeyK'), chop: b('KeyI', 'ShiftRight'), ...q[1] };
  return H.rejim === 'bir' ? [{ x: a.x || c.x || joy.x, z: a.z || c.z || joy.z, ol: a.ol || c.ol || joy.ol, chop: a.chop || c.chop || joy.chop, bos: a.bos, turt: a.turt }] : [a, c];
}
// ── Ekrandagi yozuvlar ──
for (const id of ['k1', 'k2']) $(id).innerHTML = '<b></b><div class="kuch"><i></i></div><small></small>';
function hud(G) {
  G.oyinchilar.forEach((u, i) => { const e = $(i ? 'k2' : 'k1'); e.children[0].textContent = `${u.nom}: ${u.ball}`; e.children[1].firstElementChild.style.width = u.kuch + '%'; e.classList.toggle('charchoq', u.charchoq); e.children[2].textContent = u.charchoq ? 'Ot charchadi, sekinlang' : u.turtKd <= 0 && u.kuch > 14 ? 'Turtki tayyor' : 'Ot kuchi'; });
  const s = M.sovrin(G), w = G.uloq.ega, oz = w && w.oyinchi >= 0; $('davra').textContent = G.davra < G.b.sovrin.length ? `${G.davra + 1}-davra, sovrin: ${s[0]} (${s[1]} ochko)` : s[0]; $('ish').textContent = G.holat !== 'oyin' ? '' : !w ? "Uloqni yerdan oling" : oz ? (G.uloq.aylandi ? 'Marraga olib boring!' : 'Bayroqni aylaning!') : `Uloq ${w.nom}da. Tortib oling!`; $('ish').className = oz ? 'oz' : '';
  $('sanoq').textContent = G.holat === 'sanoq' ? Math.ceil(G.taymer) : G.holat === 'oyin' && G.davraVaqt < .7 ? 'QANI!' : ''; $('ochko').replaceChildren(...M.jadval(G).slice(0, 5).map(q => { const r = el('div', '', q.kim.oyinchi >= 0 ? `o${q.kim.jamoa === 'biz' ? 0 : q.kim.oyinchi}` : ''); r.append(el('span', q.nom), el('b', q.ball)); return r; }));
}
const XAB = { halol: h => `HALOL! ${h.u.nom === 'Siz' ? 'Sovrin sizniki' : `${h.u.nom} yutdi`}: ${h.sovrin[0]}`, marraKatta: () => "Marra kattalashmoqda!", davra: () => null };
let old = performance.now(), qoldi = 0, umr = 0, hudV = 0;
function sikl(hozir) {
  requestAnimationFrame(sikl); const dt = Math.min(.05, (hozir - old) / 1000); sifatTekshir(hozir - old, dt); old = hozir; if (H.holat === 'pauza') return; umr += dt; const G = H.G;
  if (H.holat !== 'menyu') {
    qoldi += dt; while (qoldi >= 1 / 60) { qoldi -= 1 / 60; M.qadam(G, 1 / 60, G.holat === 'oyin' ? kirish() : []); }
    for (const h of G.hodisalar.splice(0)) { K.hodisa(G, h); O.chal(h.tur, h); const m = XAB[h.tur]?.(h); if (m) xabar(m, 3); if (h.tur === 'tugadi') tugadi(h); if (h.tur === 'davra') tozaKir2(); } if (G.holat === 'oyin' && dars.length && G.vaqt > dars[0][0]) xabar(dars.shift()[1], 5); if (H.holat === 'oyin' && (hudV -= dt) <= 0) { hudV = .08; hud(G); } if (xabarV > 0 && (xabarV -= dt) <= 0) $('xabar').classList.remove('kor'); if (G.holat === 'oyin') O.tuyoqlar(Math.max(...G.oyinchilar.map(p => p.v)));
  }
  O.kuyKuchi(H.holat === 'oyin' ? (G.uloq.ega ? 1 : .6) : .15); O.kuy(); K.chizish(G, dt, umr, H.holat);
}
function tozaKir2() { bir[0] = { bos: 0 }; bir[1] = { bos: 0 }; }
while (H.b < DALALAR.length - 1 && xot.yulduz[H.b] > 0) H.b++; menyu(); requestAnimationFrame(sikl);
