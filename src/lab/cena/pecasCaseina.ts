// ============================================================
// pecasCaseina.ts — caixa de leite, conta-gotas que pinga e flocos dentro de um béquer. Formas genéricas, sem marca.
// Unidade: cm. Caixa com a base em y = 0; conta-gotas com a ponta em y = 0; flocos em coordenadas do béquer.
// ============================================================
import * as THREE from 'three';
import { fosco, liquidoMat, vidro } from './base';
import { telaDisplay } from './estufa';
import type { Peca } from './fabrica';

export function caixaLeite(d: { largura_cm: number; altura_cm: number }): Peca & { setTipo(t: 'desnatado' | 'integral'): void } {
  const L = d.largura_cm, H = d.altura_cm - 4;
  const grupo = new THREE.Group();
  const papel = fosco('#f7f8fa', 0.7);
  const corpo = new THREE.Mesh(new THREE.BoxGeometry(L, H, L).translate(0, H / 2, 0), papel);
  // topo em telhado, com a aba prensada em cima
  const s = new THREE.Shape([new THREE.Vector2(-L / 2, 0), new THREE.Vector2(L / 2, 0), new THREE.Vector2(0.12, 3), new THREE.Vector2(0.12, 4), new THREE.Vector2(-0.12, 4), new THREE.Vector2(-0.12, 3)]);
  const topo = new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: L, bevelEnabled: false }).translate(0, H, -L / 2).rotateY(Math.PI / 2), papel);
  let faixa = '#2f7bbf', texto = 'DESNATADO';
  const desenhar = (ctx: CanvasRenderingContext2D, w: number, h: number) => {
    ctx.fillStyle = '#f7f8fa'; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = faixa; ctx.fillRect(0, h * 0.3, w, h * 0.34);
    ctx.fillStyle = '#ffffff'; ctx.textAlign = 'center'; ctx.font = '700 62px sans-serif'; ctx.fillText('LEITE', w / 2, h * 0.45);
    ctx.font = '600 34px sans-serif'; ctx.fillText(texto, w / 2, h * 0.56);
    ctx.fillStyle = '#39434f'; ctx.font = '600 30px sans-serif'; ctx.fillText('1 L', w / 2, h * 0.86);
  };
  const tela = telaDisplay(256, 512, desenhar);
  const frente = new THREE.Mesh(new THREE.PlaneGeometry(L * 0.99, H * 0.99), new THREE.MeshStandardMaterial({ map: tela.tex, roughness: 0.7 }));
  frente.position.set(0, H / 2, L / 2 + 0.02);
  grupo.add(corpo, topo, frente);
  return {
    grupo, alvos: { leite: grupo },
    setTipo(t) {
      if (texto === t.toUpperCase()) return;
      faixa = t === 'integral' ? '#b3402e' : '#2f7bbf';
      texto = t.toUpperCase();
      tela.redesenhar(desenhar);
    },
  };
}

/** conta-gotas de vidro com bulbo; `setFluxo` escolhe entre nada, gotas e fio até a superfície, `queda` cm abaixo */
export function contaGotas(): Peca & { setFluxo(modo: 'fio' | 'gotas' | null, queda: number): void } {
  const grupo = new THREE.Group();
  const p = ([[0.08, 0], [0.12, 0], [0.34, 2.4], [0.34, 9], [0.26, 9], [0.26, 2.5]] as [number, number][]).map(([x, y]) => new THREE.Vector2(x, y));
  const tubo = vidro(new THREE.LatheGeometry(p, 24), { opacity: 0.35 });
  const liq = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.1, 5, 16).translate(0, 2.8, 0), liquidoMat('#cfe2f0', 0.8));
  const bulbo = new THREE.Mesh(new THREE.CapsuleGeometry(0.62, 2, 8, 18).translate(0, 10.2, 0), fosco('#8e3b2f', 0.6));
  const mat = new THREE.MeshBasicMaterial({ color: '#8fc0e6' });
  const gotas = Array.from({ length: 3 }, () => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.19, 12, 10), mat); grupo.add(m); return m; });
  const fio = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.07, 1, 10).translate(0, -0.5, 0), mat);
  grupo.add(tubo, liq, bulbo, fio);
  let modo: 'fio' | 'gotas' | null = null, queda = 5, t = 0;
  return {
    grupo, alvos: {},
    setFluxo(m, q) { modo = m; queda = q; grupo.visible = m !== null; },
    atualizar(dt) {
      t += dt;
      fio.visible = modo === 'fio';
      fio.scale.y = queda;
      gotas.forEach((g, i) => { const f = (t * 1.6 + i / 3) % 1; g.visible = modo === 'gotas'; g.position.y = -f * f * queda; });
      bulbo.scale.set(1 - (modo ? 0.08 * Math.abs(Math.sin(t * 5)) : 0), 1, 1);
    },
  };
}

/** flocos no béquer: crescem com a fração sólida, giram com a agitação e assentam quando ela para */
export function flocos(R: number, fundo: number, cor = '#fff3cf', repouso = 0.5): Peca & { set(fracao: number, altura: number, agitando: boolean): void; setCor(hex: string): void } {
  const N = 170;
  const grupo = new THREE.Group();
  const mat = fosco(cor, 0.95);
  const mesh = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.3, 1), mat, N);
  mesh.renderOrder = 4;
  mesh.count = 0;
  grupo.add(mesh);
  grupo.position.y = fundo;
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), p = new THREE.Vector3(), s = new THREE.Vector3();
  let visto = '', alt = 3, agita = false, espalha = 1;
  return {
    grupo, alvos: {},
    set(fr, altura, agitando) {
      alt = altura; agita = agitando;
      const chave = fr.toFixed(2);
      if (chave === visto) return;
      visto = chave;
      const n = fr < 0.03 ? 0 : Math.round(N * Math.min(1, 0.25 + fr));
      for (let i = 0; i < n; i++) {
        const a = i * 2.39996, r = Math.sqrt((i * 0.7548) % 1) * (R - 0.45), k = (0.35 + 1.15 * fr) * (0.6 + 0.7 * ((i * 0.37) % 1));
        q.setFromEuler(new THREE.Euler(i, i * 1.7, 0));
        mesh.setMatrixAt(i, m.compose(p.set(Math.cos(a) * r, 0.06 + 0.9 * ((i * 0.61803) % 1), Math.sin(a) * r), q, s.set(k * 1.2, k * 0.35, k)));
      }
      mesh.count = n;
      mesh.instanceMatrix.needsUpdate = true;
    },
    setCor(hex) { mat.color.set(hex); },
    atualizar(dt) {
      espalha += ((agita ? 1 : repouso) - espalha) * Math.min(1, dt * 1.2);
      grupo.scale.y = Math.max(0.3, alt * espalha);
      if (agita) grupo.rotation.y += dt * 1.6;
    },
  };
}
