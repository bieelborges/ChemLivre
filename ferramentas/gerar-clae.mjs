// gerar-clae.mjs — figura isométrica "por dentro" do cromatógrafo líquido (CLAE/HPLC), Equipamento 5.
// `data-id` de cada peça = `id` de src/data/equipamentos/clae-hplc.json (nome, função e fonte vêm de lá).
// Fidelidade: ORDEM dos módulos segue Skoog Fig. 28-4 (p. 644), 28-6, 28-7 e 28-9. MEDIDAS esquemáticas (sem fonte).
// Uso: node ferramentas/gerar-clae.mjs   → src/components/ilustracoes/clae-por-dentro.svg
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
const H = cm(12);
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

/* ============================================================ 1. reservatórios (dois frascos com o filtro no fundo) */
{
  let c = '';
  for (const by of [cm(-6), cm(5)]) {
    const bx = cm(-24.3), R = cm(2.2), HB = cm(9);
    c += liquido(k.cylinder(bx, by, R - cm(0.15), Z0, cm(5.5), P, 32).fill, ' style="opacity:0.6"');
    const lft = [bx + NX * R, by + NY * R], rgt = [bx - NX * R, by - NY * R];
    c += L(k.rise(lft, Z0, Z0 + HB, P) + k.rise(rgt, Z0, Z0 + HB, P) + k.ring(bx, by, R, Z0, P, 32) + k.ring(bx, by, R, Z0 + HB, P, 32), { tone: 'mid' });
    c += S(k.cylinder(bx, by, cm(0.9), Z0 + HB, cm(0.7), P, 16), { tone: 'hi' }); // tampa
    c += S(k.cylinder(bx, by, cm(0.35), Z0 + cm(0.2), cm(0.6), P, 12), { tone: 'hi', lit: true }); // filtro no fundo
  }
  peca('reservatorios_fase_movel', c, { ex: SOBE(70), ordem: 10 });
}
/* ============================================================ 2. desgaseificador */
{
  let c = caixa(cm(-18.5), 0, cm(5), cm(10), cm(5), 'lo');
  c += L(k.planOutline(k.insetPlan({ x: cm(-21), y: cm(-5), w: cm(5), d: cm(10), r: 1.5 }, 5), Z0 + cm(5), P, 2), { tone: 'faint' });
  for (const yy of [-2.4, 0, 2.4]) c += S(prismaX(retY(cm(yy), Z0 + cm(5) + 1, cm(0.5), 1), cm(-20), cm(-17)), { tone: 'hi' }); // câmaras
  peca('desgaseificador_vacuo', c, { ex: SOBE(120), ordem: 11 });
}
/* ============================================================ 3. válvula proporcionadora */
{
  let c = caixa(cm(-13.7), 0, cm(3.6), cm(6), cm(3.5), 'mid');
  for (const yy of [-2.1, -0.7, 0.7, 2.1]) c += S(k.cylinder(cm(-13.7), cm(yy), cm(0.5), Z0 + cm(3.5), cm(1.6), P, 14), { tone: 'hi' });
  peca('valvula_gradiente', c, { ex: SOBE(70), ordem: 12 });
}
/* ============================================================ 4. bomba recíproca */
const BX = cm(-8);
{
  let c = caixa(BX, 0, cm(7), cm(9), cm(6), 'lo');
  c += S(prismaX(retY(cm(3), Z0 + cm(4), cm(0.6), cm(0.6)), BX - cm(3.5), BX + cm(3.5)), { tone: 'hi' }); // cabeçote do pistão (esquemático)
  c += S(k.cylinder(BX + cm(2), cm(-1.5), cm(0.8), Z0 + cm(6), cm(1), P, 16), { tone: 'mid' }); // câmara
  c += S(k.cylinder(BX + cm(2), cm(-1.5), cm(0.3), Z0 + cm(7), cm(1.6), P, 10), { tone: 'hi', lit: true }); // pistão
  const [tx, ty] = at([BX - cm(0.8), cm(2.8), Z0 + cm(6) + 1]);
  c += `<text class="cl-mono" data-saida="dp" x="${tx.toFixed(1)}" y="${ty.toFixed(1)}" text-anchor="middle" style="font-size:7px;font-weight:600;fill:var(--anatomy-lit);pointer-events:none">120 bar</text>`;
  peca('bomba_duplo_pistao', c, { ex: SOBE(130), ordem: 13 });
}
/* ============================================================ 5. válvula de injeção, seis portas (LOAD / INJECT) */
const VXC = cm(-1.5), RP = cm(1.7), ZV = Z0 + cm(5.5);
const porta = (n) => { const a = ((90 - 60 * (n - 1)) * Math.PI) / 180; return [VXC + RP * Math.cos(a), RP * Math.sin(a)]; };
{
  let c = caixa(VXC, 0, cm(6), cm(6), cm(2), 'lo');
  c += S(k.cylinder(VXC, 0, cm(2.5), Z0 + cm(2), cm(3.5), P, 36), { tone: 'mid' });
  for (let n = 1; n <= 6; n++) { const [px, py] = porta(n); c += S(k.cylinder(px, py, cm(0.28), ZV, cm(0.3), P, 10), { tone: 'hi' }); }
  const par = (a, b) => k.lineOnTop(porta(a), porta(b), ZV + cm(0.3), P);
  const grupo = (par3) => par3.map(([a, b]) => L(par(a, b), { tone: 'lit', size: 1.4 })).join('');
  c += `<g data-estado="load">${grupo([[2, 3], [4, 5], [6, 1]])}</g><g data-estado="inject" style="display:none">${grupo([[3, 4], [5, 6], [1, 2]])}</g>`;
  // alça entre as portas 1 e 4
  const [a1x, a1y] = porta(1), [a4x, a4y] = porta(4);
  c += k.wireSvg(at([a1x, a1y, ZV + cm(0.3)]), at([a4x, a4y, ZV + cm(0.3)]), { via: [at([a1x + cm(1.8), a1y + cm(1.2), ZV + cm(1.8)]), at([a4x - cm(1.8), a4y - cm(1.2), ZV + cm(1.8)])], tone: 'lit', size: 1.2 });
  peca('valvula_injetora_6_portas', c, { ex: SOBE(180), ordem: 14 });
}
/* ============================================================ 6. pré-coluna */
{
  let c = S(prismaX(retY(0, ZT, cm(0.55), cm(0.55)), cm(2.2), cm(4.4)), { tone: 'hi', lit: true });
  for (const x of [cm(2.2) - cm(0.3), cm(4.4)]) c += S(prismaX(retY(0, ZT, cm(0.75), cm(0.75)), x, x + cm(0.3)), { tone: 'mid' });
  peca('pre_coluna', c, { ex: SOBE(70), ordem: 15 });
}
/* ============================================================ 7. coluna e 8. forno */
{
  let c = S(prismaX(retY(0, ZT, cm(0.5), cm(0.5)), cm(7), cm(16)), { tone: 'hi', lit: true });
  for (const x of [cm(7) - cm(0.35), cm(16)]) c += S(prismaX(retY(0, ZT, cm(0.8), cm(0.8)), x, x + cm(0.35)), { tone: 'mid' });
  peca('coluna_c18', c, { ex: SOBE(120), ordem: 17 });
}
{
  const O = { x: cm(5.5), y: cm(-4), w: cm(12), d: cm(8), r: 2 };
  let c = S(k.slabOf(O, Z0, cm(0.5), P, 3), { tone: 'mid' });
  const HO = cm(5.5);
  c += L(k.planOutline(O, Z0 + HO, P, 3) + k.planOutline(k.insetPlan(O, 4), Z0 + HO, P, 3), { tone: 'mid' });
  for (const [x, y] of k.corners(O, 2)) c += L(k.rise([x, y], Z0 + cm(0.5), Z0 + HO, P), { tone: 'mid' });
  c += S(k.cylinder(O.x + cm(1), O.y + cm(1), cm(0.5), Z0 + cm(0.5), cm(1), P, 12), { tone: 'hi' }); // resistência (esquemática)
  peca('forno_coluna', c, { ex: SOBE(40), ordem: 16 });
}
/* ============================================================ 9. detector com cela em Z */
{
  const DX = cm(22.5);
  let c = caixa(DX, 0, cm(6), cm(8), cm(5), 'lo');
  c += S(k.cylinder(DX - cm(1.5), cm(-2.4), cm(0.9), Z0 + cm(5), cm(1.6), P, 18), { tone: 'mid' }); // lâmpada de deutério
  c += S(k.slabOf({ x: DX - cm(0.8), y: cm(1.6), w: cm(2.2), d: cm(1.2), r: 0.4 }, Z0 + cm(5), cm(0.5), P, 2), { tone: 'hi', lit: true }); // arranjo de diodos
  // cela em Z: entrada e saída laterais, e o caminho óptico no meio
  const z = Z0 + cm(5.7);
  c += k.wireSvg(at([DX - cm(1.2), cm(1.6), z]), at([DX + cm(1.2), cm(1.6), z]), { tone: 'lit', size: 1.2 });
  c += k.wireSvg(at([DX - cm(1.2), cm(-2.4), z]), at([DX - cm(1.2), cm(1.6), z]), { tone: 'lit', size: 1.1 });
  const [tx, ty] = at([DX, cm(2.9), Z0 + cm(5) + 1]);
  c += `<text class="cl-mono" data-saida="tr" x="${tx.toFixed(1)}" y="${ty.toFixed(1)}" text-anchor="middle" style="font-size:6px;font-weight:600;fill:var(--anatomy-lit);pointer-events:none">tR 8,5 min</text>`;
  peca('detector_dad_cela_z', c, { ex: SOBE(70), ordem: 18 });
}
/* ============================================================ tubulação (fluxo) */
{
  const ztop = Z0 + cm(9);
  let c = '';
  c += tubo([cm(-24.3), cm(-6), ztop + cm(0.7)], [cm(-18.5), cm(-2), Z0 + cm(5)], [[cm(-24.3), cm(-6), Z0 + cm(13)], [cm(-18.5), cm(-6), Z0 + cm(13)]]);
  c += tubo([cm(-24.3), cm(5), ztop + cm(0.7)], [cm(-18.5), cm(2), Z0 + cm(5)], [[cm(-24.3), cm(5), Z0 + cm(13)], [cm(-18.5), cm(5), Z0 + cm(13)]]);
  c += tubo([cm(-16), 0, Z0 + cm(3.5)], [cm(-15.5), 0, Z0 + cm(3.5)]);
  c += tubo([cm(-11.9), 0, Z0 + cm(3.5)], [cm(-11.5), 0, Z0 + cm(4)]);
  c += tubo([cm(-4.5), 0, Z0 + cm(4)], [cm(-3.8), 0, ZV], [[cm(-4.5), 0, ZV + cm(2)], [cm(-3.8), 0, ZV + cm(2)]]);
  c += tubo([cm(-0.3), 0, ZV], [cm(2.2), 0, ZT], [[cm(0), 0, ZV + cm(2)], [cm(2.2), 0, ZV + cm(2)]]);
  c += tubo([cm(4.4), 0, ZT], [cm(6.65), 0, ZT]);
  c += tubo([cm(16.35), 0, ZT], [cm(19.5), 0, ZT]);
  peca('tubulacao', c, { generico: true, decorativo: true, ordem: 40 });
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
  'Cromatógrafo líquido de alta eficiência em corte. Ao desmontar, o tampo sobe, o painel avança e os módulos se erguem: reservatórios, ' +
  'desgaseificador, válvula de gradiente, bomba, válvula de injeção com alça, pré-coluna, coluna no forno e detector com cela de fluxo, ligados pela tubulação.';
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
writeFileSync(join(SAIDA, 'clae-por-dentro.svg'), svg);
console.log('ok:', pecas.length, 'grupos,', (svg.length / 1024).toFixed(0), 'KB');
