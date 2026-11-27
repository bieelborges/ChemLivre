// ============================================================
// sintese.ts — estequiometria da síntese (funções puras).
// Massas molares pelos pesos atômicos padrão abreviados da IUPAC/CIAAW
// (em src/data/lab/co-acac3-bancada.json), quantidade de matéria,
// reagente limitante e rendimento percentual.
// ============================================================

export type Composicao = Record<string, number>; // ex.: { Co: 1, C: 15, H: 21, O: 6 }

/** Massa molar (g/mol) somando os pesos atômicos de cada elemento. */
export function massaMolar(comp: Composicao, pesos: Record<string, number>): number {
  return Object.entries(comp).reduce((s, [el, n]) => {
    const p = pesos[el];
    if (p === undefined) throw new Error(`Sem peso atômico para ${el}`);
    return s + p * n;
  }, 0);
}

/** Quantidade de matéria (mol) = massa (g) / massa molar (g/mol). */
export const mols = (massaG: number, mm: number) => massaG / mm;

/**
 * Reagente limitante: o que dá menos produto, considerando a proporção estequiométrica.
 * reagentes: { nome, n (mol), coef (coeficiente na equação) }.
 */
export function limitante(reagentes: { nome: string; n: number; coef: number }[]) {
  return reagentes.reduce((a, b) => (b.n / b.coef < a.n / a.coef ? b : a));
}

/** Rendimento percentual = obtido / teórico × 100. */
export const rendimento = (obtidoG: number, teoricoG: number) => (100 * obtidoG) / teoricoG;
