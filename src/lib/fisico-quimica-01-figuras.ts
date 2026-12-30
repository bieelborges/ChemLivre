// Contas das figuras do módulo Gases reais (o modelo está em fisico-quimica-01-gases-reais.ts).
import { ATM, N_A, R, constantesCriticasVdw, maxwellVdw, pressaoVanDerWaals, raioDeB, volumeMolarVanDerWaals, type Gas } from './fisico-quimica-01-gases-reais';

/** Pressão (atm) de 1 mol em V (dm³) a T, e o volume (dm³) que o gás ideal teria nela. */
export function prensa(g: Gas, V: number, T: number) { const p = pressaoVanDerWaals(V / 1000, T, g.a, g.b); return { p: p / ATM, Vi: ((R * T) / p) * 1000, Z: (p * V) / 1000 / (R * T) }; }
/** Z repartido: 1 + empurrão (volume próprio) − puxão (atração), a p (atm). */
export function caboDeGuerra(g: Gas, p: number, T: number) { const V = volumeMolarVanDerWaals(p * ATM, T, g.a, g.b).faseVapor, empurra = g.b / (V - g.b), puxa = g.a / (R * T * V); return { empurra, puxa, Z: 1 + empurra - puxa }; }
/** Distância média entre vizinhos (nm) = (V/N_A)^(1/3), e o diâmetro (nm) tirado de b. */
export function vizinhanca(g: Gas, p: number, T: number) { const V = volumeMolarVanDerWaals(p * ATM, T, g.a, g.b).faseVapor; return { d: Math.cbrt(V / N_A) * 1e9, diam: 2 * raioDeB(g.b) * 1e9 }; }
/** Cilindro com 1 mol em V (dm³) a T: pressão (atm) e quanto é líquido (dm³) dentro do patamar. */
export function cilindro(g: Gas, V: number, T: number) {
  const m = maxwellVdw(T, g.a, g.b), Vm = V / 1000;
  if (m && Vm > m.Vliquido && Vm < m.Vvapor) { const x = (m.Vvapor - Vm) / (m.Vvapor - m.Vliquido); return { p: m.p / ATM, liquido: x * m.Vliquido * 1000, fase: 'dois' as const, x }; }
  const p = pressaoVanDerWaals(Vm, T, g.a, g.b) / ATM;
  return m && Vm <= m.Vliquido ? { p, liquido: V, fase: 'liquido' as const, x: 1 } : { p, liquido: 0, fase: m ? ('vapor' as const) : ('fluido' as const), x: 0 };
}
/** Fatores que levam a folha de um gás à de outro: Vc/Vc e pc/pc do modelo. */
export function fatores(de: Gas, para: Gas) { const a = constantesCriticasVdw(de.a, de.b), b = constantesCriticasVdw(para.a, para.b); return { x: b.Vc / a.Vc, y: b.pc / a.pc, t: b.Tc / a.Tc }; }
