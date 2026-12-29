// Campanha em 9 capítulos, cenas, diálogos, tributo e batalha final (seção 13).
import * as THREE from 'three';
import { G, gravarSave, tecla } from './estado.js';
import { VILA, TOCA, NAVE_CAIDA, FORTE, CAMPOS_INIMIGOS, CAMPOS_ALIADOS, ITENS } from './dados.js';
import { altura, chao, naRocha, poeira, rochaProxima } from './mundo.js';
import { criarTomas, criarImperador, criarMorador, criarComandante, criarItemMao } from './modelos/personagens.js';
import { p, malha, cil } from './modelos/comum.js';
import { criarPessoa, removerPessoa, irPara, caixaEntrega, construirBase } from './base.js';
import { criarInimigo, removerInimigo, alertar, esquadrao, ataqueSaqueadores, sincronizarAliados } from './inimigos.js';
import { chamarFragata, partirFragata } from './naves.js';
import { fincarTambor, vermeDoTambor, recolherTambores, derrubarSemDano } from './montaria.js';
import { emergir } from './verme.js';
import { F, abrirPortao, fecharPortao } from './fortaleza.js';
import { depositos, largar } from './ambar.js';
import { dar, tem, pagar, darAmbar } from './inventario.js';
import { teleportar, vestir } from './personagem.js';
import { acao } from './animacao.js';
import { suave, clamp } from './util.js';
import { som } from './som.js';

const v3 = (x, y, z) => new THREE.Vector3(x, y, z);
const morador = (nome) => G.actores.find((a) => a.morador && a.nome === nome);
const inimigosDe = (grupo) => G.actores.filter((a) => a.inimigo && !a.morto && a.grupo === grupo);

/* ---------- cenas (segurar Espaço pula) ---------- */
export function cena(dur, quadro, { legendas = [], aoFim } = {}) { G.cena = { t: 0, dur, quadro, legendas, aoFim, pulo: 0 }; G.ui?.fecharTudo(); }
export function atualizarCena(dt, pulando) {
  const c = G.cena; if (!c) return;
  c.t += dt; c.pulo = pulando ? c.pulo + dt : Math.max(0, c.pulo - dt * 2);
  const l = c.legendas.filter((x) => c.t >= x[0] && c.t < (x[2] ?? x[0] + 5)).pop();
  G.ui.legendaCena(l ? l[1] : '', c.pulo);
  c.quadro(c.t, G.camera);
  if (c.t >= c.dur || c.pulo >= 1) terminarCena();
}
export function terminarCena() { const c = G.cena; if (!c) return; G.cena = null; G.ui.legendaCena(null); G.jogador.camPos.set(0, 0, 0); c.aoFim?.(); }
const olhar = (cam, pos, alvo) => { cam.position.copy(pos); cam.lookAt(alvo); };

/* ---------- abertura ---------- */
export function abertura() {
  const n = G.naveCaida, J = G.jogador, y = altura(NAVE_CAIDA.x, NAVE_CAIDA.z) - 0.25;
  const destino = v3(NAVE_CAIDA.x, y, NAVE_CAIDA.z), origem = v3(NAVE_CAIDA.x + 90, y + 55, NAVE_CAIDA.z + 70);
  G.horaVisual = 6.2 / 24;
  const fora = v3(36, 0, 535); fora.y = chao(fora.x, fora.z);
  teleportar(fora.x, fora.z); J.grupo.visible = false; J.camYaw = Math.PI; J.yaw = Math.PI;
  cena(40, (t, cam) => {
    const k = Math.min(1, t / 11), e = 1 - (1 - k) ** 2;
    n.position.lerpVectors(origem, destino, e); n.position.y += k > 0.8 ? 0 : (1 - k) * 4;
    n.rotation.set(0.1 + (1 - k) * 0.5, 2.4, 0.32 + Math.sin(t * 7) * (1 - k) * 0.3);
    if (t < 16 && Math.random() < 0.7) poeira(n.position.clone().setY(n.position.y + 1), { n: 2, cor: 0x2a2420, tam: 1.1, sobe: 1.2, grav: 0.1, vida: 3 });
    if (k > 0.75 && t < 13) { poeira(n.position, { n: 8, raio: 2, vel: 4, tam: 1 }); if (!G.cena.bateu) { G.cena.bateu = true; som('explosao', 0.7); } }
    if (t < 13) olhar(cam, v3(NAVE_CAIDA.x - 14, y + 4, NAVE_CAIDA.z - 16), n.position);
    else if (t < 23) { J.grupo.visible = true; olhar(cam, v3(fora.x - 2.6, fora.y + 1.7, fora.z - 3.4 + (t - 13) * 0.05), v3(fora.x, fora.y + 1.5, fora.z)); }
    else { J.grupo.visible = true; const s = suave((t - 23) / 17); olhar(cam, v3(fora.x + 1.4 + s * 3, fora.y + 2.2 + s * 9, fora.z + 4 + s * 5), v3(fora.x - s * 6, fora.y + 1.4, fora.z - 30 - s * 40)); }
    if (t > 26 && !G.cena.ronco) { G.cena.ronco = true; som('trompa'); J.tremor = 0.5; }
    if (t > 26 && t < 31) for (let i = 0; i < 3; i++) poeira(v3(fora.x + (Math.random() - 0.5) * 8, fora.y, fora.z - Math.random() * 8), { n: 1, tam: 0.12, sobe: 1.6, grav: -2, vida: 0.6 });
    G.ui.titulo(t > 28 && t < 37);
  }, {
    legendas: [[1, '[vento]', 6], [12, '[metal esfriando]', 17], [17, 'Cantil: quase vazio. Atrás, a Arraia quebrada.', 22], [26, '[ronco grave ao longe — a areia vibra]', 32]],
    aoFim: () => { G.horaVisual = null; n.position.copy(destino); n.rotation.set(0.1, 2.4, 0.32); J.grupo.visible = true; J.camYaw = Math.PI; G.ui.titulo(false); guiaMira(); gravarSave(); },
  });
}

