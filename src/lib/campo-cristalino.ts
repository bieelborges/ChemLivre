// ============================================================
// campo-cristalino.ts — o MODELO PURO do campo cristalino octaédrico (módulo 10).
// Responde, sem desenhar nada, às perguntas que as telas (src/components/campo-cristalino/) só mostram:
//   1. como dⁿ elétrons se distribuem em t₂g e eg, e se o complexo fica de spin alto ou baixo (Δo × P);
//   2. qual a energia de estabilização do campo cristalino (EECC), em unidades de Δo;
//   3. qual o momento magnético "só de spin";
//   4. se o complexo sofre distorção de Jahn–Teller forte, fraca ou nenhuma;
//   5. (só d¹) que luz o complexo absorve e que cor sobra.
// Sem DOM e sem Svelte. Os números do livro ficam em src/data/campo-cristalino.json e os testes conferem.
//
// Livro: Miessler, Fischer e Tarr, Química Inorgânica, 5ª ed. (Pearson, 2014), cap. 10 (página impressa = PDF − 15).
//   · baricentro: t₂g a −0,4 Δo e eg a +0,6 Δo (p. 356, Fig. 10.2; p. 365–366, Fig. 10.11);
//   · spin alto × baixo comparando Δo e P (p. 363–365, Tab. 10.6);
//   · EECC d¹–d¹⁰: Tabela 10.7 (p. 366) — a Tabela 10.5 (p. 364) é só o diagrama, sem números;
//   · μ só de spin = √(n(n+2)) μB: Tabela 10.3 (p. 353);
//   · Jahn–Teller: p. 384–385 (Fig. 10.29);
//   · Δt ≈ 4/9 Δo: p. 372 (Fig. 10.18); sobreposição angular: p. 375 (Tab. 10.10).
//
// ATENÇÃO, ERRO DE TRADUÇÃO NA p. 365: o texto em português diz que, quando Δo < P, "a configuração de spin baixo é
// mais estável". É o contrário: com Δo < P sai mais barato subir para eg do que emparelhar, logo SPIN ALTO.
// O próprio parágrafo e a Tabela 10.5 confirmam. Aqui usamos a forma correta (e o teste vigia isso).
//
// Analogia para o spin alto × baixo: um prédio com 3 apartamentos no térreo (t₂g) e 2 no 1º andar (eg).
// Subir a escada custa Δo; dividir o apartamento com alguém custa P. Cada novo morador escolhe o mais barato.
// ============================================================

import dados from '../data/campo-cristalino.json';
// tabela de caracteres de Oh: a do módulo 3 (só leitura), para não haver duas cópias da mesma tabela
import dadosSimetria from '../data/simetria.json';
// funções de cor CIE 1931 e conversão para sRGB: as mesmas do laboratório (src/lab/modelos/cor.ts)
import { corDaSolucao, corDoComprimentoDeOnda, type PontoEspectro } from '../lab/modelos/cor';

// ---------- constantes do modelo ----------
/** Energia de um elétron em t₂g, em unidades de Δo, medida do baricentro (p. 356). */
export const E_T2G = -0.4;
/** Energia de um elétron em eg, em unidades de Δo, medida do baricentro (p. 356). */
export const E_EG = 0.6;
/** 1 kJ/mol = 83,5935 cm⁻¹ (NIST/CODATA; ver convencoes.fonte no JSON). */
export const CM_POR_KJMOL = 83.5935;
/** Δt / Δo com os mesmos ligantes e a mesma distância (p. 372). */
export const RAZAO_DT_DO = 4 / 9;

export type Spin = 'alto' | 'baixo';
export type Nivel = 't2g' | 'eg';

/** Um elétron colocado: em que nível, em que orbital do nível (0, 1, 2…) e com que spin (+½ ↑ ou −½ ↓). */
export interface Eletron {
  nivel: Nivel;
  orbital: number;
  spin: 'cima' | 'baixo';
}

/**
 * A ORDEM em que os elétrons entram, um a um (é o que a tela anima).
 *   spin alto:  t₂g↑ ×3, eg↑ ×2, t₂g↓ ×3, eg↓ ×2  (sobe antes de emparelhar: Δo < P)
 *   spin baixo: t₂g↑ ×3, t₂g↓ ×3, eg↑ ×2, eg↓ ×2  (emparelha antes de subir: Δo > P)
 */
