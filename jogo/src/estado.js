// Estado compartilhado, configurações, saves e teclas.
export const G = {
  s: null, cfg: null, modo: 'menu', pausado: false, t: 0, slot: 0,
  actores: [], // aliados, moradores e inimigos ativos
};

export function novoSave(dificuldade = 'normal') {
  return {
    versao: 1, dificuldade, agua: 100, vida: 100, cantil: 1, ambar: 0, guardado: 0, folego: 12,
    itens: { lamina: 1, cantil: 1 }, hotbar: ['lamina', 'cantil', null, null, null, null, null, null], sel: 0,
    base: 1, cap: 1, hora: 6.2 / 24, dia: 1, tempoJogo: 0,
    pos: { x: 36, y: 0, z: 535, yaw: Math.PI },
    stats: { ambarColetado: 0, montarias: 0, recrutados: 0, mortes: 0 },
    aliados: [], conquistados: [], mortos: {}, presosSoltos: {}, reputacao: 10, medo: 0,
    proxTributo: 7, valorTributo: 50, divida: 0, coletora: null, acamp: null, saco: null, naveAvariada: true,
    naveDano: false, nave: null, flags: {}, dicas: {}, escolha: null,
  };
}

export const TECLAS_PADRAO = {
  frente: 'KeyW', tras: 'KeyS', esq: 'KeyA', dir: 'KeyD', correr: 'ShiftLeft', agachar: 'KeyC', pular: 'Space',
  interagir: 'KeyE', escudo: 'KeyQ', tambor: 'KeyF', beber: 'KeyR', visao: 'KeyV', inventario: 'Tab', acampar: 'KeyB',
  ordem: 'KeyT', lanterna: 'KeyL', largar: 'KeyG', mapa: 'KeyM',
};
export const NOMES_ACOES = {
  frente: 'Andar para frente', tras: 'Andar para trás', esq: 'Andar para a esquerda', dir: 'Andar para a direita', correr: 'Correr',
  agachar: 'Passo silencioso (Ctrl também)', pular: 'Pular / descer do verme', interagir: 'Coletar, falar, lançar cabo', escudo: 'Escudo',
  tambor: 'Fincar tambor de chão', beber: 'Beber do cantil', visao: 'Trocar 3ª / 1ª pessoa', inventario: 'Inventário', acampar: 'Acampamento temporário',
  ordem: 'Ordem aos aliados', lanterna: 'Lanterna do traje', largar: 'Jogar item fora', mapa: 'Mapa',
};
const NOMES_CODIGO = { Space: 'Espaço', ShiftLeft: 'Shift', ShiftRight: 'Shift dir.', ControlLeft: 'Ctrl', Tab: 'Tab', AltLeft: 'Alt', ArrowUp: '↑', ArrowDown: '↓', ArrowLeft: '←', ArrowRight: '→' };
export const nomeTecla = (c) => NOMES_CODIGO[c] || c.replace(/^Key|^Digit/, '');
export const tecla = (acao) => nomeTecla(G.cfg.teclas[acao]);

export const CFG_PADRAO = {
  qualidade: 'media', escala: 100, fps: 60, verFps: false, brilho: 100, contraste: 100, distancia: 'normal', sombras: true,
  particulas: 'normais', pegadas: true, fov: 72, sens: 1, inverterY: false, balanco: true, tremor: 'normal',
  volGeral: 80, volMusica: 60, volEfeitos: 80, autoQualidade: true, dicas: true, legendas: true, tamLegenda: 'normal',
  posBrilho: true, posOclusao: true, posCor: true, posCalor: true,
  correrAlterna: false, agacharAlterna: false, clarao: true, miraAssistida: false, teclas: { ...TECLAS_PADRAO },
};
const mem = {};
export const guardar = {
  ler(k) { try { return localStorage.getItem(k); } catch { return mem[k] ?? null; } },
  por(k, v) { try { localStorage.setItem(k, v); } catch { mem[k] = v; } },
  apagar(k) { try { localStorage.removeItem(k); } catch { delete mem[k]; } },
};
export function carregarCfg() {
  let c = {};
  try { c = JSON.parse(guardar.ler('areiaviva.cfg') || '{}'); } catch { /* configuração estragada: usa o padrão */ }
  G.cfg = { ...CFG_PADRAO, ...c, teclas: { ...TECLAS_PADRAO, ...(c.teclas || {}) } };
}
export const salvarCfg = () => guardar.por('areiaviva.cfg', JSON.stringify(G.cfg));

const chave = (i) => 'areiaviva.save' + i;
export function lerSave(i) {
  for (const k of [chave(i), chave(i) + '.ant']) {
    const txt = guardar.ler(k);
    if (!txt) continue;
    try {
      const d = JSON.parse(txt);
      if (!d.pos || !d.itens) throw new Error('incompleto');
      return { dados: { ...novoSave(), ...d }, recuperado: k.endsWith('.ant') };
    } catch { if (k === chave(i) && !guardar.ler(k + '.ant')) return { corrompido: true }; }
  }
  return null;
}
export function gravarSave() {
  if (!G.s || G.modo === 'menu') return;
  G.antesDeSalvar?.();
  const atual = guardar.ler(chave(G.slot));
  if (atual) guardar.por(chave(G.slot) + '.ant', atual);
  guardar.por(chave(G.slot), JSON.stringify(G.s));
}
export const apagarSave = (i) => { guardar.apagar(chave(i)); guardar.apagar(chave(i) + '.ant'); };

export const dificuldade = () => ({
  facil: { dano: 0.6, agua: 0.7, verme: 0.9, patrulha: 0 },
  normal: { dano: 1, agua: 1, verme: 1, patrulha: 0 },
  dificil: { dano: 1.4, agua: 1.2, verme: 1, patrulha: 1 },
}[G.s?.dificuldade || 'normal']);
