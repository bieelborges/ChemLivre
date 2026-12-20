// gerar-cg.mjs — figura isométrica "por dentro" do cromatógrafo a gás com FID (refeita em 20/12/2026, MOLDE_EQUIPAMENTO seção 6).
// `data-id` de cada peça = `id` de src/data/equipamentos/cromatografo-gasoso.json (nome, função e fonte vêm de lá).
// Fidelidade: gabinete de bancada com porta do forno na frente e painel à direita; injetor e detector SOBRE o forno; coluna DENTRO do forno
// (Skoog Fig. 27-1, p. 622; 27-3, p. 623; 27-6, p. 625). Proporção do corpo ≈ 515 L × 530 P × 440 A (manual do fabricante, sem marca no site).
// Controles no aparelho: botão de temperatura no painel (frames `botao_temp`) e volante do regulador (frames `botao_vazao`).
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
const Z0 = 8; // topo da base
const zc = (n) => Z0 + cm(n);
const E = cm(1.2); // espessura das paredes
// corpo: x −18…18, y −17…17 (frente = +y), altura até zc(27)
const C = { x: cm(-18), y: cm(-17), w: cm(36), d: cm(34), r: 3 };
const YF = C.y + C.d; // face da frente
const ZTOPO = zc(27);
const EXP = { tampo: [0, 0, 300], frente: [0, 110, 0], lateral: [120, 0, 0], painel: [0, 45, 0] };
const SOBE = (n) => [0, 0, n];

// forno: x −16…6, y −14…13; piso em zc(0.6), teto em zc(19)
const FO = { x: cm(-16), y: cm(-14), w: cm(22), d: cm(27), r: 2 };
const ZPISO = zc(0.6), ZTETO = zc(19);
const CX = cm(-5), RC = cm(6); // coluna: centro e raio da bobina
const XI = cm(-11), XD = cm(2.5); // injetor e detector, sobre o teto do forno
const XG = cm(-28), YG = cm(12); // cilindro de gás, fora do aparelho (à esquerda, na frente)
const XU = cm(29); // unidade do registrador, ao lado

const pontos = [
  ...k.boxCorners(C, 0, ZTOPO), ...k.boxCorners(C, EXP.tampo[2], ZTOPO + EXP.tampo[2]),
  [C.x, YF + 124, 0], [C.x + C.w, YF + 124, ZTOPO],
  [C.x + C.w + EXP.lateral[0], C.y, 0], [C.x + C.w + EXP.lateral[0], YF, ZTOPO],
  [XG, YG, 0], [XU + cm(5), cm(8), 0],
  [XI, 0, zc(27) + 150], [XU, 0, zc(14) + 100],
];
const LARG = 680, ALT = 560;
const P = k.fitProjection(pontos, LARG, ALT, { pad: 22, azimuth: 30 });
const at = (p) => k.iso(p, P);
const S = (paths, o) => k.solidSvg(paths, o);
const L = (d, o) => k.lineSvg(d, o);

const pecas = [];
function peca(id, corpo, { ex = [0, 0, 0], generico = false, decorativo = false, some = false, ordem = 0 } = {}) {
  const [dx, dy] = k.axisVector(P, ex);
  pecas.push({ ordem, html: `<g class="cl-part" data-id="${id}"${generico ? ' data-generico' : ''}${decorativo ? ' data-decorativo' : ''}${some ? ' data-some' : ''} data-dx="${dx.toFixed(2)}" data-dy="${dy.toFixed(2)}">${corpo}</g>` });
}
const caixa = (xc, yc, w, d, h, z, tone = 'lo') => S(k.slabOf({ x: xc - w / 2, y: yc - d / 2, w, d, r: 1.5 }, z, h, P, 3, 0.5), { tone });
const placa = (x0, x1, y, z0, z1, esp, tone = 'hi', extra = {}) => S(k.slabOf({ x: x0, y, w: x1 - x0, d: esp, r: 0.8 }, z0, z1 - z0, P, 2, 0.4), { tone, ...extra });
const fio = (a, b, via = [], extra = {}) => k.wireSvg(at(a), at(b), { via: via.map(at), tone: 'lit', flow: true, size: 1, ...extra });
const texto = (p, t, { size = 7, anchor = 'middle', saida = '', cor = 'var(--anatomy-lit)' } = {}) => {
  const [x, y] = at(p);
  return `<text class="cl-mono"${saida ? ` data-saida="${saida}"` : ''} x="${x.toFixed(1)}" y="${y.toFixed(1)}" text-anchor="${anchor}" style="font-size:${size}px;font-weight:600;fill:${cor};pointer-events:none">${t}</text>`;
};

