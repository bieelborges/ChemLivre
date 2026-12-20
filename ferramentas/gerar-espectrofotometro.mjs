// gerar-espectrofotometro.mjs — gera a figura isométrica "por dentro" do espectrofotômetro (Fase 4.2).
//
// Para que serve: desenha em SVG, com o kit isométrico da pasta ferramentas/anatomia-kit (MIT), o espectrofotômetro de
// FEIXE ÚNICO peça por peça, na ordem do caminho óptico do Skoog (Fig. 13-17b, p. 294). Cada peça vira um grupo
// <g class="cl-part" data-id="...">; o `data-id` é o `id` de src/data/equipamentos/espectrofotometro.json. O NOME e a
// FUNÇÃO que o aluno lê vêm desse arquivo (com fonte), nunca do desenho.
//
// Onde se encaixa: as MEDIDAS e as POSIÇÕES são as da bancada 3D (src/lab/cena/espectrofotometro.ts), para o aluno
// reconhecer o mesmo aparelho nas duas telas: carcaça 41,3 × 34,3 × 21,6 cm, frente vertical até 8,5 cm e painel
// inclinado com o mostrador (do 20D+), botões 0 % T e 100 % T na frente, botão de λ no tampo, uma lente objetiva.
// As distâncias INTERNAS não são publicadas (docs/moldes/ESPECIFICACOES.md): a ordem é a do diagrama; as posições são aproximadas.
//
// Como usar:   node ferramentas/gerar-espectrofotometro.mjs
// Saída: src/components/ilustracoes/espectrofotometro-por-dentro.svg  e  iso-kit.css
import { writeFileSync, readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const AQUI = dirname(fileURLToPath(import.meta.url));
const KIT = process.env.ANATOMY_KIT ?? join(AQUI, 'anatomia-kit'); // padrão: a cópia que mora no projeto
const k = await import(pathToFileURL(join(KIT, 'iso-kit.mjs')).href);
const G = await import(pathToFileURL(join(KIT, 'lathe.mjs')).href);
const SAIDA = join(AQUI, '../src/components/ilustracoes');
const dados = JSON.parse(readFileSync(join(AQUI, '../src/data/equipamentos/espectrofotometro.json'), 'utf8'));

// ---------------------------------------------------------------- medidas (cm do aparelho → unidades do desenho)
// Eixos do desenho: x = largura, y = profundidade (+y = frente do aparelho), z = altura.
const U = 7; // 1 cm = 7 unidades
const cm = (v) => v * U;
const { largura: Wc, altura: Hc, profundidade: Dc } = dados.instrumento.carcaca_cm; // Manual do operador, Tab. 1-1
const W = cm(Wc), D = cm(Dc), H = cm(Hc);
const CAIXA = { x: -W / 2, y: -D / 2, w: W, d: D, r: 4 };
const YQUEBRA = cm(8.5); // altura em que a frente vertical vira painel inclinado (bancada 3D)
const YTOPO = D / 2 - cm(7.65); // onde o painel inclinado encontra o tampo plano
const ZB = cm(19.3); // altura do plano óptico (o feixe atravessa a cubeta aqui)
const ZCHASSI = cm(16.4); // topo da placa do chassi óptico
const E = 3; // espessura das chapas da carcaça

// feixe de entrada e de saída: as mesmas retas da bancada 3D (x e profundidade em cm)
const zEnt = (x) => -11 + (x + 12) * (4 / 28);
const zSai = (x) => -7 + (16 - x) * (4 / 22);
const pos = (xcm, zcm) => [cm(xcm), cm(zcm)];
const LAMP = pos(-17.5, zEnt(-17.5));
const COND = pos(-14.8, zEnt(-14.8));
const FEND = pos(-12, zEnt(-12));
const OBJ = [cm(5), cm((zEnt(5) + zSai(5)) / 2)];
const REDE = pos(16, -7);
const FSAI = pos(-6, zSai(-6));
const CLUZ = pos(-7.8, zSai(-7.8));
const CUB = pos(-10, zSai(-10));
const BLOQ = pos(-12.4, zSai(-12.4));
const FILT = pos(-14.2, zSai(-14.2));
const FOTO = pos(-16.8, zSai(-16.8));
const CAME = pos(13.6, -3);
const LAMBDA = pos(13, -3); // botão de λ no tampo (o eixo desce até o came)

// explosão (em unidades do desenho)
const EXP = { tampo: [0, 0, 300], painel: [0, 110, 0], cubeta: [0, 0, 0], lateral: [120, 0, 0], // saem e somem ao abrir
  botaoLambda: [0, 0, 36], colar: [0, 0, 100], frenteZero: [90, 45, 0], frenteCem: [-90, 45, 0], frenteAlavanca: [60, 45, 0] }; // controles: ficam, separados do lugar de origem

// ---------------------------------------------------------------- câmera
const pontos = [
  ...k.boxCorners(CAIXA, 0, H),
  ...k.boxCorners(CAIXA, EXP.tampo[2], H + EXP.tampo[2]),
  [CAIXA.x, CAIXA.y + CAIXA.d + EXP.painel[1] + 14, 0],
  [CAIXA.x + CAIXA.w, CAIXA.y + CAIXA.d + EXP.painel[1] + 14, YQUEBRA],
  ...k.boxCorners({ ...CAIXA, x: CAIXA.x + EXP.lateral[0] }, 0, H),
];
const LARG = 680, ALT = 560;
const P = k.fitProjection(pontos, LARG, ALT, { pad: 22, azimuth: 38 });
const at = (p) => k.iso(p, P);
const S = (paths, o) => k.solidSvg(paths, o);
const L = (d, o) => k.lineSvg(d, o);

// cada peça é um grupo com o id do JSON; `ex` = vetor de explosão (vira deslocamento de tela, calculado aqui)
const pecas = [];
function peca(id, corpo, { ex = [0, 0, 0], generico = false, decorativo = false, some = false, ordem = 0 } = {}) {
  const [dx, dy] = k.axisVector(P, ex);
  pecas.push({ ordem, html: `<g class="cl-part" data-id="${id}"${generico ? ' data-generico' : ''}${decorativo ? ' data-decorativo' : ''}${some ? ' data-some' : ''} data-dx="${dx.toFixed(2)}" data-dy="${dy.toFixed(2)}">${corpo}</g>` });
}

// quadros de referência: eixo x deitado (perfis em y–z) e eixo y deitado (botões na frente)
const FX = G.frameOf([0, 0, 0], [1, 0, 0], [0, 1, 0], [0, 0, 1]); // polígono = [y, z]
const prismaX = (poli, x0, x1) => G.prismOf(FX, poli, x0, x1, P);
const eixoX = [1, 0, 0];
const eixoY = [0, 1, 0];

// pequena peça sobre o painel inclinado: centro `t` (unidades ao longo da inclinação, a partir da base) e comprimento `lt`
const dIncl = (() => { const dy = D / 2 - YTOPO, dz = H - YQUEBRA, n = Math.hypot(dy, dz); return { u: [-dy / n, dz / n], n: [dz / n, dy / n], len: n }; })();
function sobreInclinado(xc, larg, t, lt, esp) {
  // u = direção que sobe a inclinação (de y = D/2, z = YQUEBRA para YTOPO, H); n = normal para fora
  const ponto = (s, h) => [D / 2 + dIncl.u[0] * s + dIncl.n[0] * h, YQUEBRA + dIncl.u[1] * s + dIncl.n[1] * h];
  const s0 = t - lt / 2, s1 = t + lt / 2;
  return prismaX([ponto(s0, 0), ponto(s1, 0), ponto(s1, esp), ponto(s0, esp)], xc - larg / 2, xc + larg / 2);
}

/* ============================================================ estrutura genérica (sem rótulo didático) */
{
  // piso, parede do fundo e parede esquerda (as paredes da frente e da direita foram retiradas, como num corte)
  let c = `<path class="iso-halo" d="${k.haloOf(CAIXA, 0, 8, P)}"/>`;
  c += S(k.slabOf(CAIXA, 0, 8, P, 4, 1), { tone: 'lo' });
  c += L(k.planOutline(k.insetPlan(CAIXA, 6), 8, P, 4), { tone: 'faint' });
  for (const [x, y] of k.corners(CAIXA, 14)) c += S(k.cylinder(x, y, 7, -4, 4, P, 20), { tone: 'lo' }); // pés
  c += S(k.slabOf({ x: CAIXA.x, y: CAIXA.y, w: W, d: E, r: 1 }, 8, H - 8 - E, P, 2, 0.5), { tone: 'mid' }); // fundo
  // parede esquerda com o perfil da carcaça (frente vertical até YQUEBRA e depois inclinada)
  c += S(prismaX([[-D / 2, 8], [D / 2, 8], [D / 2, YQUEBRA], [YTOPO, H - E], [-D / 2, H - E]], -W / 2, -W / 2 + E), { tone: 'mid' });
  peca('carcaca', c, { generico: true, decorativo: true, some: true, ordem: 0 });
}
{
  // placa do chassi óptico (38 × 18 cm) sobre 4 colunas, como na bancada 3D
  const CH = { x: -cm(19), y: cm(-15.5), w: cm(38), d: cm(18), r: 3 };
  let c = '';
  for (const [xc, yc] of [[-17, -14], [17, -14], [-17, 1], [17, 1]]) c += S(k.cylinder(cm(xc), cm(yc), cm(0.35), 8, ZCHASSI - 8 - cm(0.6), P, 14), { tone: 'lo' });
  c += S(k.slabOf(CH, ZCHASSI - cm(0.6), cm(0.6), P, 3, 0.6), { tone: 'mid' });
  c += L(k.planOutline(k.insetPlan(CH, 4), ZCHASSI, P, 3), { tone: 'faint' });
  peca('chassi', c, { generico: true, decorativo: true, ordem: 1 });
}

/* ============================================================ parede direita (sai para o lado; fecha o aparelho) */
{
  const dir = prismaX([[-D / 2, 8], [D / 2, 8], [D / 2, YQUEBRA], [YTOPO, H - E], [-D / 2, H - E]], W / 2 - E, W / 2);
  peca('carcaca', S(dir, { tone: 'mid' }), { generico: true, decorativo: true, some: true, ex: EXP.lateral, ordem: 60 });
}

/* ============================================================ amplificador (placa 22 × 9 cm, a 6 cm de altura) */
{
  const PCB = { x: cm(-2 - 11), y: cm(9 - 4.5), w: cm(22), d: cm(9), r: 1.5 };
  const z0 = cm(6);
  let c = '';
  for (const [x, y] of k.corners(PCB, 6)) c += S(k.cylinder(x, y, 2.2, 8, z0 - 8, P, 12), { tone: 'lo' });
  c += S(k.slabOf(PCB, z0, cm(0.25), P, 3), { tone: 'lo' });
  c += L(k.planOutline(k.insetPlan(PCB, 3), z0 + cm(0.25), P, 3), { tone: 'faint' });
  // dez componentes (blocos genéricos, como na bancada 3D; o livro não os descreve)
  for (let n = 0; n < 10; n++) {
    const w = cm(1.6 + (n % 3) * 0.6);
    c += S(k.slabOf({ x: cm(-11 + (n % 5) * 4.5) - w / 2, y: cm(6.6 + Math.floor(n / 5) * 4) - cm(0.55), w, d: cm(1.1), r: 0.5 }, z0 + cm(0.25), cm(0.35), P, 2), { tone: 'mid' });
  }
  peca('amplificador', c, { ordem: 2 });
}

/* ============================================================ peças ópticas (de trás para a frente) */
const NF = 31; // posições do botão de λ desenhadas (340 → 950 nm): a página mostra a mais próxima
const lambdaDe = (i) => 340 + (610 * i) / (NF - 1);
const quadros = (fn) => Array.from({ length: NF }, (_, i) => `<g data-frame="${i}"${i === 13 ? '' : ' style="display:none"'}>${fn(i, lambdaDe(i))}</g>`).join('');
const FZ = G.frameOf([0, 0, 0], [0, 0, 1], [1, 0, 0], [0, 1, 0]); // prismas em pé (polígono = [x, y])
// haste + base de apoio sobre o chassi (suporte genérico, sem rótulo)
const suporte = (x, y, r = 3, z1 = ZB - 10) => S(k.cylinder(x, y, r, ZCHASSI, Math.max(2, z1 - ZCHASSI), P, 14), { tone: 'lo' }) +
  S(k.cylinder(x, y, r * 2, ZCHASSI, 2, P, 20, 0.4), { tone: 'lo' });

// lâmpada de tungstênio: soquete + bulbo (r 0,9 cm) + filamento aceso. A discussão sobre OUTRAS fontes (deutério, halogênio)
// fica no texto da peça (espectrofotometro.json → lampada.discussao), não no desenho.
{
  const [x, y] = LAMP;
  let c = S(k.cylinder(x, y, cm(0.7), ZCHASSI, ZB - cm(0.9) - ZCHASSI - 1, P, 20), { tone: 'mid' });
  c += S(G.sphereOf([x, y, ZB], cm(0.9), P), { tone: 'hi' });
  c += L(k.segment([x - 1.5, y, ZB - 3], [x - 1.5, y, ZB + 3], P) + k.segment([x + 1.5, y, ZB - 3], [x + 1.5, y, ZB + 3], P), { tone: 'lit' });
  peca('lampada', c, { ordem: 10 });
}

// lente (disco de vidro) com o eixo ao longo do feixe; a haste é só suporte (sem rótulo)
function lente(id, [x, y], r, esp, ordem) {
  const F = G.frameAlong([x - esp / 2, y, ZB], eixoX);
  let c = suporte(x, y, 2.4, ZB - r);
  c += S(G.solidOf([[0, 0], [esp * 0.25, r * 0.78], [esp * 0.5, r], [esp * 0.75, r * 0.78], [esp, 0]], F, P), { tone: 'hi', lit: true });
  peca(id, c, { ordem });
}
lente('lente_condensadora', COND, cm(0.9), cm(0.4), 11);

// fendas: duas lâminas de 1,1 × 2,6 cm com 0,14 cm de abertura sobre o feixe (bancada 3D)
function fenda(id, [x, y], ordem) {
  const alt = cm(2.6), z0 = ZB - alt / 2, larg = cm(1.1), ab = cm(0.5); // abertura exagerada de propósito (real: 0,14 cm), para ver a banda passar
  let c = suporte(x, y, 2, z0);
  c += S(k.slabOf({ x: x - 0.4, y: y - ab / 2 - larg, w: 0.8, d: larg, r: 0.2 }, z0, alt, P, 2), { tone: 'mid' });
  c += S(k.slabOf({ x: x - 0.4, y: y + ab / 2, w: 0.8, d: larg, r: 0.2 }, z0, alt, P, 2), { tone: 'mid' });
  peca(id, c, { ordem });
}
fenda('fenda_entrada', FEND, 12);

// rede de difração (0,35 × 3 × 3 cm) sobre base giratória de r 1,4 cm; ranhuras só indicadas.
// O ângulo é ILUSTRATIVO (±20° em volta de 645 nm): a densidade de ranhuras do Spectronic 20 não tem fonte (`pendente` no JSON).
{
  const [x, y] = REDE;
  const lado = cm(3), esp = cm(0.35), z0 = ZB - lado / 2;
  let c = suporte(x, y, 3, z0 - cm(0.5));
  c += S(k.cylinder(x, y, cm(1.4), z0 - cm(0.5), cm(0.5), P, 28, 0.4), { tone: 'lo' });
  c += `<g data-frames="rede">` + quadros((i, lam) => {
    const th = (((lam - 645) / 305) * 20 * Math.PI) / 180;
    const n = [Math.cos(th), Math.sin(th)], t = [-Math.sin(th), Math.cos(th)];
    const pt = (a, b) => [x + n[0] * a + t[0] * b, y + n[1] * a + t[1] * b];
    const poli = [pt(-esp / 2, -lado / 2), pt(esp / 2, -lado / 2), pt(esp / 2, lado / 2), pt(-esp / 2, lado / 2)];
    let f = S(G.prismOf(FZ, poli, z0, z0 + lado, P), { tone: 'hi', lit: true });
    let r = '';
    for (let b = -lado / 2 + 2.5; b <= lado / 2 - 2; b += 1.8) { const q = pt(-esp / 2, b); r += k.segment([q[0], q[1], z0 + 3], [q[0], q[1], z0 + lado - 3], P); }
    return f + L(r, { tone: 'faint' });
  }) + `</g>`;
  peca('rede', c, { ordem: 13 });
}

// lente objetiva (r 2,7 cm): UMA só, entre o feixe de entrada e o de saída, como no diagrama do Skoog (p. 294)
lente('lente_objetiva', OBJ, cm(2.7), cm(1.0), 14);

// came do λ (r 1,6 cm) + eixo até o botão do tampo (r 0,2 cm) + braço até o suporte da rede (gira com o botão)
{
  const [x, y] = CAME;
  const zc = cm(17.3);
  let c = S(k.cylinder(x, y, cm(1.6), zc, cm(0.5), P, 28, 0.4), { tone: 'mid' });
  c += S(k.cylinder(LAMBDA[0], LAMBDA[1], cm(0.2), zc, H - E - zc, P, 12), { tone: 'hi' });
  c += S(k.cylinder(x, y, 3, ZCHASSI, zc - ZCHASSI, P, 12), { tone: 'lo' });
  const zt = zc + cm(0.5);
  c += `<g data-frames="came">` + quadros((i) => {
    const ang = ((-150 + (300 * i) / (NF - 1) - 90) * Math.PI) / 180;
    const ex = x + Math.cos(ang) * cm(1.35), ey = y + Math.sin(ang) * cm(1.35);
    const fim = [REDE[0] + cm(0.9), REDE[1] + cm(1.1)];
    return L(k.segment([x, y, zt], [ex, ey, zt], P), { tone: 'hi' }) + L(k.segment([ex, ey, zt], [fim[0], fim[1], zt], P), { tone: 'mid', free: true }) +
      k.dotsSvg([at([ex, ey, zt]), at([fim[0], fim[1], zt])], { size: 0.5 });
  }) + `</g>`;
  peca('came_lambda', c, { ordem: 15 });
}

fenda('fenda_saida', FSAI, 20);

// controle de luz: placa 2,8 × 3,2 cm com corte em V (Skoog, Fig. 13-18)
{
  const [x, y] = CLUZ;
  const lat = cm(2.8), alt = cm(3.2), z0 = ZB - alt / 2;
  let c = suporte(x, y, 2, z0);
  c += S(k.slabOf({ x: x - 0.5, y: y - lat / 2, w: 1, d: lat, r: 0.2 }, z0, alt, P, 2), { tone: 'mid' });
  c += L(k.segment([x + 0.5, y - cm(0.25), z0 + alt], [x + 0.5, y, ZB - cm(0.6)], P) + k.segment([x + 0.5, y + cm(0.25), z0 + alt], [x + 0.5, y, ZB - cm(0.6)], P), { tone: 'hi' });
  peca('controle_luz', c, { ordem: 21 });
}

// cubeta quadrada de ½ pol. (12,5 mm) dentro do adaptador (r 1,25 cm, 4,4 cm de altura); solução de [Co(acac)₃]
{
  const [x, y] = CUB;
  const lado = cm(1.25), zi = ZB - cm(1.3), zf = zi + cm(4.5);
  const zad0 = ZB + cm(0.6) - cm(2.2), zad1 = zad0 + cm(4.4), ra = cm(1.25);
  let c = S(k.cylinder(x, y, 3.5, ZCHASSI, zad0 - ZCHASSI, P, 14), { tone: 'lo' }); // pé do adaptador
  // adaptador: cilindro de paredes finas, só contorno (como o translúcido da bancada 3D)
  c += L(k.ring(x, y, ra, zad0, P, 40), { tone: 'mid' });
  const quadro = { x: x - lado / 2, y: y - lado / 2, w: lado, d: lado, r: 0.6 };
  c += S(k.slabOf(quadro, zi, zf - zi, P, 2), { tone: 'hi', lit: true });
  const liq = k.slabOf(k.insetPlan(quadro, 0.9), zi + 1, cm(3), P, 2);
  c += `<path class="cl-solucao" d="${liq.fill}"/>`;
  c += L(k.planOutline(k.insetPlan(quadro, 0.9), zi + 1 + cm(3), P, 2), { tone: 'lo' });
  const a = (P.azimuth * Math.PI) / 180, n = [-Math.sin(a), Math.cos(a)];
  const lft = [x + n[0] * ra, y + n[1] * ra], rgt = [x - n[0] * ra, y - n[1] * ra];
  c += L(k.rise(lft, zad0, zad1, P) + k.rise(rgt, zad0, zad1, P) + k.ring(x, y, ra, zad1, P, 40), { tone: 'mid' });
  peca('cubeta', c, { ordem: 22, ex: EXP.cubeta });
}

// bloqueador: lâmina de 2,2 × 2,0 cm articulada acima do feixe; cai quando a cubeta sai
{
  const [x, y] = BLOQ;
  const hz = ZB + cm(1.6);
  let c = suporte(x, y + cm(1.2), 2, hz - 3);
  c += S(k.cylinder(x, y + cm(1.2), 1.6, hz - 3, 6, P, 12), { tone: 'mid' });
  c += S(k.slabOf({ x: x - 0.35, y: y - cm(1.0), w: 0.7, d: cm(2.0), r: 0.2 }, hz - cm(2.2), cm(2.2), P, 2), { tone: 'hi' });
  peca('bloqueador', c, { ordem: 23 });
}

// filtro de faixa: placa de 2 × 2 cm
{
  const [x, y] = FILT;
  const l = cm(2);
  let c = suporte(x, y, 2, ZB - l / 2);
  c += S(k.slabOf({ x: x - 0.7, y: y - l / 2, w: 1.4, d: l, r: 0.3 }, ZB - l / 2, l, P, 2), { tone: 'mid' });
  peca('filtro', c, { ordem: 24 });
}

// fotocélula: corpo metálico (r 1,1 cm × 1,6 cm) com a janela voltada para o filtro (bancada 3D)
{
  const [x, y] = FOTO;
  const F = G.frameAlong([x - cm(0.8), y, ZB], eixoX);
  let c = suporte(x, y, 3.2, ZB - cm(1.1));
  c += S(G.disc(0, cm(1.6), cm(1.1), F, P), { tone: 'hi', lit: true });
  c += L(k.sideRing([x + cm(0.8) + 0.1, y, ZB], cm(0.85), 'x', P, 28), { tone: 'mid' });
  peca('fototubo', c, { ordem: 25 });
}

/* ============================================================ frente: painel vertical (até 8,5 cm), botões, alavanca */
const yF = D / 2;
{
  const PN = { x: -W / 2, y: yF - E, w: W, d: E, r: 1 };
  const ex = EXP.painel;
  peca('painel', S(k.slabOf(PN, 8, YQUEBRA - 8, P, 2, 0.6), { tone: 'hi' }), { generico: true, decorativo: true, some: true, ex, ordem: 40 });

  // botões 0 % T (esquerda) e 100 % T (direita): r 1,7 cm, 1,8 cm de saliência, a 4,4 cm de altura
  const botao = (id, x, exb) => {
    const F = G.frameAlong([x, yF, cm(4.4)], eixoY);
    const r = cm(1.7);
    let c = S(G.disc(0, cm(1.8), r, F, P), { tone: 'mid' }) + S(G.disc(cm(1.8), cm(1.9), r * 0.92, F, P), { tone: 'hi' });
    c += L(G.ribsOf(F, 0.3, cm(1.8) - 0.3, r, 24, P), { tone: 'lo' });
    c += L(k.segment([x, yF + cm(1.95), cm(4.4) + r * 0.1], [x, yF + cm(1.95), cm(4.4) + r * 0.8], P), { tone: 'lit' });
    peca(id, c, { ex: exb, ordem: 42 });
  };
  botao('ligar_zero', -W / 2 + cm(5), EXP.frenteZero);
  botao('botao_100', W / 2 - cm(5), EXP.frenteCem);

  // alavanca do filtro (base da frente): 0,5 × 0,5 × 2,2 cm
  peca('alavanca_filtro', S(k.slabOf({ x: cm(-6) - 1.75, y: yF - 1, w: 3.5, d: cm(2.2) + 1, r: 0.3 }, cm(0.6) - 1.75, 3.5, P, 2), { tone: 'hi' }), { ex: EXP.frenteAlavanca, ordem: 43 });
}

/* ============================================================ tampo (por último: cobre tudo quando fechado) */
{
  const ex = EXP.tampo;
  const planoTopo = { x: -W / 2, y: -D / 2, w: W, d: YTOPO + D / 2, r: 1 };
  // tampo plano + painel inclinado (chapas de 3 unidades)
  const incl = [[YTOPO, H], [yF, YQUEBRA], [yF - 0.6, YQUEBRA - E], [YTOPO - 0.6, H - E]];
  let t = S(k.slabOf(planoTopo, H - E, E, P, 2, 0.6), { tone: 'hi' }) + S(prismaX(incl, -W / 2, W / 2), { tone: 'hi' });
  t += L(k.planOutline(k.insetPlan(planoTopo, 5), H, P, 2), { tone: 'faint' });
  // janela graduada do λ (9 × 2,8 cm; graduação de 5 nm: esquema): faz parte do tampo e some com ele
  const jan = { x: cm(12.5) - cm(4.5), y: cm(2.2) - cm(1.4), w: cm(9), d: cm(2.8), r: 1 };
  t += S(k.slabOf(jan, H, 0.8, P, 2), { tone: 'lo', crease: 'none' });
  const tk = k.topTicks(jan.x + 4, jan.x + jan.w - 4, 3, 5, jan.y + 4, H + 0.8, [3, 5.5], P, 'x');
  t += L(tk.minor + tk.major, { tone: 'mid' });
  peca('tampo', t, { generico: true, decorativo: true, some: true, ex, ordem: 50 });

  // compartimento da amostra: colar (r 2,4–2,6 cm) + tampa articulada (r 2,5 cm) sobre a cubeta
  const [cx, cy] = CUB;
  let comp = S(k.cylinder(cx, cy, cm(2.6), H, cm(0.9), P, 36, 0.6), { tone: 'mid' });
  comp += S(k.cylinder(cx, cy, cm(2.5), H + cm(0.9), cm(1.1), P, 36, 0.6), { tone: 'hi' });
  comp += L(k.ring(cx, cy, cm(1.4), H + cm(2), P, 28), { tone: 'faint' });
  comp += S(k.cylinder(cx, cy - cm(2.4), 2.2, H, cm(0.9), P, 12), { tone: 'lo' }); // dobradiça
  peca('tampa_compartimento', comp, { ex: EXP.colar, ordem: 51 });

  // botão do comprimento de onda (r 2,1 cm) + janela graduada de 9 × 2,8 cm (graduação de 5 nm: esquema)
  const [bx, by] = LAMBDA;
  const r = cm(2.1);
  let b = S(k.cylinder(bx, by, r, H, cm(1.2), P, 32, 0.6), { tone: 'mid' });
  b += S(k.cylinder(bx, by, r * 0.92, H + cm(1.2), 1, P, 32), { tone: 'hi' });
  b += L(k.knurl(bx, by, r, H + 2, H + cm(1.2) - 1, 26, P), { tone: 'lo' });
  b += `<g data-frames="botao">` + quadros((i) => {
    const ang = ((-150 + (300 * i) / (NF - 1) - 90) * Math.PI) / 180;
    return L(k.segment([bx + Math.cos(ang) * r * 0.25, by + Math.sin(ang) * r * 0.25, H + cm(1.2) + 1], [bx + Math.cos(ang) * r * 0.85, by + Math.sin(ang) * r * 0.85, H + cm(1.2) + 1], P), { tone: 'lit' });
  }) + `</g>`;
  peca('botao_lambda', b, { ex: EXP.botaoLambda, ordem: 52 });

  // mostrador (display do 20D+, 13 × 5,1 cm) e 4 teclas de modo sobre o painel inclinado
  let m = S(sobreInclinado(cm(-6), cm(13), dIncl.len / 2 + cm(0.6), cm(5.1), 1.2), { tone: 'lo', crease: 'none' });
  for (let i = 0; i < 4; i++) m += S(sobreInclinado(cm(5 + i * 3), cm(2.2), dIncl.len / 2 + cm(1.2), cm(1.4), 1.4), { tone: 'mid' });
  { // leitura no visor: λ ao vivo (o modelo troca o texto de data-saida="visor")
    const [yv, zv] = [D / 2 + dIncl.u[0] * (dIncl.len / 2 + cm(0.6)) + dIncl.n[0] * 1.3, YQUEBRA + dIncl.u[1] * (dIncl.len / 2 + cm(0.6)) + dIncl.n[1] * 1.3];
    const [tx, ty] = at([cm(-6), yv, zv]);
    m += `<text class="cl-mono" data-saida="visor" x="${tx.toFixed(1)}" y="${(ty + 2.5).toFixed(1)}" text-anchor="middle" style="font-size:8px;font-weight:600;fill:var(--anatomy-lit);pointer-events:none">λ = 550 nm</text>`;
  }
  peca('medidor', m, { ex, decorativo: true, some: true, ordem: 53 });
}

/* ============================================================ feixe e fio (por cima das peças ópticas) */
{
  const v = ([x, y]) => [x, y, ZB];
  // o feixe de ida e o de volta passam pela mesma objetiva, em y diferentes (como na bancada 3D)
  const ida = [LAMP, COND, FEND, [OBJ[0], OBJ[1] - cm(1.4)], REDE].map(v);
  const volta = [REDE, [OBJ[0], OBJ[1] + cm(1.4)], FSAI, CLUZ, CUB, BLOQ, FILT, FOTO].map(v);
  const f = (pts) => k.wireSvg(at(pts[0]), at(pts[pts.length - 1]), { via: pts.slice(1, -1).map(at), tone: 'lit', flow: true, size: 1 });
  peca('feixe', f(ida) + f(volta), { ordem: 30 });
  // fio da fotocélula até a placa (desce pelo lado de fora da placa do chassi)
  const x0 = FOTO[0] - cm(1.4);
  const fio = k.wireSvg(at([x0, FOTO[1] + 2, ZB - cm(0.8)]), at([cm(-9), cm(6.5), cm(6) + cm(0.6)]), {
    via: [at([x0, cm(4.2), ZB - cm(0.8)]), at([x0, cm(4.2), cm(7)]), at([cm(-9) - 4, cm(6.5), cm(7)])], tone: 'lo', size: 0.9,
  });
  peca('cabo_fototubo', fio, { generico: true, decorativo: true, ordem: 31 });
}

/* ============================================================ saída */
pecas.sort((a, b) => a.ordem - b.ordem);
const rotulo =
  'Espectrofotômetro de feixe único em corte. Ao desmontar, o tampo sobe, o painel frontal avança e a cubeta se ergue, ' +
  'mostrando lâmpada, lente condensadora, fenda de entrada, lente objetiva, rede de difração, fenda de saída, controle de luz, ' +
  'cubeta, bloqueador, filtro e fotocélula, ligados pelo feixe de luz.';
let svg = k.figureSvg({ width: LARG, height: ALT, label: rotulo, body: pecas.map((p) => p.html).join('') });
// Enquadramento do aparelho FECHADO (mesma proporção do quadro): a página anima o viewBox entre este e o completo.
{
  const tela = k.boxCorners(CAIXA, -4, H + cm(3)).map(at);
  const xs = tela.map((q) => q[0]), ys = tela.map((q) => q[1]);
  const cx = (Math.min(...xs) + Math.max(...xs)) / 2, cy = (Math.min(...ys) + Math.max(...ys)) / 2;
  const larg = Math.max(Math.max(...xs) - Math.min(...xs) + 56, (Math.max(...ys) - Math.min(...ys) + 56) * (LARG / ALT));
  const alt = larg * (ALT / LARG);
  const vb = [cx - larg / 2, cy - alt / 2, larg, alt].map((n) => n.toFixed(1)).join(' ');
  svg = svg.replace(`viewBox="0 0 ${LARG} ${ALT}"`, `viewBox="${vb}"`).replace('<svg ', `<svg data-vb-fechado="${vb}" data-vb-aberto="0 0 ${LARG} ${ALT}" `);
}
const geo = {
  P: { origin: P.origin, scale: P.scale, azimuth: P.azimuth, elevation: P.elevation },
  z: ZB, nf: NF, lamMin: 340, lamMax: 950,
  lamp: LAMP, cond: COND, fend: FEND, objIda: [OBJ[0], OBJ[1] - cm(1.4)], rede: REDE, objVolta: [OBJ[0], OBJ[1] + cm(1.4)],
  fsai: FSAI, cluz: CLUZ, cub: CUB, bloq: BLOQ, filt: FILT, foto: FOTO,
  kk: 0.175, // unidades do desenho por nm, na altura da fenda de saída (ilustrativo; abertura de ±10 nm = metade da abertura)
};
svg = svg.replace('<svg ', `<svg data-geo="${JSON.stringify(geo).replace(/"/g, '&quot;')}" `);
writeFileSync(join(SAIDA, 'espectrofotometro-por-dentro.svg'), svg);
writeFileSync(join(SAIDA, 'iso-kit.css'), '/* cópia de ferramentas/anatomia-kit/iso.css (MIT, ver LICENSE ali), escrita por gerar-espectrofotometro.mjs */\n' + readFileSync(join(KIT, 'iso.css'), 'utf8'));
console.log('ok:', pecas.length, 'grupos,', (svg.length / 1024).toFixed(0), 'KB');
