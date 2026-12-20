// Grava a bancada 1 ([Co(acac)3]) em modo Demonstração. Uso: node docs/divulgacao/pecas/scripts/gravar-reel-bancada.mjs
import { chromium } from 'playwright-core';
const D='docs/divulgacao/pecas/reel-bancada-coacac/bruto';
const b=await chromium.launch({args:['--use-gl=angle','--enable-unsafe-swiftshader']});
const c=await b.newContext({viewport:{width:720,height:1280},recordVideo:{dir:D,size:{width:720,height:1280}}});
const p=await c.newPage();
await p.goto('https://chemlivre.com.br/laboratorio/co-acac3',{waitUntil:'networkidle'});
await p.getByRole('button',{name:'Demonstração'}).first().click(); await p.waitForTimeout(800);
await p.waitForTimeout(2500);
await p.getByRole('button',{name:'▶ Reproduzir'}).first().click();
await p.waitForTimeout(Number(process.env.SEG||90)*1000);
await c.close(); await b.close(); console.log('ok');
