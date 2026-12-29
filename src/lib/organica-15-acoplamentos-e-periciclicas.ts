// Modelo puro do módulo 15 de Orgânica: orbitais π de Hückel para cadeias, giro das pontas e encontro HOMO–LUMO.
import dados from '../data/organica-15-acoplamentos-e-periciclicas.json';
export { dados };
/** Coeficiente do carbono j (1..n) no orbital k (1..n) de uma cadeia conjugada de n carbonos. */
export const coef = (n: number, k: number, j: number) => Math.sqrt(2 / (n + 1)) * Math.sin((k * j * Math.PI) / (n + 1));
/** Número do orbital de fronteira ocupado mais alto; a luz sobe um elétron para o seguinte. */
export const homo = (n: number, luz = false) => n / 2 + (luz ? 1 : 0);
export const lumo = (n: number) => n / 2 + 1;
export const sinais = (n: number, k: number) => Array.from({ length: n }, (_, j) => Math.sign(Math.round(coef(n, k, j + 1) * 1e6)));
/** As duas pontas têm o mesmo sinal do mesmo lado? */
export const pontasIguais = (n: number, k: number) => { const s = sinais(n, k); return s[0] === s[n - 1]; };
/** Giros (graus): positivo = horário. Devolve se os lóbulos que se encontram têm o mesmo sinal. */
export function encontro(n: number, luz: boolean, ge: number, gd: number) {
  const iguais = pontasIguais(n, homo(n, luz));
  const e = ge > 0 ? 1 : -1, d = (gd < 0 ? 1 : -1) * (iguais ? 1 : -1); // lóbulo de cima à esquerda = +
  return { liga: e === d, giro: ge > 0 === gd > 0 ? 'con' : 'dis' };
}
/** Metila para fora, à esquerda e à direita: para cima ou para baixo depois do giro. */
export const metilas = (ge: number, gd: number) => ((ge > 0) === (gd < 0) ? 'cis' : 'trans');
/** Cicloadição face a face: HOMO de um (excitado, com luz) com LUMO do outro. */
export function face(n: number, m: number, luz: boolean) {
  const h = sinais(m, homo(m, luz)), l = sinais(n, lumo(n)), f = h[0] === l[0] ? 1 : -1;
  return { homo: h.map((x) => x * f), lumo: l, pontas: [true, h[m - 1] * f === l[n - 1]] };
}
