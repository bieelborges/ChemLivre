// gerar-faas.mjs — figura isométrica "por dentro" do espectrômetro de absorção atômica em chama (refeita em 20/12/2026, MOLDE seção 6).
// Cada peça vira <g class="cl-part" data-id="..."> com o `id` de src/data/equipamentos/absorcao-atomica.json.
// Fidelidade: gabinete único de bancada (porta do compartimento da chama no centro, lâmpada à esquerda, monocromador e detector à direita,
// chaminé em cima; referência: capa do manual iCE 3000 e Fig. 1 do manual 240FS). ORDEM das peças: Skoog Fig. 9-5 e 9-13a. MEDIDAS esquemáticas.
// Controles NO aparelho: béqueres de amostra (capilar vai ao escolhido), chave do chopper e chave da cabeça do queimador (data-mostra="grupo=valor").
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
const Z0 = 8;
const zc = (n) => Z0 + cm(n);
const E = cm(1.1);
const C = { x: cm(-26), y: cm(-13), w: cm(52), d: cm(26), r: 3 };
const YF = C.y + C.d;
const ZTOPO = zc(21);
const ZB = zc(11); // altura do feixe
const XL = cm(-23.5), LL = cm(8), RL = cm(1.9); // lâmpada
const XCH = cm(-12), RCH = cm(3.2); // chopper
const XQ0 = cm(-5), XQ1 = cm(5); // fenda do queimador (b = 10 cm)
const ZCAM = zc(1.6), HCAM = cm(3); // câmara de mistura
const ZQ = zc(7), ZQT = zc(8.5); // cabeça do queimador
const XM0 = cm(9), XM1 = cm(18.5), YREDE = cm(2.5), XREDE = cm(13.8); // monocromador
const XP = cm(20), LP = cm(5), RP = cm(1.6); // fotomultiplicadora
const BEQ = [-24, -19, -14, -9].map(cm); // béqueres de amostra (x), na frente
const YBEQ = YF + cm(6);
const AMOSTRAS = ['0', '1', '2.5', '5'];

const EXP = { lampada: [-60, 0, 0], chopper: [-24, 0, 0], camara: [0, 55, 0], queimador: [0, 0, 50], chama: [0, 0, 105], mono: [32, 0, 0], pmt: [65, 0, 0], frente: [0, 110, 0], tampo: [0, 0, 300], lateral: [120, 0, 0], painel: [0, 105, 0] };
const SOBE = (n) => [0, 0, n];

const pontos = [
  ...k.boxCorners({ ...C, d: C.d + cm(12) }, 0, ZTOPO), ...k.boxCorners(C, 0, ZTOPO + EXP.tampo[2]),
  [C.x - 60, 0, 0], [C.x + C.w + 130, 0, ZTOPO], [0, YF + 124, 0],
];
const LARG = 680, ALT = 560;
const P = k.fitProjection(pontos, LARG, ALT, { pad: 22, azimuth: 32 });
const at = (p) => k.iso(p, P);
const S = (paths, o) => k.solidSvg(paths, o);
const L = (d, o) => k.lineSvg(d, o);
const FX = G.frameOf([0, 0, 0], [1, 0, 0], [0, 1, 0], [0, 0, 1]);
const FZ = G.frameOf([0, 0, 0], [0, 0, 1], [1, 0, 0], [0, 1, 0]);
const eixoX = [1, 0, 0];

