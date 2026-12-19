// gerar-cg.mjs — figura isométrica "por dentro" do cromatógrafo a gás com detector de ionização em chama (CG-FID), Equipamento 6.
// `data-id` de cada peça = `id` de src/data/equipamentos/cromatografo-gasoso.json (nome, função e fonte vêm de lá).
// Fidelidade: ORDEM dos módulos segue Skoog Fig. 27-1 (p. 621–622), 27-3 (p. 622) e 27-6 (p. 625). MEDIDAS esquemáticas (sem fonte).
// Uso: node ferramentas/gerar-cg.mjs   → src/components/ilustracoes/cg-por-dentro.svg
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
const E = 3;
const CAIXA = { x: cm(-27), y: cm(-12), w: cm(54), d: cm(24), r: 4 };
const H = cm(16);
const Z0 = 8; // topo da base
const ZT = Z0 + cm(3); // altura da tubulação e da coluna
const EXP = { tampo: [0, 0, 300], painel: [0, 110, 0], lateral: [120, 0, 0] };
const SOBE = (n) => [0, 0, n];

const pontos = [
  ...k.boxCorners(CAIXA, 0, H), ...k.boxCorners(CAIXA, EXP.tampo[2], H + EXP.tampo[2]),
  [CAIXA.x, CAIXA.y + CAIXA.d + 124, 0], [CAIXA.x + CAIXA.w, CAIXA.y + CAIXA.d + 124, H],
  ...k.boxCorners({ ...CAIXA, x: CAIXA.x + EXP.lateral[0] }, 0, H),
  [cm(-8), 0, Z0 + cm(8) + 150],
];
const LARG = 680, ALT = 560;
const P = k.fitProjection(pontos, LARG, ALT, { pad: 22, azimuth: 30 });
const at = (p) => k.iso(p, P);
const S = (paths, o) => k.solidSvg(paths, o);
const L = (d, o) => k.lineSvg(d, o);
const [VX, VY] = k.towardViewer(P);
const NX = -VY, NY = VX;

const pecas = [];
function peca(id, corpo, { ex = [0, 0, 0], generico = false, decorativo = false, some = false, ordem = 0 } = {}) {
  const [dx, dy] = k.axisVector(P, ex);
  pecas.push({ ordem, html: `<g class="cl-part" data-id="${id}"${generico ? ' data-generico' : ''}${decorativo ? ' data-decorativo' : ''}${some ? ' data-some' : ''} data-dx="${dx.toFixed(2)}" data-dy="${dy.toFixed(2)}">${corpo}</g>` });
}
const liquido = (d, extra = '') => `<path class="cl-solucao" d="${d}"${extra}/>`;
const FX = G.frameOf([0, 0, 0], [1, 0, 0], [0, 1, 0], [0, 0, 1]);
const prismaX = (poli, x0, x1) => G.prismOf(FX, poli, x0, x1, P);
const retY = (yc, zc, ry, rz) => [[yc - ry, zc - rz], [yc + ry, zc - rz], [yc + ry, zc + rz], [yc - ry, zc + rz]];
const caixa = (xc, yc, w, d, h, tone = 'lo', z = Z0) => S(k.slabOf({ x: xc - w / 2, y: yc - d / 2, w, d, r: 1.5 }, z, h, P, 3, 0.5), { tone });
const tubo = (a, b, via = [], extra = {}) => k.wireSvg(at(a), at(b), { via: via.map(at), tone: 'lit', flow: true, size: 1, ...extra });

/* ============================================================ estrutura */
{
  let c = `<path class="iso-halo" d="${k.haloOf(CAIXA, 0, 8, P)}"/>`;
  c += S(k.slabOf(CAIXA, 0, 8, P, 4, 1), { tone: 'lo' });
  c += L(k.planOutline(k.insetPlan(CAIXA, 6), 8, P, 4), { tone: 'faint' });
  for (const [x, y] of k.corners(CAIXA, 14)) c += S(k.cylinder(x, y, 7, -4, 4, P, 20), { tone: 'lo' });
  peca('base_bancada', c, { generico: true, decorativo: true, ordem: 1 });
}
{
  let c = S(k.slabOf({ x: CAIXA.x, y: CAIXA.y, w: CAIXA.w, d: E, r: 1 }, 8, H - 8 - E, P, 2, 0.5), { tone: 'mid' });
  c += S(k.slabOf({ x: CAIXA.x, y: CAIXA.y, w: E, d: CAIXA.d, r: 1 }, 8, H - 8 - E, P, 2, 0.5), { tone: 'mid' });
  peca('carcaca', c, { generico: true, decorativo: true, some: true, ordem: 2 });
  peca('carcaca', S(k.slabOf({ x: CAIXA.x + CAIXA.w - E, y: CAIXA.y, w: E, d: CAIXA.d, r: 1 }, 8, H - 8 - E, P, 2, 0.5), { tone: 'mid' }), { generico: true, decorativo: true, some: true, ex: EXP.lateral, ordem: 60 });
}

