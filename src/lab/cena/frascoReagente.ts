// ============================================================
// frascoReagente.ts — frasco de reagente (sólido, líquido, conta-gotas),
// espátula e vidro de relógio, em escala (cm; base em y = 0).
// Medidas e fontes: src/data/lab/pecas-balanca-frascos.json
// (proporção aproximada, sem fonte conferida). Rótulo e pictogramas GHS
// desenhados à mão em canvas (formas simples, sem copiar figura de terceiros).
// ============================================================
import * as THREE from 'three';
import { canvasTex, fosco, liquidoMat, metal, vidro } from './base';
import type { Peca } from './fabrica';
import { ehGHS, mm, quebrarLinhas, subscritos, type CodigoGHS } from './pecasLogica';

export interface DadosFrasco {
  formaFrasco: 'sólido' | 'líquido' | 'conta-gotas';
  altura_mm: number;
  diametro_mm: number;
  rotulo: { nome: string; formula: string; pictogramas: string[]; palavra: 'Perigo' | 'Atenção' };
  corConteudo: string;
  /** nome do alvo tocável (padrão 'frasco-reagente'); use um nome único por frasco na cena */
  alvo?: string;
}

type Ctx = CanvasRenderingContext2D;

/** Pictograma preto dentro do losango, em coordenadas locais de -1 a 1. */
function pictograma(ctx: Ctx, cod: CodigoGHS) {
  ctx.fillStyle = '#111';
  ctx.strokeStyle = '#111';
  ctx.lineWidth = 0.09;
  ctx.lineCap = 'round';
  const chama = (cx: number, cy: number, k: number) => {
    ctx.beginPath();
    ctx.moveTo(cx, cy - 0.9 * k);
    ctx.bezierCurveTo(cx + 0.7 * k, cy - 0.3 * k, cx + 0.8 * k, cy + 0.5 * k, cx, cy + 0.8 * k);
    ctx.bezierCurveTo(cx - 0.8 * k, cy + 0.5 * k, cx - 0.6 * k, cy - 0.1 * k, cx - 0.15 * k, cy - 0.35 * k);
    ctx.bezierCurveTo(cx - 0.1 * k, cy - 0.55 * k, cx - 0.05 * k, cy - 0.7 * k, cx, cy - 0.9 * k);
    ctx.fill();
  };
  switch (cod) {
    case 'GHS02': // chama
      chama(0, 0, 0.85);
      break;
    case 'GHS03': // comburente: chama sobre um círculo
      chama(0, -0.3, 0.5);
      ctx.beginPath();
      ctx.arc(0, 0.38, 0.38, 0, Math.PI * 2);
      ctx.stroke();
      break;
    case 'GHS05': // corrosão: duas gotas sobre uma barra e uma mão
      ctx.fillRect(-0.75, 0.45, 1.5, 0.16);
      for (const x of [-0.3, 0.3]) {
        ctx.beginPath();
        ctx.moveTo(x, -0.8);
        ctx.lineTo(x, -0.35);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(x, -0.15);
        ctx.bezierCurveTo(x + 0.14, 0.05, x + 0.14, 0.2, x, 0.2);
        ctx.bezierCurveTo(x - 0.14, 0.2, x - 0.14, 0.05, x, -0.15);
        ctx.fill();
      }
      break;
    case 'GHS06': // caveira com ossos cruzados
      ctx.beginPath();
      ctx.moveTo(-0.7, 0.7);
      ctx.lineTo(0.7, -0.1);
      ctx.moveTo(0.7, 0.7);
      ctx.lineTo(-0.7, -0.1);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, -0.28, 0.42, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillRect(-0.2, -0.05, 0.4, 0.34);
      ctx.fillStyle = '#fff';
      for (const x of [-0.16, 0.16]) {
        ctx.beginPath();
        ctx.arc(x, -0.28, 0.1, 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    case 'GHS07': // ponto de exclamação
      ctx.beginPath();
      ctx.moveTo(-0.13, -0.8);
      ctx.lineTo(0.13, -0.8);
      ctx.lineTo(0.08, 0.2);
      ctx.lineTo(-0.08, 0.2);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.arc(0, 0.55, 0.14, 0, Math.PI * 2);
      ctx.fill();
      break;
    case 'GHS09': // meio ambiente: árvore e peixe
      ctx.beginPath();
      ctx.moveTo(-0.45, 0.1);
      ctx.lineTo(-0.7, 0.1);
      ctx.lineTo(-0.4, -0.45);
      ctx.lineTo(-0.15, 0.1);
      ctx.closePath();
      ctx.fill();
      ctx.fillRect(-0.47, 0.1, 0.1, 0.35);
      ctx.beginPath();
      ctx.ellipse(0.3, 0.3, 0.32, 0.17, 0, 0, Math.PI * 2);
      ctx.moveTo(0.58, 0.3);
      ctx.lineTo(0.8, 0.15);
      ctx.lineTo(0.8, 0.45);
      ctx.closePath();
      ctx.fill();
      ctx.fillRect(-0.85, 0.55, 1.7, 0.1);
      break;
    case 'GHS01': // explosão: estrela de pontas
      ctx.beginPath();
      for (let k = 0; k < 16; k++) {
        const r = k % 2 ? 0.35 : 0.8;
        const a = (k / 16) * Math.PI * 2;
        ctx[k ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r);
      }
      ctx.closePath();
      ctx.fill();
      break;
    case 'GHS04': // gás sob pressão: cilindro
      ctx.beginPath();
      ctx.ellipse(0, -0.45, 0.28, 0.2, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillRect(-0.28, -0.45, 0.56, 1.2);
      ctx.fillRect(-0.08, -0.85, 0.16, 0.25);
      break;
    case 'GHS08': // perigo à saúde: busto com estrela no peito
      ctx.beginPath();
      ctx.arc(0, -0.5, 0.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(-0.5, 0.8);
      ctx.quadraticCurveTo(-0.5, -0.2, 0, -0.2);
      ctx.quadraticCurveTo(0.5, -0.2, 0.5, 0.8);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.beginPath();
      for (let k = 0; k < 10; k++) {
        const r = k % 2 ? 0.08 : 0.2;
        const a = (k / 10) * Math.PI * 2 - Math.PI / 2;
        ctx[k ? 'lineTo' : 'moveTo'](Math.cos(a) * r, 0.2 + Math.sin(a) * r);
      }
      ctx.closePath();
      ctx.fill();
      break;
  }
}

/** Losango GHS (borda vermelha, fundo branco) centrado em (cx, cy) com meia-diagonal s. */
export function desenharGHS(ctx: Ctx, codigo: string, cx: number, cy: number, s: number) {
  if (!ehGHS(codigo)) return;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.beginPath();
  ctx.moveTo(0, -s);
  ctx.lineTo(s, 0);
  ctx.lineTo(0, s);
  ctx.lineTo(-s, 0);
  ctx.closePath();
  ctx.fillStyle = '#fff';
  ctx.fill();
  ctx.strokeStyle = '#d6201f';
  ctx.lineWidth = s * 0.17;
  ctx.lineJoin = 'miter';
  ctx.stroke();
  ctx.scale(s * 0.55, s * 0.55);
  pictograma(ctx, codigo);
  ctx.restore();
}

/** Rótulo completo (nome, fórmula, losangos e palavra de advertência). */
export function desenharRotulo(ctx: Ctx, w: number, h: number, r: DadosFrasco['rotulo']) {
  ctx.fillStyle = '#fbfbf8';
  ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = '#2b3038';
  ctx.lineWidth = Math.max(2, h * 0.012);
  ctx.strokeRect(ctx.lineWidth, ctx.lineWidth, w - 2 * ctx.lineWidth, h - 2 * ctx.lineWidth);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#14171c';
  const linhas = quebrarLinhas(r.nome, 20);
  const tn = Math.min(h * 0.16, (w * 0.9) / Math.max(8, ...linhas.map((l) => l.length)) / 0.55);
  ctx.font = `700 ${tn}px sans-serif`;
  linhas.forEach((l, i) => ctx.fillText(l, w / 2, h * 0.14 + i * tn * 1.08));
  const yF = h * 0.14 + (linhas.length - 1) * tn * 1.08 + tn * 1.0;
  ctx.font = `500 ${tn * 0.82}px sans-serif`;
  ctx.fillText(subscritos(r.formula), w / 2, yF);
  const pics = r.pictogramas.filter(ehGHS);
  const s = Math.min(h * 0.17, w / (pics.length + 2) / 1.9);
  const yG = h * 0.8;
  pics.forEach((p, i) => desenharGHS(ctx, p, w * 0.1 + s * 1.05 + i * s * 2.1, yG, s));
  ctx.textAlign = 'right';
  ctx.fillStyle = r.palavra === 'Perigo' ? '#c0201f' : '#a35a00';
  ctx.font = `800 ${h * 0.1}px sans-serif`;
  ctx.fillText(r.palavra.toUpperCase(), w - w * 0.05, h * 0.9);
}

export type FrascoReagente = Peca & { setNivel(f: number): void; altura: number; raio: number };

export function frascoReagente(d: DadosFrasco): FrascoReagente {
  const R = mm(d.diametro_mm) / 2;
  const H = mm(d.altura_mm);
  const gota = d.formaFrasco === 'conta-gotas';
  const capH = gota ? 0.3 * H : Math.min(0.3 * H, Math.max(1.2, 0.14 * H));
  const gh = H - capH; // altura do vidro
  const rn = d.formaFrasco === 'sólido' ? R * 0.78 : Math.max(0.9, R * (gota ? 0.5 : 0.42));
  const ys = gh * (d.formaFrasco === 'sólido' ? 0.8 : 0.7); // início do ombro
  const parede = 0.12;

  const ext: [number, number][] = [[0.001, 0], [R - 0.4, 0], [R, 0.4], [R, ys]];
  for (let k = 1; k <= 8; k++) {
    // ombro: arco suave do raio do corpo ao raio do gargalo
    const t = k / 8;
    ext.push([rn + (R - rn) * Math.cos((t * Math.PI) / 2), ys + (gh - 0.5 - ys) * Math.sin((t * Math.PI) / 2) ** 1.4]);
  }
  ext.push([rn, gh - 0.2], [rn + 0.15, gh]);
  const int = ext
    .map(([x, y], i) => [Math.max(0.001, x - parede), i < 3 ? y + parede * (3 - i) * 0.6 : y] as [number, number])
    .reverse();
  const perfil = [...ext, ...int].map(([x, y]) => new THREE.Vector2(x, y));
  const grupo = new THREE.Group();
  const alvos: Record<string, THREE.Object3D> = {};
  grupo.add(vidro(new THREE.LatheGeometry(perfil, 48), { opacity: 0.12 }));

  // conteúdo: pó fosco ou líquido
  const matCont = d.formaFrasco === 'sólido' ? fosco(d.corConteudo, 0.95) : liquidoMat(d.corConteudo, 0.75);
  const cont = new THREE.Mesh(new THREE.CylinderGeometry(R - parede - 0.03, R - parede - 0.03, 1, 40), matCont);
  cont.renderOrder = 3;
  grupo.add(cont);
  const util = ys - 0.6;

  // rótulo curvo na frente (+z)
  const larg = 2.6 * R;
  const altL = Math.max(1.2, Math.min(util * 0.9, ys - 1.0));
  const pxH = Math.round((1024 * altL) / larg);
  const rot = canvasTex(1024, pxH, (ctx, w, h) => desenharRotulo(ctx, w, h, d.rotulo));
  const etiqueta = new THREE.Mesh(
    new THREE.CylinderGeometry(R + 0.02, R + 0.02, altL, 48, 1, true, -1.3, 2.6),
    new THREE.MeshStandardMaterial({ map: rot.tex, roughness: 0.6, side: THREE.FrontSide }),
  );
  etiqueta.position.y = 0.5 + altL / 2 + (util - altL) * 0.35;
  grupo.add(etiqueta);

  // tampa
  const corTampa = d.formaFrasco === 'líquido' ? '#1d2127' : '#e9edf2';
  const rc = Math.min(R, rn + 0.35);
  if (gota) {
    const colar = new THREE.Mesh(new THREE.CylinderGeometry(rc, rc, capH * 0.34, 32), fosco('#1d2127', 0.5));
    colar.position.y = gh + capH * 0.17;
    const bulbo: THREE.Vector2[] = [];
    const hb = capH * 0.66;
    for (let k = 0; k <= 14; k++) {
      const t = k / 14;
      bulbo.push(new THREE.Vector2(0.001 + Math.sin(t * Math.PI * 0.95) * rc * 0.78 * (1 - 0.35 * t), t * hb));
    }
    const teta = new THREE.Mesh(new THREE.LatheGeometry(bulbo, 28), fosco('#14161a', 0.75));
    teta.position.y = gh + capH * 0.34;
    grupo.add(colar, teta);
  } else {
    const tampa = new THREE.Mesh(new THREE.CylinderGeometry(rc, rc, capH, 40), fosco(corTampa, 0.45));
    tampa.position.y = gh + capH / 2;
    const friso = new THREE.Mesh(new THREE.CylinderGeometry(rc * 1.01, rc * 1.01, capH * 0.12, 40), fosco('#8b939d', 0.5));
    friso.position.y = gh + capH * 0.85;
    grupo.add(tampa, friso);
  }
  alvos[d.alvo ?? 'frasco-reagente'] = grupo;

  const setNivel = (f: number) => {
    const k = Math.min(1, Math.max(0, f));
    cont.visible = k > 0.001;
    cont.scale.y = Math.max(0.001, k * util);
    cont.position.y = 0.3 + (k * util) / 2;
  };
  setNivel(0.7);
  return { grupo, alvos, altura: H, raio: R, setNivel };
}

// ---------------- espátula (aço inox) ----------------
export function espatula(d: { comprimento_mm: number; largura_lamina_mm: number } = { comprimento_mm: 150, largura_lamina_mm: 9 }): Peca {
  const L = mm(d.comprimento_mm);
  const wL = mm(d.largura_lamina_mm);
  const lamina = 3.2;
  const grupo = new THREE.Group();
  const s = new THREE.Shape();
  s.moveTo(0, -wL * 0.18);
  s.lineTo(lamina * 0.55, -wL / 2);
  s.quadraticCurveTo(lamina, -wL / 2, lamina, 0);
  s.quadraticCurveTo(lamina, wL / 2, lamina * 0.55, wL / 2);
  s.lineTo(0, wL * 0.18);
  s.closePath();
  const geo = new THREE.ExtrudeGeometry(s, { depth: 0.05, bevelEnabled: false });
  geo.rotateX(-Math.PI / 2); // deita a lâmina no tampo
  const lam = new THREE.Mesh(geo, metal('#cfd5db', 0.25));
  lam.position.set(-L / 2, 0, 0);
  const haste = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.17, L - lamina, 16).rotateZ(Math.PI / 2), metal('#c3cad1', 0.28));
  haste.position.set(-L / 2 + lamina + (L - lamina) / 2, 0.17, 0);
  grupo.add(lam, haste);
  const acerto = new THREE.Mesh(new THREE.BoxGeometry(L, 1.2, 1.6), new THREE.MeshBasicMaterial({ visible: false }));
  acerto.position.y = 0.4;
  grupo.add(acerto);
  return { grupo, alvos: { espatula: grupo } };
}

// ---------------- vidro de relógio ----------------
export function vidroDeRelogio(d: { diametro_mm: number; profundidade_mm?: number } = { diametro_mm: 80, profundidade_mm: 10 }): Peca & { setPo(f: number, cor?: string): void } {
  const R = mm(d.diametro_mm) / 2;
  const p = mm(d.profundidade_mm ?? d.diametro_mm / 8);
  const rc = (R * R + p * p) / (2 * p); // raio da esfera que dá a calota
  const th = Math.asin(R / rc);
  const pts: THREE.Vector2[] = [];
  const N = 20;
  // face de baixo (convexa) de dentro para fora; fundo toca o tampo em y = 0
  for (let k = 0; k <= N; k++) {
    const a = (k / N) * th;
    pts.push(new THREE.Vector2(Math.max(0.001, rc * Math.sin(a)), rc * (1 - Math.cos(a))));
  }
  for (let k = N; k >= 0; k--) {
    const a = (k / N) * th;
    pts.push(new THREE.Vector2(Math.max(0.001, (rc - 0.1) * Math.sin(a) * 1.0), rc * (1 - Math.cos(a)) + 0.1));
  }
  const grupo = new THREE.Group();
  grupo.add(vidro(new THREE.LatheGeometry(pts, 56), { opacity: 0.14 }));
  const po = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2), fosco('#ffffff', 0.95));
  po.visible = false;
  po.scale.setScalar(0.001);
  grupo.add(po);
  const acerto = new THREE.Mesh(new THREE.CylinderGeometry(R, R, p + 0.1, 16), new THREE.MeshBasicMaterial({ visible: false }));
  acerto.position.y = (p + 0.1) / 2;
  grupo.add(acerto);
  return {
    grupo,
    alvos: { 'vidro-relogio': grupo },
    // f: 0 = vazio, 1 = montinho de ~1,6 cm de raio
    setPo(f, cor) {
      po.visible = f > 0.001;
      const r = Math.max(0.05, f * Math.min(1.6, R * 0.4));
      po.scale.set(r, r * 0.45, r);
      po.position.y = 0.1 + 0.02;
      if (cor) (po.material as THREE.MeshStandardMaterial).color.set(cor);
    },
  };
}