export function ordemDeEntrada(n: number, spin: Spin): Eletron[] {
  validarN(n);
  const t2g = (s: 'cima' | 'baixo'): Eletron[] => [0, 1, 2].map((o) => ({ nivel: 't2g', orbital: o, spin: s }));
  const eg = (s: 'cima' | 'baixo'): Eletron[] => [0, 1].map((o) => ({ nivel: 'eg', orbital: o, spin: s }));
  const ordem = spin === 'alto' ? [...t2g('cima'), ...eg('cima'), ...t2g('baixo'), ...eg('baixo')] : [...t2g('cima'), ...t2g('baixo'), ...eg('cima'), ...eg('baixo')];
  return ordem.slice(0, n);
}

/** Resumo de uma configuração: quantos em cada nível, pares, trocas e desemparelhados. */
export interface Configuracao {
  n: number;
  spin: Spin;
  t2g: number;
  eg: number;
  /** número de pares de elétrons no mesmo orbital (cada um custa P) */
  pares: number;
  /** pares de elétrons de MESMO spin no MESMO nível (convenção do Exemplo 10.1, p. 364) */
  trocas: number;
  desemparelhados: number;
}

export function configuracao(n: number, spin: Spin): Configuracao {
  const e = ordemDeEntrada(n, spin);
  const conta = (nv: Nivel) => e.filter((x) => x.nivel === nv).length;
  const pares = e.filter((x) => x.spin === 'baixo').length; // cada ↓ só entra num orbital que já tem ↑
  // trocas: dentro de cada nível, k elétrons de mesmo spin formam k(k−1)/2 pares de troca
  let trocas = 0;
  for (const nv of ['t2g', 'eg'] as Nivel[])
    for (const s of ['cima', 'baixo'] as const) {
      const k = e.filter((x) => x.nivel === nv && x.spin === s).length;
      trocas += (k * (k - 1)) / 2;
    }
  return { n, spin, t2g: conta('t2g'), eg: conta('eg'), pares, trocas, desemparelhados: n - 2 * pares };
}

/** Só d⁴ a d⁷ têm dois arranjos diferentes no octaedro (p. 364–366). */
export const temDoisArranjos = (n: number) => n >= 4 && n <= 7;

// ---------- 1. preenchimento: Δo × P ----------
export type Veredito = 'unico' | 'alto' | 'baixo' | 'empate' | 'sem-P' | 'sem-delta';

export interface Preenchimento extends Configuracao {
  veredito: Veredito;
  /** frase curta, em português, que explica o veredito */
  motivo: string;
}

/**
 * Decide o arranjo de dⁿ num octaedro comparando Δo com P (mesma unidade, cm⁻¹).
 * Regra (p. 365, corrigida a tradução): Δo > P → spin BAIXO; Δo < P → spin ALTO.
 * Sem P (o livro não traz) não se inventa: o veredito é 'sem-P' e a configuração mostrada é a de spin alto,
 * só para o desenho não ficar vazio (a tela avisa).
 */
export function preenchimento(n: number, delta: number | null, P: number | null): Preenchimento {
  validarN(n);
  if (!temDoisArranjos(n)) {
    return { ...configuracao(n, 'alto'), veredito: 'unico', motivo: `Para d${sobrescrito(n)} só existe um arranjo: Δo e P não mudam nada.` };
  }
  if (delta === null || !Number.isFinite(delta)) return { ...configuracao(n, 'alto'), veredito: 'sem-delta', motivo: 'O livro não traz Δo para este íon.' };
  if (P === null || !Number.isFinite(P)) return { ...configuracao(n, 'alto'), veredito: 'sem-P', motivo: 'O livro não traz P para este íon: sem P não dá para decidir.' };
  if (delta > P) return { ...configuracao(n, 'baixo'), veredito: 'baixo', motivo: 'Δo > P: emparelhar em t₂g sai mais barato do que subir para eg.' };
  if (delta < P) return { ...configuracao(n, 'alto'), veredito: 'alto', motivo: 'Δo < P: subir para eg sai mais barato do que emparelhar.' };
  return { ...configuracao(n, 'alto'), veredito: 'empate', motivo: 'Δo = P: os dois arranjos custam o mesmo neste modelo simples.' };
}

