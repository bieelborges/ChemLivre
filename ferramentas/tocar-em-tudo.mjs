// tocar-em-tudo.mjs — abre cada módulo, toca em todos os controles das figuras e anota os erros de JavaScript.
// Pega o que os testes de conta não veem: uma figura que quebra ao ser usada. Não olha layout (isso é do auditar-ux.mjs).
// Uso (com `npm run dev` rodando): BASE=http://localhost:4321 node ferramentas/tocar-em-tudo.mjs [filtro-de-url]
import fs from 'node:fs';
import { chromium } from 'playwright-core';

const BASE = process.env.BASE ?? 'http://localhost:4321';
const filtro = process.argv[2] ?? '';
const RAIZ = new URL('../src/content/', import.meta.url);
const TRILHAS = fs.readdirSync(RAIZ).filter((t) => fs.existsSync(new URL(`../src/pages/${t}/`, import.meta.url)));
const paginas = TRILHAS.flatMap((t) => fs.readdirSync(new URL(`${t}/`, RAIZ)).filter((f) => f.endsWith('.mdx')).map((f) => `/${t}/${f.slice(0, -4)}/`)).filter((p) => p.includes(filtro));
if (!paginas.length) throw new Error(`Nenhum módulo casa com "${filtro}".`);
const nav = await chromium.launch();
let [toques, comErro] = [0, 0];

async function conferir(rota) {
  const p = await nav.newPage({ viewport: { width: 1100, height: 900 } });
  await p.routeWebSocket(/.*/, () => {}); // sem recarga automática no meio
  const erros = new Map();
  let agora = 'ao carregar';
  p.on('pageerror', (e) => { const m = String(e).split('\n')[0].slice(0, 160); if (!erros.has(m)) erros.set(m, agora); });
  try {
    const r = await p.goto(BASE + rota, { waitUntil: 'load', timeout: 30000 });
    if (r.status() !== 200) { erros.set(`HTTP ${r.status()}`, 'abrir'); return; }
    const alt = await p.evaluate(() => document.body.scrollHeight);
    for (let y = 0; y < alt; y += 700) { await p.evaluate((v) => scrollTo(0, v), y); await p.waitForTimeout(60); }
    await p.waitForFunction(() => !document.querySelector('astro-island[ssr]'), null, { timeout: 8000 }).catch(() => {});
    // dentro das ilhas; links, janelas e o que abre 3D pesado ficam de fora
    const n = await p.evaluate(() => (window.__c = [...document.querySelectorAll('astro-island button, astro-island [role=button], astro-island [role=radio], astro-island [role=slider]')].filter((e) => !/3D|tela cheia/i.test(e.textContent + (e.getAttribute('aria-label') ?? '')))).length);
    for (let i = 0; i < n; i++) {
      const nome = await p.evaluate((k) => {
        const e = window.__c[k];
        if (!e?.isConnected || e.disabled) return null;
        if (e.getAttribute('role') === 'slider') for (const key of ['End', 'ArrowRight', 'Home', 'ArrowLeft']) e.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }));
        else e.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }));
        return (e.getAttribute('aria-label') || e.textContent).trim().slice(0, 60);
      }, i);
      if (nome === null) continue;
      agora = nome;
      toques++;
      if (i % 5 === 4) await p.waitForTimeout(16);
    }
    await p.waitForTimeout(300);
  } catch (e) {
    erros.set(`roteiro: ${String(e).split('\n')[0].slice(0, 140)}`, agora);
  } finally {
    if (erros.size) { comErro++; console.log(`✗ ${rota}`); for (const [m, onde] of erros) console.log(`   ${m}  (perto de "${onde}")`); }
    await p.close();
  }
}
const fila = [...paginas];
await Promise.all(Array.from({ length: 5 }, async () => { while (fila.length) await conferir(fila.shift()); }));
await nav.close();
console.log(`${paginas.length} módulos, ${toques} toques, ${comErro} com erro.`);
process.exit(comErro ? 1 : 0);
