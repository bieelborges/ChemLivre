// rotulos.ts — nomes e cores dos elementos de simetria NA TELA (sem química nova: só lê o modelo).
import desenho from '../../data/elementos-desenho.json';
import { centro, ligacoesPorDistancia, type Molecula, type Operacao, type Vec } from '../../lib/simetria';
import { nomeDoLivro } from '../../lib/simetria-visual';

/** Plano que coincide com um plano de coordenadas ganha o nome dele: σv(xz), como na tabela C2v (p. 626). */
export function planoCoord(n?: Vec): string {
  if (!n) return '';
  const k = n.findIndex((c) => Math.abs(Math.abs(c) - 1) < 1e-6);
  return k < 0 ? '' : `(${['yz', 'xz', 'xy'][k]})`;
}
/** Nome do elemento como o livro escreve (C3, σv(xz), σd, C2′, S4, i). */
export function nomeNaTela(m: Molecula, op: Operacao): string {
  const base = op.tipo === 'E' ? 'E' : nomeDoLivro(m, op);
  return base + (op.tipo === 'sigma' && !op.infinito ? planoCoord(op.normal) : '');
}

/**
 * Cor de cada TIPO de elemento, a mesma em todas as cenas (tokens da marca, contraste nos dois temas):
 * σh laranja, σv azul, σd verde, i roxo, eixos no azul de destaque; S em rosa (o plano tracejado do Sn).
 */
export function corDoElemento(nome: string, op: Operacao): string | undefined {
  if (op.tipo === 'sigma') return nome.startsWith('σh') ? '--elementos' : nome.startsWith('σd') ? '--acidos' : nome.startsWith('σv') ? '--destaque-texto' : '--redox';
  if (op.tipo === 'i') return '--redox';
  if (op.tipo === 'Sn') return '--coordenacao';
  return undefined;
}

// ---------- geometria comum a todas as figuras ----------
const raioEl = (el: string) => (desenho.elementos[el as keyof typeof desenho.elementos] ?? desenho.elementos.Cl).raio_pm / 100;
/** Centro, raio da cena e ligações (só para o desenho). */
export function cenaDe(m: Molecula) {
  const c0 = centro(m);
  const raio = Math.max(...m.atomos.map((a) => Math.hypot(a.x - c0[0], a.y - c0[1], a.z - c0[2])));
  return { c0, raio, ligacoes: ligacoesPorDistancia(m, raioEl) };
}
export const posicoesDe = (m: Molecula): Vec[] => m.atomos.map((a) => [a.x, a.y, a.z]);
/** Formata ângulo em graus com vírgula: 120°, 72°, 51,4°. */
export const grau = (x: number) => `${Number(x.toFixed(1)).toString().replace('.', ',')}°`;
