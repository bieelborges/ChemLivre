// ============================================================
// micropipeta.ts — peças da pipetagem fina, para as bancadas de bioquímica:
//  • suporte com duas micropipetas (20–200 e 100–1000 µL), êmbolo que desce e visor de volume;
//  • estante de cubetas em duas fileiras (as cubetas são as de vidraria.ts);
//  • bloco frio com o microtubo da enzima.
// Formas genéricas, em escala aproximada. Unidade: cm; base em y = 0; frente = +z.
// ============================================================
import * as THREE from 'three';
import { caixaArred, canvasTex, easeIO, fosco, liquidoMat, metal, vidro } from './base';
import type { Peca } from './fabrica';

export type QualPipeta = 'p200' | 'p1000';
const CORES: Record<QualPipeta, string> = { p200: '#e2b93b', p1000: '#3b78c9' };

function umaPipeta(qual: QualPipeta) {
  const grupo = new THREE.Group();
  const corpo = fosco('#eef1f4', 0.45);
  const cor = fosco(CORES[qual], 0.5);
  const torno = (p: [number, number][], m: THREE.Material) => new THREE.Mesh(new THREE.LatheGeometry(p.map(([x, y]) => new THREE.Vector2(x, y)), 24), m);
  // de baixo para cima: ponteira, cone, haste, punho com apoio de dedo, êmbolo
  const larga = qual === 'p1000' ? 1.35 : 1;
  const ponteira = torno([[0.05, 0], [0.09, 0], [0.24 * larga, 3.2], [0.32 * larga, 4.8], [0.28 * larga, 4.8], [0.05, 0.05]], new THREE.MeshStandardMaterial({ color: CORES[qual], transparent: true, opacity: 0.6, roughness: 0.3 }));
  const cone = torno([[0.001, 4.4], [0.2, 4.4], [0.3, 6], [0.5, 11], [0.8, 12.4], [0.001, 12.4]], corpo);
  const punho = torno([[0.001, 12.2], [1, 12.4], [1.18, 14], [1.1, 18], [1.25, 20.2], [1.05, 21], [0.001, 21]], corpo);
  const apoio = new THREE.Mesh(caixaArred(1, 0.5, 2.6, 0.2, 0.1), corpo);
  apoio.position.set(0, 19.6, -1.6);
  const faixa = new THREE.Mesh(new THREE.TorusGeometry(1.16, 0.12, 8, 28).rotateX(Math.PI / 2), cor);
  faixa.position.y = 13.2;
  const embolo = new THREE.Group();
  const haste = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 2.6, 14), metal());
  haste.position.y = 22;
  const botao = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.68, 0.9, 20), cor);
  botao.position.y = 23.6;
  embolo.add(haste, botao);
  const t = canvasTex(64, 128, () => {});
  const visor = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 2.2), new THREE.MeshBasicMaterial({ map: t.tex }));
  visor.position.set(0, 16.2, 1.17);
  const escrever = (v: number) => {
    const c = t.ctx;
    c.fillStyle = '#10151b'; c.fillRect(0, 0, 64, 128);
    c.fillStyle = '#ffffff'; c.font = '700 40px monospace'; c.textAlign = 'center'; c.textBaseline = 'middle';
    // o visor real traz um algarismo por linha, de cima para baixo
    String(v).padStart(qual === 'p1000' ? 4 : 3, '0').slice(0, 3).split('').forEach((a, i) => c.fillText(a, 32, 24 + i * 40));
    t.tex.needsUpdate = true;
  };
  escrever(qual === 'p1000' ? 1000 : 200);
  grupo.add(ponteira, cone, punho, apoio, faixa, embolo, visor);
  return { grupo, embolo, botao, escrever };
}

