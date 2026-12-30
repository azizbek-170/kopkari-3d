"""Haykal -> yengil model -> UV -> rasm (rang + soya) -> suyak og'irliklari -> fayl."""
import sys, os, json, time, zlib, struct, numpy as np, bpy, bmesh
from sdf import Haykal, fbm, shovqin
import ot_shakl as O, odam_shakl as D
T0 = time.time(); log = lambda *a: print(round(time.time()-T0, 1), *a, flush=True)
def sm(a, b, x): t = np.clip((x-a)/(b-a), 0, 1); return t*t*(3-2*t)
def lerp(a, b, t): return a+(b-a)*(t[..., None] if np.ndim(t) else t)
rgb = lambda h: np.array([int(h[i:i+2], 16)/255 for i in (1, 3, 5)])
def ol(H, P):                                                                    # maydondan qiymat olish (z simmetrik)
    P = np.array(P, np.float32); P[:, 2] = abs(P[:, 2]) if abs(H.lo[2]) < 1e-6 else P[:, 2]; g = (P-H.lo)/H.h; i = np.clip(np.floor(g).astype(int), 0, np.array(H.n)-2); t = np.clip(g-i, 0, 1); r = 0
    for a in (0, 1):
        for b in (0, 1):
            for c in (0, 1): r = r+H.f[i[:, 0]+a, i[:, 1]+b, i[:, 2]+c]*np.where(a, t[:, 0], 1-t[:, 0])*np.where(b, t[:, 1], 1-t[:, 1])*np.where(c, t[:, 2], 1-t[:, 2])
    return r
def grad(H, P, e=.012):
    N = np.stack([ol(H, P+d)-ol(H, P-d) for d in np.eye(3)*e], 1); return N/np.maximum(np.linalg.norm(N, axis=1), 1e-9)[:, None]
def soya(Hs, P, N):                                                               # burchaklardagi yumshoq soya
    r = 0
    for e, w in ((.012, 1.), (.03, .8), (.06, .6)): r = r+w*np.clip(e-np.min([ol(H, P+N*e) for H in Hs], 0), 0, e)/e
    return np.clip(1-r*.42, .25, 1)
def kam(V, F, n, sil=4):                                                          # Blender: silliqlash va soddalashtirish
    me = bpy.data.meshes.new('m'); me.from_pydata(V.tolist(), [], F.tolist()); o = bpy.data.objects.new('m', me); bpy.context.scene.collection.objects.link(o); bpy.context.view_layer.objects.active = o
    if sil: m = o.modifiers.new('s', 'SMOOTH'); m.iterations = sil; m.factor = .4
    m = o.modifiers.new('d', 'DECIMATE'); m.ratio = min(1, n/(len(F)*2)); m.use_collapse_triangulate = True; d = o.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh(); d.calc_loop_triangles()
    v = np.empty(len(d.vertices)*3, np.float32); d.vertices.foreach_get('co', v); f = np.empty(len(d.loop_triangles)*3, np.int32); d.loop_triangles.foreach_get('vertices', f); bpy.data.objects.remove(o); return v.reshape(-1, 3), f.reshape(-1, 3)
def uv(V, F):
    me = bpy.data.meshes.new('u'); me.from_pydata(V.tolist(), [], F.tolist()); o = bpy.data.objects.new('u', me); bpy.context.scene.collection.objects.link(o); bpy.context.view_layer.objects.active = o; o.select_set(True)
    bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.smart_project(angle_limit=1.15, island_margin=.008); bpy.ops.object.mode_set(mode='OBJECT')
    u = np.empty(len(me.loops)*2, np.float32); me.uv_layers.active.data.foreach_get('uv', u); l = np.empty(len(me.loops), np.int32); me.loops.foreach_get('vertex_index', l); bpy.data.objects.remove(o); return u.reshape(-1, 3, 2), l.reshape(-1, 3)
W = 1024; rasm = np.zeros((W, W, 4), np.float32); tola = np.zeros((W, W), bool); Q = dict(P=[], N=[], U=[], J=[], G=[], R=[], F=[]); jami = [0]; past = []; orta = []
BON = {}; NOM = []
def suyak(d, sil=0., ota=None):
    for k, (o, a, b) in d.items(): NOM.append(k); BON[k] = (o or ota, np.array(a, float)+(0, sil, 0), np.array(b, float)+(0, sil, 0))
