// ============================================================
// estufa.ts — estufa de secagem de bancada (genérica, sem marca) e
// recipientes de secagem: cadinho de porcelana, pesa-filtro e dessecador.
// Medidas em src/data/lab/pecas-filtracao-estufa.json (sem fonte conferida,
// proporção aproximada). Unidade: cm; base do aparelho em y = 0.
// ============================================================
import * as THREE from 'three';
import type { Peca } from './fabrica';
import { caixaArred, canvasTex, fosco, liquidoMat, metal, vidro } from './base';

const mm = (v: number) => v / 10;

/** Tela de display em canvas; fora do navegador (testes em node) devolve null e o material fica sem textura. */
export function telaDisplay(w: number, h: number, desenhar: (ctx: CanvasRenderingContext2D, w: number, h: number) => void) {
  if (typeof document === 'undefined') return { tex: null as THREE.CanvasTexture | null, redesenhar: () => {} };
  const t = canvasTex(w, h, desenhar);
  return {
    tex: t.tex as THREE.CanvasTexture | null,
    redesenhar(nova: (ctx: CanvasRenderingContext2D, w: number, h: number) => void) {
      nova(t.ctx, w, h);
      t.tex.needsUpdate = true;
    },
  };
}

/** Texto do display de 7 segmentos (aproximado por fonte monoespaçada): temperatura inteira ou "---". */
export function textoDisplay(C: number, ligada: boolean): string {
  if (!ligada) return '---';
  return String(Math.round(Math.max(0, C))).padStart(3, ' ');
}
/** Limita o setpoint ao intervalo de trabalho do aparelho. */
export const limitarTemperatura = (C: number, max: number) => Math.min(max, Math.max(0, C));

export interface DadosEstufa {
  largura_cm: number;
  altura_cm: number;
  profundidade_cm: number;
  camara_largura_cm: number;
  camara_altura_cm: number;
  camara_profundidade_cm: number;
  prateleiras: number;
}

export function pintarDisplay(ctx: CanvasRenderingContext2D, w: number, h: number, texto: string, cor: string) {
  ctx.fillStyle = '#10140f';
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = cor;
  ctx.font = `700 ${Math.round(h * 0.62)}px monospace`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(texto, w * 0.42, h * 0.52);
  ctx.font = `600 ${Math.round(h * 0.3)}px sans-serif`;
  ctx.fillText('°C', w * 0.88, h * 0.5);
}

type ControleForno = {
  setPorta(aberta: boolean): void;
  setTemperatura(C: number): void;
  setLigada(b: boolean): void;
  colocar(item: THREE.Object3D, prateleira: number): void;
  retirar(): THREE.Object3D | null;
};

