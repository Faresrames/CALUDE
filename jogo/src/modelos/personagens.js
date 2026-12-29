// Personagens (seções 6.1 a 6.5). Frente = +Z. Altura de referência 1,80 m, escalada por opção.
import * as THREE from 'three';
import { p, malha, grupo, caixa, cil, esf, cone, toro, capsula, MAT } from './comum.js';
import { PELES } from '../dados.js';

// Objetos de mão: a empunhadura fica na origem.
export function criarItemMao(tipo, faixa = 0xffb02e) {
  const g = new THREE.Group(); const f = [], m = [], b = [];
  if (tipo === 'lamina' || tipo === 'lamina2' || tipo === 'curta') {
    const L = tipo === 'curta' ? 0.3 : 0.48, cor = tipo === 'lamina2' ? 0xd8dde4 : 0xb8bcc2;
    f.push(p(cil(0.022, 0.022, 0.15), 0x5e4230, [0, 0, 0]));
    m.push(p(caixa(0.1, 0.025, 0.035), 0x3a3a3c, [0, 0.085, 0]));
    for (let i = 0; i < 4; i++) m.push(p(caixa(0.012, L / 4 + 0.01, 0.065 - i * 0.008), cor, [0, 0.1 + (i + 0.5) * L / 4, i * i * 0.008], [i * 0.07, 0, 0]));
    m.push(p(cone(0.02, 0.1, 4), 0xe8ecf0, [0, 0.14 + L, 0.1], [0.3, 0, 0], [0.4, 1, 1.4]));
  } else if (tipo === 'lanca' || tipo === 'lancaLonga') {
    const L = tipo === 'lanca' ? 2.2 : 2.4;
    f.push(p(cil(0.022, 0.022, L - 0.3), 0x4a3524, [0, 0.25, 0]), p(cil(0.04, 0.03, 0.18), faixa, [0, L / 2 - 0.1, 0]));
    m.push(p(cone(0.07, 0.3, 3), 0xc9ced6, [0, L / 2 + 0.25, 0]));
  } else if (tipo === 'rifle' || tipo === 'rifleLongo') {
    const L = tipo === 'rifle' ? 0.95 : 1.3;
    f.push(p(caixa(0.06, 0.12, L * 0.55), 0x2e2e33, [0, 0.02, L * 0.08]), p(caixa(0.05, 0.14, 0.18), 0x2e2e33, [0, -0.02, -L * 0.24]));
    m.push(p(cil(0.018, 0.018, L * 0.45), 0x55565a, [0, 0.04, L * 0.55], [Math.PI / 2, 0, 0]));
    f.push(p(caixa(0.04, 0.16, 0.07), 0x4a6a8a, [0, -0.08, L * 0.14], [0.3, 0, 0]), p(caixa(0.07, 0.03, L * 0.3), 0x4a6a8a, [0, 0.09, L * 0.1]));
    if (tipo === 'rifleLongo') m.push(p(cil(0.035, 0.035, 0.25), 0x3a3a3c, [0, 0.14, L * 0.1], [Math.PI / 2, 0, 0]));
    b.push(p(esf(0.018, 6), 0xff3020, [0, 0.07, L * 0.77]));
  } else if (tipo === 'cabo' || tipo === 'cabo2') {
    for (const x of tipo === 'cabo2' ? [-0.07, 0.07] : [0]) {
      m.push(p(cil(0.055, 0.055, 0.8), 0x55565a, [x, 0.02, 0.15], [Math.PI / 2, 0, 0]));
      for (let i = 0; i < 3; i++) { const a = i * 2.09; m.push(p(cone(0.02, 0.17, 4), 0xc9ced6, [x + Math.cos(a) * 0.06, 0.02 + Math.sin(a) * 0.06, 0.6], [Math.PI / 2 - Math.sin(a) * 0.4, 0, -Math.cos(a) * 0.4])); }
    }
    f.push(p(cil(0.11, 0.11, 0.09), 0x6b4f35, [tipo === 'cabo2' ? 0.17 : 0.11, 0, 0.05], [0, 0, Math.PI / 2]), p(caixa(0.04, 0.14, 0.06), 0x2e2e33, [0, -0.07, 0]));
  } else if (tipo === 'cantil') {
    f.push(p(cil(0.06, 0.06, 0.17), 0x6e7b7a), p(cil(0.025, 0.025, 0.05), 0x3a3a3c, [0, 0.11, 0]));
  } else if (tipo === 'tambor') {
    f.push(p(cil(0.14, 0.14, 0.1), 0x5e4230), p(cil(0.13, 0.13, 0.11), 0xd8c4a0));
  } else if (tipo === 'martelo') {
    f.push(p(cil(0.018, 0.018, 0.34), 0x4a3524, [0, 0.1, 0]), p(caixa(0.14, 0.08, 0.08), 0x3a3a3c, [0, 0.28, 0]));
  } else if (tipo === 'comida') f.push(p(esf(0.06, 7), 0x8a4a2a), p(esf(0.05, 7), 0x6e3a20, [0.05, 0.03, 0]));
  if (f.length) g.add(malha(f)); if (m.length) g.add(malha(m, MAT.metal)); if (b.length) g.add(malha(b, MAT.brilho, false));
  return g;
}

