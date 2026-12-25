// Cores químicas por nome (o nome é o do JSON e aparece escrito na tela) e número em notação científica.
const CORES: Record<string, string> = {
  branco: 'branco', preto: 'preto', amarelo: 'amarelo', 'amarelo-pálido': 'amarelo-palido', verde: 'verde', rosa: 'rosa', cinza: 'cinza',
  ferro: 'ferro', 'azul-claro': 'azul-claro', 'azul-intenso': 'azul-intenso', sangue: 'sangue', marrom: 'marrom', agua: 'agua',
  lilás: 'lilas', 'vermelho-alaranjado': 'vermelho', carmesim: 'carmesim', 'verde-maçã': 'maca',
};
export const cor = (nome: string) => `var(--aq-${CORES[nome] ?? 'agua'})`;
const SOBRE = '⁰¹²³⁴⁵⁶⁷⁸⁹';
export function cientifico(x: number): string {
  let e = Math.floor(Math.log10(x));
  let m = Math.round((x / 10 ** e) * 10) / 10;
  if (m >= 10) { m = 1; e += 1; }
  const exp = String(Math.abs(e)).split('').map((d) => SOBRE[Number(d)]).join('');
  return `${m.toFixed(1).replace('.', ',')}×10${e < 0 ? '⁻' : ''}${exp}`;
}
export const semMovimento = () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