const pecas = [];
function peca(id, corpo, { ex = [0, 0, 0], generico = false, decorativo = false, some = false, ordem = 0 } = {}) {
  const [dx, dy] = k.axisVector(P, ex);
  pecas.push({ ordem, html: `<g class="cl-part" data-id="${id}"${generico ? ' data-generico' : ''}${decorativo ? ' data-decorativo' : ''}${some ? ' data-some' : ''} data-dx="${dx.toFixed(2)}" data-dy="${dy.toFixed(2)}">${corpo}</g>` });
}
const girar = (x0, y, z, perfil, o = { tone: 'hi' }) => S(G.solidOf(perfil, G.frameAlong([x0, y, z], eixoX), P), o);
const coluna = (x, y, r, z1) => S(k.cylinder(x, y, r, Z0, z1 - Z0, P, 20), { tone: 'mid' });
const placa = (x0, x1, y, z0, z1, esp, tone = 'hi') => S(k.slabOf({ x: x0, y, w: x1 - x0, d: esp, r: 0.8 }, z0, z1 - z0, P, 2, 0.4), { tone });
const texto = (p, t, { size = 7, saida = '', cor = 'var(--anatomy-lit)' } = {}) => {
  const [x, y] = at(p);
  return `<text class="cl-mono"${saida ? ` data-saida="${saida}"` : ''} x="${x.toFixed(1)}" y="${y.toFixed(1)}" text-anchor="middle" style="font-size:${size}px;font-weight:600;fill:${cor};pointer-events:none">${t}</text>`;
};
const reta = (a, b, o) => `M${at(a).map((n) => n.toFixed(1)).join(' ')}L${at(b).map((n) => n.toFixed(1)).join(' ')}`;
// chave de duas posições na face da frente: a alavanca aparece em cima (valor `a`) ou embaixo (valor `b`)
function chave(grupo, a, b, xc, zcen, y) {
  let c = S(k.slabOf({ x: xc - cm(0.9), y, w: cm(1.8), d: cm(0.4), r: 0.5 }, zcen - cm(1.5), cm(3), P, 2), { tone: 'lo' });
  c += S(G.disc(0, cm(0.3), cm(0.5), G.frameAlong([xc, y + cm(0.4), zcen], [0, 1, 0]), P), { tone: 'mid' });
  for (const [v, dz] of [[a, 1], [b, -1]]) {
    const ponta = at([xc, y + cm(1.2), zcen + dz * cm(1.1)]);
    c += `<g data-mostra="${grupo}=${v}"${v === a ? '' : ' style="display:none"'}>${L(reta([xc, y + cm(0.7), zcen], [xc, y + cm(1.2), zcen + dz * cm(1.1)]), { tone: 'lit', free: true })}<circle cx="${ponta[0].toFixed(1)}" cy="${ponta[1].toFixed(1)}" r="2.4" style="fill:var(--anatomy-lit);stroke:none"/></g>`;
  }
  return `<g data-escolha="${grupo}" data-ciclo="${a},${b}">${c}</g>`;
}

/* ============================================================ base com bancada, carcaça (estrutura) */
{
  const BASE = { x: C.x - cm(2), y: C.y, w: C.w + cm(4), d: C.d + cm(12), r: 4 };
  let c = `<path class="iso-halo" d="${k.haloOf(BASE, 0, Z0, P)}"/>` + S(k.slabOf(BASE, 0, Z0, P, 4, 1), { tone: 'lo' });
  c += L(k.planOutline(k.insetPlan(BASE, 6), Z0, P, 4), { tone: 'faint' });
  peca('base_bancada', c, { generico: true, decorativo: true, ordem: 0 });
}
{
  const h = ZTOPO - Z0;
  let c = S(k.slabOf({ x: C.x, y: C.y, w: C.w, d: E, r: 1 }, Z0, h, P, 2, 0.5), { tone: 'mid' });
  c += S(k.slabOf({ x: C.x, y: C.y, w: E, d: C.d, r: 1 }, Z0, h, P, 2, 0.5), { tone: 'mid' });
  peca('carcaca', c, { generico: true, decorativo: true, some: true, ordem: 1 });
  peca('carcaca', S(k.slabOf({ x: C.x + C.w - E, y: C.y, w: E, d: C.d, r: 1 }, Z0, h, P, 2, 0.5), { tone: 'mid' }), { generico: true, decorativo: true, some: true, ex: EXP.lateral, ordem: 60 });
}

/* ============================================================ lâmpada de cátodo oco */
{
  let c = coluna(XL + cm(3.5), 0, cm(0.8), ZB - RL);
  c += girar(XL, 0, ZB, [[0, 0], [0, RL * 1.15], [LL * 0.22, RL * 1.15], [LL * 0.22, RL], [LL, RL * 0.95], [LL, 0]], { tone: 'mid' });
  c += girar(XL + LL * 0.45, 0, ZB, [[0, 0], [0, RL * 0.55], [LL * 0.4, RL * 0.55], [LL * 0.4, RL * 0.3], [0, RL * 0.3]], { tone: 'hi', lit: true });
  c += girar(XL + LL - cm(0.25), 0, ZB, [[0, 0], [0, RL * 0.95], [cm(0.25), RL * 0.95], [cm(0.25), 0]], { tone: 'hi', lit: true });
  peca('lampada_catodo_oco', c, { ex: EXP.lampada, ordem: 10 });
}