QAL = {'bel': .33, 'kok': .33, 'boy1': .24, 'boy2': .17, 'bosh': .13, 'dum1': .06, 'dum2': .06, 'dum3': .06, 'oy1': .15, 'oy2': .085, 'oy3': .045, 'oy4': .05, 'or1': .19, 'or2': .1, 'or3': .045, 'or4': .05, 'tos': .2, 'kok2': .19, 'bosh2': .1, 'qo1': .08, 'qo2': .06, 'qo3': .05}
def ogir(P, nomlar):
    D_ = []
    for k in nomlar:
        _, a, b = BON[k]; d = b-a; t = np.clip((P-a)@d/(d@d), 0, 1); r = np.linalg.norm(P-a-t[:, None]*d, axis=1)/QAL.get(k, QAL.get(k[:-1], .1)); r = np.where((k[-1] == 'O') & (P[:, 2] < -.005) | (k[-1] == 'C') & (P[:, 2] > .005) & (len(k) == 4), 99, r); D_.append((r+.08)**-5.)
    w = np.array(D_).T; i = np.argsort(-w, 1)[:, :4]; g = np.take_along_axis(w, i, 1)
    if g.shape[1] < 4: z = 4-g.shape[1]; i = np.pad(i, ((0, 0), (0, z))); g = np.pad(g, ((0, 0), (0, z)))
    g /= g.sum(1, keepdims=True); return np.array([NOM.index(k) for k in nomlar])[i], g
def qosh(P, N, U, J, G, R, F): 
    n = len(P); Q['P'].append(P); Q['N'].append(N); Q['U'].append(U); Q['J'].append(J); Q['G'].append(G); Q['R'].append(np.full(n, R)); Q['F'].append(F+jami[0]); jami[0] += n
def bosma(P3, N3, U3, joy, rangla):                                               # uchburchaklarni rasmga bo'yash
    x0, y0, w, h = joy; px = U3*[w-4, h-4]+[x0+2, y0+2]; X, Y, PP, NN = [], [], [], []
    for t in range(len(px)):
        a, b, c = px[t]; lo = np.maximum(np.floor(px[t].min(0)-1), [x0, y0]).astype(int); hi = np.minimum(np.ceil(px[t].max(0)+1), [x0+w-1, y0+h-1]).astype(int); d = (b[0]-a[0])*(c[1]-a[1])-(c[0]-a[0])*(b[1]-a[1])
        if abs(d) < 1e-9: continue
        yy, xx = np.mgrid[lo[1]:hi[1]+1, lo[0]:hi[0]+1]; qx, qy = xx+.5-a[0], yy+.5-a[1]; v = (qx*(c[1]-a[1])-(c[0]-a[0])*qy)/d; z = ((b[0]-a[0])*qy-qx*(b[1]-a[1]))/d; m = (v > -.0)*(z > -.0)*(v+z < 1.0) > 0; e = 1.1/max(1e-3, np.sqrt(abs(d))); m = (v > -e)*(z > -e)*(v+z < 1+e) > 0
        v, z = v[m], z[m]; k = 1-v-z; X.append(xx[m]); Y.append(yy[m]); PP.append(k[:, None]*P3[t, 0]+v[:, None]*P3[t, 1]+z[:, None]*P3[t, 2]); NN.append(k[:, None]*N3[t, 0]+v[:, None]*N3[t, 1]+z[:, None]*N3[t, 2])
    X, Y, PP, NN = map(np.concatenate, (X, Y, PP, NN)); NN /= np.maximum(np.linalg.norm(NN, axis=1), 1e-9)[:, None]; C = np.concatenate([rangla(PP[i:i+200000], NN[i:i+200000]) for i in range(0, len(PP), 200000)]); rasm[Y, X] = C; tola[Y, X] = True
def qism(nom, H, n, joy, rangla, bon, R, sil=(0, 0, 0), kes=None, soya_n=0, silliq=4):
    V, F = H.tur(); F = F[:, ::1]; v, f = kam(V, F, n, silliq)
    if kes is not None: m = kes(v[f].mean(1)); f = f[m]
    u, l = uv(v, f); N = grad(H, v); kal = np.concatenate([l.reshape(-1, 1), np.round(u.reshape(-1, 2)*8192)], 1); _, bi, inv = np.unique(kal, axis=0, return_index=True, return_inverse=True); vi = l.reshape(-1)[bi]; P = v[vi]; U = u.reshape(-1, 2)[bi]; x0, y0, w, h = joy
    s = np.array(sil, np.float32); bosma(v[l], N[l], u, joy, rangla); J, G = ogir(P+s, bon); qosh(P+s, N[vi], (U*[w-4, h-4]+[x0+2, y0+2])/W, J, G, R, inv.reshape(-1, 3)); log(nom, len(f), 'uchburchak', len(P), 'nuqta'); orta.append((*yengil(P+s, N[vi], (U*[w-4, h-4]+[x0+2, y0+2])/W, J, G, inv.reshape(-1, 3), .42), R))
    if soya_n: v, f = kam(V, F, soya_n, 2); J, G = ogir(v+s, bon); past.append((v+s, grad(H, v), J, G, R, f))
