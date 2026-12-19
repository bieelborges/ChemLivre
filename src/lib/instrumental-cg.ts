// ============================================================
// instrumental-cg.ts — modelo puro do M20 da Instrumental (cromatografia gasosa). Sem tela: src/components/instrumental-cg/ só LEEM daqui.
// Números: src/data/instrumental-cg.json. REAPROVEITA o modelo do M19 (picos gaussianos, k, N, Rs, van Deemter, eluição com programa).
// Fontes (páginas IMPRESSAS): Skoog-Inst5 Cap. 27 (programação de temperatura Fig. 27-5, p. 624; injetor e divisor p. 622; detectores p. 624–627; colunas Tab. 27-1,
// p. 630; fases Tab. 27-2, p. 632; índice de Kovats p. 633–634, Problema 27-20, p. 639) e Skoog-Fund8 Cap. 31 (divisor 1:100 a 1:500, p. 961; Tab. 31.1, p. 964).
// Nomenclatura: o livro usa k' e C_E; aqui k e C_S (IUPAC 1993; Inst5, nota 6, p. 602). Os tempos, k e N do forno são EXEMPLO NOSSO (forma da Fig. 27-5).
// ============================================================
import dados from '../data/instrumental-cg.json';
import {
  DADOS as DADOS_M19, eluicaoComPrograma, sinalTotal, vanDeemter, resolucaoDePicos, tempoDeRetencao,
  type PicoGauss, type ResultadoVanDeemter, type EtapaDePrograma,
} from './instrumental-teoria-cromatografica';

export { fmt, cientifico, escala, marcas, curvaDoCromatograma, densidadeNormal, aleatorioComSemente } from './instrumental-teoria-cromatografica';
export type { PicoGauss } from './instrumental-teoria-cromatografica';

export const DADOS = dados;

// ---------- Forno: isotérmico × rampa (Inst5, Fig. 27-5, p. 624) ----------
export type ModoForno = 'isotermico_baixo' | 'isotermico_alto' | 'rampa';
export const MODOS_FORNO: { id: ModoForno; nome: string }[] = [
  { id: 'isotermico_baixo', nome: 'Isotérmico frio' },
  { id: 'isotermico_alto', nome: 'Isotérmico quente' },
  { id: 'rampa', nome: 'Rampa programada' },
];

const kelvin = (c: number): number => c + 273.15;

/** k do n-alcano Cn a T (°C): ln k = ln k6(T_ref) + (n−6)·ln r + (b6 + (n−6)·db)·(1/T − 1/T_ref). Exemplo nosso (só a forma da Fig. 27-5). */
export function kDoHomologo(n: number, tC: number): number {
  const m = dados.forno.modelo;
  const lnk = Math.log(m.k6_ref) + (n - 6) * Math.log(m.razao_por_ch2) + (m.b6_K + (n - 6) * m.db_K) * (1 / kelvin(tC) - 1 / kelvin(m.t_ref_c));
  return Math.exp(lnk);
}

/** Temperatura do forno (°C) no instante t (min): constante nos isotérmicos; na rampa sobe a `taxa` °C/min a partir de tInicial e para em t_final. */
export function temperaturaDoForno(modo: ModoForno, tInicialC: number, taxaCMin: number, tMin: number): number {
  if (modo === 'isotermico_baixo') return dados.forno.isotermico_baixo_c;
  if (modo === 'isotermico_alto') return dados.forno.isotermico_alto_c;
  return Math.min(dados.forno.rampa.t_final_c, tInicialC + taxaCMin * Math.max(0, tMin));
}

export interface PicoDoForno extends PicoGauss {
  n: number;
  /** k no instante em que o pico sai da coluna */
  kNaSaida: number;
  /** largura na base (4σ), em min */
  W: number;
  /** temperatura do forno quando o pico sai (°C) */
  tSaidaC: number;
}

