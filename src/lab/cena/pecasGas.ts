// ============================================================
// pecasGas.ts — peças do volume molar: eudiômetro (tubo graduado fechado em cima), rolha com alça de cobre e fita,
// proveta alta de nivelar, fita de magnésio e estação de temperatura e pressão. Unidade: cm.
// O tubo é mais largo e mais curto que o real, para caber na cena; 1 mL continua sendo 1 cm³.
// ============================================================
import * as THREE from 'three';
import { canvasTex, caixaArred, fosco, liquidoMat, metal, vidro } from './base';

export const L_TUBO = 28, AGUA = '#8fc3ea', ACIDO = '#e0b84a';

/** Origem no fundo fechado; o tubo desce em −y (posição de uso, invertido). `area` em cm². */
export function eudiometro(area: number, cap: number) {
  const grupo = new THREE.Group(), r = Math.sqrt(area / Math.PI);
  grupo.add(vidro(new THREE.CylinderGeometry(r + 0.12, r + 0.12, L_TUBO, 36, 1, true).translate(0, -L_TUBO / 2, 0), { opacity: 0.18 }));
  grupo.add(vidro(new THREE.SphereGeometry(r + 0.12, 32, 12, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, 0.5, 1), { opacity: 0.2 }));
  for (let v = 1; v <= cap; v++) {
    const longo = v % 5 === 0, t = new THREE.Mesh(new THREE.TorusGeometry(r + 0.14, longo ? 0.032 : 0.017, 5, 22, longo ? 2.6 : 1.2).rotateX(Math.PI / 2), fosco('#1d2430'));
    t.position.y = -v / area; t.rotation.y = -0.5; grupo.add(t);
  }
  const col = (cor: string, op: number) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 1, 32).translate(0, -0.5, 0), liquidoMat(cor, op)); m.renderOrder = 3; m.visible = false; grupo.add(m); return m; };
  const linha = new THREE.Mesh(new THREE.TorusGeometry(r + 0.02, 0.1, 8, 36).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#0f4f94', depthTest: false, transparent: true })); linha.renderOrder = 6; linha.visible = false; grupo.add(linha);
  const agua = col('#3f8fd6', 0.72), acido = col(ACIDO, 0.6);
  const por = (m: THREE.Mesh, de: number, ate: number) => { m.visible = ate - de > 0.02; m.position.y = -de; m.scale.y = Math.max(0.01, ate - de); };
  // rolha furada, alça de cobre e fita
  const rolha = new THREE.Group(); rolha.position.y = -L_TUBO; rolha.visible = false; grupo.add(rolha);
  rolha.add(new THREE.Mesh(new THREE.CylinderGeometry(r, r + 0.25, 1.4, 28).translate(0, -0.2, 0), fosco('#3a3f47', 0.85)));
  const cobre = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[0.3, 0.4, 0], [0.35, 2, 0], [0, 3.1, 0], [-0.35, 2, 0], [-0.3, 0.4, 0]].map(([x, y, z]) => new THREE.Vector3(x, y, z))), 40, 0.06, 8), metal('#c8703f')); rolha.add(cobre);
  const helice = new THREE.CatmullRomCurve3(Array.from({ length: 40 }, (_, i) => new THREE.Vector3(Math.cos(i * 0.8) * 0.42, 1 + i * 0.045, Math.sin(i * 0.8) * 0.42)));
  const fita = new THREE.Mesh(new THREE.TubeGeometry(helice, 160, 0.07, 6), fosco('#e8ecf0', 0.3)); rolha.add(fita);
  const bolhas = Array.from({ length: 18 }, (_, i) => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.12 + (i % 3) * 0.05, 10, 8), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.9, depthTest: false, depthWrite: false })); m.renderOrder = 7; m.visible = false; grupo.add(m); return { m, f: i / 18, a: i * 2.1 }; });
  const presas = Array.from({ length: 7 }, (_, i) => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.19, 12, 10), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.95, depthTest: false, depthWrite: false })); m.renderOrder = 7; m.position.set(Math.cos(0.5 + i * 0.5) * r * 0.8, -L_TUBO + 3 + i * 0.55, Math.sin(0.5 + i * 0.5) * r * 0.8); m.visible = false; grupo.add(m); return m; });
  let gas = 0, ativo = 0;
  return {
    grupo, r, cobre,
    /**
     * enchimento a partir do fundo fechado: `acido` e `agua` em mL; `desce` 0–1 leva o ácido do fundo fechado até a boca.
     * Com gás, ele ocupa o topo e empurra o líquido.
     */
    setLiquidos(e: { gas: number; acido: number; cheio: boolean; desce: number }) {
      gas = e.gas / area; linha.visible = gas > 0.05; linha.position.y = -gas; const fundo = L_TUBO - 0.6, ha = e.acido / area;
      if (!e.acido && !e.cheio) { agua.visible = acido.visible = false; return; }
      por(agua, gas, e.cheio ? fundo : gas);
      const ini = gas + (fundo - ha - gas) * e.desce; por(acido, ini, Math.min(fundo, ini + ha));
      acido.scale.x = acido.scale.z = 1.01; (acido.material as THREE.MeshPhysicalMaterial).opacity = 0.6 * (1 - 0.55 * e.desce);
    },
    setRolha(on: boolean, resta: number) { rolha.visible = on; fita.visible = resta > 0.01; fita.scale.set(0.75 + 0.25 * resta, Math.max(0.05, resta), 0.75 + 0.25 * resta); },
    setBolhas(k: number, npresas: number) { ativo = k; presas.forEach((m, i) => (m.visible = i < npresas)); },
    atualizar(dt: number) {
      bolhas.forEach((b) => {
        b.m.visible = ativo > 0.03 && b.f * 18 < 18 * Math.min(1, ativo * 1.5) + 0.5; if (!b.m.visible && ativo <= 0.03) return;
        b.f = (b.f + dt * 0.55) % 1; b.m.position.set(Math.cos(b.a) * r * 0.55, -L_TUBO + 2 + (L_TUBO - 2 - gas) * b.f, Math.sin(b.a) * r * 0.55);
      });
    },
  };
}

