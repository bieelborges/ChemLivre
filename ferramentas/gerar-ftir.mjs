// gerar-ftir.mjs — figura isométrica "por dentro" do espectrômetro FTIR (interferômetro de Michelson + ATR), Equipamento 4.
// O `data-id` de cada peça é o `id` de src/data/equipamentos/ftir-michelson.json (nome, função e fonte vêm de lá).
// Fidelidade: ORDEM das peças segue Skoog Fig. 7-42 (p. 177), Fig. 16-8 (p. 355–356) e Fig. 17-11 (p. 377). MEDIDAS esquemáticas (sem fonte).
// Uso: node ferramentas/gerar-ftir.mjs   → src/components/ilustracoes/ftir-por-dentro.svg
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

// ---------------------------------------------------------------- medidas (cm → unidades; ESQUEMÁTICAS)
const U = 7;
const cm = (v) => v * U;
const E = 3;
const CAIXA = { x: cm(-23), y: cm(-12), w: cm(46), d: cm(24), r: 4 };
const H = cm(10);
const Y0 = CAIXA.y, Y1 = CAIXA.y + CAIXA.d;
const ZB = cm(4.8); // altura do feixe infravermelho
const ZL = ZB + cm(1.5); // altura do feixe do laser
const XF = cm(-20), XC = cm(-14.5), XS = cm(-6), XM = cm(8); // fonte, colimador, divisor, face do espelho móvel
const YF = cm(-8), YATR = cm(5), YDET = cm(9.2); // espelho fixo, ATR, detector
const MOV_POR_MM = cm(24); // exagero: 1 mm de Δx = 24 cm no desenho (±0,25 mm → ±6 cm, cabe no trilho)

const EXP = { tampo: [0, 0, 300], painel: [0, 110, 0], painelCtrl: [0, 55, 0], lateral: [120, 0, 0], divisor: [0, 0, 110], atr: [0, 0, 70], placa: [0, 0, 60] };

// ---------------------------------------------------------------- câmera
const pontos = [
  ...k.boxCorners(CAIXA, 0, H),
  ...k.boxCorners(CAIXA, EXP.tampo[2], H + EXP.tampo[2]),
  [CAIXA.x, Y1 + EXP.painel[1] + 14, 0], [CAIXA.x + CAIXA.w, Y1 + EXP.painel[1] + 14, H],
  ...k.boxCorners({ ...CAIXA, x: CAIXA.x + EXP.lateral[0] }, 0, H),
  [XS, YATR, ZB + EXP.atr[2] + cm(4)], [XS, 0, ZB + EXP.divisor[2] + cm(3)],
];
const LARG = 680, ALT = 560;
const P = k.fitProjection(pontos, LARG, ALT, { pad: 22, azimuth: 36 });
const at = (p) => k.iso(p, P);
const S = (paths, o) => k.solidSvg(paths, o);
const L = (d, o) => k.lineSvg(d, o);

const pecas = [];
function peca(id, corpo, { ex = [0, 0, 0], generico = false, decorativo = false, some = false, ordem = 0 } = {}) {
  const [dx, dy] = k.axisVector(P, ex);
  pecas.push({ ordem, html: `<g class="cl-part" data-id="${id}"${generico ? ' data-generico' : ''}${decorativo ? ' data-decorativo' : ''}${some ? ' data-some' : ''} data-dx="${dx.toFixed(2)}" data-dy="${dy.toFixed(2)}">${corpo}</g>` });
}
const FX = G.frameOf([0, 0, 0], [1, 0, 0], [0, 1, 0], [0, 0, 1]); // eixo x; polígono = [y, z]
const prismaX = (poli, x0, x1) => G.prismOf(FX, poli, x0, x1, P);
const FZ = G.frameOf([0, 0, 0], [0, 0, 1], [1, 0, 0], [0, 1, 0]); // eixo z; polígono = [x, y]
const prismaZ = (poli, z0, z1) => G.prismOf(FZ, poli, z0, z1, P);
const retY = (yc, zc, ry, rz) => [[yc - ry, zc - rz], [yc + ry, zc - rz], [yc + ry, zc + rz], [yc - ry, zc + rz]];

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
// placa óptica (a bancada rígida onde o interferômetro se apoia)
{
  const PL = { x: CAIXA.x + cm(1.2), y: CAIXA.y + cm(1.2), w: CAIXA.w - cm(2.4), d: CAIXA.d - cm(2.4), r: 2 };
  peca('placa_optica', S(k.slabOf(PL, 8, cm(0.5), P, 3, 0.4), { tone: 'mid' }) + L(k.planOutline(k.insetPlan(PL, 4), 8 + cm(0.5), P, 3), { tone: 'faint' }), { generico: true, decorativo: true, ordem: 3 });
}

