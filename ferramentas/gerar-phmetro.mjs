// gerar-phmetro.mjs — gera a figura isométrica "por dentro" do pHmetro com eletrodo combinado de vidro (Equipamento 2).
//
// Para que serve: desenha em SVG, com o kit isométrico de ferramentas/anatomia-kit (MIT), o medidor de bancada, o braço com o
// eletrodo e o béquer. Cada peça vira um grupo <g class="cl-part" data-id="...">; o `data-id` é o `id` de
// src/data/equipamentos/phmetro-e-eletrodo-vidro.json. NOME, FUNÇÃO e FONTE que o aluno lê vêm desse arquivo, nunca do desenho.
//
// Fidelidade: a ORDEM e as relações (bulbo → solução interna → Ag/AgCl interno; câmara de referência → junção → amostra)
// seguem o Skoog, Fig. 23-3, 23-4 e 23-15. As MEDIDAS são esquemáticas (sem fonte): a página avisa isso.
//
// Como usar:   node ferramentas/gerar-phmetro.mjs
// Saída: src/components/ilustracoes/phmetro-por-dentro.svg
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

// ---------------------------------------------------------------- medidas (cm → unidades; ESQUEMÁTICAS, sem fonte)
const U = 7;
const cm = (v) => v * U;
const E = 3; // espessura das chapas
// medidor de bancada
const CAIXA = { x: cm(-22), y: cm(-12), w: cm(20), d: cm(16), r: 4 };
const H = cm(8.5), YQ = cm(3.5); // altura total; altura em que a frente vertical vira painel inclinado
const Y0 = CAIXA.y, Y1 = CAIXA.y + CAIXA.d, YTOPO = cm(-3);
const PERFIL = [[Y0, 8], [Y1, 8], [Y1, YQ], [YTOPO, H - E], [Y0, H - E]]; // [y, z] da parede lateral
// eletrodo, béquer e suporte (eixo do eletrodo em EX, EY)
const EX = cm(11), EY = cm(-4);
const RO = cm(0.6); // tubo externo (Ø 12 mm, do briefing)
const RI = cm(0.3); // tubo interno de vidro
const RB = cm(0.45); // bulbo
const ZBULBO = cm(4.55); // centro do bulbo
const ZTUBO0 = cm(4.6), ZTUBO1 = cm(15);
const ZJUN = cm(5.4); // junção
const RBEQ = cm(2.7), HBEQ = cm(7), ZLIQ = cm(6.2);
const ZBRACO = cm(11);

const EXP = {
  tampo: [0, 0, 300], painel: [0, 110, 0], lateral: [120, 0, 0], mostrador: [0, 80, 50],
  bulbo: [0, 0, -20], agcl: [0, 0, 78], sonda: null, juncao: null, // sonda e junção: calculadas abaixo (dependem da vista)
};

// ---------------------------------------------------------------- câmera
const pontos = [
  ...k.boxCorners(CAIXA, 0, H),
  ...k.boxCorners(CAIXA, EXP.tampo[2], H + EXP.tampo[2]),
  [CAIXA.x, Y1 + EXP.painel[1] + 14, 0], [CAIXA.x + CAIXA.w, Y1 + EXP.painel[1] + 14, YQ],
  ...k.boxCorners({ ...CAIXA, x: CAIXA.x + EXP.lateral[0] }, 0, H),
  ...k.boxCorners({ x: cm(-1), y: cm(-8), w: cm(17), d: cm(8) }, 0, cm(20)), // suporte, béquer e eletrodo (com folga para a explosão)
  [EX, EY, cm(24)], [EX, EY, -20],
];
const LARG = 680, ALT = 560;
const P = k.fitProjection(pontos, LARG, ALT, { pad: 22, azimuth: 38 });
const at = (p) => k.iso(p, P);
const S = (paths, o) => k.solidSvg(paths, o);
const L = (d, o) => k.lineSvg(d, o);
const [VX, VY] = k.towardViewer(P); // direção do olhar (em planta)
const NX = -VY, NY = VX; // perpendicular: lado "direito/esquerdo" da silhueta

