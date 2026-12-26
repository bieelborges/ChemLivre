// Modelo puro do sítio ativo da quimotripsina (cena 4, Bioquímica 3): estado de cada passo e setas de elétrons.
// Esquema qualitativo (sem escala): ordem dos passos e papéis dos resíduos segundo Lehninger, Seção 6.3 (Fig. 6-23, p. 217–219;
// página exata sem fonte conferida). Posições do desenho são nossas.

export type Ponto = [number, number];
export const LARGURA = 460;
export const ALTURA = 270;

/** Átomos e grupos no desenho (coordenadas do SVG). */
export const POS = {
  serO: [262, 78] as Ponto, serH: [236, 56] as Ponto, serC: [300, 48] as Ponto,
  hisNe: [190, 128] as Ponto, hisNd: [112, 178] as Ponto, hisCentro: [150, 150] as Ponto,
  aspC: [58, 200] as Ponto,
  carbC: [262, 150] as Ponto, oxiO: [322, 176] as Ponto, saida: [214, 196] as Ponto, R: [318, 120] as Ponto,
  agua: [230, 212] as Ponto, buraco: [390, 214] as Ponto,
};

export type Estado = {
  /** H ainda na hidroxila da Ser195 (em passos de transferência o H está em trânsito) */
  serH: boolean;
  /** O da Ser195 ligado ao carbono acila */
  serLigada: boolean;
  /** His57 com H em Nε2 (carga +) */
  hisProt: boolean;
  /** grupo de saída ligado ao carbono */
  saida: 'ligada' | 'fora';
  agua: 'ausente' | 'perto' | 'ligada';
  /** oxigênio da carbonila: C=O ou C–O⁻ (no buraco do oxiânion) */
  oxi: 'C=O' | 'C-O-';
  /** produto ácido já saiu */
  produtoSai: boolean;
};

export const ESTADOS: Record<string, Estado> = {
  livre: { serH: true, serLigada: false, hisProt: false, saida: 'ligada', agua: 'ausente', oxi: 'C=O', produtoSai: false },
  ataque: { serH: true, serLigada: false, hisProt: false, saida: 'ligada', agua: 'ausente', oxi: 'C=O', produtoSai: false },
  tetraedrico1: { serH: false, serLigada: true, hisProt: true, saida: 'ligada', agua: 'ausente', oxi: 'C-O-', produtoSai: false },
  acilenzima: { serH: false, serLigada: true, hisProt: false, saida: 'fora', agua: 'ausente', oxi: 'C=O', produtoSai: false },
  agua: { serH: false, serLigada: true, hisProt: false, saida: 'fora', agua: 'perto', oxi: 'C=O', produtoSai: false },
  tetraedrico2: { serH: false, serLigada: true, hisProt: true, saida: 'fora', agua: 'ligada', oxi: 'C-O-', produtoSai: false },
  produto: { serH: true, serLigada: false, hisProt: false, saida: 'fora', agua: 'ligada', oxi: 'C=O', produtoSai: true },
};

export type Seta = { id: string; passo: string; de: Ponto; para: Ponto; curva: Ponto; texto: string };
const S = (id: string, passo: string, de: Ponto, para: Ponto, curva: Ponto, texto: string): Seta => ({ id, passo, de, para, curva, texto });

export const SETAS: Seta[] = [
  S('ataque-par', 'ataque', [262, 70], [262, 140], [236, 106], 'O par de elétrons isolado do O da Ser195 forma a ligação com o carbono do C=O.'),
  S('ataque-pi', 'ataque', [270, 150], [316, 170], [312, 148], 'A ligação π do C=O vai toda para o oxigênio, que fica com carga negativa.'),
  S('ataque-his', 'ataque', [192, 120], [238, 62], [208, 76], 'O par isolado do Nε2 da His57 captura o H da hidroxila da Ser195.'),
  S('ataque-oh', 'ataque', [242, 64], [258, 74], [256, 58], 'Os elétrons da ligação O–H ficam no O da Ser: ele vira um alcóxido, nucleófilo forte.'),
  S('saida-oxi', 'acilenzima', [322, 184], [270, 156], [300, 176], 'Um par do O⁻ volta a formar a ligação π do C=O.'),
  S('saida-cx', 'acilenzima', [258, 158], [218, 190], [232, 160], 'A ligação C–X se rompe e os elétrons ficam no grupo de saída.'),
  S('saida-his', 'acilenzima', [196, 132], [208, 190], [180, 168], 'A His57 protonada doa o H ao grupo de saída, que sai neutro (amina ou fenol).'),
  S('agua-his', 'agua', [192, 122], [226, 204], [184, 180], 'A His57 (base) puxa um H da água.'),
  S('agua-oh', 'agua', [232, 204], [250, 160], [226, 172], 'O par isolado do O da água (agora quase OH⁻) ataca o carbono acila.'),
  S('agua-pi', 'agua', [270, 150], [316, 170], [312, 148], 'A ligação π do C=O vai para o oxigênio: surge o segundo intermediário tetraédrico.'),
  S('prod-oxi', 'produto', [322, 184], [270, 156], [300, 176], 'Um par do O⁻ refaz o C=O, agora de ácido carboxílico.'),
  S('prod-so', 'produto', [262, 146], [262, 84], [286, 112], 'A ligação C–O da Ser195 se rompe; os elétrons ficam no O da Ser.'),
  S('prod-his', 'produto', [196, 124], [244, 72], [212, 84], 'A His57 protonada doa o H ao O da Ser195, que volta a ser hidroxila.'),
];

export const GRUPOS = [
  { id: 'asp', nome: 'Asp102', texto: 'Não ataca ninguém: orienta a His57 por ponte de H e estabiliza a carga positiva dela.' },
  { id: 'his', nome: 'His57', texto: 'Faz de base geral (tira H) e de ácido geral (devolve H) em cada etapa.' },
  { id: 'ser', nome: 'Ser195', texto: 'É o nucleófilo covalente: forma a acil-enzima com o carbono do C=O do substrato.' },
  { id: 'sub', nome: 'Substrato', texto: 'Éster ou amida. O carbono do C=O é o alvo do ataque; X é o grupo de saída.' },
  { id: 'buraco', nome: 'Buraco do oxiânion', texto: 'Dois N–H da cadeia principal fazem pontes de H com o O⁻ dos intermediários tetraédricos.' },
];

/** Carga líquida dos grupos que mudam (His57 e O da carbonila); a Asp102 é constante e fica de fora. */
export const cargaLiquida = (e: Estado) => (e.hisProt ? 1 : 0) + (e.oxi === 'C-O-' ? -1 : 0);
