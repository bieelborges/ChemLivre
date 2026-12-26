// ============================================================
// chapa.ts — chapa aquecedora/agitadora, termômetro e banho de gelo (genéricos).
// Medidas: src/data/lab/pecas-chapa-bureta.json (catálogo genérico; ainda
// sem fonte conferida -> proporção aproximada, a tela deve avisar).
// Unidade: cm. Base em y = 0; +z = frente. Alvos: 'chapa', 'chapa-liga',
// 'chapa-temp', 'chapa-agit' (chapa); 'termometro'; 'banho-gelo'.
// ============================================================
import * as THREE from 'three';
import { canvasTex, caixaArred, fosco, liquidoMat, metal, vidro } from './base';
import type { Peca } from './fabrica';

// ---------------- lógica pura (testável sem WebGL) ----------------
/** Botão giratório: fração 0..1 -> ângulo (rad), de -135° a +135° (270° de curso). */
export function anguloBotao(f: number): number {
  const k = Math.min(1, Math.max(0, f));
  return THREE.MathUtils.degToRad(-135 + 270 * k);
}

/** Brilho da placa quente (0 = fria; 1 = ≥ 300 °C). Abaixo de 60 °C não há brilho visível. */
export function brilhoPlaca(T: number, ligada: boolean): number {
  if (!ligada && T < 60) return 0;
  return Math.min(1, Math.max(0, (T - 60) / 240));
}

/** Textos do mostrador: desligada = vazio. */
export function textoDisplay(T: number, rpm: number, ligada: boolean): { linha1: string; linha2: string } {
  if (!ligada) return { linha1: '', linha2: '' };
  return { linha1: `${Math.round(T)} °C`, linha2: `${Math.round(rpm)} rpm` };
}

/** Altura (0..1) da coluna do termômetro na faixa [min, max]. */
export function fracaoColuna(T: number, min = -10, max = 110): number {
  return Math.min(1, Math.max(0, (T - min) / (max - min)));
}

/** Posições determinísticas (sem Math.random) dos cubos de gelo dentro de um raio. */
export function posicoesGelo(n: number, raio: number): { x: number; z: number; y: number; r: number }[] {
  let s = 12345;
  const rnd = () => ((s = (s * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff);
  return Array.from({ length: n }, (_, i) => {
    const a = rnd() * Math.PI * 2;
    const rr = Math.sqrt(rnd()) * raio;
    return { x: Math.cos(a) * rr, z: Math.sin(a) * rr, y: i < n * 0.6 ? 0 : 1, r: rnd() * Math.PI };
  });
}

// ---------------- chapa ----------------
export interface DadosChapa {
  corpo_cm: { largura: number; profundidade: number; altura: number };
  placa_diametro_cm: number;
  temperatura_max_C?: number;
  agitacao_max_rpm?: number;
}

function botao(r: number, cor = '#2b3038') {
  const g = new THREE.Group();
  const corpo = new THREE.Mesh(new THREE.CylinderGeometry(r, r * 1.08, 1.6, 32).rotateX(Math.PI / 2), fosco(cor, 0.45));
  corpo.position.z = 0.8;
  const tampa = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.9, r * 0.9, 0.1, 32).rotateX(Math.PI / 2), metal('#c9ced5', 0.35));
  tampa.position.z = 1.62;
  const indice = new THREE.Mesh(new THREE.BoxGeometry(0.18, r * 0.75, 0.1), fosco('#f2f4f7', 0.4));
  indice.position.set(0, r * 0.45, 1.7);
  g.add(corpo, tampa, indice);
  for (let k = 0; k < 20; k++) {
    const s = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.1, 1.4), fosco('#1c2026', 0.6));
    const a = (k / 20) * Math.PI * 2;
    s.position.set(Math.cos(a) * r * 1.04, Math.sin(a) * r * 1.04, 0.8);
    g.add(s);
  }
  return g;
}