def yengil(P, N, U, J, G, F, k):                                                    # tayyor modelni UV bilan birga soddalashtirish
    q = np.round(P, 5); _, a, b = np.unique(q, axis=0, return_index=True, return_inverse=True); b = b.reshape(-1); V = P[a]; f = b[F]; ok = (f[:, 0] != f[:, 1]) & (f[:, 1] != f[:, 2]) & (f[:, 0] != f[:, 2]); f, F = f[ok], F[ok]
    me = bpy.data.meshes.new('y'); me.from_pydata(V.tolist(), [], f.tolist()); l = np.empty(len(me.loops), np.int32); me.loops.foreach_get('vertex_index', l); assert (l == f.reshape(-1)).all(); u = me.uv_layers.new(); u.data.foreach_set('uv', U[F.reshape(-1)].astype(np.float32).ravel()); o = bpy.data.objects.new('y', me); bpy.context.scene.collection.objects.link(o); m = o.modifiers.new('d', 'DECIMATE'); m.ratio = k; m.use_collapse_triangulate = True
    d = o.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh(); d.calc_loop_triangles(); v = np.empty(len(d.vertices)*3, np.float32); d.vertices.foreach_get('co', v); v = v.reshape(-1, 3); L = np.empty(len(d.loop_triangles)*3, np.int32); d.loop_triangles.foreach_get('loops', L); li = np.empty(len(d.loops), np.int32); d.loops.foreach_get('vertex_index', li); uu = np.empty(len(d.loops)*2, np.float32); d.uv_layers.active.data.foreach_get('uv', uu); uu = uu.reshape(-1, 2)[L]; vi = li[L]; bpy.data.objects.remove(o)
    kal = np.concatenate([vi[:, None], np.round(uu*4096)], 1); _, bi, inv = np.unique(kal, axis=0, return_index=True, return_inverse=True); p = v[vi[bi]]; yaq = np.concatenate([np.argmin(((p[i:i+400, None]-P[None])**2).sum(2), 1) for i in range(0, len(p), 400)]); return p, N[yaq], uu[bi], J[yaq], G[yaq], inv.reshape(-1, 3)
def tasma(P, eni, N, joy, R, bon=None, JG=None):                                  # tor tasma: yol, dum tolalari, jilov
    n = len(P); x0, y0, w, h = joy; v = np.concatenate([P-eni, P+eni]); t = np.linspace(.02, .98, n); U = np.concatenate([np.stack([np.full(n, .05), t], 1), np.stack([np.full(n, .95), t], 1)])*[w, h]+[x0, y0]; J, G = ogir(v, bon) if JG is None else JG; i = np.arange(n-1); f = np.concatenate([np.stack([i, i+n, i+1], 1), np.stack([i+n, i+n+1, i+1], 1)]); NN = np.concatenate([N, N]); qosh(v, NN, U/W, J, G, R, np.concatenate([f, f[:, ::-1]]))
    if n > 4: q = np.arange(0, n, 2) if n % 2 else np.append(np.arange(0, n, 2), n-1); q = np.concatenate([q, q+n]); m = len(q)//2; i = np.arange(m-1); f = np.concatenate([np.stack([i, i+m, i+1], 1), np.stack([i+m, i+m+1, i+1], 1)]); orta.append((v[q], NN[q], (U/W)[q], J[q], G[q], np.concatenate([f, f[:, ::-1]]), R))
def yoz(nom, A):                                                                  # PNG
    A = np.clip(A*255+.5, 0, 255).astype(np.uint8); h, w, k = A.shape; r = b''.join(b'\0'+A[y].tobytes() for y in range(h)); c = lambda t, d: struct.pack('>I', len(d))+t+d+struct.pack('>I', zlib.crc32(t+d)); open(nom, 'wb').write(b'\x89PNG\r\n\x1a\n'+c(b'IHDR', struct.pack('>IIBBBBB', w, h, 8, {3: 2, 4: 6}[k], 0, 0, 0))+c(b'IDAT', zlib.compress(r, 9))+c(b'IEND', b''))
def chiz(P, a, b, r):                                                              # kesma atrofidagi chiziq
    a, b = np.array(a, float), np.array(b, float); d = b-a; t = np.clip((P-a)@d/(d@d), 0, 1); return np.linalg.norm(P-a-t[:, None]*d, axis=1) < r
