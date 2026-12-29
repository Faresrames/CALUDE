// Terreno, rochas, céu, ciclo de dia, areia soprando, pegadas, tempestade, áreas bloqueadas e colisão.
import * as THREE from 'three';
import { G, guardar } from './estado.js';
import { VILA, NAVE_CAIDA, FORTE, CAMPOS_ALIADOS, CAMPOS_INIMIGOS, ANEIS } from './dados.js';
import { clamp, lerp, suave, ruido, rng, amortecer } from './util.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { focosDeLuz } from './modelos/objetos.js';
import { geoRocha } from './modelos/objetos.js';
import { escaneado } from './modelos/escaneados.js';
import { revestir, TEX } from './materiais.js';
import { MAT } from './modelos/comum.js';
import { som } from './som.js';

/* ---------- altura ---------- */
const PLANOS = [
  { x: VILA.x, z: VILA.z, r: 62, h: 3 }, { x: NAVE_CAIDA.x, z: NAVE_CAIDA.z, r: 12, h: 3 }, { x: FORTE.x, z: FORTE.z, r: 135, h: 4 },
  ...CAMPOS_ALIADOS.map((c) => ({ x: c.x, z: c.z, r: 30, h: 3 })),
  ...CAMPOS_INIMIGOS.map((c) => ({ x: c.x, z: c.z, r: c.tipo === 'grande' ? 40 : 32, h: 3 })),
];
function dunas(x, z) {
  const a = ruido(x * 0.008 + z * 0.0035 + 11, z * 0.015 - x * 0.002 + 3);
  const amp = 5 + (ruido(x * 0.004 + 40, z * 0.004 + 9) + 1) * 5.5;
  return Math.pow(1 - Math.abs(a), 2.4) * amp + ruido(x * 0.028, z * 0.028) * 0.7;
}
export function altura(x, z) {
  let h = dunas(x, z);
  for (const p of PLANOS) {
    const dx = x - p.x, dz = z - p.z, lim = p.r + 45;
    if (dx > lim || dx < -lim || dz > lim || dz < -lim) continue;
    const d = Math.hypot(dx, dz);
    if (d < lim) h = lerp(h, p.h, 1 - suave((d - p.r) / 45));
  }
  const fora = Math.max(Math.abs(x), Math.abs(z));
  if (fora > 640) h += suave((fora - 640) / 350) * (18 + (ruido(x * 0.004, z * 0.004) + 1) * 28);
  return h;
}
export const areiaPlana = (x, z) => Math.hypot(altura(x + 2, z) - altura(x - 2, z), altura(x, z + 2) - altura(x, z - 2)) < 1.1;

/* ---------- colisores ---------- */
const CEL = 20, grade = new Map();
const chaveCel = (i, k) => i * 4096 + k;
export const colisores = [];
export function addColisor(c) {
  const x0 = c.r ? c.x - c.r : c.x0, x1 = c.r ? c.x + c.r : c.x1, z0 = c.r ? c.z - c.r : c.z0, z1 = c.r ? c.z + c.r : c.z1;
  c.cels = [];
  for (let i = Math.floor(x0 / CEL); i <= Math.floor(x1 / CEL); i++) for (let k = Math.floor(z0 / CEL); k <= Math.floor(z1 / CEL); k++) {
    const ch = chaveCel(i, k); if (!grade.has(ch)) grade.set(ch, []); grade.get(ch).push(c); c.cels.push(ch);
  }
  colisores.push(c); return c;
}
export function removerColisor(c) {
  if (!c) return;
  for (const ch of c.cels) { const l = grade.get(ch), i = l.indexOf(c); if (i >= 0) l.splice(i, 1); }
  const i = colisores.indexOf(c); if (i >= 0) colisores.splice(i, 1);
}
const perto = (x, z) => grade.get(chaveCel(Math.floor(x / CEL), Math.floor(z / CEL))) || [];
const dentro = (c, x, z, m = 0) => (c.r ? (x - c.x) ** 2 + (z - c.z) ** 2 < (c.r + m) ** 2 : x > c.x0 - m && x < c.x1 + m && z > c.z0 - m && z < c.z1 + m);

export function chao(x, z, y = 1e9) {
  let h = altura(x, z);
  for (const c of perto(x, z)) if (c.topo > h && c.topo <= y + 0.45 && dentro(c, x, z)) h = c.topo;
  return h;
}
// Tira a posição de dentro das paredes/rochas. Devolve o colisor tocado.
export function empurrar(pos, raio = 0.35) {
  let tocou = null;
  for (let i = -1; i <= 1; i++) for (let k = -1; k <= 1; k++) {
    const l = grade.get(chaveCel(Math.floor(pos.x / CEL) + i, Math.floor(pos.z / CEL) + k));
    if (!l) continue;
    for (const c of l) {
      if (pos.y >= c.topo - 0.45 || pos.y + 1.7 < c.base || !dentro(c, pos.x, pos.z, raio)) continue;
      if (c.r) {
        let dx = pos.x - c.x, dz = pos.z - c.z; const d = Math.hypot(dx, dz) || 0.01;
        pos.x = c.x + (dx / d) * (c.r + raio); pos.z = c.z + (dz / d) * (c.r + raio);
      } else {
        const sai = [pos.x - (c.x0 - raio), c.x1 + raio - pos.x, pos.z - (c.z0 - raio), c.z1 + raio - pos.z];
        const m = sai.indexOf(Math.min(...sai));
        if (m === 0) pos.x = c.x0 - raio; else if (m === 1) pos.x = c.x1 + raio; else if (m === 2) pos.z = c.z0 - raio; else pos.z = c.z1 + raio;
      }
      tocou = c;
    }
  }
  return tocou;
}
export function solido(x, y, z) {
  if (y < altura(x, z)) return true;
  for (const c of perto(x, z)) if (y < c.topo && y > c.base && dentro(c, x, z)) return true;
  return false;
}
export function naRocha(p) {
  for (const c of perto(p.x, p.z)) if (c.rocha && dentro(c, p.x, p.z, 0.3) && p.y > c.topo - 0.5 && c.topo - altura(p.x, p.z) >= 2) return true;
  return false;
}
export function naSombra(p) {
  const s = G.mundo.sol;
  if (s.y < 0.05) return true;
  for (const c of perto(p.x, p.z)) if (c.teto && dentro(c, p.x, p.z)) return true;
  for (let d = 0.8; d < 40; d += 1.6) {
    const x = p.x + s.x * d, y = p.y + 1.2 + s.y * d, z = p.z + s.z * d;
    for (const c of perto(x, z)) if (y < c.topo && y > c.base && dentro(c, x, z)) return true;
  }
  return false;
}
export function linhaDeVisao(a, b) {
  const d = a.distanceTo(b), n = Math.min(40, Math.ceil(d / 1.5));
  for (let i = 1; i < n; i++) { const t = i / n; if (solido(lerp(a.x, b.x, t), lerp(a.y, b.y, t), lerp(a.z, b.z, t))) return false; }
  return true;
}
export function rochaProxima(x, z, max = 90) {
  let melhor = null, md = max;
  for (const c of colisores) if (c.rocha) { const d = Math.hypot(c.x - x, c.z - z) - c.r; if (d < md) { md = d; melhor = c; } }
  return melhor;
}

