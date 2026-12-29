// Jogador: movimento suave, escalada, pulo, câmera 3ª/1ª pessoa, interações e itens na mão.
import * as THREE from 'three';
import { G, dificuldade, gravarSave } from './estado.js';
import { E, segurando, apertou } from './entrada.js';
import { chao, empurrar, solido, altura, naRocha, limitar, poeira, pegada } from './mundo.js';
import { criarPersonagemPrincipal, criarItemMao } from './modelos/personagens.js';
import { toro, p, malha, caixa, cil, cone, capsula, MAT } from './modelos/comum.js';
import { animar, acao } from './animacao.js';
import { clamp, lerp, suave, amortecer, difAng } from './util.js';
import { tem, selecionado } from './inventario.js';
import { beber, comer } from './sobrevivencia.js';
import { som } from './som.js';

const GRAV = 14;
export function criarJogador(scene) {
  const J = (G.jogador = {
    pos: new THREE.Vector3(), yaw: 0, camYaw: 0, camPitch: 0.18, u: 0, velMax: 4, velocidade: 0, dirX: 0, dirZ: 1,
    vy: 0, noAr: false, agachado: false, escalando: null, ocupado: 0, montado: null, morto: false, semDano: 99, pouso: 0, preparaPulo: 0,
    primeira: false, camPos: new THREE.Vector3(), camAlvo: new THREE.Vector3(), tremor: 0, escudoT: 0, escudoCD: 0, ataqueT: 0, combo: 0, defendendo: false, lanterna: false, vento: 0.12, segura: 0,
  });
  J.grupo = new THREE.Group(); scene.add(J.grupo);
  J.lanternaLuz = new THREE.SpotLight(0xfff0d0, 0, 14, 0.6, 0.5, 1); J.lanternaAlvo = new THREE.Object3D(); J.lanternaLuz.target = J.lanternaAlvo; scene.add(J.lanternaLuz, J.lanternaAlvo);
  const sm = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { t: { value: 0 } },
    vertexShader: 'varying vec2 u; uniform float t; void main(){u=uv; vec3 p=position; p.z+=sin(p.y*7.+t*6.)*.025+sin(p.x*9.-t*5.)*.02; gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}',
    fragmentShader: 'varying vec2 u; uniform float t; void main(){ vec2 d=abs(u-.5)*2.; float e=pow(max(d.x,d.y),4.); float l=.5+.5*sin(u.y*40.-t*8.); gl_FragColor=vec4(1.,.69,.18,.16+e*.6+l*.05); }',
  });
  J.parede = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 1.9, 12, 16), sm); J.parede.position.set(0, 1.0, 0.75); J.parede.visible = false; J.grupo.add(J.parede);
  G.vestir = vestir;
  vestir();
  J.vista = new THREE.Group(); J.vista.visible = false; G.camera.add(J.vista);
  return J;
}
// Reconstrói o modelo com os equipamentos vestidos.
export function vestir() {
  const J = G.jogador; if (!J) return;
  const s = G.s || { itens: {}, flags: {} };
  const chave = ['traje1', 'traje2', 'botas', 'escudo', 'mochilaG'].map((k) => (s.itens[k] ? 1 : 0)).join('') + (s.flags.lencoVigia ? 'v' : '');
  if (J.chaveRoupa === chave) return;
  J.chaveRoupa = chave;
  if (J.h) { J.grupo.remove(J.h.raiz); J.h.raiz.traverse((o) => o.geometry?.dispose()); }
  const h = (J.h = criarPersonagemPrincipal());
  if (s.flags.lencoVigia) { h.j.tronco.add(malha([p(toro(0.092, 0.034, 20), 0x2e7d74, [0, 0.385, 0.018], [Math.PI / 2, 0, 0])], MAT.pano)); for (const seg of h.j.lenco) seg.children.forEach((m) => { if (m.isMesh) { const c = m.geometry.attributes.color, verde = new THREE.Color(0x2e7d74); for (let i = 0; i < c.count; i++) c.setXYZ(i, verde.r, verde.g, verde.b); } }); }
  if (s.itens.traje1 || s.itens.traje2) h.j.tronco.add(malha([p(caixa(0.22, 0.2, 0.04), s.itens.traje2 ? 0x2a4a58 : 0x55565a, [0, 0.33, 0.13])], MAT.metal));
  if (s.itens.botas) for (const pe of [h.j.peE, h.j.peD]) pe.add(malha([-1, 0, 1].map((i) => p(cone(0.014, 0.09, 4), 0xc9ced6, [i * 0.038, -0.05, 0.17], [1.9, 0, 0])), MAT.metal));
  if (s.itens.escudo) h.j.cotoveloE.add(malha([p(cil(0.06, 0.06, 0.1, 10), 0x55565a, [0, -0.17, 0]), p(caixa(0.04, 0.04, 0.02), 0xffb02e, [0, -0.17, 0.065])], MAT.metal));
  if (s.itens.mochilaG) h.j.tronco.add(malha([p(caixa(0.36, 0.2, 0.2), 0x7a5c3e, [0, 0.06, -0.22]), p(cil(0.07, 0.07, 0.4), 0x8a6a45, [0, 0.45, -0.22], [0, 0, Math.PI / 2])]));
  J.grupo.add(h.raiz);
  J.itemMostrado = undefined;
}
export function teleportar(x, z, y) {
  const J = G.jogador;
  J.pos.set(x, y ?? chao(x, z), z); J.vy = 0; J.noAr = false; J.escalando = null; J.u = 0; J.velocidade = 0; J.topoQueda = J.pos.y;
  J.camPos.set(0, 0, 0);
}

