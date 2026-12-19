// ============================================================
// vidraria.ts — vidraria 3D EM ESCALA, com medidas de normas e catálogos
// (src/data/lab/co-acac3-bancada.json e docs/moldes/ESPECIFICACOES.md):
//  • béquer de 50 mL forma baixa: Ø 42 × 62 mm, parede 0,8 mm (ISO 3819)
//  • balão volumétrico de 25 mL: Ø 40 × 110 mm, gargalo interno 9 mm (DWK)
//  • cubeta de 10 mm: 12,5 × 12,5 × 45 mm, caminho 10 mm (Mettler-Toledo)
// O que o catálogo NÃO dá (a curva do bulbo do balão, o bico do béquer)
// é desenhado com a forma usual e fica marcado como aproximado.
// Unidade: cm. Cada peça nasce com a base em y = 0.
// ============================================================
import * as THREE from 'three';
import { caixaArred, fosco, liquidoMat, vidro } from './base';

const mm = (v: number) => v / 10;

export interface Recipiente {
  grupo: THREE.Group;
  /** fração da altura útil ocupada pelo líquido (0 = vazio) */
  setNivel(f: number): void;
  setCor(hex: string, opacidade?: number): void;
}

// ---------------- béquer (ISO 3819) ----------------
export function bequer(d: { diametro_mm: number; altura_max_mm: number; parede_min_mm: number }): Recipiente {
  const rOut = mm(d.diametro_mm) / 2;
  const rIn = rOut - mm(d.parede_min_mm);
  const h = mm(d.altura_max_mm);
  const fundo = mm(d.parede_min_mm) * 1.5;
  const perfil = [
    [0.001, 0], [rOut - 0.2, 0], [rOut, 0.2], [rOut, h - 0.05], [rOut + 0.1, h], [rOut + 0.08, h + 0.08],
    [rIn + 0.02, h + 0.06], [rIn, h - 0.1], [rIn, fundo + 0.12], [rIn - 0.12, fundo], [0.001, fundo],
  ].map(([x, y]) => new THREE.Vector2(x, y));
  const grupo = new THREE.Group();
  grupo.add(vidro(new THREE.LatheGeometry(perfil, 48)));
  // graduação impressa (traços brancos), como nos béqueres comuns: 10 em 10 mL até 40 mL
  const area = Math.PI * rIn * rIn; // cm² → 1 mL = 1 cm³
  const tracos = new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.7 });
  for (let v = 10; v <= 40; v += 10) {
    const t = new THREE.Mesh(new THREE.BoxGeometry(v % 20 ? 0.5 : 0.8, 0.04, 0.02), tracos);
    t.position.set(-rOut * 0.35, fundo + v / area, rOut + 0.01);
    grupo.add(t);
  }
  const liq = new THREE.Mesh(new THREE.CylinderGeometry(rIn - 0.02, rIn - 0.02, 1, 40), liquidoMat());
  liq.renderOrder = 3;
  grupo.add(liq);
  const util = h - fundo - 0.4;
  return {
    grupo,
    setNivel(f) {
      liq.visible = f > 0.001;
      liq.scale.y = Math.max(0.001, f * util);
      liq.position.y = fundo + (f * util) / 2;
    },
    setCor(hex, op = 0.55) {
      (liq.material as THREE.MeshPhysicalMaterial).color.set(hex);
      (liq.material as THREE.MeshPhysicalMaterial).opacity = op;
    },
  };
}

