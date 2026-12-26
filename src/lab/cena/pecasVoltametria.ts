// ============================================================
// pecasVoltametria.ts — peças 3D da bancada A-6b (DPASV):
//  • tampa da célula com os 3 eletrodos (trabalho de Hg, referência Ag/AgCl, contra-eletrodo de Pt) e o capilar de N₂ (com bolhas);
//  • potenciostato genérico com tela que desenha o voltamograma i × E;
//  • cilindro de N₂ com regulador e válvula de 3 posições.
// Medidas em src/data/lab/metais-asv.json (seção "cena"), proporção aproximada sem fonte conferida. Unidade: cm; base em y = 0; frente = +z.
// ============================================================
import * as THREE from 'three';
import { caixaArred, canvasTex, fosco, metal } from './base';
import type { Peca } from './fabrica';

export type ModoN2 = 'fechada' | 'borbulha' | 'cobertor';

// ---------------- tampa com eletrodos ----------------
export type TampaEletrodos = Peca & {
  /** tampa fechada (eletrodos na solução) ou erguida; anima */
  setFechada(b: boolean): void;
  setModoN2(m: ModoN2): void;
  /** altura do líquido (para as bolhas pararem na superfície) */
  setAlturaLiquido(y: number): void;
  /** posições locais do alto de cada fio com a tampa fechada, para ligar os cabos */
  topos: { trabalho: THREE.Vector3; referencia: THREE.Vector3; contra: THREE.Vector3; n2: THREE.Vector3 };
};

/** `yTampa`: altura da boca da célula; `yPonta`: altura das pontas dos eletrodos quando fechada; `raio`: raio interno da célula */
export function tampaEletrodos(yTampa: number, yPonta: number, raio: number): TampaEletrodos {
  const grupo = new THREE.Group();
  const movel = new THREE.Group();
  grupo.add(movel);
  const alturaFio = yTampa - yPonta;
  const extra = 4.5; // sobra acima da tampa
  const tampa = new THREE.Mesh(new THREE.CylinderGeometry(raio + 0.35, raio + 0.35, 0.5, 32), fosco('#3b4048', 0.5));
  tampa.position.y = yTampa + 0.25;
  movel.add(tampa);
  const haste = (x: number, z: number, r: number, mat: THREE.Material, comp: number, yBase: number) => {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, comp, 14), mat);
    m.position.set(x, yBase + comp / 2, z);
    movel.add(m);
    return m;
  };
  const R = raio * 0.5;
  const pos = { trabalho: [R, 0], referencia: [-R * 0.5, R * 0.87], contra: [-R * 0.5, -R * 0.87], n2: [0, 0] } as const;
  haste(pos.trabalho[0], pos.trabalho[1], 0.2, fosco('#2a2e34', 0.5), alturaFio + extra, yPonta);
  const gota = new THREE.Mesh(new THREE.SphereGeometry(0.28, 16, 12), metal('#d7dce2', 0.1));
  gota.position.set(pos.trabalho[0], yPonta - 0.05, pos.trabalho[1]);
  movel.add(gota);
  haste(pos.referencia[0], pos.referencia[1], 0.26, fosco('#eef0f3', 0.3), alturaFio + extra, yPonta);
  haste(pos.contra[0], pos.contra[1], 0.07, metal('#c9ced6', 0.2), alturaFio + extra, yPonta);
  haste(pos.n2[0], pos.n2[1], 0.11, new THREE.MeshStandardMaterial({ color: '#cfe6ff', transparent: true, opacity: 0.6, roughness: 0.1 }), alturaFio + extra, yPonta + 0.4);
  const bolhas: { m: THREE.Mesh; t: number; v: number; dx: number }[] = [];
  const matBolha = new THREE.MeshStandardMaterial({ color: '#ffffff', transparent: true, opacity: 0.55, roughness: 0.1 });
  for (let i = 0; i < 9; i++) {
    const m = new THREE.Mesh(new THREE.SphereGeometry(0.09 + (i % 3) * 0.03, 8, 6), matBolha);
    m.visible = false;
    movel.add(m);
    bolhas.push({ m, t: i / 9, v: 0.55 + (i % 4) * 0.12, dx: ((i * 37) % 10) / 10 - 0.5 });
  }
  let yLiquido = yPonta + 3;
  let modo: ModoN2 = 'fechada';
  let fechada = false;
  let dy = 12;
  let dyAlvo = 12;
  const topos = {
    trabalho: new THREE.Vector3(pos.trabalho[0], yTampa + extra, pos.trabalho[1]),
    referencia: new THREE.Vector3(pos.referencia[0], yTampa + extra, pos.referencia[1]),
    contra: new THREE.Vector3(pos.contra[0], yTampa + extra, pos.contra[1]),
    n2: new THREE.Vector3(pos.n2[0], yTampa + extra, pos.n2[1]),
  };
  movel.position.y = dy;
  return {
    grupo,
    alvos: { eletrodos: movel },
    topos,
    setFechada(b) { fechada = b; dyAlvo = b ? 0 : 12; },
    setModoN2(m) { modo = m; },
    setAlturaLiquido(y) { yLiquido = y; },
    atualizar(dt) {
      if (Math.abs(dy - dyAlvo) > 0.01) {
        dy += Math.sign(dyAlvo - dy) * Math.min(Math.abs(dyAlvo - dy), dt * 16);
        movel.position.y = dy;
      }
      const ativo = fechada && modo === 'borbulha' && dy < 0.05;
      for (const b of bolhas) {
        b.m.visible = ativo;
        if (!ativo) continue;
        b.t = (b.t + dt * b.v * 0.5) % 1;
        const y0 = yPonta + 0.4;
        b.m.position.set(pos.n2[0] + b.dx * 0.5 * (1 + b.t), y0 + b.t * Math.max(0.2, yLiquido - y0), pos.n2[1] + Math.sin(b.t * 9 + b.dx) * 0.15);
      }
    },
  };
}