// Mira guia o recém-chegado: primeira coleta, rocha e chegada à vila.
export function guiaMira() {
  const mira = morador('Mira'); if (!mira || G.s.flags.chegou) return;
  const J = G.jogador;
  mira.pos.set(33, 0, 522); mira.naPorta = false;
  G.s.flags.passoGuia ||= 0;
  const falar = (txt) => G.ui.dialogo('Mira', txt, null);
  if (!G.s.flags.passoGuia) falar('Caiu do céu e não morreu. O deserto gosta de você. Vem, antes que ele mude de ideia.');
  mira.guia = (a, dt) => {
    const f = G.s.flags, d = a.pos.distanceTo(J.pos), passo = f.passoGuia;
    const ir = (x, z) => { if (d > 14) { a.vel = 0; a.yaw = Math.atan2(J.pos.x - a.pos.x, J.pos.z - a.pos.z); return false; } return irPara(a, x, z, d < 6 ? 4.2 : 2.6, dt, 1.2); };
    if (passo === 0) { if (ir(32.5, 482.5)) { f.passoGuia = 1; falar(`Âmbar. É a moeda e é a água. Chegue perto e segure ${tecla('interagir')}.`); G.dica('coleta'); } }
    else if (passo === 1) { a.vel = 0; a.yaw = Math.atan2(J.pos.x - a.pos.x, J.pos.z - a.pos.z); if (f.coletouMao) { f.passoGuia = 2; f.tAviso = 0; falar('Sentiu o chão? É ele. SOBE NA ROCHA!  (encoste na pedra e segure W)'); vermePassando(); } }
    else if (passo === 2) {
      const r = rochaProxima(J.pos.x, J.pos.z, 80) || { x: 34, z: 446 };
      ir(r.x + r.r * 0.9 || 34, r.z || 446);
      f.tAviso += dt; J.tremor = Math.max(J.tremor, f.tAviso < 6 ? 0.18 : 0);
      if ((naRocha(J.pos) && f.tAviso > 3) || f.tAviso > 30) { f.passoGuia = 3; falar('Viu o rastro? Em cima da pedra ele não alcança, e o barulho não sobe. Correr faz barulho. Agora, a vila.'); }
    } else if (passo === 3) { if (ir(VILA.x + 2, VILA.z - 2)) { a.guia = null; f.chegou = 1; conversar(morador('Tomás')); } }
    if (d > 60 && passo < 3) { a.pos.x = J.pos.x + 5; a.pos.z = J.pos.z - 5; }
  };
}
function vermePassando() {
  const J = G.jogador, t = { x: J.pos.x - 60, z: J.pos.z - 10 };
  const v = vermeDoTambor('medio', t, { decorativo: true });
  emergir(v, { x: t.x, z: t.z - 90 }, 0, 1); v.dir.set(0, 0, 1); v.alvo.set(t.x, 0, t.z);
}

/* ---------- diálogos ---------- */
const FALAS = {
  'Tomás': ['Quem cai aqui, trabalha aqui. Colete Âmbar, pague sua água, e a vila é sua casa.', 'A toca na rocha, a oeste, é sua por enquanto. Entregue o Âmbar na caixa.', 'O Consórcio chama isso de tributo. Eu chamo de sede com carimbo.'],
  Mira: ['Parado na sombra o traje resfria. Aprenda isso antes de aprender a lutar.', 'Ele não tem olhos. Caça pelo som. Agachado, você é quase nada.', 'No tambor ele vem reto. Fique ao lado, nunca na frente.'],
  Lia: ['Ferro, couro e Âmbar. Diga o que precisa.', 'Uma máquina grita pro deserto inteiro. Saiba a hora de desligar.'],
  Rui: ['Água é cinco Âmbar o gole. De noite também.', 'O poço já foi mais fundo. Ou o balde que encurtou.'],
  Sara: ['Traje bom é água que fica no corpo.', 'Teço de manhã, que à tarde a areia entra no tear.'],
  Beto: ['Achei um depósito! Não conto. Tá bom: pro leste, perto das rochas altas.', 'Quando eu crescer vou montar num verme.'],
  Nina: ['Você não me viu.', 'Tem um posto do Consórcio pro noroeste. Eles guardam gente numa jaula.'],
};
export function conversar(a) {
  if (!a) return;
  const nome = a.nome, falas = FALAS[nome] || ['Bom sol pra você.', G.s.reputacao > 50 ? 'Meus filhos imitam o seu jeito de andar.' : 'Cuidado com o barulho.', G.s.cap >= 6 ? 'O Coletor. Nunca pensei que ia ver.' : 'O sino do Consórcio toca de sete em sete dias.'];
  const i = (G.s.flags['fala_' + nome] = (G.s.flags['fala_' + nome] ?? -1) + 1);
  let fala = falas[(i + Math.max(0, G.s.cap - 1)) % falas.length];
  if (nome === 'Tomás') fala = G.s.cap === 1 ? falas[0] : G.s.escolha === 'A' ? 'Agora a areia é nossa.' : objetivoAtual().dica || fala;
  const ops = [];
  if (nome === 'Lia') ops.push({ t: 'Comprar e vender', f: () => G.ui.loja(G.s.base >= 3 || G.s.cap >= 3) });
  if (nome === 'Sara') ops.push({ t: 'Ver trajes', f: () => G.ui.loja(false) });
  if (nome === 'Rui') ops.push({ t: 'Comprar água (5 por carga)', f: () => { if (pagar(5)) { G.s.cantil = Math.min(G.s.itens.cantilG ? 4 : 2, G.s.cantil + 1); G.hudSujo = true; som('gole'); } else G.avisar('Âmbar insuficiente', '💧'); } });
  if (nome === 'Mira') ops.push({ t: 'Treinar combate no cercado', f: () => { const x = VILA.x + 2, z = VILA.z + 38; teleportar(x, z + 2); const s = criarInimigo('saqueador', x, z - 2, { grupo: 'treino', batalha: true, treino: true }); alertar(s); G.avisar('Treino: clique esquerdo ataca, direito defende', '⚔'); } });
  if (nome === 'Tomás' && !G.s.flags.missaoEntrega && G.s.cap > 1) ops.push({ t: 'Missão: entregar 60 Âmbar para a vila', f: () => { if (pagar(60)) { G.s.flags.missaoEntrega = 1; G.s.reputacao = Math.min(100, G.s.reputacao + 15); G.avisar('Reputação +15', '★'); } else G.avisar('Âmbar insuficiente', '★'); } });
  if (G.s.reputacao >= 60 && G.s.flags.presente !== G.s.dia && G.s.flags.semProducao !== 1) { G.s.flags.presente = G.s.dia; dar('tamaras'); G.avisar(nome + ' te deu um presente', '🎁'); }
  if (ops.length) ops.push({ t: 'Até mais' });
  a.yaw = Math.atan2(G.jogador.pos.x - a.pos.x, G.jogador.pos.z - a.pos.z);
  acao(a.h, 'falar', 3);
  G.ui.dialogo(nome, fala, ops.length ? ops : null, a);
}
export function conversarCampo(c, a) {
  const aliado = CAMPOS_ALIADOS.includes(c) || G.s.conquistados.includes(c.id);
  if (!aliado) return;
  const missao = G.s.flags['missao_' + c.id];
  const ops = [{ t: 'Comércio', f: () => G.ui.loja(false) }, { t: 'Recrutar aliado (60 Âmbar)', f: () => { if (G.s.cap < 2) return G.avisar('Ainda não confiam em você (capítulo 2)', '🤝'); if (!pagar(60)) return G.avisar('Âmbar insuficiente', '🤝'); G.recrutar(); } }];
  if (!missao) ops.push({ t: 'Missão: espantar saqueadores', f: () => { G.s.flags['missao_' + c.id] = 1; G.missao = { id: c.id }; ataqueSaqueadores(c.x, c.z, 2); } });
  ops.push({ t: 'Até mais' });
  G.ui.dialogo(a.nome, `Aqui é ${c.nome}. Água e sombra pra quem chega em paz.`, ops, a);
}

