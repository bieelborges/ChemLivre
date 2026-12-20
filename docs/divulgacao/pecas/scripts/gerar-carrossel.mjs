// Gera o carrossel-piloto (1080x1350) a partir de slides HTML com os tokens e fontes da marca.
// Uso: node docs/divulgacao/pecas/scripts/gerar-carrossel.mjs
import { chromium } from 'playwright-core';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
const raiz = resolve('.');
const F = n => pathToFileURL(resolve(raiz, 'chem-livre-marca/fonts', n)).href;
const CAP = n => pathToFileURL(resolve(raiz, 'docs/divulgacao/pecas/capturas', n)).href;
const LOGO = pathToFileURL(resolve(raiz, 'chem-livre-marca/logos/chem-livre-simbolo.svg')).href;
const css = `
@font-face{font-family:GS;src:url(${F('GeistSerif-Variable.woff2')})}
@font-face{font-family:HS;src:url(${F('HubotSans-Variable.woff2')})}
@font-face{font-family:GM;src:url(${F('GeistMono-Variable.woff2')})}
*{box-sizing:border-box;margin:0}
body{width:1080px;height:1350px;background:#F6F7F9;color:#0E1116;font-family:HS;padding:96px 88px;display:flex;flex-direction:column;gap:40px;position:relative}
.et{align-self:flex-start;background:#FBE9F0;color:#A82A5A;border-radius:999px;padding:10px 26px;font-size:28px;font-weight:600}
h1{font-family:GS;font-weight:600;font-size:84px;line-height:1.05;letter-spacing:-1px}
h2{font-family:GS;font-weight:600;font-size:64px;line-height:1.1}
p{font-size:38px;line-height:1.4;color:#2B313B}
.m{font-family:GM}
.fig{flex:1;border:2px solid #E3E6EB;border-radius:24px;background:#fff center/cover no-repeat}
.rod{position:absolute;left:88px;right:88px;bottom:56px;display:flex;justify-content:space-between;align-items:center;font-size:26px;color:#4A5260}
.rod b{display:flex;gap:12px;align-items:center;font-family:GS;color:#0E1116;font-size:30px}
.rod img{height:40px}
.fonte{font-size:24px;color:#4A5260}
.cta{background:#1F5FD1;color:#fff;border-radius:999px;padding:24px 48px;font-size:40px;font-weight:600;align-self:flex-start}
.grande{font-family:GM;font-size:56px;line-height:1.6}
.d{color:#1F5FD1}
`;
const rod = n => `<div class="rod"><b><img src="${LOGO}">Chem Livre</b><span>${n}/7</span></div>`;
const S = [
`<span class="et">Inorgânica · Campo cristalino</span><h1>Spin alto ou spin baixo?</h1><p>Quem decide não é decoreba. É uma comparação entre duas energias.</p><div class="fig" style="background-image:url(${CAP('campo.png')});background-position:0 34%;background-size:120%"></div>`,
`<h2>Cinco orbitais d, dois níveis</h2><p>No íon livre, os cinco orbitais d têm a mesma energia. Com seis ligantes num octaedro, dois sobem (e<sub>g</sub>) e três descem (t<sub>2g</sub>).</p><p>A distância entre os níveis se chama <b>Δ<sub>o</sub></b>.</p><div class="fig" style="background-image:url(${CAP('campo-2.png')});background-position:0 92%;background-size:115%"></div>`,
`<h2>Cada elétron novo faz uma escolha</h2><p class="grande">subir para e<sub>g</sub> → custa <span class="d">Δ<sub>o</sub></span><br>emparelhar em t<sub>2g</sub> → custa <span class="d">P</span></p><p>P é a energia de emparelhamento: o preço de dividir um orbital com outro elétron.</p>`,
`<h2>A regra</h2><p class="grande">Δ<sub>o</sub> &gt; P → <b>spin baixo</b><br>Δ<sub>o</sub> &lt; P → <b>spin alto</b></p><p>Isso muda o número de elétrons desemparelhados e, com ele, o magnetismo do complexo.</p><p class="fonte">Miessler, Fischer e Tarr, Química Inorgânica, 5ª ed., p. 363–366.</p>`,
`<h2>Agora a exceção</h2><p>O [Co(H<sub>2</sub>O)<sub>6</sub>]<sup>3+</sup> tem Δ<sub>o</sub> menor que P e, mesmo assim, é de spin baixo.</p><p>A comparação Δ<sub>o</sub> × P é uma aproximação. Quem dá a palavra final é a medida magnética.</p><p class="fonte">Miessler, 5ª ed., p. 365.</p>`,
`<h2>Teste você mesmo</h2><p>No site, você escolhe o íon, coloca os elétrons um a um e vê o diagrama, a EECC e o momento magnético mudarem.</p><div class="fig" style="background-image:url(${CAP('campo.png')});background-position:0 60%;background-size:130%"></div>`,
`<h1>Química de nível superior, de graça e visual.</h1><p>18 módulos de Inorgânica e um laboratório virtual com 4 bancadas.</p><span class="cta">chemlivre.com.br</span><p class="fonte">Salve para revisar antes da prova.</p>`,
];
const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1080, height: 1350 } });
for (let i = 0; i < S.length; i++) {
  { const h=resolve(raiz,"docs/divulgacao/pecas/_slide.html"); (await import("node:fs")).writeFileSync(h,`<!doctype html><meta charset=utf-8><style>${css}</style><body>${S[i]}${rod(i+1)}</body>`); await p.goto(pathToFileURL(h).href,{waitUntil:"load"}); }
  await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(300);
  await p.screenshot({ path: `docs/divulgacao/pecas/carrossel-campo-cristalino/slide-${i+1}.png` });
}
await b.close(); console.log('ok');
