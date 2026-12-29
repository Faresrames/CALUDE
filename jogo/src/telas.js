// Menu principal, carregamento, controles, configurações, pausa, saves e créditos.
import { G, CFG_PADRAO, TECLAS_PADRAO, NOMES_ACOES, nomeTecla, salvarCfg, lerSave, gravarSave, apagarSave } from './estado.js';
import { DICAS_CARGA, NOME_BASE } from './dados.js';
import { volumes, som } from './som.js';
import { el, botao, fecharTudo } from './ui.js';
import { capturar, soltar } from './entrada.js';
import { objetivoAtual } from './historia.js';

const $ = (id) => document.getElementById(id);
function tela(nome, ...filhos) {
  const t = $('tela'); t.innerHTML = ''; t.className = 'on ' + nome; t.append(...filhos); G.telaAtual = nome;
}
export function esconderTela() { const t = $('tela'); t.className = ''; t.innerHTML = ''; G.telaAtual = null; }
const temSave = () => [0, 1, 2].some((i) => lerSave(i));

export function menu() {
  G.modo = 'menu'; G.pausado = false; soltar(); fecharTudo();
  tela('menu',
    el('div', { class: 'titulo' }, el('h1', {}, 'AREIA VIVA'), el('p', {}, 'Sobreviva. Colete. Monte no verme.')),
    el('nav', {},
      botao('Jogar', () => (temSave() ? continuarOuNovo() : escolherSlot())),
      temSave() ? botao('Continuar', () => slots('continuar')) : null,
      botao('Controles', () => controles(menu)),
      botao('Configurações', () => configuracoes(menu)),
      botao('Créditos', creditos)),
    botao('Modelos', () => G.verModelos(), { class: 'modelos' }),
    el('div', { class: 'celular' }, 'Este jogo precisa de computador com teclado e mouse e uma janela de pelo menos 900×500.'));
}
function continuarOuNovo() {
  tela('painel', el('div', { class: 'caixa' }, el('h2', {}, 'Continuar ou Novo jogo?'), botao('Continuar', () => slots('continuar')), botao('Novo jogo', escolherSlot), botao('Voltar', menu)));
}
const descreve = (d) => `Capítulo ${Math.min(d.cap, 9)} · Dia ${d.dia} · ${Math.floor(d.tempoJogo / 60)} min · ${d.guardado} Âmbar guardado · ${NOME_BASE[d.base]}`;
function slots(modo) {
  const linhas = [0, 1, 2].map((i) => {
    const r = lerSave(i);
    if (!r) return modo === 'novo' ? botao(`Espaço ${i + 1} — vazio`, () => escolherDificuldade(i)) : el('p', { class: 'vazio' }, `Espaço ${i + 1} — vazio`);
    if (r.corrompido) return botao(`Espaço ${i + 1} — save corrompido (clique para apagar)`, () => { apagarSave(i); slots(modo); });
    return botao(`Espaço ${i + 1} — ${descreve(r.dados)}${r.recuperado ? ' (recuperado do salvamento anterior)' : ''}`, () => {
      if (modo === 'continuar') G.comecar(i, r.dados); else confirmarNovo(i);
    });
  });
  const corrompido = [0, 1, 2].some((i) => lerSave(i)?.recuperado);
  tela('painel', el('div', { class: 'caixa larga' }, el('h2', {}, modo === 'novo' ? 'Escolha o espaço do novo jogo' : 'Continuar'), corrompido ? el('p', {}, 'Um salvamento estava corrompido; o anterior foi oferecido no lugar.') : null, ...linhas, botao('Voltar', menu)));
}
const escolherSlot = () => slots('novo');
function confirmarNovo(i) {
  const inp = el('input', { placeholder: 'digite APAGAR', maxlength: 8 });
  const msg = el('p');
  tela('painel', el('div', { class: 'caixa' }, el('h2', {}, `Apagar o espaço ${i + 1}?`), el('p', {}, 'Para começar um jogo novo por cima, digite APAGAR.'), inp, msg,
    botao('Confirmar', () => { if (inp.value.trim().toUpperCase() === 'APAGAR') { apagarSave(i); escolherDificuldade(i); } else msg.textContent = 'Digite APAGAR para confirmar.'; }), botao('Voltar', escolherSlot)));
}
function escolherDificuldade(i) {
  const op = (k, t, d) => botao([el('b', {}, t), el('span', {}, d)], () => G.comecar(i, null, k), { class: 'carta' });
  tela('painel', el('div', { class: 'caixa larga' }, el('h2', {}, 'Dificuldade'), el('div', { class: 'cartas' },
    op('facil', 'Fácil', 'Menos dano, sede mais lenta, verme mais lento.'), op('normal', 'Normal', 'Como o deserto é.'), op('dificil', 'Difícil', 'Mais dano, mais sede, patrulhas maiores.')),
    el('p', {}, 'Dá para mudar depois nas configurações.'), botao('Voltar', escolherSlot)));
}