TERI, CHARM, OLTIN = rgb('#c4906a'), rgb('#4a2c1a'), rgb('#c89b3c')
chiqar = lambda C, bo, ao: np.concatenate([np.clip(C*ao[:, None], 0, 1), (.5+.5*np.clip(bo, 0, 1))[:, None]], 1)   # oxirgi kanal: qancha bo'yaladi

bpy.ops.wm.read_factory_settings(use_empty=True); suyak(O.SUYAK); EG = 1.6
suyak({k+('2' if k in ('kok', 'bosh') else ''): ({'kok': 'kok2', 'bosh': 'bosh2'}.get(o, o), a, b) for k, (o, a, b) in D.SUYAK.items()}, EG, 'bel')
hot = O.ot(.0095); log('ot haykali'); hA, hB, hT, hK = D.chavandoz(.009); log('chavandoz haykali')
def ot_rang(P, N):
    x, y, z = P.T; ao = soya([hot], P, N); az = abs(z); g = .80+.10*fbm(P, 5, 3)+.05*fbm(P*[1, .35, 1], 90, 2, 5); g += .05*np.clip(shovqin(P, 9, 3), 0, 1)*(y > .95)
    oyoq = sm(.95, .55, y); g *= 1-.62*oyoq; tum = sm(1.42, 1.62, x)*sm(1.95, 1.6, y); g *= 1-.6*tum; g *= .9+.1*sm(-1, .6, N[:, 1]); g *= 1-.3*sm(.15, .0, y-.0)
    C = np.repeat(g[:, None], 3, 1)*[1.02, 1, .97]; bo = np.ones(len(P)); yulduz = (np.hypot((x-1.40)*.62+(y-1.90)*.78, z*1.0) < .034+.012*shovqin(P, 60)) & (N[:, 1] > .25); C[yulduz] = [.93, .9, .86]; bo[yulduz] = 0
    pay = (y < .30+.02*shovqin(P, 30)) & (x < 0) & (z > 0); C[pay] = np.repeat((.86+.06*shovqin(P[pay], 40))[:, None], 3, 1); bo[pay] = 0
    tu = y < .098; C[tu] = np.array([.20, .18, .17])*(.85+.25*shovqin(P[tu]*[.2, 1, .2], 90))[:, None]; bo[tu] = np.where(pay[tu], .3, 1)
    k = np.array([1.337, 1.858, .082]); r = np.linalg.norm(np.stack([x, y, az], 1)-k, axis=1); q = r < .040; C[q] *= .35; q = r < .027; C[q] = [.05, .04, .04]; q = np.linalg.norm(np.stack([x, y, az], 1)-k-[.006, .012, .0], axis=1) < .0085; q &= r < .03; C[q] = [.85, .88, .92]; bo[q] = 0
    q = np.linalg.norm(np.stack([x, y, az], 1)-[1.687, 1.557, .05], axis=1) < .02; C[q] = [.10, .08, .08]; q = (chiz(np.stack([x, y, az*.2], 1), (1.68, 1.503, 0), (1.575, 1.537, 0), .0055)); C[q] = [.12, .1, .1]
    q = (az > .02) & (az < .1) & (abs(y-2.12) < .06) & (N[:, 0] > .35) & (y > 2.05); C[q] *= .45
    Z = np.stack([x, y, az], 1); yu = np.zeros(len(P), bool)                                     # yugan: tasmalar terining o'ziga chiziladi
    for a, b in [((1.215, 2.0), (1.20, 1.72)), ((1.545, 1.72), (1.475, 1.535)), ((1.21, 1.86), (1.50, 1.62))]: a, b = np.array(a), np.array(b); d = b-a; t = ((x-a[0])*d[0]+(y-a[1])*d[1])/(d@d); yu |= (abs((x-a[0])*d[1]-(y-a[1])*d[0])/np.linalg.norm(d) < .0125) & (t > -.4) & (t < 1.25) & (x > 1.1) & ((t < 1.02) | (az < .08))
    yu &= (y < 2.03) & (r > .035); C[yu] = [.24, .17, .14]; bo[yu] = np.where(yulduz[yu], 0, 1)
    for p in ((1.51, 1.61, .055), (1.213, 1.86, .1)): q = np.linalg.norm((Z-p)*[1, 1, .3], axis=1) < .021; C[q] = OLTIN; bo[q] = 0
    q = abs(x-.36-.05*np.sin(y*3)) < .022; q &= (y < 1.42); C[q] = [.26, .18, .14]; q = (abs(y-1.30-.18*(x-.4)) < .02) & (x > .3) & (x < .9); C[q] = [.26, .18, .14]; ao = np.where((x > -.5) & (x < .3) & (y > .98), ao*.8, ao); return chiqar(C, bo, ao)