const ZO = Z0 + cm(11); // altura das paredes do forno
const XO0 = cm(-10), XO1 = cm(10), YO = cm(7);
const XI = cm(-15), XD = cm(15.5), XE = cm(23.5), XG = cm(-23);
const ZI = Z0 + cm(5); // topo do bloco do injetor
const ZCOL0 = Z0 + cm(2.5), ZCOL1 = Z0 + cm(8.5), RC = cm(4.5);

/* ============================================================ 1. cilindro de gás de arraste e regulador */
{
  const R = cm(2.2), HC = cm(12);
  let c = S(k.cylinder(XG, 0, R, Z0, HC, P, 32, 3), { tone: 'mid' });
  c += S(k.cylinder(XG, 0, R * 0.45, Z0 + HC, cm(0.8), P, 16), { tone: 'hi' }); // pescoço da válvula
  c += S(k.cylinder(XG, 0, cm(1.1), Z0 + HC + cm(0.8), cm(1.6), P, 18), { tone: 'hi', lit: true }); // corpo do regulador
  c += S(k.cylinder(XG + cm(1.5), 0, cm(0.8), Z0 + HC + cm(1.0), cm(0.5), P, 16), { tone: 'mid' }); // manômetro
  c += S(k.cylinder(XG, 0, cm(0.3), Z0 + HC + cm(2.4), cm(0.8), P, 10), { tone: 'hi' }); // volante
  peca('regulador_gas_arraste', c, { ex: SOBE(60), ordem: 10 });
}
/* ============================================================ 2. injetor split/splitless */
{
  let c = S(k.cylinder(XI, 0, cm(1.7), Z0, cm(4.2), P, 28), { tone: 'mid' }); // bloco aquecido
  c += L(k.ring(XI, 0, cm(1.0), Z0 + cm(1.4), P, 20) + k.ring(XI, 0, cm(1.0), Z0 + cm(4.2), P, 20), { tone: 'faint' }); // liner de vidro (contorno)
  c += S(k.cylinder(XI, 0, cm(1.4), Z0 + cm(4.2), cm(0.8), P, 24), { tone: 'hi' }); // porca do septo
  c += S(k.cylinder(XI, 0, cm(0.5), Z0 + cm(5.0), cm(0.5), P, 14), { tone: 'hi', lit: true }); // septo
  c += S(k.cylinder(XI, cm(2.5), cm(0.5), Z0 + cm(1.2), cm(1.4), P, 14), { tone: 'mid' }); // válvula de divisão (split)
  peca('injetor_split_splitless', c, { ex: SOBE(130), ordem: 11 });
}
/* ============================================================ 3. forno (paredes só em contorno, ventoinha atrás) */
{
  const O = { x: XO0, y: -YO, w: XO1 - XO0, d: 2 * YO, r: 2 };
  let c = S(k.slabOf(O, Z0, cm(0.5), P, 3), { tone: 'mid' });
  c += L(k.planOutline(O, ZO, P, 3), { tone: 'mid' });
  for (const [x, y] of k.corners(O, 2)) c += L(k.rise([x, y], Z0 + cm(0.5), ZO, P), { tone: 'mid' });
  const F = G.frameAlong([0, -YO + cm(0.3), Z0 + cm(5.5)], [0, 1, 0]); // ventoinha na parede de trás
  c += S(G.disc(0, cm(0.5), cm(2.2), F, P), { tone: 'lo' }) + S(G.disc(cm(0.5), cm(1.0), cm(0.6), F, P), { tone: 'hi' });
  for (let i = 0; i < 5; i++) c += S(k.slabOf({ x: XO0 + cm(1.2 + i * 3.4), y: cm(4.6), w: cm(2.2), d: cm(0.5), r: 0.2 }, Z0 + cm(0.5), cm(0.3), P, 2), { tone: 'hi' }); // resistência
  const [tx, ty] = at([0, YO, ZO + 2]);
  c += `<text class="cl-mono" data-saida="temp" x="${tx.toFixed(1)}" y="${ty.toFixed(1)}" text-anchor="middle" style="font-size:7px;font-weight:600;fill:var(--anatomy-lit);pointer-events:none">100 °C</text>`;
  peca('forno_termostatizado', c, { ex: SOBE(40), ordem: 12 });
}
/* ============================================================ 4. coluna capilar enrolada em gaiola */
{
  let c = '';
  for (const a of [0, 90, 180, 270]) { const r = (a * Math.PI) / 180; c += L(k.rise([RC * Math.cos(r), RC * Math.sin(r)], ZCOL0, ZCOL1, P), { tone: 'lo' }); }
  const N = 12;
  for (let i = 0; i <= N; i++) c += L(k.ring(0, 0, RC + (i % 2) * cm(0.25), ZCOL0 + ((ZCOL1 - ZCOL0) * i) / N, P, 40), { tone: 'hi' });
  c += L(k.ring(0, 0, RC + cm(0.6), ZCOL0, P, 40), { tone: 'lo' }) + L(k.ring(0, 0, RC + cm(0.6), ZCOL1, P, 40), { tone: 'lo' });
  // pontas: do injetor até a bobina e da bobina até o detector
  c += k.wireSvg(at([XI, 0, ZI]), at([-RC, 0, ZCOL1]), { via: [at([XI, 0, ZO + cm(1.5)]), at([-RC, 0, ZO + cm(1.5)])], tone: 'lit', size: 0.9 });
  c += k.wireSvg(at([RC, 0, ZCOL0]), at([XD, 0, Z0 + cm(2)]), { via: [at([RC, 0, Z0 + cm(1)]), at([XD, 0, Z0 + cm(1)])], tone: 'lit', size: 0.9 });
  peca('coluna_capilar', c, { ex: SOBE(110), ordem: 20 });
}
/* ============================================================ 5. detector de ionização em chama */
{
  let c = S(k.cylinder(XD, 0, cm(1.8), Z0, cm(3.2), P, 28), { tone: 'mid' }); // corpo e queimador
  c += S(k.cylinder(XD, 0, cm(0.5), Z0 + cm(3.2), cm(1.0), P, 12), { tone: 'hi' }); // ponta do queimador
  c += S(G.sphereOf([XD, 0, Z0 + cm(4.5)], cm(0.45), P), { tone: 'hi', lit: true }); // chama (esquemática)
  const R = cm(1.2), ZC0 = Z0 + cm(3.9), ZC1 = Z0 + cm(7);
  const lft = [XD + NX * R, NY * R], rgt = [XD - NX * R, -NY * R];
  c += L(k.rise(lft, ZC0, ZC1, P) + k.rise(rgt, ZC0, ZC1, P) + k.ring(XD, 0, R, ZC0, P, 24) + k.ring(XD, 0, R, ZC1, P, 24), { tone: 'mid' }); // eletrodo coletor (contorno)
  c += k.wireSvg(at([XD, cm(-3.5), Z0 + cm(1.2)]), at([XD, -cm(1.8), Z0 + cm(1.2)]), { tone: 'lit', flow: true, size: 1 }); // H2
  c += k.wireSvg(at([XD, cm(3.5), Z0 + cm(1.2)]), at([XD, cm(1.8), Z0 + cm(1.2)]), { tone: 'lit', flow: true, size: 1 }); // ar
  c += k.wireSvg(at([XD, 0, ZC1]), at([XE - cm(1.5), 0, Z0 + cm(6)]), { via: [at([XD, 0, Z0 + cm(9)]), at([XE - cm(1.5), 0, Z0 + cm(9)])], tone: 'lo', size: 0.9 });
  peca('detector_fid', c, { ex: SOBE(70), ordem: 21 });
}
/* ============================================================ 6. eletrômetro e registrador */
{
  let c = caixa(XE, 0, cm(7), cm(9), cm(6), 'lo');
  const tela = { x: XE - cm(3), y: cm(-3.2), w: cm(6), d: cm(6.4), r: 0.5 };
  c += S(k.slabOf(tela, Z0 + cm(6), cm(0.3), P, 2), { tone: 'mid' });
  // cromatograma esquemático (três picos), sobre o topo
  const pt = (u, v) => at([tela.x + u * tela.w, tela.y + (0.2 + 0.6 * (1 - v)) * tela.d, Z0 + cm(6.3) + 0.4]);
  const curva = []; for (let i = 0; i <= 60; i++) { const u = i / 60; const g = (u0, h, w) => h * Math.exp(-((u - u0) ** 2) / (2 * w * w)); curva.push(pt(u, 0.08 + g(0.25, 0.45, 0.025) + g(0.5, 0.8, 0.03) + g(0.78, 0.35, 0.03))); }
  c += `<path class="iso-line" d="M${curva.map((q) => q.map((n) => n.toFixed(1)).join(' ')).join('L')}" style="stroke:var(--anatomy-lit)"/>`;
  const [tx, ty] = at([XE, cm(3.6), Z0 + cm(6.3)]);
  c += `<text class="cl-mono" data-saida="tr" x="${tx.toFixed(1)}" y="${ty.toFixed(1)}" text-anchor="middle" style="font-size:6px;font-weight:600;fill:var(--anatomy-lit);pointer-events:none">tR 8,3 min</text>`;
  peca('eletrometro_registrador', c, { ex: SOBE(100), ordem: 22 });
}
/* ============================================================ linhas de gás */
{
  let c = k.wireSvg(at([XG, 0, Z0 + cm(15)]), at([XI, 0, Z0 + cm(1.5)]), { via: [at([XG, 0, ZO + cm(4)]), at([XI, 0, ZO + cm(4)])], tone: 'lit', flow: true, size: 1 });
  peca('linhas_gas', c, { generico: true, decorativo: true, ordem: 40 });
}
/* ============================================================ frente e tampo */
{
  peca('painel_frontal', S(k.slabOf({ x: CAIXA.x, y: CAIXA.y + CAIXA.d - E, w: CAIXA.w, d: E, r: 1 }, 8, H - 8, P, 2, 0.6), { tone: 'hi' }), { generico: true, decorativo: true, some: true, ex: EXP.painel, ordem: 50 });
  let t = S(k.slabOf({ ...CAIXA, r: 1 }, H - E, E, P, 2, 0.6), { tone: 'hi' });
  t += L(k.planOutline(k.insetPlan(CAIXA, 5), H, P, 2), { tone: 'faint' });
  peca('tampo', t, { generico: true, decorativo: true, some: true, ex: EXP.tampo, ordem: 55 });
}

