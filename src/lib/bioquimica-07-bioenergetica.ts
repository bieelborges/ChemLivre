// Modelo puro do módulo 7 de Bioquímica: energia livre real, acoplamento, transferência de fosforila e queda de elétrons.
import dados from '../data/bioquimica-07-bioenergetica.json';
export { dados };
const { R, F } = dados.constantes;
/** Constante de equilíbrio a partir de ΔG′° (kJ/mol). */
export const constante = (dG0: number, T = 298) => Math.exp((-dG0 * 1000) / (R * T));
/** ΔG = ΔG′° + RT ln Q, em kJ/mol. */
export const real = (dG0: number, Q: number, T = 298) => dG0 + (R * T * Math.log(Q)) / 1000;
/** Q da hidrólise do ATP com concentrações em mmol/L. */
export const razaoATP = (atp: number, adp: number, pi: number) => ((adp / 1000) * (pi / 1000)) / (atp / 1000);
const G = (id: string) => dados.fosfatos.itens.find((f) => f.id === id)!.dG;
/** ΔG′° de passar a fosforila do doador ao aceptor (kJ/mol). */
export const passar = (doador: string, aceptor: string) => G(doador) - G(aceptor);
/** ΔG′° = −nFΔE′°, em kJ/mol, com os elétrons indo de `de` para `para` (volts). */
export const queda = (de: number, para: number, n = 2) => (-n * F * (para - de)) / 1000;
/** Absorbância em 340 nm de NADH (mmol/L) em 1 cm. */
export const abs340 = (mM: number) => (dados.nadh.epsilon340 * mM) / 1000;
/** Energia (kJ/mol) para trazer o fosfato até o ADP: cresce como 1/r (0 = longe, 1 = encostado) até 30,5. */
export const repulsao = (p: number) => { const r = 1 + 4 * (1 - p); return (30.5 * (1 / r - 0.2)) / 0.8; };