export function simboloConsorcio(cor = 0x4a6a8a, r = 0.14) {
  return [p(toro(r, r * 0.14, 18), cor), p(caixa(r * 2.4, r * 0.16, r * 0.2), cor, [0, 0, 0], [0, 0, 0.6])];
}

/* Humanoide genérico. Juntas devolvidas em h.j: quadril, tronco, pescoco, ombroE/D, cotoveloE/D, maoE/D, coxaE/D, joelhoE/D, peE/D, capa[] e lenco[]. */
export function criarHumano(o = {}) {
  const {
    altura = 1.8, ombros = 0.46, grosso = 1, pele = 0xa9744f, roupa = 0x3a3a3c, junta = 0x2a2a2c, bota = 0x5e4230, luva = null,
    capa = null, capaComp = 1.05, lenco = null, oculos = false, capacete = null, visor = null, cabelo = null, barba = null,
    cinto = 0x4a3524, mochila = null, peitoral = null, borda = null, tubos = false,
  } = o;
  const raiz = new THREE.Group(), corpo = grupo(raiz);
  corpo.scale.setScalar(altura / 1.8);
  const j = {};
  const gr = (pai, x, y, z, listas) => {
    const g = grupo(pai, x, y, z);
    for (const [k, l] of Object.entries(listas)) if (l.length) g.add(malha(l, MAT[k], k !== 'brilho'));
    return g;
  };
  j.quadril = grupo(corpo, 0, 0.93, 0);
  j.quadril.add(malha([p(caixa(0.3 * grosso, 0.16, 0.19 * grosso), roupa), p(caixa(0.32 * grosso, 0.07, 0.21 * grosso), cinto, [0, 0.07, 0]), p(caixa(0.06, 0.05, 0.02), 0x8a8a90, [0, 0.07, 0.11 * grosso])]));
  // tronco
  const tr = { fosco: [], pano: [], metal: [], brilho: [] };
  tr.fosco.push(p(cil(ombros * 0.43, 0.135 * grosso, 0.42, 10), roupa, [0, 0.27, 0], [0, 0, 0], [1, 1, 0.62 * grosso]),
    p(esf(ombros * 0.43, 10), roupa, [0, 0.47, 0], [0, 0, 0], [1, 0.45, 0.62 * grosso]), p(cil(0.14 * grosso, 0.15 * grosso, 0.09), junta, [0, 0.06, 0], [0, 0, 0], [1, 1, 0.7]));
  if (tubos) for (const s of [-1, 1]) tr.fosco.push(p(cil(0.014, 0.014, 0.46), 0x55565a, [s * 0.15, 0.27, 0.045], [0, 0, -s * 0.1]), p(cil(0.011, 0.011, 0.2), 0x55565a, [s * 0.09, 0.3, 0.115], [0, 0, s * 0.7]));
  if (peitoral != null) {
    tr.metal.push(p(cil(ombros * 0.46, 0.17 * grosso, 0.34, 8), peitoral, [0, 0.31, 0], [0, 0, 0], [1, 1, 0.72 * grosso]));
    if (borda != null) tr.metal.push(p(caixa(ombros * 0.8, 0.05, 0.03), borda, [0, 0.42, 0.14 * grosso]), p(caixa(0.05, 0.26, 0.03), borda, [0, 0.3, 0.14 * grosso]));
  }
  if (mochila != null) {
    tr.fosco.push(p(caixa(0.32, 0.36, 0.17), mochila, [0, 0.29, -0.2 * grosso]), p(caixa(0.33, 0.1, 0.19), 0x553d28, [0, 0.45, -0.2 * grosso]));
    for (const s of [-1, 1]) tr.fosco.push(p(caixa(0.045, 0.52, 0.02), 0x4a3524, [0, 0.29, 0.125 * grosso], [0, 0, s * 0.62]));
    tr.metal.push(p(esf(0.028, 6), 0xc9a227, [0.14, 0.12, -0.3 * grosso]));
  }
  if (lenco != null) tr.pano.push(p(cil(0.09, 0.15, 0.1, 10, true), lenco, [0, 0.53, 0.005]));
  j.tronco = gr(j.quadril, 0, 0.08, 0, tr);
  // cinto: cantil à direita e bolsa à esquerda
  if (mochila != null) j.quadril.add(malha([p(cil(0.062, 0.062, 0.17), 0x6e7b7a, [-0.2, -0.02, -0.02]), p(cil(0.025, 0.025, 0.04), 0x3a3a3c, [-0.2, 0.09, -0.02]), p(caixa(0.1, 0.12, 0.09), 0x6b4f35, [0.2, 0, -0.01])]));
  // cabeça
  const c = { fosco: [], metal: [], brilho: [], pano: [] };
  c.fosco.push(p(cil(0.05, 0.06, 0.09), junta, [0, 0.02, 0]), p(esf(0.115, 12), capacete ?? pele, [0, 0.16, 0], [0, 0, 0], [0.95, 1.14, 1]));
  if (capacete == null) {
    for (const s of [-1, 1]) c.fosco.push(p(esf(0.014, 6), 0x20140c, [s * 0.042, 0.175, 0.106]));
    c.fosco.push(p(cone(0.018, 0.05, 4), pele, [0, 0.145, 0.12], [Math.PI / 2, 0, 0]));
  }
  if (cabelo != null) c.fosco.push(p(new THREE.SphereGeometry(0.126, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.55), cabelo, [0, 0.185, -0.012], [-0.35, 0, 0], [0.97, 1.08, 1.04]));
  if (barba != null) c.fosco.push(p(esf(0.085, 8), barba, [0, 0.082, 0.055], [0, 0, 0], [1, 0.9, 0.8]));
  if (visor != null) c.metal.push(p(caixa(0.19, 0.038, 0.05), visor, [0, 0.175, 0.095]));
  if (lenco != null) {
    c.pano.push(p(new THREE.SphereGeometry(0.124, 12, 8, 0, Math.PI * 2, Math.PI * 0.52, Math.PI * 0.4), lenco, [0, 0.165, 0.004], [0, 0, 0], [0.98, 1.14, 1.05]));
    c.pano.push(p(new THREE.SphereGeometry(0.135, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.42), capa ?? lenco, [0, 0.175, -0.016], [-0.28, 0, 0], [1, 1.12, 1.08])); // capuz
  }
  if (oculos) {
    c.fosco.push(p(toro(0.122, 0.011, 20), 0x222222, [0, 0.183, 0], [Math.PI / 2, 0, 0]));
    for (const s of [-1, 1]) { c.fosco.push(p(cil(0.036, 0.036, 0.03, 10), 0x222222, [s * 0.043, 0.182, 0.11], [Math.PI / 2, 0, 0])); c.brilho.push(p(cil(0.027, 0.027, 0.005, 10), 0xd8901f, [s * 0.043, 0.182, 0.128], [Math.PI / 2, 0, 0])); }
  }
  j.pescoco = gr(j.tronco, 0, 0.52, 0, c);
  // membros
  for (const [lado, s] of [['E', 1], ['D', -1]]) {
    j['ombro' + lado] = gr(j.tronco, s * (ombros / 2), 0.44, 0, {
      fosco: [p(capsula(0.052 * grosso, 0.23), roupa, [0, -0.15, 0]), p(esf(0.062 * grosso, 8), roupa)],
      metal: peitoral != null ? [p(esf(0.092 * grosso, 8), peitoral, [s * 0.015, 0.02, 0], [0, 0, 0], [1.1, 0.8, 1]), ...(borda != null ? [p(toro(0.08 * grosso, 0.01, 14), borda, [s * 0.02, -0.02, 0], [Math.PI / 2, 0, 0])] : [])] : [],
    });
    j['cotovelo' + lado] = gr(j['ombro' + lado], 0, -0.32, 0, { fosco: [p(esf(0.052 * grosso, 8), junta), p(capsula(0.044 * grosso, 0.2), roupa, [0, -0.14, 0])] });
    j['mao' + lado] = gr(j['cotovelo' + lado], 0, -0.29, 0, { fosco: [p(esf(0.044, 8), luva ?? pele, [0, -0.03, 0.005], [0, 0, 0], [0.8, 1.15, 1]), p(capsula(0.014, 0.035), luva ?? pele, [-s * 0.03, -0.025, 0.028], [0.5, 0, -s * 0.4])] });
    j['coxa' + lado] = gr(j.quadril, s * 0.095 * grosso, -0.03, 0, { fosco: [p(capsula(0.074 * grosso, 0.3), roupa, [0, -0.2, 0])] });
    j['joelho' + lado] = gr(j['coxa' + lado], 0, -0.43, 0, {
      fosco: [p(esf(0.067 * grosso, 8), junta), p(capsula(0.055 * grosso, 0.25), roupa, [0, -0.17, 0]), p(cil(0.066 * grosso, 0.058 * grosso, 0.22), bota, [0, -0.31, 0])],
    });
    j['pe' + lado] = gr(j['joelho' + lado], 0, -0.42, 0, { fosco: [p(caixa(0.11 * grosso, 0.075, 0.22), bota, [0, -0.005, 0.045]), p(caixa(0.115 * grosso, 0.028, 0.23), 0x241a12, [0, -0.047, 0.045])] });
  }
  // capa: 5 faixas verticais, cada uma com 3 segmentos para ondular com atraso
  j.capa = [];
  if (capa != null) {
    const larg = 0.7 * (ombros / 0.46), seg = capaComp / 3;
    for (let f = 0; f < 5; f++) {
      const cadeia = []; let pai = j.tronco;
      for (let k = 0; k < 3; k++) {
        const w = (larg / 5) * (1 + k * 0.13), irregular = k === 2 ? 0.05 * Math.sin(f * 2.7 + 1) : 0;
        const geo = new THREE.PlaneGeometry(w * 1.12, seg + irregular, 1, 1);
        const g = grupo(pai, k === 0 ? (f - 2) * (larg / 5) * 0.92 : (f - 2) * 0.014, k === 0 ? 0.5 : -seg, k === 0 ? -0.135 - 0.07 * (mochila != null) - Math.abs(2 - f) * -0.008 : 0);
        g.add(malha([p(geo, k === 2 && f % 2 ? new THREE.Color(capa).multiplyScalar(0.86) : capa, [0, -(seg + irregular) / 2, 0])], MAT.pano));
        cadeia.push(g); pai = g;
      }
      j.capa.push(cadeia);
    }
  }
  j.lenco = [];
  if (lenco != null) {
    let pai = j.pescoco;
    for (let k = 0; k < 3; k++) {
      const g = grupo(pai, k ? 0 : 0.05, k ? -0.14 : 0.06, k ? 0 : -0.12);
      g.add(malha([p(new THREE.PlaneGeometry(0.09 - k * 0.022, 0.15), lenco, [0, -0.072, 0])], MAT.pano));
      j.lenco.push(g); pai = g;
    }
  }
  const h = { raiz, corpo, j, altura, item: null, anim: { fase: 0, vel: 0, agacha: 0, ar: 0, capaV: 0, lado: 0, respira: Math.random() * 9 } };
  h.segurar = (tipo, faixa) => {
    if (h.tipoItem === tipo) return;
    h.tipoItem = tipo;
    if (h.item) { h.item.parent.remove(h.item); h.item.traverse((x) => x.geometry?.dispose()); h.item = null; }
    if (tipo) { h.item = criarItemMao(tipo, faixa); h.item.position.set(0, -0.04, 0.01); if (/rifle|cabo/.test(tipo)) h.item.rotation.x = Math.PI / 2; else h.item.rotation.x = Math.PI * 0.42; j.maoD.add(h.item); }
  };
  h.braco = (cor) => j.ombroE.add(malha([p(cil(0.068, 0.066, 0.07), cor, [0, -0.14, 0])]));
  return h;
}

