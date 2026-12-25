// Lógica pura (sem THREE/DOM) de béquer, bureta e pHmetro das cenas de titulação. Testável em node.

/** Texto do visor do pHmetro: "pH 7,12"; sem leitura, "pH –.––". */
export function formatarPh(pH: number | null): string {
  return pH === null || !Number.isFinite(pH) ? 'pH –,––' : `pH ${pH.toFixed(2).replace('.', ',').replace('-', '−')}`;
}

/**
 * Vazão da bureta pela abertura da torneira (0 = fechada, 1 = toda aberta).
 * Abaixo de `limiteJorro` a amônia pinga (1 a 10 gotas/s, 0,05 mL cada); acima, escorre em jato (0,5 a 3 mL/s).
 */
export function fluxoBureta(abertura: number, limiteJorro = 0.6, mLporGota = 0.05) {
  const a = Math.min(1, Math.max(0, abertura));
  if (a < 0.04) return { gotasPorSeg: 0, mLporSeg: 0, jorro: false };
  if (a < limiteJorro) {
    const g = 1 + (9 * (a - 0.04)) / (limiteJorro - 0.04);
    return { gotasPorSeg: g, mLporSeg: g * mLporGota, jorro: false };
  }
  return { gotasPorSeg: 0, mLporSeg: 0.5 + ((a - limiteJorro) / (1 - limiteJorro)) * 2.5, jorro: true };
}

/** Altura do líquido (cm) num béquer cilíndrico de raio interno r (cm) com V mL. */
export const alturaNoBequer = (V_mL: number, rInterno_cm: number) => V_mL / (Math.PI * rInterno_cm * rInterno_cm);

/** Número de partículas de precipitado a desenhar para uma fração de Al já complexado (0 a 1). */
export const particulasPrecipitado = (fracao: number, max = 260) => Math.round(Math.min(1, Math.max(0, fracao)) * max);

/** Cor e opacidade do líquido do béquer: solução límpida → suspensão leitosa com o complexo. */
export function corDoLiquido(fracao: number): { hex: string; opacidade: number } {
  const f = Math.min(1, Math.max(0, fracao));
  // límpido azulado → branco-amarelado leitoso
  const mix = (a: number, b: number) => Math.round(a + (b - a) * f);
  const hex = '#' + [mix(0xdd, 0xf4), mix(0xea, 0xee), mix(0xf8, 0xd2)].map((v) => v.toString(16).padStart(2, '0')).join('');
  return { hex, opacidade: 0.4 + 0.45 * f };
}
