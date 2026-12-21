// ============================================================
// bioinorganica.ts — o modelo puro do módulo 16 (Bioinorgânica, versão enxuta).
//
// Aqui fica a química, sem tela: quem desenha (src/components/bioinorganica/) só LÊ daqui.
// Todo número vem de src/data/bioinorganica.json, que diz livro e página. Este arquivo só faz contas com eles.
//
// O que existe:
//   1. Saturação de Hill (mioglobina n = 1 × hemoglobina n ≈ 2,8; Cotton & Wilkinson 3ª ed., p. 870–871).
//      ATENÇÃO: o acervo NÃO dá P₅₀ medido. As curvas da figura são ILUSTRATIVAS: o P₅₀ é um parâmetro livre
//      (escala relativa, sem unidade), e a figura diz isso. O efeito Bohr fica FORA (sem número com fonte).
//   2. O ferro do heme: fora do plano no desoxi (40 pm, Housecroft p. 837), no plano no oxi.
//   3. ν(O–O): qual forma do O₂ lembra o O₂ ligado na oxi-Hb (Housecroft p. 838–839).
//   4. Metais-traço do corpo humano (Tab. 28.1 do Housecroft, p. 831): escala de tamanho e cor.
//   5. Anidrase carbônica: velocidade sem e com a enzima e o ciclo em 4 etapas (Housecroft p. 854, Fig. 28.22).
//   6. Cisplatina: só os rótulos que a fonte sustenta (Housecroft p. 689, Box 22.10).
// ============================================================
import dados from '../data/bioinorganica.json';

export const DADOS = dados;

// ------------------------------------------------------------
// 1. EQUAÇÃO DE HILL
// ------------------------------------------------------------
// O livro (Cotton, p. 870) escreve f = K·Pⁿ / (1 + K·Pⁿ). Trocando K por 1/P₅₀ⁿ chega-se à forma usada aqui:
//   S = pⁿ / (P₅₀ⁿ + pⁿ)
// Analogia: P₅₀ diz ONDE a curva sobe (metade cheia); n diz QUÃO de repente ela sobe (n = 1 rampa suave,
// n > 1 "degrau" em S, a marca da cooperatividade).

/** n de Hill da mioglobina (1: sem cooperatividade, curva hiperbólica). Cotton 3ª ed., p. 870. */
export const N_MIOGLOBINA: number = dados.hill.mioglobina.n;
/** n de Hill da hemoglobina (≈ 2,8; o livro diz que depende do pH). Cotton 3ª ed., p. 870–871. */
export const N_HEMOGLOBINA: number = dados.hill.hemoglobina.n;

/**
 * P₅₀ ILUSTRATIVOS, em escala relativa (P₅₀ da hemoglobina = 1), para desenhar o gráfico sem extrapolar
 * numericamente o efeito Bohr (os valores de referência em mmHg constam do JSON a partir de Lehninger 7ª ed.).
 * Escolha de desenho com uma só exigência qualitativa, que a fonte sustenta:
 * a mioglobina tem MAIS afinidade que a hemoglobina (a curva "Mb" fica à esquerda da "Hb" na Fig. 25-E-2 do Cotton,
 * p. 870; e o O₂ passa da hemoglobina para a mioglobina, Housecroft p. 837).
 */
export const P50_ILUSTRATIVO = { mioglobina: 0.1, hemoglobina: 1 } as const;
/** Faixa do eixo x da figura (múltiplos do P₅₀ ilustrativo da Hb). Ver `cruzamento` para o porquê do limite. */
export const PO2_MAX_ILUSTRATIVO = 3;
/** Etiqueta obrigatória da figura. */
export const ETIQUETA_ILUSTRATIVA = 'curva ilustrativa, sem P₅₀ medido';

