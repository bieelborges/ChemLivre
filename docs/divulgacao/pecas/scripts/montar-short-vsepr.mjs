// Monta o short 1080x1920 do VSEPR: camadas PNG (marca) + vídeo bruto. Uso: node docs/divulgacao/pecas/scripts/montar-short-vsepr.mjs
import { chromium } from 'playwright-core';
import { pathToFileURL } from 'node:url'; import { resolve } from 'node:path'; import { writeFileSync } from 'node:fs'; import { execFileSync } from 'node:child_process';
const raiz=resolve('.'), D='docs/divulgacao/pecas/short-vsepr';
const F=n=>pathToFileURL(resolve(raiz,'chem-livre-marca/fonts',n)).href, LOGO=pathToFileURL(resolve(raiz,'chem-livre-marca/logos/chem-livre-simbolo.svg')).href;
const css=`@font-face{font-family:GS;src:url(${F('GeistSerif-Variable.woff2')})}@font-face{font-family:HS;src:url(${F('HubotSans-Variable.woff2')})}@font-face{font-family:GM;src:url(${F('GeistMono-Variable.woff2')})}
*{margin:0;box-sizing:border-box}body{width:1080px;height:1920px;background:transparent;font-family:HS;color:#0E1116}
.topo{position:absolute;top:0;left:0;right:0;height:540px;background:#F6F7F9;padding:150px 80px 0}
.et{display:inline-block;background:#FBE9F0;color:#A82A5A;border-radius:999px;padding:10px 26px;font-size:30px;font-weight:600}
h1{font-family:GS;font-weight:600;font-size:80px;line-height:1.08;margin-top:28px}
.base{position:absolute;top:1420px;left:0;right:0;bottom:0;background:#F6F7F9;padding:60px 80px}
.leg{font-family:GM;font-size:46px}.leg b{color:#1F5FD1}.sub{font-size:36px;color:#2B313B;margin-top:18px}
.rod{position:absolute;bottom:110px;left:80px;right:80px;display:flex;justify-content:space-between;align-items:center;font-size:34px}
.rod span{display:flex;gap:14px;align-items:center;font-family:GS;font-weight:600;font-size:40px}.rod img{height:52px}.url{color:#1F5FD1;font-weight:600}`;
const legs=[['2 pares','linear, 180°'],['3 pares','trigonal plana, 120°'],['4 pares','tetraédrica, 109,5°'],['5 pares','bipirâmide trigonal, 90° e 120°'],['6 pares','octaédrica, 90° e 180°']];
const b=await chromium.launch(); const p=await b.newPage({viewport:{width:1080,height:1920}});
const foto=async(html,n)=>{const h=resolve(raiz,D,'_c.html');writeFileSync(h,`<!doctype html><meta charset=utf-8><style>${css}</style><body>${html}</body>`);await p.goto(pathToFileURL(h).href);await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(200);await p.screenshot({path:`${D}/camadas/${n}.png`,omitBackground:true});};
execFileSync('mkdir',['-p',`${D}/camadas`]);
await foto(`<div class="topo"><span class="et">Inorgânica · VSEPR</span><h1>Por que cada molécula tem a forma que tem?</h1></div><div class="base"><div class="rod"><span><img src="${LOGO}">Chem Livre</span><span class="url">chemlivre.com.br</span></div></div>`,'fixa');
for(const [i,[a,c]] of legs.entries()) await foto(`<div class="base" style="background:transparent"><p class="leg"><b>${a}</b> → ${c}</p><p class="sub">Os pares se repelem e se afastam o máximo possível.</p></div>`,'leg'+i);
await b.close(); execFileSync('rm',[`${D}/_c.html`]);
// vídeo: corta a área do recurso (720x600 a partir de y=130), amplia para 1080x900 e põe no meio
const seg=4.1, ini=2.2; const ins=[], ov=[];
legs.forEach((_,i)=>{ins.push('-i',`${D}/camadas/leg${i}.png`);});
let f=`[0:v]trim=start=${ini},setpts=PTS-STARTPTS,crop=720:600:0:130,scale=1080:900,pad=1080:1920:0:520:0xF6F7F9[v];[v][1:v]overlay=0:0[a0]`;
legs.forEach((_,i)=>{f+=`;[a${i}][${i+2}:v]overlay=0:0:enable='between(t,${(i*seg).toFixed(1)},${((i+1)*seg).toFixed(1)})'[a${i+1}]`;});
execFileSync('ffmpeg',['-loglevel','error','-y','-i',`${D}/bruto/vsepr.webm`,'-i',`${D}/camadas/fixa.png`,...ins,'-filter_complex',f,'-map',`[a${legs.length}]`,'-t',String(legs.length*seg),'-r','30','-c:v','libx264','-pix_fmt','yuv420p','-crf','18',`${D}/short-vsepr.mp4`]);
console.log('ok');