export function estufa(d: DadosEstufa): Peca & ControleForno & { setPorDentro(b: boolean): void } {
  const W = d.largura_cm;
  const H = d.altura_cm;
  const D = d.profundidade_cm;
  const cw = d.camara_largura_cm;
  const ch = d.camara_altura_cm;
  const cd = d.camara_profundidade_cm;
  const grupo = new THREE.Group();
  const alvos: Record<string, THREE.Object3D> = {};
  const aço = '#cfd5dc';
  const zF = D / 2;
  const hPes = 1.5;
  const yFaixa = H - 9; // faixa de comando no alto da frente
  const yCam0 = hPes + (yFaixa - hPes - ch) / 2; // câmara centrada entre pés e faixa
  const yCam1 = yCam0 + ch;
  const t = 1.2; // parede da câmara interna (aço inox, simplificada)

  // ---- carcaça externa: 5 painéis com cavidade frontal (a frente é a porta) ----
  const casca = new THREE.Group();
  const matCasca = new THREE.MeshStandardMaterial({ color: aço, roughness: 0.45, metalness: 0.15, transparent: true, opacity: 1 });
  const painel = (w: number, h: number, p: number, x: number, y: number, z: number) => {
    const m = new THREE.Mesh(caixaArred(w, h, p, 0.4, 0.12), matCasca);
    m.position.set(x, y, z); // caixaArred nasce com a base em y = 0
    casca.add(m);
    return m;
  };
  // caixaArred: base em y=0, centrada em x e z; (w, h, p) = largura, altura, profundidade
  painel(W, yCam0 - hPes, D, 0, hPes, 0); // fundo (sob a câmara)
  painel(W, H - yCam1, D, 0, yCam1, 0); // teto + faixa de comando
  painel((W - cw) / 2, ch, D, -(W + cw) / 4, yCam0, 0); // lateral esquerda
  painel((W - cw) / 2, ch, D, (W + cw) / 4, yCam0, 0); // lateral direita
  const fundoParede = new THREE.Mesh(new THREE.BoxGeometry(cw, ch, 0.8), matCasca);
  fundoParede.position.set(0, yCam0 + ch / 2, zF - cd - 0.4);
  casca.add(fundoParede);
  const traseira = new THREE.Mesh(new THREE.BoxGeometry(W, H - hPes, 0.8), matCasca);
  traseira.position.set(0, hPes + (H - hPes) / 2, -zF + 0.4);
  casca.add(traseira);
  grupo.add(casca);
  alvos.estufa = casca;
  // pés
  for (const [x, z] of [[-W / 2 + 3, -D / 2 + 3], [W / 2 - 3, -D / 2 + 3], [-W / 2 + 3, D / 2 - 3], [W / 2 - 3, D / 2 - 3]]) {
    const p = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.3, hPes, 14), fosco('#2b3038', 0.7));
    p.position.set(x, hPes / 2, z);
    grupo.add(p);
  }

  // ---- interior: forro escuro, resistência no fundo, suportes e prateleiras de grade ----
  const dentro = new THREE.Group();
  const forro = new THREE.Mesh(new THREE.BoxGeometry(cw - 0.2, ch - 0.2, cd - 0.2), new THREE.MeshStandardMaterial({ color: '#9aa3ae', roughness: 0.5, metalness: 0.5, side: THREE.BackSide }));
  forro.position.set(0, yCam0 + ch / 2, zF - cd / 2 - 0.2);
  dentro.add(forro);
  const resist = new THREE.Mesh(new THREE.TorusGeometry(2.2, 0.12, 8, 30, Math.PI * 2).scale(1, 1, 1), new THREE.MeshStandardMaterial({ color: '#7a2f1a', emissive: new THREE.Color('#000000'), roughness: 0.6 }));
  resist.rotation.x = Math.PI / 2;
  resist.position.set(0, yCam0 + 0.7, zF - cd + 4);
  dentro.add(resist);
  const nP = Math.max(1, d.prateleiras);
  const yPrat = Array.from({ length: nP }, (_, i) => yCam0 + (ch * (i + 1)) / (nP + 1) - 2);
  const zCentro = zF - cd / 2 - 0.2;
  const slotY: number[] = [];
  yPrat.forEach((y) => {
    const g = new THREE.Group();
    const aro = new THREE.Mesh(new THREE.BoxGeometry(cw - 3, 0.2, cd - 3), new THREE.MeshBasicMaterial({ visible: false }));
    g.add(aro);
    const fio = metal('#b8c0c9', 0.35);
    for (let i = 0; i <= 12; i++) {
      const b = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, cd - 3, 6), fio);
      b.rotation.x = Math.PI / 2;
      b.position.x = -(cw - 3) / 2 + (i / 12) * (cw - 3);
      g.add(b);
    }
    for (const z of [-(cd - 3) / 2, (cd - 3) / 2, 0]) {
      const b = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, cw - 3, 6), fio);
      b.rotation.z = Math.PI / 2;
      b.position.z = z;
      g.add(b);
    }
    g.position.set(0, y, zCentro);
    dentro.add(g);
    slotY.push(y);
    // trilhos laterais
    for (const s of [-1, 1]) {
      const trilho = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.4, cd - 2), fosco('#7d8794', 0.4, 0.6));
      trilho.position.set(s * (cw / 2 - 0.3), y - 0.3, zCentro);
      dentro.add(trilho);
    }
  });
  grupo.add(dentro);

  // ---- porta (dobradiça no lado esquerdo; abre para a esquerda) ----
  const dobr = new THREE.Group();
  dobr.position.set(-cw / 2 - 1.2, yCam0 - 1.2, zF + 0.0);
  const matPorta = new THREE.MeshStandardMaterial({ color: aço, roughness: 0.4, metalness: 0.25, transparent: true, opacity: 1 });
  const wPorta = cw + 2.4;
  const hPorta = ch + 2.4;
  const porta = new THREE.Mesh(caixaArred(wPorta, hPorta, 2.2, 0.5, 0.2), matPorta);
  porta.position.set(wPorta / 2, 0, 0.8);
  dobr.add(porta);
  const janelaP = new THREE.Mesh(new THREE.BoxGeometry(wPorta - 8, hPorta - 8, 0.1), new THREE.MeshStandardMaterial({ color: '#2b3038', roughness: 0.2, metalness: 0.4, transparent: true, opacity: 0.9 }));
  janelaP.position.set(wPorta / 2, hPorta / 2, 2.0);
  dobr.add(janelaP);
  const puxador = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.4, 7, 12), metal('#c9ced5', 0.3));
  puxador.position.set(wPorta - 2.2, hPorta / 2, 3.3);
  const apoios = [1.5, 5.5].map((o) => {
    const s = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 1.8, 10), metal('#c9ced5', 0.3));
    s.rotation.x = Math.PI / 2;
    s.position.set(wPorta - 2.2, hPorta / 2 - 3.5 + o, 2.5);
    return s;
  });
  dobr.add(puxador, ...apoios);
  grupo.add(dobr);
  alvos['estufa-porta'] = dobr;

  // ---- faixa de comando: display e botões ----
  const faixa = new THREE.Mesh(new THREE.PlaneGeometry(W - 6, 6.4), fosco('#2b3038', 0.5));
  faixa.position.set(0, yFaixa + 4.6, zF + 0.05);
  grupo.add(faixa);
  let ligada = false;
  let setpoint = 105; // 105 °C: faixa usual de secagem
  const verde = '#8dff8d';
  const tela = telaDisplay(256, 112, (ctx, w, h) => pintarDisplay(ctx, w, h, textoDisplay(setpoint, false), verde));
  const matDisplay = new THREE.MeshBasicMaterial({ map: tela.tex, color: tela.tex ? '#ffffff' : '#10140f', toneMapped: false });
  const display = new THREE.Mesh(new THREE.PlaneGeometry(9, 3.9), matDisplay);
  display.position.set(-8, yFaixa + 4.6, zF + 0.1);
  grupo.add(display);
  alvos['estufa-display'] = display;
  const led = new THREE.Mesh(new THREE.CircleGeometry(0.45, 14), new THREE.MeshBasicMaterial({ color: '#3a4a3a' }));
  led.position.set(6, yFaixa + 5.8, zF + 0.1);
  grupo.add(led);
  for (let i = 0; i < 3; i++) {
    const b = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.2, 0.7, 20), fosco('#3a3f47', 0.45));
    b.rotation.x = Math.PI / 2;
    b.position.set(9 + i * 4.2, yFaixa + 4.2, zF + 0.4);
    grupo.add(b);
  }

  // ---- estado e animação ----
  let anguloAlvo = 0;
  let angulo = 0;
  let porDentro = false;
  const itens: Record<number, THREE.Object3D | null> = {};
  let ultimo = -1;
  function redesenhar() {
    tela.redesenhar?.((ctx, w, h) => pintarDisplay(ctx, w, h, textoDisplay(setpoint, ligada), verde));
    (led.material as THREE.MeshBasicMaterial).color.set(ligada ? '#ffb02e' : '#3a4a3a');
    (resist.material as THREE.MeshStandardMaterial).emissive.set(ligada ? '#ff4a10' : '#000000');
    (resist.material as THREE.MeshStandardMaterial).emissiveIntensity = ligada ? Math.min(1, setpoint / 250) : 0;
  }
  redesenhar();

  return {
    grupo,
    alvos,
    setPorta(aberta) {
      anguloAlvo = aberta ? -Math.PI * 0.62 : 0; // ≈ 112°, a porta fica ao lado sem bater no fundo
    },
    setTemperatura(C) {
      setpoint = limitarTemperatura(C, 300);
      redesenhar();
    },
    setLigada(b) {
      ligada = b;
      redesenhar();
    },
    colocar(item, prateleira) {
      const i = Math.min(nP - 1, Math.max(0, Math.round(prateleira)));
      itens[i]?.removeFromParent();
      item.position.set(0, slotY[i] + 0.15, zCentro);
      dentro.add(item);
      itens[i] = item;
      ultimo = i;
    },
    retirar() {
      if (ultimo < 0) return null;
      const o = itens[ultimo] ?? null;
      o?.removeFromParent();
      itens[ultimo] = null;
      ultimo = -1;
      return o;
    },
    /** por dentro: carcaça e porta translúcidas, para ver câmara, resistência e prateleiras */
    setPorDentro(b) {
      porDentro = b;
      matCasca.opacity = b ? 0.18 : 1;
      matPorta.opacity = b ? 0.15 : 1;
      matCasca.depthWrite = !b;
    },
    atualizar(dt) {
      if (Math.abs(angulo - anguloAlvo) > 1e-3) {
        angulo += (anguloAlvo - angulo) * Math.min(1, dt * 5);
        dobr.rotation.y = angulo;
      }
      void porDentro;
    },
  };
}

