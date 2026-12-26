// ============================================================
// mufla.ts — forno mufla de bancada (genérico, sem marca) e pinça de cadinho.
// Medidas em src/data/lab/pecas-filtracao-estufa.json (sem fonte conferida,
// proporção aproximada). Unidade: cm; base do aparelho em y = 0.
// ============================================================
import * as THREE from 'three';
import type { Peca } from './fabrica';
import { caixaArred, fosco, metal } from './base';
import { limitarTemperatura, pintarDisplay, telaDisplay, textoDisplay } from './estufa';

// ---------- lógica pura (testável sem WebGL) ----------
/**
 * Brilho da câmara a quente. Abaixo de ~525 °C o metal não emite luz visível (ponto de Draper);
 * daí sobe de vermelho-escuro a laranja e amarelo-claro perto de 1100 °C.
 * Devolve cor sRGB (0–255) e intensidade de emissão (0–1).
 */
export function brilhoMufla(C: number): { r: number; g: number; b: number; intensidade: number } {
  const T = Math.max(0, C);
  if (T < 525) return { r: 0, g: 0, b: 0, intensidade: 0 };
  const k = Math.min(1, (T - 525) / (1100 - 525));
  // vermelho-escuro (525 °C) → laranja (~800) → amarelo-alaranjado (1100)
  const r = Math.round(120 + 135 * Math.min(1, k * 2.2));
  const g = Math.round(20 + 190 * Math.pow(k, 1.3));
  const b = Math.round(10 + 70 * Math.pow(k, 3));
  return { r, g, b, intensidade: 0.25 + 0.75 * k };
}
export const corCss = (c: { r: number; g: number; b: number }) => `rgb(${c.r}, ${c.g}, ${c.b})`;

export interface DadosMufla {
  largura_cm: number;
  altura_cm: number;
  profundidade_cm: number;
  camara_largura_cm: number;
  camara_altura_cm: number;
  camara_profundidade_cm: number;
  temperatura_max_C: number;
}

