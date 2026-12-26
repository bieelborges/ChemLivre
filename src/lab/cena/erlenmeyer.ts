// ============================================================
// erlenmeyer.ts — Erlenmeyer de boca estreita (125/250 mL) e proveta graduada.
// Medidas: src/data/lab/pecas-chapa-bureta.json (DIN 12380 / ISO 1773 e
// ISO 4788; dimensões sem fonte conferida -> proporção aproximada). As marcas de
// volume saem da GEOMETRIA (volume do tronco de cone), não de alturas soltas.
// Unidade: cm. Base em y = 0. `setNivel(f)`: f = fração do VOLUME NOMINAL
// (Erlenmeyer, que é cônico) ou da escala (proveta, linear). Alvos: 'erlenmeyer', 'proveta'.
// ============================================================
import * as THREE from 'three';
import { canvasTex, fosco, liquidoMat, vidro } from './base';
import type { Recipiente } from './vidraria';
import type { Peca } from './fabrica';

const mm = (v: number) => v / 10;

// ---------------- lógica pura (testável sem WebGL) ----------------
export interface DadosErlenmeyer {
  volume_mL: 125 | 250;
  diametro_base_mm: number;
  altura_mm: number;
  altura_cone_mm: number;
  diametro_boca_externo_mm: number;
  parede_mm: number;
  graduacoes_mL?: number[];
}

export interface GeoErlenmeyer {
  /** y do fundo interno */
  yFundo: number;
  /** y do começo do pescoço (fim do cone) */
  yCone: number;
  H: number;
  R0: number; // raio interno na base
  Rn: number; // raio interno do pescoço
  Rout0: number;
  RoutN: number;
  parede: number;
}

export function geoErlenmeyer(d: DadosErlenmeyer): GeoErlenmeyer {
  const parede = mm(d.parede_mm);
  return {
    yFundo: parede * 1.4,
    yCone: mm(d.altura_cone_mm),
    H: mm(d.altura_mm),
    R0: mm(d.diametro_base_mm) / 2 - parede,
    Rn: mm(d.diametro_boca_externo_mm) / 2 - parede,
    Rout0: mm(d.diametro_base_mm) / 2,
    RoutN: mm(d.diametro_boca_externo_mm) / 2,
    parede,
  };
}

/** Raio interno à altura h acima do fundo interno. */
export function raioInterno(g: GeoErlenmeyer, h: number): number {
  const hc = g.yCone - g.yFundo;
  return h >= hc ? g.Rn : g.R0 - ((g.R0 - g.Rn) * Math.max(0, h)) / hc;
}

/** Volume (mL = cm³) até a altura h acima do fundo interno: tronco de cone + pescoço cilíndrico. */
export function volumeAteAltura(g: GeoErlenmeyer, h: number): number {
  const hc = g.yCone - g.yFundo;
  const h1 = Math.min(Math.max(h, 0), hc);
  const r1 = raioInterno(g, h1);
  const cone = (Math.PI / 3) * h1 * (g.R0 * g.R0 + g.R0 * r1 + r1 * r1);
  const pescoco = h > hc ? Math.PI * g.Rn * g.Rn * (Math.min(h, g.H - g.yFundo) - hc) : 0;
  return cone + pescoco;
}

/** Inverso (bisseção): altura acima do fundo interno que contém `mL`. */
export function alturaParaVolume(g: GeoErlenmeyer, mL: number): number {
  let lo = 0;
  let hi = g.H - g.yFundo;
  for (let i = 0; i < 50; i++) {
    const mid = (lo + hi) / 2;
    if (volumeAteAltura(g, mid) < mL) lo = mid;
    else hi = mid;
  }
  return (lo + hi) / 2;
}

export const capacidadeTotal = (g: GeoErlenmeyer) => volumeAteAltura(g, g.H - g.yFundo);

