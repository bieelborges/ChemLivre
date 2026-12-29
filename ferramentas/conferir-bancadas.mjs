// conferir-bancadas.mjs — abre as bancadas 3D no navegador sem tela, toca em cada objeto da lista e
// anota onde a janela de ações apareceu, os rótulos visíveis e os erros. Serve para comparar antes/depois
// de mexer nas peças comuns (src/lab/cena/bancadaComum.ts, janelaAcoes.svelte.ts, bancada3d.css).
// Uso (com `npm run dev` rodando):
//   node ferramentas/conferir-bancadas.mjs <pasta-de-saida> [--celular] [slug ...]
//   node ferramentas/conferir-bancadas.mjs --comparar <pasta-antes> <pasta-depois>
import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright-core';

const args = process.argv.slice(2);
const FOLGA_PX = 6; // diferença de posição tolerada entre duas rodadas

if (args[0] === '--comparar') {
  const [, a, d] = args;
  let difs = 0;
  for (const arq of fs.readdirSync(a).filter((x) => x.endsWith('.json'))) {
    const A = JSON.parse(fs.readFileSync(path.join(a, arq), 'utf8'));
    if (!fs.existsSync(path.join(d, arq))) { difs++; console.log(`✗ ${arq}: não há a rodada de depois`); continue; }
    const D = JSON.parse(fs.readFileSync(path.join(d, arq), 'utf8'));
    const out = [];
    if (D.erros.length > A.erros.length) out.push(`erros novos: ${D.erros.join(' | ')}`);
    if (A.objetos.length !== D.objetos.length) out.push(`objetos: ${A.objetos.length} → ${D.objetos.length}`);
    A.objetos.forEach((o, i) => {
      const n = D.objetos[i];
      if (!n) return;
      const longe = !!o.janela !== !!n.janela || (o.janela && ['x', 'y', 'w', 'h'].some((k) => Math.abs(o.janela[k] - n.janela[k]) > FOLGA_PX));
      if (o.nome !== n.nome || o.titulo !== n.titulo || longe) out.push(`${o.nome}: ${JSON.stringify(o.janela)} → ${JSON.stringify(n.janela)}`);
      if (o.rotulos.join() !== n.rotulos.join()) out.push(`${o.nome}, rótulos: ${o.rotulos} → ${n.rotulos}`);
    });
    difs += out.length;
    console.log(out.length ? `✗ ${arq}\n   ${out.join('\n   ')}` : `✓ ${arq} (${D.objetos.length} objetos iguais)`);
  }
  process.exit(difs ? 1 : 0);
}