export function chapaAgitadora(d: DadosChapa): Peca & {
  setTemperatura(C: number): void;
  setLigada(b: boolean): void;
  setAgitacao(rpm: number): void;
  setPotencia(f: number): void;
} {
  const { largura: W, profundidade: D, altura: H } = d.corpo_cm;
  const Tmax = d.temperatura_max_C ?? 300;
  const rpmMax = d.agitacao_max_rpm ?? 1500;
  const grupo = new THREE.Group();
  const alvos: Record<string, THREE.Object3D> = {};

  const corpo = new THREE.Mesh(caixaArred(W, H, D, 1.6, 0.4), fosco('#e3e6eb', 0.45));
  grupo.add(corpo);
  alvos.chapa = corpo;
  // pés de borracha
  for (const sx of [-1, 1])
    for (const sz of [-1, 1]) {
      const pe = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 1, 0.3, 16), fosco('#1c2026', 0.9));
      pe.position.set(sx * (W / 2 - 2), 0.15, sz * (D / 2 - 2));
      grupo.add(pe);
    }
  // placa cerâmica/alumínio (aquece e brilha); centro um pouco atrás
  const rPlaca = d.placa_diametro_cm / 2;
  const matPlaca = new THREE.MeshStandardMaterial({ color: '#d9dde2', roughness: 0.3, metalness: 0.6, emissive: new THREE.Color('#ff4a10'), emissiveIntensity: 0 });
  const placa = new THREE.Mesh(new THREE.CylinderGeometry(rPlaca, rPlaca, 0.7, 64), matPlaca);
  placa.position.set(0, H + 0.35, -(D / 2 - rPlaca - 1.2));
  grupo.add(placa);
  // anel de aviso "superfície quente" (aparece acima de 50 °C)
  const aviso = new THREE.Mesh(new THREE.RingGeometry(rPlaca - 0.6, rPlaca - 0.3, 64).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#d93b2b', transparent: true, opacity: 0.8 }));
  aviso.position.set(0, H + 0.72, placa.position.z);
  grupo.add(aviso);

  // frente: mostrador + 2 botões + botão liga
  const frente = new THREE.Mesh(new THREE.PlaneGeometry(W - 2.4, H - 1.8), fosco('#2b3038', 0.5));
  frente.position.set(0, H / 2, D / 2 + 0.41);
  grupo.add(frente);
  const tela = canvasTex(256, 128, () => {});
  const lcd = new THREE.Mesh(new THREE.PlaneGeometry(7.2, 3.1), new THREE.MeshBasicMaterial({ map: tela.tex, toneMapped: false }));
  lcd.position.set(0, H * 0.66, D / 2 + 0.43);
  grupo.add(lcd);

  const bTemp = botao(1.35);
  bTemp.position.set(-W / 2 + 4.4, H * 0.3, D / 2 + 0.4);
  const bAgit = botao(1.35);
  bAgit.position.set(W / 2 - 4.4, H * 0.3, D / 2 + 0.4);
  const bLiga = botao(0.8, '#3a3f47');
  bLiga.position.set(0, H * 0.28, D / 2 + 0.4);
  const led = new THREE.Mesh(new THREE.SphereGeometry(0.22, 12, 8), new THREE.MeshStandardMaterial({ color: '#2a3a2a', emissive: '#000000' }));
  led.position.set(0, H * 0.28 + 1.5, D / 2 + 0.5);
  grupo.add(bTemp, bAgit, bLiga, led);
  alvos['chapa-temp'] = bTemp;
  alvos['chapa-agit'] = bAgit;
  alvos['chapa-liga'] = bLiga;
  const rot = canvasTex(512, 48, (ctx, w, h) => {
    ctx.fillStyle = '#c7ced8';
    ctx.font = '600 26px sans-serif';
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'left';
    ctx.fillText('AQUEC. °C', 12, h / 2);
    ctx.textAlign = 'center';
    ctx.fillText('LIGA', w / 2, h / 2);
    ctx.textAlign = 'right';
    ctx.fillText('AGIT. rpm', w - 12, h / 2);
  });
  const leg = new THREE.Mesh(new THREE.PlaneGeometry(W - 3.5, 1.2), new THREE.MeshBasicMaterial({ map: rot.tex, transparent: true }));
  leg.position.set(0, 1.6, D / 2 + 0.43);
  grupo.add(leg);

  // ---- estado ----
  const est = { T: 25, ligada: false, rpm: 0, pot: 0, brilho: 0 };
  function desenharTela() {
    const { ctx } = tela;
    const w = 256;
    const h = 128;
    ctx.fillStyle = '#10140f';
    ctx.fillRect(0, 0, w, h);
    const t = textoDisplay(est.T, est.rpm, est.ligada);
    ctx.fillStyle = '#8fe08f';
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'center';
    ctx.font = '700 58px monospace';
    ctx.fillText(t.linha1, w / 2, h * 0.38);
    ctx.font = '600 34px monospace';
    ctx.fillText(t.linha2, w / 2, h * 0.8);
    tela.tex.needsUpdate = true;
  }
  const aplicar = () => {
    bTemp.rotation.z = -anguloBotao(est.pot);
    bAgit.rotation.z = -anguloBotao(est.rpm / rpmMax);
    (led.material as THREE.MeshStandardMaterial).emissive.set(est.ligada ? '#27c93f' : '#000000');
    aviso.visible = est.T >= 50;
    desenharTela();
  };
  aplicar();

  return {
    grupo,
    alvos,
    setTemperatura(C) {
      est.T = Math.min(Tmax, Math.max(-50, C));
      aplicar();
    },
    setLigada(b) {
      est.ligada = b;
      aplicar();
    },
    setAgitacao(rpm) {
      est.rpm = Math.min(rpmMax, Math.max(0, rpm));
      aplicar();
    },
    setPotencia(f) {
      est.pot = Math.min(1, Math.max(0, f));
      aplicar();
    },
    atualizar(dt) {
      // a placa esquenta/esfria com atraso visual suave
      const alvo = brilhoPlaca(est.T, est.ligada);
      est.brilho += (alvo - est.brilho) * Math.min(1, dt * 3);
      matPlaca.emissiveIntensity = est.brilho * 0.9;
    },
  };
}