/* ---------- tributo ---------- */
export function cobrarTributo(deCapitulo) {
  const s = G.s; if (G.tributo) return;
  G.tributo = { etapa: 'descendo', t: 0, deCapitulo };
  const x = VILA.x - 2, z = VILA.z - 55;
  chamarFragata(x, z, 0); som('sino'); G.alarme = 12; G.avisar('A Fragata do Consórcio está descendo', '🔔'); G.dica('tributo');
  const fala = () => { G.ui.tributo(s.valorTributo + s.divida, escolherTributo); };
  if (deCapitulo) {
    cena(14, (t, cam) => olhar(cam, v3(VILA.x + 16 - t * 0.5, altura(VILA.x, VILA.z) + 4, VILA.z + 8), v3(VILA.x - 2, altura(VILA.x, VILA.z) + Math.max(5, 40 - t * 5), VILA.z - 55)), {
      legendas: [[1, '[sino da vila]', 4], [5, `Varek: "Tributo. ${s.valorTributo} Âmbar. O imperador agradece a pontualidade."`, 10], [10, 'Varek: "E o sino vem comigo. Como garantia."', 14]],
      aoFim: () => { if (G.torreSino) { const sino = G.torreSino.clone(); sino.visible = false; } G.s.flags.semSino = 1; fala(); },
    });
  } else setTimeout(fala, 3500);
}
function escolherTributo(qual) {
  const s = G.s, valor = s.valorTributo + s.divida;
  if (qual === 'pagar') { if (!pagar(valor)) return false; s.divida = 0; G.avisar('Tributo pago. Uma semana de paz.', '◆'); }
  else if (qual === 'vila') {
    const tinha = pagar(valor);
    s.divida = valor - (tinha ? 0 : 0); if (tinha) { s.reputacao = Math.min(100, s.reputacao + 15); G.avisar('A vila comemora: reputação +15 e depósitos escondidos no mapa', '★'); } else G.avisar('Sem Âmbar para os dois: os moradores estão tristes', '★');
    s.medo = Math.min(100, s.medo + 10); s.flags.segredos = 1; s.flags.pocoSecoAte = s.dia + 2;
  } else {
    s.divida = valor; s.flags.descontoAte = s.dia + 1; s.flags.esquadraoNoDia = s.dia + 1; s.flags.semProducao = 1; s.medo = Math.min(100, s.medo + 10); s.reputacao = Math.max(0, s.reputacao - 8);
    G.avisar('Desconto na loja por 1 dia. O Consórcio vai mandar soldados.', '⚠');
  }
  if (qual !== 'gastar') s.flags.semProducao = 0;
  s.valorTributo += 25; s.proxTributo = s.dia + 7; s.flags.tributoEscolha = qual;
  G.tributo = null; partirFragata(); G.hudSujo = true; G.aoTributo?.(qual); gravarSave();
  return true;
}

