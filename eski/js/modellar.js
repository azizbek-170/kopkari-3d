// ───────────── MODELLAR: ot, chavandoz, uloq, tomoshabin, daraxt, o'tov ─────────────
import * as THREE from 'three';
const T = Math.PI * 2, H = Math.PI / 2, C = (a, b, h, n = 8, o = false) => new THREE.CylinderGeometry(a, b, h, n, 1, o), Q = (x, y, z) => new THREE.BoxGeometry(x, y, z), Sf = (r, a = 9, b = 7) => new THREE.SphereGeometry(r, a, b), K = (r, h, n = 7) => new THREE.ConeGeometry(r, h, n);
// Ko'p bo'lakni bitta modelga yig'adi: [shakl, rang, x,y,z, rx,ry,rz, sx,sy,sz]. Shunda video kartaga yengil bo'ladi.
export function yig(qismlar) {
  const p = [], n = [], c = [], o = new THREE.Object3D(), r = new THREE.Color();
  for (const [geo, rang, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1] of qismlar) { o.position.set(x, y, z); o.rotation.set(rx, ry, rz); o.scale.set(sx, sy, sz); o.updateMatrix(); const g = (geo.index ? geo.toNonIndexed() : geo.clone()).applyMatrix4(o.matrix); r.set(rang); p.push(g.attributes.position.array); n.push(g.attributes.normal.array); for (let i = 0; i < g.attributes.position.count; i++) c.push(r.r, r.g, r.b); }
  const ula = a => { const b = new Float32Array(a.reduce((s, q) => s + q.length, 0)); let i = 0; for (const q of a) { b.set(q, i); i += q.length; } return b; }, g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(ula(p), 3)); g.setAttribute('normal', new THREE.BufferAttribute(ula(n), 3)); g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(c), 3)); return g;
}
export const bor = q => new THREE.MeshLambertMaterial({ vertexColors: true, ...q });
const TERI = '#c98e62', CH = '#4a2f1e', OL = '#e0ad3c', QO = '#1d1512';
// Oq joylar otning yoki chavandozning rangiga bo'yaladi. Old tomoni +x.
export const QISM = {
  tan: yig([[Sf(1, 12, 9), '#fff', 0, 1.36, 0, 0, 0, 0, .92, .43, .4], [Sf(.46, 10, 8), '#fff', .6, 1.4, 0, 0, 0, 0, 1, 1.05, .86], [Sf(.5, 10, 8), '#fff', -.62, 1.43, 0, 0, 0, 0, 1, .98, .88], [C(.2, .36, .5, 8), '#fff', .84, 1.66, 0, 0, 0, -.7]]),
  boyin: yig([[C(.15, .27, .82, 8), '#fff', .2, .34, 0, 0, 0, -.5, 1, 1, .8], [Sf(.19, 9, 7), '#fff', .42, .72, 0, 0, 0, 0, 1.15, 1, .8], [C(.1, .17, .52, 8), '#fff', .66, .57, 0, 0, 0, .98, 1, 1, .85], [Sf(.115, 8, 6), '#c9b8ac', .86, .43], [K(.055, .19, 4), '#fff', .38, .95, .085, 0, 0, .1], [K(.055, .19, 4), '#fff', .38, .95, -.085, 0, 0, .1], [Sf(.034, 5, 4), QO, .55, .75, .135], [Sf(.034, 5, 4), QO, .55, .75, -.135], [Q(.035, .3, .3), '#9b1b34', .7, .56, 0, 0, 0, -.6], [Q(.42, .035, .31), '#9b1b34', .56, .64, 0, 0, 0, -.62], [Sf(.045, 5, 4), OL, .7, .5, .15], [Sf(.045, 5, 4), OL, .7, .5, -.15]]),
  yol: yig([...[0, 1, 2, 3, 4].map(i => [Q(.2, .3, .07), '#fff', -.08 + i * .1, .32 + i * .15, 0, 0, 0, -.5]), [Q(.2, .12, .09), '#fff', .47, .9, 0, 0, 0, -.5]]),
  dum: yig([[C(.07, .13, .5, 6), '#fff', -.12, -.18, 0, 0, 0, -.5], [K(.14, .75, 6), '#fff', -.3, -.66, 0, 0, 0, 2.9]]),
  son: yig([[C(.17, .1, .62, 7), '#fff', 0, -.27]]), oyoq: yig([[C(.085, .06, .52, 6), '#fff', 0, -.25], [Q(.15, .13, .14), QO, .02, -.55]]),
  egar: yig([[Q(.92, .5, .86), '#fff', -.04, 1.5, 0], [Q(.92, .07, .88), OL, -.04, 1.26], [Q(.62, .12, .56), CH, -.04, 1.78], [Q(.1, .24, .34), CH, .28, 1.86, 0, 0, 0, -.2], [Q(.1, .2, .46), CH, -.36, 1.86, 0, 0, 0, .25], [C(.42, .42, .08, 12, true), '#9b1b34', .52, 1.36, 0, 0, 0, H, 1.1, 1, 1]]),
  gavda: yig([[C(.2, .27, .56, 9), '#fff', 0, .32], [C(.28, .33, .2, 9), '#e6e6e6', 0, .02], [C(.285, .285, .1, 9), '#c8372d', 0, .12], [Q(.05, .5, .1), '#f3ead6', .225, .34, 0, 0, 0, .13], [Sf(.18, 10, 8), TERI, 0, .8], [Q(.05, .05, .035), QO, .16, .84, .07], [Q(.05, .05, .035), QO, .16, .84, -.07], [Q(.05, .035, .16), QO, .175, .755]]),
  telpak: yig([[C(.23, .25, .2, 10), '#3a2a20', 0, .98], [Sf(.2, 9, 6), '#fff', 0, 1.06, 0, 0, 0, 0, 1, .6, 1]]),
  qol: yig([[C(.08, .1, .34, 6), '#fff', 0, -.15], [C(.06, .075, .3, 6), '#fff', .08, -.4, 0, 0, 0, .4], [Sf(.075, 6, 5), TERI, .15, -.55]]), tizza: yig([[C(.12, .1, .5, 6), '#5b4a3a', .14, -.2, 0, 0, 0, .7], [C(.085, .08, .46, 6), QO, .24, -.56, 0, 0, 0, -.15], [Q(.27, .1, .13), QO, .33, -.8]]),
  qamchi: yig([[C(.022, .028, .42, 5), CH, .1, 0, 0, 0, 0, H], [C(.012, .02, .5, 4), QO, .5, -.1, 0, 0, 0, 1.1]]),
};
export const ULOQ = yig([[Sf(.34, 9, 7), '#6d5a49', 0, 0, 0, 0, 0, 0, 1.6, .85, .95], ...[[.4, .16], [.4, -.16], [-.4, .16], [-.4, -.16]].map(([x, z]) => [C(.09, .06, .46, 6), '#54443a', x, -.24, z]), ...[-.32, 0, .32].map((x, i) => [Sf(.2, 7, 5), i % 2 ? '#7d6957' : '#5f4d3f', x, .2, (i - 1) * .08]), [C(.12, .12, .1, 8), '#c8372d', .5, 0, 0, 0, 0, H]]);
export const ODAM = yig([[C(.17, .34, 1.1, 6, true), '#fff', 0, .62], [C(.28, .28, .09, 6, true), '#d8c08a', 0, .75], [C(.07, .07, .5, 4, true), '#fff', .02, 1.1, .3, -.6], [C(.07, .07, .5, 4, true), '#fff', .02, 1.1, -.3, .6]]), BOSHI = yig([[Sf(.17, 6, 4), TERI, 0, 1.36], [C(.13, .18, .13, 6), '#20302c', 0, 1.51]]);
export function daraxt(f) {
  const q = [[C(.12, .24, 2.2, 6), '#5d4636', 0, 1.1], [C(.05, .1, 1.3, 5), '#5d4636', .4, 2.3, 0, 0, 0, -.7], [C(.05, .1, 1.3, 5), '#5d4636', -.4, 2.3, .1, 0, 0, .7]], r = { bahor: ['#f2b6c6', '#f8d3dc', '#e99db4'], soy: ['#5f9a4a', '#74ad58', '#4d8640'], kuz: ['#d98a2b', '#c9602a', '#e3aa3a'] }[f];
  if (r) for (const [i, [x, y, z, s]] of [[0, 3.1, 0, 1.05], [.85, 2.75, .2, .8], [-.85, 2.8, -.1, .82], [.1, 2.8, .8, .75], [-.1, 2.8, -.8, .75]].entries()) q.push([new THREE.IcosahedronGeometry(s, 1), r[i % 3], x, y, z]); else q.push([C(.04, .08, 1.4, 5), '#5d4636', 0, 2.7], [K(.3, .16), '#fff', .75, 2.8], [K(.3, .16), '#fff', -.75, 2.8]); return yig(q);
}
export function otov(q, x, z) {
  const N = '#efe6d2'; q.push([C(2.5, 2.55, 1.8, 18), N, x, .9, z], [C(2.58, 2.58, .34, 18, true), '#9b1b2c', x, 1.62, z], [C(.5, 2.7, 1.7, 18), '#e4d8bd', x, 2.64, z], [C(.5, .5, .2, 12), '#7a3b22', x, 3.55, z], [Q(1.1, 1.6, .2), '#2f5d8a', x, .8, z + 2.5], [Q(1.35, .16, .24), OL, x, 1.65, z + 2.52]);
  for (let i = 0; i < 6; i++) { const a = i * T / 6 + .5; q.push([Q(.08, 1.95, .05), '#a3283a', x + Math.cos(a) * 1.62, 2.66, z + Math.sin(a) * 1.62, 0, -a, .92]); }
}
export function garam(q, x, z, r) { q.push([C(r * .8, r, r * .8, 12), '#d5ad4b', x, r * .4, z], [Sf(r * .84, 12, 6), '#dfbb5d', x, r * .8, z, 0, 0, 0, 1, .75, 1], [C(.05, .05, .9, 5), '#6b4527', x, r * 1.6, z]); }
