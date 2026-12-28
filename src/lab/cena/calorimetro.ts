// ============================================================
// calorimetro.ts — calorímetro de copos: dois copos de isopor encaixados num béquer de 400 mL, tampa com agitador
// de arame e corte "por dentro". Forma genérica, em escala aproximada (medidas em calorimetria-neutralizacao.json).
// Unidade: cm; base em y = 0; frente = +z.
// ============================================================
import * as THREE from 'three';
import { fosco, liquidoMat, metal } from './base';
import { bequer } from './vidraria';
import type { Peca } from './fabrica';

export interface DadosCopo { raio_base_cm: number; raio_boca_cm: number; altura_cm: number; parede_cm: number }
/** o copo fica pendurado pela boca, um pouco acima do fundo do béquer */
export const Y_COPO = 1.6;

/** altura do líquido (cm, desde o fundo interno) num copo cônico */
export function alturaNoCopo(d: DadosCopo, mL: number): number {
  const r0 = d.raio_base_cm - d.parede_cm, m = (d.raio_boca_cm - d.raio_base_cm) / d.altura_cm;
  // V = π[(r0 + m·h)³ − r0³]/(3m)
  return (Math.cbrt((3 * m * Math.max(0, mL)) / Math.PI + r0 ** 3) - r0) / m;
}

export function copoIsopor(d: DadosCopo, dBequer: { diametro_mm: number; altura_max_mm: number; parede_min_mm: number }): Peca & {
  setVolume(mL: number): void;
  setPorDentro(on: boolean): void;
  topo: number;
} {
  const grupo = new THREE.Group();
  const fora = bequer(dBequer);
  fora.setNivel(0);
  grupo.add(fora.grupo);
  const { raio_base_cm: rb, raio_boca_cm: rt, altura_cm: H, parede_cm: e } = d;
  const isopor = new THREE.MeshStandardMaterial({ color: '#efeee6', roughness: 1, side: THREE.DoubleSide });
  const perfil = ([[0.001, 0], [rb, 0], [rt, H], [rt + 0.18, H + 0.08], [rt + 0.18, H + 0.32], [rt - e, H + 0.32], [rt - e, H], [rb - e, e], [0.001, e], [0.001, 0]] as [number, number][]).map(([x, y]) => new THREE.Vector2(x, y));
  const inteiro = new THREE.Mesh(new THREE.LatheGeometry(perfil, 56), isopor);
  // corte: falta uma fatia de 110° na frente; as faces do corte são o próprio perfil
  const cortado = new THREE.Group();
  const meio = 0.25, fatia = 1.92;
  cortado.add(new THREE.Mesh(new THREE.LatheGeometry(perfil, 48, meio + fatia / 2, Math.PI * 2 - fatia), isopor));
  const face = new THREE.ShapeGeometry(new THREE.Shape(perfil));
  for (const phi of [meio + fatia / 2, meio - fatia / 2]) {
    const f = new THREE.Mesh(face, new THREE.MeshStandardMaterial({ color: '#b9bdb6', roughness: 1, side: THREE.DoubleSide }));
    f.rotation.y = phi - Math.PI / 2;
    cortado.add(f);
  }
  // borda do segundo copo, logo abaixo da primeira
  const borda = new THREE.Mesh(new THREE.TorusGeometry(rt + 0.12, 0.14, 8, 48).rotateX(Math.PI / 2), isopor);
  borda.position.y = H - 0.55;
  const cheio = alturaNoCopo(d, 100), r0 = rb - e;
  const liq = new THREE.Mesh(new THREE.CylinderGeometry(r0 + ((rt - rb) / H) * cheio - 0.03, r0 - 0.03, 1, 40).translate(0, 0.5, 0), liquidoMat('#6fb4e6', 0.8));
  liq.position.y = e + 0.01;
  liq.renderOrder = 3;
  const copo = new THREE.Group();
  copo.position.y = Y_COPO;
  copo.add(inteiro, cortado, borda, liq);
  grupo.add(copo);
  const setPorDentro = (on: boolean) => { inteiro.visible = borda.visible = !on; cortado.visible = on; fora.grupo.visible = !on; };
  setPorDentro(false);
  return {
    grupo,
    alvos: { copo: grupo },
    topo: Y_COPO + H + 0.32,
    setVolume(mL) {
      liq.visible = mL > 0.5;
      liq.scale.y = Math.max(0.001, alturaNoCopo(d, mL));
    },
    setPorDentro,
  };
}

/** Origem = face de baixo da tampa, no eixo do copo. O agitador desce `fundo` cm abaixo dela. */
export function tampaComAgitador(raio: number, fundo: number): Peca & { agitar(k: number): void } {
  const grupo = new THREE.Group();
  const mat = fosco('#f1f1ec', 0.95);
  // disco com um rasgo atrás, por onde passa a sonda
  const forma = new THREE.Shape();
  forma.absarc(0, 0, raio, Math.PI / 2 + 0.12, Math.PI * 2.5 - 0.12, false);
  forma.lineTo(0.5, -0.35);
  forma.lineTo(-0.5, -0.35);
  const disco = new THREE.Mesh(new THREE.ExtrudeGeometry(forma, { depth: 0.7, bevelEnabled: true, bevelSize: 0.08, bevelThickness: 0.08, bevelSegments: 2, curveSegments: 48 }).rotateX(-Math.PI / 2), mat);
  disco.position.y = 0.08;
  const arame = metal('#b98a4a', 0.3);
  const ag = new THREE.Group();
  const x = 1.7;
  const haste = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, fundo + 5, 10), arame);
  haste.position.set(x, (5 - fundo) / 2, 0.4);
  const anel = new THREE.Mesh(new THREE.TorusGeometry(1.7, 0.09, 8, 36).rotateX(Math.PI / 2), arame);
  anel.position.set(0, -fundo, 0.4);
  const alca = new THREE.Mesh(new THREE.TorusGeometry(0.65, 0.1, 8, 24), arame);
  alca.position.set(x, 5.6, 0.4);
  ag.add(haste, anel, alca);
  grupo.add(disco, ag);
  return { grupo, alvos: { tampa: grupo }, agitar: (k) => (ag.position.y = k) };
}
