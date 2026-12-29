// Itens, hotbar, mochila de Âmbar e peças.
import { G } from './estado.js';
import { ITENS } from './dados.js';
import { som } from './som.js';

export const tem = (id) => (G.s.itens[id] || 0) > 0;
export const capacidade = () => (tem('mochilaG') ? 40 : 20);
export const cargasMax = () => (tem('cantilG') ? 4 : 2);
export const arma = () => (tem('lamina2') ? 'lamina2' : 'lamina');
export const selecionado = () => { const id = G.s.hotbar[G.s.sel]; return id && tem(id) ? id : null; };

export function dar(id, n = 1) {
  const s = G.s;
  s.itens[id] = (s.itens[id] || 0) + n;
  if (!ITENS[id].passivo && !s.hotbar.includes(id) && id !== 'suja' && id !== 'pecas') {
    const i = s.hotbar.indexOf(null);
    if (i >= 0) s.hotbar[i] = id;
  }
  if (id === 'lamina2') s.hotbar = s.hotbar.map((x) => (x === 'lamina' ? 'lamina2' : x));
  G.hudSujo = true; G.vestir?.();
}
export function tirar(id, n = 1) {
  const s = G.s;
  if ((s.itens[id] || 0) < n) return false;
  s.itens[id] -= n;
  if (s.itens[id] <= 0) { som('grave'); delete s.itens[id]; }
  G.hudSujo = true;
  return true;
}
// Âmbar na mochila; devolve quanto coube.
export function darAmbar(n, silencioso) {
  const s = G.s, cabe = Math.max(0, Math.min(n, capacidade() - s.ambar));
  s.ambar += cabe; s.stats.ambarColetado += cabe;
  if (cabe && !silencioso) G.flutuar?.('+' + cabe + ' Âmbar');
  if (cabe < n && !silencioso) { G.avisar?.('Mochila cheia — entregue na base ou guarde no acampamento', '🎒'); som('grave'); }
  G.hudSujo = true;
  return cabe;
}
// Gasta primeiro o guardado, depois o da mochila.
export function pagar(n) {
  const s = G.s;
  if (s.guardado + s.ambar < n) return false;
  const g = Math.min(s.guardado, n);
  s.guardado -= g; s.ambar -= n - g; G.hudSujo = true;
  return true;
}
export function entregar() {
  const s = G.s, n = s.ambar;
  if (!n) { G.avisar?.('A mochila está sem Âmbar', '🎒'); return; }
  s.ambar = 0; s.guardado += n; G.hudSujo = true; som('cristal');
  G.avisar?.(n + ' Âmbar guardado na base (total ' + s.guardado + ')', '◆');
  G.aoEntregar?.(n);
}
