// ============================================================
// organica-02-alcanos-e-conformacao.ts — modelo puro do módulo 2 de Orgânica.
// Energia torsional do etano e do butano, equilíbrio conformacional, cadeiras do ciclo-hexano
// substituído (valores-A da Tab. 4.1 e gauche CH₃/CH₃) e contagem de isômeros.
// Dados: src/data/organica-02-alcanos-e-conformacao.json.
// ============================================================
import dados from '../data/organica-02-alcanos-e-conformacao.json';

export const R_KJ = dados.R_kJ_mol_K.valor;
const TENSAO_1_3: Record<string, number | string> = dados.tensao_1_3_diaxial_kJ_mol;
export const GAUCHE_CH3_CH3 = dados.gauche_CH3_CH3_kJ_mol;

const rad = (g: number) => (g * Math.PI) / 180;

/** Etano: modelo simples de três barreiras, E = (B/2)(1 + cos 3θ); θ = 0° é eclipsada. */
export function energiaPotencialEtano(diedroGraus: number): number {
  const B = dados.etano.barreira_kJ_mol;
  return (B / 2) * (1 + Math.cos(3 * rad(diedroGraus)));
}

// Butano: série de cossenos E(θ) = a0 + a1 cosθ + a2 cos2θ + a3 cos3θ, resolvida para passar
// exatamente pelos quatro pontos críticos (0°, 60°, 120°, 180°). Entre eles é interpolação.
function ajustarButano(): number[] {
  const pts = dados.butano_pontos_criticos;
  const A = pts.map((p) => [0, 1, 2, 3].map((j) => Math.cos(j * rad(p.diedro_graus))));
  const b = pts.map((p) => p.energia_kJ_mol);
  const n = 4;
  for (let i = 0; i < n; i++) {
    let m = i;
    for (let r = i + 1; r < n; r++) if (Math.abs(A[r][i]) > Math.abs(A[m][i])) m = r;
    [A[i], A[m]] = [A[m], A[i]];
    [b[i], b[m]] = [b[m], b[i]];
    for (let r = i + 1; r < n; r++) {
      const f = A[r][i] / A[i][i];
      for (let c = i; c < n; c++) A[r][c] -= f * A[i][c];
      b[r] -= f * b[i];
    }
  }
  const x = new Array(n).fill(0);
  for (let i = n - 1; i >= 0; i--) {
    let s = b[i];
    for (let c = i + 1; c < n; c++) s -= A[i][c] * x[c];
    x[i] = s / A[i][i];
  }
  return x;
}
const COEF_BUTANO = ajustarButano();

/** Butano, ligação C2–C3; θ = ângulo diedro entre os dois CH₃ (0° eclipsada, 180° anti). Em kJ/mol. */
export function energiaPotencialButano(diedroGraus: number): number {
  return COEF_BUTANO.reduce((s, c, j) => s + c * Math.cos(j * rad(diedroGraus)), 0);
}

export type NomeConformacao = 'anti' | 'gauche' | 'eclipsada CH₃/H' | 'eclipsada CH₃/CH₃' | 'intermediária';

/** Nome da conformação mais próxima (tolerância de 7,5°) do butano. */
export function nomeConformacaoButano(diedroGraus: number): NomeConformacao {
  const d = ((diedroGraus % 360) + 360) % 360;
  const perto = (alvo: number) => Math.min(Math.abs(d - alvo), 360 - Math.abs(d - alvo)) <= 7.5;
  if (perto(180)) return 'anti';
  if (perto(60) || perto(300)) return 'gauche';
  if (perto(0)) return 'eclipsada CH₃/CH₃';
  if (perto(120) || perto(240)) return 'eclipsada CH₃/H';
  return 'intermediária';
}

/** ΔE = −RT ln K, com K = [mais estável]/[menos estável]. */
export function equilibrioConformacional(deltaE_kJmol: number, temperaturaK = 298.15) {
  const dE = Math.abs(deltaE_kJmol);
  const kEq = Math.exp(dE / (R_KJ * temperaturaK));
  const fracaoMaisEstavelPct = (100 * kEq) / (1 + kEq);
  return { kEq, fracaoMaisEstavelPct, fracaoMenosEstavelPct: 100 - fracaoMaisEstavelPct };
}