/* ============================================================ espelho fixo (atrás do divisor) */
{
  let c = S(k.slabOf({ x: XS - cm(1.4), y: YF - cm(1.2), w: cm(2.8), d: cm(2.4), r: 1 }, 8 + cm(0.5), ZB - cm(2.2) - 8 - cm(0.5), P, 2), { tone: 'lo' }); // suporte
  c += S(k.slabOf({ x: XS - cm(2.4), y: YF - 1.5, w: cm(4.8), d: 3, r: 0.5 }, ZB - cm(2.2), cm(4.4), P, 2), { tone: 'hi', lit: true });
  peca('espelho_fixo', c, { ordem: 10 });
}

/* ============================================================ espelho móvel (carro sobre trilho; o carro desliza em x) */
{
  const x0 = cm(-1), x1 = cm(19);
  let c = S(k.slabOf({ x: x0, y: -cm(1.4), w: x1 - x0, d: cm(2.8), r: 1 }, 8 + cm(0.5), cm(1.0), P, 2), { tone: 'mid' }); // trilho
  c += L(k.planOutline(k.insetPlan({ x: x0, y: -cm(1.4), w: x1 - x0, d: cm(2.8), r: 1 }, 4), 8 + cm(1.5), P, 2), { tone: 'faint' });
  let carro = S(k.slabOf({ x: XM, y: -cm(1.2), w: cm(2.4), d: cm(2.4), r: 1 }, 8 + cm(1.5), ZB - cm(2.2) - 8 - cm(1.5), P, 2), { tone: 'lo' });
  carro += S(k.slabOf({ x: XM - 3, y: -cm(2.4), w: 3, d: cm(4.8), r: 0.5 }, ZB - cm(2.2), cm(4.4), P, 2), { tone: 'hi', lit: true });
  c += `<g data-mov data-arrastar="dx">${carro}</g>`;
  peca('espelho_movel_mancal', c, { ordem: 12 });
}

/* ============================================================ divisor de feixe (placa a 45°, no cruzamento dos dois braços) */
{
  const a = cm(2.5), t = 1.6;
  // reta de direção (1, −1) no plano: do lado de trás-esquerda ao da frente-direita, com espessura t
  const poli = [[XS - a, a], [XS - a + t, a + t], [XS + a + t, -a + t], [XS + a, -a]];
  let c = S(k.slabOf({ x: XS - cm(1.2), y: -cm(1.2), w: cm(2.4), d: cm(2.4), r: 1 }, 8 + cm(0.5), ZB - cm(2.6) - 8 - cm(0.5), P, 2), { tone: 'lo' }); // pedestal
  c += S(prismaZ(poli, ZB - cm(2.6), ZB + cm(2.6)), { tone: 'hi', lit: true });
  peca('divisor_feixe_kbr', c, { ex: EXP.divisor, ordem: 14 });
}

/* ============================================================ fonte Globar e colimador */
{
  const x0 = XF - cm(2.5), x1 = XF + cm(2.5);
  let c = S(k.slabOf({ x: x0 - cm(0.5), y: -cm(1.6), w: x1 - x0 + cm(1), d: cm(3.2), r: 1 }, 8 + cm(0.5), ZB - cm(1) - 8 - cm(0.5), P, 2), { tone: 'lo' }); // cavalete
  c += S(prismaX(retY(0, ZB, cm(0.5), cm(0.5)), x0, x1), { tone: 'hi', lit: true }); // barra de SiC (esquemática)
  for (const x of [x0 - cm(0.4), x1]) c += S(prismaX(retY(0, ZB, cm(1.0), cm(1.0)), x, x + cm(0.4)), { tone: 'mid' }); // contatos
  peca('fonte_globar', c, { ordem: 20 });
}
{
  const F = G.frameAlong([XC - 2, 0, ZB], [1, 0, 0]);
  let c = S(k.slabOf({ x: XC - cm(0.5), y: -cm(0.7), w: cm(1), d: cm(1.4), r: 0.5 }, 8 + cm(0.5), ZB - cm(1.4) - 8 - cm(0.5), P, 2), { tone: 'lo' });
  c += S(G.disc(0, 3, cm(1.4), F, P), { tone: 'hi', lit: true });
  peca('espelho_colimador', c, { ordem: 21 });
}