// ---------- 2. EECC ----------
export interface Eecc {
  /** EECC em unidades de Δo (negativa = estabiliza) */
  emDeltaO: number;
  /** número de pares (cada um custa P; a tabela soma Pc à parte) */
  pares: number;
  /** a soma escrita, ex.: "3 × (−0,4) + 1 × (+0,6) = −0,6" */
  conta: string;
}

/** EECC de dⁿ octaédrico: −0,4 Δo por elétron em t₂g e +0,6 Δo por elétron em eg (Tabela 10.7, p. 366). */
export function eecc(n: number, spin: Spin): Eecc {
  const c = configuracao(n, spin);
  const emDeltaO = arred(c.t2g * E_T2G + c.eg * E_EG, 10);
  const partes = [`${c.t2g} × (${num(E_T2G)})`];
  if (c.eg > 0) partes.push(`${c.eg} × (+${num(E_EG)})`);
  return { emDeltaO, pares: c.pares, conta: `${partes.join(' + ')} = ${num(emDeltaO)}` };
}

/** EECC (em Δo) de uma lista PARCIAL de elétrons: a soma que a tela mostra enquanto eles entram, um a um. */
export function energiaDe(eletrons: Eletron[]): number {
  return arred(eletrons.reduce((s, e) => s + (e.nivel === 't2g' ? E_T2G : E_EG), 0), 10);
}

/**
 * O arranjo usado para DESENHAR a entrada dos elétrons. Para d⁴–d⁷ é o do veredito (alto ou baixo); para os demais
 * o arranjo final é único e a história mais limpa é a de aufbau: completa-se t₂g, depois eg.
 */
export const spinDeDesenho = (p: Preenchimento): Spin => (p.veredito === 'unico' ? 'baixo' : p.spin);

/**
 * Frase curta sobre o k-ésimo elétron (1, 2, …) de dⁿ no arranjo `spin`: para onde vai e por quê.
 * Só no 4º a 7º elétron de d⁴–d⁷ há escolha: subir para eg custa Δo; emparelhar em t₂g custa P.
 */
export function descreverEletron(k: number, n: number, spin: Spin): string {
  const e = ordemDeEntrada(n, spin)[k - 1];
  if (!e) return '';
  const onde = e.nivel === 't2g' ? 't₂g (−0,4 Δo)' : 'eg (+0,6 Δo)';
  const emparelha = e.spin === 'baixo';
  let porque: string;
  if (k <= 3) porque = 'cada elétron ocupa sozinho um orbital t₂g, com spins paralelos (regra de Hund)';
  else if (temDoisArranjos(n) && spin === 'alto')
    porque = e.nivel === 'eg' ? 'subir para eg custa Δo, menos do que emparelhar (P)' : 'todos os orbitais já têm um elétron: emparelha no mais baixo, t₂g';
  else if (temDoisArranjos(n))
    porque = e.nivel === 't2g' ? 'emparelhar em t₂g custa P, menos do que subir (Δo)' : 't₂g está cheio: o próximo lugar é eg';
  else if (e.nivel === 't2g') porque = `para d${sobrescrito(n)} o arranjo final é um só: completa-se t₂g`;
  else porque = emparelha ? 'só resta emparelhar em eg' : 't₂g está cheio: eg recebe um elétron em cada orbital';
  return `Elétron ${k}: ${onde}${emparelha ? ', emparelhado' : ''}; ${porque}.`;
}

// ---------- 3. momento magnético só de spin ----------
/** μ só de spin = √(n(n+2)) μB, com n = elétrons DESEMPARELHADOS (p. 352, Tabela 10.3, p. 353). */
export function momentoSpinOnly(desemparelhados: number): number {
  if (!Number.isInteger(desemparelhados) || desemparelhados < 0 || desemparelhados > 5) throw new Error(`n desemparelhados fora de 0–5: ${desemparelhados}`);
  return Math.sqrt(desemparelhados * (desemparelhados + 2));
}

// ---------- 4. Jahn–Teller ----------
export type IntensidadeJT = 'forte' | 'fraco' | 'nenhum';