/* ============================================================ chopper (disco com dois quadrantes) e a chave dele no painel */
{
  const F = G.frameAlong([XCH, 0, ZB], eixoX);
  const setor = (a0, a1, n = 10) => [[0, 0], ...Array.from({ length: n + 1 }, (_, i) => { const a = a0 + ((a1 - a0) * i) / n; return [Math.cos(a) * RCH, Math.sin(a) * RCH]; })];
  let c = coluna(XCH - cm(1.5), 0, cm(0.9), ZB);
  c += girar(XCH - cm(2.6), 0, ZB, [[0, 0], [0, cm(1.1)], [cm(2.2), cm(1.1)], [cm(2.2), 0]], { tone: 'mid' });
  c += S(G.prismOf(F, setor(0, Math.PI / 2), 0, cm(0.3), P), { tone: 'hi', lit: true });
  c += S(G.prismOf(F, setor(Math.PI, Math.PI * 1.5), 0, cm(0.3), P), { tone: 'hi', lit: true });
  c += girar(XCH - cm(0.4), 0, ZB, [[0, 0], [0, cm(0.5)], [cm(0.8), cm(0.5)], [cm(0.8), 0]], { tone: 'mid' });
  peca('chopper_modulador', c, { ex: EXP.chopper, ordem: 11 });
}

/* ============================================================ painel de controle (fica ao desmontar): mostrador de A e as duas chaves */
{
  const x0 = cm(12), x1 = cm(25), y = YF;
  let c = placa(x0, x1, y, zc(3), zc(19.5), cm(0.9), 'hi');
  c += S(k.slabOf({ x: x0 + cm(1), y: y + cm(0.9), w: x1 - x0 - cm(2), d: cm(0.3), r: 0.5 }, zc(15.2), cm(3.2), P, 2), { tone: 'lo' });
  c += texto([(x0 + x1) / 2, y + cm(1.4), zc(16.5)], 'A = 0,100', { size: 8, saida: 'abs' });
  c += chave('chopper', 'on', 'off', cm(15), zc(9.5), y + cm(0.9));
  c += chave('fenda', '10', '5', cm(22), zc(9.5), y + cm(0.9));
  c += texto([cm(15), y + cm(1.4), zc(5)], 'CHOPPER', { size: 7, cor: 'var(--anatomy-mid)' });
  c += texto([cm(22), y + cm(1.4), zc(5)], 'FENDA', { size: 7, cor: 'var(--anatomy-mid)' });
  c += texto([cm(15), y + cm(1.4), zc(12.8)], 'lig.', { size: 7, saida: 'chopper' });
  c += texto([cm(22), y + cm(1.4), zc(12.8)], '10 cm', { size: 7, saida: 'fenda' });
  peca('chopper_modulador', c, { ex: EXP.painel, ordem: 52 });
}

