// Números fechados e textos do jogo (seções 10 a 15 do PROMPT.md).
export const VILA = { x: 0, z: 380 };
export const TOCA = { x: -27, z: 386 };
export const NAVE_CAIDA = { x: 40, z: 540 }; // ~180 m da praça: cabe dentro da área inicial
export const FORTE = { x: 0, z: -470, r: 110 }; // 850 m ao norte da vila
export const LIMITE = 600;
// Anéis de área (distância em quadrado a partir da vila): raio, nível de base e capítulo exigidos.
export const ANEIS = [
  { r: 200, base: 1, cap: 1 },
  { r: 350, base: 2, cap: 2 },
  { r: 660, base: 3, cap: 5 },
  { r: 2000, base: 4, cap: 7 },
];
export const CAMPOS_ALIADOS = [
  { id: 'a1', nome: 'Poço Seco', x: 270, z: 330, tendas: 4, pessoas: 6 },
  { id: 'a2', nome: 'Três Varas', x: -420, z: 260, tendas: 5, pessoas: 8 },
  { id: 'a3', nome: 'Pedra Oca', x: 400, z: 0, tendas: 6, pessoas: 10 },
  { id: 'a4', nome: 'Sal do Norte', x: -380, z: -250, tendas: 8, pessoas: 14 },
];
export const CAMPOS_INIMIGOS = [
  { id: 'i1', nome: 'Posto Ferrugem', x: -250, z: 200, tipo: 'pequeno', presos: 1 },
  { id: 'i2', nome: 'Posto do Carimbo', x: 110, z: 70, tipo: 'pequeno', presos: 2 },
  { id: 'i3', nome: 'Posto das Cinzas', x: 300, z: 180, tipo: 'pequeno', presos: 1 },
  { id: 'i4', nome: 'Extratora Leste', x: 260, z: -110, tipo: 'medio', presos: 2 },
  { id: 'i5', nome: 'Extratora Oeste', x: -300, z: -60, tipo: 'medio', presos: 3 },
  { id: 'i6', nome: 'Quartel das Dunas', x: 60, z: -240, tipo: 'grande', presos: 3 },
];
export const COMPOSICAO = {
  pequeno: { soldado: 4, guarda: 1, atirador: 1 },
  medio: { soldado: 7, guarda: 2, atirador: 2, saqueador: 2 },
  grande: { soldado: 10, guarda: 3, atirador: 3, saqueador: 4, comandante: 1 },
};
export const INIMIGOS = {
  soldado: { vida: 60, dano: 10, vel: 3.2, alcance: 30, cadencia: 2, nome: 'Soldado' },
  guarda: { vida: 180, dano: 25, vel: 1.9, alcance: 2.8, cadencia: 3, nome: 'Guarda pesado' },
  atirador: { vida: 40, dano: 35, vel: 3, alcance: 60, cadencia: 4, nome: 'Atirador' },
  saqueador: { vida: 50, dano: 12, vel: 5.4, alcance: 1.7, cadencia: 1.4, nome: 'Saqueador' },
  comandante: { vida: 350, dano: 15, vel: 3.4, alcance: 2.2, cadencia: 2.4, nome: 'Comandante Varek' },
  drone: { vida: 30, dano: 8, vel: 2.5, alcance: 28, cadencia: 2.5, nome: 'Drone de defesa' },
};
export const VERMES = {
  filhote: { comp: 4, diam: 0.7, vel: 6, aneis: 10, dentes: 30, vida: 40 },
  medio: { comp: 25, diam: 3.2, vel: 9, aneis: 26, dentes: 60 },
  grande: { comp: 70, diam: 7.5, vel: 12, aneis: 34, dentes: 90 },
  colosso: { comp: 200, diam: 18, vel: 15, aneis: 44, dentes: 96 },
};
// Itens: preço em Âmbar, peças para fabricar.
export const ITENS = {
  lamina: { nome: 'Lâmina do coletor', desc: 'Golpe de 18, combo de 3 (o terceiro tira 28).', cat: 'arma', preco: 0 },
  lamina2: { nome: 'Lâmina melhorada', desc: 'Golpe de 26.', cat: 'arma', preco: 70, pecas: 3 },
  lanca: { nome: 'Lança', desc: '24 de dano, alcance 2,6 m, mais lenta.', cat: 'arma', preco: 50 },
  cantil: { nome: 'Cantil', desc: 'R bebe 1 carga (+25% de água).', cat: 'agua', preco: 0 },
  cantilG: { nome: 'Cantil grande', desc: 'Passa a levar 4 cargas.', cat: 'equip', preco: 25, passivo: true },
  tambor: { nome: 'Tambor de chão', desc: 'F finca. O verme vem em 15 s. Reutilizável.', cat: 'equip', preco: 15 },
  cabo: { nome: 'Lança-cabo simples', desc: 'Prende no verme médio. E no anel verde.', cat: 'equip', preco: 60 },
  cabo2: { nome: 'Lança-cabo duplo', desc: 'Prende no verme grande.', cat: 'equip', preco: 140, pecas: 4 },
  botas: { nome: 'Botas de garra', desc: 'Dobram a janela de equilíbrio.', cat: 'equip', preco: 35, passivo: true },
  escudo: { nome: 'Escudo de energia', desc: 'Q: bloqueia tiros por 8 s. Recarga 12 s.', cat: 'equip', preco: 80, pecas: 2, passivo: true },
  traje1: { nome: 'Traje reforçado', desc: 'Perde 30% menos água.', cat: 'equip', preco: 40, passivo: true },
  traje2: { nome: 'Traje avançado', desc: 'Perde 50% menos água.', cat: 'equip', preco: 100, passivo: true },
  mochilaG: { nome: 'Mochila grande', desc: 'Leva 40 de Âmbar.', cat: 'equip', preco: 30, passivo: true },
  coletora: { nome: 'Máquina coletora', desc: 'Coloque sobre um depósito. Barulhenta.', cat: 'equip', preco: 120 },
  arraia: { nome: 'Arraia (planador)', desc: 'Voa a até 25 m. Gasta 1 Âmbar a cada 10 s.', cat: 'nave', preco: 200, passivo: true },
  cargueiro: { nome: 'Cargueiro', desc: 'Carrega a coletora. 14 m/s.', cat: 'nave', preco: 400, passivo: true },
  tamaras: { nome: 'Tâmaras do deserto', desc: 'Curam 15 de vida e dão 5% de água.', cat: 'agua', preco: 5 },
  racao: { nome: 'Ração seca', desc: 'Cura 25 de vida e dá 5% de água.', cat: 'agua', preco: 8 },
  suja: { nome: 'Água não tratada', desc: 'Só o filtro da base transforma em carga de cantil.', cat: 'agua', preco: 6 },
  pecas: { nome: 'Peças', desc: 'Material de fabricação.', cat: 'recurso', preco: 10 },
};
export const LOJA = ['lamina2', 'lanca', 'cantilG', 'tambor', 'cabo', 'cabo2', 'botas', 'escudo', 'traje1', 'traje2', 'mochilaG', 'coletora', 'arraia', 'cargueiro', 'tamaras', 'racao'];
export const CUSTO_BASE = { 2: 150, 3: 400, 4: 900 };
export const NOME_BASE = ['', 'Toca', 'Casa', 'Vila', 'Fortaleza'];
export const LENCOS = [0xa63d2e, 0x2e6e6a, 0xc9862b, 0x5b4a7a, 0x7a7a72];
export const PELES = [0x8a5a3c, 0xa9744f, 0xc08a5e, 0x6e4530];
export const NOMES_ALIADOS = ['Davi', 'Jana', 'Caio', 'Ruth', 'Iago', 'Bia', 'Noé', 'Lara', 'Otto', 'Selma', 'Gil', 'Dora', 'Ivo', 'Nara'];
export const DICAS_CARGA = [
  'Na rocha, o verme não te pega.', 'Correr faz barulho. Barulho chama o verme.', 'Parado na sombra, o traje resfria.',
  'A máquina coletora rende muito — e chama tudo que tem no deserto.', 'Água de inimigo só vira água boa no filtro da base.',
  'O tambor chama o verme para onde você quer. Use isso contra os inimigos.', 'Agachado (C), seus passos quase não fazem barulho.',
];
export const DICAS = {
  coleta: ['E', 'Segure para coletar Âmbar. Andar interrompe.'],
  barulho: ['C', 'O medidor está alto. Agache ou suba numa rocha.'],
  rocha: ['W', 'Na rocha você está seguro: o barulho não sobe.'],
  tambor: ['F', 'Finque o tambor e fique ao lado do caminho do verme.'],
  cabo: ['E', 'Aperte quando o anel ficar verde.'],
  sede: ['R', 'Beba do cantil. Sem água você não corre.'],
  tributo: ['E', 'O Consórcio cobra a cada 7 dias. Escolha com calma.'],
};
