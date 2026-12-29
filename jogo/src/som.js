// Todo o som é sintetizado com Web Audio.
import { G } from './estado.js';
import { clamp, amortecer } from './util.js';

let ac, geral, efeitos, musica, ruidoBuf, vento, ventoF, ronco, roncoG, drone, escudoG, maquinaG, fogoT = 0;
let batida = 0, notaT = 0;
export function iniciarSom() {
  if (ac) { ac.resume(); return; }
  try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch { return; }
  geral = ac.createGain(); geral.connect(ac.destination);
  efeitos = ac.createGain(); musica = ac.createGain(); efeitos.connect(geral); musica.connect(geral);
  ruidoBuf = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate);
  const d = ruidoBuf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  const loop = (tipo, freq, destino) => {
    const s = ac.createBufferSource(); s.buffer = ruidoBuf; s.loop = true;
    const f = ac.createBiquadFilter(); f.type = tipo; f.frequency.value = freq;
    const g = ac.createGain(); g.gain.value = 0; s.connect(f); f.connect(g); g.connect(destino); s.start();
    return [g, f];
  };
  [vento, ventoF] = loop('lowpass', 420, efeitos);
  [roncoG, ronco] = loop('lowpass', 90, efeitos);
  [maquinaG] = loop('bandpass', 260, efeitos);
  const osc = (tipo, freq, destino) => {
    const o = ac.createOscillator(); o.type = tipo; o.frequency.value = freq;
    const g = ac.createGain(); g.gain.value = 0; o.connect(g); g.connect(destino); o.start(); return g;
  };
  drone = osc('sine', 55, musica);
  const q = osc('sine', 82.4, musica); q.gain.value = 0.03;
  escudoG = osc('sawtooth', 110, efeitos);
  volumes();
}
export function volumes() {
  if (!ac) return;
  geral.gain.value = G.cfg.volGeral / 100;
  efeitos.gain.value = G.cfg.volEfeitos / 100;
  musica.gain.value = G.cfg.volMusica / 100;
}
function tom(freq, dur, { tipo = 'sine', vol = 0.2, para, atraso = 0, dest = efeitos, ataque = 0.01 } = {}) {
  if (!ac) return;
  const t = ac.currentTime + atraso, o = ac.createOscillator(), g = ac.createGain();
  o.type = tipo; o.frequency.setValueAtTime(freq, t);
  if (para) o.frequency.exponentialRampToValueAtTime(Math.max(20, para), t + dur);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + ataque);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g); g.connect(dest); o.start(t); o.stop(t + dur + 0.05);
}
function chiado(dur, freq, { tipo = 'bandpass', vol = 0.2, para, atraso = 0, q = 1 } = {}) {
  if (!ac) return;
  const t = ac.currentTime + atraso, s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
  s.buffer = ruidoBuf; f.type = tipo; f.Q.value = q; f.frequency.setValueAtTime(freq, t);
  if (para) f.frequency.exponentialRampToValueAtTime(para, t + dur);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  s.connect(f); f.connect(g); g.connect(efeitos); s.start(t, Math.random()); s.stop(t + dur + 0.02);
}
const SONS = {
  botao: () => tom(520, 0.07, { vol: 0.06, tipo: 'triangle' }),
  clique: () => { chiado(0.12, 700, { vol: 0.35 }); tom(130, 0.12, { vol: 0.2 }); },
  areia: (v) => chiado(0.13, 1800, { vol: 0.07 * v }),
  rocha: (v) => { chiado(0.06, 500, { vol: 0.2 * v }); tom(160, 0.05, { vol: 0.05 * v }); },
  cristal: () => { tom(1320, 0.35, { vol: 0.12 }); tom(1980, 0.3, { vol: 0.07, atraso: 0.04 }); },
  gole: () => { tom(300, 0.15, { para: 160, vol: 0.2 }); tom(280, 0.15, { para: 150, vol: 0.2, atraso: 0.3 }); },
  sino: () => [523, 784, 1046].forEach((f, i) => tom(f, 1.8, { vol: 0.12 / (i + 1), atraso: i * 0.02 })),
  alarme: () => { for (let i = 0; i < 6; i++) tom(660, 0.45, { vol: 0.16, atraso: i * 0.5, tipo: 'triangle' }); },
  tambor: (v = 1) => { tom(95, 0.4, { para: 45, vol: 0.5 * v }); chiado(0.08, 250, { vol: 0.2 * v }); },
  explosao: (v = 1) => { chiado(1.6, 900, { tipo: 'lowpass', para: 60, vol: 0.7 * v }); tom(60, 1.2, { para: 30, vol: 0.4 * v }); },
  tiro: (v = 1) => { chiado(0.14, 2200, { para: 300, vol: 0.28 * v }); tom(220, 0.1, { para: 60, tipo: 'square', vol: 0.08 * v }); },
  lamina: () => chiado(0.18, 900, { para: 4000, vol: 0.18, q: 3 }),
  golpe: () => { tom(110, 0.14, { para: 60, vol: 0.35 }); chiado(0.1, 600, { vol: 0.25 }); },
  bloqueio: () => { tom(900, 0.18, { tipo: 'square', vol: 0.08 }); chiado(0.1, 3000, { vol: 0.15 }); },
  dano: () => { tom(140, 0.25, { para: 70, tipo: 'sawtooth', vol: 0.2 }); chiado(0.2, 400, { vol: 0.3 }); },
  garra: () => { tom(1500, 0.08, { tipo: 'square', vol: 0.1 }); chiado(0.4, 2500, { para: 600, vol: 0.2 }); },
  pegar: () => { tom(700, 0.1, { para: 1100, vol: 0.12, tipo: 'triangle' }); },
  grave: () => tom(110, 0.3, { tipo: 'square', vol: 0.08 }),
  bale: () => tom(420, 0.45, { para: 340, tipo: 'sawtooth', vol: 0.04 }),
  estalo: () => chiado(0.04, 2600, { vol: 0.1 }),
  trompa: () => { [65, 98, 130].forEach((f) => tom(f, 3, { tipo: 'sawtooth', vol: 0.07, ataque: 0.5 })); },
};
export function som(nome, vol = 1) { if (ac) SONS[nome]?.(vol); }