// ---------------- potenciostato com tela ----------------
export interface CurvaTela { E: number[]; i: number[]; cor: string }
export type Potenciostato = Peca & {
  /** desenha o voltamograma (curvas empilhadas) e uma linha de status */
  setTela(curvas: CurvaTela[], status: string, marcas?: { rotulo: string; e: number }[]): void;
  corpoPos: THREE.Vector3;
};

export function potenciostato(d: { corpo_cm: [number, number, number] }, janela: [number, number]): Potenciostato {
  const [W, H, D] = d.corpo_cm;
  const grupo = new THREE.Group();
  grupo.add(new THREE.Mesh(caixaArred(W, H, D, 1.2, 0.35), fosco('#e6e9ee', 0.45)));
  const dw = W - 3;
  const dh = H - 3.4;
  let curvas: CurvaTela[] = [];
  let status = 'pronto';
  let marcas: { rotulo: string; e: number }[] = [];
  const desenhar = (ctx: CanvasRenderingContext2D, w: number, h: number) => {
    ctx.fillStyle = '#10140f';
    ctx.fillRect(0, 0, w, h);
    const x0 = w * 0.06, x1 = w * 0.97, y0 = h * 0.8, y1 = h * 0.14;
    ctx.strokeStyle = '#3b6b3b';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(x0, y1); ctx.lineTo(x0, y0); ctx.lineTo(x1, y0);
    ctx.stroke();
    const maxI = Math.max(0.5, ...curvas.flatMap((c) => c.i));
    const gx = (e: number) => x0 + ((e - janela[0]) / (janela[1] - janela[0])) * (x1 - x0);
    const gy = (i: number) => y0 - (Math.max(0, i) / (maxI * 1.1)) * (y0 - y1);
    for (const c of curvas) {
      ctx.strokeStyle = c.cor;
      ctx.lineWidth = 2;
      ctx.beginPath();
      c.E.forEach((e, j) => (j ? ctx.lineTo(gx(e), gy(c.i[j])) : ctx.moveTo(gx(e), gy(c.i[j]))));
      ctx.stroke();
    }
    ctx.fillStyle = '#9fe39f';
    ctx.font = `600 ${Math.round(h * 0.075)}px monospace`;
    ctx.textAlign = 'center';
    for (const m of marcas) ctx.fillText(m.rotulo, gx(m.e), y0 + h * 0.09);
    ctx.textAlign = 'left';
    ctx.fillText('DPASV  i (µA) × E (V)', x0, h * 0.09);
    ctx.fillStyle = '#c9f5c9';
    ctx.font = `600 ${Math.round(h * 0.07)}px sans-serif`;
    ctx.fillText(status, x0, h * 0.97);
  };
  const tela = canvasTex(512, Math.round((512 * dh) / dw), desenhar);
  const lcd = new THREE.Mesh(new THREE.PlaneGeometry(dw, dh), new THREE.MeshBasicMaterial({ map: tela.tex, toneMapped: false }));
  lcd.position.set(0, H - 1.5 - dh / 2 + 0.2, D / 2 + 0.02);
  const moldura = new THREE.Mesh(new THREE.PlaneGeometry(dw + 0.8, dh + 0.7), fosco('#2b3038', 0.5));
  moldura.position.copy(lcd.position).setZ(D / 2 + 0.01);
  grupo.add(moldura, lcd);
  for (let i = 0; i < 4; i++) {
    const botao = new THREE.Mesh(caixaArred(2.6, 0.5, 1.6, 0.4, 0.12), fosco('#3a3f47', 0.45));
    botao.rotation.x = Math.PI / 2;
    botao.position.set(-4.5 + i * 3.1, 1.2, D / 2 + 0.25);
    grupo.add(botao);
  }
  const redesenhar = () => { desenhar(tela.ctx, tela.canvas.width, tela.canvas.height); tela.tex.needsUpdate = true; };
  redesenhar();
  return {
    grupo,
    alvos: { potenciostato: grupo },
    corpoPos: new THREE.Vector3(0, H, 0),
    setTela(c, s, m = []) { curvas = c; status = s; marcas = m; redesenhar(); },
  };
}