/* ---------- partículas ---------- */
const vsP = `attribute float tam; attribute vec4 cor; varying vec4 vc; uniform float escala; varying float fd;
void main(){ vc=cor; vec4 mv=modelViewMatrix*vec4(position,1.); gl_PointSize=min(90.,tam*escala/-mv.z); fd=-mv.z; gl_Position=projectionMatrix*mv; }`;
const fsP = `varying vec4 vc; varying float fd; uniform float longe;
void main(){ float d=length(gl_PointCoord-.5); if(d>.5) discard; gl_FragColor=vec4(vc.rgb, vc.a*smoothstep(.5,.15,d)*clamp(1.5-fd/longe,0.,1.));
#include <colorspace_fragment>
}`;
function sistema(n, aditivo = false) {
  const g = new THREE.BufferGeometry();
  const pos = new Float32Array(n * 3).fill(-999), tam = new Float32Array(n), cor = new Float32Array(n * 4);
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('tam', new THREE.BufferAttribute(tam, 1)); g.setAttribute('cor', new THREE.BufferAttribute(cor, 4));
  const m = new THREE.ShaderMaterial({ vertexShader: vsP, fragmentShader: fsP, transparent: true, depthWrite: false, blending: aditivo ? THREE.AdditiveBlending : THREE.NormalBlending, uniforms: { escala: { value: 600 }, longe: { value: 200 } } });
  const pts = new THREE.Points(g, m); pts.frustumCulled = false;
  return { pts, pos, tam, cor, g, n };
}
let puffs, puffDados, puffI = 0, vento, ventoPos;
const _cor = new THREE.Color();
export function poeira(p, { n = 8, raio = 0.4, cor = 0xd8b078, tam = 0.35, vida = 1, sobe = 0.8, vel = 0.8, grav = -0.4, alfa = 0.7 } = {}) {
  if (!puffs || G.camera.position.distanceTo(p) > 260) return;
  _cor.set(cor);
  for (let i = 0; i < n; i++) {
    const k = (puffI = (puffI + 1) % puffs.n), a = Math.random() * 6.283, r = Math.random() * raio;
    puffs.pos.set([p.x + Math.cos(a) * r, p.y + Math.random() * 0.2, p.z + Math.sin(a) * r], k * 3);
    const d = puffDados[k];
    d.vx = Math.cos(a) * vel * Math.random(); d.vz = Math.sin(a) * vel * Math.random(); d.vy = sobe * (0.4 + Math.random());
    d.t = 0; d.vida = vida * (0.7 + Math.random() * 0.6); d.tam = tam * (0.6 + Math.random() * 0.8); d.grav = grav; d.alfa = alfa;
    puffs.cor.set([_cor.r, _cor.g, _cor.b, alfa], k * 4);
  }
}
/* ---------- pegadas ---------- */
let pegadas, pegDados, pegI = 0;
const _m4 = new THREE.Matrix4(), _q = new THREE.Quaternion(), _v = new THREE.Vector3(), _s = new THREE.Vector3(), _y = new THREE.Vector3(0, 1, 0);
export function pegada(x, z, yaw) {
  if (!G.cfg.pegadas || !pegadas) return;
  const k = (pegI = (pegI + 1) % pegadas.count);
  pegDados[k] = { x, z, yaw, t: 20 };
  _m4.compose(_v.set(x, altura(x, z) + 0.035, z), _q.setFromAxisAngle(_y, yaw), _s.set(1, 1, 1));
  pegadas.setMatrixAt(k, _m4); pegadas.instanceMatrix.needsUpdate = true;
}