// Música e ambiente, chamados a cada quadro. perigo: 0..1; montado: verdadeiro na montaria.
export function atualizarSom(dt, { hora = 0.5, tempestade = 0, perigo = 0, montado = false, verme = 0, maquina = 0, escudo = false, fogo = 0, menu = false }) {
  if (!ac) return;
  const noite = hora < 0.25 || hora > 0.8 ? 1 : 0;
  vento.gain.value = amortecer(vento.gain.value, 0.12 + tempestade * 0.6 + (montado ? 0.25 : 0), 2, dt);
  ventoF.frequency.value = amortecer(ventoF.frequency.value, 380 + tempestade * 500 - noite * 140 + Math.sin(G.t * 0.3) * 80, 2, dt);
  roncoG.gain.value = amortecer(roncoG.gain.value, verme * 1.4, 4, dt);
  ronco.frequency.value = 60 + verme * 110;
  maquinaG.gain.value = amortecer(maquinaG.gain.value, maquina * 0.5, 5, dt);
  escudoG.gain.value = amortecer(escudoG.gain.value, escudo ? 0.025 : 0, 8, dt);
  // silêncio quase total logo antes do salto
  drone.gain.value = amortecer(drone.gain.value, G.silencio ? 0 : menu ? 0.12 : 0.07, 3, dt);
  batida -= dt; notaT -= dt; fogoT -= dt;
  if (montado && batida <= 0) {
    batida = 0.34; const n = (G.pulso = ((G.pulso || 0) + 1) % 8);
    SONS.tambor(n % 4 === 0 ? 0.8 : 0.35);
    if (n === 0) [196, 247, 294, 392].forEach((f) => tom(f, 2.6, { tipo: 'sawtooth', vol: 0.025, ataque: 0.6, dest: musica }));
  } else if (!montado && perigo > 0.05 && batida <= 0 && !G.silencio) {
    batida = clamp(1.3 - perigo, 0.28, 1.3); SONS.tambor(0.25 + perigo * 0.5);
  } else if (menu && batida <= 0) { batida = 5 + Math.random() * 4; SONS.tambor(0.25); }
  if (notaT <= 0) {
    notaT = 7 + Math.random() * 6;
    const f = [110, 130.8, 146.8, 164.8, 196][(Math.random() * 5) | 0];
    tom(f, 5, { vol: 0.05, dest: musica, ataque: 1.8, tipo: 'triangle' });
  }
  if (fogo > 0.05 && fogoT <= 0) { fogoT = 0.05 + Math.random() * 0.25; SONS.estalo(); }
}
