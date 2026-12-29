// Água, calor, vida e fôlego (seção 11.1).
import { G, dificuldade } from './estado.js';
import { naSombra } from './mundo.js';
import { tem, tirar, cargasMax } from './inventario.js';
import { som } from './som.js';
import { acao } from './animacao.js';

export function atualizarSobrevivencia(dt) {
  const s = G.s, J = G.jogador;
  if (J.morto) return;
  J.tSombra = (J.tSombra || 0) - dt;
  if (J.tSombra <= 0) { J.tSombra = 0.4; J.sombra = naSombra(J.pos); J.noite = G.mundo.noite > 0.5; }
  const andando = J.velocidade > 0.3, correndo = J.velocidade > 4.6;
  if (J.sombra && !andando && !J.montado) J.paradoSombra = (J.paradoSombra || 0) + dt; else if (!J.sombra) J.paradoSombra = 0;
  J.resfriado = J.paradoSombra > 5;
  // segundos para perder 1%
  let seg = correndo ? 3 : andando ? 6 : 10;
  if (J.sombra || J.noite) seg *= 2;
  if (J.resfriado) seg = 30;
  const traje = tem('traje2') ? 0.5 : tem('traje1') ? 0.7 : 1;
  s.agua = Math.max(0, s.agua - (dt / seg) * traje * dificuldade().agua);
  J.semDano += dt;
  if (s.agua <= 0) { s.vida -= 2 * dt; if (s.vida <= 0) G.morrer('Você morreu de sede'); }
  else if (s.agua > 50 && J.semDano > 10) s.vida = Math.min(100, s.vida + dt);
  if (s.agua < 30) G.dica?.('sede');
  // fôlego: 12 s de corrida
  if (correndo) s.folego = Math.max(0, s.folego - dt);
  else s.folego = Math.min(12, s.folego + dt * 3 * (J.agachado || !andando ? 1.6 : 1));
  if (s.folego <= 0) J.cansado = true;
  if (J.cansado && s.folego >= 12) J.cansado = false;
}
export function beber() {
  const s = G.s, J = G.jogador;
  if (J.ocupado > 0 || J.morto || J.montado) return;
  if (s.cantil <= 0) { G.avisar('Cantil vazio', '💧'); som('grave'); return; }
  s.cantil--; J.ocupado = 1.6; J.bebendo = 1.6; acao(J.h, 'beber', 1.6); G.hudSujo = true;
  setTimeout(() => som('gole'), 500);
  s.agua = Math.min(100, s.agua + 25); G.curou?.();
}
export function comer(id) {
  const J = G.jogador;
  if (J.ocupado > 0 || !tirar(id)) return;
  J.ocupado = 2; acao(J.h, 'comer', 2); som('estalo'); setTimeout(() => som('estalo'), 600);
  G.s.vida = Math.min(100, G.s.vida + (id === 'racao' ? 25 : 15)); G.s.agua = Math.min(100, G.s.agua + 5); G.curou?.();
}
export function encherCantil() { G.s.cantil = cargasMax(); G.hudSujo = true; som('gole'); G.avisar('Cantil cheio', '💧'); }