export function ferir(dano, origem, motivo) {
  const J = G.jogador, s = G.s;
  if (J.morto || G.cena || G.imortal) return;
  s.vida -= dano * dificuldade().dano; J.semDano = 0; J.tremor = Math.max(J.tremor, 0.35); som('dano');
  const a = J.h.anim; a.dano = 0.35;
  if (origem) { const ang = Math.atan2(origem.x - J.pos.x, origem.z - J.pos.z); a.danoLado = Math.sign(difAng(J.yaw, ang)) || 1; G.flashDano?.(difAng(J.camYaw, ang)); } else G.flashDano?.(Math.PI);
  G.hudSujo = true;
  if (s.vida <= 0) morrer(motivo || 'Os soldados do Consórcio te derrubaram');
}
export function morrer(motivo) {
  const J = G.jogador;
  if (J.morto) return;
  J.morto = 0.001; J.motivo = motivo; G.s.vida = 0; G.s.stats.mortes++; J.montado = null; J.escalando = null; J.escudoT = 0; J.grupo.visible = true;
  G.aoMorrer?.(motivo);
}
// "Recomeçar na base" (seção 15.1)
export function renascer() {
  const s = G.s, J = G.jogador;
  if (s.ambar > 0) s.saco = { x: J.pos.x, z: J.pos.z, ambar: s.ambar, t: 600 };
  s.ambar = 0; s.vida = 100; s.agua = 50; J.morto = false; J.ocupado = 0;
  J.h.corpo.rotation.z = 0; J.h.anim.acao = null;
  s.hora += 2 / 24; if (s.hora >= 1) { s.hora -= 1; s.dia++; }
  const a = s.acamp;
  const usaAcamp = a && Math.hypot(a.x - J.pos.x, a.z - J.pos.z) < Math.hypot(G.cama.x - J.pos.x, G.cama.z - J.pos.z);
  const d = usaAcamp ? { x: a.x + 2.2, z: a.z + 1 } : G.cama;
  teleportar(d.x, d.z);
  G.aoRenascer?.();
  gravarSave();
}

/* ---------- interações ---------- */
function atualizarInteracao(dt) {
  const J = G.jogador;
  let melhor = null;
  if (!J.morto && !J.montado && !J.escalando) for (const fn of G.provedores) {
    const c = fn(J.pos);
    if (c && (!melhor || c.d - (c.prio || 0) < melhor.d - (melhor.prio || 0))) melhor = c;
  }
  J.alvo = melhor;
  if (!melhor) { J.segura = 0; if (J.h.anim.acao?.nome === 'coletar') J.h.anim.acao = null; return; }
  if (melhor.dur) {
    if (segurando('interagir') && J.velocidade < 0.5) {
      J.segura += dt / melhor.dur;
      if (melhor.pose && J.h.anim.acao?.nome !== melhor.pose) acao(J.h, melhor.pose, 0);
      J.coletando = melhor.pose === 'coletar';
      if (J.segura >= 1) { J.segura = 0; melhor.agir(); }
    } else { J.segura = 0; if (J.h.anim.acao?.nome === melhor.pose) J.h.anim.acao = null; }
  } else if (apertou('interagir')) { J.segura = 0; melhor.agir(); }
}

