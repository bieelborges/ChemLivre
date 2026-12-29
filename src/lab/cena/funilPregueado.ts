// ============================================================
// funilPregueado.ts — peças da filtração a quente: funil de vidro de 60° com papel pregueado, chaleira elétrica,
// bastão de vidro e o papel usado, já dobrado para o descarte. Formas genéricas, em escala aproximada.
// Unidade: cm. O funil tem a ponta do cone em y = 0 e a haste para baixo; as outras peças, base em y = 0.
// ============================================================
import * as THREE from 'three';
import { caixaArred, fosco, metal, vidro } from './base';
import type { Peca } from './fabrica';

/** papel em pregas: o raio alterna entre o vidro e um pouco para dentro */
function geoPregas(R: number, H: number, n = 32): THREE.BufferGeometry {
  const pos: number[] = [], idx: number[] = [];
  for (let i = 0; i <= 2 * n; i++) {
    const a = (i / (2 * n)) * Math.PI * 2, r = i % 2 ? R * 0.76 : R * 0.97;
    pos.push(Math.cos(a) * 0.05, 0.1, Math.sin(a) * 0.05, Math.cos(a) * r, H, Math.sin(a) * r);
  }
  for (let i = 0; i < 2 * n; i++) { const k = i * 2; idx.push(k, k + 1, k + 3, k, k + 3, k + 2); }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

export type ResiduoPapel = 'limpo' | 'carvao' | 'areia';
export function funilPregueado(d: { diametro_mm: number; angulo_graus: number; haste_mm: number }): Peca & { setResiduo(r: ResiduoPapel, cristais: number): void; tan: number; H: number } {
  const R = d.diametro_mm / 20, tan = Math.tan(THREE.MathUtils.degToRad(d.angulo_graus / 2)), H = R / tan, h = d.haste_mm / 10;
  const grupo = new THREE.Group();
  const p = ([[0.32, -h], [0.42, -h + 0.3], [0.45, 0.5], [R, H], [R + 0.12, H + 0.12], [R - 0.12, H], [0.3, 0.55], [0.24, -h]] as [number, number][]).map(([x, y]) => new THREE.Vector2(x, y));
  const corpo = vidro(new THREE.LatheGeometry(p, 48), { opacity: 0.16 });
  const papel = new THREE.Mesh(geoPregas(R * 0.96, H * 0.96), new THREE.MeshStandardMaterial({ color: '#fbfaf5', roughness: 0.95, side: THREE.DoubleSide, flatShading: true }));
  papel.position.y = 0.35;
  const resto = new THREE.Mesh(new THREE.ConeGeometry(R * 0.5, H * 0.52, 28).rotateX(Math.PI).translate(0, H * 0.26 + 0.5, 0), fosco('#1d2024', 0.95));
  resto.visible = false;
  const flocos = new THREE.InstancedMesh(new THREE.BoxGeometry(0.5, 0.05, 0.22), fosco('#ffffff', 0.4), 60);
  const m = new THREE.Matrix4(), q = new THREE.Quaternion();
  for (let i = 0; i < 60; i++) {
    const a = i * 2.4, r = R * (0.3 + 0.45 * ((i * 0.618) % 1));
    q.setFromEuler(new THREE.Euler(i, a, i * 0.7));
    flocos.setMatrixAt(i, m.compose(new THREE.Vector3(Math.cos(a) * r, r / tan + 0.75, Math.sin(a) * r), q, new THREE.Vector3(1, 1, 1)));
  }
  flocos.count = 0;
  // mancha que atravessa o papel molhado: é o que se vê pelo lado de fora do funil
  const mancha = new THREE.Mesh(geoPregas(R * 0.62, H * 0.62), new THREE.MeshStandardMaterial({ color: '#1d2024', roughness: 0.95, side: THREE.DoubleSide, flatShading: true }));
  mancha.scale.set(1.05, 1, 1.05);
  mancha.position.y = 0.33;
  mancha.visible = false;
  grupo.add(corpo, papel, resto, mancha, flocos);
  return {
    grupo, alvos: { funil: grupo }, tan, H,
    setResiduo(r, cristais) {
      resto.visible = mancha.visible = r !== 'limpo';
      for (const m of [resto, mancha]) (m.material as THREE.MeshStandardMaterial).color.set(r === 'carvao' ? '#1d2024' : '#9a8560');
      flocos.count = Math.round(Math.min(1, cristais / 2) * 60);
    },
  };
}

export function chaleira(d: { altura_cm: number; diametro_cm: number }): Peca & { bico: THREE.Vector3 } {
  const H = d.altura_cm, R = d.diametro_cm / 2;
  const grupo = new THREE.Group();
  const aco = metal('#cdd4db', 0.25), preto = fosco('#262c34', 0.55);
  const p = ([[0.001, 1.6], [R, 1.6], [R, 2.4], [R * 0.93, H * 0.55], [R * 0.7, H - 2.2], [0.001, H - 2.2]] as [number, number][]).map(([x, y]) => new THREE.Vector2(x, y));
  const corpo = new THREE.Mesh(new THREE.LatheGeometry(p, 48), aco);
  const base = new THREE.Mesh(new THREE.CylinderGeometry(R + 0.5, R + 0.7, 1.5, 48).translate(0, 0.75, 0), preto);
  const tampa = new THREE.Mesh(new THREE.CylinderGeometry(R * 0.66, R * 0.7, 0.7, 40), preto);
  tampa.position.y = H - 1.9;
  const pino = new THREE.Mesh(new THREE.SphereGeometry(0.7, 18, 12), preto);
  pino.position.y = H - 1.1;
  // bico para a direita, alça para a esquerda
  const bico = new THREE.Vector3(R + 1.6, H - 2.4, 0);
  const curvaB = new THREE.CatmullRomCurve3([new THREE.Vector3(R * 0.7, H * 0.5, 0), new THREE.Vector3(R + 0.6, H * 0.62, 0), bico]);
  const tubo = new THREE.Mesh(new THREE.TubeGeometry(curvaB, 24, 0.75, 14), aco);
  const curvaA = new THREE.CatmullRomCurve3([new THREE.Vector3(-R * 0.72, H - 2.8, 0), new THREE.Vector3(-R - 2.6, H - 3.4, 0), new THREE.Vector3(-R - 2.6, H * 0.45, 0), new THREE.Vector3(-R * 0.95, H * 0.32, 0)]);
  const alca = new THREE.Mesh(new THREE.TubeGeometry(curvaA, 32, 0.62, 12), preto);
  grupo.add(base, corpo, tampa, pino, tubo, alca);
  return { grupo, alvos: { chaleira: grupo }, bico };
}

/** bastão de vidro, em pé na origem; a cena o deita sobre o tampo */
export function bastao(comprimento = 22): Peca {
  const grupo = new THREE.Group();
  const v = vidro(new THREE.CapsuleGeometry(0.28, comprimento - 0.6, 6, 16).translate(0, comprimento / 2, 0), { opacity: 0.35 });
  const acerto = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.9, comprimento, 8).translate(0, comprimento / 2, 0), new THREE.MeshBasicMaterial({ visible: false }));
  grupo.add(v, acerto);
  return { grupo, alvos: { bastao: grupo } };
}

/** papel de filtro usado, dobrado, com o carvão à mostra */
export function papelUsado(): Peca {
  const grupo = new THREE.Group();
  const papel = new THREE.Mesh(geoPregas(3.4, 3.2, 20), new THREE.MeshStandardMaterial({ color: '#f1efe6', roughness: 0.95, side: THREE.DoubleSide, flatShading: true }));
  const po = new THREE.Mesh(new THREE.ConeGeometry(2.1, 2, 24).rotateX(Math.PI).translate(0, 1.5, 0), fosco('#1d2024', 0.95));
  const pires = new THREE.Mesh(caixaArred(8, 0.3, 8, 3.6, 0.08), fosco('#dfe5eb', 0.5));
  grupo.add(papel, po, pires);
  return { grupo, alvos: { 'res-papel': grupo } };
}
