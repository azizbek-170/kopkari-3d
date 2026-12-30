// ───────────── MANTIQ: ko'pkari qoidalari (rasmsiz) ─────────────
// Har qadamda har chavandozga bitta "kirish" beriladi: { x, z, chop, ol, bos, turt }.
// Odam uni tugmalardan, raqib esa aql() dan oladi. Qoidalar hammaga bir xil.
import { S, OTLAR, DALALAR, ISMLAR } from './sozlama.js';
export const DALA = { x: 46, z: 27 };
const uz = Math.hypot, cheg = (q, a, b) => Math.max(a, Math.min(b, q)), farq = a => Math.atan2(Math.sin(a), Math.cos(a));
export const soyX = z => Math.sin(z * .13) * 4;
export const suvda = (G, x, z) => G.b.korinish === 'soy' && Math.abs(x - soyX(z)) < 3.4 && Math.abs(Math.abs(z) - 13) > 2.6;
export const KECHUV = [-13, 13];

export function oyinYasa(bosqich, rejim, otlar = [0, 0]) {
  const b = DALALAR[bosqich], odam = rejim === 'bir' ? 1 : 2, nb = rejim === 'qarshi' ? Math.min(4, b.raqib) : b.raqib, G = { b, bosqich, rejim, chavandozlar: [], toshlar: [], davra: 0, vaqt: 0, hodisalar: [], uloq: { x: 0, z: 0, y: 0, ega: null, mahkam: 1, himoya: 0, aylandi: false }, marra: { x: 0, z: 0, r: S.marra }, bayroq: { x: 0, z: 0 } };
  for (let i = 0; i < odam + nb; i++) { const o = i < odam, ot = OTLAR[o ? otlar[i] : (i * 3 + bosqich) % 4]; G.chavandozlar.push({ id: i, oyinchi: o ? i : -1, nom: o ? (odam === 1 ? 'Siz' : `${i + 1}-o'yinchi`) : ISMLAR[(i - odam + bosqich * 2) % 8], jamoa: o && rejim === 'birga' ? 'biz' : i, ot, mahorat: b.mahorat * (.88 + (i * 7 % 5) * .06), ball: 0, sovrinlar: [] }); }
  G.oyinchilar = G.chavandozlar.slice(0, odam);
  if (b.korinish === 'kuz') G.toshlar = [[-8, -12, 2.2], [9, 13, 2.2], [0, 2, 2.4], [-20, 15, 2], [21, -14, 2], [15, -1, 1.8], [-15, -2, 1.8]].map(([x, z, r]) => ({ x, z, r }));
  if (b.korinish === 'bahor') G.toshlar = [[-14, -19, 1.1], [16, 19, 1.1]].map(([x, z, r]) => ({ x, z, r }));
  davraBoshla(G); return G;
}
function davraBoshla(G) {
  const s = G.davra % 2 ? -1 : 1, z = [0, -14, 14, -7, 7][G.davra % 5], n = G.chavandozlar.length; G.orin = G.chavandozlar.map((_, i) => [Math.random(), i]).sort((a, b) => a[0] - b[0]).map(q => q[1]); G.marra = { x: s * 37, z: -z, r: S.marra }; Object.assign(G.uloq, { x: -s * 17, z: z * .7, y: 0, ega: null, mahkam: 1, himoya: 0, aylandi: false }); G.bayroq = { x: s * 20, z: z > 0 || !z && G.davra ? 19 : -19 };
  // Hamma uloqdan bir xil uzoqlikda, yoy bo'ylab turadi. O'rinlar har davrada qur'a bilan.
  G.chavandozlar.forEach((u, i) => { const k = (G.orin[i] - (n - 1) / 2) * Math.min(.3, 2.2 / n), a = (s > 0 ? Math.PI : 0) + k; Object.assign(u, { x: G.uloq.x + Math.cos(a) * 16, z: G.uloq.z + Math.sin(a) * 16, vx: 0, vz: 0, v: 0, b: a + Math.PI, kuch: 100, charchoq: false, turt: 0, turtKd: 0, tegdi: null, urildi: 0, ol: 0, egil: 0, tort: null, hissa: 0, oylash: 0, qad: i }); });
  G.holat = 'sanoq'; G.taymer = 3; G.davraVaqt = 0; G.hodisalar.push({ tur: 'davra', sovrin: sovrin(G) });
}
export const nishon = G => G.uloq.aylandi ? G.marra : G.bayroq;          // egasi hozir qayerga borishi kerak
export const sovrin = G => G.b.sovrin[G.davra] ?? ['Hal qiluvchi davra', 2];
export const ball = (G, u) => u.jamoa === 'biz' ? G.oyinchilar.reduce((s, p) => s + p.ball, 0) : u.ball;
const dost = (a, b) => a.jamoa === b.jamoa;

