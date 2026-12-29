// ============================================================
// pecasAas.ts — peças 3D novas da bancada O-2 (síntese do AAS):
//  • estante com 3 tubos de ensaio (teste de FeCl3; cor do líquido viva);
//  • aparelho de ponto de fusão (bloco aquecido, capilar, visor e lupa);
//  • FTIR-ATR de bancada (cristal, braço de pressão que desce).
// Proporção aproximada sem fonte conferida (ver "cena.aparelhos" no JSON).
// Unidade: cm; base em y = 0; frente = +z.
// ============================================================
import * as THREE from 'three';
import { caixaArred, canvasTex, fosco, liquidoMat, metal, vidro } from './base';
import type { Peca } from './fabrica';

const fmt = (x: number, n: number) => x.toFixed(n).replace('.', ',');

function visor(w: number, h: number) {
  const t = canvasTex(256, 96, () => {});
  const tela = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: t.tex }));
  const escrever = (l1: string, l2 = '', cor = '#9fe3b0') => {
    const ctx = t.ctx;
    ctx.fillStyle = '#0f1a14';
    ctx.fillRect(0, 0, 256, 96);
    ctx.fillStyle = cor;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '700 40px monospace';
    ctx.fillText(l1, 128, l2 ? 36 : 48);
    if (l2) {
      ctx.font = '600 22px monospace';
      ctx.fillText(l2, 128, 76);
    }
    t.tex.needsUpdate = true;
  };
  return { tela, escrever };
}

// ---------------- estante com tubos de ensaio ----------------
export type EstanteTubos = Peca & { setTubo(i: number, cor: string | null, opacidade?: number): void };
export function estanteTubos(nomes: string[]): EstanteTubos {
  const grupo = new THREE.Group();
  const passo = 4;
  const larg = nomes.length * passo + 2;
  const mat = fosco('#dfe4ea', 0.55);
  const base = new THREE.Mesh(caixaArred(larg, 0.8, 6, 0.4, 0.15), mat);
  base.position.y = 0;
  const prat = new THREE.Mesh(caixaArred(larg, 0.5, 6, 0.3, 0.1), mat);
  prat.position.y = 7.6;
  const lado = (x: number) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(0.5, 8, 6), mat);
    m.position.set(x, 4.2, 0);
    return m;
  };
  grupo.add(base, prat, lado(-larg / 2 + 0.25), lado(larg / 2 - 0.25));
  const R = 0.8;
  const H = 12;
  const liqs = nomes.map((nome, i) => {
    const x = (i - (nomes.length - 1) / 2) * passo;
    const perfil = [[0.001, 0], [R * 0.7, 0.05], [R, R * 0.6], [R, H], [R - 0.1, H], [R - 0.1, R * 0.6], [R * 0.6, 0.15], [0.001, 0.12]].map(([a, b]) => new THREE.Vector2(a, b));
    const tubo = vidro(new THREE.LatheGeometry(perfil, 28), { opacity: 0.14 });
    tubo.position.set(x, 0.8, 0);
    const liq = new THREE.Mesh(new THREE.CylinderGeometry(R - 0.15, R - 0.15, 3.2, 20).translate(0, 1.8, 0), liquidoMat('#f4f4f2', 0));
    liq.renderOrder = 3;
    liq.visible = false;
    tubo.add(liq);
    grupo.add(tubo);
    // etiqueta no prato de cima
    const et = canvasTex(128, 48, (ctx, w, h) => {
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#1d2430';
      ctx.font = '700 26px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(nome, w / 2, h / 2);
    });
    const placa = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 1.3), new THREE.MeshBasicMaterial({ map: et.tex }));
    placa.position.set(x, 9.2, 3.05);
    grupo.add(placa);
    return liq;
  });
  return {
    grupo,
    alvos: { estante: grupo },
    setTubo(i, cor, op = 0.85) {
      const l = liqs[i];
      if (!l) return;
      l.visible = cor !== null;
      if (cor) {
        const m = l.material as THREE.MeshPhysicalMaterial;
        m.color.set(cor);
        m.opacity = op;
      }
    },
  };
}