function conferir(pO2: number, P50: number, n: number) {
  if (!Number.isFinite(pO2) || pO2 < 0) throw new RangeError('pO₂ precisa ser um número ≥ 0');
  if (!Number.isFinite(P50) || P50 <= 0) throw new RangeError('P₅₀ precisa ser > 0');
  if (!Number.isFinite(n) || n <= 0) throw new RangeError('n precisa ser > 0');
}

/** Fração de sítios ocupados por O₂ (0 a 1) pela equação de Hill. */
export function saturacao(pO2: number, P50: number, n: number): number {
  conferir(pO2, P50, n);
  if (pO2 === 0) return 0;
  // forma estável: 1 / (1 + (P₅₀/p)ⁿ), sem elevar números grandes
  return 1 / (1 + (P50 / pO2) ** n);
}

/** A mesma equação na forma do livro (Cotton p. 870): f = K·Pⁿ / (1 + K·Pⁿ). Serve ao teste de equivalência. */
export function saturacaoComK(P: number, K: number, n: number): number {
  const kp = K * P ** n;
  return kp / (1 + kp);
}

/** Linearização de Hill: log₁₀[S/(1 − S)] = n·log₁₀ p − n·log₁₀ P₅₀. A inclinação é o próprio n. */
export function hillLinear(pO2: number, P50: number, n: number): number {
  const s = saturacao(pO2, P50, n);
  return Math.log10(s / (1 - s));
}

/** Amostra a curva de 0 a pMax (para o SVG). */
export function curva(P50: number, n: number, pMax = PO2_MAX_ILUSTRATIVO, passos = 120): { p: number; s: number }[] {
  return Array.from({ length: passos + 1 }, (_, i) => {
    const p = (pMax * i) / passos;
    return { p, s: saturacao(p, P50, n) };
  });
}

/**
 * pO₂ a partir da qual a curva sigmoide (n > 1) passa à frente da hiperbólica (n = 1).
 * Com Hill puro isso SEMPRE acontece em algum ponto alto (as duas tendem a 1), e um desenho que mostrasse o
 * cruzamento sugeriria, errado, que a Hb fica mais saturada que a Mb. Por isso o eixo da figura para antes dele.
 * Dedução: Hb > Mb ⇔ (P₅₀Hb/p)ⁿ < P₅₀Mb/p ⇔ p > (P₅₀Hbⁿ / P₅₀Mb)^(1/(n − 1)).
 */
export function cruzamento(P50Mb: number, P50Hb: number, nHb: number): number {
  return (P50Hb ** nHb / P50Mb) ** (1 / (nHb - 1));
}

/** Afinidade do 4º heme ≈ 300 × a do 1º (Housecroft 2ª ed., p. 837). Número do livro, não derivado de Hill. */
export const AFINIDADE_4O_SOBRE_1O: number = dados.cooperatividade.afinidade_4o_sitio_sobre_1o;

// ------------------------------------------------------------
// 2. O FERRO DO HEME
// ------------------------------------------------------------
export type FormaHeme = 'desoxi' | 'oxi';

export interface FichaFerro {
  forma: FormaHeme;
  /** distância do Fe ao plano dos 4 N do porfirínico, em pm (0 = no plano) */
  foraDoPlanoPm: number;
  coordenacao: string;
  spin: string;
  nota: string;
  fonte: string;
}

/**
 * Ficha do Fe em cada forma. O estado mostrado na forma oxi é o do Housecroft (Fe(III) spin baixo + O₂⁻),
 * com a nota de que os livros divergem (Cotton 1972: sem estado de oxidação atribuído). Decisão do coordenador, 13/12/2026.
 * "No plano" = 0 pm: o Housecroft diz que o Fe "entra no plano" (p. 837), sem número; o 0 é a tradução disso.
 */
