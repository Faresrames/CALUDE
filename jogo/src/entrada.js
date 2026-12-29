// Teclado, mouse e captura do ponteiro.
import { G } from './estado.js';
export const E = { baixo: new Set(), novo: new Set(), mx: 0, my: 0, roda: 0, clique: false, cliqueD: false, mouseD: false, mouseE: false, capturado: false };
export const segurando = (a) => E.baixo.has(G.cfg.teclas[a]) || (a === 'agachar' && E.baixo.has('ControlLeft')) || (a === 'correr' && E.baixo.has('ShiftRight'));
export const apertou = (a) => E.novo.has(G.cfg.teclas[a]);
export const limparQuadro = () => { E.novo.clear(); E.mx = E.my = E.roda = 0; E.clique = E.cliqueD = false; };

export function iniciarEntrada(canvas, aoEsc, aoSoltar) {
  addEventListener('keydown', (e) => {
    if (G.capturandoTecla) { e.preventDefault(); G.capturandoTecla(e.code); return; }
    if (['Tab', 'Space', 'F9', 'ControlLeft', 'AltLeft'].includes(e.code) || (e.ctrlKey && G.modo === 'jogo')) e.preventDefault();
    if (!e.repeat) E.novo.add(e.code);
    E.baixo.add(e.code);
    if (e.code === 'Escape') aoEsc();
  });
  addEventListener('keyup', (e) => E.baixo.delete(e.code));
  addEventListener('blur', () => { E.baixo.clear(); E.mouseD = E.mouseE = false; });
  canvas.addEventListener('mousedown', (e) => {
    if (G.modo === 'jogo' && !G.pausado && !document.pointerLockElement) capturar(canvas);
    if (e.button === 0) { E.clique = true; E.mouseE = true; }
    if (e.button === 2) { E.cliqueD = true; E.mouseD = true; }
  });
  addEventListener('mouseup', (e) => { if (e.button === 0) E.mouseE = false; if (e.button === 2) E.mouseD = false; });
  addEventListener('contextmenu', (e) => e.preventDefault());
  addEventListener('mousemove', (e) => {
    if (document.pointerLockElement || (G.modo === 'modelos' && E.mouseE)) { E.mx += e.movementX; E.my += e.movementY; }
  });
  addEventListener('wheel', (e) => { E.roda += Math.sign(e.deltaY); }, { passive: true });
  document.addEventListener('pointerlockchange', () => {
    const era = E.capturado;
    E.capturado = !!document.pointerLockElement;
    if (era && !E.capturado) aoSoltar();
  });
}
export function capturar(canvas = document.querySelector('canvas')) {
  try { canvas.requestPointerLock()?.catch?.(() => {}); } catch { /* sem captura: o jogo segue com o cursor */ }
}
export const soltar = () => { E.capturado = false; if (document.pointerLockElement) document.exitPointerLock(); E.baixo.clear(); E.mouseD = E.mouseE = false; };
