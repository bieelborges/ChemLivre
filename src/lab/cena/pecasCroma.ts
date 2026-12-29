// ============================================================
// pecasCroma.ts — folha de papel que se enrola, cuba cilíndrica com tampa, estante de amostras, borrifador, secador e
// caixa de luvas. Formas genéricas, sem marca. Unidade: cm; base em y = 0.
// ============================================================
import * as THREE from 'three';
import { canvasTex, caixaArred, fosco, liquidoMat, vidro } from './base';
import type { Peca } from './fabrica';
import { AA, FOLHA, RAIAS, frenteEm, xRaia, type MarcaFolha } from '../modelos/cromatografia-papel';

export interface VistaFolha { riscado: boolean; gotas: number[]; marcas: MarcaFolha[]; f: number; toca: boolean; molhada: boolean; marcada: boolean; digital: number; regua: number | null }
export const DIGITAIS = [[3.4, 9.2], [9.1, 7.4]];
export const SIGLAS = [...AA.map((a) => a.sigla), '?'];

/** folha: uma malha só, curvada pelo quanto está fechada; a textura traz linhas, eluente e manchas */
export function folhaPapel(): Peca & { setFecho(k: number): void; setVista(v: VistaFolha): void } {
  const P = 60, { L, H, base } = FOLHA;
  const { tex, ctx } = canvasTex(L * P, H * P, () => {});
  const geo = new THREE.PlaneGeometry(L, H, 64, 1).translate(0, H / 2, 0);
  const x0 = Float32Array.from({ length: geo.attributes.position.count }, (_, i) => geo.attributes.position.getX(i));
  const papel = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: tex, side: THREE.DoubleSide, toneMapped: false }));
  const grampos = [0.18, 0.82].map((u) => { const g = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.12, 0.08), fosco('#7e8894', 0.3, 0.8)); g.position.y = H * u; g.visible = false; return g; });
  const grupo = new THREE.Group();
  grupo.add(papel, ...grampos);
  const y = (cm: number) => (H - base - cm) * P, linha = (pts: number[][]) => { ctx.beginPath(); pts.forEach(([a, b], i) => (i ? ctx.lineTo(a, b) : ctx.moveTo(a, b))); ctx.stroke(); };
  return {
    grupo, alvos: { folha: papel },
    setFecho(k) {
      const p = geo.attributes.position, ang = 2 * Math.PI * 1.02 * k, R = k > 0.01 ? L / ang : 0;
      for (let i = 0; i < p.count; i++) { const a = R ? x0[i] / R : 0; p.setX(i, R ? R * Math.sin(a) : x0[i]); p.setZ(i, R ? R * Math.cos(a) - Math.min(R, L / (2 * Math.PI)) : 0); }
      p.needsUpdate = true; geo.computeVertexNormals(); geo.computeBoundingSphere();
      for (const g of grampos) { g.visible = false; g.position.z = R ? -R - Math.min(R, L / (2 * Math.PI)) : 0; }
    },
    setVista(v) {
      ctx.globalAlpha = 1; ctx.fillStyle = '#fbfaf5'; ctx.fillRect(0, 0, L * P, H * P);
      const topo = Array.from({ length: 41 }, (_, i) => [(i / 40) * L * P, y(frenteEm((i / 40) * L, v.f, v.toca))]);
      if (v.molhada) { ctx.fillStyle = '#a9c4e2'; ctx.beginPath(); ctx.moveTo(0, H * P); topo.forEach(([a, b]) => ctx.lineTo(a, b)); ctx.lineTo(L * P, H * P); ctx.fill(); }
      ctx.strokeStyle = '#59626e'; ctx.lineWidth = 5;
      if (v.riscado) {
        linha([[0, y(0)], [L * P, y(0)]]); linha([[0, y(FOLHA.chegada)], [L * P, y(FOLHA.chegada)]]);
        ctx.fillStyle = '#3a434f'; ctx.font = '700 40px sans-serif'; ctx.textAlign = 'center';
        for (let i = 0; i < RAIAS; i++) { const a = xRaia(i) * P, b = y(0); linha([[a - 11, b - 11], [a + 11, b + 11]]); linha([[a - 11, b + 11], [a + 11, b - 11]]); ctx.fillText(SIGLAS[i], a, b + 58); if (v.gotas[i] && !v.f) { ctx.globalAlpha = 0.4 * v.gotas[i]; ctx.fillStyle = '#5f9cc6'; ctx.beginPath(); ctx.arc(a, b, 17, 0, 7); ctx.fill(); ctx.globalAlpha = 1; ctx.fillStyle = '#3a434f'; } }
      }
      if (v.marcada) { ctx.setLineDash([18, 12]); ctx.strokeStyle = '#3a434f'; linha(topo); ctx.setLineDash([]); }
      const roxo = (cx: number, cy: number, rx: number, ry: number, op: number) => { ctx.globalAlpha = op; ctx.fillStyle = '#6a1f9c'; ctx.beginPath(); ctx.ellipse(cx * P, y(cy), rx * P, ry * P, 0, 0, 7); ctx.fill(); };
      for (const m of v.marcas) { roxo(m.x, m.y, m.rx, m.ry, m.op * 0.55); roxo(m.x, m.y, m.rx * 0.72, m.ry * 0.72, m.op); }
      if (v.digital > 0) for (const [a, b] of DIGITAIS) { ctx.globalAlpha = 0.7 * v.digital; ctx.strokeStyle = '#7b2fae'; ctx.lineWidth = 4; for (let r = 1; r < 6; r++) { ctx.beginPath(); ctx.ellipse(a * P, y(b), r * 7, r * 10, 0.3, 0.4, 6); ctx.stroke(); } }
      ctx.globalAlpha = 1;
      if (v.regua !== null) { ctx.strokeStyle = '#1d5fd6'; ctx.lineWidth = 7; linha([[0, y(v.regua)], [L * P, y(v.regua)]]); }
      tex.needsUpdate = true;
    },
  };
}