/* ---------- céu e ciclo ---------- */
const FASES = [
  // hora, areia, céu, sombra, zênite, cor do sol, intensidade
  [0, 0x3b4a63, 0x111a2e, 0x0a0f1c, 0x060a16, 0xa8bcf0, 1.5],
  [0.19, 0x3b4a63, 0x111a2e, 0x0a0f1c, 0x060a16, 0xa8bcf0, 1.5],
  [0.26, 0xc98f6b, 0xf2c6a0, 0x5b4a6b, 0x6a6a9a, 0xffb080, 2.2],
  [0.37, 0xe3b778, 0xead9b5, 0x8a5a3c, 0x7fa8cc, 0xfff0d8, 3.0],
  [0.63, 0xe3b778, 0xead9b5, 0x8a5a3c, 0x7fa8cc, 0xfff0d8, 3.0],
  [0.74, 0xc98d5c, 0xf08a3c, 0x5a3a55, 0x4a4570, 0xffb070, 2.6],
  [0.82, 0x3b4a63, 0x111a2e, 0x0a0f1c, 0x060a16, 0xa8bcf0, 1.5],
  [1, 0x3b4a63, 0x1a2540, 0x0a0f1c, 0x060a16, 0x8aa0d8, 0.55],
].map((f) => ({ h: f[0], areia: new THREE.Color(f[1]), ceu: new THREE.Color(f[2]), sombra: new THREE.Color(f[3]), zenite: new THREE.Color(f[4]), luz: new THREE.Color(f[5]), i: f[6] }));

// Terreno: ondulação fina de vento + cascalho em manchas, sem repetição visível (duas escalas + ruído).
function materialAreia() {
  const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.96 });
  const u = { aC: { value: TEX.areia[0] }, aN: { value: TEX.areia[1] }, gC: { value: TEX.cascalho[0] }, gN: { value: TEX.cascalho[1] } };
  mat.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, u);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvW = (modelMatrix*vec4(transformed,1.0)).xyz;');
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', `#include <common>
uniform sampler2D aC, aN, gC, gN; varying vec3 vW;
float hs(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}
float rd(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+1.),f.x),f.y);}
mat3 tbnT(vec3 eye, vec3 n, vec2 uv){ vec3 q0=dFdx(eye),q1=dFdy(eye); vec2 st0=dFdx(uv),st1=dFdy(uv); vec3 a=cross(q1,n),b=cross(n,q0); vec3 T=a*st0.x+b*st1.x,B=a*st0.y+b*st1.y; float d=max(dot(T,T),dot(B,B)); float s=d==0.?0.:inversesqrt(d); return mat3(T*s,B*s,n); }`)
      .replace('#include <color_fragment>', `#include <color_fragment>
