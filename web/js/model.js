// ───────────── MODEL: Blender'da tayyorlangan haykallarni o'qiydi ─────────────
// Ot va chavandoz bitta suyakli model. Teri rasmining shaffoflik kanali "bu joy ot yoki to'n rangiga qancha bo'yalsin" degani.
import * as THREE from 'three';
const url = f => new URL('../model/' + f, import.meta.url), [bosh, blob, teri] = await Promise.all([fetch(url('model.json')).then(r => r.json()), fetch(url('model.bin')).then(r => r.arrayBuffer()), new THREE.TextureLoader().loadAsync(url('teri.png').href)]);
teri.flipY = false; teri.colorSpace = THREE.SRGBColorSpace; teri.anisotropy = 4;
const TUR = { P: [Float32Array, 3], N: [Int8Array, 3, true], U: [Float32Array, 2], J: [Uint8Array, 4], G: [Uint8Array, 4, true], R: [Uint8Array, 1], C: [Uint8Array, 3, true] }, NOM = { P: 'position', N: 'normal', U: 'uv', J: 'skinIndex', G: 'skinWeight', R: 'qism', C: 'color' };
export function shakl(nom) {
  const q = bosh.qism[nom], g = new THREE.BufferGeometry(); for (const [k, [T, n, norm]] of Object.entries(TUR)) if (q[k]) g.setAttribute(NOM[k], new THREE.BufferAttribute(new T(blob, q[k][0], q[k][1]), n, !!norm));
  g.setIndex(new THREE.BufferAttribute(new Uint16Array(blob, q.F[0], q.F[1]), 1)); g.setDrawRange(0, q.asosiy); g.userData = { asosiy: q.asosiy, orta: q.orta, jami: q.F[1] }; return g;
}
function material(rang, urildi) {
  const m = new THREE.MeshLambertMaterial({ map: teri }); m.onBeforeCompile = s => {
    s.uniforms.rang = { value: rang }; s.uniforms.urildi = urildi;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float qism; uniform vec3 rang[5]; varying vec4 vT;').replace('#include <begin_vertex>', '#include <begin_vertex>\nint qi = int(qism + .5); vT = vec4(rang[qi], qi == 1 ? .55 : qi == 3 ? .4 : .1);');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec4 vT; uniform float urildi;')
      .replace('#include <map_fragment>', 'vec4 tr = texture2D(map, vMapUv); float bo = clamp(tr.a * 2. - 1., 0., 1.); diffuseColor.rgb *= tr.rgb * mix(vec3(1.), vT.rgb, bo);')
      .replace('#include <opaque_fragment>', '#if NUM_DIR_LIGHTS > 0\nvec3 yarim = normalize(directionalLights[0].direction + normalize(vViewPosition)); outgoingLight += reflectedLight.directDiffuse * pow(max(dot(normalize(normal), yarim), 0.), 18.) * vT.a * 2.2 + reflectedLight.directDiffuse.ggg * pow(max(dot(normalize(normal), yarim), 0.), 40.) * vT.a * .5;\n#endif\noutgoingLight = mix(outgoingLight, vec3(1.), urildi * .13);\n#include <opaque_fragment>');
  }; m.customProgramCacheKey = () => 'chavandoz'; return m;
}
const G = shakl('chavandoz'), { asosiy, orta, jami } = G.userData; let yaqin = true;
// Yaqindan to'liq model, o'yin paytida yengilrog'i chiziladi
export const batafsil = b => { yaqin = b; oraliq(); }; const oraliq = () => yaqin ? G.setDrawRange(0, asosiy) : G.setDrawRange(asosiy, orta - asosiy); oraliq();
export function chavandozYasa(sahna) {
  const rang = [0, 1, 2, 3, 4].map(() => new THREE.Color('#fff')), urildi = { value: 0 }, m = new THREE.SkinnedMesh(G, material(rang, urildi)), s = {}, suyaklar = bosh.suyak.map(([nom, ota, x, y, z]) => { const b = new THREE.Bone(); b.name = nom; b.userData.joy = [x, y, z]; s[nom] = b; return b; });
  bosh.suyak.forEach(([, ota, x, y, z], i) => { const b = suyaklar[i]; if (ota < 0) { b.position.set(x, y, z); m.add(b); } else { const o = suyaklar[ota]; b.position.set(x - o.userData.joy[0], y - o.userData.joy[1], z - o.userData.joy[2]); o.add(b); } b.userData.asl = b.position.clone(); });
  m.updateMatrixWorld(true); m.bind(new THREE.Skeleton(suyaklar)); m.boundingSphere = new THREE.Sphere(new THREE.Vector3(.2, 1.3, 0), 1.9); m.castShadow = true; m.scale.setScalar(1.42);
  // Soyaga juda yengil nusxa chiziladi: ko'zga bilinmaydi, video karta esa dam oladi
  m.onBeforeShadow = () => G.setDrawRange(orta, jami - orta); m.onAfterShadow = oraliq; sahna.add(m); return { m, s, rang, urildi };
}
export const uloqYasa = () => { const m = new THREE.Mesh(shakl('uloq'), new THREE.MeshLambertMaterial({ map: teri })); m.castShadow = true; return m; };
