// ============================================================
// analitica-gravimetria.ts — modelo puro do módulo 5 da Analítica (análise gravimétrica e coloides).
// Sem tela: os componentes de src/components/analitica-gravimetria/ só LEEM daqui.
// Fontes: Skoog et al., Fundamentos de Química Analítica, 8ª ed., Cap. 12 (cópia em espanhol; páginas dos cabeçalhos) e
// Princípios de Análise Instrumental, 5ª ed., Fig. 31-5 (p. 707). Números: src/data/analitica-gravimetria.json.
// Massas molares vêm das massas atômicas IUPAC de src/data/estrutura-atomica.json.
// ============================================================
import dados from '../data/analitica-gravimetria.json';
import atomos from '../data/estrutura-atomica.json';

export const fmt = (x: number, casas: number) => x.toFixed(casas).replace('.', ',').replace('-', '−');

// ---------- massa molar ----------
const MASSA: Record<string, number> = Object.fromEntries(atomos.elementos.map((e) => [e.simbolo, e.massa_atomica]));
export type Composicao = Record<string, number>;
export const massaMolar = (comp: Composicao): number =>
  Object.entries(comp).reduce((s, [el, n]) => {
    if (!(el in MASSA)) throw new Error(`elemento sem massa atômica: ${el}`);
    return s + n * MASSA[el];
  }, 0);

export interface Composto { id: string; rotulo: string; comp: Composicao }
export const COMPOSTOS: Composto[] = dados.compostos;
export function composto(id: string): Composto {
  const c = COMPOSTOS.find((x) => x.id === id);
  if (!c) throw new Error(`composto desconhecido: ${id}`);
  return c;
}
export const massaMolarDe = (id: string): number => massaMolar(composto(id).comp);

// ---------- sobresaturação relativa (Eq. 12.1, p. 319) ----------
export type Regime = 'cristalino' | 'transicao' | 'coloidal';
const LIM = dados.supersaturacao.limiares;

/** (Q − S)/S. Os limiares dos regimes são didáticos (o livro só diz "grande" ou "pequeno", p. 319). */
export function supersaturacaoRelativa(q: number, s: number): { ssr: number; regime: Regime } {
  if (!(s > 0)) throw new Error('S deve ser positivo');
  const ssr = (q - s) / s;
  const regime: Regime = ssr < LIM.cristalino_ate ? 'cristalino' : ssr < LIM.coloidal_a_partir_de ? 'transicao' : 'coloidal';
  return { ssr, regime };
}

export const NIVEIS_Q = dados.supersaturacao.niveis_q;
export const NIVEIS_S = dados.supersaturacao.niveis_s;
export const MODOS = dados.supersaturacao.modos;

/** ssr "vivida" pelo precipitado: só a fração do excesso (Q − S) que existe ao mesmo tempo (p. 320 e 327). */
export function ssrDoExperimento(idQ: string, idS: string, idModo: string) {
  const q = NIVEIS_Q.find((x) => x.id === idQ)!.valor;
  const s = NIVEIS_S.find((x) => x.id === idS)!.valor;
  const f = MODOS.find((x) => x.id === idModo)!.fracao_do_excesso;
  const base = supersaturacaoRelativa(q, s);
  const ssr = f * base.ssr;
  return { q, s, f, ssr, ...supersaturacaoRelativa(s * (1 + ssr), s) };
}

/** Desenho: nº de partículas e raio relativo (tamanho ∝ 1/ssr, p. 319; é só escala de desenho, saturada nas pontas). */
export function particulasDoDesenho(ssr: number): { n: number; raio: number; t: number } {
  const lo = Math.log10(0.02);
  const hi = Math.log10(80);
  const t = Math.min(1, Math.max(0, (Math.log10(Math.max(ssr, 1e-6)) - lo) / (hi - lo)));
  return { t, n: Math.round(6 + 114 * t), raio: 11 - 9.4 * t };
}

// ---------- fator gravimétrico ----------
/** FG = (a/b)·MM(analito)/MM(pesada); a e b igualam o elemento conservado (Ex. 12.1 e 12.2, p. 329–330). */
export const fatorGravimetrico = (mmAnalito: number, mmPesada: number, coefAnalito: number, coefPesada: number): number =>
  (coefAnalito / coefPesada) * (mmAnalito / mmPesada);
