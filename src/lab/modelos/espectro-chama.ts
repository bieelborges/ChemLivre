// ============================================================
// espectro-chama.ts — modelo puro do teste de chama: o que a chama emite, o que o vidro deixa passar e a cor que o olho vê.
// Emissão = linhas atômicas finas + faixas de moléculas (MOH e MCl). Cor = soma com as funções CIE 1931.
// Números e fontes: src/data/lab/teste-de-chama.json.
// ============================================================
import d from '../../data/lab/teste-de-chama.json';
import { hex } from './cor';

export type IdElemento = 'li' | 'na' | 'k' | 'ca' | 'sr' | 'ba' | 'cu';
export type IdAmostra = IdElemento | 'A' | 'B' | 'M';
/** quanto de cada elemento está na chama (1 = uma gota da solução padrão) */
export type Mistura = Partial<Record<IdElemento, number>>;
export interface Pico { nm: number; I: number; tipo: 'linha' | 'faixa' }
export interface Elemento { id: IdElemento; simbolo: string; sal: string; nome: string; cor_nome: string; cor_vidro: string | null; linhas: { nm: number; intensidade: number }[]; faixas: { especie: string; picos: number[][] }[]; fonte: string }

const S = d.simulacao;
export const ELEMENTOS = d.elementos.itens as Elemento[];
export const elemento = (id: IdElemento) => ELEMENTOS.find((e) => e.id === id)!;
export const COMPOSICAO: Record<'A' | 'B' | 'M', Mistura> = { A: { li: 1 }, B: { sr: 1 }, M: { k: 1, na: S.sodio_na_mistura } };
export const composicao = (a: IdAmostra): Mistura => (a === 'A' || a === 'B' || a === 'M' ? COMPOSICAO[a] : { [a]: 1 });

export function energiaFoton(nm: number) {
  const { h_J_s, c_m_s, e_C } = d.constantes, J = (h_J_s * c_m_s) / (nm * 1e-9);
  return { J, eV: J / e_C };
}

/** valor numa tabela [x, y…] por interpolação linear, parado nas pontas */
function ler(t: number[][], x: number, k: number) {
  if (x <= t[0][0]) return t[0][k];
  for (let i = 1; i < t.length; i++) if (x <= t[i][0]) return t[i - 1][k] + ((x - t[i - 1][0]) / (t[i][0] - t[i - 1][0])) * (t[i][k] - t[i - 1][k]);
  return t[t.length - 1][k];
}
/** Beer–Lambert: tira a perda por reflexão, multiplica a absorção e devolve a reflexão */
export function transmitancia(nm: number) {
  const v = d.vidro_cobalto, r = v.perda_reflexao;
  return r * Math.min(1, ler(v.curva, nm, 1) / r) ** v.vezes;
}

/** picos de uma mistura: linhas do átomo e faixas das moléculas, com a parte de MCl declarada no JSON */
export function picos(m: Mistura): Pico[] {
  return (Object.entries(m) as [IdElemento, number][]).flatMap(([id, q]) => {
    const e = elemento(id), cl = (S.fracao_MCl as Partial<Record<IdElemento, number>>)[id] ?? 0;
    return [
      ...e.linhas.map((l): Pico => ({ nm: l.nm, I: q * l.intensidade, tipo: 'linha' })),
      ...e.faixas.flatMap((f) => f.picos.map(([nm, i]): Pico => ({ nm, I: q * i * (f.especie.endsWith('Cl') ? cl : 1 - cl), tipo: 'faixa' }))),
    ];
  });
}
type XYZ = [number, number, number];
/** cada pico pesa pela sua área: a largura é a mesma dentro de cada tipo */
function xyz(ps: Pico[], vidro: boolean): XYZ {
  const s: XYZ = [0, 0, 0];
  for (const p of ps) {
    const a = p.I * (vidro ? transmitancia(p.nm) : 1) * (p.tipo === 'faixa' ? S.largura_faixa_nm / S.largura_linha_nm : 1);
    for (let k = 0; k < 3; k++) s[k] += a * ler(d.olho.curva, p.nm, k + 1);
  }
  return s;
}
/** coordenadas (x, y) da CIE, para comparar com a tabela 3 do artigo */
export function cromaticidade(ps: Pico[]): [number, number] { const [X, Y, Z] = xyz(ps, false), t = X + Y + Z; return [X / t, Y / t]; }

function rgb([X, Y, Z]: XYZ): string {
  const l = [3.2406 * X - 1.5372 * Y - 0.4986 * Z, -0.9689 * X + 1.8758 * Y + 0.0415 * Z, 0.0557 * X - 0.204 * Y + 1.057 * Z];
  const c = l.map((v) => v - Math.min(0, ...l)), m = Math.max(...c, 1e-12);
  return hex(c.map((v) => { const u = v / m; return Math.round(255 * (u <= 0.0031308 ? 12.92 * u : 1.055 * u ** (1 / 2.4) - 0.055)); }) as XYZ);
}
/** a chama azul do bico: um azul fraco, que só aparece quando o metal quase não brilha para o olho */
const AZUL: Pico = { nm: S.azul_nm, I: S.azul_da_chama, tipo: 'linha' };

export interface Vista { cor: string; /** 0 a 1: quanto o metal domina o que o olho vê */ forca: number }
export function chama(m: Mistura, vidro = false): Vista {
  const sal = xyz(picos(m), vidro), base = xyz([AZUL], vidro), soma = (v: XYZ) => v[0] + v[1] + v[2];
  return { cor: rgb([sal[0] + base[0], sal[1] + base[1], sal[2] + base[2]]), forca: soma(sal) / (soma(sal) + soma(base)) };
}
export const chamaAzul = (ar: number) => ar >= S.ar_azul;
/** o que ainda se nota no fio: abaixo do limite, o resto não aparece nem na cor nem no espectro */
export const notavel = (m: Mistura): Mistura => Object.fromEntries((Object.entries(m) as [IdElemento, number][]).filter(([id, q]) => q > (id === 'na' ? S.limite_sodio : S.limite_outros))) as Mistura;
export const suja = (m: Mistura) => Object.keys(notavel(m)).length > 0;
export const somar = (a: Mistura, b: Mistura): Mistura => { const r = { ...a }; for (const [k, q] of Object.entries(b) as [IdElemento, number][]) r[k] = (r[k] ?? 0) + q; return r; };
export const limpar = (m: Mistura): Mistura => Object.fromEntries(Object.entries(m).map(([k, q]) => [k, q! * S.resto_por_limpeza])) as Mistura;
