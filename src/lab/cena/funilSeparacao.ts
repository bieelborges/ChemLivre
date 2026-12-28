// ============================================================
// funilSeparacao.ts — funil de separação de 125 mL (pera) no suporte com argola, e a cuba de CCD com lâmpada UV.
// Geometria do funil em funilLogica.ts. As duas camadas são fatias da pera, redesenhadas quando o volume muda;
// com o funil invertido, o líquido se apoia na rolha. Proporção aproximada. Unidade: cm; base em y = 0.
// ============================================================
import * as THREE from 'three';
import { caixaArred, canvasTex, fosco, liquidoMat, metal, vidro } from './base';
import type { Peca } from './fabrica';
import { ALTURA_FUNIL, CAPACIDADE_FUNIL, PERFIL_FUNIL, alturaInvertida, alturaNoFunil, raioFunil } from './funilLogica';

export interface CamadaCor { cor: string; opacidade: number }
export interface EstadoFunil { Vaq: number; Vorg: number; aq: CamadaCor; org: CamadaCor; aquosaEmbaixo: boolean; rolha: boolean; abertura: number; alturaQueda: number }

const Y0 = 21; // saída do corpo, com a ponta a ≈ 14 cm do tampo
const PIVO = 6.5;
const HASTE = 6.6; // da saída do corpo à ponta