/* ============================================================ laser de He–Ne (acima da fonte, no mesmo eixo) */
{
  let c = S(k.slabOf({ x: XF - cm(2.8), y: -cm(1.5), w: cm(1.2), d: cm(3), r: 0.5 }, 8 + cm(0.5), ZL - cm(0.9) - 8 - cm(0.5), P, 2), { tone: 'lo' }); // suporte
  c += S(prismaX(retY(0, ZL, cm(0.65), cm(0.65)), XF - cm(3), XF + cm(1.6)), { tone: 'mid' });
  c += S(prismaX(retY(0, ZL, cm(0.45), cm(0.45)), XF + cm(1.6), XF + cm(2.0)), { tone: 'hi', lit: true });
  peca('laser_hene', c, { ordem: 22 });
}

/* ============================================================ ATR e detector (saída do interferômetro, para a frente) */
{
  let c = S(k.slabOf({ x: XS - cm(2.2), y: YATR - cm(2.2), w: cm(4.4), d: cm(4.4), r: 2 }, 8 + cm(0.5), ZB - cm(1.2) - 8 - cm(0.5), P, 3), { tone: 'mid' }); // corpo
  c += S(prismaX(retY(YATR, ZB - cm(0.3), cm(1.6), cm(0.45)), XS - cm(2.0), XS + cm(2.0)), { tone: 'hi', lit: true }); // cristal (barra transparente esquemática)
  c += S(k.cylinder(XS, YATR, cm(0.5), ZB + cm(0.3), cm(1.8), P, 16), { tone: 'mid' }); // haste da prensa
  c += S(k.cylinder(XS, YATR, cm(1.1), ZB + cm(2.1), cm(0.5), P, 20), { tone: 'hi' }); // botão da prensa
  peca('cristal_atr', c, { ex: EXP.atr, ordem: 24 });
}
{
  let c = S(k.slabOf({ x: XS - cm(1.2), y: YDET - cm(1.0), w: cm(2.4), d: cm(2.0), r: 1 }, 8 + cm(0.5), ZB - cm(1.2) - 8 - cm(0.5), P, 2), { tone: 'lo' });
  c += S(k.slabOf({ x: XS - cm(0.9), y: YDET - cm(0.7), w: cm(1.8), d: cm(1.4), r: 0.8 }, ZB - cm(1.2), cm(2.4), P, 2), { tone: 'hi', lit: true });
  peca('detector_dtgs', c, { ordem: 26 });
}

/* ============================================================ processamento: placa com conversor A/D e FFT */
{
  const PCB = { x: cm(4), y: cm(-11), w: cm(15), d: cm(6), r: 1.5 };
  const z0 = cm(2.0);
  let c = '';
  for (const [x, y] of k.corners(PCB, 6)) c += S(k.cylinder(x, y, 2.2, 8, z0 - 8, P, 12), { tone: 'lo' });
  c += S(k.slabOf(PCB, z0, cm(0.25), P, 3), { tone: 'lo' });
  c += L(k.planOutline(k.insetPlan(PCB, 3), z0 + cm(0.25), P, 3), { tone: 'faint' });
  for (let n = 0; n < 6; n++) c += S(k.slabOf({ x: PCB.x + cm(1 + (n % 3) * 3.2), y: PCB.y + cm(1 + Math.floor(n / 3) * 3.2), w: cm(1.6), d: cm(1.2), r: 0.5 }, z0 + cm(0.25), cm(0.35), P, 2), { tone: 'mid' });
  c += S(k.slabOf({ x: PCB.x + cm(11), y: PCB.y + cm(1.8), w: cm(3), d: cm(3), r: 0.8 }, z0 + cm(0.25), cm(0.5), P, 3), { tone: 'hi', lit: true });
  const fio = k.wireSvg(at([XS + cm(1.2), YDET, ZB - cm(0.6)]), at([PCB.x, PCB.y + cm(3.5), z0 + cm(0.4)]), { via: [at([XS + cm(3), YDET, ZB - cm(0.6)])], tone: 'lo', size: 0.9 });
  peca('processador_fft', c + fio, { ex: EXP.placa, ordem: 28 });
}

/* ============================================================ feixes (o adaptador desenha, conforme Δx) */
peca('feixe', '', { generico: true, decorativo: true, ordem: 35 });