// ---------------- cilindro de N₂ ----------------
export type CilindroN2 = Peca & { setValvula(m: ModoN2): void; topoRegulador: THREE.Vector3 };

export function cilindroN2(d: { diametro_cm: number; altura_cm: number }): CilindroN2 {
  const grupo = new THREE.Group();
  const r = d.diametro_cm / 2;
  const hCorpo = d.altura_cm - 9;
  const corpo = new THREE.Mesh(new THREE.CylinderGeometry(r, r, hCorpo, 28), fosco('#2f3b4a', 0.4, 0.2));
  corpo.position.y = hCorpo / 2;
  const ombro = new THREE.Mesh(new THREE.SphereGeometry(r, 28, 12, 0, Math.PI * 2, 0, Math.PI / 2), fosco('#e8ebef', 0.4));
  ombro.position.y = hCorpo;
  const pescoco = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.3, 2.2, 16), metal('#b9a24a', 0.35));
  pescoco.position.y = hCorpo + r * 0.85;
  const reg = new THREE.Mesh(caixaArred(3.6, 3, 3, 0.5, 0.2), metal('#b9a24a', 0.35));
  reg.position.set(0, d.altura_cm - 2.5, 0);
  const manometro = new THREE.Mesh(new THREE.CylinderGeometry(1.3, 1.3, 0.5, 20).rotateX(Math.PI / 2), fosco('#f4f4f2', 0.4));
  manometro.position.set(0, d.altura_cm - 2.2, 1.7);
  grupo.add(corpo, ombro, pescoco, reg, manometro);
  const rotulo = canvasTex(256, 64, (ctx, w, h) => {
    ctx.fillStyle = '#f2f4f7';
    ctx.font = '700 34px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('N₂', w / 2, h / 2);
  });
  const placa = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 1.05), new THREE.MeshBasicMaterial({ map: rotulo.tex, transparent: true }));
  placa.position.set(0, hCorpo * 0.55, r + 0.02);
  grupo.add(placa);
  const botao = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.9, 1.1, 20).rotateX(Math.PI / 2), fosco('#c43c3c', 0.4));
  botao.position.set(2.4, d.altura_cm - 2.5, 0.4);
  const ponteiro = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.9, 0.2), fosco('#ffffff', 0.3));
  ponteiro.position.set(0, 0.45, 0.65);
  botao.add(ponteiro);
  grupo.add(botao);
  const angulo = { fechada: 0, borbulha: -1.2, cobertor: 1.2 } as const;
  botao.rotation.z = angulo.fechada;
  return {
    grupo,
    alvos: { 'cilindro-n2': grupo },
    topoRegulador: new THREE.Vector3(-1.8, d.altura_cm - 2.5, 0),
    setValvula(m) { botao.rotation.z = angulo[m]; },
  };
}