export function funilNoSuporte(): Peca & { setEstado(e: EstadoFunil): void; setPose(k: number, balanco?: number): void; setTurvo(k: number): void; atualizar(dt: number): void } {
  const grupo = new THREE.Group();
  const pintura = fosco('#3b4048', 0.45, 0.2);
  const aco = metal('#c4cad2', 0.25);

  // ---- suporte com argola ----
  const suporte = new THREE.Group();
  const base = new THREE.Mesh(caixaArred(18, 1.2, 22, 1, 0.3), pintura);
  base.position.z = -5;
  const haste = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.6, 46, 20), aco);
  haste.position.set(0, 23, -12);
  const yArg = Y0 + 4.9;
  const mufa = new THREE.Mesh(new THREE.BoxGeometry(2.4, 2.4, 2.4), pintura);
  mufa.position.set(0, yArg, -12);
  const braco = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.35, 8.2, 12).rotateX(Math.PI / 2), aco);
  braco.position.set(0, yArg, -7);
  const argola = new THREE.Mesh(new THREE.TorusGeometry(raioFunil(4.9) + 0.45, 0.3, 12, 48).rotateX(Math.PI / 2), aco);
  argola.position.y = yArg;
  suporte.add(base, haste, mufa, braco, argola);

  // ---- pera de vidro (gira em torno do meio do corpo) ----
  const giro = new THREE.Group();
  giro.position.y = Y0 + PIVO;
  const pera = new THREE.Group();
  pera.position.y = -PIVO;
  giro.add(pera);
  const parede = PERFIL_FUNIL.map(([r, y]) => new THREE.Vector2(r + 0.12, y));
  pera.add(vidro(new THREE.LatheGeometry(parede, 48), { opacity: 0.12 }));
  const boca = vidro(new THREE.TorusGeometry(1.2, 0.14, 10, 32).rotateX(Math.PI / 2), { opacity: 0.3 });
  boca.position.y = ALTURA_FUNIL;
  const corpoTorn = vidro(new THREE.CylinderGeometry(0.55, 0.55, 2.4, 20).rotateX(Math.PI / 2), { opacity: 0.2 });
  corpoTorn.position.y = -0.8;
  const ponta = vidro(new THREE.CylinderGeometry(0.42, 0.3, HASTE - 1.2, 18, 1, true), { opacity: 0.14 });
  ponta.position.y = -1.2 - (HASTE - 1.2) / 2;
  const rolha = new THREE.Group();
  const cone = new THREE.Mesh(new THREE.CylinderGeometry(1.02, 0.9, 1.6, 24), fosco('#e9edf2', 0.4));
  const cabeca = new THREE.Mesh(new THREE.CylinderGeometry(1.25, 1.25, 0.7, 8), fosco('#e9edf2', 0.4));
  cabeca.position.y = 1.1;
  rolha.add(cone, cabeca);
  const torneira = new THREE.Group();
  const ptfe = fosco('#eef1f4', 0.5);
  const chave = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.32, 3.4, 18).rotateX(Math.PI / 2), ptfe);
  const cabo = new THREE.Mesh(caixaArred(3.6, 0.7, 0.6, 0.25, 0.1), fosco('#1f5fd1', 0.45));
  cabo.position.set(0, -0.35, 1.9);
  torneira.add(chave, cabo);
  torneira.position.y = -0.8;
  pera.add(boca, corpoTorn, ponta, rolha, torneira);

  // ---- líquidos ----
  const mats = [liquidoMat('#eaf2ff', 0.4), liquidoMat('#eaf2ff', 0.4)];
  const fatias = mats.map((m) => {
    const x = new THREE.Mesh(new THREE.BufferGeometry(), m);
    x.renderOrder = 3;
    x.visible = false;
    pera.add(x);
    return x;
  });
  // linha escura entre as camadas: é ela que se segue ao escoar
  const linha = new THREE.Mesh(new THREE.TorusGeometry(1, 0.045, 8, 48).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#1d2430', transparent: true, opacity: 0.65 }));
  linha.renderOrder = 6;
  linha.visible = false;
  pera.add(linha);
  function fatiar(m: THREE.Mesh, h0: number, h1: number) {
    m.visible = h1 - h0 > 0.02;
    if (!m.visible) return;
    const pts = [new THREE.Vector2(0.001, h0)];
    for (let i = 0; i <= 22; i++) {
      const y = h0 + ((h1 - h0) * i) / 22;
      pts.push(new THREE.Vector2(Math.max(0.05, raioFunil(y) - 0.05), y));
    }
    pts.push(new THREE.Vector2(0.001, h1));
    m.geometry.dispose();
    m.geometry = new THREE.LatheGeometry(pts, 36);
  }
  const jato = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.12, 1, 10).translate(0, -0.5, 0), liquidoMat('#eaf2ff', 0.6));
  jato.position.y = Y0 - HASTE;
  jato.visible = false;
  grupo.add(suporte, giro, jato);

  let e: EstadoFunil | null = null;
  let [vq, vo] = [0, 0]; // volumes mostrados: seguem os do motor com atraso, para o nível descer aos olhos
  let invertido = false;
  let turvo = 0;
  let chaveAnt = '';
  const misto = new THREE.Color();
  function desenhar() {
    if (!e) return;
    const k = `${vq.toFixed(2)}|${vo.toFixed(2)}|${invertido}|${e.aquosaEmbaixo}`;
    if (k !== chaveAnt) {
      chaveAnt = k;
      const [vb, vc] = e.aquosaEmbaixo ? [vq, vo] : [vo, vq];
      const h = invertido
        ? [alturaInvertida(vb), alturaInvertida(vb + vc), ALTURA_FUNIL] // a mais densa junto da rolha
        : [0, alturaNoFunil(vb), alturaNoFunil(vb + vc)];
      const [b, c] = invertido ? [[h[0], h[2]], [h[1], h[0]]] : [[h[0], h[1]], [h[1], h[2]]];
      fatiar(fatias[0], b[0], b[1]);
      fatiar(fatias[1], c[0], c[1]);
      const yl = invertido ? h[0] : h[1];
      linha.position.y = yl;
      linha.scale.setScalar(raioFunil(yl));
      linha.userData.on = vb > 0.5 && vc > 0.5;
    }
    linha.visible = linha.userData.on && turvo < 0.2;
    const camadas = e.aquosaEmbaixo ? [e.aq, e.org] : [e.org, e.aq];
    misto.set(e.org.cor).lerp(new THREE.Color('#ffffff'), 0.35);
    camadas.forEach((c, i) => {
      mats[i].color.set(c.cor).lerp(misto, turvo);
      mats[i].opacity = c.opacidade + (0.85 - c.opacidade) * turvo;
    });
    (jato.material as THREE.MeshPhysicalMaterial).color.copy(mats[0].color);
  }
  return {
    grupo,
    alvos: { funil: pera, 'funil-torneira': torneira, 'funil-rolha': rolha, 'funil-suporte': suporte },
    setEstado(n) {
      if (!e || n.Vaq + n.Vorg > vq + vo + 1) [vq, vo] = [n.Vaq, n.Vorg]; // o que entra aparece logo
      e = n;
      rolha.position.set(n.rolha ? 0 : 4.6, n.rolha ? ALTURA_FUNIL + 0.3 : ALTURA_FUNIL - 7.2, n.rolha ? 0 : 1.5);
      torneira.rotation.z = (Math.PI / 2) * n.abertura;
      jato.scale.y = Math.max(0.5, Y0 - HASTE - n.alturaQueda);
      desenhar();
    },
    /** 0 = de pé na argola; 1 = invertido, com a torneira para cima e para longe */
    setPose(k, balanco = 0) {
      giro.position.set(0, Y0 + PIVO + 9 * Math.min(1, k * 1.6), 9 * Math.min(1, k * 1.6));
      giro.rotation.z = k * 2.55 + balanco;
      const inv = k > 0.55;
      if (inv !== invertido) { invertido = inv; desenhar(); }
    },
    setTurvo(k) { turvo = k; desenhar(); },
    atualizar(dt) {
      if (!e) return;
      const passo = Math.min(1, dt * 4);
      const falta = vq + vo - e.Vaq - e.Vorg;
      jato.visible = falta > 0.4 || (e.abertura > 0 && e.Vaq + e.Vorg > 0.3);
      if (Math.abs(vq - e.Vaq) + Math.abs(vo - e.Vorg) < 1e-3) return;
      vq += (e.Vaq - vq) * passo;
      vo += (e.Vorg - vo) * passo;
      if (Math.abs(vq - e.Vaq) + Math.abs(vo - e.Vorg) < 0.05) [vq, vo] = [e.Vaq, e.Vorg];
      desenhar();
    },
  };
}
export { CAPACIDADE_FUNIL };