/* ---------- itens na mão e ações de teclado ---------- */
const MAO = { lamina: 'lamina', lamina2: 'lamina2', lanca: 'lanca', tambor: 'tambor', cabo: 'cabo', cabo2: 'cabo2', cantil: 'cantil', coletora: 'martelo', tamaras: 'comida', racao: 'comida' };
function atualizarItens(dt) {
  const J = G.jogador, s = G.s;
  if (E.roda) { s.sel = (s.sel + E.roda + 8) % 8; G.hudSujo = true; G.mostrarNome?.(); }
  for (let i = 0; i < 8; i++) if (E.novo.has('Digit' + (i + 1))) { s.sel = i; G.hudSujo = true; G.mostrarNome?.(); }
  const id = J.bebendo > 0 ? 'cantil' : selecionado();
  if (id !== J.itemMostrado) {
    if (J.itemMostrado !== undefined && id !== 'cantil' && !J.h.anim.acao) acao(J.h, 'trocar', 0.35);
    J.itemMostrado = id;
    J.h.segurar(J.montado ? null : MAO[id] || null);
    // vista em primeira pessoa: mãos e item
    J.vista.children.slice().forEach((c) => { J.vista.remove(c); c.traverse((o) => o.geometry?.dispose()); });
    for (const x of [-0.22, 0.22]) J.vista.add(malha([p(capsula(0.035, 0.22), 0x3a3a3c, [x, -0.27, -0.45], [-1.2, 0, x * 0.8]), p(capsula(0.035, 0.03), 0xa9744f, [x * 0.82, -0.22, -0.61])], MAT.fosco, false));
    if (MAO[id]) { const it = criarItemMao(MAO[id]); it.position.set(0.18, -0.2, -0.62); it.rotation.set(/cabo/.test(id) ? -1.45 : -0.5, 0, 0); if (/cabo/.test(id)) it.rotation.set(0, Math.PI, 0); J.vista.add(it); }
  }
  if (J.morto || J.montado) return;
  if (apertou('beber')) beber();
  if (E.clique && G.ui?.livre()) {
    if (id === 'cantil') beber(); else if (id === 'tamaras' || id === 'racao') comer(id); else if (id === 'coletora') G.colocarColetora?.();
  }
  if (apertou('lanterna')) { J.lanterna = !J.lanterna; som('estalo'); }
  if (apertou('escudo')) {
    if (!tem('escudo')) G.avisar('Você não tem o escudo de energia', '🛡');
    else if (J.escudoCD <= 0 && J.escudoT <= 0) { J.escudoT = 8; som('cristal'); } else if (J.escudoT > 0) J.escudoT = 0.001;
  }
}