/**
 * Cromatograma de n-alcanos Cn no forno. Em qualquer modo a posição vem de `eluicaoComPrograma` (M19): o soluto avança a 1/(1 + k) por tM
 * e k muda com a temperatura. Largura: σ = tM(1 + k na saída)/√N (aproximação nossa, igual à do M19: ignora a compressão de banda na rampa).
 * Tempos em minutos; áreas iguais.
 */
export function simularCromatogramaIsotermicoVsRampa(
  homologosC6aC15: number[],
  modo: ModoForno,
  tInicialC: number = dados.forno.rampa.padrao_t_inicial_c,
  taxaCMin: number = dados.forno.rampa.padrao_taxa_c_min,
): PicoDoForno[] {
  const F = dados.forno;
  const tM = F.tM_min, dt = F.modelo.passo_integracao_min;
  const nPassos = modo === 'rampa' ? Math.ceil((F.rampa.t_final_c - tInicialC) / taxaCMin / dt) : 0;
  return homologosC6aC15.map((n) => {
    const etapas: EtapaDePrograma[] = Array.from({ length: nPassos }, (_, i) => ({ k: kDoHomologo(n, temperaturaDoForno(modo, tInicialC, taxaCMin, (i + 0.5) * dt)), ateTm: ((i + 1) * dt) / tM }));
    const tFim = temperaturaDoForno(modo, tInicialC, taxaCMin, nPassos * dt);
    etapas.push({ k: kDoHomologo(n, tFim), ateTm: null });
    const r = eluicaoComPrograma(etapas);
    const tR = tM * r.tR, sigma = (tM * (1 + r.kNaSaida)) / Math.sqrt(F.n_pratos);
    return { id: `C${n}`, n, tR, sigma, area: 1, kNaSaida: r.kNaSaida, W: 4 * sigma, tSaidaC: temperaturaDoForno(modo, tInicialC, taxaCMin, tR) };
  });
}

/** Série C6 a C15 (ou o recorte pedido). */
export const homologosPadrao = (): number[] => Array.from({ length: dados.forno.homologos.n_max - dados.forno.homologos.n_min + 1 }, (_, i) => dados.forno.homologos.n_min + i);

/** Resolução entre vizinhos (C6–C7, C7–C8, ...), na ordem de saída. */
export function resolucoesDosVizinhos(picos: PicoDoForno[]): number[] {
  const o = [...picos].sort((a, b) => a.tR - b.tR);
  return o.slice(1).map((p, i) => resolucaoDePicos(o[i].tR, p.tR, o[i].W, p.W));
}
/** Tempo do último pico (min). */
export const tempoDaCorrida = (picos: PicoDoForno[]): number => Math.max(...picos.map((p) => p.tR));
/** Vizinhos com Rs abaixo do limite (1,5), como ["C6–C7", ...]. */
export function paresNaoResolvidos(picos: PicoDoForno[]): string[] {
  const o = [...picos].sort((a, b) => a.tR - b.tR);
  return resolucoesDosVizinhos(picos).flatMap((r, i) => (r < dados.forno.limite_resolucao ? [`${o[i].id}–${o[i + 1].id}`] : []));
}
/** Largura média dos picos na base (min): quanto maior, mais baixo e espalhado o sinal. */
export const larguraMedia = (picos: PicoDoForno[]): number => picos.reduce((s, p) => s + p.W, 0) / picos.length;

