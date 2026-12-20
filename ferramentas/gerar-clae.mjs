// gerar-clae.mjs — figura isométrica "por dentro" do CLAE/HPLC (refeita em 20/12/2026, MOLDE seção 6).
// `data-id` de cada peça = `id` de src/data/equipamentos/clae-hplc.json.
// Fidelidade: PILHA VERTICAL de módulos de mesma largura, de cima para baixo: frascos de solvente → desgaseificador e válvula de gradiente → bomba →
// amostrador (válvula de injeção) → compartimento da coluna (forno) → detector (foto de pilha de CLAE; Skoog Fig. 28-4, 28-6, 28-7, 28-9).
// Medidas relativas: módulos de 396 mm de largura (manual de especificações). Controles NO aparelho: botão de vazão (bomba), botão de % orgânico (válvula de gradiente),
// chave LOAD/INJECT (amostrador). Uso: node ferramentas/gerar-clae.mjs → src/components/ilustracoes/clae-por-dentro.svg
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
const Z0 = 8;
const zc = (n) => Z0 + cm(n);
const W = 22, D = 17; // largura e profundidade de cada módulo (cm no desenho)
const X0 = cm(-W / 2), Y0 = cm(-D / 2), YF = cm(D / 2);
const E = cm(0.9);
// módulos de baixo para cima: [z0, altura]
const MOD = { det: [0, 6], forno: [6, 7], amostrador: [13, 8], bomba: [21, 8], degas: [29, 6] };
const ZTOPO = 35; // topo da pilha (cm)
const passo = 38; // afastamento vertical entre módulos ao desmontar (px)
const EXM = { det: 0, forno: 1, amostrador: 2, bomba: 3, degas: 4, frascos: 5 };
const exv = (m) => [0, 0, EXM[m] * passo];
const EXPF = [0, 105, 0]; // portas da frente
const EXT = [0, 0, 300];
const EXL = [120, 0, 0];

const pontos = [
  ...k.boxCorners({ x: X0, y: Y0, w: cm(W), d: cm(D) }, 0, zc(ZTOPO + 9) + 5 * passo),
  ...k.boxCorners({ x: X0, y: Y0, w: cm(W), d: cm(D) }, 0, zc(ZTOPO) + EXT[2]),
  [X0, YF + 124, 0], [X0 + cm(W) + 100, 0, 0],
];
const LARG = 680, ALT = 560;
const P = k.fitProjection(pontos, LARG, ALT, { pad: 22, azimuth: 30 });
const at = (p) => k.iso(p, P);
const S = (paths, o) => k.solidSvg(paths, o);
const L = (d, o) => k.lineSvg(d, o);
const FX = G.frameOf([0, 0, 0], [1, 0, 0], [0, 1, 0], [0, 0, 1]);
const prismaX = (poli, x0, x1) => G.prismOf(FX, poli, x0, x1, P);
const retY = (yc, zc0, ry, rz) => [[yc - ry, zc0 - rz], [yc + ry, zc0 - rz], [yc + ry, zc0 + rz], [yc - ry, zc0 + rz]];
const { botaoFrontal, chave, texto } = criarControles({ k, G, P, at, S, L, cm });
const [VX, VY] = k.towardViewer(P);
const NX = -VY, NY = VX;

const pecas = [];
function peca(id, corpo, { ex = [0, 0, 0], generico = false, decorativo = false, some = false, ordem = 0 } = {}) {
  const [dx, dy] = k.axisVector(P, ex);
  pecas.push({ ordem, html: `<g class="cl-part" data-id="${id}"${generico ? ' data-generico' : ''}${decorativo ? ' data-decorativo' : ''}${some ? ' data-some' : ''} data-dx="${dx.toFixed(2)}" data-dy="${dy.toFixed(2)}">${corpo}</g>` });
}
const placa = (x0, x1, y, z0, z1, esp, tone = 'hi') => S(k.slabOf({ x: x0, y, w: x1 - x0, d: esp, r: 0.8 }, z0, z1 - z0, P, 2, 0.4), { tone });