const pecas = [];
function peca(id, corpo, { ex = [0, 0, 0], generico = false, decorativo = false, some = false, ordem = 0 } = {}) {
  const [dx, dy] = k.axisVector(P, ex);
  pecas.push({ ordem, html: `<g class="cl-part" data-id="${id}"${generico ? ' data-generico' : ''}${decorativo ? ' data-decorativo' : ''}${some ? ' data-some' : ''} data-dx="${dx.toFixed(2)}" data-dy="${dy.toFixed(2)}">${corpo}</g>` });
}
const liquido = (d, extra = '') => `<path class="cl-solucao" d="${d}"${extra}/>`;

const FX = G.frameOf([0, 0, 0], [1, 0, 0], [0, 1, 0], [0, 0, 1]); // prismas com eixo x (polígono = [y, z])
const prismaX = (poli, x0, x1) => G.prismOf(FX, poli, x0, x1, P);
const dIncl = (() => { const dy = Y1 - YTOPO, dz = H - YQ, n = Math.hypot(dy, dz); return { u: [-dy / n, dz / n], n: [dz / n, dy / n], len: n }; })();
function sobreInclinado(xc, larg, t, lt, esp) {
  const ponto = (s, h) => [Y1 + dIncl.u[0] * s + dIncl.n[0] * h, YQ + dIncl.u[1] * s + dIncl.n[1] * h];
  const s0 = t - lt / 2, s1 = t + lt / 2;
  return prismaX([ponto(s0, 0), ponto(s1, 0), ponto(s1, esp), ponto(s0, esp)], xc - larg / 2, xc + larg / 2);
}

/* ============================================================ estrutura: suporte (base, haste e braço) */
{
  const BX = cm(3.5), BY = EY;
  let c = S(k.slabOf({ x: BX - cm(4.5), y: BY - cm(3), w: cm(9), d: cm(6), r: 3 }, 0, cm(0.9), P, 4, 0.6), { tone: 'mid' });
  c += S(k.cylinder(BX, BY, cm(0.6), cm(0.9), ZBRACO + cm(1) - cm(0.9), P, 20), { tone: 'hi' });
  // braço horizontal até o eletrodo; a abraçadeira é só contorno (como as paredes de vidro do desenho)
  c += S(k.slabOf({ x: BX - cm(0.6), y: BY - cm(0.5), w: EX - BX + cm(0.6) + cm(0.9), d: cm(1), r: 2 }, ZBRACO, cm(1), P, 3), { tone: 'mid' });
  c += L(k.ring(EX, EY, cm(0.95), ZBRACO, P, 28) + k.ring(EX, EY, cm(0.95), ZBRACO + cm(1), P, 28), { tone: 'mid' });
  peca('suporte', c, { generico: true, decorativo: true, ordem: 0 });
}

/* ============================================================ estrutura: medidor (base fica; paredes, painel e tampo somem ao abrir) */
{
  let c = `<path class="iso-halo" d="${k.haloOf(CAIXA, 0, 8, P)}"/>`;
  c += S(k.slabOf(CAIXA, 0, 8, P, 4, 1), { tone: 'lo' });
  c += L(k.planOutline(k.insetPlan(CAIXA, 6), 8, P, 4), { tone: 'faint' });
  for (const [x, y] of k.corners(CAIXA, 14)) c += S(k.cylinder(x, y, 7, -4, 4, P, 20), { tone: 'lo' });
  peca('base_medidor', c, { generico: true, decorativo: true, ordem: 1 });
}
{
  let c = S(k.slabOf({ x: CAIXA.x, y: CAIXA.y, w: CAIXA.w, d: E, r: 1 }, 8, H - 8 - E, P, 2, 0.5), { tone: 'mid' }); // fundo
  c += S(prismaX(PERFIL, CAIXA.x, CAIXA.x + E), { tone: 'mid' }); // parede esquerda
  peca('carcaca', c, { generico: true, decorativo: true, some: true, ordem: 2 });
}
{
  peca('carcaca', S(prismaX(PERFIL, CAIXA.x + CAIXA.w - E, CAIXA.x + CAIXA.w), { tone: 'mid' }), { generico: true, decorativo: true, some: true, ex: EXP.lateral, ordem: 60 });
}

