// ============================================================
// pecasChama.ts — peças 3D novas para a bancada Teste de chama e espectros de linhas:
// bico de Bunsen com anel de ar girável, alça de níquel-cromo, espectroscópio de mão e vidro azul de cobalto.
// Unidade: cm. Base em y = 0.
// ============================================================
import * as THREE from 'three';
import { fosco, metal } from './base';

function limpar(grupo: THREE.Object3D) {
  grupo.traverse((o) => {
    const m = o as THREE.Mesh;
    m.geometry?.dispose?.();
    if (Array.isArray(m.material)) m.material.forEach((mat) => mat.dispose());
    else m.material?.dispose?.();
  });
}

export function bicoDeBunsen() {
  const grupo = new THREE.Group();
  const base = new THREE.Mesh(new THREE.CylinderGeometry(3.4, 4.4, 1.2, 24), metal('#475569', 0.45));
  base.position.y = 0.6;
  grupo.add(base);

  const coluna = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 1.05, 13.5, 20), metal('#94a3b8', 0.25));
  coluna.position.y = 7.8;
  grupo.add(coluna);

  // Entrada de gás lateral com registro
  const entrada = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 4.2, 12).rotateZ(Math.PI / 2), metal('#b45309', 0.35));
  entrada.position.set(-2.4, 2.2, 0);
  grupo.add(entrada);
  const registro = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.45, 0.55), fosco('#dc2626', 0.4));
  registro.position.set(-3.2, 2.8, 0);
  grupo.add(registro);

  // Anel de ar girável na base do tubo
  const anel = new THREE.Group();
  anel.position.y = 3.2;
  const colar = new THREE.Mesh(new THREE.CylinderGeometry(1.18, 1.18, 2.1, 20), metal('#64748b', 0.3));
  anel.add(colar);
  const janela = new THREE.Mesh(new THREE.BoxGeometry(0.9, 1.1, 2.45), fosco('#0f172a', 0.8));
  anel.add(janela);
  grupo.add(anel);

  // Chama 3D (cone externo colorido + cone interno azul-claro)
  const chama = new THREE.Group();
  chama.position.y = 14.6;
  const matExt = new THREE.MeshBasicMaterial({ color: '#3b82f6', transparent: true, opacity: 0.82, depthWrite: false });
  const ext = new THREE.Mesh(new THREE.ConeGeometry(1.45, 8.8, 20), matExt);
  ext.position.y = 4.2;
  const matInt = new THREE.MeshBasicMaterial({ color: '#93c5fd', transparent: true, opacity: 0.9, depthWrite: false });
  const intr = new THREE.Mesh(new THREE.ConeGeometry(0.75, 4.2, 16), matInt);
  intr.position.y = 2.0;
  const luz = new THREE.PointLight('#60a5fa', 0, 42);
  luz.position.set(0, 5, 0);
  chama.add(ext, intr, luz);
  chama.visible = false;
  grupo.add(chama);

  let tempo = 0;
  function setChama(ligada: boolean, corHex: string, ar: number) {
    chama.visible = ligada;
    if (!ligada) { luz.intensity = 0; return; }
    matExt.color.set(corHex);
    matInt.color.set(ar >= 0.7 ? '#bae6fd' : '#fde68a');
    luz.color.set(corHex);
    luz.intensity = ar >= 0.7 ? 1.4 : 2.1;
  }

  function setAr(ar: number) {
    anel.rotation.y = ar * Math.PI * 0.5;
    janela.scale.x = 0.25 + 0.75 * ar;
  }

  function animar(dt: number, ligada: boolean) {
    if (!ligada) return;
    tempo += dt;
    const osc = 1 + Math.sin(tempo * 17) * 0.045 + Math.cos(tempo * 29) * 0.025;
    ext.scale.set(1 + (osc - 1) * 0.5, osc, 1 + (osc - 1) * 0.5);
    intr.scale.set(1, 0.96 + Math.sin(tempo * 23) * 0.04, 1);
  }

  return {
    grupo,
    alvos: { bunsen: grupo, 'bunsen-ar': anel, chama },
    setChama,
    setAr,
    animar,
    destruir: () => limpar(grupo),
  };
}

export function alcaNiquelCromo() {
  const grupo = new THREE.Group();
  const cabo = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.36, 10, 12).rotateZ(Math.PI / 2), fosco('#1e293b', 0.55));
  cabo.position.x = -5;
  const haste = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 9, 10).rotateZ(Math.PI / 2), metal('#cbd5e1', 0.2));
  haste.position.x = 4.5;
  const argola = new THREE.Mesh(new THREE.TorusGeometry(0.45, 0.07, 8, 18), metal('#e2e8f0', 0.2));
  argola.position.x = 9.4;
  const gotaMat = new THREE.MeshStandardMaterial({ color: '#e2e8f0', transparent: true, opacity: 0.85, roughness: 0.2 });
  const gota = new THREE.Mesh(new THREE.SphereGeometry(0.32, 12, 12), gotaMat);
  gota.position.x = 9.4;
  gota.visible = false;
  grupo.add(cabo, haste, argola, gota);

  function setGota(visivel: boolean, cor = '#e2e8f0') {
    gota.visible = visivel;
    gotaMat.color.set(cor);
  }

  return {
    grupo,
    alvos: { alca: grupo },
    setGota,
    destruir: () => limpar(grupo),
  };
}

export function espectroscopioDeMao() {
  const grupo = new THREE.Group();
  const corpo = new THREE.Mesh(new THREE.BoxGeometry(13, 2.6, 2.6), fosco('#1e293b', 0.5));
  corpo.position.y = 2.0;
  const suporte = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.5, 2.2, 12), metal('#64748b', 0.35));
  suporte.position.y = 0.8;
  const base = new THREE.Mesh(new THREE.CylinderGeometry(2.2, 2.5, 0.6, 16), metal('#334155', 0.45));
  base.position.y = 0.3;
  const fenda = new THREE.Mesh(new THREE.BoxGeometry(0.25, 1.5, 0.18), fosco('#f8fafc', 0.2));
  fenda.position.set(-6.55, 2.0, 0);
  const ocular = new THREE.Mesh(new THREE.CylinderGeometry(0.8, 0.95, 2.2, 16).rotateZ(Math.PI / 2), metal('#475569', 0.3));
  ocular.position.set(7.4, 2.0, 0);
  grupo.add(base, suporte, corpo, fenda, ocular);

  return {
    grupo,
    alvos: { espectroscopio: grupo },
    destruir: () => limpar(grupo),
  };
}

export function vidroAzulCobalto() {
  const grupo = new THREE.Group();
  const base = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.7, 5.2), metal('#334155', 0.45));
  base.position.y = 0.35;
  const placa = new THREE.Mesh(
    new THREE.BoxGeometry(0.35, 8.5, 6.2),
    new THREE.MeshPhysicalMaterial({ color: '#1d4ed8', transparent: true, opacity: 0.55, roughness: 0.12 }),
  );
  placa.position.y = 4.95;
  const moldura = new THREE.Mesh(new THREE.BoxGeometry(0.42, 8.9, 0.4), fosco('#1e293b', 0.5));
  moldura.position.set(0, 4.95, 3.25);
  const moldura2 = moldura.clone();
  moldura2.position.z = -3.25;
  grupo.add(base, placa, moldura, moldura2);

  return {
    grupo,
    alvos: { cobalto: grupo },
    destruir: () => limpar(grupo),
  };
}
