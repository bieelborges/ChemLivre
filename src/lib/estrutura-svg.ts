// estrutura-svg.ts — desenha uma estrutura (SMILES) em SVG no build, com o ReShiki (MIT/Apache-2.0).
// O WASM (~18 MB) roda só no Node; o aluno recebe apenas o SVG.
// Imagens prontas: `npm run estruturas` grava cada SVG em imagens_terceiros/estruturas/<hash>.svg (lista em indice.json);
// o build lê o arquivo e só chama o ReShiki para o que ainda não foi gerado.
import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { convert, init, renderSvg } from '@ameyanagi/reshiki-headless';

let pronto: Promise<unknown> | null = null;
const cache = new Map<string, { svg: string; largura: number; altura: number }>();

function iniciar() {
  if (!pronto) {
    const wasm = join(process.cwd(), 'node_modules/@ameyanagi/reshiki-headless/dist/wasm/reshiki_web_bg.wasm');
    pronto = init(readFileSync(wasm));
  }
  return pronto;
}

export const PASTA_ESTRUTURAS = join(process.cwd(), 'imagens_terceiros/estruturas');
export const arquivoDaEstrutura = (smiles: string) => join(PASTA_ESTRUTURAS, `${createHash('sha1').update(smiles).digest('hex').slice(0, 10)}.svg`);
const medir = (svg: string) => {
  const [, , largura, altura] = (svg.match(/viewBox="([^"]+)"/)?.[1] ?? '0 0 80 60').split(/\s+/).map(Number);
  return { svg, largura, altura };
};

/** SVG da estrutura (tinta em currentColor) e o tamanho do viewBox, que tem a mesma escala de ligação em todas. */
export async function estruturaSvg(smiles: string) {
  const salvo = cache.get(smiles);
  if (salvo) return salvo;
  const arq = arquivoDaEstrutura(smiles);
  if (existsSync(arq)) { const r = medir(readFileSync(arq, 'utf8')); cache.set(smiles, r); return r; }
  return gerarEstruturaSvg(smiles);
}

/** Desenha com o ReShiki (ignora os arquivos prontos). */
export async function gerarEstruturaSvg(smiles: string) {
  await iniciar();
  const mol = await convert(smiles, 'smiles', 'mol');
  const svg = (await renderSvg(mol, 'mol'))
    .replace(/#000000/gi, 'currentColor')
    .replace(/#ffffff/gi, 'var(--superficie, #fff)')
    .replace(/<svg([^>]*?)\swidth="[^"]*"\sheight="[^"]*"/, '<svg$1');
  const r = medir(svg);
  cache.set(smiles, r);
  return r;
}
