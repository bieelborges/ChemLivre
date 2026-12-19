// ============================================================
// pecasClae.ts — peças 3D da bancada A-5 (CLAE-UV + SPE): módulos do cromatógrafo (sem marca), cartucho SPE,
// filtro de seringa, estante de vials e monitor com o cromatograma. Mesma ordem de peças do equipamento
// /equipamentos/clae-hplc (reservatórios → bomba → válvula injetora → coluna → detector). Proporções aproximadas
// (ver `proporcao_aproximada` em clae-analgesicos.json). Unidade: cm. Base de cada peça em y = 0, frente em +z.
// ============================================================
import * as THREE from 'three';
import { canvasTex, caixaArred, fosco, liquidoMat, metal, vidro } from './base';
import type { Peca } from './fabrica';

const CINZA = '#d9dde3';
const ESCURO = '#2b3038';

function modulo(w: number, h: number, d: number, cor = CINZA) {
  const m = new THREE.Mesh(caixaArred(w, h, d, 1.2, 0.3), fosco(cor, 0.5));
  return m;
}
function painelCanvas(w: number, h: number, pxW: number, pxH: number, desenhar: (c: CanvasRenderingContext2D, W: number, H: number) => void) {
  const t = canvasTex(pxW, pxH, (c, W, H) => { c.fillStyle = '#e6eaf0'; c.fillRect(0, 0, W, H); desenhar(c, W, H); });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: t.tex }));
  return { mesh, ...t };
}
const CURTO: Record<string, string> = { paracetamol: 'paracetamol', cafeina: 'cafeína', aas: 'AAS' };
const fmt = (x: number, c = 0) => x.toFixed(c).replace('.', ',');

