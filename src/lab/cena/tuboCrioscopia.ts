// ============================================================
// tuboCrioscopia.ts — tubo de ensaio com rolha, agitador de arame, líquido, sólido que cresce da parede e pó grudado;
// e a camisa: tubo maior que segura ar em volta, para o frio chegar devagar.
// Formas genéricas. Unidade: cm; base em y = 0; frente = +z.
// ============================================================
import * as THREE from 'three';
import { fosco, liquidoMat, metal, vidro } from './base';
import type { Peca } from './fabrica';

export interface DadosTubo { diametro_cm: number; altura_cm: number }

/** perfil de tubo de fundo redondo */
function perfilTubo(R: number, H: number, e: number) {
  const p: THREE.Vector2[] = [];
  for (let k = 0; k <= 10; k++) { const a = (k / 10) * (Math.PI / 2); p.push(new THREE.Vector2(Math.max(0.001, R * Math.sin(a)), R - R * Math.cos(a))); }
  p.push(new THREE.Vector2(R, H), new THREE.Vector2(R + 0.12, H + 0.05), new THREE.Vector2(R - e, H));
  for (let k = 10; k >= 0; k--) { const a = (k / 10) * (Math.PI / 2); p.push(new THREE.Vector2(Math.max(0.001, (R - e) * Math.sin(a)), R - (R - e) * Math.cos(a))); }
  return p;
}
/** corpo cheio de fundo redondo, de raio r e altura h (a partir de y = 0) */
function cheio(r: number, h: number) {
  const p: THREE.Vector2[] = [];
  for (let k = 0; k <= 10; k++) { const a = (k / 10) * (Math.PI / 2); p.push(new THREE.Vector2(Math.max(0.001, r * Math.sin(a)), r - r * Math.cos(a))); }
  p.push(new THREE.Vector2(r, h), new THREE.Vector2(0.001, h));
  return new THREE.LatheGeometry(p, 32);
}

export function camisaDeAr(d: DadosTubo): Peca {
  const grupo = new THREE.Group();
  grupo.add(vidro(new THREE.LatheGeometry(perfilTubo(d.diametro_cm / 2, d.altura_cm, 0.14), 40), { opacity: 0.12 }));
  return { grupo, alvos: { camisa: grupo } };
}