export type Micropipetas = Peca & {
  setVolume(uL: number, qual: QualPipeta): void;
  /** leva a pipeta até `ponto` (coordenadas do mundo), aperta o êmbolo e volta */
  dispensar(qual: QualPipeta, ponto: THREE.Vector3, tween: (dur: number, fn: (k: number) => void) => Promise<void>): Promise<void>;
};
export function micropipetas(): Micropipetas {
  const grupo = new THREE.Group();
  const cinza = fosco('#c9d0d8', 0.5);
  const base = new THREE.Mesh(caixaArred(13, 1, 9, 0.8, 0.2), cinza);
  const haste = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 21, 18), metal());
  haste.position.set(0, 11, -2.4);
  const barra = new THREE.Mesh(caixaArred(11, 1, 1.6, 0.3, 0.1), cinza);
  barra.position.set(0, 20.4, -2.2);
  grupo.add(base, haste, barra);
  const p = { p200: umaPipeta('p200'), p1000: umaPipeta('p1000') };
  const casa = { p200: new THREE.Vector3(-3.4, 3, 0.2), p1000: new THREE.Vector3(3.4, 3, 0.2) };
  for (const q of ['p200', 'p1000'] as const) {
    p[q].grupo.position.copy(casa[q]);
    grupo.add(p[q].grupo);
  }
  return {
    grupo,
    alvos: { micropipeta: grupo },
    setVolume(uL, qual) {
      p[qual].escrever(uL);
      p[qual].botao.rotation.y = uL / 40;
    },
    async dispensar(qual, ponto, tween) {
      const { grupo: g, embolo } = p[qual];
      const de = casa[qual];
      const ate = grupo.worldToLocal(ponto.clone());
      const alto = Math.max(de.y, ate.y) + 9;
      const vai = (a: THREE.Vector3, b: THREE.Vector3) => (k: number) => {
        // sobe, anda e desce, num arco só
        g.position.lerpVectors(a, b, easeIO(k));
        g.position.y += Math.sin(k * Math.PI) * (alto - Math.max(a.y, b.y));
      };
      await tween(0.55, vai(de, ate));
      await tween(0.18, (k) => (embolo.position.y = -1.1 * k));
      await tween(0.14, (k) => (embolo.position.y = -1.1 * (1 - k)));
      await tween(0.45, vai(ate, de));
      g.position.copy(de);
    },
  };
}

/** Estante de cubetas: devolve a posição (local) de cada casa; as cubetas entram de fora. */
export function estanteCubetas(colunas: number, fileiras = 2, passo = 3.2): Peca & { casa(fileira: number, coluna: number): THREE.Vector3 } {
  const grupo = new THREE.Group();
  const mat = fosco('#dfe4ea', 0.55);
  const larg = colunas * passo + 1.4;
  const prof = 4.6;
  for (let f = 0; f < fileiras; f++) {
    // a fileira de trás fica num degrau, para não se esconder atrás da da frente
    const y = (fileiras - 1 - f) * 2.6;
    const z = (f - (fileiras - 1) / 2) * prof;
    const bloco = new THREE.Mesh(caixaArred(larg, 1 + y, prof, 0.3, 0.12), mat);
    bloco.position.set(0, 0, z);
    const frente = new THREE.Mesh(caixaArred(larg, 0.9, 0.4, 0.15, 0.06), mat);
    frente.position.set(0, y + 0.9, z + 1.2);
    grupo.add(bloco, frente);
  }
  return {
    grupo,
    alvos: { estante: grupo },
    casa: (f, c) => new THREE.Vector3((c - (colunas - 1) / 2) * passo, (fileiras - 1 - f) * 2.6 + 0.72, (f - (fileiras - 1) / 2) * prof),
  };
}

/** Bloco frio com o microtubo da enzima; `setNoGelo(false)` põe o tubo de pé ao lado, fora do bloco. */
export function blocoFrio(): Peca & { setNoGelo(on: boolean): void } {
  const grupo = new THREE.Group();
  const bloco = new THREE.Mesh(caixaArred(9, 4, 7, 0.8, 0.25), fosco('#5b9bd5', 0.45));
  grupo.add(bloco);
  const furo = new THREE.CylinderGeometry(0.62, 0.62, 0.06, 20);
  for (let i = 0; i < 6; i++) {
    const m = new THREE.Mesh(furo, fosco('#2f5f8f', 0.7));
    m.position.set(-2.8 + (i % 3) * 2.8, 4.02, i < 3 ? -1.6 : 1.6);
    grupo.add(m);
  }
  const tubo = new THREE.Group();
  const perfil = ([[0.001, 0], [0.2, 0.05], [0.5, 1.6], [0.52, 3.6], [0.44, 3.6], [0.42, 1.65], [0.001, 0.12]] as [number, number][]).map(([x, y]) => new THREE.Vector2(x, y));
  const liq = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.16, 1.5, 16), liquidoMat('#e9f1f8', 0.6));
  liq.position.y = 0.95;
  const tampa = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.62, 0.28, 20), fosco('#d9534f', 0.5));
  tampa.position.y = 3.74;
  tubo.add(vidro(new THREE.LatheGeometry(perfil, 24), { opacity: 0.25 }), liq, tampa);
  grupo.add(tubo);
  const setNoGelo = (on: boolean) => tubo.position.set(on ? 0 : 6.4, on ? 1.9 : 0, on ? 1.6 : 2);
  setNoGelo(true);
  return { grupo, alvos: { enzima: grupo }, setNoGelo };
}