export function cubaPapel(d: { diametro_cm: number; altura_cm: number }): Peca & { tampa: THREE.Group; setNivel(cm: number): void } {
  const R = d.diametro_cm / 2, H = d.altura_cm, grupo = new THREE.Group(), tampa = new THREE.Group();
  const corpo = vidro(new THREE.CylinderGeometry(R, R, H, 48, 1, true).translate(0, H / 2, 0), { opacity: 0.13 });
  const fundo = vidro(new THREE.CylinderGeometry(R, R, 0.4, 48).translate(0, 0.2, 0), { opacity: 0.3 });
  tampa.add(vidro(new THREE.CylinderGeometry(R + 0.4, R + 0.4, 0.5, 48).translate(0, 0.25, 0), { opacity: 0.35 }), new THREE.Mesh(new THREE.SphereGeometry(0.9, 20, 14).translate(0, 1.1, 0), fosco('#2b313a', 0.5)));
  tampa.position.y = H;
  const liq = new THREE.Mesh(new THREE.CylinderGeometry(R - 0.25, R - 0.25, 1, 48).translate(0, 0.5, 0), liquidoMat('#2f7fcf', 0.75));
  liq.position.y = 0.4;
  grupo.add(corpo, fundo, liq, tampa);
  return { grupo, alvos: { cuba: grupo }, tampa, setNivel(cm) { liq.visible = cm > 0.02; liq.scale.y = Math.max(0.02, cm); } };
}

/** seis frasquinhos com a sigla na frente e o capilar deitado */
export function estanteAmostras(): Peca & { capilar: THREE.Mesh; boca(i: number): THREE.Vector3 } {
  const grupo = new THREE.Group(), passo = 2.7, x = (i: number) => (i - (RAIAS - 1) / 2) * passo;
  grupo.add(new THREE.Mesh(caixaArred(RAIAS * passo + 1, 2.4, 4, 0.5, 0.2).translate(0, 1.2, 0), fosco('#4a6fa5', 0.6)));
  SIGLAS.forEach((s, i) => {
    const { tex } = canvasTex(128, 96, (ctx, w, h) => { ctx.fillStyle = i === 5 ? '#ffe9b8' : '#fff'; ctx.fillRect(0, 0, w, h); ctx.fillStyle = '#1d2430'; ctx.font = '700 58px sans-serif'; ctx.textAlign = 'center'; ctx.fillText(s, w / 2, 68); });
    const v = vidro(new THREE.CylinderGeometry(0.9, 0.9, 4, 20, 1, true).translate(x(i), 4, 0), { opacity: 0.3 });
    const l = new THREE.Mesh(new THREE.CylinderGeometry(0.8, 0.8, 2.2, 20).translate(x(i), 3.3, 0), liquidoMat('#dcecf6', 0.6));
    const t = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.95, 0.9, 20).translate(x(i), 6.4, 0), fosco(i === 5 ? '#b56a00' : '#2b313a', 0.6));
    const r = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 1.3), new THREE.MeshBasicMaterial({ map: tex })); r.position.set(x(i), 1.3, 2.23);
    grupo.add(v, l, t, r);
  });
  const capilar = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.05, 8, 10).translate(0, 4, 0), fosco('#7fa9cc', 0.2));
  capilar.visible = false;
  return { grupo, alvos: { amostras: grupo }, capilar, boca: (i) => new THREE.Vector3(x(i), 6.5, 0) };
}

