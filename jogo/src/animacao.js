// Animação clássica: tudo com aceleração suave, antecipação, passar do ponto e partes soltas com atraso.
import { clamp, lerp, amortecer, suave } from './util.js';
import { G } from './estado.js';

// Poses de ação: devolvem ângulos a partir do progresso t (0..1) da ação.
function acaoPose(a, t, P) {
  const nome = a.nome;
  if (nome === 'golpe') {
    // antecipação (0,18 s), golpe rápido (0,15 s), recuperação lenta (0,35 s)
    const s = a.t / a.dur, lado = a.combo === 1 ? -1 : 1;
    let br, giro;
    if (s < 0.27) { const k = suave(s / 0.27); br = -2.5 * k; giro = -0.6 * k * lado; }
    else if (s < 0.5) { const k = suave((s - 0.27) / 0.23); br = lerp(-2.5, -0.4, k); giro = lerp(-0.6, 0.75, k) * lado; }
    else { const k = suave((s - 0.5) / 0.5); br = lerp(-0.4, 0, k); giro = 0.75 * (1 - k) * lado; }
    P.ombroD = [br, 0, a.combo === 2 ? 0 : -0.35 * lado]; P.cotoveloD = -0.5; P.giro = giro; P.inclina += a.combo === 2 ? 0.25 * Math.sin(s * Math.PI) : 0;
  } else if (nome === 'defender') { P.ombroD = [-1.2, 0, 0.3]; P.cotoveloD = -1.5; P.ombroE = [-1.3, 0, -0.45]; P.cotoveloE = -1.5; P.abaixa += 0.06; }
  else if (nome === 'coletar') {
    const c = Math.sin(a.t * 9);
    P.abaixa += 0.45; P.inclina += 0.55; P.coxaD = -1.6; P.joelhoD = 1.7; P.coxaE = 0.1; P.joelhoE = 1.75;
    P.ombroD = [-0.9 + c * 0.35, 0, 0]; P.cotoveloD = -0.6 - c * 0.3; P.ombroE = [-0.9 - c * 0.35, 0, 0]; P.cotoveloE = -0.6 + c * 0.3; P.cabeca = 0.25;
  } else if (nome === 'beber') {
    const k = suave(Math.min(1, t / 0.3)) * suave(Math.min(1, (1 - t) / 0.2));
    P.ombroD = [-1.5 * k, 0, 0.25 * k]; P.cotoveloD = -2.0 * k; P.cabeca = -0.45 * k;
  } else if (nome === 'comer') { const k = Math.sin(t * Math.PI); P.ombroD = [-0.9 * k, 0, 0.3]; P.cotoveloD = -1.9 * k; P.cabeca = Math.sin(a.t * 14) * 0.06; }
  else if (nome === 'fincar') { const k = Math.sin(t * Math.PI); P.abaixa += 0.4 * k; P.inclina += 0.6 * k; P.coxaD = -1.3 * k; P.joelhoD = 1.5 * k; P.coxaE = -0.2 * k; P.joelhoE = 1.2 * k; P.ombroD = [-1.1 * k, 0, 0]; P.ombroE = [-1.1 * k, 0, 0]; }
  else if (nome === 'trocar') { const k = Math.sin(t * Math.PI); P.ombroD = [0.7 * k, 0, -0.2 * k]; P.cotoveloD = -0.9 * k; }
  else if (nome === 'apontar') { P.ombroD = [-1.55, 0, 0]; P.cotoveloD = -0.05; }
  else if (nome === 'falar') { P.ombroD = [-0.4 - Math.sin(a.t * 3.1) * 0.25, 0, -0.15]; P.cotoveloD = -0.9 - Math.sin(a.t * 4.3) * 0.3; P.cabeca = Math.sin(a.t * 2.2) * 0.07; }
  else if (nome === 'sentar') { P.abaixa += 0.55; P.coxaD = -1.5; P.joelhoD = 1.55; P.coxaE = -1.5; P.joelhoE = 1.55; P.ombroD = [-0.8, 0, 0]; P.cotoveloD = -0.9 - Math.sin(a.t * 2) * 0.4; }
  else if (nome === 'martelar') { const k = Math.sin(a.t * 5); P.ombroD = [-1.1 + k * 0.8, 0, 0]; P.cotoveloD = -0.6; P.inclina += 0.2; }
  else if (nome === 'ajeitar') { const k = Math.sin(t * Math.PI); P.ombroE = [-1.3 * k, 0, -0.3 * k]; P.cotoveloE = -2.1 * k; }
}

export function acao(h, nome, dur, extra) { h.anim.acao = { nome, dur, t: 0, ...extra }; }