// Botão com ponteiro em N posições (quadros), um visível por vez; o adaptador mostra o quadro do valor atual.
const NQ = 21, ANG0 = -135, ANG1 = 135; // 270° de giro
const angulo = (i) => ((ANG0 + ((ANG1 - ANG0) * i) / (NQ - 1)) * Math.PI) / 180;
function botaoFrontal(nome, xc, zcen, r, y) {
  // disco virado para a frente (eixo +y): o ponteiro gira no plano x–z
  let c = S(G.disc(0, cm(0.9), r, G.frameAlong([xc, y, zcen], [0, 1, 0]), P), { tone: 'hi' });
  let q = '';
  for (let i = 0; i < NQ; i++) {
    const a = angulo(i), r0 = r * 0.25, r1 = r * 0.92;
    const p0 = at([xc + r0 * Math.sin(a), y + cm(0.95), zcen + r0 * Math.cos(a)]);
    const p1 = at([xc + r1 * Math.sin(a), y + cm(0.95), zcen + r1 * Math.cos(a)]);
    q += `<g data-frame="${i}"${i === 0 ? '' : ' style="display:none"'}>${k.lineSvg(`M${p0.map((n) => n.toFixed(1)).join(' ')}L${p1.map((n) => n.toFixed(1)).join(' ')}`, { tone: 'lit', free: true })}</g>`;
  }
  return `<g data-botao="${nome}" data-frames="${nome}">${c}${q}</g>`;
}
function botaoTopo(nome, xc, yc, zt, r) {
  // volante virado para cima (eixo z): o ponteiro gira no plano x–y
  let c = S(k.cylinder(xc, yc, r, zt - cm(0.7), cm(0.7), P, 20), { tone: 'hi', lit: true });
  let q = '';
  for (let i = 0; i < NQ; i++) {
    const a = angulo(i);
    const p0 = at([xc + r * 0.2 * Math.sin(a), yc - r * 0.2 * Math.cos(a), zt + 0.3]);
    const p1 = at([xc + r * 0.9 * Math.sin(a), yc - r * 0.9 * Math.cos(a), zt + 0.3]);
    q += `<g data-frame="${i}"${i === 0 ? '' : ' style="display:none"'}>${k.lineSvg(`M${p0.map((n) => n.toFixed(1)).join(' ')}L${p1.map((n) => n.toFixed(1)).join(' ')}`, { tone: 'lo', free: true })}</g>`;
  }
  return `<g data-botao="${nome}" data-frames="${nome}">${c}${q}</g>`;
}

/* ============================================================ base e carcaça (estrutura) */
{
  let c = `<path class="iso-halo" d="${k.haloOf(C, 0, Z0, P)}"/>`;
  c += S(k.slabOf(C, 0, Z0, P, 4, 1), { tone: 'lo' });
  for (const [x, y] of k.corners(C, 10)) c += S(k.cylinder(x, y, cm(1.2), -4, 4, P, 16), { tone: 'lo' });
  peca('base_bancada', c, { generico: true, decorativo: true, ordem: 1 });
}
{
  const h = ZTOPO - Z0;
  let c = S(k.slabOf({ x: C.x, y: C.y, w: C.w, d: E, r: 1 }, Z0, h, P, 2, 0.5), { tone: 'mid' }); // fundo
  c += S(k.slabOf({ x: C.x, y: C.y, w: E, d: C.d, r: 1 }, Z0, h, P, 2, 0.5), { tone: 'mid' }); // lado esquerdo
  peca('carcaca', c, { generico: true, decorativo: true, some: true, ordem: 2 });
  peca('carcaca', S(k.slabOf({ x: C.x + C.w - E, y: C.y, w: E, d: C.d, r: 1 }, Z0, h, P, 2, 0.5), { tone: 'mid' }), { generico: true, decorativo: true, some: true, ex: EXP.lateral, ordem: 60 });
}

/* ============================================================ gás de arraste: cilindro e regulador (fora do aparelho) */
{
  const R = cm(2.4), HC = cm(16);
  let c = S(k.cylinder(XG, YG, R, Z0, HC, P, 32, 3), { tone: 'mid' });
  c += L(k.ring(XG, YG, R, Z0 + cm(11), P, 32), { tone: 'faint' }); // faixa do cilindro
  c += S(k.cylinder(XG, YG, R * 0.4, Z0 + HC, cm(0.8), P, 14), { tone: 'hi' }); // pescoço da válvula
  c += S(k.cylinder(XG, YG, cm(1.3), Z0 + HC + cm(0.8), cm(1.6), P, 18), { tone: 'hi', lit: true }); // corpo do regulador
  c += S(k.cylinder(XG + cm(1.9), YG, cm(0.8), Z0 + HC + cm(1.0), cm(0.5), P, 16), { tone: 'mid' }); // manômetro
  c += botaoTopo('botao_vazao', XG, YG, Z0 + HC + cm(2.4), cm(1.0)); // volante da vazão (gira)
  peca('regulador_gas_arraste', c, { ex: SOBE(90), ordem: 10 });
}

