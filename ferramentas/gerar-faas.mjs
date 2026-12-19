// gerar-faas.mjs — figura isométrica "por dentro" do espectrômetro de absorção atômica em chama (Equipamento 3).
// Cada peça vira <g class="cl-part" data-id="..."> com o `id` de src/data/equipamentos/absorcao-atomica.json.
// A ORDEM segue o Skoog (Fig. 9-5 e 9-13a); as MEDIDAS são esquemáticas (sem fonte) e a página avisa.
// Uso: node ferramentas/gerar-faas.mjs  →  src/components/ilustracoes/faas-por-dentro.svg
import { writeFileSync, mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const AQUI = dirname(fileURLToPath(import.meta.url));
const KIT = process.env.ANATOMY_KIT ?? join(AQUI, 'anatomia-kit');
const k = await import(pathToFileURL(join(KIT, 'iso-kit.mjs')).href);
const G = await import(pathToFileURL(join(KIT, 'lathe.mjs')).href);
const SAIDA = join(AQUI, '../src/components/ilustracoes');
mkdirSync(SAIDA, { recursive: true });

const U = 7;
const cm = (v) => v * U;
const ZBASE = cm(1), ZB = cm(10.5); // topo da base; altura do feixe
const XL = cm(-27), LL = cm(8), RL = cm(1.9); // lâmpada
const XCH = cm(-16), RCH = cm(3.2), ZCH = ZB - cm(2.2); // chopper
const XQ0 = cm(-5), XQ1 = cm(5); // fenda do queimador (b = 10 cm)
const ZCAM = cm(2.5), HCAM = cm(3); // câmara de mistura
const ZQ = cm(7), ZQT = cm(8); // base e topo da cabeça do queimador
const XM0 = cm(8), XM1 = cm(18), YREDE = cm(2.5), XREDE = cm(13); // monocromador
const XP = cm(19.5), LP = cm(5.5), RP = cm(1.6); // fotomultiplicadora

const EXP = { lampada: [-55, 0, 0], chopper: [-22, 0, 0], camara: [0, 60, 0], queimador: [0, 0, 45], chama: [0, 0, 100], mono: [30, 0, 0], pmt: [60, 0, 0] };

const caixas = [{ x: cm(-30), y: cm(-8), w: cm(58), d: cm(16) }];
const pontos = [];
for (const c of caixas) {
  pontos.push(...k.boxCorners(c, 0, cm(14)));
  pontos.push(...k.boxCorners({ ...c, x: c.x - 60, w: c.w + 130 }, 0, cm(14)));
  pontos.push(...k.boxCorners({ ...c, y: c.y - 70, d: c.d + 130 }, 0, cm(14)));
  pontos.push(...k.boxCorners(c, 0, cm(14) + 105));
}
const LARG = 680, ALT = 560;
const P = k.fitProjection(pontos, LARG, ALT, { pad: 22, azimuth: 38 });
const at = (p) => k.iso(p, P);
const S = (paths, o) => k.solidSvg(paths, o);
const L = (d, o) => k.lineSvg(d, o);
const FX = G.frameOf([0, 0, 0], [1, 0, 0], [0, 1, 0], [0, 0, 1]); // prismas com eixo x (polígono = [y, z])
const FZ = G.frameOf([0, 0, 0], [0, 0, 1], [1, 0, 0], [0, 1, 0]); // prismas em pé (polígono = [x, y])
const eixoX = [1, 0, 0];

const pecas = [];
function peca(id, corpo, { ex = [0, 0, 0], generico = false, decorativo = false, ordem = 0 } = {}) {
  const [dx, dy] = k.axisVector(P, ex);
  pecas.push({ ordem, html: `<g class="cl-part" data-id="${id}"${generico ? ' data-generico' : ''}${decorativo ? ' data-decorativo' : ''} data-dx="${dx.toFixed(2)}" data-dy="${dy.toFixed(2)}">${corpo}</g>` });
}
// sólido de revolução ao longo de x: perfil [[s, r], ...]
const girar = (x0, y, z, perfil, o = { tone: 'hi' }) => S(G.solidOf(perfil, G.frameAlong([x0, y, z], eixoX), P), o);
const coluna = (x, y, r, z1) => S(k.cylinder(x, y, r, ZBASE, z1 - ZBASE, P, 20), { tone: 'mid' });

/* base (estrutura) */
{
  const BASE = { x: cm(-30), y: cm(-7), w: cm(58), d: cm(14), r: 4 };
  let c = `<path class="iso-halo" d="${k.haloOf(BASE, 0, ZBASE, P)}"/>` + S(k.slabOf(BASE, 0, ZBASE, P, 4, 1), { tone: 'lo' });
  c += L(k.planOutline(k.insetPlan(BASE, 6), ZBASE, P, 4), { tone: 'faint' });
  peca('base_bancada', c, { generico: true, decorativo: true, ordem: 0 });
}

/* lâmpada de cátodo oco: corpo de vidro (contorno), cátodo cilíndrico, ânodo e soquete */
{
  let c = coluna(XL + cm(3.5), 0, cm(0.8), ZB - RL);
  c += girar(XL, 0, ZB, [[0, 0], [0, RL * 1.15], [LL * 0.22, RL * 1.15], [LL * 0.22, RL], [LL, RL * 0.95], [LL, 0]], { tone: 'mid' });
  c += girar(XL + LL * 0.45, 0, ZB, [[0, 0], [0, RL * 0.55], [LL * 0.4, RL * 0.55], [LL * 0.4, RL * 0.3], [0, RL * 0.3]], { tone: 'hi', lit: true }); // cátodo oco
  c += girar(XL + LL - cm(0.25), 0, ZB, [[0, 0], [0, RL * 0.95], [cm(0.25), RL * 0.95], [cm(0.25), 0]], { tone: 'hi', lit: true }); // janela
  peca('lampada_catodo_oco', c, { ex: EXP.lampada, ordem: 10 });
}

/* chopper: disco com dois quadrantes retirados (restam dois), eixo ao longo de x, motor atrás */
{
  const F = G.frameAlong([XCH, 0, ZCH], eixoX);
  const setor = (a0, a1, n = 10) => [[0, 0], ...Array.from({ length: n + 1 }, (_, i) => { const a = a0 + ((a1 - a0) * i) / n; return [Math.cos(a) * RCH, Math.sin(a) * RCH]; })];
  let c = coluna(XCH - cm(1.5), 0, cm(0.9), ZCH);
  c += girar(XCH - cm(2.6), 0, ZCH, [[0, 0], [0, cm(1.1)], [cm(2.2), cm(1.1)], [cm(2.2), 0]], { tone: 'mid' }); // motor
  c += S(G.prismOf(F, setor(0, Math.PI / 2), 0, cm(0.3), P), { tone: 'hi', lit: true });
  c += S(G.prismOf(F, setor(Math.PI, Math.PI * 1.5), 0, cm(0.3), P), { tone: 'hi', lit: true });
  c += girar(XCH - cm(0.4), 0, ZCH, [[0, 0], [0, cm(0.5)], [cm(0.8), cm(0.5)], [cm(0.8), 0]], { tone: 'mid' });
  peca('chopper_modulador', c, { ex: EXP.chopper, ordem: 11 });
}

/* nebulizador e câmara de mistura (parede só em contorno, como vidro), placas defletoras, dreno */
const CAM = { x: cm(-8), y: cm(-3), w: cm(12), d: cm(6), r: 2 };
{
  let c = '';
  for (const [x, y] of k.corners(CAM, 8)) c += S(k.cylinder(x, y, cm(0.45), ZBASE, ZCAM - ZBASE, P, 14), { tone: 'lo' });
  c += S(k.slabOf(CAM, ZCAM, cm(0.3), P, 4), { tone: 'mid' });
  // placas defletoras (duas, em alturas alternadas)
  c += S(k.slabOf({ x: cm(-4.5), y: cm(-2.6), w: cm(0.3), d: cm(5.2), r: 0.3 }, ZCAM + cm(0.3), cm(1.9), P, 2), { tone: 'mid' });
  c += S(k.slabOf({ x: cm(-1.5), y: cm(-2.6), w: cm(0.3), d: cm(5.2), r: 0.3 }, ZCAM + cm(1.1), cm(1.6), P, 2), { tone: 'mid' });
  c += L(k.planOutline(CAM, ZCAM + HCAM, P, 4) + k.rise([CAM.x, CAM.y], ZCAM, ZCAM + HCAM, P) + k.rise([CAM.x + CAM.w, CAM.y], ZCAM, ZCAM + HCAM, P)
    + k.rise([CAM.x, CAM.y + CAM.d], ZCAM, ZCAM + HCAM, P) + k.rise([CAM.x + CAM.w, CAM.y + CAM.d], ZCAM, ZCAM + HCAM, P), { tone: 'mid' });
  // capilar de aspiração (entra pelo lado -y) e dreno com recipiente
  c += S(G.solidOf([[0, 0], [0, cm(0.4)], [cm(4.5), cm(0.4)], [cm(4.5), 0]], G.frameAlong([cm(-6), cm(-7.5), ZCAM + cm(1.4)], [0, 1, 0]), P), { tone: 'hi', lit: true });
  c += S(k.cylinder(cm(2), cm(2), cm(0.35), ZBASE + cm(0.9), ZCAM - ZBASE - cm(0.9), P, 14), { tone: 'mid' });
  c += S(k.cylinder(cm(2), cm(2), cm(1.1), ZBASE, cm(1.2), P, 24), { tone: 'lo' });
  peca('nebulizador_camara', c, { ex: EXP.camara, ordem: 20 });
}

/* queimador: pescoço e cabeça com a fenda comprida (b = 10 cm) */
{
  let c = S(k.slabOf({ x: cm(-3), y: cm(-1.4), w: cm(6), d: cm(2.8), r: 1 }, ZCAM + HCAM, ZQ - ZCAM - HCAM, P, 3), { tone: 'mid' });
  const CAB = { x: XQ0, y: cm(-1), w: XQ1 - XQ0, d: cm(2), r: 2 };
  c += S(k.slabOf(CAB, ZQ, ZQT - ZQ, P, 3, 0.6), { tone: 'hi' });
  c += L(k.planOutline({ x: XQ0 + cm(0.5), y: cm(-0.12), w: XQ1 - XQ0 - cm(1), d: cm(0.24), r: 0.4 }, ZQT, P, 3), { tone: 'lo' }); // a fenda
  peca('queimador_fenda_laminar', c, { ex: EXP.queimador, ordem: 21 });
}

/* chama: duas versões (b = 10 e b = 5 cm); o adaptador mostra uma e esconde a outra */
{
  const perfil = [[-0.5, 8], [0.5, 8], [0.62, 9.5], [0.42, 11.6], [0, 13.2], [-0.42, 11.6], [-0.62, 9.5]].map(([y, z]) => [cm(y), cm(z)]);
  const chama = (x0, x1) => S(G.prismOf(FX, perfil, x0, x1, P), { tone: 'hi', lit: true });
  const c = `<g data-b="10">${chama(XQ0, XQ1)}</g><g data-b="5" style="display:none">${chama(cm(-2.5), cm(2.5))}</g>`;
  peca('chama_atomizadora', c, { ex: EXP.chama, ordem: 40 });
}

/* monocromador: fendas, rede fora do eixo (feixe dobra), carcaça só em contorno */
{
  const ZM = cm(6);
  const CX = { x: XM0 - cm(0.6), y: cm(-4), w: XM1 - XM0 + cm(1.2), d: cm(8.2), r: 2 };
  let c = coluna((XM0 + XM1) / 2, 0, cm(1), ZM);
  c += S(k.slabOf(CX, ZM, cm(0.4), P, 4), { tone: 'lo' });
  c += L(k.planOutline(CX, ZM + cm(9), P, 4) + [[CX.x, CX.y], [CX.x + CX.w, CX.y], [CX.x, CX.y + CX.d], [CX.x + CX.w, CX.y + CX.d]].map((q) => k.rise(q, ZM + cm(0.4), ZM + cm(9), P)).join(''), { tone: 'mid' });
  const fenda = (x) => {
    const alt = cm(2.6), z0 = ZB - alt / 2, larg = cm(1.1), ab = cm(0.5);
    return S(k.slabOf({ x: x - 0.4, y: -ab / 2 - larg, w: 0.8, d: larg, r: 0.2 }, z0, alt, P, 2), { tone: 'mid' })
      + S(k.slabOf({ x: x - 0.4, y: ab / 2, w: 0.8, d: larg, r: 0.2 }, z0, alt, P, 2), { tone: 'mid' });
  };
  c += fenda(XM0 + cm(0.3)) + fenda(XM1 - cm(0.3));
  const lado = cm(3), esp = cm(0.35), z0 = ZB - lado / 2;
  c += S(G.prismOf(FZ, [[XREDE - lado / 2, YREDE - esp / 2], [XREDE + lado / 2, YREDE - esp / 2], [XREDE + lado / 2, YREDE + esp / 2], [XREDE - lado / 2, YREDE + esp / 2]], z0, z0 + lado, P), { tone: 'hi', lit: true });
  let r = '';
  for (let b = -lado / 2 + 2.5; b <= lado / 2 - 2; b += 1.8) r += k.segment([XREDE + b, YREDE - esp / 2, z0 + 3], [XREDE + b, YREDE - esp / 2, z0 + lado - 3], P);
  c += L(r, { tone: 'faint' });
  peca('monocromador', c, { ex: EXP.mono, ordem: 50 });
}

/* fotomultiplicadora: tubo com janela voltada ao feixe e soquete */
{
  let c = coluna(XP + LP * 0.7, 0, cm(0.8), ZB - RP * 1.2);
  c += girar(XP, 0, ZB, [[0, 0], [0, RP], [LP * 0.7, RP], [LP * 0.7, RP * 1.2], [LP, RP * 1.2], [LP, 0]], { tone: 'mid' });
  c += girar(XP, 0, ZB, [[0, 0], [0, RP], [cm(0.25), RP], [cm(0.25), 0]], { tone: 'hi', lit: true }); // janela
  peca('fotomultiplicadora_pmt', c, { ex: EXP.pmt, ordem: 51 });
}

/* feixe: antes da chama, dentro dela e depois (o adaptador escurece o trecho final conforme a absorção) */
{
  const v = ([x, y]) => [x, y, ZB];
  const seg = (pts) => k.wireSvg(at(pts[0]), at(pts[pts.length - 1]), { via: pts.slice(1, -1).map(at), tone: 'lit', flow: true, size: 1 });
  const pre = [[XL + LL, 0], [XCH, 0], [XQ0, 0]].map(v);
  const dentro = [[XQ0, 0], [XQ1, 0]].map(v);
  const pos = [[XQ1, 0], [XM0 + cm(0.3), 0], [XREDE, YREDE], [XM1 - cm(0.3), 0], [XP, 0]].map(v);
  peca('feixe', `<g class="faas-pre">${seg(pre)}</g><g class="faas-dentro">${seg(dentro)}</g><g class="faas-pos">${seg(pos)}</g>`, { ordem: 60 });
}

pecas.sort((a, b) => a.ordem - b.ordem);
const rotulo =
  'Espectrômetro de absorção atômica em chama, em esquema. Ao desmontar, a lâmpada de cátodo oco, o chopper, a câmara de mistura com o nebulizador, ' +
  'o queimador, a chama, o monocromador e a fotomultiplicadora se separam; o feixe da lâmpada atravessa a chama ao longo da fenda do queimador.';
let svg = k.figureSvg({ width: LARG, height: ALT, label: rotulo, body: pecas.map((p) => p.html).join('') });
{
  const tela = [...k.boxCorners({ x: cm(-30) - 4, y: cm(-8), w: cm(58) + 8, d: cm(16) }, -4, cm(15))].map(at);
  const xs = tela.map((q) => q[0]), ys = tela.map((q) => q[1]);
  const cx = (Math.min(...xs) + Math.max(...xs)) / 2, cy = (Math.min(...ys) + Math.max(...ys)) / 2;
  const larg = Math.max(Math.max(...xs) - Math.min(...xs) + 40, (Math.max(...ys) - Math.min(...ys) + 40) * (LARG / ALT));
  const alt = larg * (ALT / LARG);
  const vb = [cx - larg / 2, cy - alt / 2, larg, alt].map((n) => n.toFixed(1)).join(' ');
  svg = svg.replace(`viewBox="0 0 ${LARG} ${ALT}"`, `viewBox="${vb}"`).replace('<svg ', `<svg data-vb-fechado="${vb}" data-vb-aberto="0 0 ${LARG} ${ALT}" `);
}
const geo = { P: { origin: P.origin, scale: P.scale, azimuth: P.azimuth, elevation: P.elevation } };
svg = svg.replace('<svg ', `<svg data-geo="${JSON.stringify(geo).replace(/"/g, '&quot;')}" `);
writeFileSync(join(SAIDA, 'faas-por-dentro.svg'), svg);
console.log('ok:', pecas.length, 'grupos,', (svg.length / 1024).toFixed(0), 'KB');