export function mufla(d: DadosMufla): Peca & {
  setPorta(aberta: boolean): void;
  setTemperatura(C: number): void;
  setLigada(b: boolean): void;
  colocar(item: THREE.Object3D): void;
  retirar(): THREE.Object3D | null;
  setPorDentro(b: boolean): void;
} {
  const W = d.largura_cm;
  const H = d.altura_cm;
  const D = d.profundidade_cm;
  const cw = d.camara_largura_cm;
  const ch = d.camara_altura_cm;
  const cd = d.camara_profundidade_cm;
  const zF = D / 2;
  const hPes = 1.2;
  const grupo = new THREE.Group();
  const alvos: Record<string, THREE.Object3D> = {};
  const yCam0 = hPes + 6; // câmara sobre a base; painel de comando fica acima
  const yCam1 = yCam0 + ch;
  const yPainel = yCam1 + 3; // faixa de comando acima da câmara
  const xCam = -W / 2 + (cw + 14) / 2 + 3; // câmara à esquerda; coluna de comando à direita

  // ---- carcaça pintada (cinza claro) com cavidade frontal ----
  const matCasca = new THREE.MeshStandardMaterial({ color: '#c9ced5', roughness: 0.5, metalness: 0.1, transparent: true, opacity: 1 });
  const casca = new THREE.Group();
  const tijolo = new THREE.MeshStandardMaterial({ color: '#e8dcc2', roughness: 0.95, emissive: new THREE.Color('#000000') });
  const parede = (w: number, h: number, p: number, x: number, y: number, z: number, mat: THREE.Material = matCasca) => {
    const m = new THREE.Mesh(caixaArred(w, h, p, 0.4, 0.12), mat);
    m.position.set(x, y, z);
    casca.add(m);
    return m;
  };
  const eIso = 3.5; // isolamento refratário ao redor da câmara
  // blocos da carcaça em volta da câmara (frente aberta na cavidade)
  parede(W, yCam0 - hPes, D, 0, hPes, 0);
  parede(W, H - yCam1, D, 0, yCam1, 0);
  parede(xCam - cw / 2 + W / 2, ch, D, (-W / 2 + xCam - cw / 2) / 2, yCam0, 0); // esquerda
  parede(W / 2 - (xCam + cw / 2), ch, D, (W / 2 + xCam + cw / 2) / 2, yCam0, 0); // direita (coluna de comando)
  const fundoC = new THREE.Mesh(new THREE.BoxGeometry(cw, ch, 1), matCasca);
  fundoC.position.set(xCam, yCam0 + ch / 2, zF - cd - 0.5);
  const traseira = new THREE.Mesh(new THREE.BoxGeometry(W, H - hPes, 0.8), matCasca);
  traseira.position.set(0, hPes + (H - hPes) / 2, -zF + 0.4);
  casca.add(fundoC, traseira);
  grupo.add(casca);
  alvos.mufla = casca;
  void eIso;
  for (const [x, z] of [[-W / 2 + 3, -D / 2 + 3], [W / 2 - 3, -D / 2 + 3], [-W / 2 + 3, D / 2 - 3], [W / 2 - 3, D / 2 - 3]]) {
    const p = new THREE.Mesh(new THREE.CylinderGeometry(1, 1.2, hPes, 12), fosco('#2b3038', 0.7));
    p.position.set(x, hPes / 2, z);
    grupo.add(p);
  }

  // ---- câmara refratária (visível com a porta aberta) ----
  const dentro = new THREE.Group();
  const matRef = new THREE.MeshStandardMaterial({ color: '#e8dcc2', roughness: 0.95, side: THREE.BackSide, emissive: new THREE.Color('#000000') });
  const camara = new THREE.Mesh(new THREE.BoxGeometry(cw - 0.2, ch - 0.2, cd - 0.2), matRef);
  camara.position.set(xCam, yCam0 + ch / 2, zF - cd / 2 - 0.4);
  dentro.add(camara);
  // soleira (laje de apoio) e resistências em espiral nas paredes laterais
  const matLaje = new THREE.MeshStandardMaterial({ color: '#d4c7a8', roughness: 0.9, emissive: new THREE.Color('#000000') });
  const laje = new THREE.Mesh(new THREE.BoxGeometry(cw - 1.0, 0.6, cd - 1.2), matLaje);
  laje.position.set(xCam, yCam0 + 1.0, zF - cd / 2 - 0.4);
  dentro.add(laje);
  const matFio = new THREE.MeshStandardMaterial({ color: '#6d6f73', metalness: 0.7, roughness: 0.5, emissive: new THREE.Color('#000000') });
  for (const s of [-1, 1]) {
    for (let i = 0; i < 4; i++) {
      const fio = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, cd - 2.5, 8), matFio);
      fio.rotation.x = Math.PI / 2;
      fio.position.set(xCam + s * (cw / 2 - 0.5), yCam0 + 2.6 + i * 2.6, zF - cd / 2 - 0.4);
      dentro.add(fio);
    }
  }
  // luz da câmara: ponto laranja para iluminar o que está dentro
  const luz = new THREE.PointLight('#ff7a1a', 0, 30, 2);
  luz.position.set(xCam, yCam0 + ch * 0.6, zF - cd * 0.5);
  dentro.add(luz);
  grupo.add(dentro);
  const slot = new THREE.Vector3(xCam, yCam0 + 1.3, zF - cd * 0.55);

  // ---- porta: bloco refratário com moldura de aço, dobradiça embaixo (abre para baixo) ----
  const dobr = new THREE.Group();
  dobr.position.set(xCam, yCam0 - 0.3, zF + 0.4);
  const matPorta = new THREE.MeshStandardMaterial({ color: '#8f969f', roughness: 0.4, metalness: 0.5, transparent: true, opacity: 1 });
  const wP = cw + 2;
  const hP = ch + 1.4;
  const porta = new THREE.Mesh(caixaArred(wP, hP, 1.8, 0.4, 0.15), matPorta);
  porta.position.set(0, 0, 0.9);
  const interior = new THREE.Mesh(new THREE.BoxGeometry(wP - 2, hP - 2, 0.3), tijolo);
  interior.position.set(0, hP / 2, 0.05);
  const puxa = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.35, wP * 0.6, 12), fosco('#1b1d21', 0.6));
  puxa.rotation.z = Math.PI / 2;
  puxa.position.set(0, hP - 1.2, 2.8);
  for (const s of [-1, 1]) {
    const suporte = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 1.6, 10), fosco('#1b1d21', 0.6));
    suporte.rotation.x = Math.PI / 2;
    suporte.position.set(s * wP * 0.3, hP - 1.2, 2.0);
    dobr.add(suporte);
  }
  dobr.add(porta, interior, puxa);
  grupo.add(dobr);
  alvos['mufla-porta'] = dobr;

  // ---- painel de comando (display e botões) na coluna direita ----
  const xPan = xCam + cw / 2 + (W / 2 - (xCam + cw / 2)) / 2;
  const painel = new THREE.Mesh(new THREE.PlaneGeometry(W / 2 - (xCam + cw / 2) - 1.2, ch + 4), fosco('#2b3038', 0.5));
  painel.position.set(xPan, yCam0 + ch / 2, zF + 0.05);
  grupo.add(painel);
  let ligada = false;
  let C = 0;
  const cor = '#ff9a3c';
  const tela = telaDisplay(256, 112, (ctx, w, h) => pintarDisplay(ctx, w, h, textoDisplay(C, false), cor));
  const display = new THREE.Mesh(new THREE.PlaneGeometry(7, 3), new THREE.MeshBasicMaterial({ map: tela.tex, color: tela.tex ? '#ffffff' : '#10140f', toneMapped: false }));
  display.position.set(xPan, yCam0 + ch - 0.6, zF + 0.1);
  grupo.add(display);
  alvos['mufla-display'] = display;
  const led = new THREE.Mesh(new THREE.CircleGeometry(0.4, 14), new THREE.MeshBasicMaterial({ color: '#3a4a3a' }));
  led.position.set(xPan - 2.2, yCam0 + ch / 2 - 1.8, zF + 0.1);
  grupo.add(led);
  const botao = new THREE.Mesh(new THREE.CylinderGeometry(1.3, 1.4, 0.8, 22), fosco('#3a3f47', 0.45));
  botao.rotation.x = Math.PI / 2;
  botao.position.set(xPan + 1.0, yCam0 + ch / 2 - 2.4, zF + 0.4);
  grupo.add(botao);
  void yPainel;

  // ---- estado e animação ----
  let ang = 0;
  let angAlvo = 0;
  let porDentro = false;
  let item: THREE.Object3D | null = null;
  function aplicarBrilho() {
    const b = ligada ? brilhoMufla(C) : { r: 0, g: 0, b: 0, intensidade: 0 };
    const cc = new THREE.Color(b.r / 255, b.g / 255, b.b / 255).convertSRGBToLinear();
    for (const m of [matRef, matLaje, matFio]) {
      m.emissive.copy(cc);
      m.emissiveIntensity = b.intensidade;
    }
    luz.intensity = b.intensidade * 60;
    luz.color.copy(cc.r + cc.g + cc.b > 0 ? cc : new THREE.Color('#ff7a1a'));
    (led.material as THREE.MeshBasicMaterial).color.set(ligada ? '#ffb02e' : '#3a4a3a');
    tela.redesenhar?.((ctx, w, h) => pintarDisplay(ctx, w, h, textoDisplay(C, ligada), cor));
  }
  aplicarBrilho();

  return {
    grupo,
    alvos,
    setPorta(aberta) {
      angAlvo = aberta ? Math.PI * 0.5 : 0; // a porta baixa 90° e vira bandeja de apoio
    },
    setTemperatura(t) {
      C = limitarTemperatura(t, d.temperatura_max_C);
      aplicarBrilho();
    },
    setLigada(b) {
      ligada = b;
      aplicarBrilho();
    },
    colocar(o) {
      item?.removeFromParent();
      o.position.copy(slot);
      dentro.add(o);
      item = o;
    },
    retirar() {
      const o = item;
      o?.removeFromParent();
      item = null;
      return o;
    },
    setPorDentro(b) {
      porDentro = b;
      matCasca.opacity = b ? 0.2 : 1;
      matPorta.opacity = b ? 0.2 : 1;
      matCasca.depthWrite = !b;
    },
    atualizar(dt) {
      void porDentro;
      if (Math.abs(ang - angAlvo) > 1e-3) {
        ang += (angAlvo - ang) * Math.min(1, dt * 5);
        dobr.rotation.x = ang;
      }
    },
  };
}

