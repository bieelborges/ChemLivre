// formato.ts — números em pt-BR para as bancadas (telas, motores e cenas).

/** 1234.5 → "1234,5" (vírgula decimal e sinal de menos tipográfico) */
export const fmt = (x: number, casas: number) => x.toFixed(casas).replace('.', ',').replace('-', '−');
/** o mesmo para dentro de fórmulas KaTeX ({,} evita o espaço depois da vírgula) */
export const tex = (x: number, casas: number) => x.toFixed(casas).replace('.', '{,}');