/** proveta alta e larga, cheia até `nivel` cm */
export function provetaAlta(nivel: number, r = 2.6) {
  const g = new THREE.Group(), H = nivel + 3;
  g.add(vidro(new THREE.CylinderGeometry(r + 0.14, r + 0.14, H, 44, 1, true).translate(0, H / 2 + 0.9, 0), { opacity: 0.15 }));
  const pe = new THREE.Mesh(new THREE.CylinderGeometry(r * 1.6, r * 1.75, 0.9, 6), fosco('#3f7fc4', 0.4)); pe.position.y = 0.45; g.add(pe);
  const liq = new THREE.Mesh(new THREE.CylinderGeometry(r, r, nivel - 0.95, 44).translate(0, (nivel + 0.95) / 2, 0), liquidoMat(AGUA, 0.3)); liq.renderOrder = 2; g.add(liq);
  const linha = new THREE.Mesh(new THREE.TorusGeometry(r + 0.02, 0.05, 8, 44).rotateX(Math.PI / 2), fosco('#2f7bc4', 0.4)); linha.position.y = nivel; g.add(linha);
  return g;
}

/** fita de magnésio deitada numa placa; o comprimento é em cm (desenhada 2× maior) */
export function placaDaFita() {
  const grupo = new THREE.Group(), fita = new THREE.Group();
  const placa = new THREE.Mesh(caixaArred(15, 0.5, 7, 0.5, 0.1), fosco('#eef1f4', 0.7)); grupo.add(placa);
  for (let i = 0; i <= 12; i++) { const t = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.02, i % 2 ? 0.4 : 0.8), fosco('#39424f')); t.position.set(-6 + i, 0.53, 1.6); grupo.add(t); }
  const m = new THREE.Mesh(new THREE.BoxGeometry(1, 0.12, 0.9).translate(0.5, 0, 0), new THREE.MeshStandardMaterial({ color: '#6b6f74', roughness: 0.9, metalness: 0.1 })); fita.add(m);
  const lixa = new THREE.Mesh(new THREE.BoxGeometry(3, 0.5, 2), fosco('#8a5a35', 0.95)); lixa.position.set(4.8, 0.8, -2);
  grupo.add(lixa);
  const mat = m.material as THREE.MeshStandardMaterial;
  return {
    grupo, fita, lixa,
    setFita(cm: number, limpa: boolean) { m.scale.x = cm * 2; mat.color.set(limpa ? '#aebbc8' : '#4c4f54'); mat.roughness = limpa ? 0.25 : 0.9; mat.metalness = limpa ? 0.7 : 0.1; },
  };
}

/** estação de mesa com temperatura e pressão da sala */
export function estacaoTP() {
  const g = new THREE.Group();
  const corpo = new THREE.Mesh(caixaArred(13, 10, 4, 0.9, 0.3), fosco('#e6e9ee', 0.45)); g.add(corpo);
  let texto: [string, string] = ['', ''];
  const desenhar = (c: CanvasRenderingContext2D) => {
    c.fillStyle = '#17212b'; c.fillRect(0, 0, 520, 360); c.fillStyle = '#bfe8c8'; c.textAlign = 'center'; c.font = '700 96px monospace';
    c.fillText(texto[0], 260, 140); c.fillText(texto[1], 260, 290);
  };
  const tela = canvasTex(520, 360, desenhar);
  const lcd = new THREE.Mesh(new THREE.PlaneGeometry(11, 7.6), new THREE.MeshBasicMaterial({ map: tela.tex, toneMapped: false })); lcd.position.set(0, 5.1, 2.35); g.add(lcd);
  return { grupo: g, setLeitura(T: string, P: string) { if (texto[0] === T && texto[1] === P) return; texto = [T, P]; desenhar(tela.ctx); tela.tex.needsUpdate = true; } };
}