export type TuboCrioscopia = Peca & {
  setVolume(mL: number): void;
  /** fração do solvente já sólida */
  setSolido(f: number): void;
  setParede(suja: boolean): void;
  /** sem rolha e sem agitador, para despejar */
  setAberto(sim: boolean): void;
  /** sobe o arame `k` cm */
  agitar(k: number): void;
  /** altura da boca */
  topo: number;
};
export function tuboCrioscopia(d: DadosTubo): TuboCrioscopia {
  const R = d.diametro_cm / 2, H = d.altura_cm, e = 0.12, r = R - e - 0.02;
  const grupo = new THREE.Group();
  grupo.add(vidro(new THREE.LatheGeometry(perfilTubo(R, H, e), 40), { opacity: 0.14 }));
  const area = Math.PI * r * r;

  const matLiq = liquidoMat('#9fcdee', 0.72), matSol = new THREE.MeshPhysicalMaterial({ color: '#f7fbff', roughness: 0.55, transparent: true, opacity: 0, clearcoat: 0.4 });
  const liq = new THREE.Mesh(cheio(r, 1), matLiq), sol = new THREE.Mesh(cheio(r, 1), matSol);
  liq.renderOrder = 3; sol.renderOrder = 3;
  liq.position.y = sol.position.y = e;
  grupo.add(liq, sol);
  // cristais: agulhas curtas presas à parede, cada vez mais fundas
  const agulhas = new THREE.InstancedMesh(new THREE.ConeGeometry(0.16, 1, 6).rotateX(Math.PI / 2).translate(0, 0, -0.5), new THREE.MeshPhysicalMaterial({ color: '#ffffff', roughness: 0.3, transparent: true, opacity: 0.9, clearcoat: 0.8 }), 70);
  agulhas.visible = false;
  grupo.add(agulhas);

  // pó seco na parede, acima do líquido
  const po = new THREE.InstancedMesh(new THREE.SphereGeometry(0.09, 7, 5), fosco('#ffffff', 0.9), 46);
  const m = new THREE.Matrix4();
  for (let i = 0; i < 46; i++) {
    const a = (i * 2.399) % (Math.PI * 2), y = 7.2 + ((i * 7.31) % 4.4);
    po.setMatrixAt(i, m.makeTranslation(Math.cos(a) * (r - 0.06), y, Math.sin(a) * (r - 0.06)));
  }
  po.visible = false;
  grupo.add(po);

  // rolha com rasgo para a sonda e o arame
  const forma = new THREE.Shape();
  forma.absarc(0, 0, R - 0.05, Math.PI / 2 + 0.2, Math.PI * 2.5 - 0.2, false);
  forma.lineTo(0.22, -0.22);
  forma.lineTo(-0.22, -0.22);
  const rolha = new THREE.Mesh(new THREE.ExtrudeGeometry(forma, { depth: 1.5, bevelEnabled: true, bevelSize: 0.1, bevelThickness: 0.1, bevelSegments: 2, curveSegments: 32 }).rotateX(-Math.PI / 2), fosco('#3d4650', 0.8));
  rolha.position.y = H - 0.6;
  grupo.add(rolha);

  // agitador: haste, anel em volta da sonda e alça
  const arame = metal('#b98a4a', 0.3), ag = new THREE.Group();
  const haste = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, H + 2.6, 8), arame);
  haste.position.set(0.72, (H + 2.6) / 2 + 1, 0);
  const anel = new THREE.Mesh(new THREE.TorusGeometry(0.72, 0.06, 8, 30).rotateX(Math.PI / 2), arame);
  anel.position.y = 1.05;
  const alca = new THREE.Mesh(new THREE.TorusGeometry(0.7, 0.1, 8, 24), arame);
  alca.position.set(1.4, H + 3.7, 0);
  const acerto = new THREE.Mesh(new THREE.SphereGeometry(1.5, 10, 8), new THREE.MeshBasicMaterial({ visible: false }));
  acerto.position.copy(alca.position);
  ag.add(haste, anel, alca, acerto);
  grupo.add(ag);

  let vol = 0, fs = 0;
  const altura = () => Math.max(0.05, vol / area + R / 3);
  function redesenhar() {
    const h = altura();
    for (const x of [liq, sol]) {
      x.visible = vol > 0.2;
      x.geometry.dispose();
      x.geometry = cheio(x === sol ? r + 0.005 : r, h);
    }
    sol.visible = vol > 0.2 && fs > 0.005;
    matSol.opacity = Math.min(0.88, fs * 2.6);
    agulhas.visible = sol.visible;
    if (!agulhas.visible) return;
    const o = new THREE.Object3D(), prof = Math.min(r - 0.25, 0.15 + fs * 1.9);
    for (let i = 0; i < 70; i++) {
      const a = (i * 2.399) % (Math.PI * 2), y = e + 0.5 + ((i * 3.77) % Math.max(0.4, h - 0.7));
      o.position.set(Math.cos(a) * r, y, Math.sin(a) * r);
      o.lookAt(0, y + 0.25 * Math.sin(i), 0);
      o.rotateY(Math.PI);
      o.scale.set(1, 1, prof * (0.6 + 0.4 * ((i * 0.37) % 1)));
      o.updateMatrix();
      agulhas.setMatrixAt(i, o.matrix);
    }
    agulhas.instanceMatrix.needsUpdate = true;
  }
  redesenhar();
  return {
    grupo,
    alvos: { tubo: grupo, agitador: ag },
    topo: H,
    setVolume(mL) { if (Math.abs(mL - vol) < 0.01) return; vol = mL; redesenhar(); },
    setSolido(f) { if (Math.abs(f - fs) < 0.004 && f !== 0) return; if (f === fs) return; fs = f; redesenhar(); },
    setAberto(sim) { rolha.visible = ag.visible = !sim; },
    setParede(suja) { po.visible = suja; },
    agitar: (k) => (ag.position.y = k),
  };
}
