// ============================================================
// cubaEletroforese.ts — cuba horizontal de eletroforese em papel com a sua fonte:
// dois reservatórios de tampão, ponte central, fita com a mancha, fio de platina em cada lado
// (− cátodo à esquerda, + ânodo à direita). Também serve à cromatografia/eletroforese de outras bancadas.
// Proporção aproximada. Unidade: cm; base em y = 0; frente = +z.
// ============================================================
import * as THREE from 'three';
import { caixaArred, canvasTex, cilindroEntre, fosco, liquidoMat, vidro } from './base';
import type { Peca } from './fabrica';

export type CubaEletroforese = Peca & {
  /** posição da mancha na fita: −1 (ponta do cátodo) a +1 (ponta do ânodo) */
  setMancha(x: number): void;
  /** visor da fonte e luz de ligada */
  setFonte(ligada: boolean, texto: string): void;
};

export function cubaEletroforese(d: { largura_cm: number; profundidade_cm: number; altura_cm: number }): CubaEletroforese {
  const { largura_cm: W, profundidade_cm: D, altura_cm: H } = d;
  const grupo = new THREE.Group();
  const alvos: Record<string, THREE.Object3D> = {};
  const acr = { opacity: 0.2, fresnel: 0.8 };
  const e = 0.4;
  const placa = (w: number, h: number, p: number, x: number, y: number, z: number) => {
    const m = vidro(new THREE.BoxGeometry(w, h, p), acr);
    m.position.set(x, y, z);
    grupo.add(m);
  };
  const fundo = new THREE.Mesh(caixaArred(W + 1, 0.6, D + 1, 0.6, 0.15), fosco('#39414b', 0.5));
  grupo.add(fundo);
  for (const s of [-1, 1]) {
    placa(W, H, e, 0, H / 2 + 0.5, s * (D / 2 - e / 2));
    placa(e, H, D, s * (W / 2 - e / 2), H / 2 + 0.5, 0);
  }
  // tampão nos dois reservatórios; ponte que sustenta a fita no meio
  const wRes = W * 0.24;
  const ponte = new THREE.Mesh(caixaArred(W * 0.46, H - 0.8, D - 1.2, 0.4, 0.12), fosco('#e3e8ee', 0.6));
  ponte.position.y = 0.6;
  grupo.add(ponte);
  const mats = { '-1': fosco('#1b1e23', 0.5), '1': fosco('#c8322b', 0.5) };
  const zFonte = -D / 2 - 9;
  for (const s of [-1, 1] as const) {
    const liq = new THREE.Mesh(new THREE.BoxGeometry(wRes, H * 0.5, D - 1), liquidoMat('#cfe3f5', 0.4));
    liq.position.set(s * (W / 2 - wRes / 2 - e), 0.6 + H * 0.25, 0);
    const mat = mats[`${s}`];
    const fio = cilindroEntre(new THREE.Vector3(s * (W / 2 - 1.6), 1.2, -D / 2 + 1), new THREE.Vector3(s * (W / 2 - 1.6), 1.2, D / 2 - 1), 0.09, fosco('#c9ced6', 0.25, 0.9));
    const borne = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 1.6, 18), mat);
    borne.position.set(s * (W / 2 - 1.6), H + 1, -D / 2 + 1);
    const cabo = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([
      new THREE.Vector3(s * (W / 2 - 1.6), H + 1.6, -D / 2 + 1), new THREE.Vector3(s * (W / 2 - 2), H + 3.4, -D / 2 - 2),
      new THREE.Vector3(s * 6, 5, zFonte + 7), new THREE.Vector3(s * 4, 2.6, zFonte + 5.1),
    ]), 40, 0.2, 8), mat);
    const sinal = canvasTex(96, 96, (ctx, w, h) => {
      ctx.fillStyle = s < 0 ? '#1b1e23' : '#c8322b';
      ctx.beginPath(); ctx.arc(w / 2, h / 2, w / 2 - 2, 0, 7); ctx.fill();
      ctx.fillStyle = '#ffffff'; ctx.font = '700 80px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(s < 0 ? '−' : '+', w / 2, h / 2 + 4);
    });
    const selo = new THREE.Mesh(new THREE.PlaneGeometry(3, 3), new THREE.MeshBasicMaterial({ map: sinal.tex, transparent: true }));
    selo.position.set(s * (W / 2 - 3), H * 0.55, D / 2 + 0.05);
    grupo.add(liq, fio, borne, cabo, selo);
  }
  // fita de papel: plana na ponte, pontas mergulhadas nos reservatórios
  const papel = new THREE.MeshStandardMaterial({ color: '#fdfcf6', roughness: 0.95, side: THREE.DoubleSide });
  const yFita = H + 0.05;
  const meia = W * 0.26;
  const forma = new THREE.CatmullRomCurve3([[-meia - 3, 2.2], [-meia - 1.2, yFita - 0.9], [-meia, yFita], [0, yFita], [meia, yFita], [meia + 1.2, yFita - 0.9], [meia + 3, 2.2]].map(([x, y]) => new THREE.Vector3(x, y, 0)), false, 'catmullrom', 0.2);
  const N = 60;
  const geo = new THREE.PlaneGeometry(1, 5, N, 1);
  const pos = geo.attributes.position;
  for (let i = 0; i <= N; i++) {
    const p = forma.getPoint(i / N);
    for (const l of [0, 1]) pos.setXYZ(i + l * (N + 1), p.x, p.y, l ? 2.5 : -2.5);
  }
  geo.computeVertexNormals();
  const fita = new THREE.Mesh(geo, papel);
  const origem = new THREE.Mesh(new THREE.PlaneGeometry(0.12, 4.4).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#7b8490' }));
  origem.position.y = yFita + 0.03;
  const mancha = new THREE.Mesh(new THREE.CircleGeometry(1, 32).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#7d4bb0', transparent: true, opacity: 0.85 }));
  mancha.position.y = yFita + 0.05;
  grupo.add(fita, origem, mancha);

  // fonte de tensão, atrás
  const fonte = new THREE.Group();
  fonte.position.z = zFonte;
  fonte.add(new THREE.Mesh(caixaArred(16, 9, 10, 0.8, 0.25), fosco('#e6e9ee', 0.45)));
  let ultimo = '';
  const visor = canvasTex(384, 96, () => {});
  const tela = new THREE.Mesh(new THREE.PlaneGeometry(11, 2.75), new THREE.MeshBasicMaterial({ map: visor.tex, toneMapped: false }));
  tela.position.set(-1, 6.2, 5.06);
  const luz = new THREE.Mesh(new THREE.SphereGeometry(0.45, 14, 10), new THREE.MeshBasicMaterial({ color: '#59616c' }));
  luz.position.set(6.3, 6.2, 5.05);
  fonte.add(tela, luz);
  grupo.add(fonte);
  const setFonte = (ligada: boolean, texto: string) => {
    (luz.material as THREE.MeshBasicMaterial).color.set(ligada ? '#3ddc6b' : '#59616c');
    if (texto === ultimo) return;
    ultimo = texto;
    const { ctx } = visor;
    ctx.fillStyle = '#10140f'; ctx.fillRect(0, 0, 384, 96);
    ctx.fillStyle = '#8dff8d'; ctx.font = '700 44px monospace'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(texto, 192, 50);
    visor.tex.needsUpdate = true;
  };
  setFonte(false, 'desligada');

  // área de toque folgada (a cuba é quase toda transparente)
  const acerto = new THREE.Mesh(new THREE.BoxGeometry(W, H + 1, D), new THREE.MeshBasicMaterial({ visible: false }));
  acerto.position.y = (H + 1) / 2;
  grupo.add(acerto);
  alvos['cuba-eletroforese'] = grupo;
  return { grupo, alvos, setFonte, setMancha: (x) => { mancha.position.x = Math.max(-1, Math.min(1, x)) * (meia - 1.2); } };
}