/* ============================================================ amplificador de alta impedância (placa sobre quatro colunas) */
{
  const PCB = { x: cm(-20), y: cm(-9.5), w: cm(15), d: cm(9), r: 1.5 };
  const z0 = cm(2.2);
  let c = '';
  for (const [x, y] of k.corners(PCB, 6)) c += S(k.cylinder(x, y, 2.2, 8, z0 - 8, P, 12), { tone: 'lo' });
  c += S(k.slabOf(PCB, z0, cm(0.25), P, 3), { tone: 'lo' });
  c += L(k.planOutline(k.insetPlan(PCB, 3), z0 + cm(0.25), P, 3), { tone: 'faint' });
  // blocos genéricos (componentes; o livro não os detalha) e um bloco maior à frente: o estágio de entrada
  for (let n = 0; n < 8; n++) {
    const w = cm(1.4 + (n % 3) * 0.5);
    c += S(k.slabOf({ x: PCB.x + cm(1.2 + (n % 4) * 3.3), y: PCB.y + cm(1.4 + Math.floor(n / 4) * 3.6), w, d: cm(1.0), r: 0.5 }, z0 + cm(0.25), cm(0.35), P, 2), { tone: 'mid' });
  }
  c += S(k.slabOf({ x: PCB.x + cm(11), y: PCB.y + cm(5.2), w: cm(2.6), d: cm(2.6), r: 0.8 }, z0 + cm(0.25), cm(0.5), P, 3), { tone: 'hi', lit: true });
  peca('amplificador_alta_impedancia', c, { ordem: 10 });
}

/* ============================================================ béquer com a amostra */
{
  const bx = EX, by = EY;
  let c = S(k.cylinder(bx, by, RBEQ, 0, cm(0.35), P, 40), { tone: 'lo' });
  const liq = k.cylinder(bx, by, RBEQ - cm(0.15), cm(0.35), ZLIQ - cm(0.35), P, 40);
  c += liquido(liq.fill);
  c += L(k.ring(bx, by, RBEQ - cm(0.15), ZLIQ, P, 40), { tone: 'lo' });
  const lft = [bx + NX * RBEQ, by + NY * RBEQ], rgt = [bx - NX * RBEQ, by - NY * RBEQ];
  c += L(k.rise(lft, cm(0.35), HBEQ, P) + k.rise(rgt, cm(0.35), HBEQ, P) + k.ring(bx, by, RBEQ, HBEQ, P, 40), { tone: 'mid' });
  peca('bequer_amostra', c, { ordem: 20 });
  // frascos de solução (escolher um troca a solução do béquer) — controle no próprio bancada
  const { texto } = criarControles({ k, G, P, at, S, L, cm });
  let f = '';
  const FR = [['agua', 3, 'H₂O'], ['2', 6.2, '2'], ['4', 9.4, '4'], ['7', 12.6, '7'], ['10', 15.8, '10'], ['12', 19, '12']];
  FR.forEach(([v, x, rot], i) => {
    const xf = cm(x - 1), yf = cm(5.5), R = cm(1.0);
    let b = S(k.cylinder(xf, yf, R, 0, cm(3.2), P, 18, 0.5), { tone: 'hi' }) + S(k.cylinder(xf, yf, R * 0.45, cm(3.2), cm(0.8), P, 12), { tone: 'mid' });
    b += `<g style="opacity:${0.25 + 0.1 * i}">${S(k.cylinder(xf, yf, R - cm(0.15), cm(0.2), cm(1.8), P, 18), { tone: 'lo' })}</g>`;
    b += texto([xf, yf + cm(2), 0], rot, { size: 8, cor: 'var(--anatomy-mid)' });
    b += `<g data-mostra="ph=${v}"${v === '7' ? '' : ' style="display:none"'}>${L(k.ring(xf, yf, R + cm(0.8), 0.5, P, 24), { tone: 'lit', free: true })}</g>`;
    f += `<g data-escolha="ph" data-valor="${v}">${b}</g>`;
  });
  peca('bequer_amostra', f, { ordem: 21 });
}

