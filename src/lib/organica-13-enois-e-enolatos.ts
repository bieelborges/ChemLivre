// Modelo puro do módulo 13 de Orgânica: ácido × base, halogenação alfa e sínteses malônica e acetoacética.
import dados from '../data/organica-13-enois-e-enolatos.json';
export { dados };
/** O que uma base faz com um C–H: tudo, traço ou nada (pela diferença de pKa). */
export function arranca(pKa: number, pKb: number): 'tudo' | 'traco' | 'nada' { const d = pKb - pKa; return d >= 2 ? 'tudo' : d >= -5 ? 'traco' : 'nada'; }
/** Halogenação em ácido: v = k[cetona][H⁺]; o halogênio não entra. Tempo relativo para consumir a cetona. */
export const tempoHalogenacao = (acido: number, _halogenio: number) => 1 / acido;
export type Ester = 'malonato' | 'acetoacetato';
const ACIDOS = ['', 'ácido propanoico', 'ácido butanoico', 'ácido pentanoico', 'ácido hexanoico', 'ácido heptanoico'];
const CETONAS = ['', '2-butanona', '2-pentanona', '2-hexanona', '2-heptanona', '2-octanona'];
/** Produto de R–Br (n carbonos em linha) + éster, depois de hidrolisar e perder CO₂. */
export const produto = (e: Ester, n: number) => ({ nome: (e === 'malonato' ? ACIDOS : CETONAS)[n], carbonos: n + (e === 'malonato' ? 2 : 3), carbonila: n + 1 });
export const PEDIDOS = ['ácido hexanoico', '2-pentanona', 'ácido heptanoico'];
/** Teste do iodofórmio: exige CH₃ ao lado da carbonila. */
export const TUBOS = [
  { id: 'butanona', f: ['CH₃', 'C₂H₅'], ok: true },
  { id: '3-pentanona', f: ['C₂H₅', 'C₂H₅'], ok: false },
  { id: 'acetofenona', f: ['C₆H₅', 'CH₃'], ok: true },
];