/* ============================================================ forno: câmara, ventoinha, resistência e painel de controle */
{
  let c = S(k.slabOf(FO, Z0, ZPISO - Z0, P, 3), { tone: 'mid' }); // piso
  c += S(k.slabOf({ x: FO.x, y: FO.y, w: FO.w, d: cm(0.6), r: 1 }, ZPISO, ZTETO - ZPISO, P, 2, 0.3), { tone: 'lo' }); // parede do fundo (isolante)
  c += L(k.planOutline(FO, ZTETO, P, 3), { tone: 'mid' });
  for (const [x, y] of k.corners(FO, 2)) c += L(k.rise([x, y], ZPISO, ZTETO, P), { tone: 'mid' });
  const F = G.frameAlong([cm(-5), FO.y + cm(0.6), zc(10)], [0, 1, 0]); // ventoinha na parede de trás
  c += S(G.disc(0, cm(0.5), cm(3.2), F, P), { tone: 'hi' }) + S(G.disc(cm(0.5), cm(1.0), cm(0.8), F, P), { tone: 'lo' });
  for (let i = 0; i < 4; i++) c += S(k.slabOf({ x: FO.x + cm(1.6 + i * 5), y: FO.y + cm(2), w: cm(3.2), d: cm(0.5), r: 0.2 }, ZPISO, cm(0.3), P, 2), { tone: 'hi' }); // resistência
  peca('forno_termostatizado', c, { ordem: 12 });
}
{
  // módulo do painel (à direita da porta): mostrador de temperatura e botão do forno; fica ao desmontar
  const x0 = cm(8.5), x1 = cm(17), y = YF;
  let c = placa(x0, x1, y, zc(4), zc(25), cm(0.9), 'hi');
  c += S(k.slabOf({ x: x0 + cm(0.8), y: y + cm(0.9), w: x1 - x0 - cm(1.6), d: cm(0.3), r: 0.5 }, zc(19.5), cm(4.2), P, 2), { tone: 'lo' }); // mostrador
  c += texto([(x0 + x1) / 2, y + cm(1.4), zc(21.2)], '100 °C', { size: 8, saida: 'temp' });
  c += texto([(x0 + x1) / 2, y + cm(1.4), zc(19.9)], 'FORNO', { size: 6, cor: 'var(--anatomy-mid)' });
  c += botaoFrontal('botao_temp', (x0 + x1) / 2, zc(13), cm(2.4), y + cm(0.9));
  c += texto([(x0 + x1) / 2, y + cm(1.4), zc(9)], '80–260 °C', { size: 6, cor: 'var(--anatomy-mid)' });
  peca('forno_termostatizado', c, { ex: EXP.painel, ordem: 52 });
}

/* ============================================================ coluna capilar: enrolada em gaiola, DENTRO do forno */
{
  const Z1 = zc(3.5), Z2 = zc(14.5);
  let c = '';
  for (const a of [0, 90, 180, 270]) { const r = (a * Math.PI) / 180; c += L(k.rise([CX + RC * Math.cos(r), RC * Math.sin(r)], Z1, Z2, P), { tone: 'lo' }); }
  const N = 14;
  for (let i = 0; i <= N; i++) c += L(k.ring(CX, 0, RC + (i % 2) * cm(0.25), Z1 + ((Z2 - Z1) * i) / N, P, 44), { tone: 'hi' });
  c += L(k.ring(CX, 0, RC + cm(0.7), Z1, P, 44), { tone: 'lo' }) + L(k.ring(CX, 0, RC + cm(0.7), Z2, P, 44), { tone: 'lo' });
  // pontas: do injetor (alto, à esquerda) à bobina, e da bobina ao detector (alto, à direita)
  c += k.wireSvg(at([XI, 0, ZTETO + cm(1.5)]), at([CX - RC, 0, Z2]), { via: [at([XI, 0, Z2])], tone: 'lit', size: 0.9 });
  c += k.wireSvg(at([CX + RC, 0, Z1]), at([XD, 0, ZTETO + cm(2.5)]), { via: [at([XD, 0, Z1])], tone: 'lit', size: 0.9 });
  peca('coluna_capilar', c, { ex: SOBE(20), ordem: 20 });
}