/* ============================================================ eletrodo combinado, de fora para dentro */
// câmara externa da referência: tubo de vidro, solução de cloreto e o segundo elemento Ag/AgCl
{
  const kcl = k.cylinder(EX, EY, RO - cm(0.06), ZTUBO0 + cm(0.2), cm(8.3), P, 28);
  let c = liquido(kcl.fill, ' style="opacity:0.55"');
  const lft = [EX + NX * RO, EY + NY * RO], rgt = [EX - NX * RO, EY - NY * RO];
  c += L(k.rise(lft, ZTUBO0, ZTUBO1, P) + k.rise(rgt, ZTUBO0, ZTUBO1, P) + k.ring(EX, EY, RO, ZTUBO0, P, 28) + k.ring(EX, EY, RO, ZTUBO1, P, 28), { tone: 'mid' });
  // segundo Ag/AgCl, no anel entre os dois tubos (atrás do tubo interno)
  const ox = EX - NX * cm(0.45), oy = EY - NY * cm(0.45);
  c += S(k.cylinder(ox, oy, 0.5, cm(6), cm(8.8), P, 10), { tone: 'hi' });
  c += S(k.cylinder(ox, oy, 0.95, cm(6), cm(2), P, 12), { tone: 'mid' }); // cobertura de AgCl
  peca('camara_referencia_kcl', c, { ordem: 30 });
}
// solução interna de HCl: dentro do bulbo e do tubo interno
{
  const bol = G.sphereOf([EX, EY, ZBULBO], RB - cm(0.07), P);
  const col = k.cylinder(EX, EY, RI - cm(0.05), ZBULBO, cm(6.4), P, 20);
  peca('solucao_interna_hcl', liquido(bol.fill) + liquido(col.fill), { ordem: 31 });
}
// Ag/AgCl interno: fio fino dentro da solução, com a ponta coberta de AgCl
{
  let c = S(k.cylinder(EX, EY, 0.5, cm(5.2), cm(9.6), P, 10), { tone: 'hi' });
  c += S(k.cylinder(EX, EY, 0.95, cm(5.2), cm(1.8), P, 12), { tone: 'mid' });
  peca('eletrodo_interno_agcl', c, { ex: EXP.agcl, ordem: 32 });
}
// bulbo de vidro e o tubo interno (contorno)
{
  let c = S(G.sphereOf([EX, EY, ZBULBO], RB, P), { tone: 'hi', lit: true });
  const lft = [EX + NX * RI, EY + NY * RI], rgt = [EX - NX * RI, EY - NY * RI];
  c += L(k.rise(lft, ZBULBO, cm(14.2), P) + k.rise(rgt, ZBULBO, cm(14.2), P) + k.ring(EX, EY, RI, cm(14.2), P, 20), { tone: 'mid' });
  peca('bulbo_vidro', c, { ex: EXP.bulbo, ordem: 33 });
}
// junção porosa: disco na parede do tubo, do lado do observador
{
  const F = G.frameAlong([EX + VX * (RO - cm(0.1)), EY + VY * (RO - cm(0.1)), ZJUN], [VX, VY, 0]);
  let c = S(G.disc(0, cm(0.22), cm(0.24), F, P), { tone: 'hi', lit: true });
  c += L(G.ribsOf(F, 0.2, cm(0.22) - 0.2, cm(0.24), 8, P), { tone: 'lo' });
  peca('juncao_porosa', c, { ex: [VX * 42, VY * 42, 0], ordem: 34 });
}
// sonda de temperatura: haste fina ao lado do eletrodo, com o sensor na ponta, e o fio até o medidor
const SX = EX + NX * cm(1.7), SY = EY + NY * cm(1.7);
{
  let c = S(k.cylinder(SX, SY, cm(0.22), cm(3.7), cm(10.8), P, 16), { tone: 'mid' });
  c += S(G.sphereOf([SX, SY, cm(3.7)], cm(0.3), P), { tone: 'hi', lit: true });
  const lead = k.wireSvg(at([SX, SY, cm(14.5)]), at([cm(-7), cm(-7), cm(2.7)]), {
    via: [at([SX, SY, cm(17)]), at([cm(-7), SY, cm(17)]), at([cm(-7), cm(-7), cm(17)])], tone: 'lo', size: 0.9,
  });
  peca('sonda_temperatura', c + lead, { ex: [NX * 45, NY * 45, 24], ordem: 35 });
}
// cabeça do eletrodo (conector) e cabo até a placa
{
  let c = S(k.cylinder(EX, EY, cm(0.7), ZTUBO1, cm(1.4), P, 24, 0.4), { tone: 'mid' });
  c += S(k.cylinder(EX, EY, cm(0.3), ZTUBO1 + cm(1.4), cm(0.7), P, 16), { tone: 'hi' });
  const cabo = k.wireSvg(at([EX, EY, ZTUBO1 + cm(2.1)]), at([cm(-10.5), cm(-8), cm(2.7)]), {
    via: [at([EX, EY, cm(18)]), at([cm(-10.5), EY, cm(18)]), at([cm(-10.5), cm(-8), cm(18)])], tone: 'lit', size: 1.1,
  });
  peca('cabo_bnc_blindado', c + cabo, { ordem: 36 });
}