/* ---------- capítulos ---------- */
const conq = (ids) => ids.filter((i) => G.s.conquistados.includes(i)).length;
const colsDestruidas = () => Object.keys(G.s.mortos).filter((k) => k.startsWith('col_')).length;
const proximoCampo = (ids) => CAMPOS_INIMIGOS.find((c) => ids.includes(c.id) && !G.s.conquistados.includes(c.id));
export const CAPITULOS = [null,
  { nome: 'Sobreviver', obj: () => (G.s.flags.chegou ? `Colete e entregue 50 Âmbar na toca (${Math.min(50, G.s.flags.entregue || 0)}/50)` : 'Siga a Mira até a vila'), marca: () => (G.s.flags.chegou ? caixaEntrega : morador('Mira')?.pos), feito: () => (G.s.flags.entregue || 0) >= 50,
    fim: 'A toca agora é sua. Tomás: "Pagou a primeira água. Fique."', dica: 'Cinquenta Âmbar na caixa da toca. Depois conversamos.' },
  { nome: 'A vila cresce', obj: () => (G.s.base < 2 ? `Evolua a base para Casa na caixa da toca (150 Âmbar; guardado ${G.s.guardado})` : !G.s.flags.colocou ? 'Coloque a máquina coletora sobre um depósito' : 'Defenda a coletora dos saqueadores'), marca: () => (G.s.base < 2 ? caixaEntrega : G.s.coletora || depositos[0]), feito: () => G.s.flags.defendeu,
    fim: 'Fabricação liberada. Você já pode recrutar aliados nos acampamentos.', dica: 'Guarde Âmbar e levante uma casa. A Lia tem uma máquina pra você.' },
  { nome: 'O tributo', obj: () => 'A Fragata desce: responda ao Consórcio na vila', marca: () => ({ x: VILA.x, z: VILA.z }), feito: () => G.s.flags.tributoEscolha,
    fim: 'Varek quebra o reservatório "por atraso". Resistir começa hoje.', dica: 'Eles vêm cobrar. Esteja na vila.' },
  { nome: 'O verme é seu', obj: () => (!G.s.flags.montou ? `Finque o tambor (${tecla('tambor')}), fique ao lado do caminho e prenda o cabo no anel verde` : `Atravesse o deserto montado (${Math.min(800, Math.floor(G.s.flags.distMontado || 0))}/800 m)`), marca: () => ({ x: -80, z: 120 }), feito: () => (G.s.flags.distMontado || 0) >= 800,
    fim: 'Montaria livre. Mira, da rocha: "Agora o deserto anda com você!"', dica: 'A Mira vai te ensinar o tambor. Vá para areia aberta.' },
  { nome: 'Libertar e juntar', obj: () => `Liberte os 3 postos próximos (${conq(['i1', 'i2', 'i3'])}/3) e destrua 2 coletoras (${Math.min(2, colsDestruidas())}/2)`, marca: () => proximoCampo(['i1', 'i2', 'i3']), feito: () => conq(['i1', 'i2', 'i3']) === 3 && colsDestruidas() >= 2,
    fim: 'O mais velho dos libertos: "A gente ouviu falar de você antes de ver você."', dica: 'Três postos perto daqui têm gente na jaula. Vá buscar.' },
  { nome: 'O escolhido', obj: () => (G.retaliacao ? `Defenda a vila — onda ${G.retaliacao.onda}/3` : 'Volte para a vila: o Consórcio vai retaliar'), marca: () => ({ x: VILA.x, z: VILA.z }), feito: () => G.s.flags.defendeuVila,
    fim: 'Tomás entrega o lenço verde-água: "Não é profecia, menino. É conta: você fez, a gente viu." Agora você pode consertar a Arraia.', dica: 'Eles vão responder. Fique na vila.' },
  { nome: 'O exército da areia', obj: () => G.retomada ? 'Retome o poço: derrote os guardas' : `Fortaleza ${G.s.base >= 4 ? '✔' : '✘'} · aliados ${Math.min(10, G.s.aliados.length)}/10 · postos ${G.s.conquistados.length}/6 · verme grande ${G.s.flags.montouGrande ? '✔' : '✘'}`, marca: () => (G.retomada || G.s.base < 4 ? { x: VILA.x - 7, z: VILA.z + 2 } : proximoCampo(['i4', 'i5', 'i6', 'i1', 'i2', 'i3'])), feito: () => G.s.flags.retomouPoco,
    fim: 'Ninguém se mexe. O caminho para a fortaleza do imperador aparece no mapa.', dica: 'Fortaleza, dez aliados, todos os postos e um verme grande (lança-cabo duplo). Aí a vila marcha.' },
  { nome: 'O Colosso', obj: () => (G.jogador.montado && G.verme?.tipo === 'colosso' ? 'Siga montado até o portão da fortaleza, ao norte' : `Na areia, com lança-cabo duplo e 2 aliados, finque 3 tambores (${G.batalhaColosso?.n || 0}/3)`), marca: () => (G.jogador.montado ? { x: FORTE.x, z: FORTE.z + FORTE.r } : { x: 0, z: -40 }), feito: () => G.s.flags.chegouForte,
    fim: 'O portão caiu.', dica: 'Três tambores juntos chamam o Colosso. Leve dois aliados e o cabo duplo.' },
  { nome: 'A queda do Consórcio', obj: () => ['', 'O Colosso derruba o portão', 'Limpe o pátio (prisão: liberte os presos)', 'Cale os atiradores nas torres e abra as 3 válvulas', 'Duelo com Varek no pátio', 'Suba a torre do trono, destrua os geradores e encare Aldor Vane'][G.batalha?.fase || 2], marca: () => (!G.batalha ? { x: FORTE.x, z: FORTE.z + FORTE.r - 6 } : G.batalha.fase === 3 ? F.valvulas.find((v) => !v.aberta) || F.torres[0] : G.batalha.fase === 5 ? F.porta : { x: FORTE.x, z: FORTE.z + 50 }), feito: () => G.s.escolha,
    fim: '', dica: 'Termine o que começou.' },
  { nome: 'Deserto livre', obj: () => 'Mundo livre: colete, monte, ajude os povoados', marca: () => null, feito: () => false, dica: '' },
];
export const objetivoAtual = () => { const c = CAPITULOS[Math.min(G.s.cap, 10)]; return { nome: c.nome, texto: c.obj(), marca: c.marca(), dica: c.dica }; };
export function secundarios() {
  const s = G.s, l = [];
  if (!s.flags.missaoEntrega) l.push('Entregar 60 Âmbar para a vila (fale com Tomás)');
  l.push('Espantar saqueadores nos acampamentos aliados (fale com o chefe)', 'Destruir coletoras do Consórcio', 'Voltar à nave quebrada e tirar peças');
  if (s.cap >= 6 && s.naveAvariada) l.push('Consertar a Arraia');
  return l;
}