// ---------------- 1. reservatórios + desgaseificador (botão giratório do reservatório B = φ) ----------------
export function moduloReservatorios(): Peca & { setPhi(phi: number): void; setDesgaseificada(b: boolean): void; setPh(ph: number | null): void } {
  const grupo = new THREE.Group();
  const alvos: Record<string, THREE.Object3D> = {};
  const W = 26, H = 12, D = 36;
  const corpo = modulo(W, H, D);
  grupo.add(corpo);
  alvos.desgaseificador = corpo;

  // frentes: LED do desgaseificador + etiqueta
  const led = new THREE.Mesh(new THREE.CircleGeometry(0.7, 20), new THREE.MeshBasicMaterial({ color: '#9aa3ad' }));
  led.position.set(-10, H * 0.72, D / 2 + 0.05);
  grupo.add(led);
  const etiqueta = painelCanvas(12, 3.2, 256, 68, (c, w, h) => {
    c.fillStyle = '#10151c'; c.fillRect(0, 0, w, h);
    c.fillStyle = '#d6e6ff'; c.font = 'bold 30px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText('DESGASEIFICADOR', w / 2, h / 2);
  });
  etiqueta.mesh.position.set(-1, H * 0.72, D / 2 + 0.06);
  grupo.add(etiqueta.mesh);

  // dois frascos: A (tampão) e B (acetonitrila), com tampa e mangueira
  const frasco = (x: number, cor: string, nome: string) => {
    const g = new THREE.Group();
    const vid = vidro(new THREE.CylinderGeometry(4.6, 4.6, 16, 28, 1, true), { opacity: 0.12 });
    vid.position.y = 8;
    const liq = new THREE.Mesh(new THREE.CylinderGeometry(4.3, 4.3, 12, 28), liquidoMat(cor, 0.5));
    liq.position.y = 6.2;
    const tampa = new THREE.Mesh(new THREE.CylinderGeometry(2.3, 2.3, 1.2, 20), fosco('#1f5fd1', 0.4));
    tampa.position.y = 16.4;
    const tubo = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 17, 8), fosco('#e8ecf2', 0.3));
    tubo.position.y = 8;
    g.add(vid, liq, tampa, tubo);
    g.position.set(x, H, -4);
    grupo.add(g);
    g.userData.nome = nome;
    return { g, liq };
  };
  const A = frasco(-7, '#bfe0ff', 'A');
  const B = frasco(7, '#e9f3ff', 'B');
  alvos['reservatorio-a'] = A.g;

  // botão giratório de φ, no painel frontal, sob o frasco B
  const botao = new THREE.Group();
  const disco = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 2.6, 1.6, 28).rotateX(Math.PI / 2), fosco('#1c2229', 0.4));
  const marca = new THREE.Mesh(new THREE.BoxGeometry(0.4, 2.2, 0.4), fosco('#ffd24a', 0.4));
  marca.position.set(0, 0.9, 1);
  botao.add(disco, marca);
  botao.position.set(8, H * 0.38, D / 2 + 0.8);
  grupo.add(botao);
  alvos['reservatorio-b'] = botao;

  // escala do botão (10 a 80 %)
  const escala = painelCanvas(10, 6, 300, 180, (c, w, h) => {
    c.fillStyle = '#10151c'; c.font = 'bold 22px sans-serif'; c.textAlign = 'center';
    c.fillText('% ACN', w / 2, 24);
  });
  escala.mesh.position.set(8, H * 0.38 + 4.4, D / 2 + 0.06);
  grupo.add(escala.mesh);
  const leitura = painelCanvas(10, 3, 300, 90, () => {});
  leitura.mesh.position.set(8, H * 0.38 - 4.4, D / 2 + 0.06);
  grupo.add(leitura.mesh);
  const phPainel = painelCanvas(10, 3, 300, 90, () => {});
  phPainel.mesh.position.set(-7, H * 0.38 - 4.4, D / 2 + 0.06);
  grupo.add(phPainel.mesh);
  const escrever = (p: ReturnType<typeof painelCanvas>, texto: string) => {
    const c = p.ctx;
    c.fillStyle = '#10151c'; c.fillRect(0, 0, p.canvas.width, p.canvas.height);
    c.fillStyle = '#7ef0a6'; c.font = 'bold 44px monospace'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText(texto, p.canvas.width / 2, p.canvas.height / 2);
    (p.mesh.material as THREE.MeshBasicMaterial).map!.needsUpdate = true;
  };
  const MIN = 0.1, MAX = 0.8;
  return {
    grupo, alvos,
    setPhi(phi: number) {
      const t = (phi - MIN) / (MAX - MIN);
      botao.rotation.z = -(-135 + 270 * t) * (Math.PI / 180);
      escrever(leitura, `${fmt(phi * 100)}%`);
      B.liq.scale.y = 1;
    },
    setDesgaseificada(b: boolean) { (led.material as THREE.MeshBasicMaterial).color.set(b ? '#38d977' : '#9aa3ad'); },
    setPh(ph: number | null) { escrever(phPainel, ph === null ? 'pH --' : `pH ${fmt(ph, 1)}`); },
  };
}

// ---------------- 2. bomba com visor de pressão ----------------
export function moduloBomba(): Peca & { setVisor(v: { bar: number; ligada: boolean; desarmada: boolean; oscilando: boolean }): void } {
  const grupo = new THREE.Group();
  const W = 26, H = 12, D = 36;
  const corpo = modulo(W, H, D);
  grupo.add(corpo);
  const visor = painelCanvas(20, 7, 480, 168, () => {});
  visor.mesh.position.set(0, H * 0.58, D / 2 + 0.06);
  grupo.add(visor.mesh);
  const tab = painelCanvas(10, 2.6, 240, 62, (c, w, h) => {
    c.fillStyle = '#10151c'; c.font = 'bold 26px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('BOMBA', w / 2, h / 2);
  });
  tab.mesh.position.set(0, 2.2, D / 2 + 0.06);
  grupo.add(tab.mesh);
  const desenhar = (v: { bar: number; ligada: boolean; desarmada: boolean; oscilando: boolean }) => {
    const c = visor.ctx, w = visor.canvas.width, h = visor.canvas.height;
    c.fillStyle = '#0d1218'; c.fillRect(0, 0, w, h);
    c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillStyle = v.desarmada ? '#ff6a5a' : v.ligada ? '#7ef0a6' : '#7a8794';
    c.font = 'bold 76px monospace';
    c.fillText(v.ligada || v.desarmada ? `${fmt(v.bar + (v.oscilando ? (Math.random() - 0.5) * 22 : 0))}` : '--', w / 2, h * 0.42);
    c.font = 'bold 28px sans-serif';
    c.fillText(v.desarmada ? 'PRESSÃO ALTA' : v.ligada ? 'bar · 1,0 mL/min' : 'bomba desligada', w / 2, h * 0.84);
    (visor.mesh.material as THREE.MeshBasicMaterial).map!.needsUpdate = true;
  };
  desenhar({ bar: 0, ligada: false, desarmada: false, oscilando: false });
  return { grupo, alvos: { bomba: corpo }, setVisor: desenhar };
}

