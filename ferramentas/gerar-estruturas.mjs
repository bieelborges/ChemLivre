// gerar-estruturas.mjs — varre o site atrás de <Estrutura smiles="..." nome="..."> e grava cada desenho em
// imagens_terceiros/estruturas/<hash>.svg (ReShiki, MIT/Apache-2.0), com indice.json (hash → smiles, nome, onde é usada).
// Uso: npm run estruturas            (gera só o que falta)   ·   npm run estruturas -- --refazer   (regera tudo)
import { readdirSync, readFileSync, writeFileSync, mkdirSync, existsSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { arquivoDaEstrutura, gerarEstruturaSvg, PASTA_ESTRUTURAS } from '../src/lib/estrutura-svg.ts';

const refazer = process.argv.includes('--refazer');
const achados = new Map();
function varrer(dir) {
  for (const n of readdirSync(dir)) {
    const p = join(dir, n);
    if (statSync(p).isDirectory()) { varrer(p); continue; }
    if (!/\.(mdx|astro|svelte|md)$/.test(n) || n === 'Estrutura.astro') continue;
    const t = readFileSync(p, 'utf8');
    for (const m of t.matchAll(/<Estrutura\s[^>]*?smiles="([^"]+)"[^>]*?nome="([^"]+)"/g)) {
      const e = achados.get(m[1]) ?? { smiles: m[1], nome: m[2], usos: [] };
      e.usos.push(relative(process.cwd(), p));
      achados.set(m[1], e);
    }
  }
}
varrer('src');
mkdirSync(PASTA_ESTRUTURAS, { recursive: true });
const indice = {};
let novos = 0;
for (const e of achados.values()) {
  const arq = arquivoDaEstrutura(e.smiles);
  if (refazer || !existsSync(arq)) { writeFileSync(arq, (await gerarEstruturaSvg(e.smiles)).svg); novos++; }
  indice[arq.split('/').pop().replace('.svg', '')] = { smiles: e.smiles, nome: e.nome, usos: [...new Set(e.usos)] };
}
writeFileSync(join(PASTA_ESTRUTURAS, 'indice.json'), JSON.stringify(indice, null, 2) + '\n');
console.log(`${achados.size} estruturas no site; ${novos} desenhadas agora; pasta: imagens_terceiros/estruturas/`);
