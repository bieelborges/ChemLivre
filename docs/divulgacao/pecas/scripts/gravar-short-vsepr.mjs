// Grava a interação do VSEPR no site (vídeo bruto para o short). Uso: node docs/divulgacao/pecas/scripts/gravar-short-vsepr.mjs
import { chromium } from 'playwright-core';
const b = await chromium.launch();
const c = await b.newContext({ viewport:{width:720,height:1280}, recordVideo:{dir:'docs/divulgacao/pecas/short-vsepr/bruto',size:{width:720,height:1280}} });
const p = await c.newPage();
await p.goto('https://chemlivre.com.br/inorganica/vsepr',{waitUntil:'networkidle'});
const t = p.getByText('Pares de elétrons ao redor do átomo central').first();
await t.scrollIntoViewIfNeeded(); await p.evaluate(()=>window.scrollBy(0,-140)); await p.waitForTimeout(1200);
for (const n of ['2 pares','3 pares','4 pares','5 pares','6 pares']) { const btn=p.getByRole('button',{name:n}).first(); if(await btn.count()){await btn.click(); await p.waitForTimeout(500); await p.getByRole("button",{name:"Soltar"}).first().click(); } else console.log('sem',n); await p.waitForTimeout(3600); }
await c.close(); await b.close(); console.log('ok');