// ---------------- aparelho de ponto de fusão ----------------
export type AparelhoPf = Peca & { setLeitura(T: number | null, estado?: string): void; setCapilar(on: boolean, fundido: number): void };
export function aparelhoPontoFusao(): AparelhoPf {
  const grupo = new THREE.Group();
  const corpo = new THREE.Mesh(caixaArred(16, 12, 14, 1, 0.3), fosco('#e8ebef', 0.5));
  corpo.position.y = 0;
  const topo = new THREE.Mesh(caixaArred(8, 6, 8, 0.6, 0.2), fosco('#3a414c', 0.5));
  topo.position.set(0, 12, -2);
  // lupa (ocular inclinada) e janela do bloco
  const lente = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 1.6, 0.4, 28).rotateX(Math.PI / 2.6), new THREE.MeshPhysicalMaterial({ color: '#dfeaff', roughness: 0.05, transparent: true, opacity: 0.45 }));
  lente.position.set(0, 15.5, 2.3);
  const aro = new THREE.Mesh(new THREE.TorusGeometry(1.7, 0.25, 10, 28).rotateX(Math.PI / 2.6), metal('#6b7480'));
  aro.position.copy(lente.position);
  // capilar visível no alto (entra pelo topo do bloco)
  const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 6, 10), new THREE.MeshPhysicalMaterial({ color: '#ffffff', transparent: true, opacity: 0.35, roughness: 0.1 }));
  cap.position.set(1.8, 19.5, -2);
  const po = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.8, 10), fosco('#ffffff', 0.9));
  po.position.y = -2.4;
  cap.add(po);
  cap.visible = false;
  const v = visor(7, 2.6);
  v.tela.position.set(0, 8.5, 7.02);
  v.escrever('-- °C', 'ponto de fusão');
  const botao = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.9, 0.5, 20).rotateX(Math.PI / 2), fosco('#1f5fd1', 0.4));
  botao.position.set(5.2, 4, 7.1);
  grupo.add(corpo, topo, lente, aro, cap, v.tela, botao);
  return {
    grupo,
    alvos: { 'aparelho-pf': corpo, 'pf-botao': botao, 'pf-capilar': topo },
    setLeitura(T, estado = '') {
      v.escrever(T === null ? '-- °C' : `${fmt(T, 1)} °C`, estado || 'ponto de fusão', estado.startsWith('fundiu') ? '#ffd27a' : '#9fe3b0');
    },
    setCapilar(on, fundido) {
      cap.visible = on;
      (po.material as THREE.MeshStandardMaterial).color.set(fundido > 0.5 ? '#f3efe0' : '#ffffff');
      (po.material as THREE.MeshStandardMaterial).transparent = true;
      (po.material as THREE.MeshStandardMaterial).opacity = 1 - 0.55 * Math.min(1, fundido);
    },
  };
}

// ---------------- FTIR-ATR de bancada ----------------
export type FtirAtr = Peca & { setBraco(f: number): void; setAmostra(on: boolean): void; setMedindo(on: boolean): void };
export function ftirAtr(): FtirAtr {
  const grupo = new THREE.Group();
  const corpo = new THREE.Mesh(caixaArred(30, 14, 24, 1.4, 0.4), fosco('#dfe3e8', 0.45));
  corpo.position.y = 0;
  const faixa = new THREE.Mesh(new THREE.BoxGeometry(30.2, 1.2, 24.2), fosco('#1f5fd1', 0.5));
  faixa.position.y = 3;
  // placa do ATR com o cristal (diamante/ZnSe) no centro
  const placa = new THREE.Mesh(new THREE.CylinderGeometry(4, 4, 0.6, 32), metal('#aab3bd', 0.35));
  placa.position.set(4, 14.3, 2);
  const cristal = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.9, 0.2, 6), new THREE.MeshPhysicalMaterial({ color: '#e9f2ff', roughness: 0.05, transmission: 0.6, transparent: true, opacity: 0.9 }));
  cristal.position.set(4, 14.7, 2);
  const amostra = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.8, 0.25, 16), fosco('#ffffff', 0.95));
  amostra.position.set(4, 14.9, 2);
  amostra.visible = false;
  // braço de pressão: coluna + braço que gira para baixo + ponta
  const coluna = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.7, 9, 16), metal('#7d8794'));
  coluna.position.set(-2, 18.5, 2);
  const pivo = new THREE.Group();
  pivo.position.set(-2, 22.5, 2);
  const braco = new THREE.Mesh(caixaArred(7, 1.2, 1.6, 0.4, 0.1), fosco('#3a414c', 0.45));
  braco.position.x = 3.5;
  const ponta = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.35, 2.6, 14), metal('#9aa3ad'));
  ponta.position.set(6, -1.8, 0);
  const manopla = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.1, 1, 20), fosco('#1f5fd1', 0.4));
  manopla.position.set(6, 1.2, 0);
  pivo.add(braco, ponta, manopla);
  const led = new THREE.Mesh(new THREE.SphereGeometry(0.4, 12, 8), new THREE.MeshBasicMaterial({ color: '#3a414c' }));
  led.position.set(-11, 10, 12.1);
  const et = canvasTex(256, 64, (ctx, w, h) => {
    ctx.fillStyle = '#dfe3e8';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#2b3038';
    ctx.font = '700 30px sans-serif';
    ctx.textBaseline = 'middle';
    ctx.fillText('FTIR · ATR', 12, h / 2);
  });
  const nome = new THREE.Mesh(new THREE.PlaneGeometry(9, 2.25), new THREE.MeshBasicMaterial({ map: et.tex }));
  nome.position.set(-6, 10, 12.05);
  grupo.add(corpo, faixa, placa, cristal, amostra, coluna, pivo, led, nome);
  // ângulo do braço: 0 = erguido (−35°), 1 = baixado (ponta sobre o cristal)
  const setBraco = (f: number) => {
    pivo.rotation.z = THREE.MathUtils.degToRad(-35 + 35 * Math.min(1, Math.max(0, f))) * -1;
  };
  setBraco(0);
  return {
    grupo,
    alvos: { ftir: corpo, 'atr-braco': manopla, 'atr-cristal': placa },
    setBraco,
    setAmostra: (on) => (amostra.visible = on),
    setMedindo: (on) => (led.material as THREE.MeshBasicMaterial).color.set(on ? '#3fd16a' : '#3a414c'),
  };
}
