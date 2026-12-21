// estrutura-svg.ts — desenha uma estrutura (SMILES) em SVG no build, com o ReShiki (MIT/Apache-2.0).
// O WASM (~18 MB) roda só no Node durante o build; o aluno recebe apenas o SVG.
import { readFileSync } from 'node:fs';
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

/** SVG da estrutura (tinta em currentColor) e o tamanho do viewBox, que tem a mesma escala de ligação em todas. */
export async function estruturaSvg(smiles: string) {
  const salvo = cache.get(smiles);
  if (salvo) return salvo;
  await iniciar();
  const mol = await convert(smiles, 'smiles', 'mol');
  const svg = (await renderSvg(mol, 'mol'))
    .replace(/#000000/gi, 'currentColor')
    .replace(/#ffffff/gi, 'var(--superficie, #fff)')
    .replace(/<svg([^>]*?)\swidth="[^"]*"\sheight="[^"]*"/, '<svg$1');
  const [, , largura, altura] = (svg.match(/viewBox="([^"]+)"/)?.[1] ?? '0 0 80 60').split(/\s+/).map(Number);
  const r = { svg, largura, altura };
  cache.set(smiles, r);
  return r;
}