/**
 * Ganho de energia ao ALONGAR o octaedro em z (Fig. 10.29, p. 384), em unidades de δ₁ (desdobramento de eg) e δ₂ (de t₂g):
 *   eg:  dz² desce ½δ₁, dx²−y² sobe ½δ₁;   t₂g: dxz e dyz descem ⅓δ₂, dxy sobe ⅔δ₂.
 * O número de desemparelhados não muda (o spin do octaedro se mantém): em cada nível os PARES vão para os orbitais
 * mais baixos e os elétrons sozinhos ocupam os seguintes. Ocupação desigual → soma negativa → a distorção compensa.
 */
export const DESLOCAMENTO_JT = {
  eg: [-1 / 2, 1 / 2], // [dz², dx²−y²] em δ₁
  t2g: [-1 / 3, -1 / 3, 2 / 3], // [dxz, dyz, dxy] em δ₂
} as const;

export function ocupacaoDistorcida(n: number, spin: Spin): { eg: number[]; t2g: number[] } {
  const c = configuracao(n, spin);
  const reparte = (k: number, orbitais: number) => {
    // em cada nível do octaedro, pela regra de Hund: até `orbitais` elétrons ficam sozinhos; o resto emparelha
    const pares = Math.max(0, k - orbitais);
    const sozinhos = k - 2 * pares;
    const occ = Array(orbitais).fill(0) as number[];
    let i = 0;
    for (let p = 0; p < pares; p++) occ[i++] = 2; // pares nos orbitais mais baixos depois da distorção
    for (let s = 0; s < sozinhos; s++) occ[i++] = 1;
    return occ;
  };
  return { eg: reparte(c.eg, 2), t2g: reparte(c.t2g, 3) };
}

/** Energia do alongamento: coeficientes de δ₁ e δ₂ (negativo = estabiliza). */
export function ganhoJahnTeller(n: number, spin: Spin): { delta1: number; delta2: number } {
  const o = ocupacaoDistorcida(n, spin);
  const soma = (occ: number[], d: readonly number[]) => arred(occ.reduce((s, k, i) => s + k * d[i], 0), 10);
  return { delta1: soma(o.eg, DESLOCAMENTO_JT.eg), delta2: soma(o.t2g, DESLOCAMENTO_JT.t2g) };
}

/** Regra do livro (p. 384): eg com ocupação desigual → forte; só t₂g desigual → fraco; nada desigual → nenhum. */
export function jahnTeller(n: number, spin: Spin): IntensidadeJT {
  const g = ganhoJahnTeller(n, spin);
  if (g.delta1 < 0) return 'forte';
  if (g.delta2 < 0) return 'fraco';
  return 'nenhum';
}

// ---------- 5. cor no modelo d¹ ----------
/**
 * Comprimento de onda absorvido por um íon d¹ com Δo dado (cm⁻¹): λ (nm) = 10⁷ / Δo.
 * SÓ PARA d¹: com um elétron só, a única banda d–d corresponde a Δo. Para dⁿ (n > 1) a energia da banda depende
 * da repulsão entre elétrons (termos espectroscópicos, Tanabe–Sugano): módulo 11.
 */
export function lambdaDeDelta(deltaCm: number): number {
  if (!(deltaCm > 0)) throw new Error(`Δo precisa ser positivo: ${deltaCm}`);
  return 1e7 / deltaCm;
}

export const AVISO_D1 = 'Modelo d¹: só com um elétron d a banda corresponde a Δo. Para dⁿ, veja o módulo 11 (Tanabe–Sugano).';

/** Largura (meia-largura a 1/e, em cm⁻¹) da banda DESENHADA no modelo d¹: ilustrativa, escolhida para o desenho, não medida. */
export const LARGURA_BANDA_ILUSTRATIVA = 3000;

export interface CorD1 {
  lambdaNm: number;
  /** a luz absorvida está entre 380 e 780 nm? */
  visivel: boolean;
  /** [r, g, b] 0–255 da luz absorvida (cor espectral aproximada) */
  absorvida: [number, number, number];
  /** [r, g, b] 0–255 da luz que SOBRA (branco menos a banda ilustrativa) */
  observada: [number, number, number];
  aviso: string;
}