// ---------------- pinça de cadinho (aço, braços cruzados em X) ----------------
export function pincaDeCadinho(comprimento_mm = 300): Peca {
  const L = comprimento_mm / 10;
  const grupo = new THREE.Group();
  const aco = metal('#aab2bc', 0.3);
  // dois braços planos que se cruzam no pivô a ~1/3 do comprimento e se abrem na ponta curva
  const pivo = L * 0.35;
  for (const s of [-1, 1]) {
    const curva = new THREE.CatmullRomCurve3([
      new THREE.Vector3(s * 0.5, 0, 0),
      new THREE.Vector3(s * 0.35, 0, pivo * 0.5),
      new THREE.Vector3(0, 0, pivo),
      new THREE.Vector3(-s * 0.9, 0, pivo + (L - pivo) * 0.5),
      new THREE.Vector3(-s * 1.8, 0, L),
    ]);
    const braco = new THREE.Mesh(new THREE.TubeGeometry(curva, 24, 0.13, 8), aco);
    grupo.add(braco);
    const ponta = new THREE.Mesh(new THREE.SphereGeometry(0.2, 8, 6), aco);
    ponta.position.set(-s * 1.8, 0, L);
    grupo.add(ponta);
  }
  const rebite = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.4, 12), metal('#7d8794', 0.4));
  rebite.position.set(0, 0, pivo);
  grupo.add(rebite);
  grupo.position.y = 0.2; // apoiada sobre o tampo
  return { grupo, alvos: { pinca: grupo } };
}