// ---------------- cadinho de porcelana (forma baixa) ----------------
export function cadinho(d: { diametro_boca_mm: number; diametro_base_mm: number; altura_mm: number }): {
  grupo: THREE.Group;
  setConteudo(corHex: string, nivel: number): void;
  setQuente(b: boolean): void;
} {
  const Rb = mm(d.diametro_boca_mm) / 2;
  const Rf = mm(d.diametro_base_mm) / 2;
  const h = mm(d.altura_mm);
  const e = 0.15;
  const ext: [number, number][] = [[0.001, 0], [Rf, 0], [Rf + 0.1, 0.1], [Rb - 0.2, h - 0.2], [Rb, h - 0.05], [Rb + 0.12, h]];
  const int: [number, number][] = [[Rb - 0.08, h], [Rb - e - 0.05, h - 0.1], [Rf - 0.05, e + 0.1], [0.001, e]];
  const mat = new THREE.MeshStandardMaterial({ color: '#f4f1ea', roughness: 0.22, emissive: new THREE.Color('#000000') });
  const corpo = new THREE.Mesh(new THREE.LatheGeometry([...ext, ...int].map(([x, y]) => new THREE.Vector2(x, y)), 40), mat);
  const grupo = new THREE.Group();
  grupo.add(corpo);
  const matC = new THREE.MeshStandardMaterial({ color: '#888888', roughness: 0.9 });
  const cont = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 1, 28), matC);
  cont.visible = false;
  cont.scale.setScalar(0.001);
  grupo.add(cont);
  return {
    grupo,
    setConteudo(corHex, nivel) {
      const f = Math.min(1, Math.max(0, nivel));
      cont.visible = f > 0.001;
      matC.color.set(corHex);
      const hh = f * (h - e - 0.3);
      const r = Rf + (Rb - Rf) * ((e + hh / 2) / h) - 0.12;
      cont.scale.set(Math.max(0.1, r), Math.max(0.001, hh), Math.max(0.1, r));
      cont.position.y = e + hh / 2;
    },
    setQuente(b) {
      mat.emissive.set(b ? '#ff6a1a' : '#000000');
      mat.emissiveIntensity = b ? 0.8 : 0;
    },
  };
}

