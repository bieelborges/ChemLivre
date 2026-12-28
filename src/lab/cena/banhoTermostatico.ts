// ============================================================
// banhoTermostatico.ts — banho-maria de bancada com controlador digital: cuba de aço com janela de acrílico na frente,
// grade onde os béqueres se apoiam e cabeçote com visor, botão giratório, resistência e hélice.
// Forma genérica, em escala aproximada. Unidade: cm; base em y = 0; frente = +z.
// ============================================================
import * as THREE from 'three';
import { canvasTex, caixaArred, fosco, liquidoMat, metal, vidro } from './base';
import type { Peca } from './fabrica';

export type BanhoTermostatico = Peca & {
  /** altura da grade onde o béquer se apoia */
  yGrade: number;
  /** marcado no botão e lido na solução (null = sem béquer); `faixa` são os limites do botão */
  setLeitura(marcado: number, solucao: number | null, faixa: [number, number]): void;
  girarHelice(dt: number): void;
};

export function banhoTermostatico(d: { largura_cm: number; profundidade_cm: number; altura_cm: number }): BanhoTermostatico {
  const { largura_cm: L, profundidade_cm: P, altura_cm: H } = d, e = 0.6;
  const grupo = new THREE.Group();
  const aco = metal('#c3cad2', 0.35);
  // ---- cuba: fundo, costas e lados de aço; frente transparente, para ver os béqueres ----
  const cuba = new THREE.Group();
  const placa = (w: number, h: number, p: number, x: number, y: number, z: number) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, p), aco);
    m.position.set(x, y, z);
    cuba.add(m);
  };
  placa(L, 1.6, P, 0, 0.8, 0);
  placa(L, H - 1.6, e, 0, (H + 1.6) / 2, -P / 2 + e / 2);
  for (const s of [-1, 1]) placa(e, H - 1.6, P, s * (L / 2 - e / 2), (H + 1.6) / 2, 0);
  placa(L, 0.9, e, 0, H - 0.45, P / 2 - e / 2);
  const janela = vidro(new THREE.BoxGeometry(L - 2 * e, H - 2.5, 0.3), { opacity: 0.04, fresnel: 0.35 });
  janela.position.set(0, (H - 2.5) / 2 + 1.6, P / 2 - e / 2);
  // fora do alvo tocável: a janela fica na frente e não pode roubar o toque dos béqueres
  grupo.add(cuba, janela);

  // ---- água até logo acima do líquido dos béqueres, e a grade ----
  const yGrade = 6.6, nivel = H - 3.6;
  const agua = new THREE.Mesh(new THREE.BoxGeometry(L - 2 * e - 0.1, nivel - 1.6, P - 2 * e - 0.1), liquidoMat('#bfe0f2', 0.1));
  agua.position.y = 1.6 + (nivel - 1.6) / 2;
  agua.renderOrder = 2;
  // sem gravar profundidade: senão a água do banho esconde o que está dentro dos béqueres
  (agua.material as THREE.Material).depthWrite = false;
  grupo.add(agua);
  const fio = metal('#9aa4af', 0.3);
  const grade = new THREE.Group();
  for (let i = 0; i <= 12; i++) {
    const v = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, P - 3, 8).rotateX(Math.PI / 2), fio);
    v.position.set(-9 + i * 2, yGrade - 0.12, 0);
    grade.add(v);
  }
  for (const z of [-P / 2 + 2, P / 2 - 2]) {
    const v = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 25, 8).rotateZ(Math.PI / 2), fio);
    v.position.set(3, yGrade - 0.3, z);
    grade.add(v);
    for (const x of [-9, 15]) {
      const pe = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, yGrade - 1.8, 8), fio);
      pe.position.set(x, 1.6 + (yGrade - 1.8) / 2, z);
      grade.add(pe);
    }
  }
  grupo.add(grade);

  // ---- cabeçote preso na parede esquerda: visor, botão, resistência e hélice dentro da água ----
  const cab = new THREE.Group();
  const W = 11, A = 13;
  cab.add(new THREE.Mesh(caixaArred(W, A, 8, 1, 0.3), fosco('#2f3843', 0.5)));
  const t = canvasTex(320, 200, () => {});
  const visor = new THREE.Mesh(new THREE.PlaneGeometry(9, 5.6), new THREE.MeshBasicMaterial({ map: t.tex, toneMapped: false }));
  visor.position.set(0, 9.2, 4.32);
  cab.add(visor);
  const botao = new THREE.Group();
  botao.add(new THREE.Mesh(new THREE.CylinderGeometry(1.9, 2.1, 1.4, 36).rotateX(Math.PI / 2), fosco('#d9dfe6', 0.4)));
  const traco = new THREE.Mesh(new THREE.BoxGeometry(0.3, 1.3, 0.2), fosco('#c2571a', 0.5));
  traco.position.set(0, 1.05, 0.75);
  botao.add(traco);
  botao.position.set(0, 3.3, 4.9);
  cab.add(botao);
  cab.position.set(-L / 2 + W / 2 - 1, H, -P / 2 + 5);
  grupo.add(cab);
  const serp = new THREE.Mesh(new THREE.TorusGeometry(1.5, 0.22, 10, 36).rotateX(Math.PI / 2), metal('#a9683f', 0.35));
  serp.position.set(-L / 2 + 3.4, 4.4, -P / 2 + 5);
  const serp2 = serp.clone();
  serp2.position.y = 5.4;
  const eixo = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, H - 3, 10), fio);
  eixo.position.set(-L / 2 + 7, 3 + (H - 3) / 2, -P / 2 + 5);
  const helice = new THREE.Group();
  for (let i = 0; i < 3; i++) {
    const pa = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.12, 0.55).translate(0.7, 0, 0), fio);
    pa.rotation.set(0.4, (i * 2 * Math.PI) / 3, 0);
    helice.add(pa);
  }
  helice.position.set(-L / 2 + 7, 3.2, -P / 2 + 5);
  grupo.add(serp, serp2, eixo, helice);

  let visto = '';
  return {
    grupo,
    alvos: { banho: cuba, controlador: cab },
    yGrade,
    setLeitura(marcado, solucao, [min, max]) {
      botao.rotation.z = -(((marcado - min) / (max - min)) * 4.4 - 2.2);
      const s = solucao === null ? '--,-' : solucao.toFixed(1).replace('.', ',');
      const pronto = solucao !== null && Math.abs(solucao - marcado) < 0.2;
      const chave = `${marcado}|${s}|${pronto}`;
      if (chave === visto) return;
      visto = chave;
      const c = t.ctx;
      c.fillStyle = '#10181f'; c.fillRect(0, 0, 320, 200);
      c.textBaseline = 'middle'; c.textAlign = 'left';
      c.fillStyle = '#9fb3c4'; c.font = '600 26px sans-serif';
      c.fillText('banho', 18, 34); c.fillText('solução', 18, 128);
      c.textAlign = 'right';
      c.fillStyle = '#ffb35c'; c.font = '700 66px monospace'; c.fillText(`${marcado},0°`, 306, 58);
      c.fillStyle = pronto ? '#7fe0a0' : '#e8eef4'; c.fillText(`${s}°`, 306, 154);
      t.tex.needsUpdate = true;
    },
    girarHelice: (dt) => (helice.rotation.y += dt * 9),
  };
}