OTB = list(O.SUYAK); qism('ot', hot, 3000, (0, 0, 640, 640), ot_rang, OTB, 1, soya_n=620)
# Egar ostidagi gilam: ot tanasining o'zidan "qalinroq" qatlam olinadi, shuning uchun jips yotadi
def chopar(h=.011):
    H = Haykal((-.62, .9, 0), (.42, 1.62, .46), h); X, Y, Z = np.meshgrid(*H.ax, indexing='ij'); P = np.stack([X, Y, Z], -1).reshape(-1, 3); f = ol(hot, P).reshape(X.shape)-.022; b = np.maximum.reduce([X-.24, -.46-X, 1.05-Y+.12*np.maximum(0, X)]); H.f = np.maximum(f, b).astype(np.float32); return H
hch = chopar()
def chopar_r(P, N):
    x, y, z = P.T; ao = soya([hch], P, N); C = np.repeat((.78+.06*fbm(P, 70, 2))[:, None], 3, 1); bo = np.ones(len(P)); e = np.minimum.reduce([x+.46, .24-x, np.where(y < 1.35, y-1.05-.12*np.maximum(0, x)*-1, 9)]); romb = (abs((x*11) % 1-.5)+abs((y*11) % 1-.5)); C[romb < .22] = rgb('#f0e2c0'); bo[romb < .22] = 0; C[(romb > .30) & (romb < .37)] *= .45
    q = e < .075; C[q] = rgb('#7c1f2a'); bo[q] = 0; q = (e < .06) & (e > .045) | (e < .012); C[q] = OLTIN; bo[q] = 0; q &= False; k = (e > .015) & (e < .042) & (np.sin((x+y)*120) > .2); C[k] = rgb('#e9d9b4'); return chiqar(C, bo, ao)
qism('gilam', hch, 420, (640, 0, 384, 300), chopar_r, ['bel', 'kok'], 2, kes=lambda c: ol(hot, c) > .008)
def egar(h=.009):
    H = Haykal((-.5, 1.42, 0), (.36, 1.95, .36), h); q = H.q; q((-.2, 1.555, 0), (.1, 1.55, 0), .105, .1, k=.05, sz=.62, sx=.9); q((-.24, 1.60, .05), (-.30, 1.70, .02), .06, .035, k=.05, sz=.55); q((.15, 1.58, 0), (.21, 1.71, 0), .045, .026, k=.04, sz=.6); q((.21, 1.73, 0), (.215, 1.745, 0), .036, k=.015); q((-.08, 1.54, .16), (-.0, 1.38, .3), .05, .04, k=.05); return H
heg = egar()
def egar_r(P, N): x, y, z = P.T; C = CHARM*(1.15+.25*fbm(P, 25, 3))[:, None]; q = (N[:, 1] < .5) & (y > 1.64); C[q] = OLTIN*(.8+.2*np.sin(P[q]@[90, 90, 60]))[:, None]; return chiqar(C, np.zeros(len(P)), soya([heg], P, N))
qism('egar', heg, 420, (640, 300, 192, 160), egar_r, ['bel'], 0)
def teri_r(P, N, dy=0., etik=True):
    x, y, z = P.T; az = abs(z); y = y-dy; Z = np.stack([x, y, az], 1); C = TERI*(1+.08*fbm(P, 30, 3))[:, None]; C = lerp(C, C*[1.12, .82, .78], sm(.05, .02, np.linalg.norm(Z-[.055, .70, .055], axis=1))*.6)
    b = y > .55; q = b & (np.linalg.norm(Z-[.082, .737, .034], axis=1) < .0165); C[q] = [.9, .87, .82]; q = b & (np.linalg.norm(Z-[.088, .737, .033], axis=1) < .0085); C[q] = [.08, .05, .03]; q = b & chiz(Z, (.095, .757, .015), (.07, .757, .055), .0065); C[q] = [.07, .05, .04]
    q = b & (chiz(Z, (.108, .678, .0), (.088, .669, .030), .0075) | chiz(Z, (.09, .628, 0), (.07, .622, .02), .013)); C[q] = [.1, .07, .05]; q = b & chiz(Z, (.105, .661, 0), (.09, .661, .02), .006); C[q] = [.55, .27, .22]; soch = b & (y > .715) & (x < .02) | b & (x < -.055) & (y > .64); C[soch] = [.09, .07, .06]
    if etik: sh = (y < .1) & (x < .245+.1*(y < -.05)) & ((y < -.03) | (az < .2)) ; C[sh] = rgb('#5d5346')*(1+.12*fbm(P[sh], 40, 2))[:, None]; e = y < -.24; C[e] = rgb('#2a1a12')*(1.2+.5*fbm(P[e], 25, 3))[:, None]; e = abs(y+.25) < .012; C[e] = OLTIN*.8
    return C