// ---------- ciclo-hexano ----------
export interface Substituinte { carbono: 1 | 2 | 3 | 4 | 5 | 6; face: 'acima' | 'abaixo'; grupo: string }
export type Posicao = 'axial' | 'equatorial';
export interface Cadeira {
  posicoes: { carbono: number; grupo: string; posicao: Posicao }[];
  energia_kJmol: number;
}

/** Custo do grupo axial (valor-A) = 2 × tensão 1,3-diaxial Y↔H da Tab. 4.1. */
export function valorA(grupo: string): number {
  const v = TENSAO_1_3[grupo];
  if (typeof v !== 'number') throw new Error(`grupo sem dado na Tab. 4.1: ${grupo}`);
  return 2 * v;
}

/** Na cadeira A, o carbono ímpar tem a ligação axial para cima e o par, para baixo; a cadeira B é a invertida. */
const axialEmA = (carbono: number): 'acima' | 'abaixo' => (carbono % 2 === 1 ? 'acima' : 'abaixo');

function montarCadeira(subs: Substituinte[], invertida: boolean): Cadeira {
  const posicoes = subs.map((s) => {
    const axial = (s.face === axialEmA(s.carbono)) !== invertida;
    return { carbono: s.carbono, grupo: s.grupo, posicao: (axial ? 'axial' : 'equatorial') as Posicao };
  });
  let energia = posicoes.filter((p) => p.posicao === 'axial').reduce((e, p) => e + valorA(p.grupo), 0);
  // gauche CH₃/CH₃ entre vizinhos (só este par tem valor conferido); vizinhos diaxiais ficam anti.
  for (let i = 0; i < posicoes.length; i++)
    for (let j = i + 1; j < posicoes.length; j++) {
      const a = posicoes[i], b = posicoes[j];
      const vizinhos = Math.abs(a.carbono - b.carbono) === 1 || Math.abs(a.carbono - b.carbono) === 5;
      if (vizinhos && a.grupo === 'CH3' && b.grupo === 'CH3' && !(a.posicao === 'axial' && b.posicao === 'axial')) energia += GAUCHE_CH3_CH3;
    }
  return { posicoes, energia_kJmol: Math.round(energia * 100) / 100 };
}

export function avaliarCadeirasCicloexano(subs: Substituinte[], temperaturaK = 298.15) {
  const vistos = new Set<number>();
  for (const s of subs) {
    if (vistos.has(s.carbono)) throw new Error('dois substituintes no mesmo carbono não são tratados');
    vistos.add(s.carbono);
  }
  const cadeiraA = montarCadeira(subs, false);
  const cadeiraB = montarCadeira(subs, true);
  const deltaE_kJmol = Math.round(Math.abs(cadeiraA.energia_kJmol - cadeiraB.energia_kJmol) * 100) / 100;
  const dominante: 'A' | 'B' | 'equivalentes' = deltaE_kJmol < 1e-9 ? 'equivalentes' : cadeiraA.energia_kJmol < cadeiraB.energia_kJmol ? 'A' : 'B';
  const { fracaoMaisEstavelPct } = equilibrioConformacional(deltaE_kJmol, temperaturaK);
  return { cadeiraA, cadeiraB, deltaE_kJmol, conformeroDominante: dominante, percentualDominante: fracaoMaisEstavelPct };
}

// ---------- isômeros constitucionais ----------
export function contarIsomerosConstitucionaisAlcano(nCarbonos: number): number {
  const c = dados.isomeros_alcanos.contagem;
  if (!Number.isInteger(nCarbonos) || nCarbonos < 1 || nCarbonos > c.length) throw new Error('n fora de 1–7');
  return c[nCarbonos - 1];
}

// ---------- tensão de anel ----------
/** Desvio do ângulo interno do polígono plano em relação ao tetraédrico (Baeyer), em graus. */
export const desvioAngularPlano = (anguloPlanarGraus: number) => Math.round((dados.angulo_tetraedrico_graus - anguloPlanarGraus) * 10) / 10;
