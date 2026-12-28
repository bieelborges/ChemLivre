// ============================================================
// termometroDigital.ts — termômetro digital com gráfico ao vivo: registrador de mesa, haste com garra e sonda de aço
// ligada por cabo. Serve às bancadas que seguem a temperatura no tempo (calorimetria; depois, crioscopia).
// Origem do grupo = ponto do tampo logo abaixo da sonda. Forma genérica, em escala aproximada. Unidade: cm; frente = +z.
// ============================================================
import * as THREE from 'three';
import { canvasTex, caixaArred, cilindroEntre, easeIO, fosco, metal } from './base';
import type { Peca } from './fabrica';

export interface TelaTermometro {
  /** null = sonda no ar */
  T: number | null;
  pts: { t: number; T: number }[];
  /** eixos do gráfico: fim em s, faixa em °C */
  fim: number;
  faixa: [number, number];
}
export type TermometroDigital = Peca & {
  desenhar(e: TelaTermometro): void;
  /** desce a sonda (ponta em `yDentro`) ou a levanta acima do recipiente */
  setSonda(dentro: boolean, tween?: (dur: number, fn: (k: number) => void) => Promise<void>): void;
};

export function termometroDigital(o: { corpo_cm: number[]; posCorpo: [number, number]; yDentro: number; yFora: number; comprimento: number }): TermometroDigital {
  const [W, H, D] = o.corpo_cm;
  const grupo = new THREE.Group();
  // ---- registrador, com a frente inclinada para quem olha ----
  const aparelho = new THREE.Group();
  const corpo = new THREE.Mesh(caixaArred(W, H, D, 1.1, 0.3), fosco('#e6e9ee', 0.45));
  const moldura = new THREE.Mesh(caixaArred(W - 1.6, H - 3.2, 0.4, 0.5, 0.1), fosco('#232a33', 0.5));
  moldura.position.set(0, 2.5, D / 2 + 0.2);
  const tela = canvasTex(640, 360, () => {});
  const lcd = new THREE.Mesh(new THREE.PlaneGeometry(W - 2.6, H - 4.2), new THREE.MeshBasicMaterial({ map: tela.tex, toneMapped: false }));
  lcd.position.set(0, 2.5 + (H - 3.2) / 2, D / 2 + 0.76);
  aparelho.add(corpo, moldura, lcd);
  ['#2f7bbf', '#7f8a97', '#7f8a97'].forEach((c, i) => {
    const b = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.4, 20).rotateX(Math.PI / 2), fosco(c, 0.5));
    b.position.set(-W / 2 + 2 + i * 1.7, 1.35, D / 2 + 0.45);
    aparelho.add(b);
  });
  aparelho.position.set(o.posCorpo[0], 0, o.posCorpo[1]);
  aparelho.rotation.x = -0.12;
  grupo.add(aparelho);

  // ---- haste atrás do recipiente e garra ----
  const zH = -9;
  const base = new THREE.Mesh(caixaArred(9, 1, 7, 0.6, 0.15), fosco('#59626e', 0.55));
  base.position.set(0, 0, zH);
  const altura = o.yFora + o.comprimento + 3;
  const haste = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, altura, 18), metal());
  haste.position.set(0, altura / 2, zH);
  grupo.add(base, haste);

  // ---- sonda + garra: sobem e descem juntas ----
  const movel = new THREE.Group();
  const aco = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, o.comprimento - 4, 16), metal('#cfd5dc', 0.2));
  aco.position.y = (o.comprimento - 4) / 2;
  const ponta = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 8), metal('#cfd5dc', 0.2));
  const punho = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.36, 4, 18), fosco('#20262e', 0.6));
  punho.position.y = o.comprimento - 2;
  const braco = cilindroEntre(new THREE.Vector3(0, o.comprimento - 2.4, zH), new THREE.Vector3(0, o.comprimento - 2.4, -0.5), 0.28, metal());
  const no = new THREE.Mesh(caixaArred(1.6, 1.6, 1.6, 0.3, 0.1), fosco('#59626e', 0.5));
  no.position.set(0, o.comprimento - 3.2, zH);
  movel.add(aco, ponta, punho, braco, no);
  grupo.add(movel);

  // ---- cabo: refeito quando a sonda muda de altura ----
  const matCabo = fosco('#20262e', 0.7);
  const cabo = new THREE.Mesh(new THREE.BufferGeometry(), matCabo);
  grupo.add(cabo);
  function refazerCabo() {
    const a = new THREE.Vector3(0, movel.position.y + o.comprimento, 0);
    const b = new THREE.Vector3(o.posCorpo[0] - Math.sign(o.posCorpo[0]) * (W / 2), H * 0.55, o.posCorpo[1]);
    const c = new THREE.CatmullRomCurve3([a, a.clone().add(new THREE.Vector3(b.x * 0.12, 2.4, -0.6)), new THREE.Vector3(b.x * 0.62, (a.y + b.y) / 2 + 1, b.z * 0.6), b]);
    cabo.geometry.dispose();
    cabo.geometry = new THREE.TubeGeometry(c, 36, 0.16, 8);
  }
  const pousar = (y: number) => { movel.position.y = y; refazerCabo(); };
  pousar(o.yFora);
  let estaDentro = false;

  function desenhar(e: TelaTermometro) {
    const { ctx: c } = tela;
    c.fillStyle = '#0e1620'; c.fillRect(0, 0, 640, 360);
    c.fillStyle = '#ffffff'; c.font = '700 92px monospace'; c.textAlign = 'left'; c.textBaseline = 'middle';
    c.fillText(e.T === null ? '--,- °C' : `${e.T.toFixed(1).replace('.', ',')} °C`, 28, 62);
    const x0 = 28, x1 = 612, y0 = 340, y1 = 128;
    c.strokeStyle = '#3b4a5c'; c.lineWidth = 2;
    for (let k = 0; k <= 3; k++) { const y = y0 + ((y1 - y0) * k) / 3; c.beginPath(); c.moveTo(x0, y); c.lineTo(x1, y); c.stroke(); }
    if (e.pts.length > 1) {
      c.strokeStyle = '#ffb347'; c.lineWidth = 6; c.lineJoin = 'round'; c.beginPath();
      e.pts.forEach((p, i) => {
        const x = x0 + (p.t / e.fim) * (x1 - x0), y = y0 + ((p.T - e.faixa[0]) / (e.faixa[1] - e.faixa[0])) * (y1 - y0);
        if (i) c.lineTo(x, y); else c.moveTo(x, y);
      });
      c.stroke();
    }
    tela.tex.needsUpdate = true;
  }
  desenhar({ T: null, pts: [], fim: 1, faixa: [0, 1] });

  return {
    grupo,
    alvos: { termometro: aparelho },
    desenhar,
    setSonda(dentro, tween) {
      if (dentro === estaDentro) return;
      estaDentro = dentro;
      const de = movel.position.y, ate = dentro ? o.yDentro : o.yFora;
      if (!tween) return pousar(ate);
      void tween(0.5, (k) => { if (estaDentro === dentro) pousar(de + (ate - de) * easeIO(k)); });
    },
    destruir: () => cabo.geometry.dispose(),
  };
}