A_r = lambda P, N: chiqar(teri_r(P, N), np.zeros(len(P)), soya([hA, hB], P, N))
OD = ['tos', 'kok2', 'bosh2'] + [a+b for b in 'OC' for a in ('qo1', 'qo2', 'qo3')]
def bogla(P):  # oyoqlar otga, qo'llar yelkaga
    return None
def ton_r(P, N):
    x, y, z = P.T; az = abs(z); ao = soya([hB, hK], P, N); g = .82+.07*fbm(P, 18, 3)+.04*fbm(P, 120, 1); bo = np.ones(len(P)); C = np.repeat(g[:, None], 3, 1); Z = np.stack([x, y, az], 1); a, b, c = np.array([0, .44, .165]), np.array([-.03, .22, .255]), np.array([.27, .16, .285]); d1 = b-a; t1 = np.clip((Z-a)@d1/(d1@d1), 0, 1); d2 = c-b; t2 = np.clip((Z-b)@d2/(d2@d2), 0, 1); r1 = np.linalg.norm(Z-a-t1[:, None]*d1, axis=1); r2 = np.linalg.norm(Z-b-t2[:, None]*d2, axis=1); yeng = np.minimum(r1, r2) < .085
    s = np.where(yeng, np.where(r2 < r1, np.arctan2(Z[:, 1]-.19, az-.27), np.arctan2(x+.015, az-.21))*2.2, np.arctan2(az, x+.02)*5.2); f = s % 1; C[(f < .10)] = rgb('#efe3c8'); bo[f < .10] = 0; q = (f > .16) & (f < .24) | (f > .86) & (f < .94); C[q] *= .42; q = (f > .5) & (f < .56); C[q] = OLTIN; bo[q] = 0
    q = yeng & (x > .235) & (r2 < .09); C[q] = rgb('#7c1f2a'); bo[q] = 0; q = yeng & (x > .24) & (x < .25); C[q] = OLTIN; q = ~yeng & (az < .022) & (x > 0); C[q] = rgb('#2c1c1c'); bo[q] = 0; q = ~yeng & (az >= .022) & (az < .03) & (x > 0) | (y > .545); C[q] = OLTIN*.95; bo[q] = 0; q = (y < -.31); C[q] = OLTIN*.9; bo[q] = 0; return chiqar(C, bo, ao)
BO = {'tos': None}
_og = ogir
def ogir(P, nomlar):
    J, G = _og(P, nomlar)
    if nomlar is OD:
        q = P[:, 1] < EG+.05; q &= ~((P[:, 0] > .1) & (P[:, 1] > EG+.09)); J[q] = [NOM.index('bel'), 0, 0, 0]; G[q] = [1, 0, 0, 0]
    return J, G
yu = (0, EG, 0); qism('odam', hA, 1500, (0, 640, 384, 384), A_r, OD, 0, yu, soya_n=170, silliq=1); qism('ton', hB, 1050, (384, 640, 384, 384), ton_r, OD, 2, yu, soya_n=230)
def telpak_r(P, N): x, y, z = P.T; tp = sm(.93, .95, y); g = (.62+.30*fbm(P*[1, .45, 1], 75, 2)+.2*fbm(P, 30, 2)); C = np.repeat(np.clip(g, .1, 1)[:, None], 3, 1); return chiqar(C, np.ones(len(P)), soya([hT], P, N))
qism('telpak', hT, 260, (768, 640, 160, 160), telpak_r, ['bosh2'], 4, yu, soya_n=40)
def belb_r(P, N): x, y, z = P.T; C = rgb('#a3202c')*(.95+.2*np.sin(y*260+3*np.sin(np.arctan2(z, x)*3)))[:, None]; q = abs(np.sin(np.arctan2(z, x)*9)) < .16; C[q] = rgb('#e8cf8a'); return chiqar(C, np.zeros(len(P)), soya([hK], P, N))
qism('belbog', hK, 150, (928, 640, 96, 160), belb_r, ['tos', 'kok2'], 0, yu)
# Uloq (alohida model)
QO = Q; alohida = {}
def yakun():
    P, N, U, J, G, R, F = [np.concatenate(Q[k]) for k in 'PNUJGRF']; return dict(P=P.astype('<f4'), N=np.round(np.clip(N, -1, 1)*127).astype('i1'), U=U.astype('<f4'), J=J.astype('u1'), G=np.round(G*255).astype('u1'), R=R.astype('u1'), F=F.astype('<u2'))