/* ---------- movimento ---------- */
const _d = new THREE.Vector3();
function mover(dt) {
  const J = G.jogador, s = G.s, P = J.pos;
  let fx = 0, fz = 0;
  if (!J.morto && !G.cena) { fz = (segurando('frente') ? 1 : 0) - (segurando('tras') ? 1 : 0); fx = (segurando('dir') ? 1 : 0) - (segurando('esq') ? 1 : 0); }
  // olhar
  if (!G.cena) {
    J.camYaw -= E.mx * 0.0022 * G.cfg.sens;
    J.camPitch = clamp(J.camPitch + E.my * 0.002 * G.cfg.sens * (G.cfg.inverterY ? -1 : 1), -1.1, 1.25);
  }
  if (G.cfg.agacharAlterna) { if (apertou('agachar')) J.agachaLig = !J.agachaLig; J.agachado = !!J.agachaLig; } else J.agachado = segurando('agachar');
  if (G.cfg.correrAlterna) { if (apertou('correr')) J.correLig = !J.correLig; }
  const querCorrer = (G.cfg.correrAlterna ? J.correLig : segurando('correr')) && !J.agachado && !J.cansado && s.agua >= 30 && !(J.ocupado > 0);
  J.ocupado -= dt; J.bebendo -= dt;

  if (J.escalando) {
    const c = J.escalando, dx = c.x - P.x, dz = c.z - P.z, d = Math.hypot(dx, dz) || 1;
    J.yaw += difAng(J.yaw, Math.atan2(dx, dz)) * Math.min(1, dt * 12);
    P.x = c.x - (dx / d) * (c.r + 0.3); P.z = c.z - (dz / d) * (c.r + 0.3);
    P.y += fz * 0.8 * dt * (J.morto ? 0 : 1) * (G.imortal ? 8 : 1.6);
    J.velocidade = 0; J.u = 0;
    if (fz > 0 && Math.random() < dt * 6) poeira(_d.set(P.x, P.y + 1.6, P.z), { n: 3, cor: 0xb09070, tam: 0.12, sobe: -0.3, vida: 0.8 });
    if (P.y >= c.topo - 1.1) { P.x = c.x - (dx / d) * (c.r - 0.8); P.z = c.z - (dz / d) * (c.r - 0.8); P.y = c.topo; J.escalando = null; J.topoQueda = P.y; J.pouso = 0.25; som('rocha'); }
    else if (P.y <= altura(P.x, P.z) || apertou('pular') || J.morto) { J.escalando = null; J.topoQueda = P.y; J.noAr = true; }
    return;
  }
  const andando = fx || fz;
  if (andando) {
    const s0 = Math.sin(J.camYaw), c0 = Math.cos(J.camYaw), n = Math.hypot(fx, fz);
    J.dirX = (s0 * fz - c0 * fx) / n; J.dirZ = (c0 * fz + s0 * fx) / n;
  }
  const alvoMax = J.agachado ? 1.6 : J.bebendo > 0 ? 1.8 : querCorrer ? 7 : 4;
  J.velMax = andando ? amortecer(J.velMax, alvoMax, 8, dt) : J.velMax;
  // 0→4 m/s em 0,35 s, 0→7 em 0,60 s; freio em 0,30/0,45 s
  const corre = J.velMax > 5;
  J.u = clamp(J.u + (andando ? dt / (corre ? 0.6 : 0.35) : -dt / (corre ? 0.45 : 0.3)), 0, 1);
  let v = J.velMax * suave(J.u);
  if (s.vida < 25) v *= 0.8;
  const T = G.mundo.tempestade;
  if (T.forca > 0.5 && J.dirX * G.mundo.ventoX + J.dirZ * G.mundo.ventoZ < 0) v *= 0.6;
  if (J.coletando || J.preparaPulo > 0) v *= J.coletando && !andando ? 0 : 0.5;
  J.velocidade = v;
  // virar com atraso, no máximo 540°/s
  const olhar = J.primeira || J.mirando || J.defendendo || J.escudoT > 0;
  const alvoYaw = olhar ? J.camYaw : andando ? Math.atan2(J.dirX, J.dirZ) : J.yaw;
  const dif = difAng(J.yaw, alvoYaw), passo = clamp(dif * 12, -9.4, 9.4) * dt;
  J.yaw += passo; J.lado = amortecer(J.lado || 0, clamp(-passo / Math.max(dt, 1e-3) * 0.02 * (v > 5 ? 1 : 0), -0.12, 0.12), 8, dt);
  const ax = P.x, az = P.z;
  P.x += J.dirX * v * dt; P.z += J.dirZ * v * dt;
  // ladeira acima de 35° escorrega
  if (!J.noAr && P.y - altura(P.x, P.z) < 0.1) {
    const gx = (altura(P.x + 0.5, P.z) - altura(P.x - 0.5, P.z)), gz = (altura(P.x, P.z + 0.5) - altura(P.x, P.z - 0.5));
    if (Math.hypot(gx, gz) > 0.7) { P.x -= gx * dt * 2.5; P.z -= gz * dt * 2.5; }
  }
  const tocou = empurrar(P, 0.35);
  if (tocou?.rocha && fz > 0 && !J.agachado && tocou.topo - P.y > 0.6) { J.escalando = tocou; J.noAr = false; J.vy = 0; G.dica?.('rocha'); }
  const msg = limitar(P, dt);
  if (msg && (J.tMsg || 0) < G.t) { G.avisar(msg, '🌪'); J.tMsg = G.t + 5; }
  // pulo e queda
  if (apertou('pular') && !J.noAr && !J.agachado && !J.morto && !G.cena && J.preparaPulo <= 0) J.preparaPulo = 0.15;
  if (J.preparaPulo > 0 && (J.preparaPulo -= dt) <= 0) { J.vy = Math.sqrt(2 * GRAV * 1.1); J.noAr = true; J.topoQueda = P.y; }
  const g = chao(P.x, P.z, P.y);
  if (J.noAr) {
    J.vy -= GRAV * (Math.abs(J.vy) < 0.8 ? 0.45 : 1) * dt; P.y += J.vy * dt; J.topoQueda = Math.max(J.topoQueda ?? P.y, P.y);
    if (P.y <= g && J.vy <= 0) {
      P.y = g; J.noAr = false; J.pouso = 0.25; J.vy = 0;
      const queda = J.topoQueda - g;
      poeira(P, { n: 18, raio: 0.6, vel: 1.6, sobe: 0.4 }); som(naRocha(P) ? 'rocha' : 'areia', 2);
      if (queda > 8) { ferir(25, null, 'A queda foi alta demais'); J.h.anim.dano = 0.35; } else if (queda > 4) ferir(10, null, 'A queda foi alta demais');
    }
  } else if (P.y - g > 0.55) { J.noAr = true; J.vy = 0; J.topoQueda = P.y; }
  else { P.y = g > P.y ? g : amortecer(P.y, g, 30, dt); J.topoQueda = P.y; }
  J.pouso -= dt;
  J.distAndada = (J.distAndada || 0) + Math.hypot(P.x - ax, P.z - az);
}