// ---------------- pesa-filtro de vidro com tampa esmerilhada ----------------
export function pesaFiltro(d: { diametro_mm: number; altura_mm: number }): {
  grupo: THREE.Group;
  setConteudo(corHex: string, nivel: number): void;
  setTampa(aberta: boolean): void;
} {
  const R = mm(d.diametro_mm) / 2;
  const h = mm(d.altura_mm);
  const grupo = new THREE.Group();
  const perfil = [[0.001, 0], [R - 0.2, 0], [R, 0.2], [R, h], [R - 0.15, h], [R - 0.15, 0.35], [0.001, 0.3]].map(([x, y]) => new THREE.Vector2(x, y));
  grupo.add(vidro(new THREE.LatheGeometry(perfil, 40), { opacity: 0.12 }));
  const tampa = new THREE.Group();
  tampa.add(vidro(new THREE.CylinderGeometry(R + 0.05, R + 0.05, 0.25, 40), { opacity: 0.2 }));
  const puxa = new THREE.Mesh(new THREE.SphereGeometry(0.35, 12, 8), fosco('#e9edf2', 0.2));
  puxa.position.y = 0.3;
  tampa.add(puxa);
  tampa.position.y = h + 0.13;
  grupo.add(tampa);
  const matC = new THREE.MeshStandardMaterial({ color: '#888888', roughness: 0.9 });
  const cont = new THREE.Mesh(new THREE.CylinderGeometry(R - 0.3, R - 0.3, 1, 28), matC);
  cont.visible = false;
  cont.scale.setScalar(0.001);
  grupo.add(cont);
  return {
    grupo,
    setConteudo(corHex, nivel) {
      const f = Math.min(1, Math.max(0, nivel));
      cont.visible = f > 0.001;
      matC.color.set(corHex);
      const hh = f * (h * 0.5);
      cont.scale.y = Math.max(0.001, hh);
      cont.position.y = 0.3 + hh / 2;
    },
    setTampa(aberta) {
      tampa.position.set(aberta ? R * 1.6 : 0, aberta ? 0.13 : h + 0.13, aberta ? 0 : 0);
    },
  };
}