// ---------------- termômetro ----------------
export interface DadosTermometro {
  comprimento_cm: number;
  diametro_cm: number;
  faixa_C: [number, number];
}

/** Origem = ponta do bulbo (y = 0). Para usar, posicione o grupo com o bulbo no líquido. */
export function termometro(d: DadosTermometro = { comprimento_cm: 30, diametro_cm: 0.6, faixa_C: [-10, 110] }): Peca & { setTemperatura(C: number): void } {
  const [Tmin, Tmax] = d.faixa_C;
  const L = d.comprimento_cm;
  const r = d.diametro_cm / 2;
  const bulboH = 2.2;
  const haste0 = bulboH; // início da haste
  const escalaIni = 5; // a escala começa 5 cm acima da ponta
  const escalaFim = L - 4;
  const grupo = new THREE.Group();
  const perfil = [
    [0.001, 0], [r * 1.1, 0.35], [r * 1.25, bulboH * 0.6], [r, haste0 + 0.3], [r, L - 0.15], [r * 0.9, L], [0.001, L],
  ].map(([x, y]) => new THREE.Vector2(x, y));
  const corpo = vidro(new THREE.LatheGeometry(perfil, 20), { opacity: 0.14, fresnel: 0.9 });
  grupo.add(corpo);
  // coluna de líquido (álcool tingido, vermelho) + bulbo
  const matCol = new THREE.MeshStandardMaterial({ color: '#c8261c', roughness: 0.3, emissive: '#400808' });
  const bulbo = new THREE.Mesh(new THREE.SphereGeometry(r * 1.1, 14, 10), matCol);
  bulbo.position.y = bulboH * 0.45;
  const col = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.28, r * 0.28, 1, 10).translate(0, 0.5, 0), matCol);
  col.position.y = bulboH * 0.45;
  grupo.add(bulbo, col);
  // escala impressa: traço a cada 1 °C, número a cada 10 °C
  const pxcm = 40;
  const faixa = (escalaFim - escalaIni) * pxcm;
  const arco = Math.round(r * 2.2 * pxcm);
  const esc = canvasTex(Math.max(64, arco), Math.round(faixa), (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = '#1b2a4a';
    ctx.strokeStyle = '#1b2a4a';
    ctx.font = '600 12px sans-serif';
    ctx.textBaseline = 'middle';
    for (let T = Tmin; T <= Tmax; T++) {
      const y = h - ((T - Tmin) / (Tmax - Tmin)) * h;
      const dez = T % 10 === 0;
      ctx.lineWidth = dez ? 2 : 1;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(dez ? w * 0.45 : w * 0.25, y);
      ctx.stroke();
      if (dez) ctx.fillText(String(T), w * 0.5, y);
    }
  });
  const faixaGeo = new THREE.CylinderGeometry(r + 0.004, r + 0.004, escalaFim - escalaIni, 12, 1, true, -0.4, 0.8).translate(0, (escalaIni + escalaFim) / 2, 0);
  const faixaMesh = new THREE.Mesh(faixaGeo, new THREE.MeshStandardMaterial({ map: esc.tex, transparent: true, depthWrite: false, roughness: 0.7 }));
  faixaMesh.rotation.y = Math.PI / 2; // de frente (+z)
  faixaMesh.renderOrder = 6;
  grupo.add(faixaMesh);

  const alvos = { termometro: corpo };
  const setT = (C: number) => {
    const h = escalaIni + fracaoColuna(C, Tmin, Tmax) * (escalaFim - escalaIni) - bulboH * 0.45;
    col.scale.y = Math.max(0.01, h);
  };
  setT(25);
  return { grupo, alvos, setTemperatura: setT };
}