/* ============================================================ injetor e detector: sobre o teto do forno */
{
  let c = S(k.cylinder(XI, 0, cm(1.8), ZTETO, cm(4.6), P, 28), { tone: 'mid' }); // bloco aquecido
  c += L(k.ring(XI, 0, cm(1.0), ZTETO + cm(1.2), P, 20) + k.ring(XI, 0, cm(1.0), ZTETO + cm(4.6), P, 20), { tone: 'faint' }); // liner (contorno)
  c += S(k.cylinder(XI, 0, cm(1.45), ZTETO + cm(4.6), cm(0.8), P, 24), { tone: 'hi' }); // porca do septo
  c += S(k.cylinder(XI, 0, cm(0.5), ZTETO + cm(5.4), cm(0.5), P, 14), { tone: 'hi', lit: true }); // septo
  c += S(k.cylinder(XI, cm(2.6), cm(0.5), ZTETO + cm(1.2), cm(1.4), P, 14), { tone: 'mid' }); // válvula de divisão
  c += fio([XG, YG, Z0 + cm(16) + cm(2.4)], [XI - cm(1.8), 0, zc(22.2)], [[XG, YG, zc(22.2)], [XG, 0, zc(22.2)]]); // gás de arraste, do regulador ao injetor
  peca('injetor_split_splitless', c, { ex: SOBE(90), ordem: 21 });
}
{
  let c = S(k.cylinder(XD, 0, cm(1.9), ZTETO, cm(3.2), P, 28), { tone: 'mid' }); // corpo do detector
  c += S(k.cylinder(XD, 0, cm(0.5), ZTETO + cm(3.2), cm(1.0), P, 12), { tone: 'hi' }); // ponta do queimador
  c += S(G.sphereOf([XD, 0, ZTETO + cm(4.6)], cm(0.45), P), { tone: 'hi', lit: true }); // chama (esquemática)
  const R = cm(1.2), ZC0 = ZTETO + cm(3.9), ZC1 = ZTETO + cm(6.4);
  const [VX, VY] = k.towardViewer(P), NX = -VY, NY = VX;
  const lft = [XD + NX * R, NY * R], rgt = [XD - NX * R, -NY * R];
  c += L(k.rise(lft, ZC0, ZC1, P) + k.rise(rgt, ZC0, ZC1, P) + k.ring(XD, 0, R, ZC0, P, 24) + k.ring(XD, 0, R, ZC1, P, 24), { tone: 'mid' }); // coletor
  c += fio([XD - cm(1), cm(-7), ZTETO + cm(1.4)], [XD - cm(1), cm(-1.8), ZTETO + cm(1.4)]); // H2
  c += fio([XD + cm(1), cm(-7), ZTETO + cm(1.4)], [XD + cm(1), cm(-1.8), ZTETO + cm(1.4)]); // ar
  c += fio([XD, 0, ZTETO + cm(6.4)], [XU, cm(2), Z0 + cm(9)], [[XD, 0, zc(26)], [XU, 0, zc(26)], [XU, cm(2), zc(26)]], { tone: 'lo', size: 0.9 }); // sinal do detector ao registrador
  peca('detector_fid', c, { ex: SOBE(90), ordem: 22 });
}

/* ============================================================ eletrômetro e registrador (unidade ao lado): monitor em pé, como de PC */
{
  const ZU = Z0, HB = cm(4);
  let c = caixa(XU, cm(2), cm(9), cm(13), HB, ZU, 'lo'); // eletrômetro (base)
  c += caixa(XU, cm(2), cm(2.2), cm(2.2), cm(3), ZU + HB, 'mid'); // pescoço
  c += caixa(XU, cm(2), cm(7), cm(5), cm(0.6), ZU + HB, 'mid'); // pé do monitor
  const ZS0 = ZU + HB + cm(3), HS = cm(12), WS = cm(11), YS = cm(2) - cm(0.7), DS = cm(1.4);
  c += S(k.slabOf({ x: XU - WS / 2, y: YS, w: WS, d: DS, r: 0.8 }, ZS0, HS, P, 3, 0.4), { tone: 'mid' }); // moldura vertical, face voltada para a frente
  const tela = { x: XU - WS / 2 + cm(0.8), y: YS + DS, w: WS - cm(1.6), d: cm(0.3), r: 0.4 };
  c += S(k.slabOf(tela, ZS0 + cm(0.8), HS - cm(1.6), P, 2), { tone: 'lo' }); // vidro da tela
  const pt = (u, v) => at([tela.x + u * tela.w, YS + DS + cm(0.3) + 0.4, ZS0 + cm(0.8) + (0.12 + 0.62 * v) * (HS - cm(1.6))]);
  const g = (u, u0, h, w) => h * Math.exp(-((u - u0) ** 2) / (2 * w * w));
  const curva = []; for (let i = 0; i <= 60; i++) { const u = i / 60; curva.push(pt(u, 0.06 + g(u, 0.25, 0.45, 0.025) + g(u, 0.5, 0.8, 0.03) + g(u, 0.78, 0.35, 0.03))); }
  c += `<path class="iso-line" d="M${curva.map((q) => q.map((n) => n.toFixed(1)).join(' ')).join('L')}" style="stroke:var(--anatomy-lit)"/>`;
  c += texto([XU, YS + DS + cm(0.3) + 0.4, ZS0 + cm(0.8) + 0.9 * (HS - cm(1.6))], 'tR 8,3 min', { size: 6.5, saida: 'tr' });
  c += fio([XU - cm(4.5), cm(2), Z0 + cm(2)], [C.x + C.w + 1, cm(2), Z0 + cm(3)], [], { tone: 'lo', size: 1.1 }); // cabo de sinal que entra no gabinete
  peca('eletrometro_registrador', c, { ex: SOBE(90), ordem: 62 });
}

