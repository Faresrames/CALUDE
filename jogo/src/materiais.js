// Texturas PBR (CC0, ver docs/assets.csv) aplicadas por projeção triplanar: funciona em qualquer
// malha, sem UV. "c" é detalhe de cor (média 0,5) multiplicado pela cor do modelo; "n" traz normal XY + rugosidade.
import * as THREE from 'three';
import areiaC from './assets/areia_c.jpg'; import areiaN from './assets/areia_n.jpg';
import cascalhoC from './assets/cascalho_c.jpg'; import cascalhoN from './assets/cascalho_n.jpg';
import rochaC from './assets/rocha_c.jpg'; import rochaN from './assets/rocha_n.jpg';
import couracaC from './assets/couraca_c.jpg'; import couracaN from './assets/couraca_n.jpg';
import adobeC from './assets/adobe_c.jpg'; import adobeN from './assets/adobe_n.jpg';
import linhoC from './assets/linho_c.jpg'; import linhoN from './assets/linho_n.jpg';
import lonaC from './assets/lona_c.jpg'; import lonaN from './assets/lona_n.jpg';
import couroC from './assets/couro_c.jpg'; import couroN from './assets/couro_n.jpg';
import metalC from './assets/metal_c.jpg'; import metalN from './assets/metal_n.jpg';
import madeiraC from './assets/madeira_c.jpg'; import madeiraN from './assets/madeira_n.jpg';

const FONTES = { areia: [areiaC, areiaN], cascalho: [cascalhoC, cascalhoN], rocha: [rochaC, rochaN], couraca: [couracaC, couracaN], adobe: [adobeC, adobeN], linho: [linhoC, linhoN], lona: [lonaC, lonaN], couro: [couroC, couroN], metal: [metalC, metalN], madeira: [madeiraC, madeiraN] };
export const TEX = {};
let prontas = 0;
export const progressoTexturas = () => prontas / (Object.keys(FONTES).length * 2);
const carregador = new THREE.TextureLoader();
for (const [nome, urls] of Object.entries(FONTES)) {
  TEX[nome] = urls.map((u) => {
    const t = carregador.load(u, () => prontas++);
    t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; t.colorSpace = THREE.NoColorSpace;
    return t;
  });
}

const COMUM = /* glsl */`
uniform sampler2D tC, tN; uniform float tEsc, tForca, tNorm;
varying vec3 vTp; varying vec3 vTn;
mat3 tbnUv(vec3 eye, vec3 n, vec2 uv){
  vec3 q0=dFdx(eye), q1=dFdy(eye); vec2 st0=dFdx(uv), st1=dFdy(uv);
  vec3 a=cross(q1,n), b=cross(n,q0);
  vec3 T=a*st0.x+b*st1.x, B=a*st0.y+b*st1.y;
  float d=max(dot(T,T),dot(B,B)); float s=d==0.?0.:inversesqrt(d);
  return mat3(T*s,B*s,n);
}`;
// mundo: projeta em coordenadas do mundo (rochas instanciadas); senão no espaço do modelo (gruda nas peças e na pele).
export function revestir(mat, nome, { escala = 1, forca = 1, normal = 1, mundo = false, baseAreia = false } = {}) {
  const [tc, tn] = TEX[nome];
  const u = { tC: { value: tc }, tN: { value: tn }, tEsc: { value: escala }, tForca: { value: forca }, tNorm: { value: normal } };
  if (baseAreia) u.uAreia = baseAreia;
  mat.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, u);
    s.vertexShader = s.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vTp; varying vec3 vTn;' + (baseAreia ? ' varying float vAlt;' : ''))
      .replace('#include <begin_vertex>', '#include <begin_vertex>\n' + (mundo
        ? `vec4 wp4 = vec4(transformed,1.0); vec3 wn = normal;
#ifdef USE_INSTANCING
wp4 = instanceMatrix * wp4; wn = normalize(mat3(instanceMatrix) * (normal / vec3(dot(instanceMatrix[0].xyz,instanceMatrix[0].xyz), dot(instanceMatrix[1].xyz,instanceMatrix[1].xyz), dot(instanceMatrix[2].xyz,instanceMatrix[2].xyz))));
#endif
wp4 = modelMatrix * wp4; vTp = wp4.xyz; vTn = normalize(mat3(modelMatrix) * wn);`
        : 'vTp = position; vTn = normal;') + (baseAreia ? '\nvAlt = position.y;' : ''));
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', '#include <common>' + COMUM + (baseAreia ? '\nvarying float vAlt; uniform vec3 uAreia;' : ''))
      .replace('#include <color_fragment>', `#include <color_fragment>
vec3 tw = pow(abs(normalize(vTn)), vec3(4.0)); tw /= (tw.x+tw.y+tw.z);
vec2 uX = vTp.zy*tEsc, uY = vTp.xz*tEsc, uZ = vTp.xy*tEsc;
vec3 det = texture2D(tC,uX).rgb*tw.x + texture2D(tC,uY).rgb*tw.y + texture2D(tC,uZ).rgb*tw.z;
diffuseColor.rgb *= mix(vec3(1.0), det*2.0, tForca);
${baseAreia ? 'diffuseColor.rgb = mix(diffuseColor.rgb, uAreia * (0.75 + 0.5*det.g), (1.0 - smoothstep(0.06, 0.2, vAlt + (det.r-0.5)*0.12)) * 0.85 + smoothstep(0.55, 0.95, normalize(vTn).y) * 0.35);' : ''}
vec3 nrX = texture2D(tN,uX).xyz, nrY = texture2D(tN,uY).xyz, nrZ = texture2D(tN,uZ).xyz;`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = clamp(roughness * (0.45 + 0.9*(nrX.b*tw.x+nrY.b*tw.y+nrZ.b*tw.z)), 0.06, 1.0);')
      .replace('#include <normal_fragment_maps>', `{
  vec3 acc = vec3(0.0); vec3 m;
  m.xy = (nrX.xy*2.0-1.0)*tNorm; m.z = sqrt(max(0.05,1.0-dot(m.xy,m.xy))); acc += tbnUv(-vViewPosition, normal, uX) * m * tw.x;
  m.xy = (nrY.xy*2.0-1.0)*tNorm; m.z = sqrt(max(0.05,1.0-dot(m.xy,m.xy))); acc += tbnUv(-vViewPosition, normal, uY) * m * tw.y;
  m.xy = (nrZ.xy*2.0-1.0)*tNorm; m.z = sqrt(max(0.05,1.0-dot(m.xy,m.xy))); acc += tbnUv(-vViewPosition, normal, uZ) * m * tw.z;
  normal = normalize(acc);
}`);
  };
  mat.customProgramCacheKey = () => `rev-${mundo}-${!!baseAreia}`;
  return mat;
}
export function novoMat(nome, opcoes, extra = {}) {
  return revestir(new THREE.MeshStandardMaterial({ vertexColors: true, ...extra }), nome, opcoes);
}