/* ============================================================ frente do medidor: painel vertical, mostrador e tampo */
const SAIDAS = { x: 0, y: 0 };
{
  const PN = { x: CAIXA.x, y: Y1 - E, w: CAIXA.w, d: E, r: 1 };
  peca('painel_frontal', S(k.slabOf(PN, 8, YQ - 8, P, 2, 0.6), { tone: 'hi' }), { generico: true, decorativo: true, some: true, ex: EXP.painel, ordem: 40 });

  // tampo (plano + painel inclinado)
  const planoTopo = { x: CAIXA.x, y: Y0, w: CAIXA.w, d: YTOPO - Y0, r: 1 };
  const incl = [[YTOPO, H], [Y1, YQ], [Y1 - 0.6, YQ - E], [YTOPO - 0.6, H - E]];
  let t = S(k.slabOf(planoTopo, H - E, E, P, 2, 0.6), { tone: 'hi' }) + S(prismaX(incl, CAIXA.x, CAIXA.x + CAIXA.w), { tone: 'hi' });
  t += L(k.planOutline(k.insetPlan(planoTopo, 5), H, P, 2), { tone: 'faint' });
  peca('tampo', t, { generico: true, decorativo: true, some: true, ex: EXP.tampo, ordem: 50 });

  // mostrador (tela de 9 × 4,5 cm) e três teclas, sobre o painel inclinado; os números são texto vivo (data-saida)
  const xc = cm(-12);
  let m = S(sobreInclinado(xc, cm(9), dIncl.len * 0.58, cm(4.5), 1.2), { tone: 'lo', crease: 'none' });
  const posIncl = (x, s, h) => at([x, Y1 + dIncl.u[0] * s + dIncl.n[0] * h, YQ + dIncl.u[1] * s + dIncl.n[1] * h]);
  // quatro teclas: pH · mV · µS/cm escolhem o modo de leitura; CAL registra o tampão que estiver no béquer
  const TECLAS = [['ph', 'pH'], ['mv', 'mV'], ['cond', 'µS/cm'], ['cal', 'CAL']];
  TECLAS.forEach(([v, rot], i) => {
    const xk = xc + cm(-4.5 + i * 3);
    const tecla = S(sobreInclinado(xk, cm(2.4), dIncl.len * 0.13, cm(1.3), 1.4), { tone: 'mid' });
    const [kx, ky] = posIncl(xk, dIncl.len * 0.13, 2.6);
    const marca = `<text class="cl-mono" x="${kx.toFixed(1)}" y="${(ky + 1.6).toFixed(1)}" text-anchor="middle" style="font-size:4.4px;font-weight:600;fill:var(--anatomy-mid);pointer-events:none">${rot}</text>`;
    const luz = v === 'cal' ? '' : `<g data-mostra="modo=${v}"${v === 'ph' ? '' : ' style="display:none"'}><circle cx="${kx.toFixed(1)}" cy="${(ky - 4.2).toFixed(1)}" r="1" style="fill:var(--anatomy-lit);stroke:none"/></g>`;
    m += v === 'cal' ? `<g data-escolha="cal" data-ciclo="a,b">${tecla}${marca}</g>` : `<g data-escolha="modo" data-valor="${v}">${tecla}${marca}${luz}</g>`;
  });
  const [tx, ty] = posIncl(xc, dIncl.len * 0.58, 1.6);
  const txt = (dx, dy, id, valor, tam) => `<text class="cl-mono" data-saida="${id}" x="${(tx + dx).toFixed(1)}" y="${(ty + dy).toFixed(1)}" text-anchor="middle" style="font-size:${tam}px;font-weight:600;fill:var(--anatomy-lit);pointer-events:none">${valor}</text>`;
  m += txt(-4, -1.6, 'ph', '7,00', 9) + txt(17, -1.6, 'unid', 'pH', 5.2) + txt(-17, 7, 'mv', '0,0 mV', 5.2) + txt(17, 7, 't', '25,0 °C', 5.2) + txt(0, 13.5, 'estado', 'estável', 4.6);
  peca('mostrador_calibracao', m, { ex: EXP.mostrador, ordem: 53 });
  const { botaoFrontal, texto: textoC } = criarControles({ k, G, P, at, S, L, cm });
  let kb = botaoFrontal('botao_temp', cm(-4), (8 + YQ) / 2 + 1, cm(0.9), Y1 + 0.2);
  kb += textoC([cm(-4), Y1 + cm(1.1), 8 + 1.5], '°C', { size: 6.5, cor: 'var(--anatomy-mid)' });
  peca('sonda_temperatura', kb, { ex: EXP.mostrador, ordem: 54 });
}