// ---------------- 3. válvula injetora de 6 vias, alça de 20 µL e porta da seringa ----------------
export function moduloValvula(): Peca & { setPosicao(p: 'load' | 'inject'): void; setAlca(cor: string | null): void } {
  const grupo = new THREE.Group();
  const W = 26, H = 12, D = 36;
  const corpo = modulo(W, H, D);
  grupo.add(corpo);
  const disco = new THREE.Group();
  const base = new THREE.Mesh(new THREE.CylinderGeometry(5.6, 5.6, 1.2, 36).rotateX(Math.PI / 2), metal('#aab2bc', 0.35));
  const rotor = new THREE.Mesh(new THREE.CylinderGeometry(3.6, 3.6, 1.6, 30).rotateX(Math.PI / 2), fosco('#1c2229', 0.45));
  const alavanca = new THREE.Mesh(new THREE.BoxGeometry(1.2, 6.4, 1.4), fosco('#ffd24a', 0.4));
  alavanca.position.set(0, 3.4, 1);
  const portas = new THREE.Group();
  for (let k = 0; k < 6; k++) {
    const a = (k / 6) * Math.PI * 2 + Math.PI / 6;
    const p = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 1.2, 12).rotateX(Math.PI / 2), metal('#e6e9ee', 0.2));
    p.position.set(Math.cos(a) * 4.8, Math.sin(a) * 4.8, 0.9);
    portas.add(p);
  }
  disco.add(base, portas, rotor, alavanca);
  disco.position.set(0, H * 0.5, D / 2 + 0.7);
  grupo.add(disco);
  // alça (loop) à direita: tubo em arco com o líquido
  const alca = new THREE.Mesh(new THREE.TorusGeometry(2.2, 0.28, 8, 28, Math.PI * 1.6), liquidoMat('#e9f3ff', 0.55));
  alca.position.set(9.4, H * 0.5, D / 2 + 1);
  grupo.add(alca);
  // porta de carga (agulha) à esquerda
  const porta = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.9, 3, 14).rotateZ(Math.PI / 2), metal('#cfd5dc', 0.25));
  porta.position.set(-10, H * 0.5, D / 2 + 1);
  grupo.add(porta);
  const rot = painelCanvas(16, 3, 360, 68, (c, w, h) => {
    c.fillStyle = '#10151c'; c.font = 'bold 28px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText('LOAD  ◀  VÁLVULA  ▶  INJECT', w / 2, h / 2);
  });
  rot.mesh.position.set(0, 2.4, D / 2 + 0.06);
  grupo.add(rot.mesh);
  return {
    grupo, alvos: { valvula: disco },
    setPosicao(p) { disco.rotation.z = p === 'load' ? 0.52 : -0.52; },
    setAlca(cor) { alca.visible = true; (alca.material as THREE.MeshPhysicalMaterial).color.set(cor ?? '#eef4ff'); (alca.material as THREE.MeshPhysicalMaterial).opacity = cor ? 0.85 : 0.25; },
  };
}

// ---------------- 4. forno com a coluna C18 ----------------
export function moduloColuna(): Peca & { setSujo(b: boolean): void } {
  const grupo = new THREE.Group();
  const W = 26, H = 12, D = 36;
  const corpo = modulo(W, H, D);
  grupo.add(corpo);
  const janela = vidro(new THREE.BoxGeometry(22, 6.6, 0.2), { opacity: 0.14 });
  janela.position.set(0, H * 0.55, D / 2 + 0.1);
  grupo.add(janela);
  const col = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.9, 20, 20).rotateZ(Math.PI / 2), metal('#b8c0c9', 0.25));
  col.position.set(0, H * 0.55, D / 2 - 1.2);
  grupo.add(col);
  const entrada = new THREE.Mesh(new THREE.CylinderGeometry(1.05, 1.05, 3.2, 20).rotateZ(Math.PI / 2), fosco('#e8d6a0', 0.35));
  entrada.position.set(-8.4, H * 0.55, D / 2 - 1.2);
  grupo.add(entrada);
  const tab = painelCanvas(16, 2.6, 360, 58, (c, w, h) => {
    c.fillStyle = '#10151c'; c.font = 'bold 26px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('COLUNA C18 · 150 × 4,6 mm · 5 µm', w / 2, h / 2);
  });
  tab.mesh.position.set(0, 2.3, D / 2 + 0.06);
  grupo.add(tab.mesh);
  return { grupo, alvos: { coluna: col }, setSujo(b) { (entrada.material as THREE.MeshStandardMaterial).color.set(b ? '#7a4a1c' : '#e8d6a0'); } };
}