/** Banda ilustrativa: absorbância 1 no centro (Δo), gaussiana em número de onda, quase zero longe dela. */
export function bandaIlustrativa(deltaCm: number): PontoEspectro[] {
  const pts: PontoEspectro[] = [];
  for (let w = 12000; w <= 27000; w += 100) {
    const a = Math.exp(-(((w - deltaCm) / LARGURA_BANDA_ILUSTRATIVA) ** 2));
    pts.push({ numero_de_onda_cm: w, log_epsilon: Math.log10(a + 1e-6) });
  }
  return pts;
}

export function corModeloD1(deltaCm: number): CorD1 {
  const lambdaNm = lambdaDeDelta(deltaCm);
  const visivel = lambdaNm >= 380 && lambdaNm <= 780;
  return {
    lambdaNm,
    visivel,
    absorvida: corDoComprimentoDeOnda(Math.min(780, Math.max(380, lambdaNm))),
    observada: corDaSolucao(bandaIlustrativa(deltaCm), 1, 1),
    aviso: AVISO_D1,
  };
}

// ---------- outras geometrias (sobreposição angular, só σ; p. 375 e 372) ----------
export interface NivelGeometria {
  /** rótulo do nível (ex.: 'eg', 't₂') */
  nome: string;
  orbitais: string[];
  /** energia em unidades de eσ (modelo de sobreposição angular, só σ) */
  eSigma: number;
}
export interface Geometria {
  id: 'octaedrica' | 'tetraedrica' | 'quadrado-plana';
  nome: string;
  niveis: NivelGeometria[];
  /** o livro traz o valor (false) ou ele foi derivado dos parâmetros por ligante (true)? */
  derivado: boolean;
  pagina: string;
}

/** Energias σ dos orbitais d (em eσ) nas três geometrias, pelo modelo de sobreposição angular. */
export const GEOMETRIAS: Geometria[] = [
  {
    id: 'octaedrica',
    nome: 'Octaédrica',
    niveis: [
      { nome: 'eg', orbitais: ['dz²', 'dx²−y²'], eSigma: 3 },
      { nome: 't₂g', orbitais: ['dxy', 'dxz', 'dyz'], eSigma: 0 },
    ],
    derivado: false,
    pagina: 'p. 375–376',
  },
  {
    id: 'tetraedrica',
    nome: 'Tetraédrica',
    niveis: [
      { nome: 't₂', orbitais: ['dxy', 'dxz', 'dyz'], eSigma: 4 / 3 },
      { nome: 'e', orbitais: ['dz²', 'dx²−y²'], eSigma: 0 },
    ],
    derivado: false,
    pagina: 'p. 372 e 375',
  },
  {
    id: 'quadrado-plana',
    nome: 'Quadrado plana',
    niveis: [
      { nome: 'b₁g', orbitais: ['dx²−y²'], eSigma: 3 },
      { nome: 'a₁g', orbitais: ['dz²'], eSigma: 1 },
      { nome: 'b₂g+eg', orbitais: ['dxy', 'dxz', 'dyz'], eSigma: 0 },
    ],
    derivado: true,
    pagina: 'p. 375 (derivado dos parâmetros por ligante)',
  },
];

/** Δ de uma geometria = maior − menor energia, em eσ. */
export const desdobramento = (g: Geometria) => Math.max(...g.niveis.map((n) => n.eSigma)) - Math.min(...g.niveis.map((n) => n.eSigma));

/** Δo pelo modelo de sobreposição angular: Δo = 3eσ − 4eπ (p. 378; Tab. 10.12, p. 382). eπ > 0 = π-doador; eπ < 0 = π-receptor. */
export const deltaAOM = (eSigma: number, ePi: number | null) => 3 * eSigma - 4 * (ePi ?? 0);

// ---------- 6. campo ligante: grupos de orbitais dos ligantes (GOL) pela simetria Oh ----------
// Analogia: a tabela de caracteres é um "molde" de cada forma possível (A1g, Eg, T1u…). A fórmula de redução mede
// quantas vezes cada molde cabe no conjunto dos seis orbitais σ dos ligantes. Só orbitais de MESMO molde (mesma
// simetria) do metal e dos ligantes se combinam; quem fica sem par é não ligante (Miessler, p. 357–358).