function aoEntrar(cap) {
  const s = G.s;
  if (cap === 4) { if (!tem('tambor')) dar('tambor'); if (!tem('cabo') && !tem('cabo2')) dar('cabo'); G.ui.dialogo('Mira', 'Leva o tambor e o lança-cabo. Finque longe da vila, fique AO LADO do caminho dele e aperte quando o anel ficar verde.', null); }
  if (cap === 6) G.retaliacaoPendente = true;
  if (cap === 7) s.flags.distMontado ||= 0;
  if (cap === 8) G.ui.dialogo('Tomás', 'O Colosso só ouve três tambores de uma vez. Leve dois dos seus. E o cabo duplo.', null);
}
export function avancarCapitulo() {
  const s = G.s, c = CAPITULOS[s.cap];
  G.avisar('Objetivo concluído: ' + c.nome, '✔'); som('sino');
  s.cap++;
  if (c.fim) G.ui.dialogo(s.cap === 7 ? 'Tomás' : 'Capítulo concluído', c.fim, null);
  setTimeout(() => G.avisar('Novo objetivo: ' + CAPITULOS[s.cap].nome, '◇'), 4200);
  if (s.cap === 7) { s.flags.lencoVigia = 1; vestir(); }
  if (s.cap === 3 || s.cap === 5 || s.cap === 7) setTimeout(() => G.avisar('Nova área: ' + { 3: 'o mapa além das dunas próximas', 5: 'o mar de dunas (exige Vila)', 7: 'a montanha negra (exige Fortaleza)' }[s.cap], '🗺'), 8400);
  aoEntrar(s.cap); G.hudSujo = true; gravarSave();
}

/* ---------- ganchos ---------- */
export function ligarGanchos() {
  G.aoEntregar = (n) => { G.s.flags.entregue = (G.s.flags.entregue || 0) + n; };
  G.aoColetarMao = () => { G.s.flags.coletouMao = 1; };
  G.aoColocarColetora = () => { if (G.s.cap === 2 && !G.s.flags.colocou) { G.s.flags.colocou = 1; G.defesa = { t: 8 }; } };
  G.aoEvoluir = () => { if (G.s.cap === 2 && G.s.base >= 2 && !G.s.flags.ganhouColetora) { G.s.flags.ganhouColetora = 1; dar('coletora'); G.ui.dialogo('Lia', 'Ela grita Âmbar pro deserto inteiro. Defende ela ou foge dela.', null); } };
  G.aoMontar = (v) => { G.s.flags.montou = 1; if (v.tipo === 'grande') G.s.flags.montouGrande = 1; if (G.s.cap === 4 && !G.s.flags.cenaMontaria) { G.s.flags.cenaMontaria = 1; G.ui.dialogo('Mira', 'Agora o deserto anda com você!', null); } };
  G.aoCavalgar = (v, dt) => {
    G.s.flags.distMontado = (G.s.flags.distMontado || 0) + v.def.vel * dt * (G.acelerarMontaria || 1);
    if (v.tipo === 'colosso' && G.s.cap === 8 && Math.hypot(G.jogador.pos.x - FORTE.x, G.jogador.pos.z - (FORTE.z + FORTE.r)) < 70) { G.s.flags.chegouForte = 1; avancarCapitulo(); batalhaFinal(); }
  };
  G.aoFincarTambor = () => {
    if (G.s.cap !== 8 || !G.batalhaColosso) return;
    const C = G.batalhaColosso; C.n++;
    if (C.n >= 3) {
      if (!tem('cabo2') || G.aliadosSeguindo() < 2) { G.avisar('Precisa do lança-cabo duplo e de 2 aliados com você', '🥁'); C.n = 0; recolherTambores(); return; }
      const t = { x: G.jogador.pos.x, z: G.jogador.pos.z - 9 };
      vermeDoTambor('colosso', t, { persistente: true }); G.avisar('O COLOSSO vem vindo', '🐛'); G.legenda('[o mapa inteiro treme]'); som('trompa');
    }
  };
  G.aoDestruirColetora = (c) => { G.reforco = { t: 20, x: c.x, z: c.z }; };
  G.atacarAcamp = () => ataqueSaqueadores(G.s.acamp.x, G.s.acamp.z, 2);
  G.aoAmanhecer = () => { G.reabastecer(); const s = G.s; if (s.flags.esquadraoNoDia && s.dia >= s.flags.esquadraoNoDia) { s.flags.esquadraoNoDia = 0; G.esquadraoPendente = true; } };
  G.aoMorrer = () => { G.ui.derrota(G.jogador.motivo); };
  G.aoRenascer = () => {
    derrubarSemDano();
    for (const a of [...G.actores]) if (a.inimigo && (a.evento || a.treino)) removerInimigo(a);
    for (const a of G.actores) { if (a.inimigo) { a.estado = 'patrulha'; } if (a.aliado) { a.ordem = 3; a.ponto = { x: VILA.x - 8 + a.dados.i, z: VILA.z + 8 }; a.pos.set(a.ponto.x, 0, a.ponto.z); a.caido = 0; a.vida = 100; a.h.corpo.rotation.z = 0; setTimeout(() => { a.ordem = 0; }, 100); } }
    if (G.verme) { G.verme.m.liberar(); G.verme = null; } G.removerVerme(); recolherTambores(); G.barulho.valor = 0;
    if (G.batalhaColosso) G.batalhaColosso.n = 0;
    if (G.retaliacao) { G.retaliacao = null; G.retaliacaoPendente = true; partirFragata(); }
    if (G.retomada) G.retomada = null;
    if (G.batalha) reiniciarBatalha();
  };
}