/* ============================================================ frente (porta do forno) e tampo */
{
  let c = placa(C.x, C.x + C.w, YF - E, Z0, ZTOPO, E, 'hi');
  // porta do forno: placa saliente com puxador e ranhura de contorno
  c += placa(cm(-16.5), cm(7), YF, zc(1), zc(24), cm(0.7), 'hi');
  c += S(k.cylinder(cm(5), YF + cm(0.7), cm(0.5), zc(8), cm(8), P, 12), { tone: 'mid' }); // puxador vertical
  peca('painel_frontal', c, { generico: true, decorativo: true, some: true, ex: EXP.frente, ordem: 50 });
  let t = S(k.slabOf({ ...C, r: 1 }, ZTOPO, cm(1), P, 2, 0.6), { tone: 'hi' });
  t += L(k.planOutline(k.insetPlan(C, 5), ZTOPO + cm(1), P, 2), { tone: 'faint' });
  for (const x of [XI, XD]) t += S(k.cylinder(x, 0, cm(2.2), ZTOPO + cm(1), cm(0.3), P, 24), { tone: 'mid' }); // tampas das portas do injetor e do detector
  peca('tampo', t, { generico: true, decorativo: true, some: true, ex: EXP.tampo, ordem: 55 });
}

/* ============================================================ saída */
pecas.sort((a, b) => a.ordem - b.ordem);
const rotulo =
  'Cromatógrafo a gás com detector de ionização em chama, em corte. Gabinete de bancada com a porta do forno na frente e o painel à direita. ' +
  'Dentro do forno fica a coluna capilar enrolada; injetor e detector ficam sobre o forno, ligados à coluna. O cilindro de gás fica fora, à esquerda, e o registrador ao lado, à direita.';
let svg = k.figureSvg({ width: LARG, height: ALT, label: rotulo, body: pecas.map((p) => p.html).join('') });
{
  const tela = k.boxCorners({ x: cm(-30), y: C.y - 4, w: cm(66), d: C.d + 8 }, -4, ZTOPO + cm(1)).map(at);
  const xs = tela.map((q) => q[0]), ys = tela.map((q) => q[1]);
  const cx = (Math.min(...xs) + Math.max(...xs)) / 2, cy = (Math.min(...ys) + Math.max(...ys)) / 2;
  const larg = Math.max(Math.max(...xs) - Math.min(...xs) + 40, (Math.max(...ys) - Math.min(...ys) + 40) * (LARG / ALT));
  const alt = larg * (ALT / LARG);
  const vb = [cx - larg / 2, cy - alt / 2, larg, alt].map((n) => n.toFixed(1)).join(' ');
  svg = svg.replace(`viewBox="0 0 ${LARG} ${ALT}"`, `viewBox="${vb}"`).replace('<svg ', `<svg data-vb-fechado="${vb}" data-vb-aberto="0 0 ${LARG} ${ALT}" `);
}
const geo = { P: { origin: P.origin, scale: P.scale, azimuth: P.azimuth, elevation: P.elevation }, nq: NQ };
svg = svg.replace('<svg ', `<svg data-geo="${JSON.stringify(geo).replace(/"/g, '&quot;')}" `);
writeFileSync(join(SAIDA, 'cg-por-dentro.svg'), svg);
console.log('ok:', pecas.length, 'grupos,', (svg.length / 1024).toFixed(0), 'KB');