/* ============================================================ painel de controle (fica ao desmontar): chave da radiação e mostrador do retardo */
const { chave, texto } = criarControles({ k, G, P, at, S, L, cm });
{
  const x0 = cm(10), x1 = cm(21), y = Y1;
  let c = S(k.slabOf({ x: x0, y, w: x1 - x0, d: cm(0.9), r: 0.8 }, cm(2) + 8, cm(7), P, 2, 0.4), { tone: 'hi' });
  c += S(k.slabOf({ x: x0 + cm(0.8), y: y + cm(0.9), w: x1 - x0 - cm(1.6), d: cm(0.3), r: 0.5 }, cm(6.2) + 8, cm(2.2), P, 2), { tone: 'lo' });
  c += texto([(x0 + x1) / 2, y + cm(1.4), cm(7.2) + 8], 'δ = 0,0 µm', { size: 6.5, saida: 'delta' });
  c += chave('modo', 'mono', 'multi', (x0 + x1) / 2, cm(4) + 8, y + cm(0.9));
  c += texto([(x0 + x1) / 2 - cm(3.4), y + cm(1.4), cm(3.7) + 8], '1 ν̃', { size: 6.5, saida: 'modo_a' });
  c += texto([(x0 + x1) / 2 + cm(3.4), y + cm(1.4), cm(3.7) + 8], '3 ν̃', { size: 6.5, saida: 'modo_b' });
  peca('espelho_movel_mancal', c, { ex: EXP.painelCtrl, ordem: 45 });
}

/* ============================================================ frente e tampo */
{
  peca('painel_frontal', S(k.slabOf({ x: CAIXA.x, y: Y1 - E, w: CAIXA.w, d: E, r: 1 }, 8, H - 8, P, 2, 0.6), { tone: 'hi' }), { generico: true, decorativo: true, some: true, ex: EXP.painel, ordem: 40 });
  let t = S(k.slabOf({ ...CAIXA, r: 1 }, H - E, E, P, 2, 0.6), { tone: 'hi' });
  t += L(k.planOutline(k.insetPlan(CAIXA, 5), H, P, 2), { tone: 'faint' });
  t += S(k.slabOf({ x: XS - cm(2.6), y: YATR - cm(2.6), w: cm(5.2), d: cm(5.2), r: 3 }, H, cm(0.3), P, 3), { tone: 'mid' }); // tampa do acessório
  // cristal do ATR e braço de pressão (a amostra vai sobre o cristal e o braço a aperta)
  t += S(k.cylinder(XS, YATR, cm(1.1), H + cm(0.3), cm(0.25), P, 24), { tone: 'lo', lit: true });
  t += S(k.cylinder(XS + cm(5), YATR, cm(0.55), H + cm(0.3), cm(4.2), P, 14), { tone: 'mid' });
  t += S(k.slabOf({ x: XS - cm(0.8), y: YATR - cm(0.5), w: cm(6.3), d: cm(1), r: 2 }, H + cm(4), cm(0.9), P, 3), { tone: 'hi' });
  t += S(k.cylinder(XS, YATR, cm(0.35), H + cm(2.2), cm(1.8), P, 12), { tone: 'mid' });
  peca('tampo', t, { generico: true, decorativo: true, some: true, ex: EXP.tampo, ordem: 50 });
}

/* ============================================================ saída */
pecas.sort((a, b) => a.ordem - b.ordem);
const rotulo =
  'Espectrômetro FTIR com interferômetro de Michelson e acessório ATR, em corte. Ao desmontar, o tampo sobe, o painel avança e o divisor, ' +
  'o cristal ATR e a placa eletrônica se erguem, mostrando a fonte Globar, o colimador, os espelhos fixo e móvel, o laser de referência, o detector e o caminho do feixe.';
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
const [mx, my] = k.axisVector(P, [MOV_POR_MM, 0, 0]);
const s = (p) => at(p).map((n) => +n.toFixed(2));
const geo = {
  P: { origin: P.origin, scale: P.scale, azimuth: P.azimuth, elevation: P.elevation },
  movPorMm: [+mx.toFixed(3), +my.toFixed(3)],
  nq: NQ,
  // pontos do feixe infravermelho (tela) e do laser (tela, um pouco mais alto)
  ir: { fonte: s([XF + cm(2.5), 0, ZB]), colim: s([XC, 0, ZB]), div: s([XS, 0, ZB]), mov: s([XM, 0, ZB]), fixo: s([XS, YF, ZB]), atr: s([XS, YATR, ZB]), det: s([XS, YDET, ZB]) },
  laser: { fonte: s([XF + cm(2.0), 0, ZL]), div: s([XS, 0, ZL]), mov: s([XM, 0, ZL]), fixo: s([XS, YF, ZL]) },
};
svg = svg.replace('<svg ', `<svg data-geo="${JSON.stringify(geo).replace(/"/g, '&quot;')}" `);
writeFileSync(join(SAIDA, 'ftir-por-dentro.svg'), svg);
console.log('ok:', pecas.length, 'grupos,', (svg.length / 1024).toFixed(0), 'KB');