/* ============================================================ nebulizador e câmara de mistura */
const CAM = { x: cm(-8), y: cm(-3), w: cm(12), d: cm(6), r: 2 };
{
  let c = '';
  for (const [x, y] of k.corners(CAM, 8)) c += S(k.cylinder(x, y, cm(0.45), Z0, ZCAM - Z0, P, 14), { tone: 'lo' });
  c += S(k.slabOf(CAM, ZCAM, cm(0.3), P, 4), { tone: 'mid' });
  c += S(k.slabOf({ x: cm(-4.5), y: cm(-2.6), w: cm(0.3), d: cm(5.2), r: 0.3 }, ZCAM + cm(0.3), cm(1.9), P, 2), { tone: 'mid' });
  c += S(k.slabOf({ x: cm(-1.5), y: cm(-2.6), w: cm(0.3), d: cm(5.2), r: 0.3 }, ZCAM + cm(1.1), cm(1.6), P, 2), { tone: 'mid' });
  c += L(k.planOutline(CAM, ZCAM + HCAM, P, 4) + [[CAM.x, CAM.y], [CAM.x + CAM.w, CAM.y], [CAM.x, CAM.y + CAM.d], [CAM.x + CAM.w, CAM.y + CAM.d]].map((q) => k.rise(q, ZCAM, ZCAM + HCAM, P)).join(''), { tone: 'mid' });
  // capilar (parte de dentro): da parede da frente ao nebulizador; dreno atrás
  c += k.wireSvg(at([cm(-8), YF - E, ZCAM + cm(1.4)]), at([cm(-6), cm(2.4), ZCAM + cm(1.4)]), { tone: 'lit', flow: true, size: 1 });
  c += S(k.cylinder(cm(2), cm(-1.5), cm(0.35), Z0 + cm(0.9), ZCAM - Z0 - cm(0.9), P, 14), { tone: 'mid' });
  c += S(k.cylinder(cm(2), cm(-1.5), cm(1.1), Z0, cm(1.2), P, 24), { tone: 'lo' });
  peca('nebulizador_camara', c, { ex: EXP.camara, ordem: 20 });
}
{
  // béqueres de amostra (fora do aparelho, na frente) e o capilar que vai ao escolhido
  let c = '';
  const ZT = Z0 + cm(3);
  AMOSTRAS.forEach((v, i) => {
    const x = BEQ[i];
    let b = S(k.cylinder(x, YBEQ, cm(1.5), Z0, cm(3.4), P, 20, 0.6), { tone: 'hi' });
    b += `<g style="opacity:${0.35 + 0.2 * i}">${S(k.cylinder(x, YBEQ, cm(1.3), Z0 + cm(0.2), cm(2), P, 20), { tone: 'lo' })}</g>`;
    b += texto([x, YBEQ + cm(2.6), Z0 + cm(0.1)], v.replace('.', ','), { size: 7, cor: 'var(--anatomy-mid)' });
    b += `<g data-mostra="conc=${v}"${v === AMOSTRAS[1] ? '' : ' style="display:none"'}>${L(k.ring(x, YBEQ, cm(2.2), Z0 + 0.5, P, 28), { tone: 'lit', free: true })}</g>`;
    c += `<g data-escolha="conc" data-valor="${v}">${b}</g>`;
    c += `<g data-mostra="conc=${v}"${v === AMOSTRAS[1] ? '' : ' style="display:none"'}>${k.wireSvg(at([x, YBEQ, ZT + cm(0.5)]), at([cm(-8), YF, ZCAM + cm(1.4)]), { via: [at([x, YBEQ, ZT + cm(3)]), at([cm(-8), YBEQ, ZT + cm(3)])], tone: 'lit', flow: true, size: 1 })}</g>`;
  });
  peca('nebulizador_camara', c, { ex: EXP.camara, ordem: 53 });
}

/* ============================================================ queimador e chama */
{
  let c = S(k.slabOf({ x: cm(-3), y: cm(-1.4), w: cm(6), d: cm(2.8), r: 1 }, ZCAM + HCAM, ZQ - ZCAM - HCAM, P, 3), { tone: 'mid' });
  const cabeca = (x0, x1) => S(k.slabOf({ x: x0, y: cm(-1), w: x1 - x0, d: cm(2), r: 2 }, ZQ, ZQT - ZQ, P, 3, 0.6), { tone: 'hi' })
    + L(k.planOutline({ x: x0 + cm(0.5), y: cm(-0.12), w: x1 - x0 - cm(1), d: cm(0.24), r: 0.4 }, ZQT, P, 3), { tone: 'lo' });
  c += `<g data-mostra="fenda=10">${cabeca(XQ0, XQ1)}</g><g data-mostra="fenda=5" style="display:none">${cabeca(cm(-2.5), cm(2.5))}</g>`;
  peca('queimador_fenda_laminar', c, { ex: EXP.queimador, ordem: 21 });
}
{
  const perfil = [[-0.5, 8.5], [0.5, 8.5], [0.62, 10], [0.42, 12.1], [0, 13.7], [-0.42, 12.1], [-0.62, 10]].map(([y, z]) => [cm(y), zc(z)]);
  const chama = (x0, x1) => S(G.prismOf(FX, perfil, x0, x1, P), { tone: 'hi', lit: true });
  peca('chama_atomizadora', `<g data-mostra="fenda=10">${chama(XQ0, XQ1)}</g><g data-mostra="fenda=5" style="display:none">${chama(cm(-2.5), cm(2.5))}</g>`, { ex: EXP.chama, ordem: 40 });
}

