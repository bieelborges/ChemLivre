// Modelo puro do pHmetro (sem DOM): Nernst, condutividade de eletrólito forte e relaxação da leitura.
// Constantes R e F: BIPM SI 2019 (exatas). λ° iônicas a 25 °C: Moore, Físico-Química (trad. 4ª ed. americana, vol. 2, Blücher), p. 398, Tab. 10.4.

export const R = 8.314462618; // J mol⁻¹ K⁻¹
export const F = 96485.33212; // C mol⁻¹
/** λ° a diluição infinita, 25 °C, em 10⁻⁴ S m² mol⁻¹ (Moore, p. 398). */
export const LAMBDA = { H: 349.82, OH: 198.0, Na: 50.11, Cl: 76.34 } as const;

export type Modo = 'ph' | 'mv' | 'cond';
export type Solucao = {
  id: string;
  rotulo: string;
  ph: number;
  /** condutividade a 25 °C em µS/cm; null = sem fonte ([PENDENTE_FONTE]) */
  kappa: number | null;
  /** íons desenhados na lupa (contagem didática, sem escala) */
  lupa: { H: number; Na: number };
};

/** κ (µS/cm) de um eletrólito forte 1:1 de concentração c (mol/L): κ = c·(λ₊ + λ₋). 1 S/m = 10⁴ µS/cm; 1 mol/L = 10³ mol/m³. */
export const kappaForte = (c_mol_L: number, lambdaMais: number, lambdaMenos: number) =>
  c_mol_L * 1000 * (lambdaMais + lambdaMenos) * 1e-4 * 1e4;

export const SOLUCOES: Solucao[] = [
  { id: '2', rotulo: 'HCl 0,01 mol/L', ph: 2, kappa: kappaForte(0.01, LAMBDA.H, LAMBDA.Cl), lupa: { H: 10, Na: 0 } },
  { id: '4', rotulo: 'tampão pH 4', ph: 4, kappa: null, lupa: { H: 6, Na: 0 } },
  { id: '7', rotulo: 'tampão pH 7', ph: 7, kappa: null, lupa: { H: 3, Na: 0 } },
  { id: '10', rotulo: 'tampão pH 10', ph: 10, kappa: null, lupa: { H: 1, Na: 0 } },
  { id: '12', rotulo: 'NaOH 0,01 mol/L', ph: 12, kappa: kappaForte(0.01, LAMBDA.Na, LAMBDA.OH), lupa: { H: 0, Na: 6 } },
  // água ideal (sem CO₂): [H⁺] = [OH⁻] = 10⁻⁷ mol/L
  { id: 'agua', rotulo: 'água pura (ideal)', ph: 7, kappa: kappaForte(1e-7, LAMBDA.H, LAMBDA.OH), lupa: { H: 2, Na: 0 } },
];

/** Inclinação de Nernst, mV por unidade de pH: S = 2,303·R·T/F. */
export const inclinacao_mV = (tC: number) => ((Math.LN10 * R * (tC + 273.15)) / F) * 1000;
/** Tensão ideal do eletrodo: E = −S·(pH − pH_iso), em mV. */
export const tensao_mV = (ph: number, tC: number, phIso = 7) => -inclinacao_mV(tC) * (ph - phIso);

/** Leitura que a tela persegue: valor do modo escolhido (null onde não há dado). */
export const alvo = (modo: Modo, s: Solucao, tC: number): number | null =>
  modo === 'ph' ? s.ph : modo === 'mv' ? tensao_mV(s.ph, tC) : s.kappa;

/** Relaxação exponencial da leitura: v(t+dt) = alvo + (v − alvo)·e^(−dt/τ). τ é didático (sem fonte). */
export const relaxar = (v: number, alvoV: number, dt: number, tau: number) => alvoV + (v - alvoV) * Math.exp(-dt / tau);

/** Estável quando a diferença é menor que meia unidade da última casa mostrada. */
export const estavel = (v: number, alvoV: number, casas: number) => Math.abs(v - alvoV) < 0.5 * 10 ** -casas;

/** Calibração em dois pontos com um eletrodo ideal: inclinação medida / inclinação de Nernst (=100 %). */
export const inclinacaoCal = (pontos: { ph: number; mV: number }[], tC: number) => {
  if (pontos.length < 2) return null;
  const [a, b] = pontos.slice(-2);
  if (a.ph === b.ph) return null;
  return ((-(b.mV - a.mV) / (b.ph - a.ph)) / inclinacao_mV(tC)) * 100;
};
