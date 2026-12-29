// Modelo puro do módulo 10 de Orgânica: adição nucleofílica à carbonila.
import dados from '../data/organica-10-aldeidos-e-cetonas.json';
export { dados };
/** Ângulo Nu–C–O em graus (0 = do lado do O) e o que acontece se a peça for solta ali. */
export function chegada(ang: number): 'ok' | 'oxigenio' | 'grupos' { const a = Math.abs(ang), { angulo_com_CO: c, folga } = dados.ataque; return a < c - folga ? 'oxigenio' : a > c + folga ? 'grupos' : 'ok'; }
export const hidrato = (a: string, b: string) => { const k = [a, b].sort().join(); return dados.hidratos.itens.find((h) => [h.esq, h.dir].sort().join() === k) ?? null; };
/** Frações (0 a 1): amina livre e álcool com a saída protonada. */
export const amina = (pH: number) => 1 / (1 + 10 ** (dados.imina.pK_amina - pH));
export const saida = (pH: number) => 1 / (1 + 10 ** (pH - dados.imina.pK_saida));
/** Velocidade relativa ao máximo. */
export const vImina = (pH: number) => (amina(pH) * saida(pH)) / (amina(dados.imina.pH_max) * saida(dados.imina.pH_max));
export const alvoEnona = (id: string) => dados.enona.itens.find((r) => r.id === id)!.alvo;
/** Acetal: fração convertida quando sobram w águas (0 a 4) no frasco, com K = 1 e álcool em excesso. */
export const acetal = (w: number) => 1 / (1 + w);