export interface Irrep {
  nome: string;
  caracteres: number[];
}
export interface TabelaOh {
  grupo: string;
  ordem: number;
  operacoes: string[];
  tamanho_das_classes: number[];
  irreps: Irrep[];
}
/** Tabela de caracteres de Oh: a mesma do módulo 3 (src/data/simetria.json; Miessler Tab. 10.4, p. 357, e Apêndice C). */
export const TABELA_OH = (dadosSimetria.tabelas_de_caracteres as TabelaOh[]).find((t) => t.grupo === 'Oh')!;

/**
 * Fórmula de redução: n(Γᵢ) = (1/h) Σ (nº de operações da classe) × χ(redutível) × χ(Γᵢ).
 * Devolve quantas vezes cada representação irredutível aparece em `gamma` (caracteres na ordem das classes da tabela).
 */
export function reduzir(gamma: number[], tabela: TabelaOh = TABELA_OH): { nome: string; n: number }[] {
  if (gamma.length !== tabela.tamanho_das_classes.length) throw new Error('Γ precisa ter um caractere por classe');
  return tabela.irreps.map((ir) => {
    const soma = gamma.reduce((s, chi, c) => s + tabela.tamanho_das_classes[c] * chi * ir.caracteres[c], 0);
    return { nome: ir.nome, n: arred(soma / tabela.ordem, 10) };
  });
}
/** Só as irreps presentes (n > 0), em texto: ex. "A1g + Eg + T1u". */
export const somaDeIrreps = (r: { nome: string; n: number }[]) =>
  r
    .filter((x) => x.n > 0)
    .map((x) => (x.n === 1 ? x.nome : `${x.n}${x.nome}`))
    .join(' + ');

/** Γσ dos seis orbitais doadores σ dos ligantes (p. 357, conferido na imagem). */
export const GAMMA_SIGMA = dados.campo_ligante_om.gamma_sigma as number[];
/** Γπ dos doze orbitais π (dois por ligante) (p. 360). */
export const GAMMA_PI = dados.campo_ligante_om.gamma_pi as number[];
/** Que orbitais do metal têm cada simetria em Oh (p. 358). */
export const ORBITAIS_DO_METAL = dados.campo_ligante_om.orbitais_do_metal as Record<string, string>;

export type TipoLigante = 'σ-doador' | 'π-doador' | 'π-receptor';
export type Carater = 'ligante' | 'nao-ligante' | 'antiligante';
/** Quem ocupa o nível no complexo: os pares doados pelos ligantes, os elétrons d do metal, ou ninguém (vazio). */
export type Ocupacao = 'pares-dos-ligantes' | 'eletrons-d' | 'vazio';

export interface NivelOM {
  id: string;
  /** rótulo de simetria em minúsculas, como no livro (orbitais moleculares; p. 359) */
  rotulo: string;
  /** número de orbitais do nível (a1g = 1, eg = 2, t = 3) */
  orbitais: number;
  carater: Carater;
  ocupacao: Ocupacao;
  /** irrep (maiúscula) que une metal e GOL neste nível */
  simetria: string;
  /** energia QUALITATIVA para desenhar (só a ORDEM vem do livro, Fig. 10.5 e 10.10) */
  energia: number;
}

/**
 * Os níveis do diagrama de OM de um complexo octaédrico ML₆, de baixo para cima (Miessler, Fig. 10.5, p. 359; Fig. 10.10,
 * p. 362; texto p. 358–363). As energias são só para o desenho: d do metal em 0, Δo para cima e para baixo.
 *   só σ:        a1g < eg < t1u (ligantes, 12 e⁻ dos ligantes) < t2g (não ligante) < eg* < a1g* < t1u*
 *   π-doador:    um t2g LIGANTE (cheio, caráter de ligante) aparece embaixo; o t2g dos elétrons d vira t2g* e SOBE
 *   π-receptor:  o t2g dos elétrons d vira LIGANTE e DESCE; um t2g* vazio (caráter de ligante) fica acima de eg*
 */
/** Energias qualitativas dos π dos ligantes, iguais às de ENERGIAS_DE_PARTIDA (piCheio, piVazio). */
const ENERGIAS_PI = { cheio: -0.7, vazio: 3.9 } as const;