export async function carregando(fn) {
  const barra = el('i'), pct = el('span', {}, '0%'), msg = el('p', {}, 'Gerando dunas…');
  tela('carregando', el('div', { class: 'silhueta', html: '<svg viewBox="0 0 800 200" preserveAspectRatio="none" width="100%" height="100%"><path d="M0 200V140Q150 90 300 140T620 120T800 150V200Z" fill="#5a3418"/><path d="M180 150Q240 20 330 70Q390 100 380 160H345Q352 104 310 92Q250 80 222 160Z" fill="#2e1a14"/></svg>' }),
    el('div', { class: 'carga' }, msg, el('div', { class: 'progresso on' }, barra), pct, el('small', {}, 'Dica: ' + DICAS_CARGA[(Math.random() * DICAS_CARGA.length) | 0])));
  barra.style.animation = 'none';
  const passo = async (v, t) => { barra.style.width = v + '%'; pct.textContent = v + '%'; msg.textContent = t; await new Promise((r) => setTimeout(r, 260)); };
  await passo(15, 'Gerando dunas…'); await passo(40, 'Gerando dunas…');
  fn?.();
  await passo(65, 'Acordando o verme…'); await passo(85, 'Montando a vila…'); await passo(100, 'Montando a vila…');
  esconderTela();
}

export function controles(voltar) {
  const t = G.cfg.teclas;
  const linhas = [...Object.keys(TECLAS_PADRAO).map((a) => [nomeTecla(t[a]), NOMES_ACOES[a]]), ['Mouse', 'Girar a câmera'], ['Botão esquerdo', 'Atacar / usar item'], ['Botão direito', 'Defender'], ['1 a 8 / rodinha', 'Escolher item da barra'], ['Esc', 'Pausar'], ['F9', 'Menu de teste']];
  tela('painel', el('div', { class: 'caixa larga' }, el('h2', {}, 'Controles'), el('table', {}, linhas.map(([k, d]) => el('tr', {}, el('td', {}, el('kbd', {}, k)), el('td', {}, d)))), botao('Voltar', voltar)));
}