/* ============================================================ base e módulos (carcaças) */
{
  const BASE = { x: X0 - cm(2), y: Y0 - cm(1), w: cm(W + 4), d: cm(D + 2), r: 4 };
  let c = `<path class="iso-halo" d="${k.haloOf(BASE, 0, Z0, P)}"/>` + S(k.slabOf(BASE, 0, Z0, P, 4, 1), { tone: 'lo' });
  peca('base_bancada', c, { generico: true, decorativo: true, ordem: 0 });
}
// cada módulo: piso, fundo e lado esquerdo ficam; porta da frente e lado direito saem; a faixa de controle (direita da frente) fica
const ZM = (m) => zc(MOD[m][0]);
const HM = (m) => cm(MOD[m][1]);
const CTRL_X0 = cm(W / 2 - 7.5); // faixa de controles: 6 cm à direita da frente
for (const m of Object.keys(MOD)) {
  const z0 = ZM(m), h = HM(m), ex = exv(m);
  let c = S(k.slabOf({ x: X0, y: Y0, w: cm(W), d: cm(D), r: 1 }, z0, cm(0.5), P, 2, 0.4), { tone: 'mid' }); // piso
  c += S(k.slabOf({ x: X0, y: Y0, w: cm(W), d: E, r: 1 }, z0, h, P, 2, 0.4), { tone: 'mid' }); // fundo
  c += S(k.slabOf({ x: X0, y: Y0, w: E, d: cm(D), r: 1 }, z0, h, P, 2, 0.4), { tone: 'mid' }); // esquerda
  peca(`modulo_${m}`, c, { generico: true, decorativo: true, ex, ordem: 2 + EXM[m] });
  peca(`modulo_${m}`, S(k.slabOf({ x: X0 + cm(W) - E, y: Y0, w: E, d: cm(D), r: 1 }, z0, h, P, 2, 0.4), { tone: 'mid' }), { generico: true, decorativo: true, some: true, ex: [EXL[0], 0, ex[2]], ordem: 60 });
  // porta da frente (parte esquerda, some) e tampa da faixa de controle
  let f = placa(X0, X0 + cm(W - 7.5), YF - E, z0, z0 + h, E, 'hi');
  peca(`modulo_${m}`, f, { generico: true, decorativo: true, some: true, ex: [0, EXPF[1], ex[2]], ordem: 50 + EXM[m] });
}
// topo da pilha
{
  const z = zc(ZTOPO);
  let t = S(k.slabOf({ x: X0, y: Y0, w: cm(W), d: cm(D), r: 1 }, z, cm(0.6), P, 2, 0.4), { tone: 'hi' });
  peca('tampo', t, { generico: true, decorativo: true, ex: exv('frascos'), ordem: 18 });
}

/* ============================================================ 1. frascos de solvente (em cima da pilha) */
{
  let c = '';
  for (const [bx, by] of [[cm(-5.5), cm(-1)], [cm(1), cm(-1)], [cm(7.5), cm(-1)]]) {
    const R = cm(2.2), HB = cm(8), z = zc(ZTOPO) + cm(0.6);
    c += `<path class="cl-solucao" style="opacity:0.55" d="${k.cylinder(bx, by, R - cm(0.15), z, cm(4.6), P, 28).fill}"/>`;
    const lft = [bx + NX * R, by + NY * R], rgt = [bx - NX * R, by - NY * R];
    c += L(k.rise(lft, z, z + HB, P) + k.rise(rgt, z, z + HB, P) + k.ring(bx, by, R, z, P, 28) + k.ring(bx, by, R, z + HB, P, 28), { tone: 'mid' });
    c += S(k.cylinder(bx, by, cm(1), z + HB, cm(0.8), P, 16), { tone: 'hi' });
  }
  peca('reservatorios_fase_movel', c, { ex: exv('frascos'), ordem: 19 });
}

