// ============================================================
// pecasAldolica.ts — seringa graduada com êmbolo móvel, suporte com o tubo de RMN e tira de papel indicador.
// Formas genéricas, sem marca. Unidade: cm. Seringa com o bico em y = 0; suporte com a base em y = 0.
// ============================================================
import * as THREE from 'three';
import { canvasTex, fosco, liquidoMat, vidro } from './base';
import type { Peca } from './fabrica';

export function seringa(d: { volume_mL: number; diametro_mm: number; comprimento_mm: number }, cor: string): Peca & { setVolume(mL: number): void } {
  const R = d.diametro_mm / 10, H = d.comprimento_mm / 10, y0 = 1.3, util = H - 1.4;
  const grupo = new THREE.Group();
  const corpo = vidro(new THREE.CylinderGeometry(R, R, H, 28, 1, true).translate(0, y0 + H / 2, 0), { opacity: 0.22 });
  const bico = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.12, y0, 14).translate(0, y0 / 2, 0), fosco('#dfe6ee', 0.4));
  const aba = new THREE.Mesh(new THREE.BoxGeometry(R * 4.4, 0.25, R * 1.6).translate(0, y0 + H, 0), fosco('#dfe6ee', 0.4));
  const liq = new THREE.Mesh(new THREE.CylinderGeometry(R * 0.9, R * 0.9, 1, 24).translate(0, 0.5, 0), liquidoMat(cor, 0.85));
  liq.position.y = y0;
  const embolo = new THREE.Group();
  embolo.add(
    new THREE.Mesh(new THREE.CylinderGeometry(R * 0.93, R * 0.93, 0.6, 24).translate(0, 0.3, 0), fosco('#2b313a', 0.7)),
    new THREE.Mesh(new THREE.BoxGeometry(R * 0.8, H, 0.2).translate(0, H / 2, 0), fosco('#eef2f6', 0.5)),
    new THREE.Mesh(new THREE.CylinderGeometry(R * 1.25, R * 1.25, 0.25, 24).translate(0, H, 0), fosco('#eef2f6', 0.5)),
  );
  // graduação de 0,5 em 0,5 mL e nome, numa faixa voltada para a câmera
  const { tex } = canvasTex(96, 512, (ctx, w, h) => {
    ctx.fillStyle = '#1d2430'; ctx.strokeStyle = '#1d2430'; ctx.lineWidth = 5; ctx.font = '700 34px sans-serif';
    for (let i = 0; i <= d.volume_mL * 2; i++) { const y = h - 6 - (i / (d.volume_mL * 2)) * (h - 12) * (util / H); ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(i % 2 ? 22 : 38, y); ctx.stroke(); if (i && i % 2 === 0) ctx.fillText(String(i / 2), 46, y + 12); }
  });
  const faixa = new THREE.Mesh(new THREE.PlaneGeometry(R * 1.5, H), new THREE.MeshBasicMaterial({ map: tex, transparent: true }));
  faixa.position.set(0.1, y0 + H / 2, R + 0.03);
  faixa.renderOrder = 6;
  // área de toque larga: a seringa é fina
  const toque = new THREE.Mesh(new THREE.CylinderGeometry(2.4, 2.4, H + 9, 10).translate(0, y0 + H / 2 + 1, 0), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false }));
  grupo.add(corpo, bico, aba, liq, embolo, faixa, toque);
  return {
    grupo, alvos: {},
    setVolume(mL) {
      const h = Math.max(0.001, (Math.min(mL, d.volume_mL) / d.volume_mL) * util);
      liq.visible = mL > 0.01;
      liq.scale.y = h;
      embolo.position.y = y0 + (mL > 0.01 ? h : 0);
    },
  };
}
/** pé onde a seringa descansa em pé, com o nome do líquido */
export function peDeSeringa(nome: string): Peca {
  const grupo = new THREE.Group();
  const { tex } = canvasTex(256, 64, (ctx, w, h) => { ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, w, h); ctx.fillStyle = '#1d2430'; ctx.font = '700 38px sans-serif'; ctx.textAlign = 'center'; ctx.fillText(nome, w / 2, 45); });
  const placa = new THREE.Mesh(new THREE.PlaneGeometry(4.8, 1.2), new THREE.MeshBasicMaterial({ map: tex }));
  placa.position.set(0, 1.3, 2.85);
  grupo.add(new THREE.Mesh(new THREE.CylinderGeometry(2.5, 2.8, 2.6, 28).translate(0, 1.3, 0), fosco('#59626e', 0.6)), placa);
  return { grupo, alvos: {} };
}

/** suporte com um tubo de RMN de 5 mm; `tubo` sai para medir */
export function suporteRmn(d: { diametro_mm: number; comprimento_mm: number }): Peca & { tubo: THREE.Group; setCheio(b: boolean): void } {
  const R = d.diametro_mm / 20, H = d.comprimento_mm / 10;
  const grupo = new THREE.Group(), tubo = new THREE.Group();
  const base = new THREE.Mesh(new THREE.BoxGeometry(6, 5, 5).translate(0, 2.5, 0), fosco('#3c6fb4', 0.6));
  const v = vidro(new THREE.CylinderGeometry(R, R, H, 18, 1, true).translate(0, H / 2, 0), { opacity: 0.35 });
  const liq = new THREE.Mesh(new THREE.CylinderGeometry(R * 0.85, R * 0.85, 4, 14).translate(0, 2.1, 0), liquidoMat('#f0d23c', 0.9));
  const tampa = new THREE.Mesh(new THREE.CylinderGeometry(R * 1.5, R * 1.3, 1, 16).translate(0, H + 0.3, 0), fosco('#c8462f', 0.6));
  const toque = new THREE.Mesh(new THREE.CylinderGeometry(1.8, 1.8, H, 10).translate(0, H / 2, 0), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false }));
  tubo.add(v, liq, tampa, toque);
  tubo.position.y = 3;
  grupo.add(base, tubo);
  liq.visible = false;
  return { grupo, alvos: { 'tubo-rmn': grupo }, tubo, setCheio(b) { liq.visible = b; } };
}

/** cor aproximada do papel indicador universal */
export const corPapel = (pH: number) => (pH > 12 ? '#2b3f9e' : pH > 10 ? '#2f6fb5' : pH > 8 ? '#2f9a8a' : '#6fae3c');
export function papelIndicador(): Peca & { setPh(pH: number | null): void } {
  const grupo = new THREE.Group();
  const mat = fosco('#e6c84a', 0.9);
  const ponta = new THREE.Mesh(new THREE.BoxGeometry(3, 0.08, 1.6).translate(1.5, 0, 0), mat);
  grupo.add(new THREE.Mesh(new THREE.CylinderGeometry(3.4, 3.4, 0.35, 32).translate(0, 0.18, 0), fosco('#ffffff', 0.4)), new THREE.Mesh(new THREE.BoxGeometry(4, 0.08, 1.6).translate(-2, 0.45, 0), fosco('#e6c84a', 0.9)), ponta);
  ponta.position.y = 0.45;
  return { grupo, alvos: { 'papel-ph': grupo }, setPh(p) { mat.color.set(p === null ? '#e6c84a' : corPapel(p)); } };
}