/* ============================================================ saída */
pecas.sort((a, b) => a.ordem - b.ordem);
const rotulo =
  'Cromatógrafo a gás com detector de ionização em chama, em corte. Ao desmontar, o tampo sobe, o painel avança e as peças se erguem: cilindro com regulador, ' +
  'injetor, forno com a coluna capilar enrolada, detector de chama e eletrômetro, ligados pelas linhas de gás.';
let svg = k.figureSvg({ width: LARG, height: ALT, label: rotulo, body: pecas.map((p) => p.html).join('') });
{
  const tela = k.boxCorners({ x: CAIXA.x - 4, y: CAIXA.y - 4, w: CAIXA.w + 8, d: CAIXA.d + 8 }, -4, H + cm(1)).map(at);
  const xs = tela.map((q) => q[0]), ys = tela.map((q) => q[1]);
  const cx = (Math.min(...xs) + Math.max(...xs)) / 2, cy = (Math.min(...ys) + Math.max(...ys)) / 2;
  const larg = Math.max(Math.max(...xs) - Math.min(...xs) + 40, (Math.max(...ys) - Math.min(...ys) + 40) * (LARG / ALT));
  const alt = larg * (ALT / LARG);
  const vb = [cx - larg / 2, cy - alt / 2, larg, alt].map((n) => n.toFixed(1)).join(' ');
  svg = svg.replace(`viewBox="0 0 ${LARG} ${ALT}"`, `viewBox="${vb}"`).replace('<svg ', `<svg data-vb-fechado="${vb}" data-vb-aberto="0 0 ${LARG} ${ALT}" `);
}
const geo = { P: { origin: P.origin, scale: P.scale, azimuth: P.azimuth, elevation: P.elevation } };
svg = svg.replace('<svg ', `<svg data-geo="${JSON.stringify(geo).replace(/"/g, '&quot;')}" `);
writeFileSync(join(SAIDA, 'cg-por-dentro.svg'), svg);
console.log('ok:', pecas.length, 'grupos,', (svg.length / 1024).toFixed(0), 'KB');
