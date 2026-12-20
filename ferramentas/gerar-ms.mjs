// gerar-ms.mjs — figura isométrica "por dentro" do espectrômetro de massas (impacto de elétrons + quadrupolo + multiplicador), Equipamento 7.
// `data-id` de cada peça = `id` de src/data/equipamentos/espectrometro-de-massas.json (nome, função e fonte vêm de lá).
// Fidelidade: ORDEM dos módulos segue Skoog Fig. 20-3 (p. 448) e Fig. 11-1 a 11-7 (p. 237–240). MEDIDAS esquemáticas (sem fonte).
// Uso: node ferramentas/gerar-ms.mjs   → src/components/ilustracoes/ms-por-dentro.svg
import { writeFileSync, mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const AQUI = dirname(fileURLToPath(import.meta.url));
const KIT = process.env.ANATOMY_KIT ?? join(AQUI, 'anatomia-kit');
const k = await import(pathToFileURL(join(KIT, 'iso-kit.mjs')).href);
const G = await import(pathToFileURL(join(KIT, 'lathe.mjs')).href);
const { criarControles, NQ } = await import(pathToFileURL(join(AQUI, 'botoes-iso.mjs')).href);
const SAIDA = join(AQUI, '../src/components/ilustracoes');
mkdirSync(SAIDA, { recursive: true });

const U = 7;
const cm = (v) => v * U;
const E = 3;
const CAIXA = { x: cm(-27), y: cm(-12), w: cm(54), d: cm(24), r: 4 };
const H = cm(16);
const Z0 = 8; // topo da base
const ZT = Z0 + cm(3); // altura da tubulação e da coluna
const EXP = { tampo: [0, 0, 300], painel: [0, 110, 0], painelCtrl: [0, 50, 0], lateral: [120, 0, 0] };
const SOBE = (n) => [0, 0, n];

const pontos = [
  ...k.boxCorners(CAIXA, 0, H), ...k.boxCorners(CAIXA, EXP.tampo[2], H + EXP.tampo[2]),
  [CAIXA.x, CAIXA.y + CAIXA.d + 124, 0], [CAIXA.x + CAIXA.w, CAIXA.y + CAIXA.d + 124, H],
  ...k.boxCorners({ ...CAIXA, x: CAIXA.x + EXP.lateral[0] }, 0, H),
  [cm(-8), 0, Z0 + cm(8) + 150], [cm(40), 0, 0], [cm(40), cm(10), Z0 + cm(10) + 70],
  [cm(-27), CAIXA.y + CAIXA.d + cm(9), 0], [cm(-2), CAIXA.y + CAIXA.d + cm(9), cm(5)],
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
const { botaoFrontal, chave, texto } = criarControles({ k, G, P, at, S, L, cm });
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

const ZB = Z0 + cm(5); // altura do eixo do feixe de íons
const XE0 = cm(-26), XS = cm(-16); // entrada, centro da fonte
const XLE = cm(-9.5); // lentes
const XQ0 = cm(-6), XQ1 = cm(9); // início e fim das hastes
const XM = cm(15.5); // multiplicador
const eixoX = [1, 0, 0];

/* ============================================================ 1. sistema de admissão (interface de CG ou sonda) */
{
  let c = S(prismaX(retY(0, ZB, cm(0.45), cm(0.45)), XE0, XS - cm(3)), { tone: 'hi', lit: true }); // capilar da linha de transferência
  c += S(k.slabOf({ x: XE0 + cm(2), y: -cm(1.4), w: cm(5), d: cm(2.8), r: 1 }, ZB - cm(1.4), cm(2.8), P, 2), { tone: 'mid' }); // bloco aquecido da interface
  c += S(k.cylinder(XE0 + cm(0.5), 0, cm(0.9), ZB - cm(0.9), cm(1.8), P, 16), { tone: 'lo' }); // conexão
  peca('sistema_admissao', c, { ex: SOBE(90), ordem: 10 });
}
/* ============================================================ 2. fonte de ionização por impacto de elétrons */
{
  let c = S(k.slabOf({ x: XS - cm(2.6), y: -cm(3), w: cm(5.2), d: cm(6), r: 1 }, 8, ZB + cm(2.4) - 8, P, 2), { tone: 'lo' }); // câmara
  c += S(k.cylinder(XS, cm(-2.2), cm(0.45), ZB - cm(0.4), cm(0.8), P, 12), { tone: 'hi', lit: true }); // filamento
  c += S(k.cylinder(XS, cm(2.2), cm(0.6), ZB - cm(0.5), cm(1.0), P, 12), { tone: 'mid' }); // armadilha de elétrons (ânodo)
  c += S(k.slabOf({ x: XS - cm(1.8), y: -cm(0.2), w: cm(0.3), d: cm(0.4), r: 0.1 }, ZB + cm(0.9), cm(0.9), P, 2), { tone: 'mid' }); // repulsor
  c += L(k.lineOnTop([XS, cm(-1.8)], [XS, cm(1.8)], ZB + 0.1, P), { tone: 'lit', flow: true }); // feixe de elétrons (perpendicular ao de íons)
  peca('fonte_ionizacao_ei', c, { ex: SOBE(80), ordem: 11 });
}
/* ============================================================ 3. lentes de foco (placas com abertura) */
{
  let c = '';
  [-1.2, 0, 1.2].forEach((dx, i) => {
    const x = XLE + cm(dx);
    c += S(k.slabOf({ x, y: -cm(2.2), w: 3, d: cm(4.4), r: 0.3 }, ZB - cm(2.2), cm(4.4), P, 2), { tone: i === 1 ? 'hi' : 'mid' });
    const F = G.frameAlong([x - 0.1, 0, ZB], eixoX);
    c += S(G.disc(0, 3.4, cm(0.35 - i * 0.05), F, P), { tone: 'lo' }); // abertura (escura)
  });
  peca('lentes_foco', c, { ex: SOBE(130), ordem: 12 });
}
/* ============================================================ 4. filtro quadrupolar: quatro hastes paralelas */
{
  const R = cm(0.6), D = cm(1.45);
  const hastes = [[-D, D, 'mid'], [-D, -D, 'hi'], [D, D, 'hi'], [D, -D, 'mid']]; // [y, z, tom]: pares opostos têm o mesmo sinal de U
  let c = S(k.slabOf({ x: XQ0 - cm(0.6), y: -cm(2.6), w: cm(0.6), d: cm(5.2), r: 0.3 }, ZB - cm(2.6), cm(5.2), P, 2), { tone: 'lo' }); // suporte de entrada
  c += S(k.slabOf({ x: XQ1, y: -cm(2.6), w: cm(0.6), d: cm(5.2), r: 0.3 }, ZB - cm(2.6), cm(5.2), P, 2), { tone: 'lo' }); // suporte de saída
  // de trás para a frente (y·VY) e, a igual distância, de baixo para cima
  for (const [y, z, tone] of [...hastes].sort((a, b) => (a[0] * VY - b[0] * VY) || (a[1] - b[1]))) {
    const F = G.frameAlong([XQ0, y, ZB + z], eixoX);
    c += S(G.disc(0, XQ1 - XQ0, R, F, P), { tone, lit: tone === 'hi' });
  }
  // fios das duas fases (DC + RF) até a caixa de eletrônica
  c += k.wireSvg(at([XQ0 + cm(3), -D, ZB + D + R]), at([XQ0 + cm(3), cm(-5), Z0 + cm(9)]), { tone: 'lit', size: 0.9 });
  c += k.wireSvg(at([XQ0 + cm(8), D, ZB + D + R]), at([XQ0 + cm(8), cm(5), Z0 + cm(9)]), { tone: 'lo', size: 0.9 });
  peca('filtro_quadrupolo', c, { ex: SOBE(150), ordem: 20 });
}
/* ============================================================ 5. sistema de alto vácuo (turbo + bomba mecânica de apoio) */
{
  const PX = cm(1.5), PY = cm(-8.5);
  let c = S(k.cylinder(PX, PY, cm(2.8), Z0, cm(7), P, 28), { tone: 'mid' }); // bomba turbomolecular
  c += S(k.cylinder(PX, PY, cm(3.1), Z0 + cm(7), cm(0.6), P, 28), { tone: 'hi' }); // flange
  c += S(k.cylinder(PX, PY, cm(1.2), Z0 + cm(7.6), cm(1.2), P, 16), { tone: 'mid' });
  c += S(k.cylinder(cm(13), cm(-8.8), cm(1.8), Z0, cm(5), P, 24), { tone: 'lo' }); // bomba mecânica de apoio
  c += k.wireSvg(at([PX + cm(2.8), PY, Z0 + cm(2)]), at([cm(13) - cm(1.8), cm(-8.8), Z0 + cm(2)]), { tone: 'lo', size: 1.4 });
  c += k.wireSvg(at([PX, PY + cm(1.2), Z0 + cm(8.8)]), at([PX, cm(-1.8), ZB + cm(0.5)]), { via: [at([PX, PY + cm(3.5), Z0 + cm(8.8)])], tone: 'lo', size: 1.4 }); // ao analisador
  peca('sistema_alto_vacuo', c, { ex: SOBE(70), ordem: 21 });
}
/* ============================================================ 6. multiplicador de elétrons (dínodos em cascata) */
{
  let c = S(k.slabOf({ x: XM - cm(0.4), y: -cm(2.2), w: cm(7.2), d: cm(4.4), r: 1 }, Z0, ZB + cm(2.2) - Z0, P, 2), { tone: 'lo' }); // câmara do detector
  for (let i = 0; i < 6; i++) {
    const x = XM + cm(0.6 + i * 1.0), cima = i % 2 === 0;
    c += S(k.slabOf({ x, y: -cm(1.4), w: cm(0.5), d: cm(2.8), r: 0.2 }, cima ? ZB + cm(0.2) : ZB - cm(1.4), cm(1.2), P, 2), { tone: 'hi', lit: true });
  }
  c += S(k.slabOf({ x: XM + cm(6.6), y: -cm(1.2), w: cm(0.4), d: cm(2.4), r: 0.2 }, ZB - cm(1), cm(2), P, 2), { tone: 'mid' }); // coletor
  c += `<g data-cascata style="display:none">${[0, 1, 2, 3, 4, 5].map((i) => L(k.lineOnTop([XM + cm(0.8 + i), cm(-0.4)], [XM + cm(1.4 + i), cm(0.4)], ZB + cm(0.5 - (i % 2) * 1.2), P), { tone: 'lit', flow: true })).join('')}</g>`;
  const [tx, ty] = at([XM + cm(3.2), cm(2.2), Z0 + (ZB + cm(2.2) - Z0) + 1]);
  c += `<text class="cl-mono" data-saida="mz" x="${tx.toFixed(1)}" y="${ty.toFixed(1)}" text-anchor="middle" style="font-size:6px;font-weight:600;fill:var(--anatomy-lit);pointer-events:none">m/z 91 · 100 %</text>`;
  peca('multiplicador_eletrons', c, { ex: SOBE(100), ordem: 22 });
}
/* ============================================================ bomba mecânica (fora do gabinete, à direita) e painel de controle */
{
  const BX = cm(34);
  let c = caixa(BX, 0, cm(10), cm(14), cm(9), 'lo');
  c += S(k.cylinder(BX, 0, cm(3), Z0 + cm(9), cm(1.5), P, 24), { tone: 'mid' });
  c += tubo([BX - cm(5), 0, Z0 + cm(4)], [cm(24), 0, Z0 + cm(4)]);
  peca('sistema_alto_vacuo', c, { ex: SOBE(70), ordem: 23 });
}
{
  const x0 = cm(10), x1 = cm(25), y = CAIXA.y + CAIXA.d;
  let c = S(k.slabOf({ x: x0, y, w: x1 - x0, d: cm(0.9), r: 0.8 }, Z0 + cm(1.5), cm(10.5), P, 2, 0.4), { tone: 'hi' });
  c += S(k.slabOf({ x: x0 + cm(0.8), y: y + cm(0.9), w: x1 - x0 - cm(1.6), d: cm(0.3), r: 0.5 }, Z0 + cm(8), cm(3.4), P, 2), { tone: 'lo' });
  c += texto([(x0 + x1) / 2, y + cm(1.4), Z0 + cm(9.8)], 'm/z 91 · 100 %', { size: 7, saida: 'mzp' });
  c += botaoFrontal('botao_mz', x0 + cm(4.2), Z0 + cm(5), cm(1.9), y + cm(0.9));
  c += texto([x0 + cm(4.2), y + cm(1.4), Z0 + cm(2.4)], 'm/z', { size: 6, cor: 'var(--anatomy-mid)' });
  c += texto([x1 - cm(4.2), y + cm(1.4), Z0 + cm(5)], 'EI', { size: 7, cor: 'var(--anatomy-mid)' });
  c += texto([x1 - cm(4.2), y + cm(1.4), Z0 + cm(3.4)], '70 eV', { size: 6.5, saida: 'ev' });
  peca('filtro_quadrupolo', c, { ex: EXP.painelCtrl, ordem: 52 });
}
/* ============================================================ amostras: frascos na bancada, à frente do aparelho (escolher um injeta o composto) */
{
  const { texto: tx } = criarControles({ k, G, P, at, S, L, cm });
  const yf = CAIXA.y + CAIXA.d + cm(5), R = cm(1.25);
  let f = '';
  [['tolueno', 'PhMe'], ['acetona', 'Me₂CO'], ['etanol', 'EtOH'], ['clorobenzeno', 'PhCl'], ['bromobutano', 'BuBr']].forEach(([v, rot], i) => {
    const xf = cm(-24 + i * 5.2);
    let b = S(k.cylinder(xf, yf, R, 0, cm(3.6), P, 18, 0.5), { tone: 'hi' }) + S(k.cylinder(xf, yf, R * 0.55, cm(3.6), cm(0.7), P, 12), { tone: 'mid' });
    b += `<g style="opacity:${0.3 + 0.1 * i}">${S(k.cylinder(xf, yf, R - cm(0.15), cm(0.2), cm(2.0), P, 18), { tone: 'lo' })}</g>`;
    b += tx([xf, yf + cm(2.7), 0], rot, { size: 6, cor: 'var(--anatomy-mid)' });
    b += `<g data-mostra="amostra=${v}"${v === 'tolueno' ? '' : ' style="display:none"'}>${L(k.ring(xf, yf, R + cm(0.9), 0.5, P, 24), { tone: 'lit', free: true })}</g>`;
    f += `<g data-escolha="amostra" data-valor="${v}">${b}</g>`;
  });
  peca('sistema_admissao', f, { ordem: 11 });
}
/* ============================================================ trajeto do íon (o adaptador desenha) */
peca('feixe_ions', '', { generico: true, decorativo: true, ordem: 40 });
/* ============================================================ frente e tampo */
{
  peca('painel_frontal', S(k.slabOf({ x: CAIXA.x, y: CAIXA.y + CAIXA.d - E, w: CAIXA.w, d: E, r: 1 }, 8, H - 8, P, 2, 0.6), { tone: 'hi' }), { generico: true, decorativo: true, some: true, ex: EXP.painel, ordem: 50 });
  let t = S(k.slabOf({ ...CAIXA, r: 1 }, H - E, E, P, 2, 0.6), { tone: 'hi' });
  t += L(k.planOutline(k.insetPlan(CAIXA, 5), H, P, 2), { tone: 'faint' });
  // flange da fonte de íons e medidor de vácuo sobre o tampo: identificam o aparelho com ele fechado
  t += S(k.cylinder(XS, 0, cm(2.6), H, cm(1.2), P, 24), { tone: 'mid' });
  t += S(k.cylinder(XS, 0, cm(1.3), H + cm(1.2), cm(1.4), P, 20), { tone: 'hi' });
  t += S(k.cylinder((XQ0 + XQ1) / 2, cm(5), cm(0.9), H, cm(3.2), P, 16), { tone: 'mid' });
  t += S(k.cylinder((XQ0 + XQ1) / 2, cm(5), cm(1.3), H + cm(3.2), cm(0.8), P, 16), { tone: 'hi' });
  peca('tampo', t, { generico: true, decorativo: true, some: true, ex: EXP.tampo, ordem: 55 });
}

/* ============================================================ saída */
pecas.sort((a, b) => a.ordem - b.ordem);
const rotulo =
  'Espectrômetro de massas com ionização por impacto de elétrons e analisador quadrupolar, em corte. Ao desmontar, o tampo sobe, o painel avança e as peças se erguem: ' +
  'entrada da amostra, fonte de íons, lentes, as quatro hastes do quadrupolo, a bomba de vácuo e o multiplicador de elétrons; a linha mostra o caminho do íon selecionado.';
let svg = k.figureSvg({ width: LARG, height: ALT, label: rotulo, body: pecas.map((p) => p.html).join('') });
{
  const tela = k.boxCorners({ x: CAIXA.x - 4, y: CAIXA.y - 4, w: CAIXA.w + 8, d: CAIXA.d + 8 }, -4, H + cm(1)).concat(k.boxCorners({ x: CAIXA.x, y: CAIXA.y, w: CAIXA.w + cm(18), d: CAIXA.d }, -4, H)).map(at);
  const xs = tela.map((q) => q[0]), ys = tela.map((q) => q[1]);
  const cx = (Math.min(...xs) + Math.max(...xs)) / 2, cy = (Math.min(...ys) + Math.max(...ys)) / 2;
  const larg = Math.max(Math.max(...xs) - Math.min(...xs) + 40, (Math.max(...ys) - Math.min(...ys) + 40) * (LARG / ALT));
  const alt = larg * (ALT / LARG);
  const vb = [cx - larg / 2, cy - alt / 2, larg, alt].map((n) => n.toFixed(1)).join(' ');
  svg = svg.replace(`viewBox="0 0 ${LARG} ${ALT}"`, `viewBox="${vb}"`).replace('<svg ', `<svg data-vb-fechado="${vb}" data-vb-aberto="0 0 ${LARG} ${ALT}" `);
}
const s3 = (p) => at(p).map((n) => +n.toFixed(2));
const geo = {
  P: { origin: P.origin, scale: P.scale, azimuth: P.azimuth, elevation: P.elevation }, nq: NQ,
  ion: { fonte: s3([XS, 0, ZB]), lente: s3([XLE, 0, ZB]), quadIni: s3([XQ0, 0, ZB]), quadFim: s3([XQ1, 0, ZB]), mult: s3([XM, 0, ZB]), colisao: s3([(XQ0 + XQ1) / 2, cm(1.4), ZB + cm(1.4)]), colisao2: s3([XQ0 + cm(4), cm(-0.6), ZB + cm(1.4)]) },
};
svg = svg.replace('<svg ', `<svg data-geo="${JSON.stringify(geo).replace(/"/g, '&quot;')}" `);
writeFileSync(join(SAIDA, 'ms-por-dentro.svg'), svg);
console.log('ok:', pecas.length, 'grupos,', (svg.length / 1024).toFixed(0), 'KB');
