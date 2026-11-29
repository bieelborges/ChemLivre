// formula-unicode.ts — escreve uma fórmula como texto simples com subscritos e carga em sobrescrito.
// Para que serve: nas listas e rótulos dos componentes (sem KaTeX, para não pesar no navegador):
// "H2O" -> "H₂O" e "[B12H12]2-" -> "[B₁₂H₁₂]²⁻" (o número depois do colchete é a CARGA, não um subscrito).
const SUB = '₀₁₂₃₄₅₆₇₈₉';
const SUP = '⁰¹²³⁴⁵⁶⁷⁸⁹';

export function formulaUnicode(formula: string): string {
  const carga = /(\])(\d*)([+\-−])$/.exec(formula);
  const corpo = carga ? formula.slice(0, carga.index + 1) : formula;
  const sub = corpo.replace(/\d/g, (d) => SUB[Number(d)]);
  if (!carga) return sub;
  const num = carga[2].replace(/\d/g, (d) => SUP[Number(d)]);
  return sub + num + (carga[3] === '+' ? '⁺' : '⁻');
}