// ---------------- cuba de CCD + lâmpada UV ----------------
export interface Mancha { raia: number; composto: string; fracao: number }
export function cubaCcd(rf: Record<string, number>): Peca & { setPlaca(estado: string, manchas: Mancha[]): void } {
  const grupo = new THREE.Group();
  const cuba = vidro(new THREE.CylinderGeometry(4.4, 4.4, 10.5, 40, 1, true).translate(0, 5.25, 0), { opacity: 0.12 });
  const tampa = vidro(new THREE.CylinderGeometry(4.9, 4.9, 0.4, 40), { opacity: 0.25 });
  tampa.position.y = 10.7;
  const eluente = new THREE.Mesh(new THREE.CylinderGeometry(4.25, 4.25, 0.7, 40).translate(0, 0.4, 0), liquidoMat('#e4eef8', 0.4));
  const { tex, ctx } = canvasTex(300, 480, () => {});
  const placa = new THREE.Mesh(new THREE.BoxGeometry(5, 8, 0.15), [0, 1, 2, 3, 4, 5].map((i) => (i === 4 ? new THREE.MeshBasicMaterial({ map: tex }) : fosco('#f2f3f0', 0.9))));
  placa.position.set(0, 4.7, 0);
  placa.rotation.x = -0.12;
  // lâmpada UV de mão sobre um suporte, ao lado
  const lampada = new THREE.Group();
  const corpo = new THREE.Mesh(caixaArred(13, 3.2, 5, 0.8, 0.25), fosco('#3a414c', 0.45));
  corpo.position.y = 13;
  const janela = new THREE.Mesh(new THREE.BoxGeometry(10, 0.2, 3), new THREE.MeshBasicMaterial({ color: '#2a2440' }));
  janela.position.y = 12.95;
  const pe = new THREE.Mesh(caixaArred(13, 1, 9, 0.8, 0.2), fosco('#dfe4ea', 0.55));
  const col = new THREE.Mesh(new THREE.BoxGeometry(11, 13, 0.8), fosco('#3a414c', 0.5));
  col.position.set(0, 7, -3.6);
  lampada.add(pe, col, corpo, janela);
  lampada.position.x = 16;
  grupo.add(cuba, tampa, eluente, placa, lampada);
  return {
    grupo,
    alvos: { cuba, 'lampada-uv': lampada },
    setPlaca(estado, manchas) {
      placa.visible = estado !== 'vazia';
      const uv = estado === 'revelada';
      placa.position.set(uv ? 16 : 0, uv ? 5.4 : 4.7, uv ? 0.6 : 0);
      (janela.material as THREE.MeshBasicMaterial).color.set(uv ? '#9a7bff' : '#2a2440');
      ctx.fillStyle = uv ? '#9fe39a' : '#f7f7f4';
      ctx.fillRect(0, 0, 300, 480);
      ctx.strokeStyle = '#6b7480';
      ctx.lineWidth = 2;
      const [y0, yf] = [420, 50];
      for (const y of estado === 'aplicada' ? [y0] : [y0, yf]) { ctx.beginPath(); ctx.moveTo(12, y); ctx.lineTo(288, y); ctx.stroke(); }
      for (const m of manchas) {
        if (!uv && m.composto !== 'na') continue; // a olho nu, só a 4-nitroanilina
        const y = estado === 'aplicada' ? y0 : y0 - rf[m.composto] * (y0 - yf);
        ctx.fillStyle = uv ? '#2c3a5e' : '#d9b400';
        ctx.globalAlpha = 0.45 + 0.55 * Math.min(1, m.fracao * 3);
        ctx.beginPath();
        ctx.ellipse(50 + m.raia * 67, y, 15, 12, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1;
      }
      tex.needsUpdate = true;
    },
  };
}
