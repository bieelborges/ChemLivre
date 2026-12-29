// ============================================================
// pecasFischer.ts — manta aquecedora, balão de fundo redondo, condensador com água, cabeça de destilação e proveta de ácido.
// Peças genéricas, sem marca. Unidade: cm; base em y = 0 (a do balão, no fundo da esfera).
// ============================================================
import * as THREE from 'three';
import { caixaArred, fosco, liquidoMat, metal, vidro } from './base';

const R = 3; // esfera de 100 mL
export const TOPO_BALAO = 11; // boca do balão, a partir do fundo
const azul = () => fosco('#3d7fb8', 0.55), borracha = () => fosco('#c9773a', 0.7);

/** altura do líquido na esfera de raio r para V mL (bisseção) */
export function alturaNaEsfera(V: number, r = R - 0.12): number {
  let a = 0, b = 2 * r;
  for (let i = 0; i < 30; i++) { const h = (a + b) / 2; if ((Math.PI * h * h * (3 * r - h)) / 3 < V) a = h; else b = h; }
  return (a + b) / 2;
}

export function manta() {
  const grupo = new THREE.Group();
  const corpo = new THREE.Mesh(caixaArred(13, 6.2, 13, 1.4, 0.4), fosco('#e6eaee', 0.5));
  const perfil = Array.from({ length: 14 }, (_, i) => { const t = (i / 13) * (Math.PI / 2); return new THREE.Vector2(Math.max(0.001, 3.25 * Math.sin(t)), 6.35 - 1.05 * Math.cos(t)); });
  const tecidoMat = fosco('#59616b', 0.95); tecidoMat.side = THREE.DoubleSide;
  const tecido = new THREE.Mesh(new THREE.LatheGeometry(perfil, 40), tecidoMat);
  const aro = new THREE.Mesh(new THREE.TorusGeometry(3.6, 0.42, 12, 48).rotateX(Math.PI / 2), fosco('#59616b', 0.95));
  aro.position.y = 6.4;
  const botao = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 0.95, 0.7, 24).rotateX(Math.PI / 2), fosco('#2a3038', 0.5));
  botao.position.set(-3, 2.8, 6.8);
  const risco = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.7, 0.1), fosco('#ffffff')); risco.position.set(0, 0.35, 0.36); botao.add(risco);
  const luz = new THREE.Mesh(new THREE.SphereGeometry(0.36, 16, 10), new THREE.MeshBasicMaterial({ color: '#5a2320' })); luz.position.set(2.6, 2.8, 6.6);
  grupo.add(corpo, tecido, aro, botao, luz);
  return {
    grupo,
    setLigada(on: boolean) {
      botao.rotation.z = on ? -1.9 : 0;
      (luz.material as THREE.MeshBasicMaterial).color.set(on ? '#ff5a3c' : '#5a2320');
      tecidoMat.emissive.set(on ? '#a83412' : '#000000'); tecidoMat.emissiveIntensity = on ? 0.75 : 0;
    },
  };
}

