// ============================================================
// pecasBradford.ts — peças pequenas da pipetagem: caixa de ponteiras, par de microtubos (diluições) e cronômetro.
// Formas genéricas, em escala aproximada. Unidade: cm; base em y = 0; frente = +z.
// ============================================================
import * as THREE from 'three';
import { caixaArred, canvasTex, fosco, liquidoMat, vidro } from './base';
import type { Peca } from './fabrica';

/** Caixa aberta com 8 × 5 ponteiras amarelas (as de até 200 µL). */
export function caixaPonteiras([L, H, P]: number[]): Peca {
  const grupo = new THREE.Group();
  const corpo = new THREE.Mesh(caixaArred(L, H * 0.8, P, 0.5, 0.15), fosco('#5f7f9e', 0.5));
  const placa = new THREE.Mesh(caixaArred(L - 0.8, 0.3, P - 0.8, 0.3, 0.05), fosco('#e8ecf1', 0.6));
  placa.position.y = H * 0.8;
  const tampa = new THREE.Mesh(caixaArred(L, P, 0.5, 0.4, 0.1), new THREE.MeshStandardMaterial({ color: '#cfe0ee', transparent: true, opacity: 0.45, roughness: 0.3 }));
  tampa.position.set(0, H * 0.8, -P / 2 - 0.4);
  tampa.rotation.x = -0.25;
  const geo = new THREE.CylinderGeometry(0.34, 0.27, 1.1, 14);
  const pontas = new THREE.InstancedMesh(geo, fosco('#e2b93b', 0.45), 40);
  const m = new THREE.Matrix4();
  for (let i = 0; i < 40; i++) pontas.setMatrixAt(i, m.makeTranslation(-3.5 + (i % 8) * 1, H * 0.8 + 0.75, -2.2 + Math.floor(i / 8) * 1.1));
  grupo.add(corpo, placa, tampa, pontas);
  return { grupo, alvos: { ponteiras: grupo } };
}

/** Suporte com dois microtubos: BSA 0,5 mg/mL (tampa azul) e amostra diluída (tampa verde). */
export function microtubos(): Peca & { setCheios(c: [boolean, boolean]): void } {
  const grupo = new THREE.Group();
  grupo.add(new THREE.Mesh(caixaArred(8, 2.4, 4, 0.5, 0.15), fosco('#dfe4ea', 0.55)));
  const perfil = ([[0.001, 0], [0.2, 0.05], [0.55, 1.7], [0.58, 3.8], [0.5, 3.8], [0.47, 1.75], [0.001, 0.12]] as [number, number][]).map(([x, y]) => new THREE.Vector2(x, y));
  const liquidos = ['#2f7bbf', '#3a9b6c'].map((cor, k) => {
    const g = new THREE.Group();
    const liq = new THREE.Mesh(new THREE.CylinderGeometry(0.47, 0.42, 1.1, 18), liquidoMat('#ece4c4', 0.75));
    liq.position.y = 2.2;
    const aro = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.12, 8, 24).rotateX(Math.PI / 2), fosco(cor, 0.5));
    aro.position.y = 3.75;
    g.add(vidro(new THREE.LatheGeometry(perfil, 24), { opacity: 0.3 }), liq, aro);
    g.position.set(k ? 1.8 : -1.8, 1.5, 0);
    grupo.add(g);
    return liq;
  });
  return { grupo, alvos: { tubos: grupo }, setCheios: (c) => liquidos.forEach((l, k) => (l.visible = c[k])) };
}

/** Cronômetro de mesa, com o mostrador em minutos. */
export function cronometro([L, H, P]: number[]): Peca & { setMinutos(m: number | null): void; setTexto(t: string): void } {
  const grupo = new THREE.Group();
  const corpo = new THREE.Mesh(caixaArred(L, H, P, 0.7, 0.2), fosco('#f1f3f6', 0.45));
  const t = canvasTex(256, 128, () => {});
  const tela = new THREE.Mesh(new THREE.PlaneGeometry(L - 1.4, (L - 1.4) / 2), new THREE.MeshBasicMaterial({ map: t.tex, toneMapped: false }));
  tela.position.set(0, H * 0.58, P / 2 + 0.26);
  grupo.add(corpo, tela);
  ['#2f7bbf', '#7f8a97'].forEach((c, i) => {
    const b = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.4, 18).rotateX(Math.PI / 2), fosco(c, 0.5));
    b.position.set(i ? 1.4 : -1.4, 0.95, P / 2 + 0.3);
    grupo.add(b);
  });
  grupo.rotation.x = -0.14;
  let visto = '';
  const setTexto = (texto: string) => {
    if (texto === visto) return;
    visto = texto;
    const c = t.ctx;
    c.fillStyle = '#c9d6c4'; c.fillRect(0, 0, 256, 128);
    c.fillStyle = '#1c241d'; c.font = '700 76px monospace'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText(texto, 128, 68);
    t.tex.needsUpdate = true;
  };
  const setMinutos = (m: number | null) => setTexto(m === null ? '--:--' : `${String(m).padStart(2, '0')}:00`);
  setMinutos(null);
  return { grupo, alvos: { cronometro: grupo }, setMinutos, setTexto };
}