/* ---------- câmera ---------- */
const _alvo = new THREE.Vector3(), _pos = new THREE.Vector3();
export function atualizarCamera(dt) {
  const J = G.jogador, cam = G.camera, P = J.pos;
  if (cam.fov !== G.cfg.fov) { cam.fov = G.cfg.fov; cam.updateProjectionMatrix(); }
  const sy = Math.sin(J.camYaw), cy = Math.cos(J.camYaw), cp = Math.cos(J.camPitch), sp = Math.sin(J.camPitch);
  const agacha = J.h.anim.agacha;
  const balanco = G.cfg.balanco && J.velocidade > 4.5 && !J.noAr ? Math.abs(Math.sin(J.h.anim.fase)) * 0.06 : 0;
  J.tremor = Math.max(0, J.tremor - dt * 0.9);
  const forca = J.tremor * { fraco: 0.4, normal: 1, forte: 1.8 }[G.cfg.tremor] * 0.25;
  if (J.montado) { if (J.montado.camera) J.montado.camera(dt, _pos, _alvo); }
  else if (J.primeira && !J.morto) {
    _pos.set(P.x + sy * 0.1, P.y + 1.66 - agacha * 0.5 + balanco, P.z + cy * 0.1);
    _alvo.set(_pos.x + sy * cp, _pos.y - sp, _pos.z + cy * cp);
  } else {
    const d = 4.4, ombro = 0.55;
    _alvo.set(P.x - cy * ombro, P.y + 1.55 - agacha * 0.45 + balanco, P.z + sy * ombro);
    let dd = d;
    for (let k = 0.6; k <= d; k += 0.3) if (solido(_alvo.x - sy * cp * k, _alvo.y + sp * k - 0.15, _alvo.z - cy * cp * k)) { dd = Math.max(0.7, k - 0.5); break; }
    J.distCam = dd < (J.distCam ?? d) ? dd : amortecer(J.distCam ?? d, dd, 3, dt);
    _pos.set(_alvo.x - sy * cp * J.distCam, _alvo.y + sp * J.distCam, _alvo.z - cy * cp * J.distCam);
    _pos.y = Math.max(_pos.y, altura(_pos.x, _pos.z) + 0.25);
  }
  if (J.camPos.lengthSq() === 0 || J.primeira) { J.camPos.copy(_pos); J.camAlvo.copy(_alvo); }
  else { const k = J.montado ? 6 : 1 / 0.07; J.camPos.lerp(_pos, 1 - Math.exp(-k * dt)); J.camAlvo.lerp(_alvo, 1 - Math.exp(-k * 1.4 * dt)); }
  cam.position.copy(J.camPos);
  if (forca > 0) cam.position.add(_d.set(Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5).multiplyScalar(forca));
  cam.lookAt(J.camAlvo);
  J.vista.visible = J.primeira && !J.montado && !J.morto;
  J.grupo.visible = !J.vista.visible && J.montado?.tipo !== 'nave-oculta';
  if (J.vista.visible) {
    J.vista.position.set(Math.sin(J.h.anim.fase) * 0.012 * (J.velocidade > 0.3), Math.abs(Math.cos(J.h.anim.fase)) * 0.015 * (J.velocidade > 0.3), 0);
    const a = J.h.anim.acao;
    J.vista.rotation.x = a?.nome === 'golpe' ? -Math.sin((a.t / a.dur) * Math.PI) * 0.6 : a?.nome === 'beber' ? 0.3 : J.defendendo ? 0.15 : 0;
    J.vista.position.z = a?.nome === 'golpe' ? -Math.sin((a.t / a.dur) * Math.PI) * 0.2 : 0;
  }
}

