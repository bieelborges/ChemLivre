// ============================================================
// al-acac-equilibrio.ts — equilíbrio ácido-base do Hacac e formação do complexo neutro.
//   Hacac ⇌ H⁺ + acac⁻           (Ka)
//   Al³⁺ + 3 acac⁻ ⇌ [Al(acac)3]  (β3)
// Modelo de duas espécies de Al (Al³⁺ livre e ML3): ignora hidrólise do Al³⁺,
// Al(OH)3 e complexos ML e ML2. Serve para a tendência (pH sobe → complexo se forma).
// Constantes: sem fonte conferida; os valores usados vêm do bloco `simulacao` do JSON (didáticos).
// ============================================================

export interface ParamsEq {
  pKa: number;
  log_beta3: number;
  /** Al total (mol/L) e Hacac total (mol/L) na mistura */
  cAl: number;
  cL: number;
}

/** Fração do ligante total livre (Hacac + acac⁻) que está como acac⁻: α = Ka/(Ka+[H⁺]). */
export function alfaAcac(pH: number, pKa: number): number {
  return 1 / (1 + 10 ** (pKa - pH));
}

/** Fração do Al presente como [Al(acac)3] num pH fixo (bissecção; o ligante livre é descontado). */
export function fracaoComplexo(pH: number, p: ParamsEq): number {
  const beta = 10 ** p.log_beta3;
  const a = alfaAcac(pH, p.pKa);
  // f(x) = x/(1−x) − β·[L⁻]³, com [L⁻] = α·(cL − 3·x·cAl); crescente em x
  const f = (x: number) => {
    const Lfree = Math.max(0, p.cL - 3 * x * p.cAl);
    return Math.log10(Math.max(x, 1e-300) / Math.max(1 - x, 1e-300)) - (p.log_beta3 + 3 * Math.log10(Math.max(a * Lfree, 1e-300)));
  };
  void beta;
  const xMax = Math.min(1, p.cL / (3 * p.cAl)); // não há ligante para mais que isso
  let lo = 0, hi = xMax;
  for (let i = 0; i < 200; i++) {
    const m = (lo + hi) / 2;
    if (f(m) > 0) hi = m; else lo = m;
  }
  return (lo + hi) / 2;
}

export interface ParamsBase extends ParamsEq {
  /** volume inicial da mistura (mL) */
  V0_mL: number;
  /** concentração da amônia (mol/L) */
  cNH3: number;
  pKaNH4: number;
}

/**
 * pH da mistura após adicionar vBase_mL de NH3, por balanço de cargas:
 * [H⁺] + 3·[Al³⁺] + [NH4⁺] = [NO3⁻] + [acac⁻] + [OH⁻].  (NO3⁻ = 3·cAl, ficam todos em solução)
 */
export function phComBase(vBase_mL: number, p: ParamsBase): number {
  const V = (p.V0_mL + vBase_mL) / 1000; // L
  const nAl = p.cAl * (p.V0_mL / 1000);
  const nL = p.cL * (p.V0_mL / 1000);
  const nN = p.cNH3 * (vBase_mL / 1000);
  const dil: ParamsEq = { ...p, cAl: nAl / V, cL: nL / V };
  const g = (pH: number) => {
    const H = 10 ** -pH, OH = 10 ** (pH - 14);
    const x = fracaoComplexo(pH, dil);
    const Al3 = (1 - x) * dil.cAl;
    const Lfree = Math.max(0, dil.cL - 3 * x * dil.cAl);
    const acac = alfaAcac(pH, p.pKa) * Lfree;
    const NH4 = (nN / V) / (1 + 10 ** (pH - p.pKaNH4));
    return H + 3 * Al3 + NH4 - 3 * dil.cAl - acac - OH;
  };
  let lo = 0, hi = 14; // g decresce com o pH
  for (let i = 0; i < 80; i++) {
    const m = (lo + hi) / 2;
    if (g(m) > 0) lo = m; else hi = m;
  }
  return (lo + hi) / 2;
}

/** Pontos pH × V da adição de base (para o gráfico). */
export function curvaBase(p: ParamsBase, vMax_mL: number, passos: number) {
  return Array.from({ length: passos + 1 }, (_, i) => {
    const v = (vMax_mL * i) / passos;
    return { v, pH: phComBase(v, p) };
  });
}

/** Volume do salto: ponto médio do maior degrau de pH entre pontos vizinhos. */
export function volumeDoSalto(pontos: { v: number; pH: number }[]): number {
  if (pontos.length < 2) throw new RangeError('Precisa de pelo menos 2 pontos.');
  let melhor = 0, dMax = -Infinity;
  for (let i = 1; i < pontos.length; i++) {
    const d = (pontos[i].pH - pontos[i - 1].pH) / (pontos[i].v - pontos[i - 1].v);
    if (d > dMax) { dMax = d; melhor = i; }
  }
  return (pontos[melhor].v + pontos[melhor - 1].v) / 2;
}

/** Menor pH (0–14) em que a fração de [Al(acac)3] atinge `alvo` (ex.: 0,99); a fração cresce com o pH. */
export function phParaFracao(alvo: number, p: ParamsEq): number {
  let lo = 0, hi = 14;
  if (fracaoComplexo(hi, p) < alvo) return Infinity; // o ligante não basta
  for (let i = 0; i < 60; i++) {
    const m = (lo + hi) / 2;
    if (fracaoComplexo(m, p) >= alvo) hi = m; else lo = m;
  }
  return hi;
}