// ---------------- 5. detector UV (um canal) ----------------
export function moduloDetector(): Peca & { setLigado(b: boolean): void } {
  const grupo = new THREE.Group();
  const W = 26, H = 12, D = 36;
  const corpo = modulo(W, H, D);
  grupo.add(corpo);
  const tela = painelCanvas(12, 5, 288, 120, (c, w, h) => {
    c.fillStyle = '#0d1218'; c.fillRect(0, 0, w, h);
    c.fillStyle = '#7ef0a6'; c.font = 'bold 40px monospace'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText('UV  λ 254 nm', w / 2, h / 2);
  });
  tela.mesh.position.set(0, H * 0.6, D / 2 + 0.06);
  grupo.add(tela.mesh);
  const led = new THREE.Mesh(new THREE.CircleGeometry(0.6, 16), new THREE.MeshBasicMaterial({ color: '#9aa3ad' }));
  led.position.set(10, H * 0.28, D / 2 + 0.06);
  grupo.add(led);
  const cela = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.6, 5, 14).rotateZ(Math.PI / 2), metal('#e6e9ee', 0.2));
  cela.position.set(-12, H * 0.28, D / 2 + 0.4);
  grupo.add(cela);
  return { grupo, alvos: { detector: corpo }, setLigado(b) { (led.material as THREE.MeshBasicMaterial).color.set(b ? '#38d977' : '#9aa3ad'); } };
}

// ---------------- 6. monitor: o cromatograma ao vivo ----------------
export interface DesenhoCromatograma {
  pontos: { t: number; y: number }[];
  tMax: number;
  picos: { id: string; nome: string; cor: string; tR: number }[];
  espiculas: number[];
  vazio: boolean;
  aviso?: string | null;
}
export function monitorCromatograma(): Peca & { desenhar(d: DesenhoCromatograma): void } {
  const grupo = new THREE.Group();
  const corpo = new THREE.Mesh(caixaArred(34, 22, 3, 1, 0.3), fosco(ESCURO, 0.4));
  corpo.position.set(0, 4, 0);
  const pe = new THREE.Mesh(new THREE.CylinderGeometry(2.2, 3, 4, 20), fosco('#3a424c', 0.4));
  grupo.add(pe, corpo);
  const tela = painelCanvas(31, 19, 744, 456, () => {});
  tela.mesh.position.set(0, 14.8, 1.6);
  grupo.add(tela.mesh);
  const desenhar = (d: DesenhoCromatograma) => {
    const c = tela.ctx, w = tela.canvas.width, h = tela.canvas.height;
    c.fillStyle = '#0d1218'; c.fillRect(0, 0, w, h);
    const x0 = 50, x1 = w - 16, y0 = 24, y1 = h - 44;
    c.strokeStyle = '#2b3a4a'; c.lineWidth = 1; c.fillStyle = '#9fb3c8'; c.font = '16px sans-serif'; c.textAlign = 'center';
    const passo = d.tMax > 16 ? 5 : 2;
    for (let t = 0; t <= d.tMax; t += passo) {
      const x = x0 + (t / d.tMax) * (x1 - x0);
      c.beginPath(); c.moveTo(x, y0); c.lineTo(x, y1); c.stroke();
      c.fillText(String(t), x, y1 + 18);
    }
    c.fillText('tempo (min)', (x0 + x1) / 2, h - 8);
    const yMax = Math.max(0.5, ...d.pontos.map((p) => p.y)) * 1.15;
    const X = (t: number) => x0 + (t / d.tMax) * (x1 - x0);
    const Y = (y: number) => y1 - (y / yMax) * (y1 - y0);
    c.strokeStyle = '#7ef0a6'; c.lineWidth = 2.4; c.beginPath();
    d.pontos.forEach((p, i) => (i ? c.lineTo(X(p.t), Y(p.y)) : c.moveTo(X(p.t), Y(p.y))));
    c.stroke();
    for (const t of d.espiculas) { c.strokeStyle = '#ff6a5a'; c.lineWidth = 2; c.beginPath(); c.moveTo(X(t), y1); c.lineTo(X(t) + 2, y1 - (y1 - y0) * 0.4); c.lineTo(X(t) + 4, y1); c.stroke(); }
    if (!d.vazio) {
      c.font = 'bold 18px sans-serif';
      for (const p of d.picos) {
        const ya = Math.max(...d.pontos.filter((q) => Math.abs(q.t - p.tR) < 0.2).map((q) => q.y), 0);
        c.fillStyle = p.cor === '#2f7bbf' ? '#7fb8ff' : p.cor === '#8a6d3b' ? '#e5c07a' : '#ff9a85';
        c.fillText(CURTO[p.id] ?? p.id, X(p.tR), Math.max(y0 + 14, Y(ya) - 8));
      }
    } else { c.fillStyle = '#9fb3c8'; c.font = '20px sans-serif'; c.fillText('injete um frasco para ver os picos', (x0 + x1) / 2, (y0 + y1) / 2); }
    if (d.aviso) { c.fillStyle = '#ffd24a'; c.font = 'bold 18px sans-serif'; c.textAlign = 'left'; c.fillText(d.aviso, x0 + 6, y0 + 12); }
    (tela.mesh.material as THREE.MeshBasicMaterial).map!.needsUpdate = true;
  };
  desenhar({ pontos: [{ t: 0, y: 0 }, { t: 1, y: 0 }], tMax: 10, picos: [], espiculas: [], vazio: true });
  return { grupo, alvos: { monitor: corpo }, desenhar };
}