export function balaoRedondo() {
  const grupo = new THREE.Group();
  const perfil: THREE.Vector2[] = [];
  for (let i = 0; i <= 26; i++) { const t = (i / 26) * (Math.PI - 0.42); perfil.push(new THREE.Vector2(Math.max(0.001, R * Math.sin(t)), R - R * Math.cos(t))); }
  perfil.push(new THREE.Vector2(1.12, 6.6), new THREE.Vector2(1.12, TOPO_BALAO - 2.2), new THREE.Vector2(1.35, TOPO_BALAO - 2), new THREE.Vector2(1.42, TOPO_BALAO));
  grupo.add(vidro(new THREE.LatheGeometry(perfil, 48), { opacity: 0.14 }));
  const mat = liquidoMat('#e8d9a8', 0.62), liq = new THREE.Mesh(new THREE.BufferGeometry(), mat); liq.renderOrder = 3; grupo.add(liq);
  const pedras = Array.from({ length: 6 }, (_, i) => { const m = new THREE.Mesh(new THREE.DodecahedronGeometry(0.26 + (i % 3) * 0.05), fosco('#f1efe9', 0.9)); const a = i * 1.9, r = 0.35 + (i % 3) * 0.38; m.position.set(Math.cos(a) * r, 0.42 + r * 0.16, Math.sin(a) * r); grupo.add(m); return m; });
  const bolhas = Array.from({ length: 26 }, (_, i) => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.13 + (i % 4) * 0.05, 10, 8), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.75, depthWrite: false })); m.renderOrder = 7; m.userData = { f: (i * 0.37) % 1, a: i * 2.4, r: 0.3 + (i % 5) * 0.38 }; m.visible = false; grupo.add(m); return m; });
  let V = -1, h = 0, ferve = 0;
  return {
    grupo, topo: () => h,
    setVolume(mL: number) {
      if (Math.abs(mL - V) < 0.05) return;
      V = mL; h = mL > 0.1 ? alturaNaEsfera(mL) : 0;
      liq.visible = h > 0;
      if (!h) return;
      const r = R - 0.12, pts = [new THREE.Vector2(0.001, 0.12)];
      for (let i = 1; i <= 20; i++) { const y = (h * i) / 20; pts.push(new THREE.Vector2(Math.sqrt(Math.max(0, y * (2 * r - y))), y + 0.12)); }
      pts.push(new THREE.Vector2(0.001, h + 0.12));
      liq.geometry.dispose(); liq.geometry = new THREE.LatheGeometry(pts, 40);
    },
    setCor(c: string, op = 0.62) { mat.color.set(c); mat.opacity = op; },
    setPedras(on: boolean) { pedras.forEach((p) => (p.visible = on)); },
    setFervura(k: number) { ferve = k; if (!k) bolhas.forEach((b) => (b.visible = false)); },
    atualizar(dt: number) {
      if (!ferve || h < 0.3) return;
      for (const b of bolhas) {
        const u = b.userData; u.f = (u.f + dt * (0.9 + ferve)) % 1;
        const y = 0.4 + (h - 0.4) * u.f, raio = Math.min(u.r, Math.sqrt(Math.max(0.05, y * (2 * R - y))) - 0.3);
        b.position.set(Math.cos(u.a) * raio, y, Math.sin(u.a) * raio); b.visible = true;
      }
    },
  };
}

/** condensador reto: tubo interno, camisa e duas mangueiras. Eixo y; entrada de água embaixo. */
export function condensador(L = 20) {
  const grupo = new THREE.Group();
  const camisa = vidro(new THREE.CylinderGeometry(1.35, 1.35, L - 5, 32, 1, true).translate(0, L / 2, 0), { opacity: 0.13 });
  const tubo = vidro(new THREE.CylinderGeometry(0.62, 0.62, L, 24, 1, true).translate(0, L / 2, 0), { opacity: 0.2 });
  const aguaMat = liquidoMat('#5fb2ea', 0.42), agua = new THREE.Mesh(new THREE.CylinderGeometry(1.24, 1.24, 1, 32, 1, true).translate(0, 0.5, 0), aguaMat);
  agua.renderOrder = 3; agua.position.y = 2.6;
  grupo.add(tubo, camisa, agua);
  for (const y of [2.7, L - 2.7]) { const a = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 1.4, 0.35, 32), new THREE.MeshPhysicalMaterial({ color: '#dfe9f2', transparent: true, opacity: 0.45 })); a.position.y = y; grupo.add(a); }
  const bico = (y: number) => { const b = vidro(new THREE.CylinderGeometry(0.34, 0.34, 1.7, 14).rotateZ(Math.PI / 2), { opacity: 0.3 }); b.position.set(-2, y, 0); grupo.add(b); };
  bico(4); bico(L - 4);
  const gotas = Array.from({ length: 7 }, (_, i) => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.17, 10, 8), new THREE.MeshBasicMaterial({ color: '#e9c55c', depthTest: false, transparent: true, opacity: 0.95 })); m.renderOrder = 8; m.userData.f = i / 7; m.visible = false; grupo.add(m); return m; });
  const vapor = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 1, 20).translate(0, 0.5, 0), new THREE.MeshBasicMaterial({ color: '#f6f1df', transparent: true, opacity: 0.5, depthWrite: false })); vapor.renderOrder = 6; vapor.visible = false; grupo.add(vapor);
  let nivel = 0, alvo = 0, corre = 0, altoVapor = 0;
  return {
    grupo, entrada: new THREE.Vector3(-2.8, 4, 0), saida: new THREE.Vector3(-2.8, L - 4, 0),
    setAgua(on: boolean) { alvo = on ? 1 : 0; },
    /** 0 parado; 1 gotas descendo. `vazando`: sem água, o vapor atravessa o tubo inteiro */
    setGotas(k: number, vazando = false) { corre = vazando ? 0 : k; altoVapor = k ? (vazando ? L + 3 : L * 0.38) : 0; vapor.visible = altoVapor > 0; vapor.scale.y = Math.max(0.01, altoVapor); if (!corre) gotas.forEach((g) => (g.visible = false)); },
    atualizar(dt: number) {
      nivel += (alvo - nivel) * Math.min(1, dt * 2.2);
      agua.visible = nivel > 0.02; agua.scale.y = Math.max(0.01, nivel * (L - 5.2));
      if (corre) for (const g of gotas) { g.userData.f = (g.userData.f + dt * 0.7) % 1; g.position.set(0.45, L * 0.55 * (1 - g.userData.f), 0); g.visible = true; }
    },
  };
}