# yol va dum
rng = np.random.default_rng(7); tolaj = (832, 300, 192, 160)
for k in range(64):
    t = k/63; i = t*2; a = [np.array([.52, 1.545]), np.array([.86, 1.80]), np.array([1.165, 2.055])]; j = min(1, int(i)); p = a[j]*(1-(i-j))+a[j+1]*(i-j); L = .30-.08*abs(t-.45)+rng.uniform(-.04, .05); tomon = 1 if k % 5 else -1; n = 5; s = np.linspace(0, 1, n); og = rng.uniform(-.05, .02); X = p[0]-.02*s+og*s-.10*s**2*(1-t); Y = p[1]+.028*np.sin(np.minimum(s*3, np.pi))-L*s**1.25; hh = np.stack([X, Y], 1)
    z = np.array([ol(hot, np.array([[x, y, q] for q in np.linspace(0, .3, 61)])) for x, y in hh]); zz = np.array([np.linspace(0, .3, 61)[np.argmax(r > .012)] for r in z]); zz = np.maximum(zz, .004)*tomon; zz[0] = 0; P = np.stack([X, Y, zz], 1); eni = np.stack([np.full(n, .045), np.full(n, .02), np.zeros(n)], 1)*np.array([1, 1.05, .95, .7, .18])[:, None]; N = np.stack([np.full(n, .1), np.linspace(.8, .15, n), np.full(n, tomon*.9)], 1); N /= np.linalg.norm(N, axis=1)[:, None]; tasma(P, eni, N, tolaj, 3, ['kok', 'boy1', 'boy2', 'bosh'])
for k in range(4): z = (k-1.5)*.022; P = np.array([[1.17, 2.06, z], [1.25, 2.04, z*1.3], [1.32, 1.97, z*1.6], [1.385, 1.885, z*1.5]]); e = np.array([[0, 0, .02]]*3+[[0, 0, .005]]); tasma(P, e, np.tile([.6, .8, 0], (4, 1)), tolaj, 3, ['bosh'])
for k in range(26):
    b = k/26*6.283+rng.uniform(-.1, .1); r = .3+.7*(k % 3)/2; n = 7; s = np.linspace(0, 1, n); L = .82+rng.uniform(-.14, .1); X = -.70-.16*np.sin(np.minimum(s*2.2, 1.57))-.02*s+np.cos(b)*r*.075*np.sin(s*3.0+.15); Y = 1.45-L*s; Z = np.sin(b)*r*.085*np.sin(s*2.9+.2); P = np.stack([X, Y, Z], 1); c = np.array([-np.sin(b), 0, np.cos(b)]); eni = c*(np.array([.025, .04, .05, .052, .045, .03, .006]))[:, None]; N = np.tile([np.cos(b)*.8-.3, .3, np.sin(b)], (n, 1)); N /= np.linalg.norm(N, axis=1)[:, None]; tasma(P, eni, N, tolaj, 3, ['dum1', 'dum2', 'dum3'])
x0, y0, w, h = tolaj; yy, xx = np.mgrid[0:h, 0:w]; g = .72+.28*fbm(np.stack([xx/w*30, yy/h*1.6, xx*0.], -1), 1, 4, 9)+.10*np.sin(xx/w*3.14); g *= .72+.35*sm(0, .5, yy/h); rasm[y0:y0+h, x0:x0+w] = np.concatenate([np.repeat(np.clip(g, .1, 1)[..., None], 3, 2), np.ones((h, w, 1))], 2); tola[y0:y0+h, x0:x0+w] = True
# jilov va qamchi
jj = (928, 800, 48, 48); rasm[800:848, 928:976] = [*CHARM*1.1, .5]; tola[800:848, 928:976] = True
for tm in (1, -1):
    a, b = np.array([1.51, 1.60, .062*tm]), np.array([.37, EG+.165, .235*tm]); n = 7; s = np.linspace(0, 1, n)[:, None]; P = a+(b-a)*s; P[:, 1] -= .07*np.sin(s[:, 0]*3.14); P[:, 2] += tm*.07*np.sin(s[:, 0]*3.14); J = np.tile([NOM.index('bosh'), NOM.index('qo3O' if tm > 0 else 'qo3C'), 0, 0], (2*n, 1)); g = np.concatenate([1-s, s], 1); G = np.concatenate([np.concatenate([g, np.zeros((n, 2))], 1)]*2); tasma(P, np.tile([0, .009, 0], (n, 1)), np.tile([0, .5, tm*.85], (n, 1)), jj, 0, JG=(J, G)); tasma(P, np.tile([0, .0, .009], (n, 1)), np.tile([0, 1., 0], (n, 1)), jj, 0, JG=(J, G))
