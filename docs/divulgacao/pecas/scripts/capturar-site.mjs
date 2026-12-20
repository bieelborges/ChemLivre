import { chromium } from 'playwright-core';
const out=process.argv[2];
const b=await chromium.launch();
const p=await b.newPage({viewport:{width:1080,height:1350},deviceScaleFactor:1});
for (const [n,u] of [['home','/'],['campo','/inorganica/campo-cristalino-e-campo-ligante'],['vsepr','/inorganica/vsepr'],['lab','/laboratorio'],['coacac','/laboratorio/co-acac3'],['simetria','/inorganica/simetria'],['inorg','/inorganica']]){
 try{await p.goto('https://chemlivre.com.br'+u,{waitUntil:'networkidle',timeout:45000});await p.waitForTimeout(1500);
 await p.screenshot({path:`${out}/${n}.png`});
 await p.evaluate(()=>window.scrollBy(0,1100));await p.waitForTimeout(800);await p.screenshot({path:`${out}/${n}-2.png`});console.log('ok',n);}catch(e){console.log('erro',n,e.message)}
}
await b.close();
