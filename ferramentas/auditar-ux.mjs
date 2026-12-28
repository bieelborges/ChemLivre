// Auditoria automática de acessibilidade, layout e interação do Chem Livre.
//
// Para que serve: um "inspetor" que abre cada página num navegador de verdade (Chromium sem janela),
// em tela de computador e de celular, nos temas claro e escuro, e mede o que o olho cansa de procurar:
//   1. acessibilidade (axe-core: contraste, nomes de botões, rótulos, landmarks);
//   2. rolagem horizontal (a página "vaza" para o lado);
//   3. sobreposição de controles (um botão em cima do outro);
//   4. alvos de toque pequenos (< 24 px no computador, < 44 px no celular);
//   5. texto minúsculo (< 12 px);
//   6. foco do teclado visível (ao apertar Tab, o elemento ativo precisa ter contorno);
//   7. poluição visual: palavras por cena e número de controles por cena;
//   8. erros no console.
// Analogia: é o checklist do técnico antes de liberar o equipamento: ele não opina, só mede.
//
// Uso:   npm run build && node ferramentas/auditar-ux.mjs [filtro-de-url] [--tela]
//   filtro-de-url: audita só as páginas cujo caminho contém o texto (ex.: acidos)
//   --tela: também salva capturas de tela em <scratchpad>/auditoria-ux/ (para olhar os piores casos)
//   Várias páginas são abertas ao mesmo tempo (AUDITORIA_PARALELO, padrão 5).
//   Cada bancada é medida duas vezes: na chegada e depois de "Entrar na bancada 3D" (linha "… 3D").
// Saída: auditoria inteira -> docs/revisoes/auditoria-ux.md; com filtro, só o terminal (não apaga o relatório inteiro).
import { chromium } from 'playwright-core';
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
import { readFileSync, writeFileSync, mkdirSync, existsSync, readdirSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';

const require = createRequire(import.meta.url);
const axeFonte = readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8');

const PORTA = Number(process.env.AUDITORIA_PORTA_EXTERNA ?? 4399);
const BASE = `http://localhost:${PORTA}`; // domínio próprio: site na raiz (base '/')
const filtro = process.argv.slice(2).find((a) => !a.startsWith('--')) ?? '';
const comTela = process.argv.includes('--tela');
const pastaTelas = process.env.AUDITORIA_TELAS ?? join(process.cwd(), 'auditoria-ux-telas');

// Páginas a auditar: as principais + todo módulo que já tem cenas (descobertos sozinhos em src/content/inorganica/*.mdx).
// Assim um módulo novo entra na auditoria sem ninguém lembrar de editar esta lista.
const TRILHAS = ['inorganica', 'analitica', 'instrumental', 'quimica-geral', 'organica', 'fisico-quimica', 'bioquimica'];
const modulosComCenas = TRILHAS.flatMap((trilha) =>
  !existsSync(`src/content/${trilha}`)
    ? []
    : readdirSync(`src/content/${trilha}`)
        .filter((f) => f.endsWith('.mdx'))
        .filter((f) => readFileSync(join(`src/content/${trilha}`, f), 'utf8').includes('<Cena'))
        .map((f) => `/${trilha}/${f.replace(/\.mdx$/, '')}/`),
);
const nomesEm = (pasta, ext) => (existsSync(pasta) ? readdirSync(pasta).filter((f) => f.endsWith(ext) && !/^(index|\[)/.test(f)).map((f) => f.slice(0, -ext.length)) : []);
const bancadas = nomesEm('src/pages/laboratorio', '.astro').map((b) => `/laboratorio/${b}/`);
// Biblioteca: a estante, toda obra com texto para ler e uma ficha sem texto (as outras usam a mesma página).
const comTexto = nomesEm('src/content/biblioteca', '.md');
const semTexto = JSON.parse(readFileSync('src/data/biblioteca.json', 'utf8')).obras.find((o) => !comTexto.includes(o.slug));
const obras = [...comTexto, ...(semTexto ? [semTexto.slug] : [])].map((o) => `/biblioteca/${o}/`);
const PAGINAS = [
  '/', '/inorganica/', '/conceitos/', '/questoes/', '/equipamentos/', '/laboratorio/', '/biblioteca/',
  ...modulosComCenas, ...bancadas, ...obras,
].filter((p) => p.includes(filtro));
if (PAGINAS.length === 0) { console.error(`Nenhuma página casa com o filtro "${filtro}". Nada foi auditado (relatório anterior preservado).`); process.exit(1); }

const TELAS = [
  { nome: 'desktop', largura: 1280, altura: 800, toque: false },
  { nome: 'celular', largura: 390, altura: 844, toque: true },
];
const TEMAS = ['light', 'dark'];

// Acha o Chromium que o Playwright já baixou (não baixamos outro).
function acharChromium() {
  const raiz = join(homedir(), 'Library/Caches/ms-playwright');
  if (!existsSync(raiz)) return undefined;
  const pastas = readdirSync(raiz).filter((d) => d.startsWith('chromium-')).sort().reverse();
  for (const p of pastas) {
    for (const alvo of ['chrome-mac-arm64/Chromium.app/Contents/MacOS/Chromium', 'chrome-mac/Chromium.app/Contents/MacOS/Chromium']) {
      const caminho = join(raiz, p, alvo);
      if (existsSync(caminho)) return caminho;
    }
  }
  return undefined;
}

// Sobe o site já construído (dist/) com o servidor de pré-visualização do Astro.
async function subirServidor() {
  // AUDITORIA_PORTA_EXTERNA: usa um servidor estático já ligado (ex.: python3 -m http.server dentro de dist/)
  if (process.env.AUDITORIA_PORTA_EXTERNA) return { kill() {} };
  const proc = spawn('npx', ['astro', 'preview', '--port', String(PORTA)], { stdio: 'ignore' });
  for (let i = 0; i < 60; i++) {
    try { const r = await fetch(`${BASE}/`); if (r.ok) return proc; } catch {}
    await new Promise((r) => setTimeout(r, 500));
  }
  proc.kill();
  throw new Error('O servidor não subiu. Rode "npm run build" antes.');
}

// Medições feitas dentro da página (roda no navegador).
function medirNaPagina({ toque }) {
  const visivel = (el) => {
    const r = el.getBoundingClientRect();
    const e = getComputedStyle(el);
    // conteúdo de <details> fechado não conta (o navegador ainda devolve caixa para ele, mas não é visível)
    const fechado = el.closest('details:not([open])');
    if (fechado && !el.closest('summary')) return false;
    return r.width > 0 && r.height > 0 && e.visibility !== 'hidden' && e.display !== 'none' && e.opacity !== '0';
  };
  const nome = (el) => {
    const id = el.id ? '#' + el.id : '';
    const cl = typeof el.className === 'string' && el.className.trim() ? '.' + el.className.trim().split(/\s+/).slice(0, 2).join('.') : '';
    const tx = (el.getAttribute('aria-label') || el.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 30);
    return `${el.tagName.toLowerCase()}${id}${cl}${tx ? ` "${tx}"` : ''}`;
  };
  const saida = {};

  // 2. Rolagem horizontal
  saida.vazaLateral = document.documentElement.scrollWidth - document.documentElement.clientWidth;

  const fixo = (el) => { for (let e = el; e && e !== document.body; e = e.parentElement) { const p = getComputedStyle(e).position; if (p === 'fixed' || p === 'sticky') return true; } return false; };
  // 3. Sobreposição entre controles
  const seletor = 'a[href], button, input, select, textarea, summary, [role="button"], [role="slider"], [tabindex]:not([tabindex="-1"])';
  const controles = [...document.querySelectorAll(seletor)].filter(visivel);
  const sobrepostos = [];
  for (let i = 0; i < controles.length; i++) {
    for (let j = i + 1; j < controles.length; j++) {
      const a = controles[i], b = controles[j];
      if (a.contains(b) || b.contains(a)) continue;
      // Falsos positivos conhecidos: o menu fixo do celular passa por cima do conteúdo ao rolar,
      // e peças dentro de um mesmo SVG se tocam de propósito (a medição de foco já cobre o teclado).
      if (fixo(a) || fixo(b) || (a.closest('svg') && a.closest('svg') === b.closest('svg'))) continue;
      // Links em linha de texto (glossário) têm caixas que se encostam entre linhas: não é sobreposição visual.
      if (a.tagName === 'A' && b.tagName === 'A' && getComputedStyle(a).display === 'inline') continue;
      const ra = a.getBoundingClientRect(), rb = b.getBoundingClientRect();
      const w = Math.min(ra.right, rb.right) - Math.max(ra.left, rb.left);
      const h = Math.min(ra.bottom, rb.bottom) - Math.max(ra.top, rb.top);
      if (w > 2 && h > 2) {
        const menor = Math.min(ra.width * ra.height, rb.width * rb.height);
        if ((w * h) / menor > 0.25) sobrepostos.push(`${nome(a)}  ×  ${nome(b)}`);
      }
    }
  }
  saida.sobrepostos = sobrepostos.slice(0, 12);
  saida.totalSobrepostos = sobrepostos.length;

  // 4. Alvos de toque pequenos (só controles que não são link dentro de texto corrido)
  // No celular, src/lib/toque-proximo.ts entrega o toque a até 22 px de um botão de figura ao mais próximo: o alvo real vai
  // da borda do botão até 22 px dela ou até o meio do caminho para o vizinho, o que vier antes.
  const ajudados = toque && document.querySelector('[data-cena]') ? [...document.querySelectorAll('astro-island svg [role="button"], astro-island svg [role="radio"]')].filter(visivel) : [];
  const alvoAjudado = (el, r) => {
    const vizinhos = ajudados.filter((v) => v !== el && v.closest('svg') === el.closest('svg') && !v.contains(el) && !el.contains(v)).map((v) => v.getBoundingClientRect());
    const folga = (dist) => Math.min(22, Math.max(0, dist) / 2);
    const lado = (naLinha, dist) => vizinhos.filter(naLinha).reduce((m, v) => (dist(v) >= -1 ? Math.min(m, folga(dist(v))) : m), 22);
    const mesmaLinha = (v) => v.top < r.bottom && v.bottom > r.top;
    const mesmaColuna = (v) => v.left < r.right && v.right > r.left;
    return [
      r.width + lado(mesmaLinha, (v) => r.left - v.right) + lado(mesmaLinha, (v) => v.left - r.right),
      r.height + lado(mesmaColuna, (v) => r.top - v.bottom) + lado(mesmaColuna, (v) => v.top - r.bottom),
    ];
  };
  const minimo = toque ? 43.5 : 24; // 43,5: tolera o arredondamento de SVG escalado (44 px nominais)
  const pequenos = controles.filter((el) => {
    if (el.tagName === 'A' && el.closest('p, li, figcaption')) return false;
    // opção de rádio/caixa dentro de <label>: o alvo de toque é o rótulo inteiro
    const alvo = (el.tagName === 'INPUT' && el.closest('label')) || el;
    const r = alvo.getBoundingClientRect();
    // o glossário (.termo-botao) tem um ::after que amplia a área de toque em 11 px acima e abaixo (Termo.astro)
    const ext = el.classList.contains('termo-botao');
    if (ajudados.includes(el)) return Math.min(...alvoAjudado(el, r)) < minimo;
    return Math.min(ext ? r.width + 28 : r.width, ext ? r.height + 22 : r.height) < minimo;
  });
  saida.alvosPequenos = pequenos.slice(0, 10).map((el) => {
    const r = el.getBoundingClientRect();
    return `${nome(el)} (${Math.round(r.width)}×${Math.round(r.height)})`;
  });
  saida.totalAlvosPequenos = pequenos.length;

  // 5. Texto minúsculo (< 12 px) em elementos que têm texto próprio
  const miudos = new Map();
  for (const el of document.querySelectorAll('body *')) {
    if (!visivel(el)) continue;
    const proprio = [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim().length > 1);
    if (!proprio) continue;
    const px = parseFloat(getComputedStyle(el).fontSize);
    if (px < 12 && !el.closest('svg') && !/^(SUB|SUP)$/.test(el.tagName)) miudos.set(nome(el), px);
  }
  saida.textoMiudo = [...miudos.entries()].slice(0, 8).map(([n, px]) => `${n} (${px}px)`);
  saida.totalTextoMiudo = miudos.size;

  // 7. Poluição visual por cena
  saida.cenas = [...document.querySelectorAll('[data-cena]')].map((c) => {
    const palavras = (c.innerText || '').trim().split(/\s+/).filter(Boolean).length;
    const ctl = [...c.querySelectorAll(seletor)].filter(visivel).length;
    const r = c.getBoundingClientRect();
    return { id: c.id, palavras, controles: ctl, altura: Math.round(r.height) };
  });

  // Contagem de rolagem total e de imagens sem texto alternativo
  saida.alturaPagina = document.documentElement.scrollHeight;
  saida.imgSemAlt = [...document.querySelectorAll('img:not([alt])')].length;
  saida.svgSemNome = [...document.querySelectorAll('svg[role="img"]')].filter((s) => !s.getAttribute('aria-label') && !s.querySelector('title') && !s.getAttribute('aria-labelledby')).length;
  return saida;
}

// 6. Foco do teclado: aperta Tab até 40 vezes e confere se há contorno visível.
async function medirFoco(page) {
  const semFoco = new Set();
  let total = 0;
  await page.evaluate(() => document.activeElement?.blur?.());
  for (let i = 0; i < 40; i++) {
    await page.keyboard.press('Tab');
    const r = await page.evaluate(() => {
      const el = document.activeElement;
      if (!el || el === document.body) return null;
      const e = getComputedStyle(el);
      const contorno = e.outlineStyle !== 'none' && parseFloat(e.outlineWidth) > 0;
      const sombra = e.boxShadow && e.boxShadow !== 'none';
      const id = el.id ? '#' + el.id : '';
      const tx = (el.getAttribute('aria-label') || el.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 25);
      // Foco desenhado por regra :focus-visible (no próprio elemento ou num filho SVG: traço, contorno, sombra).
      let regra = false;
      if (!(contorno || sombra)) {
        const sels = [];
        for (const f of document.styleSheets) {
          let rs; try { rs = f.cssRules; } catch { continue; }
          const varre = (lista) => { for (const r of lista) { if (r.cssRules && !r.selectorText) varre(r.cssRules); else if (r.selectorText && r.selectorText.includes(':focus-visible') && /outline|stroke|box-shadow|fill|border/.test(r.cssText)) sels.push(...r.selectorText.split(',')); } };
          varre(rs);
        }
        for (const q of sels) { try { if ([...document.querySelectorAll(q.trim())].some((n) => n === el || el.contains(n))) { regra = true; break; } } catch {} }
      }
      return { ok: contorno || sombra || regra, nome: `${el.tagName.toLowerCase()}${id} "${tx}"` };
    });
    if (!r) continue;
    total++;
    if (!r.ok) semFoco.add(r.nome);
  }
  return { total, semFoco: [...semFoco].slice(0, 8) };
}

const servidor = await subirServidor();
const navegador = await chromium.launch({ executablePath: acharChromium(), args: ['--use-gl=angle', '--enable-unsafe-swiftshader'] });
const achados = [];
const falhas = [];

async function medir(page, rota, tela, tema, erros) {
  await page.evaluate(axeFonte);
  const axe = await page.evaluate(async () => {
    const r = await window.axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21aa', 'best-practice'] } });
    return r.violations.map((v) => ({ id: v.id, impacto: v.impact, ajuda: v.help, n: v.nodes.length, exemplo: v.nodes[0]?.target?.join(' ') ?? '' }));
  });
  const m = await page.evaluate(medirNaPagina, { toque: tela.toque });
  const foco = await medirFoco(page);
  if (comTela) {
    mkdirSync(pastaTelas, { recursive: true });
    const arq = `${rota.replace(/\W+/g, '_') || 'home'}-${tela.nome}-${tema}.png`;
    await page.screenshot({ path: join(pastaTelas, arq), fullPage: true });
  }
  achados.push({ rota, tela: tela.nome, tema, axe, m, foco, erros: [...erros] });
}

async function auditar({ rota, tela, tema }) {
  const ctx = await navegador.newContext({ viewport: { width: tela.largura, height: tela.altura }, colorScheme: tema, hasTouch: tela.toque, isMobile: tela.toque });
  try {
    const page = await ctx.newPage();
    const erros = [];
    page.on('console', (m) => { if (m.type() === 'error') erros.push(m.text().slice(0, 140)); });
    page.on('pageerror', (e) => erros.push(String(e).slice(0, 140)));
    await page.goto(BASE + rota, { waitUntil: 'networkidle' });
    // Rola a página inteira para disparar as ilhas "client:visible" e carregar tudo que é visível.
    await page.evaluate(async () => {
      for (let y = 0; y < document.body.scrollHeight; y += 500) { window.scrollTo(0, y); await new Promise((r) => setTimeout(r, 60)); }
      window.scrollTo(0, 0);
    });
    await page.waitForTimeout(400);
    await medir(page, rota, tela, tema, erros);
    if (bancadas.includes(rota)) {
      erros.length = 0;
      await page.getByRole('button', { name: /^Entrar na (bancada|sala)/ }).first().click();
      await page.waitForSelector('.palco canvas', { timeout: 30_000 });
      await page.waitForTimeout(1500);
      await medir(page, `${rota} 3D`, tela, tema, erros);
    }
  } catch (e) {
    falhas.push(`${rota} (${tela.nome}/${tema}): ${String(e).split('\n')[0].slice(0, 160)}`);
  } finally {
    await ctx.close();
  }
}

const fila = PAGINAS.flatMap((rota) => TELAS.flatMap((tela) => TEMAS.map((tema) => ({ rota, tela, tema }))));
try {
  await Promise.all(Array.from({ length: Number(process.env.AUDITORIA_PARALELO ?? 5) }, async () => { for (let f; (f = fila.shift()); ) await auditar(f); }));
} finally {
  await navegador.close();
  servidor.kill();
}
const nExecucoes = achados.length;
// Em paralelo, as medições chegam fora de ordem: volta à ordem das páginas, telas e temas.
const posto = (a) => PAGINAS.indexOf(a.rota.replace(/ 3D$/, '')) * 100 + (a.rota.endsWith(' 3D') ? 10 : 0) + TELAS.findIndex((t) => t.nome === a.tela) * 2 + TEMAS.indexOf(a.tema);
achados.sort((a, b) => posto(a) - posto(b));

// ---------- Relatório ----------
const L = [];
L.push('# Auditoria automática de UX e acessibilidade');
L.push('');
L.push(`> Gerada por \`ferramentas/auditar-ux.mjs\` em ${new Date().toISOString().slice(0, 10)}: ${PAGINAS.length} páginas × 2 telas × 2 temas, com as bancadas medidas também dentro do 3D = ${nExecucoes} medições. Mede (não opina): axe-core, rolagem lateral, sobreposição, alvos de toque, texto miúdo, foco do teclado, palavras por cena.`);
L.push('');

if (falhas.length) L.push('## Não medidas', ...falhas.map((f) => `- **Falhou:** ${f}`), '');

// Agrupa por problema para o relatório ficar curto.
const porRota = {};
for (const a of achados) (porRota[a.rota] ??= []).push(a);

for (const [rota, lista] of Object.entries(porRota)) {
  L.push(`## ${rota}`);
  const linhas = [];
  const vistos = new Set();
  const marca = (chave, texto) => { if (!vistos.has(chave)) { vistos.add(chave); linhas.push(texto); } };
  for (const a of lista) {
    const ctx = `${a.tela}/${a.tema}`;
    for (const v of a.axe) marca(`axe-${v.id}-${a.tema}`, `- **axe ${v.impacto}** \`${v.id}\` (${v.n}×, ${ctx}): ${v.ajuda}. Ex.: \`${v.exemplo.slice(0, 90)}\``);
    if (a.m.vazaLateral > 1) marca(`vaza-${a.tela}`, `- **Rolagem horizontal** de ${a.m.vazaLateral}px (${a.tela})`);
    if (a.m.totalSobrepostos) marca(`sobre-${a.tela}`, `- **Controles sobrepostos** (${a.tela}, ${a.m.totalSobrepostos}): ${a.m.sobrepostos.slice(0, 4).join(' | ')}`);
    if (a.m.totalAlvosPequenos) marca(`alvo-${a.tela}`, `- **Alvos pequenos** (${a.tela}, ${a.m.totalAlvosPequenos}): ${a.m.alvosPequenos.slice(0, 4).join(' | ')}`);
    if (a.m.totalTextoMiudo) marca(`miudo-${a.tela}`, `- **Texto < 12px** (${a.tela}, ${a.m.totalTextoMiudo}): ${a.m.textoMiudo.slice(0, 4).join(' | ')}`);
    if (a.foco.semFoco.length) marca(`foco-${a.tela}`, `- **Foco invisível no Tab** (${a.tela}): ${a.foco.semFoco.slice(0, 4).join(' | ')}`);
    if (a.m.imgSemAlt) marca('img', `- **Imagens sem alt:** ${a.m.imgSemAlt}`);
    if (a.m.svgSemNome) marca('svg', `- **SVG role=img sem nome:** ${a.m.svgSemNome}`);
    for (const e of a.erros) marca(`err-${e}`, `- **Erro no console:** ${e}`);
  }
  const d = lista.find((x) => x.tela === 'desktop' && x.tema === 'light');
  if (d?.m.cenas.length) {
    const pesadas = d.m.cenas.filter((c) => c.palavras > 120 || c.controles > 14);
    if (pesadas.length) linhas.push(`- **Cenas carregadas** (palavras/controles): ${pesadas.map((c) => `${c.id} ${c.palavras}p/${c.controles}c`).join(', ')}`);
    linhas.push(`- _Altura da página: ${d.m.alturaPagina}px; ${d.m.cenas.length} cenas._`);
  }
  L.push(...(linhas.length ? linhas : ['- nada encontrado']));
  L.push('');
}
if (filtro) console.log(L.join('\n'));
else {
  mkdirSync('docs/revisoes', { recursive: true });
  writeFileSync('docs/revisoes/auditoria-ux.md', L.join('\n'));
}
const nProb = L.filter((l) => l.startsWith('- **')).length;
console.log(`Auditoria concluída: ${nProb} achados em ${PAGINAS.length} páginas.${filtro ? '' : ' Relatório: docs/revisoes/auditoria-ux.md'}`);
if (falhas.length) process.exitCode = 1;
