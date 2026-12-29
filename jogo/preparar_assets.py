# Prepara os assets CC0 usados no jogo (roda uma vez): texturas compactadas e corpo humano.
# Uso: python3 -I preparar_assets.py <pasta_dos_espelhos_cc0> <pasta_do_makehuman>
# Os resultados vão para src/assets/ e são embutidos no HTML pelo construir.cjs.
import sys, os, json, struct
import numpy as np
from PIL import Image
from scipy.spatial import cKDTree
import fast_simplification

CC0, MH = sys.argv[1], sys.argv[2]
SAIDA = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'src', 'assets')

# ---------- texturas ----------
# cor  -> "detalhe": cor / média (linear) / 2. O jogo multiplica pela cor dele, mantendo a paleta.
# nr   -> normal GL (x,y) em R,G e rugosidade em B.
TEX = {
  'areia':  ('ambientcg-materials-ground-4/Ground080/1K-JPG/Ground080_1K-JPG', 1024, 'acg'),
  'cascalho': ('ambientcg-materials-ground-3/Ground054/1K-JPG/Ground054_1K-JPG', 512, 'acg'),
  'rocha':  ('ambientcg-materials-rock-2/Rock029/1K-JPG/Rock029_1K-JPG', 1024, 'acg'),
  'couraca': ('polyhaven-textures-stone-3/rock_boulder_cracked/1k/rock_boulder_cracked', 1024, 'ph'),
  'adobe':  ('polyhaven-textures-concrete/clay_plaster/1k/clay_plaster', 512, 'ph'),
  'linho':  ('ambientcg-materials-fabric-3/Fabric066/1K-JPG/Fabric066_1K-JPG', 512, 'acg'),
  'lona':   ('ambientcg-materials-fabric-3/Fabric061/1K-JPG/Fabric061_1K-JPG', 512, 'acg'),
  'couro':  ('ambientcg-materials-leather-2/Leather033A/1K-JPG/Leather033A_1K-JPG', 512, 'acg'),
  'metal':  ('ambientcg-materials-metal/Metal021/1K-JPG/Metal021_1K-JPG', 512, 'acg'),
  'madeira': ('ambientcg-materials-planks/Planks023A/1K-JPG/Planks023A_1K-JPG', 512, 'acg'),
}
lin = lambda a: np.where(a <= 0.04045, a / 12.92, ((a + 0.055) / 1.055) ** 2.4)
def abrir(c, n):
    return np.asarray(Image.open(c).convert('RGB').resize((n, n), Image.LANCZOS), np.float32) / 255