/* ============================================================ 2. desgaseificador e válvula de gradiente (módulo de cima) */
{
  const z = ZM('degas') + cm(0.5);
  let c = '';
  for (const yy of [-3, 0, 3]) c += S(prismaX(retY(cm(yy), z + cm(1.4), cm(0.8), cm(1.2)), cm(-8), cm(-1)), { tone: 'hi' });
  peca('desgaseificador_vacuo', c, { ex: exv('degas'), ordem: 10 });
  let v = S(k.slabOf({ x: cm(2), y: cm(-3), w: cm(4.5), d: cm(6), r: 1 }, z, cm(2.6), P, 3), { tone: 'mid' });
  for (const yy of [-2.1, -0.7, 0.7, 2.1]) v += S(k.cylinder(cm(4.2), cm(yy), cm(0.5), z + cm(2.6), cm(1.6), P, 14), { tone: 'hi' });
  peca('valvula_gradiente', v, { ex: exv('degas'), ordem: 11 });
  // painel de controle do módulo: botão de % orgânico
  const y = YF;
  let p = placa(CTRL_X0, X0 + cm(W), y, ZM('degas'), ZM('degas') + HM('degas'), cm(0.9), 'hi');
  p += botaoFrontal('botao_organico', cm(W / 2 - 3.75), ZM('degas') + cm(3.9), cm(1.4), y + cm(0.9));
  p += texto([cm(W / 2 - 3.75), y + cm(1.4), ZM('degas') + cm(1.0)], '50 %B', { size: 6.5, saida: 'org' });
  peca('valvula_gradiente', p, { ex: exv('degas'), ordem: 70 });
}

/* ============================================================ 3. bomba recíproca (módulo) e botão de vazão */
const BX = cm(-4);
{
  const z = ZM('bomba') + cm(0.5);
  let c = S(prismaX(retY(cm(2), z + cm(3), cm(0.7), cm(0.7)), BX - cm(5), BX + cm(5)), { tone: 'hi' });
  for (const dx of [-3, 3]) { c += S(k.cylinder(BX + cm(dx), cm(-2), cm(1), z, cm(2.2), P, 18), { tone: 'mid' }); c += S(k.cylinder(BX + cm(dx), cm(-2), cm(0.35), z + cm(2.2), cm(2.2), P, 10), { tone: 'hi', lit: true }); }
  peca('bomba_duplo_pistao', c, { ex: exv('bomba'), ordem: 12 });
  const y = YF;
  let p = placa(CTRL_X0, X0 + cm(W), y, ZM('bomba'), ZM('bomba') + HM('bomba'), cm(0.9), 'hi');
  p += botaoFrontal('botao_vazao', cm(W / 2 - 3.75), ZM('bomba') + cm(4.3), cm(1.5), y + cm(0.9));
  p += texto([cm(W / 2 - 3.75), y + cm(1.4), ZM('bomba') + cm(7)], '120 bar', { size: 6.5, saida: 'dp' });
  peca('bomba_duplo_pistao', p, { ex: exv('bomba'), ordem: 71 });
}