/** mangueira entre dois pontos, com barriga */
export function mangueira(a: THREE.Vector3, b: THREE.Vector3, barriga = 6) {
  const m = a.clone().lerp(b, 0.5); m.y = Math.min(a.y, b.y) - barriga * 0.4; m.x -= barriga * 0.6; m.y = Math.max(0.6, m.y);
  return new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([a, a.clone().add(new THREE.Vector3(-1.6, -0.4, 0)), m, b]), 40, 0.42, 10), borracha());
}

/** cabeça de destilação (encaixa na boca do balão) com termômetro digital; o braço sai para +x em y = 7 */
export function cabecaDestilacao() {
  const grupo = new THREE.Group();
  grupo.add(vidro(new THREE.CylinderGeometry(0.85, 0.95, 10, 24, 1, true).translate(0, 5, 0), { opacity: 0.18 }));
  const braco = vidro(new THREE.CylinderGeometry(0.62, 0.62, 3.4, 20, 1, true).rotateZ(Math.PI / 2 - 0.34), { opacity: 0.2 }); braco.position.set(2.2, 6.6, 0); grupo.add(braco);
  const rolha = new THREE.Mesh(new THREE.CylinderGeometry(1.05, 0.9, 1.2, 20), azul()); rolha.position.y = 10.3; grupo.add(rolha);
  const haste = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 9, 12), metal('#c4cad2', 0.25)); haste.position.y = 11.3; grupo.add(haste); // a ponta fica na altura do braço
  const caixa = new THREE.Mesh(caixaArred(3.2, 2.4, 1.4, 0.4, 0.15), fosco('#f1f4f7', 0.5)); caixa.position.y = 15.6; grupo.add(caixa);
  return { grupo, SAIDA: new THREE.Vector3(3.8, 6.05, 0), INCLINA: 0.34 };
}

export function suporteGarra(altura: number, yGarra: number, alcance = 9) {
  const g = new THREE.Group(), pintura = fosco('#3b4048', 0.45, 0.2), aco = metal('#c4cad2', 0.25);
  const base = new THREE.Mesh(caixaArred(14, 1.2, 10, 1, 0.3), pintura); base.position.set(0, 0, -alcance - 3);
  const haste = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, altura, 18), aco); haste.position.set(0, altura / 2, -alcance);
  const braco = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, alcance - 1.2, 12).rotateX(Math.PI / 2), aco); braco.position.set(0, yGarra, -alcance / 2 - 0.6);
  const garra = new THREE.Mesh(new THREE.TorusGeometry(1.75, 0.28, 10, 30, Math.PI * 1.5).rotateX(Math.PI / 2), pintura); garra.position.y = yGarra;
  g.add(base, haste, braco, garra);
  return g;
}

/** proveta de 50 mL com nível que se arrasta */
export function provetaAcido() {
  const grupo = new THREE.Group(), H = 17, r = 1.15;
  grupo.add(vidro(new THREE.CylinderGeometry(r + 0.1, r + 0.1, H, 32, 1, true).translate(0, H / 2 + 0.8, 0), { opacity: 0.16 }));
  const pe = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 2.9, 0.8, 6), azul()); pe.position.y = 0.4; grupo.add(pe);
  const liq = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 1, 30).translate(0, 0.5, 0), liquidoMat('#8fc3ea', 0.65)); liq.position.y = 0.85; liq.renderOrder = 3; grupo.add(liq);
  for (let v = 5; v <= 35; v += 5) { const t = new THREE.Mesh(new THREE.TorusGeometry(r + 0.13, 0.035, 6, 24, v % 10 ? 1.2 : 2.4).rotateX(Math.PI / 2), fosco('#1d2430')); t.position.y = 0.85 + v * 0.42; t.rotation.y = -0.6; grupo.add(t); }
  return { grupo, setVolume(mL: number) { liq.visible = mL > 0.2; liq.scale.y = Math.max(0.01, mL * 0.42); } };
}