export function configuracoes(voltar) {
  const c = G.cfg;
  const aplicar = () => { salvarCfg(); volumes(); G.aplicarCfg(); };
  const sel = (rot, k, ops) => el('label', {}, rot, el('select', { onchange: (e) => { const v = ops[e.target.selectedIndex][0]; c[k] = v; aplicar(); } }, ops.map(([v, t]) => el('option', { selected: c[k] === v ? '' : null }, t))));
  const faixa = (rot, k, min, max, passo = 1, suf = '%') => { const s = el('span', {}, c[k] + suf); return el('label', {}, rot, el('input', { type: 'range', min, max, step: passo, value: c[k], oninput: (e) => { c[k] = +e.target.value; s.textContent = c[k] + suf; aplicar(); } }), s); };
  const liga = (rot, k) => el('label', {}, rot, el('input', { type: 'checkbox', checked: c[k] ? '' : null, onchange: (e) => { c[k] = e.target.checked; aplicar(); } }));
  const teclas = Object.keys(TECLAS_PADRAO).map((a) => el('label', {}, NOMES_ACOES[a], botao(nomeTecla(c.teclas[a]), (ev) => {
    const b = ev.currentTarget; b.textContent = 'aperte uma tecla…';
    G.capturandoTecla = (code) => {
      G.capturandoTecla = null;
      if (code !== 'Escape') {
        const outra = Object.keys(c.teclas).find((k) => k !== a && c.teclas[k] === code);
        if (outra) { if (!confirm(`A tecla ${nomeTecla(code)} já é usada em "${NOMES_ACOES[outra]}". Trocar as duas?`)) { configuracoes(voltar); return; } c.teclas[outra] = c.teclas[a]; }
        c.teclas[a] = code; aplicar();
      }
      configuracoes(voltar);
    };
  })));
  const grupo = (t, ...f) => el('fieldset', {}, el('legend', {}, t), ...f);
  const rolagem = document.querySelector('#tela .cfg')?.scrollTop || 0;
  const cx = el('div', { class: 'cfg' },
    grupo('Imagem', sel('Qualidade', 'qualidade', [['baixo', 'Baixo'], ['media', 'Médio'], ['alto', 'Alto']]),
      el('label', {}, 'Tela', botao(document.fullscreenElement ? 'Voltar para janela' : 'Tela cheia', () => { (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen?.())?.catch?.(() => {}); setTimeout(() => configuracoes(voltar), 400); })),
      sel('Resolução de desenho', 'escala', [[50, '50%'], [75, '75%'], [100, '100%']]), sel('Limite de FPS', 'fps', [[30, '30'], [60, '60'], [120, '120']]), liga('Mostrar FPS', 'verFps'), liga('Ajuste automático de qualidade', 'autoQualidade'),
      faixa('Brilho', 'brilho', 50, 150), faixa('Contraste', 'contraste', 50, 150), sel('Distância de visão', 'distancia', [['perto', 'Perto'], ['normal', 'Normal'], ['longe', 'Longe']]), liga('Sombras', 'sombras'), sel('Partículas de areia', 'particulas', [['poucas', 'Poucas'], ['normais', 'Normais'], ['muitas', 'Muitas']]), liga('Pegadas', 'pegadas'),
      liga('Brilho suave (bloom)', 'posBrilho'), liga('Sombra de contato (oclusão)', 'posOclusao'), liga('Cor de cinema e vinheta', 'posCor'), liga('Ar quente tremendo ao meio-dia', 'posCalor')),
    grupo('Câmera', faixa('Campo de visão', 'fov', 60, 100, 1, '°'), faixa('Sensibilidade do mouse', 'sens', 0.5, 2, 0.1, 'x'), liga('Inverter eixo vertical', 'inverterY'), liga('Balanço ao correr', 'balanco'), sel('Tremor do verme', 'tremor', [['fraco', 'Fraco'], ['normal', 'Normal'], ['forte', 'Forte']])),
    grupo('Som', faixa('Volume geral', 'volGeral', 0, 100), faixa('Música', 'volMusica', 0, 100), faixa('Efeitos', 'volEfeitos', 0, 100)),
    grupo('Acessibilidade', liga('Legendas de sons', 'legendas'), sel('Tamanho da legenda', 'tamLegenda', [['pequena', 'Pequena'], ['normal', 'Normal'], ['grande', 'Grande']]), liga('Dicas na tela', 'dicas'), liga('Clarões de dano', 'clarao'), liga('Correr alterna (não precisa segurar)', 'correrAlterna'), liga('Agachar alterna', 'agacharAlterna'), liga('Mira assistida do cabo', 'miraAssistida')),
    G.s && G.modo === 'jogo' ? grupo('Jogo', el('label', {}, 'Dificuldade', el('select', { onchange: (e) => { G.s.dificuldade = ['facil', 'normal', 'dificil'][e.target.selectedIndex]; } }, [['facil', 'Fácil'], ['normal', 'Normal'], ['dificil', 'Difícil']].map(([v, t]) => el('option', { selected: G.s.dificuldade === v ? '' : null }, t))))) : null,
    grupo('Teclas', ...teclas));
  tela('painel', el('div', { class: 'caixa larga' }, el('h2', {}, 'Configurações'), cx,
    el('div', { class: 'linha' }, botao('Voltar ao padrão', () => { G.cfg = { ...CFG_PADRAO, teclas: { ...TECLAS_PADRAO } }; aplicar(); configuracoes(voltar); }), botao('Voltar', voltar))));
  cx.scrollTop = rolagem;
}

function creditos() {
  tela('painel', el('div', { class: 'caixa' }, el('h2', {}, 'Créditos'), el('p', {}, 'Areia Viva — um jogo original'),
    el('p', {}, 'Sistemas: mundo, personagem, animação, água, Âmbar, verme, montaria, base, acampamentos, inimigos, combate, naves, história, telas, configurações, som, objetivos e salvamento.'),
    el('p', {}, 'Feito com Three.js. Modelos, sons e interface gerados por código.'), botao('Voltar', menu)));
}

export function pausar() {
  if (G.modo !== 'jogo' || G.pausado || G.jogador.morto) return;
  G.pausado = true; soltar(); painelPausa();
}
function painelPausa() {
  const o = objetivoAtual(), s = G.s, hh = Math.floor(s.hora * 24);
  const msg = el('p', { class: 'msg' });
  tela('painel pausa', el('div', { class: 'caixa' }, el('h2', {}, 'Pausa'), el('p', {}, `Dia ${s.dia}, ${hh}h · ${o.nome}: ${o.texto}`),
    botao('Continuar', continuar), botao('Controles', () => controles(painelPausa)), botao('Configurações', () => configuracoes(painelPausa)),
    botao('Salvar', () => { gravarSave(); msg.textContent = 'Jogo salvo.'; }),
    botao('Salvar e voltar ao menu', () => { gravarSave(); G.voltarMenu(); }), msg));
}
export function continuar() { if (!G.pausado) return; G.pausado = false; G.capturandoTecla = null; esconderTela(); if (!G.ui.aberta) capturar(); }
export function escape() {
  if (G.modo === 'modelos') { G.voltarMenu(); return; }
  if (G.modo !== 'jogo') return;
  if (G.pausado) continuar();
  else if (G.ui.aberta) { if (G.ui.fechavel) fecharTudo(); }
  else pausar();
  som('botao');
}