/* ---------- batalha final ---------- */
let prisioneiros = [], geradores = [], aldor = null;
function limparBatalha() {
  for (const a of [...G.actores]) if (a.campo === 'forte') removerInimigo(a);
  for (const g of geradores) { G.scene.remove(g.h.raiz); const i = G.actores.indexOf(g); if (i >= 0) G.actores.splice(i, 1); }
  for (const a of prisioneiros) removerPessoa(a);
  if (aldor) removerPessoa(aldor);
  prisioneiros = []; geradores = []; aldor = null; F.escudo.visible = false; G.drones = false;
  for (const v of F.valvulas) v.aberta = false;
}
const soldadoForte = (tipo, x, z, extra = {}) => { const a = criarInimigo(tipo, x, z, { campo: 'forte', grupo: 'patio', batalha: true, ...extra }); alertar(a); return a; };
export function batalhaFinal(fase = 1) {
  limparBatalha(); recolherTambores();
  const cx = FORTE.x, cz = FORTE.z;
  G.batalha = { fase: 1, ondas: 0 };
  if (fase > 1) { abrirPortao(true); teleportar(cx, cz + FORTE.r + 8); G.jogador.camYaw = Math.PI; iniciarFase(fase); return; }
  fecharPortao();
  if (G.verme) { G.verme.m.liberar(); G.verme = null; } derrubarSemDano();
  const colosso = vermeDoTambor('colosso', { x: cx + 40, z: cz + FORTE.r + 20 });
  G.verme = colosso; colosso.decorativo = true;
  emergir(colosso, { x: cx, z: cz + FORTE.r + 190 }, 0, -1); colosso.alvo.set(cx, 0, cz + FORTE.r);
  teleportar(cx + 8, cz + FORTE.r + 36); G.jogador.camYaw = Math.PI; G.jogador.yaw = Math.PI;
  cena(10, (t, cam) => {
    olhar(cam, v3(cx + 70 - t * 2, F.h0 + 26, cz + FORTE.r + 75), v3(cx, F.h0 + 10, cz + FORTE.r));
    colosso.pos.z = Math.max(cz + FORTE.r + 10, cz + FORTE.r + 190 - t * 30);
    colosso.pos.y = F.h0 - 2 + Math.sin(Math.min(1, t / 6) * Math.PI) * 6 - Math.max(0, t - 7) * 14;
    colosso.m.mover(colosso.pos); colosso.m.abrir(t > 4 && t < 7 ? 0.6 : 0, 0.016);
    if (t > 6 && !G.cena.caiu) { G.cena.caiu = true; abrirPortao(); som('explosao'); som('alarme'); G.jogador.tremor = 1.2; poeira(v3(cx, F.h0 + 3, cz + FORTE.r), { n: 200, raio: 9, tam: 2.5, sobe: 3, vel: 6, vida: 3.5 }); }
  }, { legendas: [[0.5, '[o chão inteiro treme]', 5], [6, '[sino de alarme da fortaleza]', 10]], aoFim: () => { abrirPortao(); if (G.verme === colosso) { colosso.m.liberar(); G.verme = null; } iniciarFase(2); } });
}
function iniciarFase(n) {
  const cx = FORTE.x, cz = FORTE.z, B = G.batalha; B.fase = n; B.t = 0;
  G.avisar(['', '', 'Fase 2 — o pátio', 'Fase 3 — o reservatório', 'Fase 4 — o duelo', 'Fase 5 — o trono'][n], '⚔');
  if (n === 2) {
    sincronizarAliados();
    for (let i = 0; i < 4; i++) soldadoForte('guarda', cx - 9 + i * 6, cz + 88);
    for (let i = 0; i < 12; i++) soldadoForte('soldado', cx - 33 + (i % 6) * 12, cz + 62 - Math.floor(i / 6) * 30);
    B.ondas = 0; B.patrulha = 12;
  }
  if (n === 3) {
    F.torres.forEach((t) => { const a = soldadoForte('atirador', t.x, t.z, { grupo: 'torres' }); a.pos.y = t.topo; });
  }
  if (n === 4) {
    const a = soldadoForte('comandante', cx, cz + 45, { grupo: 'duelo' }); a.vida = a.max = 420; a.def = { ...a.def, cadencia: 1.7, vel: 4 };
    a.duelo = { aoCair: () => {
      cena(5, (t, cam) => olhar(cam, v3(a.pos.x + 3, a.pos.y + 2, a.pos.z + 4), a.pos.clone().setY(a.pos.y + 0.8)), { legendas: [[0.5, 'Varek larga a lâmina: "Eu só cumpria ordens."', 5]], aoFim: () => G.ui.dialogo('Varek', '"Eu só cumpria ordens."', [{ t: 'Poupar', f: () => { G.s.flags.varek = 'poupado'; iniciarFase(5); } }, { t: 'Prender', f: () => { G.s.flags.varek = 'preso'; iniciarFase(5); } }], null, true) });
    } };
    G.ui.dialogo('Varek', 'O pátio é nosso. Só nosso.', null);
  }
  if (n === 5) { for (let i = 0; i < 4; i++) soldadoForte('guarda', cx - 6 + i * 4, cz + 24, { grupo: 'porta' }); G.ui.dialogo('Mira', 'A porta da torre! Ele está lá em cima.', null); }
  gravarSave();
}
export function reiniciarBatalha() { const f = G.batalha?.fase || 2; batalhaFinal(Math.max(2, f)); }
function salaDoTrono() {
  const cx = FORTE.x, cz = FORTE.z, y = F.piso;
  teleportar(cx, cz + 11, y); G.jogador.camYaw = Math.PI; G.jogador.yaw = Math.PI; G.ambienteExtra = 0.8;
  for (const a of G.actores) if (a.aliado) { a.pos.set(cx + (a.dados.i % 4) * 2 - 3, y, cz + 12); }
  aldor = criarPessoa({ h: criarImperador(), nome: 'Aldor Vane', x: cx, z: cz - 8.6, fixo: true });
  aldor.pos.y = y + 1.1; aldor.h.raiz.position.copy(aldor.pos); acao(aldor.h, 'sentar', 0);
  F.escudo.visible = true; G.batalha.sala = true;
  geradores = [[-9, -4], [9, -4], [-9, 8], [9, 8]].map(([dx, dz]) => {
    const raiz = new THREE.Group(); raiz.add(malha([p(cil(0.6, 0.8, 0.5), 0x4a6a8a, [0, 0.25, 0]), p(cil(0.2, 0.2, 1.4), 0x55565a, [0, 1.1, 0]), p(new THREE.OctahedronGeometry(0.4), 0xffb02e, [0, 2, 0])]));
    raiz.position.set(cx + dx, y, cz + dz); G.scene.add(raiz);
    const g = { inimigo: true, estatico: true, pos: v3(cx + dx, y, cz + dz), h: { raiz }, vida: 40, morto: 0 };
    g.ferir = (d) => { g.vida -= d; G.alvoVida = { nome: 'Gerador do escudo', v: g.vida, max: 40, t: 3 }; if (g.vida <= 0 && !g.morto) { g.morto = 1; raiz.scale.y = 0.35; som('explosao', 0.5); poeira(g.pos.clone().setY(y + 1.5), { n: 30, cor: 0xffc060, tam: 0.3, sobe: 1.5 }); if (geradores.every((q) => q.morto)) semEscudo(); } };
    G.actores.push(g); return g;
  });
  for (let i = 0; i < 4; i++) { const d = criarInimigo('drone', cx - 6 + i * 4, cz - 1, { campo: 'forte', grupo: 'sala', batalha: true }); d.pos.y = y + 2.5; alertar(d); }
  G.ui.dialogo('Aldor Vane', '"Você coletou muito. Agora devolva."', null);
  G.avisar('Destrua os 4 geradores nos cantos', '⚡');
}
function semEscudo() {
  F.escudo.visible = false; aldor.h.anim.acao = null; acao(aldor.h, 'falar', 6);
  for (const a of [...G.actores]) if (a.inimigo && a.grupo === 'sala') a.ferir?.(999);
  G.ui.dialogo('Aldor Vane', '"Sem mim, vocês morrem de sede em um ano." Ele se levanta e tira o anel de Âmbar. "Fique com tudo. Só não abra o reservatório."', [
    { t: 'A) DEVOLVER A ÁGUA', f: () => terminar('A') }, { t: 'B) GOVERNAR', f: () => terminar('B') }], null, true);
}
function terminar(qual) {
  const s = G.s, cx = FORTE.x, cz = FORTE.z;
  s.escolha = qual; s.cap = 10;
  G.batalha = null; G.ambienteExtra = 0;
  for (const a of [...G.actores]) if (a.campo === 'forte') removerInimigo(a);
  const cenaA = (t, cam) => { const y = altura(VILA.x, VILA.z); olhar(cam, v3(VILA.x + 18 - t * 0.8, y + 8, VILA.z + 20), v3(VILA.x - 4, y + 2, VILA.z)); if (Math.random() < 0.5) poeira(v3(VILA.x - 7, y + 2.5, VILA.z + 2), { n: 3, cor: 0x60b0ff, tam: 0.25, sobe: 2.5, grav: -1 }); };
  const cenaB = (t, cam) => olhar(cam, v3(cx + 4 - t * 0.3, F.piso + 3, cz - 6), v3(cx, F.piso + 1.8 + t * 0.1, cz + 18));
  if (qual === 'B') { G.jogador.pos.set(cx, F.piso + 1.1, cz - 8); s.flags.capaAzul = 1; }
  if (qual === 'A') { G.horaVisual = 17.4 / 24; G.alarme = 0; }
  if (aldor) { removerPessoa(aldor); aldor = null; }
  cena(14, qual === 'A' ? cenaA : cenaB, {
    legendas: qual === 'A' ? [[0.5, 'A água corre pelos canais até as vilas. O sino volta para a torre.', 5], [6, 'Aldor Vane puxa balde no poço da vila das Fendas.', 10], [10, 'Tomás: "Agora a areia é nossa." Você vira guardião, não rei.', 14]] : [[0.5, 'O tributo acaba. A fortaleza é sua.', 5], [6, 'Os soldados te saúdam. Aldor Vane, seu conselheiro, preso na torre.', 10], [10, 'Mira, lá de baixo: "Cuidado pra não virar ele."', 14]],
    aoFim: () => { G.horaVisual = null; aplicarFinal(); teleportar(VILA.x + 2, VILA.z + 4); gravarSave(); G.ui.vitoria(); },
  });
  gravarSave();
}
export function aplicarFinal() {
  if (!G.s.escolha) return;
  abrirPortao(true);
  if (G.s.escolha === 'A' && !morador('Aldor')) { const h = criarMorador(2, { altura: 1.9, grosso: 0.9, cabelo: 0xf0eee8, barba: 0xeceae4, pele: 0xe3cdbd }); h.segurar(null); const a = criarPessoa({ nome: 'Aldor', funcao: 'aguadeiro', morador: true, h, x: VILA.x - 8, z: VILA.z + 4.4, posto: { x: VILA.x - 8.6, z: VILA.z + 3.4 }, i: 1 }); G.aldorPoco = a; }
}

