// Monta o reel 1080x1920 da bancada 1 (demonstração em 2x). Uso: node docs/divulgacao/pecas/scripts/montar-reel-bancada.mjs
import { chromium } from 'playwright-core';
import { pathToFileURL } from 'node:url'; import { resolve } from 'node:path'; import { writeFileSync, mkdirSync, rmSync } from 'node:fs'; import { execFileSync } from 'node:child_process';
const raiz=resolve('.'), D='docs/divulgacao/pecas/reel-bancada-coacac';
const F=n=>pathToFileURL(resolve(raiz,'chem-livre-marca/fonts',n)).href, LOGO=pathToFileURL(resolve(raiz,'chem-livre-marca/logos/chem-livre-simbolo.svg')).href;
const css=`@font-face{font-family:GS;src:url(${F('GeistSerif-Variable.woff2')})}@font-face{font-family:HS;src:url(${F('HubotSans-Variable.woff2')})}
*{margin:0;box-sizing:border-box}body{width:1080px;height:1920px;background:transparent;font-family:HS;color:#0E1116}
.topo{position:absolute;top:0;left:0;right:0;height:470px;background:#F6F7F9;padding:140px 80px 0}
.et{display:inline-block;background:#FBE9F0;color:#A82A5A;border-radius:999px;padding:10px 26px;font-size:30px;font-weight:600}
h1{font-family:GS;font-weight:600;font-size:60px;line-height:1.08;margin-top:24px}
.base{position:absolute;top:1445px;left:0;right:0;bottom:0;background:#F6F7F9;padding:50px 80px}
p{font-size:38px;line-height:1.35;color:#2B313B}
.rod{position:absolute;bottom:110px;left:80px;right:80px;display:flex;justify-content:space-between;align-items:center}
.rod span{display:flex;gap:14px;align-items:center;font-family:GS;font-weight:600;font-size:40px}.rod img{height:52px}.url{color:#1F5FD1}
.fim{position:absolute;inset:0;background:#F6F7F9;padding:420px 80px;display:flex;flex-direction:column;gap:40px}
.cta{align-self:flex-start;background:#1F5FD1;color:#fff;border-radius:999px;padding:24px 48px;font-size:44px;font-weight:600}`;
mkdirSync(`${D}/camadas`,{recursive:true});
const b=await chromium.launch(); const p=await b.newPage({viewport:{width:1080,height:1920}});
const foto=async(h,n)=>{const f=resolve(raiz,D,'_c.html');writeFileSync(f,`<!doctype html><meta charset=utf-8><style>${css}</style><body>${h}</body>`);await p.goto(pathToFileURL(f).href);await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(200);await p.screenshot({path:`${D}/camadas/${n}.png`,omitBackground:true});rmSync(f);};
const rod=`<div class="rod"><span><img src="${LOGO}">Chem Livre</span><span class="url">chemlivre.com.br</span></div>`;
await foto(`<div class="topo"><span class="et">Laboratório virtual · Bancada 1</span><h1>Sintetize o [Co(acac)<sub>3</sub>] e meça no espectrofotômetro</h1></div><div class="base"><p>Do balão à curva de calibração, passo a passo, no navegador.</p>${rod}</div>`,'fixa');
await foto(`<div class="fim"><h1 style="font-size:84px">Monte você mesmo: pese, meça, monte a curva.</h1><p>Grátis, sem instalar nada. Com tutorial ou sozinho.</p><span class="cta">chemlivre.com.br/laboratorio</span>${rod}</div>`,'fim');
await b.close();
const v=resolve(D,'bruto/bancada.webm');
const dur=Number(execFileSync('ffprobe',['-v','error','-show_entries','format=duration','-of','csv=p=0',v]).toString());
const ini=3, vel=2, corpo=(dur-ini)/vel, fim=3.5;
const f=`[0:v]trim=start=${ini},setpts=(PTS-STARTPTS)/${vel},fps=30,crop=720:650:0:60,scale=1080:975,pad=1080:1920:0:470:0xF6F7F9[v];[v][1:v]overlay=0:0[a];[a][2:v]overlay=0:0:enable='gte(t,${corpo.toFixed(2)})'[o]`;
execFileSync('ffmpeg',['-loglevel','error','-y','-i',v,'-i',`${D}/camadas/fixa.png`,'-i',`${D}/camadas/fim.png`,'-filter_complex',f.replace('trim=','tpad=stop_mode=clone:stop_duration='+fim*vel+',trim='),'-map','[o]','-t',(corpo+fim).toFixed(2),'-c:v','libx264','-pix_fmt','yuv420p','-crf','18',`${D}/reel-bancada-coacac.mp4`]);
console.log('ok', (corpo+fim).toFixed(1),'s');