// ---------------- banho de gelo ----------------
export interface DadosBanho {
  diametro_boca_cm: number;
  altura_cm: number;
  cubos_max: number;
}

export function banhoDeGelo(d: DadosBanho): Peca & { setGelo(f: number): void } {
  const R = d.diametro_boca_cm / 2;
  const H = d.altura_cm;
  const Rb = R * 0.78; // a cuba afunila para a base
  const e = 0.25;
  const grupo = new THREE.Group();
  const perfil = [
    [0.001, 0], [Rb - 0.3, 0], [Rb, 0.3], [R, H], [R + 0.25, H + 0.1], [R - e + 0.1, H + 0.1], [R - e, H - 0.1], [Rb - e, 0.3 + e], [0.001, e],
  ].map(([x, y]) => new THREE.Vector2(x, y));
  const cuba = vidro(new THREE.LatheGeometry(perfil, 56), { opacity: 0.12, fresnel: 0.9 });
  grupo.add(cuba);
  const nivel = H * 0.8;
  const agua = new THREE.Mesh(new THREE.CylinderGeometry(R - e - 0.8 * (R - Rb) * 0.2, Rb - e, nivel - e, 48).translate(0, e + (nivel - e) / 2, 0), liquidoMat('#bfe3f5', 0.4));
  agua.renderOrder = 3;
  grupo.add(agua);
  const mat = new THREE.MeshPhysicalMaterial({ color: '#e8f6ff', roughness: 0.15, transparent: true, opacity: 0.72, clearcoat: 0.8, envMapIntensity: 1.2 });
  const pos = posicoesGelo(d.cubos_max, R - 3.2);
  const cubos = pos.map((p, i) => {
    const c = new THREE.Mesh(caixaArred(2.8, 2.8, 2.8, 0.5, 0.35), mat);
    const y = nivel - 2.2 + p.y * 2.4 + (i % 3) * 0.15;
    c.position.set(p.x, y, p.z);
    c.rotation.set(p.r * 0.7, p.r * 2.1, p.r * 1.3);
    grupo.add(c);
    return c;
  });
  const alvos = { 'banho-gelo': cuba };
  return {
    grupo,
    alvos,
    setGelo(f) {
      const n = Math.round(Math.min(1, Math.max(0, f)) * cubos.length);
      cubos.forEach((c, i) => {
        c.visible = i < n;
        c.scale.setScalar(0.55 + 0.45 * Math.min(1, f * 1.2)); // derrete: cubos encolhem
      });
    },
  };
}