// ---------------- Erlenmeyer ----------------
const PADRAO_ERL: Record<125 | 250, DadosErlenmeyer> = {
  125: { volume_mL: 125, diametro_base_mm: 67, altura_mm: 125, altura_cone_mm: 90, diametro_boca_externo_mm: 28, parede_mm: 1.6, graduacoes_mL: [25, 50, 75, 100] },
  250: { volume_mL: 250, diametro_base_mm: 85, altura_mm: 145, altura_cone_mm: 110, diametro_boca_externo_mm: 34, parede_mm: 1.8, graduacoes_mL: [50, 100, 150, 200] },
};

export function erlenmeyer(entrada: Partial<DadosErlenmeyer> & { volume_mL: 125 | 250 }): Recipiente &
  Peca & {
    geometria: GeoErlenmeyer;
    setVolume_mL(mL: number): void;
    setAgitando(b: boolean): void;
    setCorSuave(hex: string): void;
  } {
  const d = { ...PADRAO_ERL[entrada.volume_mL], ...entrada };
  const g = geoErlenmeyer(d);
  const grupo = new THREE.Group();

  // ---- vidro: casca externa + parede interna num só perfil de revolução ----
  const ext: [number, number][] = [[0.001, 0], [g.Rout0 - 0.5, 0], [g.Rout0 - 0.1, 0.12], [g.Rout0, 0.5], [g.Rout0, 0.9]];
  // ombro suave: cone reto da base até perto do pescoço, depois curva curta
  ext.push([g.RoutN + 0.7, g.yCone - 0.7], [g.RoutN + 0.12, g.yCone - 0.1], [g.RoutN, g.yCone + 0.4], [g.RoutN, g.H - 0.3], [g.RoutN + 0.28, g.H - 0.1], [g.RoutN + 0.22, g.H + 0.1]);
  const int: [number, number][] = [[g.Rn - 0.02, g.H + 0.08], [g.Rn, g.H - 0.2], [g.Rn, g.yCone + 0.2], [g.Rn + 0.4, g.yCone - 0.5], [g.R0 - 0.1, g.yFundo + 0.8], [g.R0 - 0.35, g.yFundo + 0.1], [0.001, g.yFundo]];
  const perfil = [...ext, ...int].map(([x, y]) => new THREE.Vector2(x, y));
  const vidroGrupo = vidro(new THREE.LatheGeometry(perfil, 56), { fresnel: 0.9 });
  grupo.add(vidroGrupo);

  // ---- graduação impressa (faixa branca com traços e números) sobre o cone ----
  const marcas = (d.graduacoes_mL ?? []).map((v) => ({ mL: v, y: g.yFundo + alturaParaVolume(g, v) }));
  if (marcas.length) {
    const yA = marcas[0].y - 1.2;
    const yB = marcas[marcas.length - 1].y + 2.4;
    const arco = 38;
    const PX = 100;
    const rA = raioExt(g, yA);
    const rB = raioExt(g, yB);
    const rm = (rA + rB) / 2;
    const Wpx = Math.round(rm * THREE.MathUtils.degToRad(arco) * PX);
    const Hpx = Math.round((yB - yA) * PX);
    const { tex } = canvasTex(Wpx, Hpx, (ctx) => {
      ctx.clearRect(0, 0, Wpx, Hpx);
      ctx.fillStyle = 'rgba(255,255,255,0.88)';
      ctx.fillRect(0, 0, Wpx, Hpx);
      ctx.strokeStyle = '#223';
      ctx.fillStyle = '#223';
      ctx.lineWidth = 3;
      ctx.font = '600 24px sans-serif';
      ctx.textBaseline = 'middle';
      for (const m of marcas) {
        const y = (yB - m.y) * PX;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(Wpx * 0.45, y);
        ctx.stroke();
        ctx.fillText(String(m.mL), Wpx * 0.5, y);
      }
      ctx.font = '600 20px sans-serif';
      ctx.fillText(`${d.volume_mL} mL`, 6, Hpx - 18);
      ctx.fillText('≈ ±5%', 6, 18);
    });
    const faixa = new THREE.Mesh(
      new THREE.CylinderGeometry(rB + 0.012, rA + 0.012, yB - yA, 20, 1, true, -THREE.MathUtils.degToRad(arco) / 2, THREE.MathUtils.degToRad(arco)).translate(0, (yA + yB) / 2, 0),
      new THREE.MeshStandardMaterial({ map: tex, transparent: true, roughness: 0.6, depthWrite: false }),
    );
    faixa.renderOrder = 6;
    grupo.add(faixa);
  }

  // ---- líquido: tronco de cone reconstruído a cada nível; superfície inclinável ----
  const matLiq = liquidoMat('#eaf2ff', 0.5);
  const liq = new THREE.Mesh(new THREE.BufferGeometry(), matLiq);
  liq.renderOrder = 3;
  const superficie = new THREE.Mesh(new THREE.CircleGeometry(1, 40).rotateX(-Math.PI / 2), matLiq);
  superficie.renderOrder = 3;
  const barra = new THREE.Mesh(new THREE.CapsuleGeometry(0.22, 1.7, 4, 10).rotateZ(Math.PI / 2), fosco('#f4f4f2', 0.4));
  barra.position.y = g.yFundo + 0.25;
  grupo.add(liq, superficie, barra);

  let hLiq = 0;
  let agitando = false;
  let corAlvo = new THREE.Color('#eaf2ff');
  let fase = 0;

  function setVolume_mL(mL: number) {
    const V = Math.min(Math.max(mL, 0), capacidadeTotal(g) * 0.98);
    hLiq = V <= 0 ? 0 : alturaParaVolume(g, V);
    liq.visible = superficie.visible = hLiq > 0.01;
    barra.visible = hLiq > 0.4;
    if (!liq.visible) return;
    const pts: THREE.Vector2[] = [new THREE.Vector2(0.001, g.yFundo + 0.02)];
    const n = 12;
    for (let i = 0; i <= n; i++) {
      const h = (hLiq * i) / n;
      pts.push(new THREE.Vector2(Math.max(0.01, raioInterno(g, h) - 0.04), g.yFundo + 0.02 + h));
    }
    pts.push(new THREE.Vector2(0.001, g.yFundo + 0.02 + hLiq));
    liq.geometry.dispose();
    liq.geometry = new THREE.LatheGeometry(pts, 40);
    const rs = Math.max(0.05, raioInterno(g, hLiq) - 0.06);
    superficie.scale.set(rs, 1, rs);
    superficie.position.y = g.yFundo + 0.02 + hLiq + 0.005;
  }

  return {
    grupo,
    alvos: { erlenmeyer: vidroGrupo },
    geometria: g,
    setVolume_mL,
    setNivel: (f) => setVolume_mL(f * d.volume_mL),
    setCor(hex, op = 0.55) {
      matLiq.color.set(hex);
      corAlvo = new THREE.Color(hex);
      matLiq.opacity = op;
    },
    setCorSuave(hex) {
      corAlvo = new THREE.Color(hex);
    },
    setAgitando(b) {
      agitando = b;
      if (!b) superficie.rotation.set(0, 0, 0);
    },
    atualizar(dt) {
      matLiq.color.lerp(corAlvo, 1 - Math.exp(-dt * 2.5));
      if (agitando && liq.visible) {
        fase += dt * 9;
        barra.rotation.y += dt * 25;
        superficie.rotation.x = Math.sin(fase) * 0.06;
        superficie.rotation.z = Math.cos(fase) * 0.06;
      }
    },
    destruir() {
      liq.geometry.dispose();
    },
  };
}

