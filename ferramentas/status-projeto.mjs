#!/usr/bin/env node
import { execSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const RAIZ = process.cwd();
const emJson = process.argv.includes('--json');

function rodar(cmd) {
  try {
    return execSync(cmd, { cwd: RAIZ, encoding: 'utf8' }).trim();
  } catch {
    return '';
  }
}

function listarArquivos(dir, ext) {
  const full = path.join(RAIZ, dir);
  if (!fs.existsSync(full)) return [];
  return fs
    .readdirSync(full)
    .filter((f) => f.endsWith(ext))
    .sort()
    .map((f) => path.join(full, f));
}

// 1. Git
const commits = rodar('git log -n 3 --oneline').split('\n').filter(Boolean);
const alterados = rodar('git status -s').split('\n').filter(Boolean);

// 2. Módulos por trilha (Inorgânica, Analítica, Instrumental)
const TRILHAS = ['inorganica', 'analitica', 'instrumental', 'quimica-geral', 'organica', 'fisico-quimica', 'bioquimica'];
const porTrilha = {};
for (const trilha of TRILHAS) {
  const lista = { disponivel: [], emBreve: [] };
  for (const file of listarArquivos(`src/content/${trilha}`, '.mdx')) {
    const txt = fs.readFileSync(file, 'utf8');
    const m = txt.match(/^estado:\s*(\S+)/m);
    const slug = path.basename(file, '.mdx');
    if (m && m[1] === 'disponivel') lista.disponivel.push(slug);
    else lista.emBreve.push(slug);
  }
  porTrilha[trilha] = lista;
}
const modulos = porTrilha.inorganica;

// 3. [PENDENTE_FONTE] nos JSONs de src/data/
const dataFiles = listarArquivos('src/data', '.json');
const pendentesFonte = [];
let totalPendentes = 0;
for (const file of dataFiles) {
  const txt = fs.readFileSync(file, 'utf8');
  const matches = txt.match(/\[PENDENTE_FONTE\]/g);
  if (matches && matches.length > 0) {
    totalPendentes += matches.length;
    pendentesFonte.push({ arquivo: path.basename(file), qtd: matches.length });
  }
}

// 4. Checkboxes abertos no ROTEIRO_CONFERENCIA.md
const roteiroPath = path.join(RAIZ, 'docs/revisoes/ROTEIRO_CONFERENCIA.md');
let roteiroAbertos = 0;
if (fs.existsSync(roteiroPath)) {
  const rtxt = fs.readFileSync(roteiroPath, 'utf8');
  roteiroAbertos = (rtxt.match(/\|\s*\[\s*\]\s*\|/g) || []).length;
}

// 5. Próximo passo de docs/PONTO_DE_PARADA.md
const pontoPath = path.join(RAIZ, 'docs/PONTO_DE_PARADA.md');
let proximoPasso = '(docs/PONTO_DE_PARADA.md ou a seção "## Próximo passo exato" não encontrada)';
if (fs.existsSync(pontoPath)) {
  const ptxt = fs.readFileSync(pontoPath, 'utf8');
  const sec = ptxt.match(/## Próximo passo exato\s+([\s\S]*?)(?=\n## |\s*$)/);
  if (sec) proximoPasso = sec[1].trim();
}

// 6. Agentes internos do Claude Code
const agentes = listarArquivos('.claude/agents', '.md').map((f) => path.basename(f, '.md'));

const resumo = {
  commits,
  alteradosQtd: alterados.length,
  alterados: alterados.slice(0, 15),
  modulos: {
    total: modulos.disponivel.length + modulos.emBreve.length,
    disponivel: modulos.disponivel.length,
    emBreve: modulos.emBreve.length,
  },
  pendentesFonte: { total: totalPendentes, arquivos: pendentesFonte },
  roteiroAbertos,
  agentesClaude: agentes,
  proximoPasso,
};

if (emJson) {
  console.log(JSON.stringify(resumo, null, 2));
  process.exit(0);
}

console.log('=== Chem Livre — Status do Projeto ===\n');
for (const t of ['analitica', 'instrumental', 'quimica-geral', 'organica', 'fisico-quimica', 'bioquimica']) {
  const l = porTrilha[t];
  console.log(`Módulos (${t}): ${l.disponivel.length + l.emBreve.length} total (${l.disponivel.length} disponivel · ${l.emBreve.length} em-breve)`);
}
console.log(`Módulos (Inorgânica): ${resumo.modulos.total} total (${resumo.modulos.disponivel} disponivel · ${resumo.modulos.emBreve} em-breve)`);
console.log(`Agentes Claude Code (${agentes.length}): ${agentes.join(', ')}`);
console.log(`Itens [ ] abertos no ROTEIRO_CONFERENCIA.md: ${roteiroAbertos}`);
console.log(`[PENDENTE_FONTE] em src/data/*.json: ${totalPendentes} ocorrência(s) em ${pendentesFonte.length} arquivo(s)`);
if (pendentesFonte.length > 0) {
  console.log('  ' + pendentesFonte.map((p) => `${p.arquivo} (${p.qtd})`).join(', '));
}
console.log(`\nAlterações locais não commitadas: ${alterados.length}`);
for (const line of resumo.alterados) console.log(`  ${line}`);
if (alterados.length > 15) console.log(`  ... (+${alterados.length - 15} arquivo(s))`);

console.log('\nÚltimos commits:');
for (const c of commits) console.log(`  ${c}`);

console.log('\nPróximo passo exato (docs/PONTO_DE_PARADA.md):');
console.log(proximoPasso.split('\n').map((l) => `  ${l}`).join('\n'));