// ---------------- 7. cartucho SPE C18 em suporte, com seringa ----------------
export function suporteSPE(d: { altura_mm: number; diametro_mm: number }): Peca & { setEstado(e: 'novo' | 'condicionado' | 'aplicado' | 'eluido'): void } {
  const grupo = new THREE.Group();
  const h = d.altura_mm / 10 * 1.6, r = d.diametro_mm / 20 * 1.7; // ampliado p/ legibilidade
  const base = new THREE.Mesh(new THREE.CylinderGeometry(6, 6.4, 1.2, 28), fosco('#3a424c', 0.5));
  base.position.y = 0.6;
  const haste = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 22, 12), metal('#b8c0c9', 0.3));
  haste.position.set(-4.2, 11, 0);
  const braco = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.8, 0.8), metal('#b8c0c9', 0.3));
  braco.position.set(-2, 18, 0);
  grupo.add(base, haste, braco);
  const cartucho = new THREE.Group();
  const corpo = vidro(new THREE.CylinderGeometry(r, r * 0.9, h, 24, 1, true), { opacity: 0.16 });
  corpo.position.y = h / 2;
  const leito = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.88, r * 0.78, h * 0.28, 24), fosco('#f1efe6', 0.9));
  leito.position.y = h * 0.2;
  const ponta = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.3, r * 0.3, 2.2, 12), fosco('#e8ecf2', 0.3));
  ponta.position.y = -0.9;
  const liq = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.86, r * 0.86, h * 0.3, 24), liquidoMat('#e9f3ff', 0.5));
  liq.position.y = h * 0.62;
  liq.visible = false;
  cartucho.add(corpo, leito, ponta, liq);
  cartucho.position.set(0, 18 - h - 0.5, 0);
  grupo.add(cartucho);
  const seringa = new THREE.Group();
  const cil = vidro(new THREE.CylinderGeometry(1.3, 1.3, 9, 18, 1, true), { opacity: 0.18 });
  const embolo = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 8, 8), fosco('#cfd5dc', 0.4));
  embolo.position.y = 5.4;
  const polegar = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 1.6, 0.4, 18), fosco('#1f5fd1', 0.4));
  polegar.position.y = 9.6;
  seringa.add(cil, embolo, polegar);
  seringa.position.set(0, 18 + 3.6, 0);
  grupo.add(seringa);
  const frasco = vidro(new THREE.CylinderGeometry(2.6, 2.6, 4.2, 20, 1, true), { opacity: 0.18 });
  frasco.position.set(0, 2.2, 0);
  grupo.add(frasco);
  const cor: Record<string, string | null> = { novo: null, condicionado: '#d8ecff', aplicado: '#e7d8b0', eluido: '#e9f3ff' };
  return {
    grupo, alvos: { cartucho },
    setEstado(e) {
      liq.visible = cor[e] !== null;
      if (cor[e]) (liq.material as THREE.MeshPhysicalMaterial).color.set(cor[e]!);
      (leito.material as THREE.MeshStandardMaterial).color.set(e === 'aplicado' ? '#d9c68a' : e === 'eluido' ? '#e2d7b0' : '#f1efe6');
      frasco.visible = e === 'eluido' || e === 'aplicado';
    },
  };
}

