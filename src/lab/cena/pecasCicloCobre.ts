// ============================================================
// pecasCicloCobre.ts — fio de cobre enrolado, nuvem de NO₂ e bolhas de H₂ no béquer. Unidade: cm.
// ============================================================
import * as THREE from 'three';
import { metal } from './base';
import type { Peca } from './fabrica';

/** espiral de fio; `setResto(f)` a afina até sumir */
export function fioDeCobre(): Peca & { setResto(f: number): void } {
  const grupo = new THREE.Group();
  const pts = Array.from({ length: 90 }, (_, i) => { const a = i * 0.42; return new THREE.Vector3(Math.cos(a) * 1.05, 0.2 + i * 0.016, Math.sin(a) * 1.05); });
  const curva = new THREE.CatmullRomCurve3(pts);
  const mats = metal('#b8562f', 0.35);
  const malhas = [0.13, 0.1, 0.07, 0.04].map((r) => new THREE.Mesh(new THREE.TubeGeometry(curva, 260, r, 8), mats));
  grupo.add(...malhas);
  return { grupo, alvos: {}, setResto(f) { const k = f <= 0.01 ? -1 : Math.min(3, Math.floor((1 - f) * 4)); malhas.forEach((m, i) => (m.visible = i === k)); } };
}

/** gás: esferas translúcidas que sobem, crescem e somem. NO₂ é castanho; H₂ são bolhas claras dentro do líquido */
export function nuvemNO2(R: number): Peca & { setForca(f: number): void } {
  const grupo = new THREE.Group();
  const esferas = Array.from({ length: 26 }, (_, i) => {
    const m = new THREE.Mesh(new THREE.SphereGeometry(1, 14, 10), new THREE.MeshBasicMaterial({ color: '#9c4a12', transparent: true, opacity: 0, depthWrite: false }));
    m.userData = { f: (i * 0.618) % 1, a: i * 2.4, r: Math.sqrt((i * 0.37) % 1) }; m.renderOrder = 7; grupo.add(m); return m;
  });
  let forca = 0, t = 0;
  return { grupo, alvos: {}, setForca(f) { forca = f; }, atualizar(dt) {
    t += dt;
    grupo.visible = forca > 0.01;
    for (const m of esferas) { const u = (t * 0.22 + m.userData.f) % 1, r = m.userData.r * (R * 0.6) * (1 + u); m.position.set(Math.cos(m.userData.a + t * 0.3) * r, 1 + u * 15, Math.sin(m.userData.a + t * 0.3) * r); m.scale.setScalar(1 + u * 2.4); (m.material as THREE.MeshBasicMaterial).opacity = 0.34 * forca * Math.sin(Math.PI * u); }
  } };
}
export function bolhasH2(R: number): Peca & { set(forca: number, altura: number): void } {
  const grupo = new THREE.Group();
  const mat = new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.85 });
  const bs = Array.from({ length: 34 }, (_, i) => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.12, 8, 6), mat); m.userData.f = (i * 0.618) % 1; m.renderOrder = 6; grupo.add(m); return m; });
  let forca = 0, h = 1, t = 0;
  return { grupo, alvos: {}, set(f, a) { forca = f; h = a; }, atualizar(dt) {
    t += dt;
    bs.forEach((m, i) => { m.visible = i < forca * bs.length; const u = (t * 1.4 + m.userData.f) % 1, r = R * Math.sqrt((i * 0.37) % 1) * 0.9; m.position.set(Math.cos(i * 2.4) * r, 0.2 + u * h, Math.sin(i * 2.4) * r); });
  } };
}