vec2 p = vW.xz;
vec2 u1 = mat2(0.94,0.34,-0.34,0.94)*p/5.5 + rd(p*0.045)*0.35, u2 = p/21.0 + 0.37, ug = p/3.2;
float grosso = smoothstep(0.56, 0.78, rd(p*0.06+7.0)*0.65 + rd(p*0.23)*0.35);
float longe = smoothstep(25.0, 140.0, length(vViewPosition));
vec3 d1 = texture2D(aC,u1).rgb*2.0, d2 = texture2D(aC,u2).rgb*2.0, dg = texture2D(gC,ug).rgb*2.0;
vec3 det = mix(mix(d1, d2, 0.3 + longe*0.6), dg*0.9, grosso);
diffuseColor.rgb *= mix(vec3(1.0), det, 0.85);
diffuseColor.rgb *= 0.9 + 0.2*rd(p*0.013) + 0.06*(rd(p*0.11)-0.5);
diffuseColor.rgb *= mix(vec3(1.0), vec3(1.06,0.95,0.86), smoothstep(0.35,0.75,rd(p*0.008+3.0)));
vec3 n1 = texture2D(aN,u1).xyz, n2 = texture2D(aN,u2).xyz, ng = texture2D(gN,ug).xyz;`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = clamp(mix(n1.b, ng.b, grosso)*1.2, 0.55, 1.0);')
      .replace('#include <normal_fragment_maps>', `{
  vec3 m1; m1.xy = mix((n1.xy*2.0-1.0)*(1.35 - longe*0.8), (ng.xy*2.0-1.0)*0.9*(1.0-longe), grosso); m1.z = sqrt(max(0.1,1.0-dot(m1.xy,m1.xy)));
  vec3 m2; m2.xy = (n2.xy*2.0-1.0)*(0.3 + longe*0.6); m2.z = sqrt(max(0.1,1.0-dot(m2.xy,m2.xy)));
  normal = normalize(tbnT(-vViewPosition, normal, u1)*m1 + tbnT(-vViewPosition, normal, u2)*m2);
}`);
  };
  return mat;
}
function geoChunk(cx, cz, lado, seg) {
  const n = seg + 1, pos = [], nor = [], uv = [], cor = [], idx = [];
  const no = new THREE.Vector3();
  for (let k = 0; k < n; k++) for (let i = 0; i < n; i++) {
    const x = cx + (i / seg - 0.5) * lado, z = cz + (k / seg - 0.5) * lado, y = altura(x, z);
    pos.push(x, y, z);
    no.set(altura(x - 1.5, z) - altura(x + 1.5, z), 3, altura(x, z - 1.5) - altura(x, z + 1.5)).normalize();
    nor.push(no.x, no.y, no.z); uv.push(x / 9, -z / 9);
    const v = 0.95 + ruido(x * 0.05, z * 0.05) * 0.07 + ruido(x * 0.6, z * 0.6) * 0.035 + Math.min(y, 14) * 0.004;
    cor.push(v, v * (0.99 + ruido(x * 0.02 + 5, z * 0.02) * 0.025), v);
  }
  for (let k = 0; k < seg; k++) for (let i = 0; i < seg; i++) { const a = k * n + i; idx.push(a, a + n, a + 1, a + 1, a + n, a + n + 1); }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(cor, 3)); g.setIndex(idx);
  g.computeBoundingSphere();
  return g;
}

export function criarMundo(scene) {
  const M = (G.mundo = { sol: new THREE.Vector3(0, 1, 0), chunks: [], tempestade: { estado: 'calmo', t: 220, forca: 0 }, areia: new THREE.Color(), ventoX: 1, ventoZ: 0.35, rochas: [] });
  scene.fog = new THREE.Fog(0xead9b5, 60, 420);
  M.hemi = new THREE.HemisphereLight(0xead9b5, 0x8a5a3c, 1.1); scene.add(M.hemi);
  M.luz = new THREE.DirectionalLight(0xfff0d8, 3); M.luz.castShadow = true;
  M.luz.shadow.mapSize.set(2048, 2048); Object.assign(M.luz.shadow.camera, { left: -45, right: 45, top: 45, bottom: -45, near: 1, far: 260 });
  M.luz.shadow.bias = -0.0005; M.luz.shadow.normalBias = 0.05; scene.add(M.luz, M.luz.target);
  M.ceuU = { cCeu: { value: new THREE.Color() }, cZen: { value: new THREE.Color() }, sol: { value: M.sol }, cSol: { value: new THREE.Color() }, noite: { value: 0 }, temp: { value: 0 }, cTemp: { value: new THREE.Color(0xb97a45) } };
  M.ceu = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 16), new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, depthTest: false, fog: false, uniforms: M.ceuU,
    vertexShader: 'varying vec3 d; void main(){ d=position; vec4 p=projectionMatrix*mat4(mat3(modelViewMatrix))*vec4(position,1.); gl_Position=p.xyww; }',
    fragmentShader: `varying vec3 d; uniform vec3 cCeu,cZen,sol,cSol,cTemp; uniform float noite,temp;
    float h3(vec3 p){ return fract(sin(dot(p,vec3(12.9,78.2,37.7)))*43758.5); }
    float rd(vec2 p){ vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f); return mix(mix(h3(vec3(i,1.)),h3(vec3(i+vec2(1,0),1.)),f.x),mix(h3(vec3(i+vec2(0,1),1.)),h3(vec3(i+1.,1.)),f.x),f.y); }
    void main(){ vec3 n=normalize(d); float h=max(n.y,0.);
      vec3 c=mix(cCeu,cZen,smoothstep(0.02,.55,h));
      float a=max(dot(n,sol),0.); c+=cSol*(pow(a,30.)*.35+pow(a,6.)*.12)*(1.-noite);
      c+=cSol*smoothstep(.9992,.9995,a)*4.*(1.-noite);
      vec3 lua=normalize(vec3(-sol.x,-sol.y,.35)); float m=dot(n,lua); c=mix(c,vec3(.85,.87,.95),smoothstep(.9994,.9996,m)*noite);
      vec3 g=floor(n*230.); c+=vec3(step(.9972,h3(g)))*noite*smoothstep(.03,.25,h)*(.4+.6*h3(g+1.));
      // nuvens ralas em faixas, brilho do lado do sol e poeira baixa no horizonte
      vec2 p=n.xz/(n.y+.12)*vec2(.9,2.4);
      float k=rd(p)*.55+rd(p*2.7+3.)*.3+rd(p*7.1)*.15;
      c=mix(c, mix(cCeu,cSol,.55)*1.12*(1.-noite*.8), smoothstep(.56,.86,k)*.55*smoothstep(.02,.18,h)*(1.-smoothstep(.45,.8,h)));
      float lado=max(dot(normalize(n.xz+1e-4),normalize(sol.xz+1e-4)),0.);
      c+=cSol*exp(-h*11.)*pow(lado,4.)*.22*(1.-noite);
      c=mix(c,mix(cCeu,cTemp,.4*(1.-noite)),exp(-h*30.)*.6);
      c=mix(c,cTemp,temp*.92);
      gl_FragColor=vec4(c,1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`,
  }));
  M.ceu.frustumCulled = false; M.ceu.renderOrder = -10; scene.add(M.ceu);
  M.pmrem = new THREE.PMREMGenerator(G.renderer); M.cenaCeu = new THREE.Scene();
  const copia = new THREE.Mesh(M.ceu.geometry, M.ceu.material); copia.frustumCulled = false; copia.scale.setScalar(10); M.cenaCeu.add(copia);
  // terreno em blocos com dois níveis de detalhe
  M.matAreia = materialAreia();
  for (let i = 0; i < 14; i++) for (let k = 0; k < 14; k++) {
    const cx = -650 + i * 100, cz = -650 + k * 100;
    const alto = new THREE.Mesh(geoChunk(cx, cz, 100, 34), M.matAreia), baixo = new THREE.Mesh(geoChunk(cx, cz, 100, 12), M.matAreia);
    alto.receiveShadow = baixo.receiveShadow = true; alto.matrixAutoUpdate = baixo.matrixAutoUpdate = false;
    scene.add(alto, baixo); M.chunks.push({ cx, cz, alto, baixo });
  }
  // dunas gigantes até o horizonte
  for (let i = -3; i <= 3; i++) for (let k = -3; k <= 3; k++) {
    if (Math.abs(i) < 2 && Math.abs(k) < 2) continue;
    const m = new THREE.Mesh(geoChunk(i * 400 + Math.sign(i) * -100, k * 400 + Math.sign(k) * -100, 402, 20), M.matAreia);
    const s = m.geometry.boundingSphere.center; if (Math.max(Math.abs(s.x), Math.abs(s.z)) > 750) scene.add(m); else m.geometry.dispose();
  }
  criarRochas(scene);
  M.lampadas = [0, 1, 2, 3].map(() => { const l = new THREE.PointLight(0xffb050, 0, 17, 1.6); scene.add(l); return l; });
  criarDetalhes(scene);
  puffs = sistema(2600); puffDados = Array.from({ length: puffs.n }, () => ({ t: 1, vida: 1 })); scene.add(puffs.pts);
  vento = sistema(4200); ventoPos = Array.from({ length: vento.n }, () => ({ x: (Math.random() - 0.5) * 70, z: (Math.random() - 0.5) * 70, y: Math.random() ** 2.5, v: 0.6 + Math.random() * 0.8 })); scene.add(vento.pts);
  const geoPe = new THREE.CircleGeometry(0.12, 8); geoPe.rotateX(-Math.PI / 2); geoPe.scale(0.8, 1, 1.4);
  pegadas = new THREE.InstancedMesh(geoPe, new THREE.MeshBasicMaterial({ color: 0x3a1e0c, transparent: true, opacity: 0.28, depthWrite: false }), 320);
  pegadas.frustumCulled = false; pegDados = [];
  for (let i = 0; i < 320; i++) pegadas.setMatrixAt(i, _m4.makeScale(0, 0, 0));
  scene.add(pegadas);
  // paredes de tempestade permanente nas áreas bloqueadas
  M.paredeU = { t: { value: 0 }, cor: { value: new THREE.Color(0xc9955f) } };
  const matP = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: M.paredeU,
    vertexShader: 'varying vec2 u; varying vec3 w; void main(){u=uv; w=(modelMatrix*vec4(position,1.)).xyz; gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}',
    fragmentShader: `varying vec2 u; varying vec3 w; uniform float t; uniform vec3 cor;
    float h(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5);} float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
    void main(){ vec2 p=vec2((w.x+w.z)*.06-t*.9, w.y*.09+t*.1); float k=n(p)*.6+n(p*3.1)*.4;
      float a=(.35+.6*k)*smoothstep(1.,.35,u.y)*clamp(1.3-length(w-cameraPosition)/330.,0.,1.);
      gl_FragColor=vec4(cor*(.75+.4*k),a);
      #include <colorspace_fragment>
    }`,
  });
  M.paredes = [0, 1, 2, 3].map((i) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 70, 1, 1), matP); m.rotation.y = i < 2 ? 0 : Math.PI / 2; scene.add(m); return m; });
  return M;
}

/* ---------- detalhes no chão: pedrinhas, arbustos secos e ossos em volta do jogador ---------- */
let detalhes, detCentro = null;
function criarDetalhes(scene) {
  const pedra = geoRocha(5, 8, 3);
  const tinta = (g, c) => { const q = g.attributes.position.count, a = new Float32Array(q * 3), k = new THREE.Color(c); for (let i = 0; i < q; i++) k.toArray(a, i * 3); g.setAttribute('color', new THREE.BufferAttribute(a, 3)); g.deleteAttribute('uv'); return g; };
  const r = rng(13), galhos = [];
  for (let i = 0; i < 46; i++) {
    const g = new THREE.CylinderGeometry(0.004, 0.014, 0.3 + r() * 0.45, 4, 1, true); g.translate(0, 0.2, 0);
    g.rotateZ((r() - 0.5) * 2.3); g.rotateY(r() * 6.28); g.translate((r() - 0.5) * 0.2, i > 20 ? 0.1 + r() * 0.2 : 0, (r() - 0.5) * 0.2);
    galhos.push(tinta(g, r() < 0.5 ? 0x7a5a38 : 0x9a7a4e));
  }
  const ossos = [];
  const osso = (a, b, c, rot) => { const g = new THREE.CapsuleGeometry(a, b, 3, 7); g.rotateZ(Math.PI / 2); g.rotateY(rot); g.translate(...c); ossos.push(tinta(g, 0xd9cdb0)); };
  osso(0.025, 0.55, [0, 0.03, 0], 0.2);
  for (let i = 0; i < 4; i++) { const g = new THREE.TorusGeometry(0.17 - i * 0.015, 0.015, 5, 12, Math.PI * 0.8); g.translate(0, 0, 0); g.rotateY(Math.PI / 2 + 0.2); g.translate(-0.18 + i * 0.12, 0.01, 0.03); ossos.push(tinta(g.toNonIndexed(), 0xd9cdb0)); }
  const matP = revestir(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95 }), 'rocha', { escala: 0.8, mundo: true });
  const matG = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9 });
  const lote = (geo, mat, n, passo, chance, esc, sombra) => {
    const m = new THREE.InstancedMesh(geo, mat, n); m.frustumCulled = false; m.receiveShadow = true; m.castShadow = sombra; m.count = 0; scene.add(m);
    return { m, passo, chance, esc };
  };
  detalhes = [
    lote(pedra, matP, 2600, 1.7, 0.5, [0.03, 0.14], false),
    lote(mergeGeometries(galhos), matG, 320, 9, 0.4, [0.7, 1.5], true),
    lote(mergeGeometries(ossos.map((g) => g.index ? g.toNonIndexed() : g)), matG, 90, 23, 0.3, [0.8, 1.5], true),
  ];
}
const _h = (x, z, k) => { const s = Math.sin(x * 127.1 + z * 311.7 + k * 74.7) * 43758.5453; return s - Math.floor(s); };
function atualizarDetalhes(foco) {
  if (detCentro && detCentro.distanceTo(foco) < 6) return;
  detCentro = foco.clone();
  detalhes.forEach((d, tipo) => {
    const { m, passo, chance, esc } = d, max = m.instanceMatrix.count, alc = tipo ? 90 : 42;
    let n = 0;
    for (let gx = Math.floor((foco.x - alc) / passo); gx <= (foco.x + alc) / passo && n < max; gx++)
      for (let gz = Math.floor((foco.z - alc) / passo); gz <= (foco.z + alc) / passo && n < max; gz++) {
        const s = _h(gx, gz, tipo);
        const manchas = tipo ? 1 : clamp(ruido(gx * 0.11, gz * 0.11) * 1.6 + 0.9, 0.15, 1.6); // pedrinhas em manchas
        if (s > chance * manchas) continue;
        const x = (gx + _h(gx, gz, tipo + 3)) * passo, z = (gz + _h(gx, gz, tipo + 5)) * passo;
        if (PLANOS.some((p) => Math.hypot(x - p.x, z - p.z) < p.r * 0.75)) continue;
        const e = lerp(esc[0], esc[1], _h(gx, gz, tipo + 7) ** 2);
        _m4.compose(_v.set(x, altura(x, z) - (tipo ? 0.02 : e * 0.25), z), _q.setFromAxisAngle(_y, s * 40), _s.set(e, e * (tipo ? 1 : 0.6), e * (tipo ? 1 : 1.2)));
        m.setMatrixAt(n++, _m4);
      }
    m.count = n; m.instanceMatrix.needsUpdate = true;
  });
}

function criarRochas(scene) {
  const M = G.mundo, r = rng(77), lista = [];
  const livre = (x, z, raio) => !PLANOS.some((p) => Math.hypot(x - p.x, z - p.z) < p.r * 0.9 + raio) && Math.abs(x) < 640 && Math.abs(z) < 640;
  for (let gx = -590; gx <= 590; gx += 60) for (let gz = -590; gz <= 590; gz += 60) {
    const x = gx + (r() - 0.5) * 16, z = gz + (r() - 0.5) * 16, alta = r() < 0.1;
    const raio = alta ? 6 + r() * 4 : 3 + r() * 3.5, h = alta ? 10 + r() * 14 : 3 + r() * 3.5;
    if (livre(x, z, raio)) lista.push({ x, z, raio, h });
  }
  // parede de rocha a oeste da vila (sombra à tarde) e rochas junto aos povoados
  for (let i = 0; i < 8; i++) lista.push({ x: VILA.x - 40 - (i % 2) * 3, z: VILA.z - 32 + i * 9, raio: 6.5, h: 9 + ((i * 7) % 5) });
  lista.push({ x: -31, z: 386, raio: 5.2, h: 8, semColisor: false });
  lista.push({ x: VILA.x + 34, z: VILA.z + 66, raio: 4, h: 4 }, { x: VILA.x + 14, z: VILA.z + 105, raio: 4.5, h: 3.5 }, { x: 62, z: 505, raio: 4, h: 4 });
  for (const c of [...CAMPOS_ALIADOS, ...CAMPOS_INIMIGOS]) for (let i = 0; i < 3; i++) { const a = i * 2.3 + c.x; lista.push({ x: c.x + Math.cos(a) * 44, z: c.z + Math.sin(a) * 44, raio: 3.5 + i, h: 4 + i * 1.5 }); }
  // montanha negra atrás da fortaleza
  const variantes = [3, 11, 23, 41].map((s) => geoRocha(s));
  const uAreia = { value: M.areia };
  const matRocha = revestir(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95 }), 'rocha', { escala: 0.16, normal: 1.5, mundo: true, baseAreia: uAreia });
  // um lote por região: o que está fora da tela (e da sombra) não é desenhado
  const regioes = new Map();
  lista.forEach((o, i) => {
    const y = altura(o.x, o.z) - 0.8, chave = `${Math.floor(o.x / 240)},${Math.floor(o.z / 240)},${i % 4}`;
    if (!regioes.has(chave)) regioes.set(chave, { v: i % 4, m: [] });
    regioes.get(chave).m.push(new THREE.Matrix4().compose(_v.set(o.x, y, o.z), _q.setFromAxisAngle(_y, i * 1.7), _s.set(o.raio, o.h + 0.8, o.raio)));
    addColisor({ x: o.x, z: o.z, r: o.raio * 0.99, base: y - 2, topo: y + 0.8 + o.h, rocha: true });
  });
  for (const { v, m } of regioes.values()) {
    const inst = new THREE.InstancedMesh(variantes[v], matRocha, m.length);
    m.forEach((mat, k) => inst.setMatrixAt(k, mat));
    inst.castShadow = inst.receiveShadow = true; inst.computeBoundingSphere(); scene.add(inst);
  }
  criarPedrasAoPe(scene, lista);
  const negra = new THREE.MeshStandardMaterial({ color: 0x3a3238, roughness: 1, flatShading: true });
  for (let i = 0; i < 9; i++) { const m = new THREE.Mesh(variantes[i % 4], negra); const x = FORTE.x - 200 + i * 50, z = FORTE.z - 165 - (i % 3) * 25; m.scale.set(45, 70 + ((i * 37) % 50), 40); m.position.set(x, altura(x, z) - 8, z); scene.add(m); }
}

// blocos de rocha escaneados (foto real) caídos ao pé dos paredões
function criarPedrasAoPe(scene, lista) {
  const { geo, mat } = escaneado('pedras'), c = geo.boundingBox.getCenter(new THREE.Vector3()), t = geo.boundingBox.getSize(new THREE.Vector3());
  const base = new THREE.Matrix4().makeTranslation(-c.x, -geo.boundingBox.min.y - t.y * 0.12, -c.z);
  const regioes = new Map();
  lista.forEach((o, i) => {
    if (o.raio < 3) return;
    const a = i * 2.4, x = o.x + Math.cos(a) * o.raio * 0.85, z = o.z + Math.sin(a) * o.raio * 0.85, k = Math.min(7, o.raio * 0.9) / Math.max(t.x, t.z);
    const chave = `${Math.floor(x / 240)},${Math.floor(z / 240)}`;
    if (!regioes.has(chave)) regioes.set(chave, []);
    regioes.get(chave).push(new THREE.Matrix4().compose(_v.set(x, altura(x, z), z), _q.setFromAxisAngle(_y, -a), _s.setScalar(k)).multiply(base));
  });
  for (const m of regioes.values()) {
    const inst = new THREE.InstancedMesh(geo, mat, m.length);
    m.forEach((mm, k) => inst.setMatrixAt(k, mm));
    inst.receiveShadow = true; inst.computeBoundingSphere(); scene.add(inst);
  }
}

export function areaAberta() {
  if (!G.s) return 2000;
  let r = ANEIS[0].r;
  for (const a of ANEIS) { if (G.s.base >= a.base && G.s.cap >= a.cap) r = a.r; else break; }
  return r;
}
export function faltaArea() {
  const a = ANEIS.find((x) => !(G.s.base >= x.base && G.s.cap >= x.cap));
  if (!a) return '';
  const f = [];
  if (G.s.base < a.base) f.push('base nível ' + a.base);
  if (G.s.cap < a.cap) f.push('capítulo ' + a.cap);
  return f.join(' e ');
}
// Limites do mapa: vento empurra de volta, sem parede dura.
export function limitar(pos, dt) {
  let msg = null;
  const R = areaAberta(), dx = pos.x - VILA.x, dz = pos.z - VILA.z;
  const sai = (v, lim) => Math.sign(v) * Math.max(0, Math.abs(v) - lim);
  const ex = sai(dx, R - 4), ez = sai(dz, R - 4);
  if (ex || ez) { pos.x -= ex * Math.min(1, dt * 3); pos.z -= ez * Math.min(1, dt * 3); msg = 'Área bloqueada — evolua a base (falta: ' + faltaArea() + ')'; }
  const bx = sai(pos.x, 572), bz = sai(pos.z, 588);
  if (bx || bz) { pos.x -= bx * Math.min(1, dt * 2) + Math.sign(bx) * dt * 3; pos.z -= bz * Math.min(1, dt * 2) + Math.sign(bz) * dt * 3; msg = 'A tempestade não deixa passar'; }
  return msg;
}

export function forcarTempestade(aviso = 30) { const T = G.mundo.tempestade; T.estado = 'aviso'; T.t = aviso; som('trompa'); G.avisar?.('Tempestade chegando', '🌪'); }

export function atualizarMundo(dt, foco) {
  const M = G.mundo, cfg = G.cfg, cam = G.camera;
  const hora = G.horaVisual ?? G.s?.hora ?? 0.74;
  // tempestade
  const T = M.tempestade;
  if (G.modo === 'jogo' && G.s) {
    T.t -= dt;
    if (T.estado === 'calmo' && T.t <= 0) { if (Math.random() < 0.65 && !G.cena && !G.batalha) forcarTempestade(); else T.t = 180 + Math.random() * 120; }
    else if (T.estado === 'aviso' && T.t <= 0) { T.estado = 'ativa'; T.t = 60 + Math.random() * 30; G.legenda?.('[vento uivando]'); }
    else if (T.estado === 'ativa' && T.t <= 0) { T.estado = 'calmo'; T.t = 180 + Math.random() * 120; }
  }
  const alvoF = T.estado === 'ativa' ? 1 : T.estado === 'aviso' ? 0.35 * (1 - T.t / 30) : 0;
  T.forca = amortecer(T.forca, alvoF, T.estado === 'calmo' ? 0.4 : 0.8, dt);
  // cores
  let i = 0; while (i < FASES.length - 2 && hora > FASES[i + 1].h) i++;
  const a = FASES[i], b = FASES[i + 1], t = suave((hora - a.h) / (b.h - a.h));
  const areia = M.areia.copy(a.areia).lerp(b.areia, t);
  const ceu = M.ceuU.cCeu.value.copy(a.ceu).lerp(b.ceu, t);
  M.ceuU.cZen.value.copy(a.zenite).lerp(b.zenite, t);
  M.matAreia.color.copy(areia);
  const ang = (hora - 0.25) * Math.PI * 2;
  M.sol.set(Math.cos(ang), Math.sin(ang), 0.38).normalize();
  const noite = (M.noite = 1 - suave((M.sol.y + 0.12) / 0.3));
  M.ceuU.noite.value = noite; M.ceuU.temp.value = T.forca;
  M.luz.color.copy(a.luz).lerp(b.luz, t);
  M.ceuU.cSol.value.copy(M.luz.color);
  M.luz.intensity = lerp(a.i, b.i, t) * (1 - T.forca * 0.75);
  M.hemi.color.copy(ceu).lerp(M.ceuU.cZen.value, 0.35); M.hemi.groundColor.copy(a.sombra).lerp(b.sombra, t);
  M.hemi.color.lerp(_cor.set(0x9fb2e8), noite * 0.8); M.hemi.groundColor.lerp(_cor.set(0x55608a), noite * 0.8);
  M.hemi.color.lerp(_cor.set(0x8fa6e0), (1 - noite) * 0.3); // sombras de dia puxam para o azul
  M.hemi.intensity = lerp(0.85, 1.9, noite) + (G.ambienteExtra || 0);
  if (M.envHora === undefined || Math.abs(hora - M.envHora) > 0.03 || Math.abs(T.forca - M.envTemp) > 0.2) {
    M.envHora = hora; M.envTemp = T.forca;
    const antigo = M.env; M.env = M.pmrem.fromScene(M.cenaCeu, 0.02); G.scene.environment = M.env.texture; antigo?.dispose();
  }
  if (cfg.qualidade === 'baixo') { G.scene.environment = null; M.hemi.intensity *= 1.45; } else G.scene.environment = M.env.texture;
  G.scene.environmentIntensity = lerp(0.58, 0.5, noite);
  // luz segue o jogador (sombras nítidas perto)
  const dirLuz = M.sol.y > -0.05 ? M.sol : _v.set(-M.sol.x, -M.sol.y, 0.35).normalize();
  M.luz.position.set(foco.x + dirLuz.x * 120, foco.y + Math.max(0.18, dirLuz.y) * 120, foco.z + dirLuz.z * 120);
  M.luz.target.position.copy(foco); M.luz.castShadow = cfg.sombras && cfg.qualidade !== 'baixo';
  // neblina e distância
  const longe = { perto: 280, normal: 440, longe: 640 }[cfg.distancia] * (cfg.qualidade === 'baixo' ? 0.75 : 1);
  G.scene.fog.color.copy(ceu).lerp(M.ceuU.cTemp.value, T.forca);
  G.scene.fog.near = lerp(longe * 0.2, 1, T.forca); G.scene.fog.far = lerp(longe, 30, T.forca);
  cam.far = 1800; M.ceu.position.copy(cam.position);
  for (const c of M.chunks) {
    const d = Math.max(Math.abs(c.cx - cam.position.x), Math.abs(c.cz - cam.position.z)) - 50;
    const vis = d < longe + 40, alto = d < (cfg.qualidade === 'alto' ? 200 : cfg.qualidade === 'media' ? 110 : 40);
    c.alto.visible = vis && alto; c.baixo.visible = (vis && !alto) || (!vis && d < 900 && T.forca < 0.5);
  }
  atualizarDetalhes(foco);
  // as 4 lanternas/fogueiras mais próximas acendem a partir do entardecer
  const perto4 = [];
  if (noite > 0.05) for (const f of focosDeLuz) {
    let o = f.obj; while (o.parent && o.visible) o = o.parent;
    if (o !== G.scene) continue;
    f.obj.getWorldPosition(_v); const d = _v.distanceTo(foco);
    if (d < 45) perto4.push([d, _v.x, _v.y + f.y, _v.z, f]);
  }
  perto4.sort((x, y) => x[0] - y[0]);
  M.lampadas.forEach((l, k) => {
    l.visible = cfg.qualidade !== 'baixo';
    const q = perto4[k];
    if (!q) { l.intensity = 0; return; }
    l.position.set(q[1], q[2], q[3]); l.color.set(q[4].cor);
    l.intensity = q[4].forca * noite * (0.9 + 0.1 * Math.sin(G.t * 11 + k * 3) * Math.sin(G.t * 7.3 + k));
  });
  // areia soprando
  const qtd = Math.floor(vento.n * { poucas: 0.25, normais: 0.55, muitas: 1 }[cfg.particulas] * (cfg.qualidade === 'baixo' ? 0.5 : 1) * clamp(0.5 + (hora > 0.4 && hora < 0.6 ? 0.25 : 0) + T.forca * 2, 0, 1));
  const vv = 5 + T.forca * 20;
  _cor.set(0xe8c890).multiplyScalar(lerp(1, 0.45, noite));
  for (let k = 0; k < vento.n; k++) {
    if (k >= qtd) { vento.tam[k] = 0; continue; }
    const q = ventoPos[k];
    q.x += M.ventoX * vv * q.v * dt; q.z += M.ventoZ * vv * q.v * dt;
    if (q.x > 35) q.x -= 70; if (q.z > 35) q.z -= 70;
    const x = foco.x + q.x, z = foco.z + q.z, y = altura(x, z) + 0.05 + q.y * (0.8 + T.forca * 7) + Math.sin(G.t * 3 + k) * 0.05;
    vento.pos[k * 3] = x; vento.pos[k * 3 + 1] = y; vento.pos[k * 3 + 2] = z;
    vento.tam[k] = 0.05 + T.forca * 0.16;
    vento.cor[k * 4] = _cor.r; vento.cor[k * 4 + 1] = _cor.g; vento.cor[k * 4 + 2] = _cor.b; vento.cor[k * 4 + 3] = 0.55;
  }
  for (const at of ['position', 'tam', 'cor']) vento.g.attributes[at].needsUpdate = true;
  for (let k = 0; k < puffs.n; k++) {
    const d = puffDados[k];
    if (d.t >= d.vida) { puffs.tam[k] = 0; continue; }
    d.t += dt; d.vy += d.grav * dt * 4;
    puffs.pos[k * 3] += d.vx * dt; puffs.pos[k * 3 + 1] += d.vy * dt; puffs.pos[k * 3 + 2] += d.vz * dt;
    const f = d.t / d.vida;
    puffs.tam[k] = d.tam * (0.6 + f); puffs.cor[k * 4 + 3] = d.alfa * (1 - f);
  }
  for (const at of ['position', 'tam', 'cor']) puffs.g.attributes[at].needsUpdate = true;
  const escala = (G.renderer.domElement.height / 2) / Math.tan((cam.fov * Math.PI) / 360);
  for (const s of [puffs, vento]) { s.pts.material.uniforms.escala.value = escala; s.pts.material.uniforms.longe.value = lerp(longe * 0.5, 30, T.forca); }
  // pegadas somem em 20 s
  let mudou = false;
  pegDados.forEach((d, k) => { if (d && (d.t -= dt) <= 0) { pegadas.setMatrixAt(k, _m4.makeScale(0, 0, 0)); pegDados[k] = null; mudou = true; } });
  if (mudou) pegadas.instanceMatrix.needsUpdate = true;
  pegadas.visible = cfg.pegadas;
  // paredes das áreas bloqueadas
  const R = areaAberta(), mostra = R < 1500 && G.modo === 'jogo';
  M.paredeU.t.value = G.t; M.paredeU.cor.value.copy(ceu).lerp(M.ceuU.cTemp.value, 0.7);
  M.paredes.forEach((p, k) => {
    p.visible = mostra; if (!mostra) return;
    const s = k % 2 ? 1 : -1;
    p.scale.x = R * 2;
    if (k < 2) p.position.set(VILA.x, 26, VILA.z + s * R); else p.position.set(VILA.x + s * R, 26, VILA.z);
    if (Math.abs(p.position.x) > 640 || Math.abs(p.position.z) > 640) p.visible = false;
  });
}
export { guardar };