q3 = NOM.index('qo3C'); P = np.array([[.30, .13, -.245], [.42, .20, -.26], [.56, .29, -.27], [.70, .27, -.28], [.80, .10, -.285]])+[0, EG, 0]
for e in ([0, .013, 0], [0, 0, .013]): J = np.tile([q3, 0, 0, 0], (10, 1)); G = np.tile([1., 0, 0, 0], (10, 1)); tasma(P, np.array(e)*np.array([1, 1, .8, .5, .3])[:, None], np.tile([0, .8, -.6], (5, 1)), jj, 0, JG=(J, G))
bosh_i = sum(len(f) for f in Q['F'])*3
for v, N, U_, J, G, f, R in orta: qosh(v, N, U_, J, G, R, f)
orta.clear(); orta_i = sum(len(f) for f in Q['F'])*3
for v, N, J, G, R, f in past: qosh(v, N, np.zeros((len(v), 2)), J, G, R, f)
ch = yakun(); past.clear(); log('chavandoz jami', bosh_i//3, 'uchburchak,', len(ch['F'])-bosh_i//3, 'soya uchun,', len(ch['P']), 'nuqta')
for k in Q: Q[k] = []
jami[0] = 0; hu = D.uloq(.013)
def uloq_r(P, N): g = .62+.35*fbm(P*[1, 1.6, 1], 26, 4)+.12*fbm(P, 90, 2); C = np.clip(g, .15, 1)[:, None]*rgb('#75614f'); q = P[:, 0] > .44; C[q] = rgb('#5a3526'); return chiqar(C, np.zeros(len(P)), soya([hu], P, N))
qism('uloq', hu, 620, (768, 850, 256, 174), uloq_r, ['bel'], 0); ul = yakun()
for _ in range(6):                                                                  # chok ko'rinmasligi uchun chetlarini yoyish
    b = ~tola; A = np.zeros_like(rasm); s = np.zeros((W, W))
    for d in ((0, 1), (0, -1), (1, 0), (-1, 0)): r = np.roll(tola, d, (0, 1)); A += np.roll(rasm, d, (0, 1))*r[..., None]; s += r
    q = b & (s > 0); rasm[q] = A[q]/s[q][:, None]; tola |= q
rasm[~tola] = [.4, .35, .3, .5]; CH = sys.argv[1]; os.makedirs(CH, exist_ok=True); yoz(CH+'/teri.png', rasm)
bosh = {'suyak': [[k, NOM.index(BON[k][0]) if BON[k][0] else -1, *[round(float(c), 4) for c in BON[k][1]]] for k in NOM], 'qism': {}}; blob = b''
def sol(nom, d, asosiy=None):
    global blob; e = {}
    for k, a in d.items(): blob += b'\0'*(-len(blob) % 4); e[k] = [len(blob), int(a.size)]; blob += a.tobytes()
    e['asosiy'] = asosiy or int(d['F'].size); bosh['qism'][nom] = e
sol('chavandoz', ch, bosh_i); bosh['qism']['chavandoz']['orta'] = orta_i; sol('uloq', ul)
for xil in range(3):
    a, b = D.turgan(xil, .013)
    for nm, H, n, r in (('bosh', a, 48, lambda P, N: teri_r(P, N, .93, False)), ('ton', b, 96, lambda P, N: np.where(((np.arctan2(abs(P[:, 2]), P[:, 0])*3.2 % 1) < .16)[:, None], .62, .9)*np.ones((1, 3)))):
        V, F = H.tur(); v, f = kam(V, F, n, 2); N = grad(H, v); C = r(v, N)*soya([a, b], v, N)[:, None]*(.72+.28*sm(0, .9, v[:, 1]))[:, None]
        if nm == 'bosh': C[(v[:, 1] < .3)] = rgb('#2a1a12'); C[v[:, 1] > 1.70] = [.08, .07, .07]
        sol(f'{nm}{xil}', dict(P=v.astype('<f4'), N=np.round(N*127).astype('i1'), C=np.round(np.clip(C, 0, 1)*255).astype('u1'), F=f.astype('<u2')))
json.dump(bosh, open(CH+'/model.json', 'w')); open(CH+'/model.bin', 'wb').write(blob); log('tayyor', len(blob)//1024, 'KB')