/* ============================================================ saída */
pecas.sort((a, b) => a.ordem - b.ordem);
const rotulo =
  'pHmetro de bancada com eletrodo combinado de vidro em corte. Ao desmontar, o tampo do medidor sobe e o painel avança, ' +
  'e o eletrodo mostra o bulbo de vidro, a solução interna de HCl, o fio de Ag/AgCl, a câmara de referência com a junção porosa, ' +
  'a sonda de temperatura, o cabo até o amplificador de alta impedância e o mostrador.';
let svg = k.figureSvg({ width: LARG, height: ALT, label: rotulo, body: pecas.map((p) => p.html).join('') });
{
  // enquadramento do aparelho FECHADO (mesma proporção do quadro)
  const tela = [...k.boxCorners({ x: CAIXA.x - 4, y: CAIXA.y - 4, w: cm(37), d: cm(24) }, -4, cm(21))].map(at);
  const xs = tela.map((q) => q[0]), ys = tela.map((q) => q[1]);
  const cx = (Math.min(...xs) + Math.max(...xs)) / 2, cy = (Math.min(...ys) + Math.max(...ys)) / 2;
  const larg = Math.max(Math.max(...xs) - Math.min(...xs) + 40, (Math.max(...ys) - Math.min(...ys) + 40) * (LARG / ALT));
  const alt = larg * (ALT / LARG);
  const vb = [cx - larg / 2, cy - alt / 2, larg, alt].map((n) => n.toFixed(1)).join(' ');
  svg = svg.replace(`viewBox="0 0 ${LARG} ${ALT}"`, `viewBox="${vb}"`).replace('<svg ', `<svg data-vb-fechado="${vb}" data-vb-aberto="0 0 ${LARG} ${ALT}" `);
}
const geo = { P: { origin: P.origin, scale: P.scale, azimuth: P.azimuth, elevation: P.elevation }, nq: NQ };
svg = svg.replace('<svg ', `<svg data-geo="${JSON.stringify(geo).replace(/"/g, '&quot;')}" `);
writeFileSync(join(SAIDA, 'phmetro-por-dentro.svg'), svg);
console.log('ok:', pecas.length, 'grupos,', (svg.length / 1024).toFixed(0), 'KB');