export const criarPersonagemPrincipal = () => criarHumano({ capa: 0xb8956a, lenco: 0x8a6a45, oculos: true, mochila: 0x6b4f35, tubos: true });
export function criarAliado(i = 0, comMascara = true) {
  const capas = [0xa98a5f, 0xb39468, 0xc4a878, 0xb89c70, 0xae9066], lencos = [0xa63d2e, 0x2e6e6a, 0xc9862b, 0x5b4a7a, 0x7a7a72];
  const fem = i % 2 === 1;
  const h = criarHumano({
    altura: 1.65 + ((i * 37) % 26) / 100, ombros: fem ? 0.4 : 0.47, grosso: fem ? 0.92 : 1.02, pele: PELES[i % 4], tubos: true, mochila: 0x6b4f35,
    capa: capas[i % 5], lenco: comMascara ? lencos[i % 5] : null, oculos: comMascara, cabelo: comMascara ? null : [0x1c130c, 0x2e2018, 0x777069][i % 3],
  });
  h.braco(0xffb02e);
  return h;
}
export function criarMorador(i = 0, o = {}) {
  const cores = [0x9a7b55, 0x7a5c3e, 0xb09a72, 0x6e6250];
  return criarHumano({ altura: 1.6 + ((i * 29) % 25) / 100, grosso: 1.05, ombros: i % 2 ? 0.4 : 0.46, roupa: cores[i % 4], junta: cores[(i + 1) % 4], pele: PELES[(i + 1) % 4], cabelo: [0x1c130c, 0x2e2018, 0x8a827a, 0x14100c][i % 4], ...o });
}
export const criarMira = () => {
  const h = criarHumano({ altura: 1.74, ombros: 0.41, grosso: 0.93, roupa: 0xb8956a, junta: 0x8f7350, capa: 0xa98a5f, lenco: null, cabelo: 0x24160e, mochila: 0x6b4f35, pele: 0xa9744f });
  h.j.tronco.add(malha([p(cil(0.09, 0.14, 0.1, 10, true), 0x2e7d74, [0, 0.53, 0]), p(cil(0.02, 0.02, 2.2), 0x4a3524, [0.02, 0.2, -0.32], [0, 0, 0.5]), p(cone(0.06, 0.28, 3), 0xc9ced6, [-0.52, 1.18, -0.32], [0, 0, 0.5])]));
  h.j.pescoco.add(malha([p(toro(0.12, 0.011), 0x222222, [0, 0.25, 0], [Math.PI / 2, 0, 0]), p(cil(0.03, 0.03, 0.03), 0xd8901f, [-0.04, 0.255, 0.11], [1.2, 0, 0]), p(cil(0.03, 0.03, 0.03), 0xd8901f, [0.04, 0.255, 0.11], [1.2, 0, 0])]));
  return h;
};
export const criarTomas = () => {
  const h = criarHumano({ altura: 1.7, roupa: 0x8a7458, junta: 0x6e5c44, capa: 0x6b4a2f, cabelo: 0xe4ded2, barba: 0xeae6dc, pele: 0x8a5a3c });
  h.j.maoD.add(malha([p(cil(0.02, 0.026, 1.0), 0xe0d5bc, [0, -0.36, 0.03]), p(esf(0.04, 7), 0xe0d5bc, [0, 0.14, 0.03])]));
  return h;
};
export const criarLia = () => {
  const h = criarHumano({ altura: 1.72, grosso: 1.18, ombros: 0.47, roupa: 0x7a5c3e, cabelo: 0x2e1a10, pele: 0xc08a5e });
  h.j.tronco.add(malha([p(caixa(0.3, 0.5, 0.03), 0x7a4a28, [0, 0.15, 0.135]), p(caixa(0.04, 0.2, 0.02), 0x4a3524, [0.1, 0.45, 0.13]), p(caixa(0.04, 0.2, 0.02), 0x4a3524, [-0.1, 0.45, 0.13])]));
  h.segurar('martelo');
  return h;
};
export function criarSoldado() {
  const h = criarHumano({ altura: 1.82, roupa: 0x8b8880, junta: 0x33333a, bota: 0x3a3a40, luva: 0x2a2a2e, peitoral: 0xd8d2c4, borda: 0x4a6a8a, capacete: 0xd8d2c4, visor: 0x1a1a1e });
  h.j.tronco.add(malha([p(caixa(0.3, 0.38, 0.16), 0xb8b3a8, [0, 0.3, -0.21]), p(caixa(0.31, 0.06, 0.17), 0x4a6a8a, [0, 0.4, -0.21])]));
  h.segurar('rifle');
  return h;
}
export function criarGuarda() {
  const h = criarHumano({ altura: 1.95, ombros: 0.65, grosso: 1.4, roupa: 0x1e1e24, junta: 0x141418, bota: 0x1e1e24, luva: 0x1e1e24, peitoral: 0x26262e, borda: 0x24344e, capacete: 0x1e1e24, visor: 0x24344e });
  const escudo = grupo(h.j.cotoveloE, 0.06, -0.2, 0.16);
  escudo.add(malha([p(caixa(0.7, 1.3, 0.06), 0x1e1e24), p(caixa(0.62, 1.22, 0.02), 0x24344e, [0, 0, 0.035])], MAT.metal), malha(simboloConsorcio(0xc8d4e0, 0.18).map((g) => g.translate(0, 0.1, 0.055))));
  h.escudoObj = escudo;
  h.segurar('lancaLonga', 0x24344e);
  return h;
}
export function criarAtirador() {
  const h = criarHumano({ altura: 1.78, grosso: 0.82, ombros: 0.4, roupa: 0x6a6a6e, junta: 0x55555a, bota: 0x3c3c40, capa: 0x4a4a4e, capaComp: 0.7, capacete: 0x55555a });
  h.j.pescoco.add(malha([p(esf(0.032, 8), 0xff2a1a, [-0.042, 0.182, 0.115])], MAT.brilho, false), malha([p(cil(0.048, 0.048, 0.04), 0x2a2a2e, [-0.042, 0.182, 0.095], [Math.PI / 2, 0, 0])]));
  h.segurar('rifleLongo');
  return h;
}
export function criarSaqueador() {
  const h = criarHumano({ altura: 1.75, grosso: 0.9, roupa: 0x6e2430, junta: 0x8a4a2a, bota: 0x4a2a1c, lenco: 0x7a6a52, pele: 0x8a5a3c });
  h.j.tronco.add(malha([0, 1, 2, 3].map((i) => p(toro(0.155 - i * 0.006, 0.022, 14), i % 2 ? 0x8a4a2a : 0x6e2430, [0, 0.1 + i * 0.11, 0], [Math.PI / 2 + (i % 2 ? 0.2 : -0.15), 0, 0], [1.05 + i * 0.07, 0.75, 1]))));
  h.segurar('curta');
  const l2 = criarItemMao('curta'); l2.position.y = -0.04; l2.rotation.x = Math.PI * 0.42; h.j.maoE.add(l2);
  h.curvado = 0.45;
  return h;
}
export function criarComandante() {
  const h = criarHumano({ altura: 1.92, grosso: 1.15, ombros: 0.52, roupa: 0xd8d4c8, junta: 0x9a8a50, bota: 0xc9a227, luva: 0xede8dc, peitoral: 0xede8dc, borda: 0xc9a227, capacete: 0xede8dc, visor: 0x2a2418, capa: 0xc9a227, capaComp: 0.75 });
  h.j.pescoco.add(malha([p(caixa(0.03, 0.09, 0.24), 0xc9a227, [0, 0.31, -0.01]), p(caixa(0.028, 0.06, 0.1), 0xc9a227, [0, 0.36, -0.03]), p(caixa(0.012, 0.06, 0.012), 0x8a4a3a, [0.05, 0.13, 0.115], [0, 0, 0.5])], MAT.metal));
  h.j.cotoveloE.add(malha([p(cil(0.3, 0.3, 0.04, 18), 0xc9a227, [0.09, -0.14, 0.05], [0, 0, Math.PI / 2]), p(esf(0.08), 0xe8c858, [0.12, -0.14, 0.05])], MAT.metal));
  h.segurar('lamina2'); h.item.scale.setScalar(1.55);
  return h;
}
export function criarImperador() {
  const h = criarHumano({ altura: 1.9, grosso: 0.9, ombros: 0.44, roupa: 0xe8e4da, junta: 0xc9a227, bota: 0x1a1a20, luva: 0x101014, pele: 0xe3cdbd, cabelo: 0xf0eee8, barba: 0xeceae4, peitoral: 0x4a6b8a, borda: 0xc9a227, capa: 0x1e2e4a, capaComp: 1.5 });
  h.j.quadril.add(malha([p(cil(0.17, 0.27, 0.82, 14, true), 0xe8e4da, [0, -0.38, 0]), p(toro(0.27, 0.014, 24), 0xc9a227, [0, -0.79, 0], [Math.PI / 2, 0, 0])], MAT.pano));
  h.j.tronco.add(malha(simboloConsorcio(0xc9a227, 0.06).map((g) => g.translate(0, 0.33, 0.14)), MAT.metal));
  h.j.maoD.add(malha([p(esf(0.022, 6), 0xffb02e, [0, -0.04, 0.052])], MAT.brilho, false));
  h.j.pescoco.scale.set(0.95, 1.08, 0.95);
  return h;
}
export function criarDrone() {
  const raiz = new THREE.Group(), corpo = grupo(raiz);
  corpo.add(malha([p(esf(0.3, 14), 0x4a6b8a, [0, 0, 0], [0, 0, 0], [1, 0.6, 1])], MAT.metal), malha([p(esf(0.09, 8), 0xd63a2e, [0, -0.15, 0.12])], MAT.brilho, false));
  const anel = grupo(corpo); anel.add(malha([p(toro(0.4, 0.025, 24), 0x8aa0b8, [0, 0, 0], [Math.PI / 2, 0, 0]), p(esf(0.04), 0xd8d2c4, [0.4, 0, 0])], MAT.metal));
  return { raiz, corpo, anel, altura: 0.6, drone: true };
}
