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
const texto = (p, t, { size = 6, saida = '', cor = 'var(--anatomy-lit)' } = {}) => {
  const [x, y] = at(p);
  return `<text class="cl-mono"${saida ? ` data-saida="${saida}"` : ''} x="${x.toFixed(1)}" y="${y.toFixed(1)}" text-anchor="middle" style="font-size:${size}px;font-weight:600;fill:${cor};pointer-events:none">${t}</text>`;
};
const CAIXA = { x: cm(-27), y: cm(-12), w: cm(54), d: cm(24), r: 4 };
const H = cm(36);
const YP = cm(4.5); // face da frente do console
const Z0 = 8; // topo da base
const ZT = Z0 + cm(3); // altura da tubulação e da coluna
const EXP = { tampo: [0, 0, 300], painel: [0, 110, 0], lateral: [120, 0, 0] };
const SOBE = (n) => [0, 0, n];

const XM = cm(-8); // eixo do ímã
const XR = cm(19); // console (móvel separado)
const ZC0 = Z0 + cm(9), ZC1 = Z0 + cm(33); // casco (sobre pernas de 9 cm)
const pontos = [
  ...k.boxCorners({ x: XM - cm(8), y: cm(-8), w: cm(16), d: cm(16) }, 0, ZC1 + cm(10)),
  [XM, 0, Z0 + cm(40) + 190], [XM, 0, Z0 - 40],
  ...k.boxCorners({ x: XR - cm(6.5), y: cm(-6), w: cm(13), d: cm(12) }, 0, Z0 + cm(27)),
  [XM + cm(-8), cm(9), 0], [XR + cm(6), 0, 40],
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
  const PISO = { x: cm(-17), y: cm(-9), w: cm(52), d: cm(18), r: 4 };
  let c = `<path class="iso-halo" d="${k.haloOf(PISO, 0, 8, P)}"/>` + S(k.slabOf(PISO, 0, 8, P, 4, 1), { tone: 'lo' });
  // pernas antivibração: quatro colunas com sapatas e um anel de apoio sob o criostato
  for (const a of [45, 135, 225, 315]) { const r = (a * Math.PI) / 180; const x = XM + cm(6) * Math.cos(r), y = cm(6) * Math.sin(r); c += S(k.cylinder(x, y, cm(0.9), Z0, ZC0 - Z0 - cm(0.6), P, 16), { tone: 'mid' }) + S(k.cylinder(x, y, cm(1.5), Z0, cm(0.5), P, 18), { tone: 'lo' }); }
  c += S(k.cylinder(XM, 0, cm(7.9), ZC0 - cm(0.6), cm(0.6), P, 48), { tone: 'lo' });
  peca('base_bancada', c, { generico: true, decorativo: true, ordem: 1 });
}
const RJ = cm(7.2), RH = cm(5.6), RS = cm(4.4), RB = cm(1.9);
/* ============================================================ casco externo (só fechado) */
{
  let c = S(k.cylinder(XM, 0, cm(7.6), ZC0, ZC1 - ZC0, P, 48, 3), { tone: 'mid' });
  c += L(k.ring(XM, 0, RB, ZC1, P, 24), { tone: 'lo' }); // boca do furo central
  for (const [dx, dy] of [[-5.5, 0], [5.5, 0], [0, -5.5]]) c += S(k.cylinder(XM + cm(dx), cm(dy), cm(0.9), ZC1, cm(2.2), P, 16), { tone: 'hi' }); // portas de enchimento (He, N2) e chave
  c += S(k.cylinder(XM, 0, cm(7.6), ZC1, cm(0.6), P, 48), { tone: 'hi' });
  peca('casco_externo', c, { generico: true, decorativo: true, some: true, ordem: 70 });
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
const ZT0 = ZMID - cm(7), ZT1 = Z0 + cm(40);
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
/* ============================================================ 7. console: gabinete do receptor, monitor com o espectro e controles no painel */
const NUCS = ['1H', '13C'];
const TELA = { x0: XR - cm(5.5), x1: XR + cm(5.5), y: cm(1.6), z0: Z0 + cm(18), z1: Z0 + cm(25) };
{
  const R = { x: XR - cm(6.5), y: cm(-5.5), w: cm(13), d: cm(11), r: 1.5 }, HR = cm(14);
  let c = S(k.slabOf(R, Z0, HR, P, 3, 0.6), { tone: 'lo' });
  c += S(k.slabOf({ x: R.x - cm(0.4), y: R.y - cm(0.4), w: R.w + cm(0.8), d: R.d + cm(0.8), r: 1.5 }, Z0 + HR, cm(0.6), P, 3, 0.4), { tone: 'hi' }); // tampo
  c += S(k.cylinder(XR, cm(0.8), cm(0.9), Z0 + HR + cm(0.6), cm(2.4), P, 14), { tone: 'mid' }); // haste do monitor
  c += S(k.slabOf({ x: TELA.x0 - cm(0.5), y: TELA.y - cm(0.5), w: cm(12), d: cm(0.9), r: 0.5 }, TELA.z0 - cm(0.5), TELA.z1 - TELA.z0 + cm(1), P, 2), { tone: 'mid' }); // moldura
  c += S(k.slabOf({ x: TELA.x0, y: TELA.y + cm(0.4), w: TELA.x1 - TELA.x0, d: cm(0.2), r: 0.3 }, TELA.z0, TELA.z1 - TELA.z0, P, 2), { tone: 'lo' }); // tela
  const pt = (u, v) => at([TELA.x0 + u * (TELA.x1 - TELA.x0), TELA.y + cm(0.7), TELA.z0 + cm(0.4) + v * (TELA.z1 - TELA.z0 - cm(1.6))]);
  const fid = []; for (let i = 0; i <= 50; i++) { const u = i / 50; fid.push(pt(u, 0.5 + 0.4 * Math.exp(-u * 3.2) * Math.cos(u * 34))); }
  c += `<path class="iso-line" d="M${fid.map((q) => q.map((n) => n.toFixed(1)).join(' ')).join('L')}" style="stroke:var(--anatomy-mid);opacity:0.6"/>`;
  c += `<g data-regua-svg></g>`;
  const quad = [[TELA.x0, TELA.z1], [TELA.x1, TELA.z1], [TELA.x1, TELA.z0], [TELA.x0, TELA.z0]].map(([x, z]) => at([x, TELA.y + cm(0.7), z]).map((n) => n.toFixed(1)).join(' '));
  c += `<g data-arrastar="delta" tabindex="0"><path d="M${quad.join('L')}Z" style="fill:transparent;stroke:none"/><path data-marca d="" style="stroke:var(--anatomy-lit);stroke-width:1.6;fill:none"/></g>`;
  c += texto([XR, TELA.y + cm(0.9), TELA.z1 + cm(1.3)], '300,2 MHz', { size: 7.5, saida: 'nu0' });
  c += texto([XR, TELA.y + cm(0.9), TELA.z0 - cm(1.3)], '7,26 ppm = 2178 Hz', { size: 7.5, saida: 'hz' });
  // painel do gabinete: núcleo (chave de duas posições) e ímã (três botões)
  const y = R.y + R.d;
  c += S(k.slabOf({ x: R.x + cm(0.8), y, w: R.w - cm(1.6), d: cm(0.3), r: 0.5 }, Z0 + cm(2), cm(11), P, 2), { tone: 'hi' });
  [['7.05', -4.2], ['9.4', 0], ['14.1', 4.2]].forEach(([v, dx]) => {
    const xc = XR + cm(dx);
    let b = S(G.disc(0, cm(0.5), cm(1.0), G.frameAlong([xc, y + cm(0.3), Z0 + cm(10)], [0, 1, 0]), P), { tone: 'mid' });
    b += `<g data-mostra="campo=${v}"${v === '9.4' ? '' : ' style="display:none"'}>${S(G.disc(cm(0.5), cm(0.8), cm(0.55), G.frameAlong([xc, y + cm(0.3), Z0 + cm(10)], [0, 1, 0]), P), { tone: 'hi', lit: true })}</g>`;
    c += `<g data-escolha="campo" data-valor="${v}">${b}</g>` + texto([xc, y + cm(0.9), Z0 + cm(7.6)], v.replace('.', ','), { size: 7.5, cor: 'var(--anatomy-mid)' });
  });
  c += texto([XR, y + cm(0.9), Z0 + cm(12)], 'ÍMÃ (T)', { size: 7.5, cor: 'var(--anatomy-mid)' });
  {
    const xc = XR, zc0 = Z0 + cm(4);
    let sw = S(k.slabOf({ x: xc - cm(0.9), y: y + cm(0.3), w: cm(1.8), d: cm(0.4), r: 0.5 }, zc0 - cm(1.2), cm(2.4), P, 2), { tone: 'lo' });
    for (const [v, dz] of [['1H', 1], ['13C', -1]]) {
      const q = at([xc, y + cm(1.2), zc0 + dz * cm(0.9)]);
      const d0 = at([xc, y + cm(0.7), zc0]);
      sw += `<g data-mostra="nucleo=${v}"${v === '1H' ? '' : ' style="display:none"'}><path class="iso-line" d="M${d0.map((n) => n.toFixed(1)).join(' ')}L${q.map((n) => n.toFixed(1)).join(' ')}" style="stroke:var(--anatomy-lit)"/><circle cx="${q[0].toFixed(1)}" cy="${q[1].toFixed(1)}" r="2.4" style="fill:var(--anatomy-lit);stroke:none"/></g>`;
    }
    c += `<g data-escolha="nucleo" data-ciclo="1H,13C">${sw}</g>` + texto([xc + cm(2.6), y + cm(0.9), zc0 + cm(0.5)], '1H', { size: 7.5, saida: 'nuc' }) + texto([xc - cm(2.6), y + cm(0.9), zc0 + cm(0.5)], 'NÚCLEO', { size: 7, cor: 'var(--anatomy-mid)' });
  }
  peca('receptor_fft', c, { ex: [0, 50, 0], ordem: 20 });
}
/* ============================================================ saída */
pecas.sort((a, b) => a.ordem - b.ordem);
const rotulo =
  'Espectrômetro de RMN com ímã supercondutor, em corte. Ao desmontar, o casco externo some e as camadas se separam: jaqueta de nitrogênio líquido, ' +
  'vaso de hélio líquido, bobina supercondutora, bobinas de homogeneização, tubo de amostra com a turbina, sonda de radiofrequência e o receptor.';
let svg = k.figureSvg({ width: LARG, height: ALT, label: rotulo, body: pecas.map((p) => p.html).join('') });
{
  const tela = [...k.boxCorners({ x: XM - cm(8.5), y: cm(-8.5), w: cm(17), d: cm(17) }, -4, Z0 + cm(43)), ...k.boxCorners({ x: XR - cm(7), y: cm(-6.5), w: cm(14), d: cm(13) }, -4, Z0 + cm(27))].map(at);
  const xs = tela.map((q) => q[0]), ys = tela.map((q) => q[1]);
  const cx = (Math.min(...xs) + Math.max(...xs)) / 2, cy = (Math.min(...ys) + Math.max(...ys)) / 2;
  const larg = Math.max(Math.max(...xs) - Math.min(...xs) + 40, (Math.max(...ys) - Math.min(...ys) + 40) * (LARG / ALT));
  const alt = larg * (ALT / LARG);
  const vb = [cx - larg / 2, cy - alt / 2, larg, alt].map((n) => n.toFixed(1)).join(' ');
  svg = svg.replace(`viewBox="0 0 ${LARG} ${ALT}"`, `viewBox="${vb}"`).replace('<svg ', `<svg data-vb-fechado="${vb}" data-vb-aberto="0 0 ${LARG} ${ALT}" `);
}
const tp = (x, z) => at([x, TELA.y + cm(0.7), z]);
const geo = { P: { origin: P.origin, scale: P.scale, azimuth: P.azimuth, elevation: P.elevation }, tela: { p0: tp(TELA.x0, TELA.z0 + cm(0.4)), p1: tp(TELA.x1, TELA.z0 + cm(0.4)), q0: tp(TELA.x0, TELA.z1 - cm(0.3)) } };
svg = svg.replace('<svg ', `<svg data-geo="${JSON.stringify(geo).replace(/"/g, '&quot;')}" `);
writeFileSync(join(SAIDA, 'rmn-por-dentro.svg'), svg);
console.log('ok:', pecas.length, 'grupos,', (svg.length / 1024).toFixed(0), 'KB');
