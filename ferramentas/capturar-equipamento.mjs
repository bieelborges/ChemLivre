// capturar-equipamento.mjs — foto da figura de um equipamento no navegador (fechado ou aberto), para conferir antes de dar por pronto.
// Uso (com `npm run dev` rodando): node ferramentas/capturar-equipamento.mjs http://localhost:4321/equipamentos/<slug> <saida.png> [aberto]
import { chromium } from 'playwright-core';
const [,, url, saida, acao] = process.argv;
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 1280, height: 900 } });
const erros=[]; p.on('console', m => m.type()==='error' && erros.push(m.text())); p.on('pageerror', e => erros.push(String(e)));
await p.goto(url, { waitUntil: 'networkidle' });
const q = p.locator('[data-por-dentro]');
if (acao === 'aberto') { await p.locator('[data-alternar]').click(); await p.waitForTimeout(1500); }
await q.screenshot({ path: saida });
console.log('erros:', erros.slice(0,5));
await b.close();