// e: { vel, agachado, noAr, vy, escalando, mirando, rifle, rampa, vento, morto, giroVel, montado }
export function animar(h, e, dt) {
  const a = h.anim, j = h.j;
  a.vel = amortecer(a.vel, e.vel || 0, 14, dt);
  const v = a.vel, correndo = clamp((v - 4) / 3, 0, 1), andando = clamp(v / 1.5, 0, 1);
  a.agacha = amortecer(a.agacha, e.agachado ? 1 : 0, 10, dt); // ~0,30 s
  const passada = e.agachado ? 0.4 : lerp(0.75, 1.4, correndo);
  const antes = Math.floor(a.fase / Math.PI);
  a.fase += (v / Math.max(passada, 0.1)) * Math.PI * dt;
  const pisou = Math.floor(a.fase / Math.PI) !== antes && v > 0.4 && !e.noAr;
  a.respira += dt * (e.cansado ? 2.6 : 1);
  const s = Math.sin(a.fase), c = Math.cos(a.fase);
  const amp = lerp(0.55, 0.95, correndo) * andando * (1 - a.agacha * 0.35);
  const P = {
    coxaE: -s * amp, coxaD: s * amp,
    joelhoE: Math.max(0, c) * amp * (1.2 + correndo * 0.9), joelhoD: Math.max(0, -c) * amp * (1.2 + correndo * 0.9),
    ombroE: [s * amp * 0.8, 0, 0.08], ombroD: [-s * amp * 0.8, 0, -0.08],
    cotoveloE: -0.15 - correndo * 1.35, cotoveloD: -0.15 - correndo * 1.35,
    inclina: andando * 0.087 + correndo * 0.12 + (h.curvado || 0), abaixa: 0, cabeca: -(h.curvado || 0) * 0.8, giro: s * 0.08 * andando,
    sobe: Math.abs(c) * 0.04 * andando * (1 + correndo),
  };
  // parado: respiração, olhar para os lados e ajeitar o cantil
  const parado = 1 - andando;
  P.cabecaY = parado * Math.max(0, Math.sin(a.respira * 0.23) - 0.7) * 2.2 * Math.sign(Math.sin(a.respira * 0.11));
  P.ombroE[2] += Math.sin(a.respira * 2.1) * 0.015; P.ombroD[2] -= Math.sin(a.respira * 2.1) * 0.015;
  if (v < 0.1) { a.parado = (a.parado || 0) + dt; if (a.parado > 10 && !a.acao) { a.parado = 0; acao(h, 'ajeitar', 1.4); } } else a.parado = 0;
  if (a.agacha > 0.01) {
    const k = a.agacha;
    P.abaixa += 0.42 * k; P.inclina += 0.45 * k; P.cabeca -= 0.35 * k;
    P.coxaE += -0.9 * k; P.coxaD += -0.9 * k; P.joelhoE += 1.45 * k; P.joelhoD += 1.45 * k;
    P.ombroE[0] = lerp(P.ombroE[0], -0.5, k); P.ombroE[2] += 0.25 * k; // mão quase no chão
  }
  if (e.noAr) {
    const sobe = clamp((e.vy || 0) / 4, -1, 1);
    P.coxaE = -0.5; P.coxaD = 0.15; P.joelhoE = 0.9 - sobe * 0.3; P.joelhoD = 0.5;
    P.ombroE = [-0.3, 0, 1.0]; P.ombroD = [-0.3, 0, -1.0]; P.inclina = 0.1; P.abaixa = 0;
  }
  if (e.pouso > 0) { const k = Math.sin((e.pouso / 0.25) * Math.PI); P.abaixa += 0.25 * k; P.coxaE -= 0.6 * k; P.coxaD -= 0.6 * k; P.joelhoE += 1.1 * k; P.joelhoD += 1.1 * k; }
  if (e.preparaPulo) { P.abaixa += 0.2; P.coxaE -= 0.5; P.coxaD -= 0.5; P.joelhoE += 1; P.joelhoD += 1; }
  if (e.escalando) {
    const m = Math.sin((G.t || 0) * 5);
    P.ombroE = [-2.7 + m * 0.45, 0, 0.2]; P.ombroD = [-2.7 - m * 0.45, 0, -0.2]; P.cotoveloE = -0.5 - m * 0.3; P.cotoveloD = -0.5 + m * 0.3;
    P.coxaE = -0.9 - m * 0.5; P.coxaD = -0.9 + m * 0.5; P.joelhoE = 1.3; P.joelhoD = 1.3; P.inclina = 0.08;
  }
  if (e.rifle) {
    P.ombroD = [e.mirando ? -1.3 : -0.55, 0, 0.12]; P.cotoveloD = e.mirando ? -0.2 : -1.1;
    P.ombroE = [e.mirando ? -1.35 : -0.8, -0.5, -0.35]; P.cotoveloE = -0.8;
  }
  if (e.lancaAlta) { P.ombroD = [-0.25, 0, -0.1]; P.cotoveloD = -0.9; }
  if (e.cavalga) { P.coxaE = -0.55; P.coxaD = 0.2; P.joelhoE = 0.9; P.joelhoD = 0.6; P.abaixa = 0.2; P.inclina = 0.25; P.ombroE = [-0.3, 0, 0.9]; P.ombroD = [-0.9, 0, -0.3]; }
  if (a.acao) {
    a.acao.t += dt;
    const t = a.acao.dur ? a.acao.t / a.acao.dur : 0;
    if (a.acao.dur && t >= 1) a.acao = null; else acaoPose(a.acao, t, P);
  }
  if (a.dano > 0) { a.dano -= dt; const k = Math.sin((a.dano / 0.35) * Math.PI); P.inclina -= 0.35 * k; P.giro += 0.3 * k * (a.danoLado || 1); }
  if (e.morto > 0) {
    // cai de joelhos devagar e depois de lado
    const k1 = suave(e.morto / 0.8), k2 = suave((e.morto - 0.8) / 0.9);
    P.abaixa = 0.45 * k1 + 0.3 * k2; P.coxaE = -0.2 * k1; P.coxaD = -0.2 * k1; P.joelhoE = 1.7 * k1; P.joelhoD = 1.7 * k1; P.inclina = 0.35 * k1; P.cabeca = 0.4 * k1; P.sobe = 0;
    h.corpo.rotation.z = k2 * 1.45;
  } else h.corpo.rotation.z = e.lado || 0;

  const k = 22;
  const rot = (o, x, y = 0, z = 0) => { o.rotation.x = amortecer(o.rotation.x, x, k, dt); o.rotation.y = amortecer(o.rotation.y, y, k, dt); o.rotation.z = amortecer(o.rotation.z, z, k, dt); };
  j.quadril.position.y = amortecer(j.quadril.position.y, 0.93 - P.abaixa + P.sobe, k, dt);
  rot(j.quadril, 0, P.giro * -0.5);
  rot(j.tronco, P.inclina, P.giro);
  j.tronco.scale.z = 1 + Math.sin(a.respira * 2.1) * 0.025 * (parado + (e.cansado ? 1 : 0));
  rot(j.pescoco, P.cabeca - P.inclina * 0.6, P.cabecaY - P.giro);
  rot(j.ombroE, ...P.ombroE); rot(j.ombroD, ...P.ombroD);
  rot(j.cotoveloE, P.cotoveloE); rot(j.cotoveloD, P.cotoveloD);
  rot(j.coxaE, P.coxaE - P.inclina * 0.1); rot(j.coxaD, P.coxaD - P.inclina * 0.1);
  rot(j.joelhoE, P.joelhoE); rot(j.joelhoD, P.joelhoD);
  rot(j.peE, -(P.coxaE + P.joelhoE) * 0.85); rot(j.peD, -(P.coxaD + P.joelhoD) * 0.85);
  // partes soltas: seguem a velocidade com atraso (mola) e ondulam no vento
  const alvo = clamp(v * 0.13 + (e.vy < 0 ? -e.vy * 0.12 : 0) + (e.vento || 0.12), 0, 1.35);
  a.capaV += ((alvo - a.capaX) * 60 - a.capaV * 9) * dt || 0;
  a.capaX = (a.capaX ?? 0) + a.capaV * dt;
  const t = G.t || 0;
  j.capa.forEach((cadeia, f) => cadeia.forEach((seg, n) => {
    const onda = Math.sin(t * (2.2 + v * 1.1) - n * 1.1 - f * 0.55) * (0.05 + v * 0.018 + (e.vento || 0.1) * 0.15);
    const base = n === 0 ? a.capaX * 0.75 + P.inclina * -0.4 + a.agacha * 0.3 : a.capaX * 0.22 + a.agacha * (n === 1 ? 0.45 : 0.6);
    seg.rotation.x = base + onda * (n + 1) * 0.45;
    if (n === 0) { seg.rotation.z = (f - 2) * 0.05 * (1 + a.capaX); seg.rotation.y = (f - 2) * -0.09; }
  }));
  j.lenco.forEach((seg, n) => { seg.rotation.x = (n ? a.capaX * 0.3 : 0.3 + a.capaX * 0.8) + Math.sin(t * 5 - n) * 0.18 * (0.4 + a.capaX); seg.rotation.z = Math.sin(t * 3.3 - n) * 0.15; });
  return pisou;
}