export function niveisOM(tipo: TipoLigante): NivelOM[] {
  const base: NivelOM[] = [
    { id: 'a1g', rotulo: 'a1g', orbitais: 1, carater: 'ligante', ocupacao: 'pares-dos-ligantes', simetria: 'A1g', energia: -5.5 },
    { id: 'eg', rotulo: 'eg', orbitais: 2, carater: 'ligante', ocupacao: 'pares-dos-ligantes', simetria: 'Eg', energia: -4.3 },
    { id: 't1u', rotulo: 't1u', orbitais: 3, carater: 'ligante', ocupacao: 'pares-dos-ligantes', simetria: 'T1u', energia: -2.9 },
    { id: 'eg*', rotulo: 'eg*', orbitais: 2, carater: 'antiligante', ocupacao: 'eletrons-d', simetria: 'Eg', energia: 3 },
    { id: 'a1g*', rotulo: 'a1g*', orbitais: 1, carater: 'antiligante', ocupacao: 'vazio', simetria: 'A1g', energia: 4.9 },
    { id: 't1u*', rotulo: 't1u*', orbitais: 3, carater: 'antiligante', ocupacao: 'vazio', simetria: 'T1u', energia: 6.6 },
  ];
  if (tipo === 'σ-doador') base.push({ id: 't2g', rotulo: 't2g', orbitais: 3, carater: 'nao-ligante', ocupacao: 'eletrons-d', simetria: 'T2g', energia: 0 });
  if (tipo === 'π-doador')
    base.push(
      { id: 't2g-lig', rotulo: 't2g', orbitais: 3, carater: 'ligante', ocupacao: 'pares-dos-ligantes', simetria: 'T2g', energia: -2.0 },
      { id: 't2g', rotulo: 't2g*', orbitais: 3, carater: 'antiligante', ocupacao: 'eletrons-d', simetria: 'T2g', energia: 0.9 },
      // Γπ também tem T1g e T2u, que não encontram orbital do metal com a mesma simetria: ficam NÃO LIGANTES,
      // na energia dos π dos ligantes (Fig. 10.7, p. 360–361). No doador, cheios (pares dos ligantes).
      { id: 't1g-t2u', rotulo: 't1g + t2u', orbitais: 6, carater: 'nao-ligante', ocupacao: 'pares-dos-ligantes', simetria: 'T1g+T2u', energia: ENERGIAS_PI.cheio },
    );
  if (tipo === 'π-receptor')
    base.push(
      { id: 't2g', rotulo: 't2g', orbitais: 3, carater: 'ligante', ocupacao: 'eletrons-d', simetria: 'T2g', energia: -0.9 },
      { id: 't2g*', rotulo: 't2g*', orbitais: 3, carater: 'antiligante', ocupacao: 'vazio', simetria: 'T2g', energia: 5.75 },
      // No receptor, os T1g + T2u vêm dos π* vazios dos ligantes: não ligantes e vazios (Fig. 10.7, p. 360–361).
      { id: 't1g-t2u', rotulo: 't1g + t2u', orbitais: 6, carater: 'nao-ligante', ocupacao: 'vazio', simetria: 'T1g+T2u', energia: ENERGIAS_PI.vazio },
    );
  return base.sort((a, b) => a.energia - b.energia);
}

/** Energias QUALITATIVAS dos orbitais de partida (metal e grupos de ligantes), para o desenho; ordem da Fig. 10.5 (p. 359)
 * e da Fig. 10.10 (p. 362): σ dos ligantes abaixo dos d; s e p do metal acima dos d; π cheios (doador) abaixo de t2g;
 * π* vazios (receptor) acima de t2g. */
export const ENERGIAS_DE_PARTIDA = { d: 0, s: 2, p: 4.4, sigma: -1.9, piCheio: -0.7, piVazio: 3.9 } as const;

/** Δo no diagrama de OM: distância entre o t2g que recebe os elétrons d e o eg* (p. 359 e 361–363). */
export function deltaNoDiagrama(niveis: NivelOM[]): number {
  const t2g = niveis.find((n) => n.id === 't2g')!;
  const eg = niveis.find((n) => n.id === 'eg*')!;
  return eg.energia - t2g.energia;
}