function oldi(G, u, kimdan) { const q = G.uloq; q.ega = u; q.mahkam = kimdan ? .75 : 1; q.himoya = kimdan ? 1.1 : .6; u.ol = 0; for (const p of G.chavandozlar) { p.hissa = 0; p.tort = null; p.ol = 0; } G.hodisalar.push({ tur: 'oldi', u, kimdan }); }
function tushdi(G, u) { const q = G.uloq; q.ega = null; q.himoya = .35; q.x = u.x - Math.sin(u.b) * 1.6; q.z = u.z + Math.cos(u.b) * 1.6; for (const p of G.chavandozlar) { p.hissa = 0; p.tort = null; } G.hodisalar.push({ tur: 'tushdi', x: q.x, z: q.z }); }

function yur(G, u, k, dt) {
  const q = G.uloq, ot = u.ot, ega = q.ega === u, du = uz(q.x - u.x, q.z - u.z), l = uz(k.x, k.z), yer = !q.ega && k.ol && du < 4.5;
  u.turtKd -= dt; u.turt -= dt; u.urildi -= dt; if (u.charchoq && u.kuch > 28) u.charchoq = false;
  const chop = k.chop && l > .2 && !u.charchoq && !yer; u.chop = chop;
  u.kuch = cheg(u.kuch + (chop ? -S.sarf * (ega ? 1.15 : 1) / ot.chida : S.tiklanish * (u.v < 4 ? 1.7 : 1)) * dt, 0, 100); if (u.kuch <= 0) u.charchoq = true;
  let m = (chop ? S.choptirish : S.yortish) * ot.tez * (u.oyinchi < 0 ? .85 + u.mahorat * .13 : 1); if (ega) m *= S.yuk - Math.min(.36, G.chavandozlar.filter(p => p.tort === u).length * .15); if (u.charchoq) m *= .78; if (suvda(G, u.x, u.z)) m *= .58; if (u.urildi > 0) m *= .55; if (yer) m = Math.min(m, 2 + du * 1.6);
  if (l > .2) u.b += cheg(farq(Math.atan2(k.z, k.x) - u.b), -1, 1) * Math.min(1, dt * ot.bur * (u.v < 5 ? 7.5 : 5.2)); else m = 0;
  if (k.turt && u.turtKd <= 0 && u.kuch > S.turtKuch) { u.turt = .38; u.turtKd = S.turtKutish; u.kuch -= S.turtKuch; u.tegdi = new Set(); G.hodisalar.push({ tur: 'turtki', u }); }
  if (u.turt > 0) m += 7.5;
  u.v += cheg(m - u.v, -(l > .2 ? 14 : 11) * dt, (u.turt > 0 ? 60 : 13) * dt); const f = 1 - Math.exp(-(G.b.sirpanish ? 2.6 : 9) * dt); u.vx += (Math.cos(u.b) * u.v - u.vx) * f; u.vz += (Math.sin(u.b) * u.v - u.vz) * f; u.x += u.vx * dt; u.z += u.vz * dt;
  if (Math.abs(u.x) > DALA.x) { u.x = cheg(u.x, -DALA.x, DALA.x); u.vx *= -.2; } if (Math.abs(u.z) > DALA.z) { u.z = cheg(u.z, -DALA.z, DALA.z); u.vz *= -.2; }
  for (const t of G.toshlar) { const dx = u.x - t.x, dz = u.z - t.z, d = uz(dx, dz), r = t.r + 1.1; if (d < r && d > 0) { u.x = t.x + dx / d * r; u.z = t.z + dz / d * r; u.v = Math.min(u.v, 7); } }
  u.egil += ((k.ol && (du < 3.4) ? 1 : 0) - u.egil) * Math.min(1, dt * 9);
}
function talash(G, u, k, dt) {                                  // uloqni olish, tortish, ushlash
  const q = G.uloq, d = uz(q.x - u.x, q.z - u.z); if (q.ega === u) { const t = G.chavandozlar.filter(p => p.tort === u).length; q.mahkam = Math.min(1, q.mahkam + ((k.ol ? S.ushlash : 0) + (t ? 0 : .22)) * dt + k.bos * S.ushlaBos * u.ot.kuch); return; }
  const eski = u.tort; u.tort = null;
  if (!q.ega) { if (k.ol && d < 2.5 && q.himoya <= 0 && u.urildi <= 0) { u.ol += dt * S.olish * (u.oyinchi < 0 ? .5 + u.mahorat * .5 : 1) + k.bos * .05; if (u.ol >= 1) oldi(G, u, null); } else u.ol = Math.max(0, u.ol - dt * 2); return; }
  const e = q.ega; if (!k.ol && !k.bos || u.urildi > 0 || uz(e.x - u.x, e.z - u.z) > (eski ? 3.7 : 3.1)) { u.hissa = Math.max(0, u.hissa - dt * .1); return; }
  if (dost(u, e)) { if (q.himoya <= 0 && k.bos) { oldi(G, u, null); q.himoya = .8; G.hodisalar.push({ tur: 'uzatdi', u }); } return; }
  u.tort = e; if (eski !== e) G.hodisalar.push({ tur: 'tortdi', u, e }); u.kuch = Math.max(0, u.kuch - 5 * dt); if (q.himoya > 0) return;
  const z = (S.tortish * dt + k.bos * S.tortBos) * u.ot.kuch / Math.sqrt(e.ot.kuch) * (u.kuch < 5 ? .6 : 1); q.mahkam -= z; u.hissa += z; const f = 1 - Math.exp(-3 * dt); u.vx += (e.vx - u.vx) * f; u.vz += (e.vz - u.vz) * f;
  if (q.mahkam <= 0) { const t = G.chavandozlar.filter(p => p.tort === e).sort((a, b) => b.hissa - a.hissa), jami = t.reduce((s, p) => s + p.hissa, 0); if (t.length > 1 && t[0].hissa < jami * .6) tushdi(G, e); else oldi(G, t[0], e); }
}
function toqnash(G) {
  const c = G.chavandozlar; for (let i = 0; i < c.length; i++) for (let j = i + 1; j < c.length; j++) {
    const a = c[i], b = c[j], dx = b.x - a.x, dz = b.z - a.z, d = uz(dx, dz) || .01; if (d > 2.7) continue; const nx = dx / d, nz = dz / d;
    for (const [p, r, s] of [[a, b, 1], [b, a, -1]]) if (p.turt > 0 && !p.tegdi.has(r) && !dost(p, r)) { p.tegdi.add(r); r.urildi = .6; r.vx += nx * s * 9; r.vz += nz * s * 9; r.v *= .6; r.tort = null; r.kuch = Math.max(0, r.kuch - 12); if (G.uloq.ega === r && G.uloq.himoya <= 0) G.uloq.mahkam -= .2; G.hodisalar.push({ tur: 'urdi', kim: p, u: r, x: (a.x + b.x) / 2, z: (a.z + b.z) / 2 }); }
    if (d < 2) { const s = (2 - d) / 2; a.x -= nx * s; a.z -= nz * s; b.x += nx * s; b.z += nz * s; }
  }
}
// ── Raqiblar aqli ──
export function aql(G, u, dt, m = u.mahorat) {
  const k = { x: 0, z: 0, chop: false, ol: false, bos: 0, turt: false }, q = G.uloq, e = q.ega; let tx, tz; u.qadB = (u.qadB ?? 0) + dt * (1 + m * 4.2); const bos = () => { k.ol = true; if (u.qadB >= 1) { u.qadB = 0; k.bos = 1; } };
  const orqada = e && G.chavandozlar.some(p => p.tort === u);
  if (e === u || e && dost(e, u)) { tx = nishon(G).x; tz = nishon(G).z; if (e === u) { if (orqada) { bos(); if (Math.random() < dt * m * 1.6) k.turt = true; } let rx = 0, rz = 0; for (const p of G.chavandozlar) if (p !== u && !dost(p, u)) { const dx = u.x - p.x, dz = u.z - p.z, d = uz(dx, dz); if (d < 9) { rx += dx / d * (9 - d); rz += dz / d * (9 - d); } } const yaqin = uz(tx - u.x, tz - u.z) < 9 ? .2 : .55 * m; tx += rx * yaqin * 2; tz += rz * yaqin * 2; k.chop = u.kuch > 6; } else { const x = G.chavandozlar.filter(p => !dost(p, u)).sort((a, b) => uz(a.x - e.x, a.z - e.z) - uz(b.x - e.x, b.z - e.z))[0]; tx = x.x; tz = x.z; k.chop = u.kuch > 30; k.turt = uz(x.x - u.x, x.z - u.z) < 4 && Math.random() < dt * 3; } }
  else {
    const d = uz(q.x - u.x, q.z - u.z), orin = G.chavandozlar.filter(p => p !== e && uz(q.x - p.x, q.z - p.z) < d).length, ov = Math.min(1.3, d / 13) * m;
    if (orin < (e ? 3 : 4)) { tx = q.x + (e ? e.vx * ov : 0); tz = q.z + (e ? e.vz * ov : 0); if (d < 3.4) bos(); k.chop = d > (e ? 4 : 9) && u.kuch > 25 - m * 15; if (e && d > 2.6 && d < 5 && Math.random() < dt * m * .7) k.turt = true; }
    else { const mx = nishon(G).x - q.x, mz = nishon(G).z - q.z, l = uz(mx, mz) || 1, o = Math.min(l, 13 + (u.id % 3) * 4); tx = q.x + mx / l * o; tz = q.z + mz / l * o + (u.id % 2 ? 4 : -4); k.chop = uz(tx - u.x, tz - u.z) > 8 && u.kuch > 45; }
  }
  // Soydan kechuv orqali o'tish va g'aramni aylanib o'tish
  if (G.b.korinish === 'soy' && m > .4 && (u.x - soyX(u.z)) * (tx - soyX(tz)) < 0 && Math.abs(tx - u.x) > 7) { const c = KECHUV.reduce((a, b) => Math.abs(a - u.z) + Math.abs(a - tz) < Math.abs(b - u.z) + Math.abs(b - tz) ? a : b); if (Math.abs(c - u.z) < 16 && Math.abs(u.x - soyX(u.z)) < 14) { if (Math.abs(u.z - c) > 1.8) { tx = soyX(c) + Math.sign(u.x - soyX(u.z)) * 4; tz = c; } else tz = c; } }
  let dx = tx - u.x, dz = tz - u.z, l = uz(dx, dz) || 1; if (l > .6) { dx /= l; dz /= l; for (const t of G.toshlar) { const ax = t.x - u.x, az = t.z - u.z, y = ax * dx + az * dz, n = ax * -dz + az * dx; if (y > 0 && y < 9 && y < l && Math.abs(n) < t.r + 1.6) { const s = n > 0 ? -1 : 1; dx += -dz * s * .9; dz += dx * s * .9; } } k.x = dx; k.z = dz; } return k;
}
const BOSH = { x: 0, z: 0, chop: false, ol: false, bos: 0, turt: false };
export function qadam(G, dt, kirish) {
  if (G.holat === 'tugadi') { for (const u of G.chavandozlar) yur(G, u, BOSH, dt); toqnash(G); return; }
  const q = G.uloq, old = G.taymer; G.taymer -= dt; G.vaqt += dt;
  if (G.holat === 'sanoq') { if (Math.ceil(old) !== Math.ceil(G.taymer)) G.hodisalar.push({ tur: 'sanoq', n: Math.ceil(G.taymer) }); if (G.taymer <= 0) G.holat = 'oyin'; return; }
  if (G.holat === 'halol') { for (const u of G.chavandozlar) yur(G, u, BOSH, dt); toqnash(G); if (G.taymer <= 0) keyingi(G); return; }
  G.davraVaqt += dt; q.himoya -= dt; const bor = G.marra.r; G.marra.r = S.marra + Math.max(0, G.davraVaqt - S.davraVaqti) * .25; if (bor === S.marra && G.marra.r > bor) G.hodisalar.push({ tur: 'marraKatta' });
  const ks = G.chavandozlar.map(u => u.oyinchi >= 0 ? { ...BOSH, ...kirish[u.oyinchi] } : aql(G, u, dt)); G.chavandozlar.forEach((u, i) => yur(G, u, ks[i], dt)); toqnash(G);
  if (q.ega) { q.x = q.ega.x; q.z = q.ega.z; } for (const i of G.chavandozlar.map((_, i) => [Math.random(), i]).sort((a, b) => a[0] - b[0])) talash(G, G.chavandozlar[i[1]], ks[i[1]], dt);   // navbat tasodifiy: hech kimga ustunlik yo'q if (q.ega && q.mahkam <= 0) tushdi(G, q.ega);
  const e = q.ega; if (e && !q.aylandi && uz(e.x - G.bayroq.x, e.z - G.bayroq.z) < 5) { q.aylandi = true; G.hodisalar.push({ tur: 'aylandi', u: e }); }
  if (e && q.aylandi && uz(e.x - G.marra.x, e.z - G.marra.z) < G.marra.r) { const s = sovrin(G); G.oxirgi = e; e.ball += s[1]; e.sovrinlar.push(s[0]); q.ega = null; q.x = G.marra.x; q.z = G.marra.z; for (const p of G.chavandozlar) p.tort = null; G.holat = 'halol'; G.taymer = 3; G.hodisalar.push({ tur: 'halol', u: e, sovrin: s }); }
}
function keyingi(G) {
  G.davra++; if (G.davra >= G.b.sovrin.length) { const y = jadval(G); if (y[0].ball > y[1].ball) { G.holat = 'tugadi'; const g = y[0].kim; G.golib = g; const biz = g.oyinchi >= 0; G.hodisalar.push({ tur: 'tugadi', g, yutdi: biz, yulduz: biz ? 1 + (y[0].ball - y[1].ball >= 2) + (g.jamoa === 'biz' ? G.oyinchilar : [g]).some(p => p.sovrinlar.includes(G.b.sovrin.at(-1)[0])) : 0 }); return; } } davraBoshla(G);
}
export function jadval(G) { const r = [], k = new Set(); for (const u of G.chavandozlar) { if (k.has(u.jamoa)) continue; k.add(u.jamoa); r.push({ kim: u, nom: u.jamoa === 'biz' ? 'Siz ikkingiz' : u.nom, ball: ball(G, u), sovrinlar: u.jamoa === 'biz' ? G.oyinchilar.flatMap(p => p.sovrinlar) : u.sovrinlar }); } return r.sort((a, b) => b.ball - a.ball); }