/* ============================================================ 4. amostrador com válvula de injeção (seis portas) */
const VXC = cm(-4), RP = cm(1.7);
const ZV = ZM('amostrador') + cm(3.5);
const porta = (n) => { const a = ((90 - 60 * (n - 1)) * Math.PI) / 180; return [VXC + RP * Math.cos(a), RP * Math.sin(a)]; };
{
  let c = S(k.cylinder(VXC, 0, cm(2.8), ZM('amostrador') + cm(0.5), cm(3), P, 36), { tone: 'mid' });
  for (let n = 1; n <= 6; n++) { const [px, py] = porta(n); c += S(k.cylinder(px, py, cm(0.28), ZV, cm(0.3), P, 10), { tone: 'hi' }); }
  const par = (a, b) => k.lineOnTop(porta(a), porta(b), ZV + cm(0.3), P);
  const grupo = (par3) => par3.map(([a, b]) => L(par(a, b), { tone: 'lit', size: 1.4 })).join('');
  c += `<g data-mostra="valvula=load">${grupo([[2, 3], [4, 5], [6, 1]])}</g><g data-mostra="valvula=inject" style="display:none">${grupo([[3, 4], [5, 6], [1, 2]])}</g>`;
  const [a1x, a1y] = porta(1), [a4x, a4y] = porta(4);
  c += k.wireSvg(at([a1x, a1y, ZV + cm(0.3)]), at([a4x, a4y, ZV + cm(0.3)]), { via: [at([a1x + cm(1.8), a1y + cm(1.2), ZV + cm(1.8)]), at([a4x - cm(1.8), a4y - cm(1.2), ZV + cm(1.8)])], tone: 'lit', size: 1.2 });
  c += S(k.cylinder(cm(4), cm(-2), cm(1), ZM('amostrador') + cm(0.5), cm(2.4), P, 16), { tone: 'lo' }); // bandeja de frascos
  peca('valvula_injetora_6_portas', c, { ex: exv('amostrador'), ordem: 13 });
  const y = YF;
  let p = placa(CTRL_X0, X0 + cm(W), y, ZM('amostrador'), ZM('amostrador') + HM('amostrador'), cm(0.9), 'hi');
  p += chave('valvula', 'load', 'inject', cm(W / 2 - 3.75), ZM('amostrador') + HM('amostrador') * 0.55, y + cm(0.9));
  p += texto([cm(W / 2 - 3.75), y + cm(1.4), ZM('amostrador') + cm(1.2)], 'LOAD', { size: 6.5, saida: 'valv' });
  peca('valvula_injetora_6_portas', p, { ex: exv('amostrador'), ordem: 72 });
}

/* ============================================================ 5. forno com pré-coluna e coluna (porta da frente) */
{
  const z = ZM('forno') + cm(3.5);
  let c = S(prismaX(retY(0, z, cm(0.55), cm(0.55)), cm(-8), cm(-5.5)), { tone: 'hi', lit: true });
  for (const x of [cm(-5.5) - cm(0.3), cm(-5.5)]) c += S(prismaX(retY(0, z, cm(0.75), cm(0.75)), x, x + cm(0.3)), { tone: 'mid' });
  peca('pre_coluna', c, { ex: exv('forno'), ordem: 14 });
  let col = S(prismaX(retY(0, z, cm(0.5), cm(0.5)), cm(-4), cm(6)), { tone: 'hi', lit: true });
  for (const x of [cm(-4) - cm(0.35), cm(6)]) col += S(prismaX(retY(0, z, cm(0.8), cm(0.8)), x, x + cm(0.35)), { tone: 'mid' });
  peca('coluna_c18', col, { ex: exv('forno'), ordem: 15 });
  const O = { x: cm(-9), y: cm(-5), w: cm(15.5), d: cm(10), r: 2 };
  let f = L(k.planOutline(O, ZM('forno') + cm(0.6), P, 3) + k.planOutline(O, ZM('forno') + HM('forno') - cm(0.4), P, 3), { tone: 'mid' });
  for (const [x, y] of k.corners(O, 2)) f += L(k.rise([x, y], ZM('forno') + cm(0.6), ZM('forno') + HM('forno') - cm(0.4), P), { tone: 'mid' });
  f += S(k.cylinder(O.x + cm(1.2), O.y + cm(1.2), cm(0.5), ZM('forno') + cm(0.6), cm(1), P, 12), { tone: 'hi' });
  peca('forno_coluna', f, { ex: exv('forno'), ordem: 16 });
  const y = YF;
  let p = placa(CTRL_X0, X0 + cm(W), y, ZM('forno'), ZM('forno') + HM('forno'), cm(0.9), 'hi');
  p += S(k.slabOf({ x: CTRL_X0 + cm(0.8), y: y + cm(0.9), w: cm(4.4), d: cm(0.3), r: 0.5 }, ZM('forno') + cm(2.5), cm(2.2), P, 2), { tone: 'lo' });
  p += texto([cm(W / 2 - 3.75), y + cm(1.4), ZM('forno') + cm(3.3)], 'FORNO', { size: 6.5, cor: 'var(--anatomy-mid)' });
  peca('forno_coluna', p, { ex: exv('forno'), ordem: 73 });
}