const celular = args.includes('--celular');
const [saida, ...pedidos] = args.filter((x) => x !== '--celular');
if (!saida) throw new Error('Diga a pasta de saída.');
const TODAS = ['teste-de-chama', 'corrosao-galvanica', 'volume-molar-gas', 'medidas-e-densidade', 'acetato-de-isoamila', 'diagrama-ternario', 'cromatografia-aminoacidos', 'ciclo-do-cobre', 'aldolica-cruzada', 'caseina-do-leite', 'recristalizacao-acetanilida', 'cinetica-arrhenius', 'crioscopia', 'dosagem-de-proteinas', 'calorimetria-neutralizacao', 'cinetica-enzimatica', 'precipitacao-condutividade', 'titulacao-glicina', 'extracao-acido-base', 'co-acac3', 'carboxilatos-cobre', 'oxalato-aluminato', 'al-acac3', 'titulacao-acido-base', 'dureza-edta', 'ferro-fenantrolina', 'fluoreto-ise', 'metais-asv', 'clae-analgesicos', 'sintese-aas'];
fs.mkdirSync(saida, { recursive: true });
const nav = await chromium.launch({ args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] });
const ERROS = {};
async function conferir(slug) {
  const p = await nav.newPage({ viewport: celular ? { width: 390, height: 844 } : { width: 1280, height: 900 } });
  // relógio 3× mais rápido: as animações da cena terminam antes, no mesmo lugar
  await p.addInitScript(() => {
    const real = performance.now.bind(performance);
    performance.now = () => real() * 3;
  });
  const erros = (ERROS[slug] = []);
  p.on('console', (m) => m.type() === 'error' && erros.push(m.text().slice(0, 200)));
  p.on('pageerror', (e) => erros.push(String(e).slice(0, 200)));
  await p.goto(`${process.env.BASE ?? 'http://localhost:4321'}/laboratorio/${slug}`, { waitUntil: 'load' });
  const entrar = p.getByRole('button', { name: 'Entrar na bancada 3D' });
  await p.waitForTimeout(1500);
  await entrar.evaluate((e) => e.scrollIntoView({ block: 'center' }));
  await p.waitForTimeout(1500); // hidratação da ilha
  await entrar.click({ force: true });
  await p.locator('.palco canvas').waitFor({ timeout: 12000 });
  await p.waitForTimeout(1500);
  await p.locator('.palco').evaluate((e) => e.scrollIntoView({ block: 'center' }));
  await p.screenshot({ path: path.join(saida, `${slug}.png`) });
  const botoes = p.locator('.lista button');
  const objetos = [];
  const n = await botoes.count();
  for (let i = 0; i < n; i++) {
    const nome = (await botoes.nth(i).innerText()).trim();
    if (nome.startsWith('Quadro')) continue;
    await botoes.nth(i).evaluate((e) => e.click());
    // espera a janela parar no lugar (até 9 s: a câmera pode recuar algumas vezes)
    let antes = '';
    let igual = 0;
    let lido = null;
    for (let t = 0; t < 90 && (igual < 5 || t < 9); t++) {
      await p.waitForTimeout(100);
      lido = await p.evaluate(() => {
        const pal = document.querySelector('.palco').getBoundingClientRect();
        const j = document.querySelector('.palco .acoes');
        const vis = j && getComputedStyle(j).visibility !== 'hidden';
        const r = vis ? j.getBoundingClientRect() : null;
        return {
          titulo: vis ? (j.querySelector('strong')?.textContent ?? '') : null,
          janela: r && { x: Math.round(r.x - pal.x), y: Math.round(r.y - pal.y), w: Math.round(r.width), h: Math.round(r.height) },
          rotulos: [...document.querySelectorAll('.camada-rotulos .rotulo-vivo')].filter((e) => e.style.display !== 'none' && !e.classList.contains('rot-off') && e.textContent).map((e) => e.textContent.trim()).sort(),
        };
      });
      const s = JSON.stringify(lido);
      igual = lido.janela && s === antes ? igual + 1 : 0;
      antes = s;
    }
    objetos.push({ nome, ...lido });
  }
  await p.screenshot({ path: path.join(saida, `${slug}-objeto.png`) });
  fs.writeFileSync(path.join(saida, `${slug}.json`), JSON.stringify({ slug, erros, objetos }, null, 1));
  console.log(slug, objetos.length, 'objetos;', objetos.filter((o) => !o.janela).length, 'sem janela;', erros.length, 'erros', erros[0] ?? '');
  await p.close();
}
// 4 páginas ao mesmo tempo, as mais longas primeiro
const fila = pedidos.length ? [...pedidos] : ['carboxilatos-cobre', 'sintese-aas', 'al-acac3', 'clae-analgesicos', ...TODAS.filter((s) => !['carboxilatos-cobre', 'sintese-aas', 'al-acac3', 'clae-analgesicos'].includes(s))];
await Promise.all(Array.from({ length: 4 }, async () => { while (fila.length) {
    const slug = fila.shift();
    await conferir(slug).catch((e) => console.log(`✗ ${slug} não abriu: ${String(e).split('\n')[0]} ${ERROS[slug]?.join(' | ') ?? ''}`));
  }
}));
await nav.close();