export const teorPercentual = (massaPesada: number, massaAmostra: number, fg: number): number => (massaPesada * fg / massaAmostra) * 100;

export interface Sistema { id: string; analito: string; pesada: string; a: number; b: number; precipitado: string; secagem: string; fonte: string }
export const SISTEMAS: Sistema[] = dados.sistemas_gravimetricos;
export const sistema = (id: string): Sistema => SISTEMAS.find((s) => s.id === id)!;
export function fgDoSistema(id: string): number {
  const s = sistema(id);
  return fatorGravimetrico(massaMolarDe(s.analito), massaMolarDe(s.pesada), s.a, s.b);
}
/** Quantos mg da forma pesada se obtêm para 1 mg de analito (= 1/FG). */
export const massaPesadaPorAnalito = (id: string, analitoMg = 1): number => analitoMg / fgDoSistema(id);
/** Erro relativo (%) causado por uma incerteza fixa de leitura (mg) sobre a massa pesada. */
export const erroRelativoPesagem = (massaPesadaMg: number, incertezaMg: number): number => (incertezaMg / massaPesadaMg) * 100;

// ---------- termograma do oxalato de cálcio mono-hidratado (Inst5, Fig. 31-5, p. 707) ----------
export interface TransicaoTG { id: string; de: number; ate: number; antes: string; depois: string; perde: string }
export const TRANSICOES: TransicaoTG[] = dados.termograma_oxalato.transicoes;
export const T_FINAL_PATAMAR = dados.termograma_oxalato.patamar_final_ate_c;
export const DOMINIO_C = dados.termograma_oxalato.domino_c as [number, number];

const MM_INICIAL = () => massaMolarDe('CaC2O4.H2O');
/** Fração da massa inicial para cada espécie do degrau (estequiometria, não leitura de gráfico). */
export const fracaoDaEspecie = (id: string): number => massaMolarDe(id) / MM_INICIAL();

/** Perda estequiométrica de cada gás, como fração da massa inicial do mono-hidrato. */
export function perdasEstequiometricas() {
  return TRANSICOES.map((t) => ({ id: t.id, gas: t.perde, fracao: fracaoDaEspecie(t.perde), antes: t.antes, depois: t.depois, de: t.de, ate: t.ate }));
}

export interface EstadoTG { especieDominante: string; fracaoMassaRestante: number; emTransicao: boolean; transicaoId: string | null }
/** Massa restante e espécie dominante na temperatura T. Entre os degraus a curva é interpolada com um S suave (desenho). */
export function perdaMassaOxalatoCalcio(tempC: number): EstadoTG {
  let especie = 'CaC2O4.H2O';
  for (const t of TRANSICOES) {
    const antes = fracaoDaEspecie(t.antes);
    const depois = fracaoDaEspecie(t.depois);
    if (tempC <= t.de) return { especieDominante: especie, fracaoMassaRestante: antes, emTransicao: false, transicaoId: null };
    if (tempC < t.ate) {
      const u = (tempC - t.de) / (t.ate - t.de);
      const s = u * u * (3 - 2 * u); // suavização (só desenho)
      return { especieDominante: u < 0.5 ? t.antes : t.depois, fracaoMassaRestante: antes + (depois - antes) * s, emTransicao: true, transicaoId: t.id };
    }
    especie = t.depois;
  }
  return { especieDominante: especie, fracaoMassaRestante: fracaoDaEspecie(especie), emTransicao: false, transicaoId: null };
}

/** Patamares (faixas estáveis) para o gráfico e para escolher a forma de pesagem. */
export function patamares(): { especie: string; de: number; ate: number }[] {
  const out: { especie: string; de: number; ate: number }[] = [];
  let ini = DOMINIO_C[0];
  let esp = 'CaC2O4.H2O';
  for (const t of TRANSICOES) {
    out.push({ especie: esp, de: ini, ate: t.de });
    ini = t.ate;
    esp = t.depois;
  }
  out.push({ especie: esp, de: ini, ate: T_FINAL_PATAMAR });
  return out;
}

// ---------- tabelas para as telas ----------
export const TAB_12_1 = dados.precipitacao_homogenea_tab_12_1.linhas;
export const MECANISMOS = dados.coprecipitacao.mecanismos;
export const BALANCA = dados.balanca;