// ---------- dados do livro, com tipos ----------
export interface IonAquoso {
  ion: string;
  complexo: string;
  dn: number;
  delta_o_cm: number | null;
  P_cm: number | null;
  observacao?: string;
  /** spin MEDIDO, quando o livro registra uma exceção ao critério Δo × P (só o Co³⁺, p. 365) */
  spin_medido?: Spin;
  fonte: string;
}

/**
 * Comentário sobre o palpite do aluno, depois que os elétrons entram (âncora).
 * Regra (revisão de 10/12/2026): quando o livro MEDE um spin diferente do que Δo × P prevê (o [Co(H₂O)₆]³⁺, p. 365),
 * quem previu o spin medido NÃO "errou": a tela diz que o critério é aproximado e que a medida manda.
 * A exceção só vale com o Δo do livro; se o aluno mexer em Δo, vale o critério do modelo.
 */
export function comentarPalpite(palpite: Spin, p: Preenchimento, ion: IonAquoso, delta: number): { tipo: 'acertou' | 'errou' | 'excecao'; texto: string } | null {
  if (p.veredito !== 'alto' && p.veredito !== 'baixo') return null;
  const P = ion.P_cm!;
  const comp = p.veredito === 'alto' ? `Δo (${cm(delta)}) < P (${cm(P)})` : `Δo (${cm(delta)}) > P (${cm(P)})`;
  const comDeltaDoLivro = delta === ion.delta_o_cm;
  if (comDeltaDoLivro && ion.spin_medido && ion.spin_medido !== p.veredito) {
    const bate = palpite === ion.spin_medido;
    return {
      tipo: 'excecao',
      texto:
        `O critério ${comp} prevê spin ${p.veredito}, mas o ${ion.complexo} medido é de spin ${ion.spin_medido} (p. 365): comparar Δo com P é só aproximado, e a medida magnética decide. ` +
        (bate ? 'Seu palpite coincide com a medida.' : 'Seu palpite segue o critério; a medida diz o contrário.'),
    };
  }
  return palpite === p.veredito
    ? { tipo: 'acertou', texto: `Você previu spin ${palpite} e acertou: ${comp}.` }
    : { tipo: 'errou', texto: `Você previu spin ${palpite}, mas sai spin ${p.veredito}: ${comp}. Compare o comprimento das duas barras ao lado dos níveis.` };
}
export const IONS_AQUOSOS = dados.delta_o.ions_aquosos as IonAquoso[];
/** Íons que o slider oferece: só os que têm Δo no livro (o Ni³⁺ só tem P). */
export const IONS_DO_SLIDER = IONS_AQUOSOS.filter((i) => i.delta_o_cm !== null && i.dn >= 1 && i.dn <= 9);

export interface ComplexoCr {
  metal: string;
  ligante: string;
  complexo: string;
  e_sigma_cm: number;
  e_pi_cm: number | null;
  delta_o_cm: number;
}
export const COMPLEXOS_AOM = dados.delta_o.complexos as ComplexoCr[];

export interface LiganteSerie {
  ligante: string;
  tipo: 'π-receptor' | 'σ-doador' | 'π-doador';
  empate_com?: string;
  observacao?: string;
}
export const SERIE = dados.serie_espectroquimica.ordem as LiganteSerie[];

// ---------- utilidades ----------
function validarN(n: number) {
  if (!Number.isInteger(n) || n < 0 || n > 10) throw new Error(`dⁿ fora de 0–10: ${n}`);
}
const arred = (x: number, casas: number) => Math.round(x * 10 ** casas) / 10 ** casas;
/** número com vírgula decimal e sinal de menos tipográfico (−) */
export function num(x: number, casas = 1): string {
  const s = Math.abs(x).toFixed(casas).replace('.', ',');
  return x < -1e-12 ? `−${s}` : s;
}
/** cm⁻¹ com espaço fino de milhar: 17400 → "17 400" */
export const cm = (x: number) => Math.round(x).toLocaleString('pt-BR').replace(/\./g, ' ');
const SOBRE = '⁰¹²³⁴⁵⁶⁷⁸⁹';
export const sobrescrito = (n: number) => String(n).split('').map((d) => SOBRE[+d]).join('');