/* ---------- atualização da campanha ---------- */
export function atualizarHistoria(dt) {
  const s = G.s, J = G.jogador;
  if (!s || J.morto) return;
  const naVila = Math.hypot(J.pos.x - VILA.x, J.pos.z - VILA.z) < 70;
  if (s.cap >= 1 && s.cap <= 8 && !G.cena && !G.ui.aberta && CAPITULOS[s.cap].feito()) avancarCapitulo();
  if (G.reforco && (G.reforco.t -= dt) <= 0) { esquadrao(G.reforco.x + 34, G.reforco.z - 20, 3); G.avisar('Reforços do Consórcio chegaram', '⚔'); G.reforco = null; }
  // saqueadores contra a primeira coletora
  if (G.defesa) {
    const D = G.defesa;
    if (D.t > 0) { D.t -= dt; if (D.t <= 0 && s.coletora) ataqueSaqueadores(s.coletora.x, s.coletora.z, 2); else if (D.t <= 0) { s.flags.colocou = 0; G.defesa = null; } }
    else if (!inimigosDe('saque').length) { if (s.coletora) s.flags.defendeu = 1; else s.flags.colocou = 0; G.defesa = null; }
  }
  if (s.cap === 3 && !s.flags.tributoEscolha && !G.tributo && naVila && !G.cena && !G.ui.aberta) cobrarTributo(true);
  if (s.cap > 3 && s.dia >= s.proxTributo && !G.tributo && s.escolha == null && naVila && !J.montado && !G.batalha && !G.cena && !G.ui.aberta) cobrarTributo(false);
  if (G.esquadraoPendente && naVila) { G.esquadraoPendente = false; esquadrao(VILA.x, VILA.z - 50, 6); G.alarme = 20; G.avisar('Esquadrão do Consórcio na vila!', '⚔'); }
  // retaliação em 3 ondas (capítulo 6)
  if (s.cap === 6 && G.retaliacaoPendente !== false && !G.retaliacao && naVila && !s.flags.defendeuVila && !G.cena && !J.montado) { G.retaliacao = { onda: 0, t: 6 }; G.retaliacaoPendente = false; G.alarme = 30; chamarFragata(VILA.x + 20, VILA.z - 60, 28); som('alarme'); G.avisar('Retaliação do Consórcio!', '⚔'); }
  if (G.retaliacao) {
    const R = G.retaliacao; G.alarme = 5;
    if (R.t > 0) { R.t -= dt; if (R.t <= 0) { R.onda++; esquadrao(VILA.x - 10 + R.onda * 6, VILA.z - 46, 4, { grupo: 'retaliacao' }); } }
    else if (!inimigosDe('retaliacao').length) { if (R.onda < 3) R.t = 5; else { G.retaliacao = null; s.flags.defendeuVila = 1; partirFragata(); G.alarme = 0; } }
  }
  // capítulo 7: o Consórcio fecha o poço
  if (s.cap === 7 && s.base >= 4 && s.aliados.length >= 10 && s.conquistados.length >= 6 && s.flags.montouGrande && !G.retomada && !s.flags.retomouPoco && naVila && !J.montado && !G.cena) {
    cena(9, (t, cam) => olhar(cam, v3(VILA.x + 10, altura(VILA.x, VILA.z) + 3 + t * 0.2, VILA.z + 16 - t * 0.4), v3(VILA.x - 4, altura(VILA.x, VILA.z) + 1.5, VILA.z)), {
      legendas: [[0.3, '[tambores na praça — seus aliados se reúnem]', 4], [4.5, '"O poço está fechado por ordem do imperador."', 9]],
      aoFim: () => { G.retomada = true; for (let i = 0; i < 4; i++) { const a = criarInimigo('guarda', VILA.x - 11 + i * 2.5, VILA.z - 1, { grupo: 'poco', batalha: true, evento: true }); alertar(a); } },
    });
    for (let i = 0; i < 3; i++) setTimeout(() => som('tambor'), i * 500);
  }
  if (G.retomada && !inimigosDe('poco').length) {
    G.retomada = false; chamarFragata(VILA.x, VILA.z - 50, 25);
    cena(10, (t, cam) => olhar(cam, v3(VILA.x + 14, altura(VILA.x, VILA.z) + 4, VILA.z + 14), v3(VILA.x, altura(VILA.x, VILA.z) + 22, VILA.z - 50)), {
      legendas: [[1, 'Varek, pelo alto-falante: "Entreguem o Coletor e a água volta."', 6], [6.5, 'Ninguém se mexe.', 10]],
      aoFim: () => { partirFragata(); s.flags.retomouPoco = 1; },
    });
  }
  // capítulo 8: três tambores
  if (s.cap === 8 && !G.batalhaColosso) G.batalhaColosso = { n: 0 };
  if (s.cap !== 8) G.batalhaColosso = null;
  // capítulo 9: voltar à batalha depois de carregar o jogo
  if (s.cap === 9 && !G.batalha && !s.escolha && !G.cena && Math.hypot(J.pos.x - FORTE.x, J.pos.z - (FORTE.z + FORTE.r)) < 40) batalhaFinal(2);
  const B = G.batalha;
  if (B && !G.cena && !G.ui.aberta) {
    B.t = (B.t || 0) + dt;
    if (B.fase === 2) {
      if (inimigosDe('patio').length <= 3 && B.ondas < 2) { B.ondas++; for (let i = 0; i < 6; i++) soldadoForte('soldado', FORTE.x - 45 + i * 3, FORTE.z + 30); G.avisar(`Reserva do quartel: onda ${B.ondas}/2`, '⚔'); }
      else if (inimigosDe('patio').length <= 3 && B.patrulha) { for (let i = 0; i < B.patrulha; i++) soldadoForte('soldado', FORTE.x + 20 + (i % 4) * 5, FORTE.z + 20 - Math.floor(i / 4) * 8); B.patrulha = 0; }
      else if (B.ondas >= 2 && !B.patrulha && !inimigosDe('patio').length) iniciarFase(3);
    } else if (B.fase === 3) {
      if (!inimigosDe('torres').length && F.valvulas.every((v) => v.aberta)) { G.avisar('Os soldados hesitam ao ver a água indo embora', '💧'); iniciarFase(4); }
    }
  }
}
export function provedoresHistoria() {
  G.provedores.push(
    (p) => {
      if (!G.batalha) return null;
      if (G.batalha.fase === 3) for (const v of F.valvulas) if (!v.aberta && Math.hypot(v.x - p.x, v.z - p.z) < 2.4) return { d: 0, dur: 2, prio: 3, texto: 'Segure E para abrir a válvula', agir: () => { v.aberta = true; som('gole'); som('rocha'); G.avisar(`Válvula aberta (${F.valvulas.filter((q) => q.aberta).length}/3)`, '💧'); } };
      if (!prisioneiros.length && G.batalha.fase >= 2 && Math.hypot(F.portaPrisao.x - p.x, F.portaPrisao.z - p.z) < 5) return { d: 0, dur: 2, prio: 2, texto: 'Segure E para abrir a prisão', agir: () => {
        prisioneiros = F.celas.map((c, i) => criarPessoa({ h: criarMorador(i + 20), x: c.x, z: c.z + 3, aliado: true, dados: { nome: 'Liberto', i: i + 20, segue: true }, nome: 'Liberto', vida: 100, quedas: 0, caido: 0, cd: 1, mascara: false, ordem: 0, ponto: { x: c.x, z: c.z } }));
        G.avisar('8 prisioneiros lutam com você', '🔓'); som('sino');
      } };
      if (G.batalha.fase === 5 && !G.batalha.sala && Math.hypot(F.porta.x - p.x, F.porta.z - p.z) < 4) return { d: 0, prio: 3, texto: 'E — Subir a torre do trono', agir: () => G.escurecer(salaDoTrono) };
      return null;
    },
  );
}
export { ITENS, TOCA, construirBase, criarTomas, criarComandante, criarItemMao, darAmbar, largar, fincarTambor, clamp };
