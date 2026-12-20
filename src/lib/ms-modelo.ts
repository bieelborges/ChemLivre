// Modelo puro do espectrômetro de massas (sem DOM): fórmulas de íons, perdas neutras e picos isotópicos.
// Abundâncias isotópicas: Skoog, Princípios de Análise Instrumental, 5ª ed., Tab. 20-3 (p. 451), em átomos do isótopo pesado por 100 do mais abundante.
// Massas nominais do isótopo mais abundante (³⁵Cl e ⁷⁹Br: o pico M é o do isótopo mais leve).

export type Formula = Record<string, number>;

export const MASSA_NOMINAL: Record<string, number> = { H: 1, C: 12, N: 14, O: 16, Cl: 35, Br: 79 };
const ORDEM = ['C', 'H', 'N', 'O', 'Cl', 'Br'];
const SUB = '₀₁₂₃₄₅₆₇₈₉';
const sub = (n: number) => (n === 1 ? '' : String(n).split('').map((d) => SUB[Number(d)]).join(''));

export const massa = (f: Formula) => Object.entries(f).reduce((s, [el, n]) => s + MASSA_NOMINAL[el] * n, 0);

/** "C₇H₇" (sem carga). */
export const texto = (f: Formula) => ORDEM.filter((el) => f[el]).map((el) => el + sub(f[el])).join('');
export const textoIon = (f: Formula, molecular = false) => `${texto(f)}${molecular ? '⁺•' : '⁺'}`;

/** Fragmento neutro perdido: M − íon, elemento a elemento; null se algum elemento ficar negativo. */
export function perda(M: Formula, ion: Formula): Formula | null {
  const r: Formula = {};
  for (const el of new Set([...Object.keys(M), ...Object.keys(ion)])) {
    const n = (M[el] ?? 0) - (ion[el] ?? 0);
    if (n < 0) return null;
    if (n > 0) r[el] = n;
  }
  return r;
}

/** Abundância de isótopos pesados por 100 do mais abundante (Skoog Tab. 20-3): contribui ao M+1 (¹³C, ²H, ¹⁵N, ¹⁷O) e ao M+2 (³⁷Cl, ⁸¹Br). */
const A1: Record<string, number> = { C: 1.08, H: 0.015, N: 0.37, O: 0.04 };
const A2: Record<string, number> = { Cl: 32.5, Br: 98.0 };

/** M+1 e M+2 esperados, em % do pico M (aproximação linear de um átomo pesado por vez, como no Exemplo 20-5 do livro). */
export function isotopicos(M: Formula) {
  const m1 = Object.entries(M).reduce((s, [el, n]) => s + (A1[el] ?? 0) * n, 0);
  const m2 = Object.entries(M).reduce((s, [el, n]) => s + (A2[el] ?? 0) * n, 0);
  return { m1, m2 };
}

export type Pico = { mz: number; rel: number; tipo: 'M' | 'M+1' | 'M+2' | 'fragmento'; ion?: Formula; radical?: boolean };
export type Composto = { id: string; nome: string; formula: Formula; M: number; picos: Pico[] };

/** Pico que passa pelo quadrupolo sintonizado em `mz` (resolução unitária: |Δ| ≤ janela). */
export const passa = (c: Composto, mz: number, janela = 0.5) => c.picos.find((p) => Math.abs(p.mz - mz) <= janela);

/** Explicação em palavras do pico: o que ele é e o que se perdeu. */
export function descrever(c: Composto, p: Pico): string {
  const rel = `${p.rel.toLocaleString('pt-BR', { maximumFractionDigits: 1 })} %`;
  if (p.tipo === 'M') return `m/z ${p.mz} (${rel}): íon molecular ${textoIon(c.formula, true)}, a molécula ${texto(c.formula)} sem um elétron.`;
  if (p.tipo === 'M+1' || p.tipo === 'M+2') {
    const iso = isotopicos(c.formula);
    const pM = c.picos.find((q) => q.tipo === 'M')!;
    const obs = (p.rel / pM.rel) * 100;
    const esp = p.tipo === 'M+1' ? iso.m1 : iso.m2;
    const causa = p.tipo === 'M+1' ? 'moléculas com um átomo de ¹³C (ou outro isótopo pesado)' : c.formula.Br ? 'moléculas com ⁸¹Br no lugar de ⁷⁹Br' : 'moléculas com ³⁷Cl no lugar de ³⁵Cl';
    return `m/z ${p.mz} (${rel}): pico ${p.tipo}, de ${causa}. Observado: ${obs.toLocaleString('pt-BR', { maximumFractionDigits: 1 })} % do pico M; esperado pela abundância natural (Skoog Tab. 20-3): ${esp.toLocaleString('pt-BR', { maximumFractionDigits: 1 })} %.`;
  }
  if (!p.ion) return `m/z ${p.mz} (${rel}): fragmento sem atribuição nesta página; diferença para M⁺•: ${c.M - p.mz} u.`;
  const l = perda(c.formula, p.ion);
  // íon de elétrons pares (sem •) formado de M⁺• perde um radical; íon radicalar perde uma molécula neutra
  const quem = l ? `${texto(l)}${p.radical ? '' : '•'} (${massa(l)} u)` : `${c.M - p.mz} u`;
  return `m/z ${p.mz} (${rel}): fragmento ${textoIon(p.ion, p.radical)}. Em relação a M⁺•, perdeu ${quem}.`;
}