export function borrifador(): Peca & { setJato(f: number): void } {
  const grupo = new THREE.Group();
  const { tex } = canvasTex(256, 160, (ctx, w, h) => { ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, w, h); ctx.fillStyle = '#1d2430'; ctx.textAlign = 'center'; ctx.font = '700 44px sans-serif'; ctx.fillText('Ninidrina', w / 2, 68); ctx.fillText('0,2%', w / 2, 122); });
  const rot = new THREE.Mesh(new THREE.CylinderGeometry(3.03, 3.03, 3.8, 24, 1, true, -0.85, 1.7).translate(0, 5, 0), new THREE.MeshBasicMaterial({ map: tex }));
  const jato = new THREE.Mesh(new THREE.ConeGeometry(4.5, 12, 24, 1, true).rotateZ(-Math.PI / 2).translate(-9.5, 13, 0), new THREE.MeshBasicMaterial({ color: '#c9b8e8', transparent: true, opacity: 0.5, depthWrite: false, side: THREE.DoubleSide }));
  jato.visible = false;
  grupo.add(new THREE.Mesh(new THREE.CylinderGeometry(3, 3, 9, 28).translate(0, 4.5, 0), fosco('#e9dfc4', 0.35)), new THREE.Mesh(new THREE.CylinderGeometry(1.2, 3, 2, 28).translate(0, 10, 0), fosco('#e9dfc4', 0.35)), rot,
    new THREE.Mesh(caixaArred(5.5, 2, 2, 0.4, 0.15).translate(-0.9, 13, 0), fosco('#7a3fa0', 0.5)), new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.1, 1.2, 20).translate(0, 11.4, 0), fosco('#7a3fa0', 0.5)), new THREE.Mesh(new THREE.BoxGeometry(0.5, 2.6, 1).rotateZ(-0.35).translate(-2.4, 11.2, 0), fosco('#5b2c7a', 0.5)), jato);
  return { grupo, alvos: { borrifador: grupo }, setJato(f) { jato.visible = f > 0.01; (jato.material as THREE.MeshBasicMaterial).opacity = 0.5 * f; } };
}

/** secador de mão deitado num apoio, com o bico para −x */
export function secador(): Peca & { setLigado(b: boolean): void } {
  const grupo = new THREE.Group(), cor = fosco('#2f3a48', 0.45), brasa = new THREE.MeshBasicMaterial({ color: '#30363f' });
  const corpo = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 3.3, 9, 28).rotateZ(Math.PI / 2).translate(0, 8.5, 0), cor);
  const bico = new THREE.Mesh(new THREE.CylinderGeometry(2, 2.5, 4, 28).rotateZ(Math.PI / 2).translate(-6.4, 8.5, 0), fosco('#59626e', 0.4));
  const boca = new THREE.Mesh(new THREE.CircleGeometry(1.8, 24).rotateY(-Math.PI / 2).translate(-8.45, 8.5, 0), brasa);
  grupo.add(corpo, bico, boca, new THREE.Mesh(caixaArred(2.6, 7, 2.4, 0.6, 0.2).translate(2, 3.8, 0), cor), new THREE.Mesh(caixaArred(8, 0.8, 6, 0.4, 0.15).translate(1.5, 0.4, 0), fosco('#cfd6de', 0.6)));
  return { grupo, alvos: { secador: grupo }, setLigado(b) { brasa.color.set(b ? '#ff6a2a' : '#30363f'); } };
}
export function caixaLuvas(): Peca & { setTirada(b: boolean): void } {
  const grupo = new THREE.Group();
  const { tex } = canvasTex(384, 176, (ctx, w, h) => { ctx.fillStyle = '#2f6fb8'; ctx.fillRect(0, 0, w, h); ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.font = '700 76px sans-serif'; ctx.fillText('LUVAS', w / 2, 90); ctx.font = '500 38px sans-serif'; ctx.fillText('nitrila', w / 2, 142); });
  const frente = new THREE.Mesh(new THREE.PlaneGeometry(15.4, 7), new THREE.MeshBasicMaterial({ map: tex })); frente.position.set(0, 3.8, 5.55);
  const luva = new THREE.Mesh(new THREE.SphereGeometry(2, 20, 14).scale(1.4, 0.9, 0.7).translate(0, 8, 0), fosco('#5b9bd8', 0.6));
  grupo.add(new THREE.Mesh(caixaArred(16, 7.6, 11, 0.4, 0.15).translate(0, 3.8, 0), fosco('#2f6fb8', 0.7)), frente, luva);
  return { grupo, alvos: { luvas: grupo }, setTirada(b) { luva.visible = !b; } };
}