// ---------------- balão volumétrico (DWK, ISO 1042) ----------------
export function balaoVolumetrico(d: { diametro_mm: number; altura_mm: number; gargalo_interno_mm: number }): Recipiente & { marcaY: number } {
  const R = mm(d.diametro_mm) / 2; // 2,0 cm
  const H = mm(d.altura_mm); // 11,0 cm (com a junta)
  const rg = mm(d.gargalo_interno_mm) / 2 + 0.1; // raio externo do gargalo
  const parede = 0.1;
  // bulbo em forma de pera de fundo chato (forma usual; a curva não vem no catálogo)
  const yBulbo = R * 1.05; // centro do bulbo
  const yGargalo = yBulbo + R * 1.15;
  const yJunta = H - mm(19); // junta NS 10/19: 19 mm de comprimento, Ø 10 mm na boca
  const ext: [number, number][] = [[0.001, 0], [R * 0.7, 0], [R * 0.86, 0.08]];
  for (let k = 0; k <= 12; k++) {
    const a = -Math.PI / 2 + 0.5 + (k / 12) * (Math.PI - 0.5);
    // ombro do bulbo afina até o raio do gargalo (sem "estrangular" a zero)
    ext.push([Math.max(rg, R * Math.cos(a) * (a > 0 ? 1 - 0.35 * Math.sin(a) ** 2 : 1)), yBulbo + R * Math.sin(a) * (a > 0 ? 1.15 : 1)]);
  }
  ext.push([rg, yGargalo], [rg, yJunta], [mm(10) / 2 + 0.05, H - 0.05], [mm(10) / 2 + 0.1, H]);
  const int = ext.map(([x, y]) => [Math.max(0.001, x - parede), y + (y < 0.1 ? parede : 0)] as [number, number]).reverse();
  const perfil = [...ext, ...int].map(([x, y]) => new THREE.Vector2(x, y));
  const grupo = new THREE.Group();
  grupo.add(vidro(new THREE.LatheGeometry(perfil, 48)));
  // traço de aferição (anel) no gargalo
  const marcaY = yGargalo + (yJunta - yGargalo) * 0.45;
  const anel = new THREE.Mesh(new THREE.TorusGeometry(rg + 0.01, 0.025, 6, 40).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#ffffff' }));
  anel.position.y = marcaY;
  grupo.add(anel);
  // tampa de polietileno NS 10/19
  const tampa = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.5, 1.6, 20), fosco('#e9edf2', 0.5));
  tampa.position.y = H + 0.4;
  grupo.add(tampa);
  // líquido: bulbo (esfera achatada) + coluna no gargalo até o traço
  const liq = new THREE.Group();
  const matLiq = liquidoMat();
  const bulbo = new THREE.Mesh(new THREE.SphereGeometry(R - parede - 0.03, 32, 20), matLiq);
  bulbo.scale.set(1, 1.05, 1);
  bulbo.position.y = yBulbo;
  const col = new THREE.Mesh(new THREE.CylinderGeometry(rg - parede - 0.01, rg - parede - 0.01, marcaY - yBulbo, 16), matLiq);
  col.position.y = (marcaY + yBulbo) / 2;
  liq.add(bulbo, col);
  liq.renderOrder = 3;
  grupo.add(liq);
  return {
    grupo,
    marcaY,
    setNivel(f) {
      liq.visible = f > 0.001;
    },
    setCor(hex, op = 0.6) {
      matLiq.color.set(hex);
      matLiq.opacity = op;
    },
  };
}

// ---------------- cubeta de 10 mm (Mettler-Toledo) ----------------
export function cubeta(d: { externo_mm: number[]; caminho_mm: number }): Recipiente & { altura: number } {
  const [L, , A] = d.externo_mm.map(mm); // 1,25 × 1,25 × 4,5 cm
  const ci = mm(d.caminho_mm); // 1,0 cm por dentro
  const grupo = new THREE.Group();
  // paredes: caixa externa de vidro óptico + fundo grosso
  const geo = new THREE.BoxGeometry(L, A, L);
  geo.translate(0, A / 2, 0);
  grupo.add(vidro(geo, { opacity: 0.14, fresnel: 1 }));
  const fundo = new THREE.Mesh(new THREE.BoxGeometry(L, 0.3, L), new THREE.MeshPhysicalMaterial({ color: '#f4f8ff', transparent: true, opacity: 0.35, roughness: 0.05 }));
  fundo.position.y = 0.15;
  grupo.add(fundo);
  const liq = new THREE.Mesh(new THREE.BoxGeometry(ci, 1, ci), liquidoMat());
  liq.renderOrder = 3;
  grupo.add(liq);
  const util = A - 0.3 - 0.9; // enche até ≈ 3/4, como se faz na prática (≈ 3 mL)
  return {
    grupo,
    altura: A,
    setNivel(f) {
      liq.visible = f > 0.001;
      liq.scale.y = Math.max(0.001, f * util);
      liq.position.y = 0.3 + (f * util) / 2;
    },
    setCor(hex, op = 0.7) {
      (liq.material as THREE.MeshPhysicalMaterial).color.set(hex);
      (liq.material as THREE.MeshPhysicalMaterial).opacity = op;
    },
  };
}

/** Estante simples de balões (esquema; só apoio visual, sem medida de catálogo). */
export function estante(n: number, passo: number) {
  const g = new THREE.Group();
  const larg = n * passo + 2;
  const base = new THREE.Mesh(caixaArred(larg, 0.8, 7, 0.6, 0.2), fosco('#dfe4ea', 0.55));
  g.add(base);
  return g;
}