// ---------- Injetor com divisor (Inst5, p. 622; Fund8, p. 961) ----------
/** Fração da amostra que entra na coluna: F_col / (F_col + F_split). Sem divisão (F_split = 0) entra tudo. */
export function razaoSplit(fluxoColunaMlMin: number, fluxoVentilacaoSplitMlMin: number): number {
  if (fluxoColunaMlMin <= 0 || fluxoVentilacaoSplitMlMin < 0) throw new Error('fluxos inválidos');
  return fluxoColunaMlMin / (fluxoColunaMlMin + fluxoVentilacaoSplitMlMin);
}
/** O "n" do rótulo 1:n (n = 1/fração). */
export const termoDaRazao = (fluxoColunaMlMin: number, fluxoVentilacaoSplitMlMin: number): number => 1 / razaoSplit(fluxoColunaMlMin, fluxoVentilacaoSplitMlMin);
/** Vazão de ventilação (mL/min) para uma razão 1:n com a vazão de coluna dada. */
export const fluxoDeSplitParaRazao = (fluxoColunaMlMin: number, n: number): number => fluxoColunaMlMin * (n - 1);
/** Volume que chega à coluna (µL) dado o volume injetado. */
export const volumeNaColuna = (vInjetadoUl: number, fluxoColunaMlMin: number, fluxoVentilacaoSplitMlMin: number): number => vInjetadoUl * razaoSplit(fluxoColunaMlMin, fluxoVentilacaoSplitMlMin);
/** Posição da razão em relação à faixa do Fund8 (p. 961): abaixo, dentro ou acima de 1:100 a 1:500. */
export function posicaoNaFaixaDoLivro(n: number): 'abaixo' | 'dentro' | 'acima' {
  const f = dados.injetor.faixa_livro;
  return n < f.de ? 'abaixo' : n > f.ate ? 'acima' : 'dentro';
}
/** Razão entre o volume na coluna e o volume-alvo de um capilar (~10⁻³ µL, Inst5, p. 622): > 1 sobrecarrega. */
export const sobrecargaDoCapilar = (vNaColunaUl: number): number => vNaColunaUl / dados.injetor.alvo_capilar_ul;

// ---------- Gás de arraste: van Deemter de capilar (Inst5, Tab. 26-3, p. 607; Fund8, Eq. 30.27) ----------
const GAS = DADOS_M19.van_deemter.fases.find((f) => f.id === 'gas')!;
/** H(u) de um capilar aberto (A = 0, γ = 1): B = 2D, C_M = ω d²/D, C_S fixo. u em mm/s, d em mm. D = fator × D_M do gás do M19 (exemplo nosso). */
export function vanDeemterCapilar(u: number, fatorD: number, dMm: number): ResultadoVanDeemter {
  const c = DADOS_M19.van_deemter.coeficientes_nossos;
  const D = GAS.dm_mm2_s * fatorD;
  return vanDeemter(u, 0, 2 * D, c.cs_s, (c.omega_cm * dMm * dMm) / D);
}
/** Vazões (mm/s) em escala log, de 3 a 1 000 mm/s (faixa do gás do M19). */
export function vazoesDoCapilar(n: number = dados.gases_arraste.van_deemter_capilar.n_pontos): number[] {
  return Array.from({ length: n }, (_, i) => GAS.u_min * (GAS.u_max / GAS.u_min) ** (i / (n - 1)));
}

// ---------- Colunas e fases (Inst5, Tab. 27-1 e 27-2) ----------
export type TipoDeColuna = (typeof dados.colunas.tipos)[number];
export type FaseEstacionaria = (typeof dados.colunas.fases.lista)[number];
export const faseEstacionaria = (id: string): FaseEstacionaria => {
  const f = dados.colunas.fases.lista.find((x) => x.id === id);
  if (!f) throw new Error(`fase desconhecida: ${id}`);
  return f;
};
/** Pratos totais de uma coluna: (pratos/m) × comprimento. */
export const pratosTotais = (pratosPorM: number, comprimentoM: number): number => pratosPorM * comprimentoM;
/** k com outra espessura de filme: k = K·V_S/V_M e V_S ∝ espessura (dedução nossa a partir da Eq. 26-5, p. 602). */
export const kComFilme = (kRef: number, dfRefUm: number, dfUm: number): number => (kRef * dfUm) / dfRefUm;
/** Tempo de retenção (min) com o k dado. */
export const tempoComFilme = (tMMin: number, k: number): number => tempoDeRetencao(tMMin, k);
/** Fases em ordem crescente de polaridade, só as que aguentam a temperatura (T_max ≥ T). */
export const fasesQueAguentam = (tC: number): FaseEstacionaria[] => dados.colunas.fases.lista.filter((f) => f.t_max_c >= tC);

