// ============================================================
// grafico-escala.ts — as contas de EIXO do GraficoSVG (src/components/visuais/GraficoSVG.svelte).
//
// Para que serve: transformar um número do dado (ex.: 13,6 eV) numa posição na tela (ex.: 142 px), e escolher
// marcas "redondas" para o eixo (0, 5, 10, 15 em vez de 0, 4,3, 8,6...). É matemática pura, sem química e sem
// tela, por isso fica fora do componente e tem teste (grafico-escala.test.ts).
//
// Analogia: a escala é a régua do gráfico. A escala LINEAR é a régua comum (cada centímetro vale o mesmo);
// a LOGARÍTMICA é a régua das "ordens de grandeza" (de 1 a 10 ocupa o mesmo espaço que de 10 a 100), útil quando
// os valores vão de 5 a 2000 eV, como nas energias de ionização sucessivas.
// ============================================================

export type TipoDeEscala = 'linear' | 'log';

/** Uma função que leva o valor do dado à posição na tela, com o domínio e a faixa guardados. */
export interface Escala {
  (v: number): number;
  dominio: [number, number];
  faixa: [number, number];
  tipo: TipoDeEscala;
}

/**
 * Escala linear: leva [d0, d1] (valores do dado) a [f0, f1] (posições na tela).
 * Domínio de largura zero (todos os valores iguais) cai no meio da faixa, sem dividir por zero.
 */
export function escalaLinear(dominio: [number, number], faixa: [number, number]): Escala {
  const [d0, d1] = dominio;
  const [f0, f1] = faixa;
  const fn = ((v: number) => (d1 === d0 ? (f0 + f1) / 2 : f0 + ((v - d0) / (d1 - d0)) * (f1 - f0))) as Escala;
  fn.dominio = dominio;
  fn.faixa = faixa;
  fn.tipo = 'linear';
  return fn;
}

/** Escala logarítmica (base 10). Só aceita valores positivos: o logaritmo de zero ou de negativo não existe. */
export function escalaLog(dominio: [number, number], faixa: [number, number]): Escala {
  if (dominio[0] <= 0 || dominio[1] <= 0) throw new Error('Escala logarítmica: o domínio precisa ser positivo.');
  const lin = escalaLinear([Math.log10(dominio[0]), Math.log10(dominio[1])], faixa);
  const fn = ((v: number) => lin(Math.log10(v))) as Escala;
  fn.dominio = dominio;
  fn.faixa = faixa;
  fn.tipo = 'log';
  return fn;
}

/** Passo "redondo" (1, 2 ou 5 vezes uma potência de 10) para cerca de `quantas` marcas entre min e max. */
export function passoRedondo(min: number, max: number, quantas = 5): number {
  const bruto = Math.abs(max - min) / Math.max(1, quantas);
  if (bruto === 0 || !Number.isFinite(bruto)) return 1;
  const potencia = 10 ** Math.floor(Math.log10(bruto));
  const fracao = bruto / potencia;
  const fator = fracao <= 1 ? 1 : fracao <= 2 ? 2 : fracao <= 5 ? 5 : 10;
  return fator * potencia;
}

/** Corrige o "lixo" do ponto flutuante (0,1 + 0,2 = 0,30000000000000004) arredondando ao passo. */
const limpar = (v: number, passo: number) => {
  const casas = Math.max(0, -Math.floor(Math.log10(passo)) + 1);
  return Number(v.toFixed(casas));
};

/** Domínio arredondado para fora até um múltiplo do passo (o eixo começa e termina numa marca). */
export function dominioRedondo(min: number, max: number, quantas = 5): [number, number] {
  if (min === max) return [min - 1, max + 1];
  const p = passoRedondo(min, max, quantas);
  return [limpar(Math.floor(min / p) * p, p), limpar(Math.ceil(max / p) * p, p)];
}

/** Marcas lineares: múltiplos do passo redondo dentro de [min, max]. */
export function marcasLineares(min: number, max: number, quantas = 5): number[] {
  const p = passoRedondo(min, max, quantas);
  const marcas: number[] = [];
  for (let v = Math.ceil(min / p - 1e-9) * p; v <= max + p * 1e-9; v += p) marcas.push(limpar(v, p));
  return marcas;
}

/**
 * Marcas logarítmicas: as potências de 10 dentro de [min, max]. Se forem menos de 3, acrescenta 2 e 5 vezes
 * cada potência (1, 2, 5, 10, 20, 50...), para o eixo não ficar quase vazio.
 */
export function marcasLog(min: number, max: number): number[] {
  const a = Math.floor(Math.log10(min));
  const b = Math.ceil(Math.log10(max));
  const potencias: number[] = [];
  for (let k = a; k <= b; k++) potencias.push(10 ** k);
  const dentro = (v: number) => v >= min * (1 - 1e-9) && v <= max * (1 + 1e-9);
  let marcas = potencias.filter(dentro);
  if (marcas.length < 3) marcas = potencias.flatMap((p) => [p, 2 * p, 5 * p]).filter(dentro);
  return marcas.map((v) => Number(v.toPrecision(6)));
}

/** Menor e maior valor de uma lista, ignorando null e não números; null se não sobrar nenhum. */
export function extremos(valores: (number | null | undefined)[]): [number, number] | null {
  const v = valores.filter((x): x is number => typeof x === 'number' && Number.isFinite(x));
  return v.length ? [Math.min(...v), Math.max(...v)] : null;
}