export const FERRO: Record<FormaHeme, FichaFerro> = {
  desoxi: {
    forma: 'desoxi',
    foraDoPlanoPm: dados.ferro_heme.desoxi.fora_do_plano_pm,
    coordenacao: '5 (pirâmide de base quadrada: 4 N do porfirínico + N da His proximal)',
    spin: 'Fe(II) de spin alto: grande demais para caber entre os 4 N',
    nota: 'O Cotton (1972, p. 871) dá 0,7–0,8 Å (70–80 pm) fora do plano; o Housecroft (2005, p. 837) dá 40 pm. A figura usa o Housecroft.',
    fonte: 'Housecroft 2ª ed., p. 837; Cotton & Wilkinson 3ª ed., p. 871',
  },
  oxi: {
    forma: 'oxi',
    foraDoPlanoPm: 0,
    coordenacao: '6 (octaédrica: O₂ entra trans à His)',
    spin: 'descrito como Fe(III) de spin baixo + O₂⁻; os dois elétrons desemparelhados se acoplam (antiferromagnético) e a forma oxi é diamagnética',
    nota: 'O modelo varia entre livros: o Cotton (1972, p. 870–871) não atribui estado de oxidação e descreve só o spin baixo. A geometria é a mesma nos dois: o Fe entra no plano e puxa a His.',
    fonte: 'Housecroft 2ª ed., p. 837 e 839; Cotton & Wilkinson 3ª ed., p. 871',
  },
};

// ------------------------------------------------------------
// 3. ν(O–O): o O₂ ligado parece O₂, superóxido ou peróxido?
// ------------------------------------------------------------
export interface FormaO2 {
  id: 'O2' | 'superoxo' | 'peroxo';
  rotulo: string;
  nu: number;
}
const NU = dados.ferro_heme.nu_OO_cm1;
/** Referências do Housecroft (p. 838): O₂ livre, superóxido e peróxido, em cm⁻¹. */
export const FORMAS_O2: FormaO2[] = [
  { id: 'O2', rotulo: 'O₂', nu: NU.O2 },
  { id: 'superoxo', rotulo: 'O₂⁻ (superóxido)', nu: NU['superoxo_O2-'] },
  { id: 'peroxo', rotulo: 'O₂²⁻ (peróxido)', nu: NU['peroxo_O2_2-'] },
];
/** ν(O–O) medido nas proteínas oxigenadas (Housecroft p. 839). */
export const NU_PROTEINAS = { oxihemoglobina: NU.oxihemoglobina, oximioglobina: NU.oximioglobina };

/** A referência de ν(O–O) mais próxima de um valor medido. */
export function formaMaisProxima(nu: number): FormaO2 {
  return FORMAS_O2.reduce((a, b) => (Math.abs(b.nu - nu) < Math.abs(a.nu - nu) ? b : a));
}

// ------------------------------------------------------------
// 4. METAIS-TRAÇO (Tab. 28.1, Housecroft p. 831; 70 kg)
// ------------------------------------------------------------
export interface Metal {
  metal: string;
  massa_mg: number;
  funcoes: string;
  /** false para o Cr: o livro diz "alegado (não provado)" */
  comprovado: boolean;
}
export const METAIS: Metal[] = dados.metais_essenciais.itens.map((m) => ({
  ...m,
  comprovado: !/^Alegado/i.test(m.funcoes),
}));
export const FONTE_METAIS: string = dados.metais_essenciais.fonte;
export const ELEMENTOS_A_GRANEL = dados.metais_essenciais.elementos_a_granel;

/** Limites da escala em décadas (0,1 mg a 10 000 mg): os valores da tabela cabem todos dentro. */
export const ESCALA_MASSA = { min: 0.1, max: 10000 } as const;

/** Posição (0 a 1) de uma massa na escala logarítmica: 0,11 mg perto de 0; 4200 mg perto de 1. */
export function posicaoLog(massa: number, min: number = ESCALA_MASSA.min, max: number = ESCALA_MASSA.max): number {
  if (massa <= 0) throw new RangeError('massa precisa ser > 0');
  const t = (Math.log10(massa) - Math.log10(min)) / (Math.log10(max) - Math.log10(min));
  return Math.min(1, Math.max(0, t));
}