/** raio EXTERNO à altura y (linear no cone). */
function raioExt(g: GeoErlenmeyer, y: number): number {
  if (y >= g.yCone) return g.RoutN;
  return g.Rout0 - ((g.Rout0 - g.RoutN) * y) / g.yCone;
}

// ---------------- proveta graduada ----------------
export interface DadosProveta {
  volume_mL: number;
  diametro_externo_mm: number;
  altura_total_mm: number;
  divisao_mL: number;
  numerar_a_cada_mL: number;
  parede_mm: number;
}

/** y da marca de v mL numa proveta cilíndrica (escala linear no volume). */
export function yMarcaProveta(d: DadosProveta, v: number): number {
  const rIn = mm(d.diametro_externo_mm) / 2 - mm(d.parede_mm);
  return mm(d.parede_mm) * 1.5 + 0.7 + v / (Math.PI * rIn * rIn);
}

export function provetaGraduada(d: DadosProveta): Recipiente & Peca {
  const R = mm(d.diametro_externo_mm) / 2;
  const rIn = R - mm(d.parede_mm);
  const H = mm(d.altura_total_mm);
  const fundo = mm(d.parede_mm) * 1.5 + 0.7; // pé + fundo interno
  const Rpe = R * 1.45;
  const perfil: [number, number][] = [
    [0.001, 0], [Rpe - 0.3, 0], [Rpe, 0.15], [Rpe * 0.9, 0.5], [R + 0.4, 0.75], [R, 1.6], [R, H - 0.1], [R + 0.18, H], [R + 0.1, H + 0.1],
    [rIn + 0.02, H + 0.05], [rIn, H - 0.1], [rIn, fundo + 0.1], [rIn - 0.1, fundo], [0.001, fundo],
  ];
  const grupo = new THREE.Group();
  const corpo = vidro(new THREE.LatheGeometry(perfil.map(([x, y]) => new THREE.Vector2(x, y)), 48), { fresnel: 0.9 });
  grupo.add(corpo);
  // escala impressa: traço a cada divisão, mais longo e numerado a cada `numerar_a_cada_mL`
  const yTopo = yMarcaProveta(d, d.volume_mL) + 0.8;
  const yBase = yMarcaProveta(d, 0) - 0.3;
  const PX = 80;
  const arco = 80;
  const Wpx = Math.round(R * THREE.MathUtils.degToRad(arco) * PX);
  const Hpx = Math.round((yTopo - yBase) * PX);
  const { tex } = canvasTex(Wpx, Hpx, (ctx) => {
    ctx.clearRect(0, 0, Wpx, Hpx);
    ctx.fillStyle = '#1b2a4a';
    ctx.strokeStyle = '#1b2a4a';
    ctx.font = '600 20px sans-serif';
    ctx.textBaseline = 'middle';
    const n = Math.round(d.volume_mL / d.divisao_mL);
    for (let i = 0; i <= n; i++) {
      const v = i * d.divisao_mL;
      const y = (yTopo - yMarcaProveta(d, v)) * PX;
      const num = Math.abs(v / d.numerar_a_cada_mL - Math.round(v / d.numerar_a_cada_mL)) < 1e-9;
      ctx.lineWidth = num ? 3 : 2;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(Wpx * (num ? 0.5 : 0.3), y);
      ctx.stroke();
      if (num && v > 0) ctx.fillText(String(Math.round(v)), Wpx * 0.55, y);
    }
  });
  const faixa = new THREE.Mesh(
    new THREE.CylinderGeometry(R + 0.006, R + 0.006, yTopo - yBase, 24, 1, true, -THREE.MathUtils.degToRad(arco) / 2, THREE.MathUtils.degToRad(arco)).translate(0, (yTopo + yBase) / 2, 0),
    new THREE.MeshStandardMaterial({ map: tex, transparent: true, roughness: 0.7, depthWrite: false }),
  );
  faixa.renderOrder = 6;
  grupo.add(faixa);
  const matLiq = liquidoMat('#eaf2ff', 0.5);
  const liq = new THREE.Mesh(new THREE.CylinderGeometry(rIn - 0.03, rIn - 0.03, 1, 32).translate(0, 0.5, 0), matLiq);
  liq.position.y = fundo;
  liq.renderOrder = 3;
  grupo.add(liq);
  const escalaUtil = yMarcaProveta(d, d.volume_mL) - fundo;
  return {
    grupo,
    alvos: { proveta: corpo },
    setNivel(f) {
      liq.visible = f > 0.001;
      liq.scale.y = Math.max(0.001, Math.min(1.05, f) * escalaUtil);
    },
    setCor(hex, op = 0.55) {
      matLiq.color.set(hex);
      matLiq.opacity = op;
    },
  };
}