/* ============================================================ monocromador e fotomultiplicadora */
{
  const ZM = zc(5);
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
{
  let c = coluna(XP + LP * 0.7, 0, cm(0.8), ZB - RP * 1.2);
  c += girar(XP, 0, ZB, [[0, 0], [0, RP], [LP * 0.7, RP], [LP * 0.7, RP * 1.2], [LP, RP * 1.2], [LP, 0]], { tone: 'mid' });
  c += girar(XP, 0, ZB, [[0, 0], [0, RP], [cm(0.25), RP], [cm(0.25), 0]], { tone: 'hi', lit: true });
  peca('fotomultiplicadora_pmt', c, { ex: EXP.pmt, ordem: 51 });
}

/* ============================================================ feixe */
{
  const v = ([x, y]) => [x, y, ZB];
  const seg = (pts) => k.wireSvg(at(pts[0]), at(pts[pts.length - 1]), { via: pts.slice(1, -1).map(at), tone: 'lit', flow: true, size: 1 });
  const pre = [[XL + LL, 0], [XCH, 0], [XQ0, 0]].map(v);
  const dentro = [[XQ0, 0], [XQ1, 0]].map(v);
  const pos = [[XQ1, 0], [XM0 + cm(0.3), 0], [XREDE, YREDE], [XM1 - cm(0.3), 0], [XP, 0]].map(v);
  peca('feixe', `<g class="faas-pre">${seg(pre)}</g><g class="faas-dentro">${seg(dentro)}</g><g class="faas-pos">${seg(pos)}</g>`, { ordem: 45 });
}

/* ============================================================ frente (portas), chaminé e tampo */
{
  let c = placa(C.x, C.x + C.w, YF - E, Z0, ZTOPO, E, 'hi');
  c += placa(cm(-12), cm(10.5), YF, zc(2), zc(19.5), cm(0.7), 'hi'); // porta do compartimento da chama
  c += S(k.cylinder(cm(9.3), YF + cm(0.7), cm(0.45), zc(7), cm(6), P, 12), { tone: 'mid' }); // puxador
  // visor da porta: dá para ver o queimador e a chama com o aparelho fechado
  c += placa(cm(-9), cm(5), YF + cm(0.7), zc(4.5), zc(14), cm(0.2), 'lo');
  {
    const yv = YF + cm(0.95), xs0 = cm(-2), zb = zc(5.2);
    const pt = (dx, dz) => at([xs0 + cm(dx), yv, zb + cm(dz)]).map((n) => n.toFixed(1)).join(' ');
    c += `<path d="M${pt(-1.2, 0)}L${pt(1.2, 0)}L${pt(1.2, 0.8)}L${pt(-1.2, 0.8)}Z" style="fill:var(--anatomy-mid);stroke:none"/>`; // cabeça do queimador
    c += `<path d="M${pt(-1, 0.8)}C${pt(-1.2, 2.2)} ${pt(-0.3, 2.6)} ${pt(0, 4.6)}C${pt(0.3, 2.6)} ${pt(1.2, 2.2)} ${pt(1, 0.8)}Z" style="fill:var(--anatomy-lit);fill-opacity:0.85;stroke:var(--anatomy-lit)"/>`;
  }
  c += placa(cm(-25), cm(-13.5), YF, zc(3), zc(17), cm(0.5), 'hi'); // tampa do compartimento das lâmpadas
  peca('painel_frontal', c, { generico: true, decorativo: true, some: true, ex: EXP.frente, ordem: 50 });
  let t = S(k.slabOf({ ...C, r: 1 }, ZTOPO, cm(1), P, 2, 0.6), { tone: 'hi' });
  t += L(k.planOutline(k.insetPlan(C, 5), ZTOPO + cm(1), P, 2), { tone: 'faint' });
  t += S(k.cylinder(0, 0, cm(3.2), ZTOPO + cm(1), cm(5), P, 28, 0.4), { tone: 'mid' }); // chaminé de exaustão
  t += S(k.cylinder(0, 0, cm(3.8), ZTOPO + cm(6), cm(0.8), P, 28), { tone: 'hi' });
  peca('tampo', t, { generico: true, decorativo: true, some: true, ex: EXP.tampo, ordem: 55 });
}

/* ============================================================ saída */
pecas.sort((a, b) => a.ordem - b.ordem);
const rotulo =
  'Espectrômetro de absorção atômica em chama, em esquema. Gabinete de bancada com porta do compartimento da chama, painel com mostrador e duas chaves, e três béqueres de amostra na frente. ' +
  'Ao desmontar, a lâmpada, o chopper, a câmara de mistura com o nebulizador, o queimador, a chama, o monocromador e a fotomultiplicadora se separam; o feixe atravessa a chama ao longo da fenda.';
let svg = k.figureSvg({ width: LARG, height: ALT, label: rotulo, body: pecas.map((p) => p.html).join('') });
{
  const tela = [...k.boxCorners({ x: C.x - 6, y: C.y - 4, w: C.w + 12, d: C.d + cm(10) }, -4, ZTOPO + cm(3))].map(at);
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