// ---------- Detectores (Inst5, p. 624–626; Fund8, Tab. 31.1, p. 964) ----------
export type EstadoResposta = 'sim' | 'fraco' | 'nao' | 'nao-citado';
export type IdDetector = 'fid' | 'tcd' | 'ecd';
export const detector = (id: string) => {
  const d = dados.detectores.lista.find((x) => x.id === id);
  if (!d) throw new Error(`detector desconhecido: ${id}`);
  return d;
};
export function respostaDoDetector(det: IdDetector, analito: string): { estado: EstadoResposta; porque: string } {
  const r = (dados.detectores.resposta[det] as Record<string, { estado: string; porque: string }>)[analito];
  if (!r) throw new Error(`analito desconhecido: ${analito}`);
  return { estado: r.estado as EstadoResposta, porque: r.porque };
}
/** Analitos que aparecem (resposta 'sim' ou 'fraco') com o detector. */
export const picosVisiveis = (det: IdDetector): string[] => dados.detectores.analitos.filter((a) => ['sim', 'fraco'].includes(respostaDoDetector(det, a.id).estado)).map((a) => a.id);

// ---------- Índice de retenção de Kovats (Inst5, p. 633–634) ----------
/**
 * I = 100·[n + (log t'x − log t'n)/(log t'n+1 − log t'n)], com t' = tR − tM (tempo ajustado), entre o n-alcano de n carbonos e o de n + 1 (isotérmico).
 * Para o próprio Cn dá 100·n exato; para o Cn+1, 100·(n + 1).
 */
export function indiceRetencaoKovats(tRAnalito: number, tM: number, tRAlcanoN: number, tRAlcanoN1: number, n: number): number {
  const tx = tRAnalito - tM, t0 = tRAlcanoN - tM, t1 = tRAlcanoN1 - tM;
  if (tx <= 0 || t0 <= 0 || t1 <= t0) throw new Error('tempos ajustados inválidos (precisa t_n < t_n+1 e todos maiores que tM)');
  return 100 * (n + (Math.log10(tx) - Math.log10(t0)) / (Math.log10(t1) - Math.log10(t0)));
}
/** Problema 27-20 (Inst5, p. 639): índice do 1-hexeno entre o n-pentano e o n-hexano (resultado nosso). */
export function indiceDoProblema2720(): number {
  const p = dados.kovats.problema_27_20;
  return indiceRetencaoKovats(p.hexeno_min, p.tM_min, p.n_pentano_min, p.n_hexano_min, p.n);
}
/** Reta log10(t') × número de carbonos entre dois alcanos vizinhos (para o desenho): devolve o log do tempo ajustado no índice I (interpolação). */
export const logTempoAjustadoNoIndice = (I: number, logT0: number, logT1: number, n: number): number => logT0 + (I / 100 - n) * (logT1 - logT0);

/** Curva (t, y) de picos MUITO estreitos: grade uniforme mais 17 pontos entre −4σ e +4σ de cada pico (a grade uniforme sozinha perderia o pico). */
export function curvaAdaptativa(picos: PicoGauss[], t0: number, t1: number, nBase = 240): { t: number; y: number }[] {
  const ts = new Set<number>();
  for (let i = 0; i <= nBase; i++) ts.add(t0 + ((t1 - t0) * i) / nBase);
  for (const p of picos) for (let j = -8; j <= 8; j++) { const t = p.tR + (j / 2) * p.sigma; if (t >= t0 && t <= t1) ts.add(t); }
  return [...ts].sort((a, b) => a - b).map((t) => ({ t, y: sinalTotal(picos, t) }));
}