/* ============================================================ 6. detector com cela em Z */
{
  const z = ZM('det') + cm(0.5);
  const DX = cm(-2);
  let c = S(k.cylinder(DX - cm(5), cm(-2.4), cm(1), z, cm(2.4), P, 18), { tone: 'mid' }); // lâmpada de deutério
  c += S(k.slabOf({ x: DX + cm(2), y: cm(1.6), w: cm(3), d: cm(1.4), r: 0.4 }, z, cm(0.6), P, 2), { tone: 'hi', lit: true }); // arranjo de diodos
  const zz = z + cm(1.4);
  c += k.wireSvg(at([DX - cm(2), cm(1.6), zz]), at([DX + cm(2), cm(1.6), zz]), { tone: 'lit', size: 1.2 });
  c += k.wireSvg(at([DX - cm(4), cm(-2.4), zz]), at([DX - cm(2), cm(1.6), zz]), { tone: 'lit', size: 1.1 });
  peca('detector_dad_cela_z', c, { ex: exv('det'), ordem: 17 });
  const y = YF;
  let p = placa(CTRL_X0, X0 + cm(W), y, ZM('det'), ZM('det') + HM('det'), cm(0.9), 'hi');
  p += S(k.slabOf({ x: CTRL_X0 + cm(0.8), y: y + cm(0.9), w: cm(4.4), d: cm(0.3), r: 0.5 }, ZM('det') + cm(1.6), cm(2.8), P, 2), { tone: 'lo' });
  p += texto([cm(W / 2 - 3.75), y + cm(1.4), ZM('det') + cm(2.6)], 'tR 8,5', { size: 6.5, saida: 'tr' });
  peca('detector_dad_cela_z', p, { ex: exv('det'), ordem: 74 });
}

/* ============================================================ saída */
pecas.sort((a, b) => a.ordem - b.ordem);
const rotulo =
  'Cromatógrafo líquido de alta eficiência em pilha de módulos. De cima para baixo: frascos de solvente, desgaseificador e válvula de gradiente, bomba, amostrador com válvula de injeção, ' +
  'forno com a coluna e o detector. Cada módulo tem uma faixa de controles à direita. Ao desmontar, a pilha se abre em andares.';
let svg = k.figureSvg({ width: LARG, height: ALT, label: rotulo, body: pecas.map((p) => p.html).join('') });
{
  const tela = k.boxCorners({ x: X0 - 8, y: Y0 - 8, w: cm(W) + 16, d: cm(D) + 16 }, -4, zc(ZTOPO + 9)).map(at);
  const xs = tela.map((q) => q[0]), ys = tela.map((q) => q[1]);
  const cx = (Math.min(...xs) + Math.max(...xs)) / 2, cy = (Math.min(...ys) + Math.max(...ys)) / 2;
  const larg = Math.max(Math.max(...xs) - Math.min(...xs) + 40, (Math.max(...ys) - Math.min(...ys) + 40) * (LARG / ALT));
  const alt = larg * (ALT / LARG);
  const vb = [cx - larg / 2, cy - alt / 2, larg, alt].map((n) => n.toFixed(1)).join(' ');
  svg = svg.replace(`viewBox="0 0 ${LARG} ${ALT}"`, `viewBox="${vb}"`).replace('<svg ', `<svg data-vb-fechado="${vb}" data-vb-aberto="0 0 ${LARG} ${ALT}" `);
}
const geo = { P: { origin: P.origin, scale: P.scale, azimuth: P.azimuth, elevation: P.elevation }, nq: NQ };
svg = svg.replace('<svg ', `<svg data-geo="${JSON.stringify(geo).replace(/"/g, '&quot;')}" `);
writeFileSync(join(SAIDA, 'clae-por-dentro.svg'), svg);
console.log('ok:', pecas.length, 'grupos,', (svg.length / 1024).toFixed(0), 'KB');