// ---------------- 8. filtro de seringa e estante de vials ----------------
export function filtroSeringa(): Peca {
  const grupo = new THREE.Group();
  const corpo = new THREE.Mesh(new THREE.CylinderGeometry(1.7, 1.7, 1, 22), fosco('#e5e9ef', 0.5));
  corpo.position.y = 0.5;
  const bico = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 1.4, 10), fosco('#cfd5dc', 0.3));
  bico.position.set(0, 1.6, 0);
  const tubo = vidro(new THREE.CylinderGeometry(1.1, 1.1, 8, 16, 1, true), { opacity: 0.2 });
  tubo.position.y = 6;
  grupo.add(corpo, bico, tubo);
  grupo.rotation.z = Math.PI / 2;
  grupo.rotation.x = 0;
  const raiz = new THREE.Group();
  raiz.add(grupo);
  grupo.position.y = 2.4;
  return { grupo: raiz, alvos: { filtro: corpo } };
}

export function estanteVials(): Peca & { setCheio(id: 'p1' | 'p2' | 'p3' | 'amostra', cheio: boolean): void } {
  const grupo = new THREE.Group();
  const base = new THREE.Mesh(caixaArred(30, 1.6, 9, 0.8, 0.2), fosco('#3a424c', 0.5));
  grupo.add(base);
  const alvos: Record<string, THREE.Object3D> = {};
  const lista: { id: 'p1' | 'p2' | 'p3' | 'amostra'; txt: string; cor: string }[] = [
    { id: 'p1', txt: '50%', cor: '#bfe0ff' }, { id: 'p2', txt: '100%', cor: '#bfe0ff' }, { id: 'p3', txt: '150%', cor: '#bfe0ff' }, { id: 'amostra', txt: 'AM', cor: '#f0e2b4' },
  ];
  const liqs: Record<string, THREE.Mesh> = {};
  lista.forEach((v, k) => {
    const g = new THREE.Group();
    const corpo = vidro(new THREE.CylinderGeometry(1.6, 1.6, 5.4, 18, 1, true), { opacity: 0.16 });
    corpo.position.y = 2.7 + 1.6;
    const liq = new THREE.Mesh(new THREE.CylinderGeometry(1.45, 1.45, 3.4, 18), liquidoMat(v.cor, 0.6));
    liq.position.y = 2.2 + 1.6;
    const tampa = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.5, 0.7, 16), fosco('#1f5fd1', 0.4));
    tampa.position.y = 5.7 + 1.6;
    const etq = painelCanvas(3.2, 1.6, 160, 80, (c, w, h) => {
      c.fillStyle = '#fff'; c.fillRect(0, 0, w, h); c.fillStyle = '#10151c'; c.font = 'bold 44px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(v.txt, w / 2, h / 2);
    });
    etq.mesh.position.set(0, 3.6, 1.62);
    g.add(corpo, liq, tampa, etq.mesh);
    g.position.set(-10.5 + k * 7, 0.8, 0);
    grupo.add(g);
    alvos[`vial-${v.id}`] = g;
    liqs[v.id] = liq;
    if (v.id === 'amostra') g.visible = true;
  });
  const setCheio = (id: string, cheio: boolean) => { liqs[id].visible = cheio; };
  return { grupo, alvos, setCheio };
}