export function atualizarJogador(dt) {
  const J = G.jogador;
  J.coletando = false;
  atualizarItens(dt);
  atualizarInteracao(dt);
  if (apertou('visao') && !J.montado) J.primeira = !J.primeira;
  if (!J.montado) mover(dt);
  else { J.velocidade = 0; J.u = 0; if (!G.cena) { J.camYaw -= E.mx * 0.0022 * G.cfg.sens; J.camPitch = clamp(J.camPitch + E.my * 0.002 * G.cfg.sens, -0.4, 1.2); } }
  // escudo
  J.escudoCD -= dt;
  if (J.escudoT > 0) { J.escudoT -= dt; if (J.escudoT <= 0) J.escudoCD = 12; }
  J.parede.visible = J.escudoT > 0 && !J.montado; J.parede.material.uniforms.t.value = G.t;
  if (J.morto) J.morto += dt;
  J.grupo.position.copy(J.pos);
  if (!J.montado) J.grupo.rotation.set(0, J.yaw, 0);
  const pisou = animar(J.h, { vel: J.velocidade, agachado: J.agachado, noAr: J.noAr, vy: J.vy, escalando: J.escalando, pouso: J.pouso, preparaPulo: J.preparaPulo > 0, cansado: J.cansado || G.s.agua < 30, vento: 0.12 + G.mundo.tempestade.forca * 0.6, morto: J.morto, lado: J.lado, cavalga: !!J.montado, lancaAlta: J.itemMostrado === 'lanca' }, dt);
  if (pisou && !J.montado) {
    const rocha = naRocha(J.pos);
    som(rocha ? 'rocha' : 'areia', J.agachado ? 0.15 : J.velocidade > 5 ? 1.6 : 0.8);
    if (!rocha) {
      const lado = Math.sin(J.h.anim.fase) > 0 ? 0.11 : -0.11;
      pegada(J.pos.x + Math.cos(J.yaw) * lado, J.pos.z - Math.sin(J.yaw) * lado, J.yaw);
      poeira(J.pos, { n: J.velocidade > 5 ? 7 : 2, raio: 0.2, tam: 0.2, sobe: 0.25, vida: 0.7 });
    }
  }
  J.lanternaLuz.intensity = J.lanterna ? 22 : 0;
  J.lanternaLuz.position.set(J.pos.x, J.pos.y + 1.5, J.pos.z);
  J.lanternaAlvo.position.set(J.pos.x + Math.sin(J.camYaw) * 8, J.pos.y + 0.3, J.pos.z + Math.cos(J.camYaw) * 8);
}