for nome, (base, n, tipo) in TEX.items():
    p = os.path.join(CC0, base)
    c, nr, r, ao = ((p + '_Color.jpg', p + '_NormalGL.jpg', p + '_Roughness.jpg', p + '_AmbientOcclusion.jpg') if tipo == 'acg'
                    else (p + '_diff_1k.jpg', p + '_nor_gl_1k.jpg', p + '_rough_1k.jpg', p + '_ao_1k.jpg'))
    cor = lin(abrir(c, n))
    if os.path.exists(ao): cor = cor * (0.45 + 0.55 * abrir(ao, n)[..., :1])
    det = np.clip(cor / cor.reshape(-1, 3).mean(0) / 2, 0, 1)
    Image.fromarray((det * 255 + .5).astype(np.uint8)).save(f'{SAIDA}/{nome}_c.jpg', quality=78)
    nm, rg = abrir(nr, n), abrir(r, n)
    junto = np.dstack([nm[..., 0], nm[..., 1], rg[..., 0]])
    Image.fromarray((junto * 255 + .5).astype(np.uint8)).save(f'{SAIDA}/{nome}_n.jpg', quality=82, subsampling=0)
    print(nome, os.path.getsize(f'{SAIDA}/{nome}_c.jpg') // 1024, os.path.getsize(f'{SAIDA}/{nome}_n.jpg') // 1024, 'KB')

# ---------- corpo humano (MakeHuman, CC0) ----------
D = os.path.join(MH, 'makehuman', 'data')
V, faces, grupo = [], [], None
for l in open(D + '/3dobjs/base.obj'):
    if l.startswith('v '): V.append([float(x) for x in l.split()[1:4]])
    elif l.startswith('g '): grupo = l.split()[1]
    elif l.startswith('f ') and grupo == 'body':
        f = [int(x.split('/')[0]) - 1 for x in l.split()[1:]]
        faces += [[f[0], f[1], f[2]], [f[0], f[2], f[3]]] if len(f) == 4 else [f]
V = np.array(V, np.float64)
def alvo(nome, peso, v):
    for l in open(f'{D}/targets/macrodetails/{nome}.target'):
        if l.startswith('#') or not l.strip(): continue
        a = l.split(); v[int(a[0])] += peso * np.array([float(x) for x in a[1:4]])
rig = json.load(open(D + '/rigs/default.mhskel'))
pesos = json.load(open(D + '/rigs/default_weights.mhw'))['weights']
# juntas do jogo, na ordem que o código usa
J = ['quadril', 'tronco', 'pescoco', 'ombroE', 'cotoveloE', 'maoE', 'coxaE', 'joelhoE', 'peE', 'ombroD', 'cotoveloD', 'maoD', 'coxaD', 'joelhoD', 'peD']
def junta_de(osso):
    lado = 'E' if osso.endswith('.L') else 'D'
    b = osso.split('.')[0]
    if b in ('root', 'spine05', 'spine04', 'pelvis'): return 'quadril'
    if b.startswith('spine') or b in ('clavicle', 'breast', 'shoulder01'): return 'tronco'
    if b.startswith('upperarm'): return 'ombro' + lado
    if b.startswith('lowerarm'): return 'cotovelo' + lado
    if b in ('wrist',) or b.startswith(('finger', 'metacarpal')): return 'mao' + lado
    if b.startswith('upperleg'): return 'coxa' + lado
    if b.startswith('lowerleg'): return 'joelho' + lado
    if b.startswith(('foot', 'toe')): return 'pe' + lado
    return 'pescoco'
OSSO = {'quadril': ('spine05', 'head'), 'tronco': ('spine03', 'head'), 'pescoco': ('neck01', 'head'), 'ombro': ('upperarm01', 'head'), 'cotovelo': ('lowerarm01', 'head'),
        'mao': ('wrist', 'head'), 'coxa': ('upperleg01', 'head'), 'joelho': ('lowerleg01', 'head'), 'pe': ('foot', 'head')}

def corpo(sexo, alvo_tris):
    v = V.copy()
    for raca in ('caucasian', 'african', 'asian'): alvo(f'{raca}-{sexo}-young', 1 / 3, v)
    alvo(f'universal-{sexo}-young-averagemuscle-averageweight', 1.0, v)
    ponto = lambda nome: v[rig['joints'][nome]].mean(0)
    W = np.zeros((len(v), len(J)))
    for osso, lista in pesos.items():
        k = J.index(junta_de(osso))
        for i, w in lista: W[i, k] += w
    s = W.sum(1); W[s > 0] /= s[s > 0, None]
    pos = {}
    for j in J:
        b = j[:-1] if j[-1] in 'ED' else j
        osso = OSSO[b][0] + ('.L' if j.endswith('E') else '.R' if j.endswith('D') else '')
        pos[j] = ponto(rig['bones'][osso]['head'])
    # braços da pose A para pendurados: gira antebraço e braço para -Y, respeitando os pesos
    def rot(a, b):
        a = a / np.linalg.norm(a); b = b / np.linalg.norm(b); c = np.cross(a, b); d = a @ b
        K = np.array([[0, -c[2], c[1]], [c[2], 0, -c[0]], [-c[1], c[0], 0]])
        return np.eye(3) + K + K @ K / (1 + d)
    T = [(np.eye(3), np.zeros(3)) for _ in J]
    for lado in 'ED':
        for cima, meio, fim in (('ombro', 'cotovelo', 'mao'), ('coxa', 'joelho', 'pe')):
            a, b, c = pos[cima + lado], pos[meio + lado], pos[fim + lado]
            baixo = np.array([0, -1.0, 0])
            R1 = rot(b - a, baixo); b2 = a + R1 @ (b - a)
            R2 = rot(c - b, baixo); c2 = b2 + R2 @ (c - b)
            T[J.index(cima + lado)] = (R1, a - R1 @ a)
            T[J.index(meio + lado)] = (R2, b2 - R2 @ b)
            T[J.index(fim + lado)] = (R2 if cima == 'ombro' else np.eye(3), (b2 - R2 @ b) if cima == 'ombro' else c2 - c)
            pos[meio + lado], pos[fim + lado] = b2, c2
    def posar(pts, w):
        r = np.zeros_like(pts)
        for k, (R, t) in enumerate(T): r += w[:, k:k + 1] * (pts @ R.T + t)
        return r
    v2 = posar(v, W)
    usados = np.unique(np.array(faces))
    mapa = -np.ones(len(v), int); mapa[usados] = np.arange(len(usados))
    F, Wp = mapa[np.array(faces)], W[usados]
    # redução de malha na pose original (braços abertos, sem mão encostada na perna);
    # os pesos vêm do vértice original mais próximo e só então os braços descem
    Ps, Fs = fast_simplification.simplify(v[usados].astype(np.float32), F.astype(np.int32), target_reduction=1 - alvo_tris / len(F))
    _, viz = cKDTree(v[usados]).query(Ps)
    Ws = Wp[viz]
    # escala: chão em y=0 e quadril em 0,93 (altura de referência das animações)
    P = v2[usados]
    chao = P[:, 1].min(); esc = 0.93 / (pos['quadril'][1] - chao)
    conv = lambda x: (x - np.array([pos['quadril'][0], chao, pos['quadril'][2]])) * esc
    P = conv(P); J3 = {j: conv(pos[j]) for j in J}
    Ps = conv(posar(Ps.astype(np.float64), Ws))
    ordem = np.argsort(-Ws, axis=1)[:, :4]
    w4 = np.take_along_axis(Ws, ordem, 1); w4 /= w4.sum(1, keepdims=True)
    print(sexo, 'vértices', len(Ps), 'triângulos', len(Fs), 'altura', round(float(P[:, 1].max()), 3))
    # olhos: centro dos globos
    olhos = [conv(v2[rig['joints'][rig['bones'][o]['head']]].mean(0)) for o in ('eye.L', 'eye.R')]
    meta = {'nv': len(Ps), 'nt': len(Fs), 'topo': round(float(P[:, 1].max()), 4),
            'juntas': {j: [round(float(x), 4) for x in J3[j]] for j in J}, 'olhos': [[round(float(x), 4) for x in o] for o in olhos], 'ordem': J}
    blob = (np.round(Ps * 8000).astype('<i2').tobytes() + ordem.astype(np.uint8).tobytes() + np.round(w4 * 255).astype(np.uint8).tobytes() + np.asarray(Fs).astype('<u2').tobytes())
    return meta, blob

tudo = {}
blobs = b''
for sexo, chave, tris in (('male', 'h', 9000), ('female', 'm', 9000), ('male', 'h_longe', 2200), ('female', 'm_longe', 2200)):
    meta, blob = corpo(sexo, tris)
    meta['ini'] = len(blobs); blobs += blob; tudo[chave] = meta
open(f'{SAIDA}/corpo.bin', 'wb').write(blobs)
json.dump(tudo, open(f'{SAIDA}/corpo.json', 'w'))
print('corpo', len(blobs) // 1024, 'KB')
