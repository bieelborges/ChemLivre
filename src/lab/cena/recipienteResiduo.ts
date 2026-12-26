// ============================================================
// recipienteResiduo.ts — galão (bombona) de resíduo de laboratório, 5 L,
// polietileno translúcido com faixa colorida, rótulo e tampa de rosca.
// Medidas: src/data/lab/pecas-balanca-frascos.json (proporção aproximada,
// sem fonte conferida). Unidade: cm; base em y = 0; frente = +z.
// ============================================================
import * as THREE from 'three';
import { canvasTex, caixaArred, fosco, liquidoMat } from './base';
import type { Peca } from './fabrica';
import { alvoResiduo, quebrarLinhas, type TipoResiduo } from './pecasLogica';

export interface DadosBombona {
  tipo: TipoResiduo;
  cor: string;
  largura_cm?: number;
  profundidade_cm?: number;
  altura_cm?: number;
}

export type BombonaResiduo = Peca & { setNivel(f: number): void; altura: number };

export function bombonaResiduo(d: DadosBombona): BombonaResiduo {
  const W = d.largura_cm ?? 17;
  const Dp = d.profundidade_cm ?? 12;
  const H = d.altura_cm ?? 26;
  const pescoco = 1.0;
  const tampaH = 1.8;
  const hCorpo = H - pescoco - tampaH;
  const grupo = new THREE.Group();

  const plastico = new THREE.MeshPhysicalMaterial({ color: '#eef1f4', roughness: 0.45, transparent: true, opacity: 0.55, clearcoat: 0.3, side: THREE.DoubleSide });
  const corpo = new THREE.Mesh(caixaArred(W, hCorpo, Dp, 2.2, 0.7), plastico);
  corpo.renderOrder = 4;
  grupo.add(corpo);

  const liq = new THREE.Mesh(new THREE.BoxGeometry(W - 1.8, 1, Dp - 1.8), liquidoMat(d.cor, 0.85));
  liq.renderOrder = 3;
  grupo.add(liq);
  const util = hCorpo - 2.2;

  // pescoço, tampa (na cor do tipo) e alça
  const xp = -W / 2 + 3.2;
  const pesc = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.6, pescoco, 24), fosco('#e3e7eb', 0.5));
  pesc.position.set(xp, hCorpo + pescoco / 2 - 0.1, 0);
  const tampa = new THREE.Mesh(new THREE.CylinderGeometry(1.9, 1.9, tampaH, 28), fosco(d.cor, 0.45));
  tampa.position.set(xp, hCorpo + pescoco + tampaH / 2 - 0.1, 0);
  const alca = new THREE.Mesh(new THREE.TorusGeometry(1.45, 0.45, 10, 24, Math.PI), fosco('#dfe4e9', 0.5));
  alca.rotation.z = 0; // arco para cima, plano x–y
  alca.position.set(W / 2 - 3.6, hCorpo - 0.4, 0);
  grupo.add(pesc, tampa, alca);

  // rótulo + faixa colorida na frente
  const lw = W - 3;
  const lh = 9.5;
  const px = 768;
  const rot = canvasTex(px, Math.round((px * lh) / lw), (ctx, w, h) => {
    ctx.fillStyle = '#fbfbf8';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = d.cor;
    ctx.fillRect(0, 0, w, h * 0.22);
    ctx.fillStyle = '#fff';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = `800 ${h * 0.14}px sans-serif`;
    ctx.fillText('RESÍDUO', w / 2, h * 0.115);
    ctx.fillStyle = '#14171c';
    const linhas = quebrarLinhas(d.tipo.toUpperCase(), 16);
    const t = Math.min(h * 0.17, (w * 0.9) / Math.max(8, ...linhas.map((l) => l.length)) / 0.62);
    ctx.font = `800 ${t}px sans-serif`;
    linhas.forEach((l, i) => ctx.fillText(l, w / 2, h * 0.5 + (i - (linhas.length - 1) / 2) * t * 1.1));
    ctx.font = `500 ${h * 0.075}px sans-serif`;
    ctx.fillStyle = '#4a5260';
    ctx.fillText('não misturar com outros tipos', w / 2, h * 0.9);
    ctx.strokeStyle = '#2b3038';
    ctx.lineWidth = 4;
    ctx.strokeRect(2, 2, w - 4, h - 4);
  });
  const etiqueta = new THREE.Mesh(new THREE.PlaneGeometry(lw, lh), new THREE.MeshStandardMaterial({ map: rot.tex, roughness: 0.6 }));
  etiqueta.position.set(0, hCorpo * 0.46, Dp / 2 + 0.03);
  grupo.add(etiqueta);

  const nome = alvoResiduo(d.tipo);
  const setNivel = (f: number) => {
    const k = Math.min(1, Math.max(0, f));
    liq.visible = k > 0.001;
    liq.scale.y = Math.max(0.001, k * util);
    liq.position.y = 0.9 + (k * util) / 2;
  };
  setNivel(0);
  return { grupo, alvos: { [nome]: grupo }, altura: H, setNivel };
}