/** Lado do cartão (20% a 100% da casa, regra 8 do CLAUDE.md) e intensidade da cor (12% a 100%). */
export function escalaVisual(massa: number): { tamanho: number; cor: number } {
  const t = posicaoLog(massa);
  return { tamanho: 0.2 + 0.8 * t, cor: 0.12 + 0.88 * t };
}

// ------------------------------------------------------------
// 5. ANIDRASE CARBÔNICA (Housecroft p. 854)
// ------------------------------------------------------------
const AC = dados.anidrase_carbonica;
/** Constante de velocidade da hidratação do CO₂ sem enzima, s⁻¹ (Housecroft p. 854). */
export const K_SEM_ENZIMA: number = AC.k_sem_enzima_s1;
/** Fator pelo qual a CAII acelera a reação em pH fisiológico (Housecroft p. 854). */
export const ACELERACAO: number = AC.aceleracao;

/** Meia-vida de primeira ordem: t½ = ln 2 / k. */
export function meiaVida(k: number): number {
  if (!(k > 0)) throw new RangeError('k precisa ser > 0');
  return Math.LN2 / k;
}

/**
 * Comparação sem × com enzima. ATENÇÃO: o "com enzima" é uma ESTIMATIVA de ordem de grandeza (k × 10⁷), feita
 * aqui a partir dos dois números do livro; não é uma constante medida (o livro não dá k_cat).
 */
export function comparacaoAnidrase() {
  const kCom = K_SEM_ENZIMA * ACELERACAO;
  return {
    kSem: K_SEM_ENZIMA,
    kComEstimado: kCom,
    meiaVidaSem: meiaVida(K_SEM_ENZIMA),
    meiaVidaComEstimada: meiaVida(kCom),
  };
}

export interface EtapaAnidrase {
  id: string;
  titulo: string;
  texto: string;
  /** o que o Zn²⁺ segura nesta etapa, além das 3 His */
  ligante: 'OH⁻' | 'HCO₃⁻' | 'H₂O';
}
/** O ciclo da Fig. 28.22b (Housecroft p. 854), em 4 quadros, com palavras próprias. */
export const ETAPAS_ANIDRASE: EtapaAnidrase[] = [
  {
    id: 'captura',
    titulo: '1. O CO₂ chega',
    texto: 'O Zn²⁺, preso a 3 His, segura um OH⁻. Ao lado, um bolsão hidrofóbico captura o CO₂.',
    ligante: 'OH⁻',
  },
  {
    id: 'ataque',
    titulo: '2. O OH⁻ ataca',
    texto: 'O OH⁻ ligado ao Zn²⁺ ataca o C do CO₂: forma-se HCO₃⁻ coordenado ao zinco.',
    ligante: 'HCO₃⁻',
  },
  {
    id: 'troca',
    titulo: '3. A água troca de lugar',
    texto: 'Uma H₂O entra no sítio e desloca o HCO₃⁻, que sai para a solução.',
    ligante: 'H₂O',
  },
  {
    id: 'regenera',
    titulo: '4. O sítio se refaz',
    texto: 'A H₂O ligada perde um H⁺, levado por uma rede de ligações de hidrogênio até uma His não coordenada. Volta o Zn–OH⁻.',
    ligante: 'OH⁻',
  },
];
export const FONTE_ANIDRASE: string = AC.fonte;

/** Avança no ciclo (a 4ª etapa volta à 1ª: é um ciclo catalítico, a enzima sai igual ao que entrou). */
export function proximaEtapa(i: number, passo = 1): number {
  const n = ETAPAS_ANIDRASE.length;
  return (((i + passo) % n) + n) % n;
}

// ------------------------------------------------------------
// 6. CISPLATINA (Housecroft p. 689, Box 22.10)
// ------------------------------------------------------------
export const CISPLATINA = dados.cisplatina;
