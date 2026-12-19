// gerar-rmn.mjs — figura isométrica "por dentro" do espectrômetro de RMN com ímã supercondutor, Equipamento 8.
// `data-id` de cada peça = `id` de src/data/equipamentos/rmn-supercondutor.json (nome, função e fonte vêm de lá).
// Fidelidade: ORDEM dos módulos segue Skoog cap. 19 (seção 19C, p. 420–423). MEDIDAS esquemáticas (sem fonte).
// Uso: node ferramentas/gerar-rmn.mjs   → src/components/ilustracoes/rmn-por-dentro.svg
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
const H = cm(36);
const Z0 = 8; // topo da base
const ZT = Z0 + cm(3); // altura da tubulação e da coluna
const EXP = { tampo: [0, 0, 300], painel: [0, 110, 0], lateral: [120, 0, 0] };
const SOBE = (n) => [0, 0, n];

const XM = cm(-8); // eixo do ímã
const XR = cm(14); // rack do receptor
const ZC0 = Z0 + cm(2), ZC1 = Z0 + cm(26); // casco
const pontos = [
  ...k.boxCorners({ x: XM - cm(8), y: cm(-8), w: cm(16), d: cm(16) }, 0, ZC1 + cm(8)),
  [XM, 0, Z0 + cm(33) + 190], [XM, 0, Z0 - 40],
  ...k.boxCorners({ x: XR - cm(4.5), y: cm(-5.5), w: cm(9), d: cm(11) }, 0, Z0 + cm(15)),
  [XM + cm(-8), cm(9), 0],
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
const ZMID = (ZC0 + ZC1) / 2; // centro magnético
{
  const PL = { x: XM - cm(8), y: cm(-8), w: cm(16 + 18), d: cm(16), r: 3 };
  let c = `<path class="iso-halo" d="${k.haloOf({ x: cm(-16), y: cm(-9), w: cm(40), d: cm(18), r: 4 }, 0, 8, P)}"/>`;
  c += S(k.slabOf({ x: cm(-16), y: cm(-9), w: cm(40), d: cm(18), r: 4 }, 0, 8, P, 4, 1), { tone: 'lo' });
  c += S(k.cylinder(XM, 0, cm(8), Z0, cm(2), P, 40), { tone: 'mid' }); // pés do ímã
  peca('base_bancada', c, { generico: true, decorativo: true, ordem: 1 });
}
const RJ = cm(7.2), RH = cm(5.6), RS = cm(4.4), RB = cm(1.9);
/* ============================================================ casco externo (só fechado) */
{
  let c = S(k.cylinder(XM, 0, cm(7.6), ZC0, ZC1 - ZC0, P, 48, 3), { tone: 'mid' });
  c += L(k.ring(XM, 0, RB, ZC1, P, 24), { tone: 'lo' }); // boca do furo central
  peca('casco_externo', c, { generico: true, decorativo: true, some: true, ordem: 5 });
}
/* ============================================================ 1. jaqueta de nitrogênio líquido */
{
  const lft = [XM + NX * RJ, NY * RJ], rgt = [XM - NX * RJ, -NY * RJ];
  let c = liquido(k.cylinder(XM, 0, RJ - cm(0.1), ZC0 + cm(0.5), cm(10), P, 40).fill, ' style="opacity:0.35"');
  c += L(k.rise(lft, ZC0, ZC1, P) + k.rise(rgt, ZC0, ZC1, P) + k.ring(XM, 0, RJ, ZC0, P, 40) + k.ring(XM, 0, RJ, ZC1, P, 40), { tone: 'mid' });
  c += L(k.ring(XM, 0, RJ - cm(0.5), ZC0 + cm(0.5), P, 40) + k.ring(XM, 0, RJ - cm(0.5), ZC1 - cm(0.5), P, 40), { tone: 'faint' });
  peca('jaqueta_n2_liquido', c, { ordem: 10 });
}
/* ============================================================ 2. vaso de hélio líquido */
{
  const lft = [XM + NX * RH, NY * RH], rgt = [XM - NX * RH, -NY * RH];
  const z0 = ZC0 + cm(2), z1 = ZC1 - cm(2);
  let c = liquido(k.cylinder(XM, 0, RH - cm(0.1), z0 + 0.5, cm(13), P, 40).fill, ' style="opacity:0.5"');
  c += L(k.rise(lft, z0, z1, P) + k.rise(rgt, z0, z1, P) + k.ring(XM, 0, RH, z0, P, 40) + k.ring(XM, 0, RH, z1, P, 40), { tone: 'mid' });
  peca('vaso_he_liquido', c, { ex: SOBE(45), ordem: 11 });
}
/* ============================================================ 3. solenoide supercondutor (espiras em corte) */
{
  const z0 = ZMID - cm(7), z1 = ZMID + cm(7), N = 18;
  let c = '';
  for (let i = 0; i <= N; i++) { const z = z0 + ((z1 - z0) * i) / N; c += L(k.ring(XM, 0, RS, z, P, 40) + k.ring(XM, 0, RS - cm(0.5), z, P, 40), { tone: 'hi' }); }
  for (const a of [0.8, 2.4, 4.0, 5.6]) c += L(k.rise([XM + RS * Math.cos(a), RS * Math.sin(a)], z0, z1, P), { tone: 'lo' });
  c += k.wireSvg(at([XM + RS, 0, z1]), at([XM + cm(6.5), cm(0.5), ZC1 - cm(1)]), { tone: 'lit', size: 1.1 }); // chave da corrente persistente (esquemática)
  peca('solenoide_supercondutor', c, { ex: SOBE(90), ordem: 12 });
}
/* ============================================================ 4. bobinas de homogeneização (shims) */
{
  let c = '';
  for (const dz of [-5, -3, -1, 1, 3, 5]) c += S(k.cylinder(XM, 0, cm(1.7), ZMID + cm(dz) - cm(0.35), cm(0.7), P, 28), { tone: dz % 4 === 1 || dz % 4 === -3 ? 'hi' : 'mid' });
  peca('bobinas_shim', c, { ex: SOBE(135), ordem: 13 });
}
/* ============================================================ 5. tubo de 5 mm com a turbina (spinner) */
const ZT0 = ZMID - cm(7), ZT1 = Z0 + cm(33);
{
  const R = cm(0.45), lft = [XM + NX * R, NY * R], rgt = [XM - NX * R, -NY * R];
  let c = liquido(k.cylinder(XM, 0, R - cm(0.07), ZT0 + cm(0.2), cm(4), P, 16).fill);
  c += L(k.rise(lft, ZT0, ZT1 - cm(1.4), P) + k.rise(rgt, ZT0, ZT1 - cm(1.4), P) + k.ring(XM, 0, R, ZT0, P, 16), { tone: 'mid' });
  c += S(k.cylinder(XM, 0, cm(1.0), ZT1 - cm(2.2), cm(0.9), P, 24), { tone: 'hi', lit: true }); // turbina
  c += S(k.cylinder(XM, 0, cm(0.7), ZT1 - cm(1.3), cm(1.3), P, 20), { tone: 'mid' }); // tampa do tubo
  c += k.wireSvg(at([XM + cm(3), 0, ZT1 - cm(1.6)]), at([XM + cm(1.0), 0, ZT1 - cm(1.7)]), { tone: 'lit', flow: true, size: 1 }); // jato de ar
  peca('tubo_5mm_spinner', c, { ex: SOBE(190), ordem: 14 });
}
/* ============================================================ 6. sonda de RF com canal de trava */
{
  let c = S(k.cylinder(XM, 0, cm(1.3), ZMID - cm(3.5), cm(1.5), P, 24), { tone: 'mid' }); // corpo
  c += S(k.cylinder(XM, 0, cm(1.0), ZMID - cm(2.0), cm(0.5), P, 24), { tone: 'hi', lit: true }); // bobina transmissora/receptora (esquemática)
  c += S(k.cylinder(XM, 0, cm(1.1), ZMID - cm(5), cm(1.5), P, 24), { tone: 'lo' }); // corpo inferior
  c += k.wireSvg(at([XM, 0, ZMID - cm(5)]), at([XR - cm(3.5), cm(0.8), Z0 + cm(7)]), { via: [at([XM, cm(0.8), Z0 + cm(1)]), at([XR - cm(3.5), cm(0.8), Z0 + cm(1)])], tone: 'lit', size: 1.2 });
  peca('sonda_rf_lock', c, { ex: [0, 0, -40], ordem: 15 });
}
/* ============================================================ 7. receptor e transformada de Fourier (rack) */
{
  const R = { x: XR - cm(4), y: cm(-5), w: cm(8), d: cm(10), r: 1.5 }, HR = cm(14);
  let c = S(k.slabOf(R, Z0, HR, P, 3, 0.6), { tone: 'lo' });
  c += S(k.slabOf({ x: R.x + cm(0.8), y: R.y + R.d - 1, w: cm(6.4), d: 1.5, r: 0.3 }, Z0 + cm(8), cm(4.5), P, 2), { tone: 'mid' }); // tela
  const pt = (u, v) => at([R.x + cm(0.8) + u * cm(6.4), R.y + R.d + 0.8, Z0 + cm(8.4) + v * cm(3.7)]);
  const fid = []; for (let i = 0; i <= 50; i++) { const u = i / 50; fid.push(pt(u, 0.5 + 0.4 * Math.exp(-u * 3.2) * Math.cos(u * 34))); }
  c += `<path class="iso-line" d="M${fid.map((q) => q.map((n) => n.toFixed(1)).join(' ')).join('L')}" style="stroke:var(--anatomy-lit)"/>`;
  const [tx, ty] = at([XR, R.y + R.d + 0.8, Z0 + cm(7)]);
  c += `<text class="cl-mono" data-saida="nu0" x="${tx.toFixed(1)}" y="${ty.toFixed(1)}" text-anchor="middle" style="font-size:5.4px;font-weight:600;fill:var(--anatomy-lit);pointer-events:none">300,2 MHz</text>`;
  c += `<text class="cl-mono" data-saida="hz" x="${tx.toFixed(1)}" y="${(ty + 7).toFixed(1)}" text-anchor="middle" style="font-size:5.4px;font-weight:600;fill:var(--anatomy-lit);pointer-events:none">7,26 ppm = 2178 Hz</text>`;
  peca('receptor_fft', c, { ex: SOBE(40), ordem: 20 });
}
/* ============================================================ saída */
pecas.sort((a, b) => a.ordem - b.ordem);
const rotulo =
  'Espectrômetro de RMN com ímã supercondutor, em corte. Ao desmontar, o casco externo some e as camadas se separam: jaqueta de nitrogênio líquido, ' +
  'vaso de hélio líquido, bobina supercondutora, bobinas de homogeneização, tubo de amostra com a turbina, sonda de radiofrequência e o receptor.';
let svg = k.figureSvg({ width: LARG, height: ALT, label: rotulo, body: pecas.map((p) => p.html).join('') });
{
  const tela = [...k.boxCorners({ x: XM - cm(8.5), y: cm(-8.5), w: cm(17), d: cm(17) }, -4, Z0 + cm(36)), ...k.boxCorners({ x: XR - cm(5), y: cm(-6), w: cm(10), d: cm(12) }, -4, Z0 + cm(16))].map(at);
  const xs = tela.map((q) => q[0]), ys = tela.map((q) => q[1]);
  const cx = (Math.min(...xs) + Math.max(...xs)) / 2, cy = (Math.min(...ys) + Math.max(...ys)) / 2;
  const larg = Math.max(Math.max(...xs) - Math.min(...xs) + 40, (Math.max(...ys) - Math.min(...ys) + 40) * (LARG / ALT));
  const alt = larg * (ALT / LARG);
  const vb = [cx - larg / 2, cy - alt / 2, larg, alt].map((n) => n.toFixed(1)).join(' ');
  svg = svg.replace(`viewBox="0 0 ${LARG} ${ALT}"`, `viewBox="${vb}"`).replace('<svg ', `<svg data-vb-fechado="${vb}" data-vb-aberto="0 0 ${LARG} ${ALT}" `);
}
const geo = { P: { origin: P.origin, scale: P.scale, azimuth: P.azimuth, elevation: P.elevation } };
svg = svg.replace('<svg ', `<svg data-geo="${JSON.stringify(geo).replace(/"/g, '&quot;')}" `);
writeFileSync(join(SAIDA, 'rmn-por-dentro.svg'), svg);
console.log('ok:', pecas.length, 'grupos,', (svg.length / 1024).toFixed(0), 'KB');
