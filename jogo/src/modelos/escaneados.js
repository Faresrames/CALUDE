// Modelos escaneados do Poly Haven (CC0, ver docs/assets.csv), reduzidos para o jogo.
import * as THREE from 'three';
import adagaB from '../assets/m_adaga.bin'; import adagaC from '../assets/m_adaga_c.jpg'; import adagaN from '../assets/m_adaga_n.jpg';
import cantilB from '../assets/m_cantil.bin'; import cantilC from '../assets/m_cantil_c.jpg'; import cantilN from '../assets/m_cantil_n.jpg';
import pedrasB from '../assets/m_pedras.bin'; import pedrasC from '../assets/m_pedras_c.jpg'; import pedrasN from '../assets/m_pedras_n.jpg';

const FONTES = { adaga: [adagaB, adagaC, adagaN, 0.65, 0.35], cantil: [cantilB, cantilC, cantilN, 0.5, 0.4], pedras: [pedrasB, pedrasC, pedrasN, 0, 0.95] };
let prontas = 0;
export const progressoModelos = () => prontas / 6;
const carregador = new THREE.TextureLoader(), cache = {};
function montar(nome) {
  const [bin, urlC, urlN, metal, aspereza] = FONTES[nome];
  const dados = bin.slice().buffer, [nv, ni] = new Uint32Array(dados, 0, 2);
  const geo = new THREE.BufferGeometry();
  const buf = new THREE.InterleavedBuffer(new Float32Array(dados, 8, nv * 8), 8);
  geo.setAttribute('position', new THREE.InterleavedBufferAttribute(buf, 3, 0));
  geo.setAttribute('normal', new THREE.InterleavedBufferAttribute(buf, 3, 3));
  geo.setAttribute('uv', new THREE.InterleavedBufferAttribute(buf, 2, 6));
  geo.setIndex(new THREE.BufferAttribute(new Uint32Array(dados, 8 + nv * 32, ni), 1));
  geo.computeBoundingBox(); geo.computeBoundingSphere();
  const tex = (url, cor) => { const t = carregador.load(url, () => prontas++); t.flipY = false; t.anisotropy = 4; t.colorSpace = cor ? THREE.SRGBColorSpace : THREE.NoColorSpace; return t; };
  const mat = new THREE.MeshStandardMaterial({ map: tex(urlC, true), normalMap: tex(urlN, false), metalness: metal, roughness: aspereza });
  return { geo, mat };
}
export const escaneado = (nome) => (cache[nome] ||= montar(nome));
for (const nome of Object.keys(FONTES)) escaneado(nome);

// Peça de mão com a empunhadura na origem: "alt" é a altura total e "pega" a fração da altura onde a mão segura.
export function pecaDeMao(nome, alt, pega, giroY = 0) {
  const { geo, mat } = escaneado(nome), c = geo.boundingBox.getCenter(new THREE.Vector3()), t = geo.boundingBox.getSize(new THREE.Vector3());
  const m = new THREE.Mesh(geo, mat), g = new THREE.Group(), k = alt / t.y;
  m.scale.setScalar(k); m.position.set(-c.x * k, -(geo.boundingBox.min.y + t.y * pega) * k, -c.z * k); m.castShadow = true;
  const dentro = new THREE.Group(); dentro.add(m); dentro.rotation.y = giroY; g.add(dentro); return g; // quem usa pode girar "g"
}
