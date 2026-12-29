// ============================================================
// pecasMedidas.ts — peças da bancada de medidas: proveta com menisco e escala, pipeta volumétrica no suporte,
// cilindros de metal e o olho que lê. A altura da escala sai da geometria (1 mL = 1 cm³). Unidade: cm.
// ============================================================
import * as THREE from 'three';
import { fosco, liquidoMat, metal, vidro } from './base';

const AZUL = '#8fc3ea', TINTA = '#1d2430';

/** proveta de `cap` mL com raio interno r; `setNivel` recebe mL */
export function proveta(cap: number, r: number, div: number) {
  const grupo = new THREE.Group(), cm = 1 / (Math.PI * r * r), y0 = 0.95, H = cap * cm + 3;
  grupo.add(vidro(new THREE.CylinderGeometry(r + 0.12, r + 0.12, H, 40, 1, true).translate(0, H / 2 + 0.8, 0), { opacity: 0.16 }));
  const bico = new THREE.Mesh(new THREE.TorusGeometry(r + 0.14, 0.07, 8, 40).rotateX(Math.PI / 2), fosco('#dfe8f0', 0.2)); bico.position.y = H + 0.8; grupo.add(bico);
  const pe = new THREE.Mesh(new THREE.CylinderGeometry(r * 2.1, r * 2.3, 0.8, 6), fosco('#3f7fc4', 0.4)); pe.position.y = 0.4; grupo.add(pe);
  const liq = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 1, 36).translate(0, 0.5, 0), liquidoMat(AZUL, 0.5)); liq.position.y = y0; liq.renderOrder = 3; grupo.add(liq);
  const men = new THREE.Mesh(new THREE.TorusGeometry(r - 0.05, 0.05, 8, 40).rotateX(Math.PI / 2), fosco('#4f8fc4', 0.3)); grupo.add(men);
  for (let v = div; v <= cap; v += div) {
    const longo = Math.round(v / div) % 5 === 0;
    const t = new THREE.Mesh(new THREE.TorusGeometry(r + 0.14, longo ? 0.03 : 0.018, 5, 24, longo ? 2.6 : 1.3).rotateX(Math.PI / 2), fosco(TINTA));
    t.position.y = y0 + v * cm; t.rotation.y = -0.5; grupo.add(t);
  }
  return {
    grupo, H, y0, cm,
    yNivel: (mL: number) => y0 + mL * cm,
    setNivel(mL: number) { liq.visible = men.visible = mL > 0.05; liq.scale.y = Math.max(0.01, mL * cm); men.position.y = y0 + mL * cm + 0.06; },
  };
}

/** pipeta volumétrica de 10 mL: haste, bulbo e marca única. A origem é a ponta. */
export function pipetaVolumetrica() {
  const grupo = new THREE.Group();
  const p = [[0.05, 0], [0.32, 1.6], [0.34, 9], [0.95, 10.6], [0.98, 14], [0.34, 15.8], [0.34, 30]].map(([x, y]) => new THREE.Vector2(x, y));
  grupo.add(vidro(new THREE.LatheGeometry(p, 28), { opacity: 0.24 }));
  const marca = new THREE.Mesh(new THREE.TorusGeometry(0.37, 0.035, 6, 24).rotateX(Math.PI / 2), fosco('#b3261e')); marca.position.y = 20; grupo.add(marca);
  const liq = new THREE.Mesh(new THREE.LatheGeometry(p.slice(0, 6).map((v) => new THREE.Vector2(Math.max(0.02, v.x - 0.07), v.y)).concat(new THREE.Vector2(0.27, 20)), 24), liquidoMat(AZUL, 0.6)); liq.renderOrder = 3; grupo.add(liq);
  const pera = new THREE.Mesh(new THREE.SphereGeometry(1.7, 24, 18).scale(1, 1.3, 1), fosco('#c4473a', 0.7)); pera.position.y = 31.6; grupo.add(pera);
  return { grupo, setCheia(c: boolean) { liq.visible = c; } };
}

/** suporte simples: base, haste e um anel que segura a pipeta */
export function suportePipeta() {
  const g = new THREE.Group();
  const base = new THREE.Mesh(new THREE.CylinderGeometry(4, 4.2, 0.8, 40), fosco('#39424f', 0.5)); base.position.y = 0.4;
  const haste = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 22, 14), metal()); haste.position.set(0, 11, -2.6);
  const braco = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.4, 2.2), metal()); braco.position.set(0, 19, -1.6);
  const anel = new THREE.Mesh(new THREE.TorusGeometry(0.6, 0.12, 8, 24).rotateX(Math.PI / 2), metal()); anel.position.y = 19;
  g.add(base, haste, braco, anel);
  return g;
}

/** cilindro de metal com o volume verdadeiro e uma letra gravada no topo; base em y = 0 */
export function cilindroMetal(volume_mL: number, cor: string, r = 0.8) {
  const grupo = new THREE.Group(), h = volume_mL / (Math.PI * r * r);
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 40).translate(0, h / 2, 0), new THREE.MeshStandardMaterial({ color: cor, roughness: 0.38, metalness: 0.65 }));
  grupo.add(m);
  const bolha = new THREE.Mesh(new THREE.SphereGeometry(0.3, 16, 12), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.85, depthTest: false, depthWrite: false })); bolha.renderOrder = 7; bolha.position.set(0.35, Math.min(h * 0.6, 3), r); bolha.visible = false; grupo.add(bolha);
  return { grupo, h, bolha };
}

/** o olho do leitor, com a linha do olhar até o menisco */
export function olhoLeitor() {
  const grupo = new THREE.Group();
  const globo = new THREE.Mesh(new THREE.SphereGeometry(1.5, 28, 20), fosco('#ffffff', 0.35));
  const iris = new THREE.Mesh(new THREE.SphereGeometry(0.85, 24, 16), fosco('#2f6fb8', 0.4)); iris.position.x = 0.85;
  const pupila = new THREE.Mesh(new THREE.SphereGeometry(0.42, 20, 14), fosco('#0d1117', 0.3)); pupila.position.x = 1.42;
  grupo.add(globo, iris, pupila);
  const linha = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 1, 8), new THREE.MeshBasicMaterial({ color: '#1f5fd0', transparent: true, opacity: 0.85 }));
  const eixo = new THREE.Vector3(0, 1, 0), dir = new THREE.Vector3();
  return {
    grupo, linha,
    /** põe o olho em `de` olhando para `ate` (coordenadas da cena) */
    olhar(de: THREE.Vector3, ate: THREE.Vector3) {
      grupo.position.copy(de); dir.copy(ate).sub(de);
      const L = dir.length(); dir.normalize();
      grupo.quaternion.setFromUnitVectors(new THREE.Vector3(1, 0, 0), dir);
      linha.position.copy(de).addScaledVector(dir, L / 2); linha.scale.y = L; linha.quaternion.setFromUnitVectors(eixo, dir);
    },
  };
}