// ---------------- dessecador (vidro, tampa, placa de porcelana, sílica-gel azul) ----------------
export function dessecador(d: { diametro_externo_mm: number; altura_mm: number; placa_diametro_mm: number }): Peca & {
  setTampa(aberta: boolean): void;
  colocar(item: THREE.Object3D): void;
  retirar(): THREE.Object3D | null;
} {
  const R = mm(d.diametro_externo_mm) / 2;
  const H = mm(d.altura_mm);
  const grupo = new THREE.Group();
  const alvos: Record<string, THREE.Object3D> = {};
  // corpo: base larga com cintura (onde a placa apoia) e flange esmerilhada na boca
  const yCint = H * 0.38;
  const ext: [number, number][] = [[0.001, 0], [R * 0.9, 0], [R, 0.4], [R, yCint], [R * 0.82, yCint + 0.1], [R * 0.82, H * 0.62], [R * 0.95, H * 0.62 + 0.15], [R, H * 0.72 - 0.1], [R + 0.9, H * 0.72], [R + 0.9, H * 0.72 + 0.4]];
  const corpoG = new THREE.Group();
  const perfil = [...ext, ...ext.map(([x, y]) => [Math.max(0.001, x - 0.25), y + (y < 0.1 ? 0.25 : 0)] as [number, number]).reverse()];
  corpoG.add(vidro(new THREE.LatheGeometry(perfil.map(([x, y]) => new THREE.Vector2(x, y)), 56), { opacity: 0.1 }));
  grupo.add(corpoG);
  // sílica-gel azul no fundo (grãos esféricos pequenos em camada irregular)
  const yFundo = 0.5;
  const sil = new THREE.Group();
  const matA = new THREE.MeshStandardMaterial({ color: '#2a56c9', roughness: 0.35 });
  const geoG = new THREE.SphereGeometry(0.2, 8, 6);
  let sem = 7;
  const rnd = () => ((sem = (sem * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < 260; i++) {
    const a = rnd() * Math.PI * 2;
    const r = Math.sqrt(rnd()) * (R * 0.82);
    const g = new THREE.Mesh(geoG, matA);
    g.position.set(Math.cos(a) * r, yFundo + 0.15 + rnd() * 0.6, Math.sin(a) * r);
    g.scale.setScalar(0.8 + rnd() * 0.5);
    sil.add(g);
  }
  grupo.add(sil);
  // placa de porcelana com furos (apoia na cintura)
  const Rp = mm(d.placa_diametro_mm) / 2;
  const yPlaca = yCint + 0.35;
  const placa = new THREE.Group();
  placa.add(new THREE.Mesh(new THREE.CylinderGeometry(Rp, Rp, 0.3, 48), fosco('#efece4', 0.3)));
  const furoMat = new THREE.MeshBasicMaterial({ color: '#4a4c52' });
  const furoGeo = new THREE.CircleGeometry(0.4, 10).rotateX(-Math.PI / 2);
  const centro = new THREE.Mesh(furoGeo, furoMat);
  centro.position.y = 0.16;
  placa.add(centro);
  for (let i = 0; i < 6; i++) {
    const f = new THREE.Mesh(furoGeo, furoMat);
    const a = (i / 6) * Math.PI * 2;
    f.position.set(Math.cos(a) * Rp * 0.6, 0.16, Math.sin(a) * Rp * 0.6);
    placa.add(f);
  }
  placa.position.y = yPlaca;
  grupo.add(placa);
  // tampa de vidro com botão (graxa na junta é implícita)
  const tampa = new THREE.Group();
  const cup = [[R + 0.95, 0], [R + 0.95, 0.5], [R * 0.7, 3.2], [R * 0.25, 4.6], [R * 0.08, 5.0], [R * 0.08, 5.9], [0.001, 6.0]];
  const intT = cup.slice(0, 5).map(([x, y]) => [Math.max(0.001, x - 0.25), y - 0.25] as [number, number]).reverse();
  tampa.add(vidro(new THREE.LatheGeometry([...cup, ...intT].map(([x, y]) => new THREE.Vector2(x, y)), 56), { opacity: 0.14 }));
  const yTampa = H * 0.72 + 0.4;
  tampa.position.y = yTampa;
  grupo.add(tampa);
  alvos.dessecador = corpoG;
  alvos['dessecador-tampa'] = tampa;
  let item: THREE.Object3D | null = null;
  let aberta = false;
  let alvoTampa = 0;
  return {
    grupo,
    alvos,
    setTampa(a) {
      aberta = a;
      alvoTampa = a ? 1 : 0;
    },
    colocar(o) {
      item?.removeFromParent();
      o.position.set(0, yPlaca + 0.15, 0);
      grupo.add(o);
      item = o;
    },
    retirar() {
      const o = item;
      o?.removeFromParent();
      item = null;
      return o;
    },
    atualizar(dt) {
      const cur = tampa.userData.k ?? 0;
      if (Math.abs(cur - alvoTampa) < 1e-3 && aberta === (alvoTampa === 1)) return;
      const k = cur + (alvoTampa - cur) * Math.min(1, dt * 6);
      tampa.userData.k = k;
      // a tampa desliza de lado (esmerilhada) e fica apoiada ao lado do corpo
      tampa.position.set(k * (R * 2.3), yTampa - k * (yTampa - 0.0), 0);
    },
  };
}
