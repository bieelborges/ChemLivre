// ============================================================
// condutivimetro.ts — condutivímetro de bancada com a célula de duas placas num suporte e uma lâmpada
// em série com a célula (peça didática: acende conforme os íons levam a corrente).
// Mesma montagem do pHmetro (phmetroPia.ts): origem = eixo da célula no nível do tampo; o aparelho fica atrás, à direita.
// Proporção aproximada. Unidade: cm; base em y = 0; frente = +z.
// ============================================================
import * as THREE from 'three';
import { caixaArred, canvasTex, cilindroEntre, fosco, metal, vidro } from './base';
import type { Peca } from './fabrica';

export interface DadosCondutivimetro {
  corpo_cm: [number, number, number];
  celula_diametro_mm: number;
  celula_comprimento_cm: number;
}
export type Condutivimetro = Peca & {
  setLeitura(texto: string, status?: string): void;
  /** 0 = apagada, 1 = brilho cheio */
  setLampada(brilho: number): void;
  /** célula no líquido (true) ou erguida (false); anima */
  setImersa(b: boolean): void;
  corpoPos: THREE.Vector3;
  lampadaPos: THREE.Vector3;
};

export function condutivimetro(d: DadosCondutivimetro, yPontaImersa = 10.3): Condutivimetro {
  const [W, H, D] = d.corpo_cm;
  const L = d.celula_comprimento_cm;
  const r = d.celula_diametro_mm / 20;
  const grupo = new THREE.Group();
  const xHaste = 20;
  const zHaste = -12;
  const dy = 11.6; // curso da célula (erguida − mergulhada)
  const yBaixo = yPontaImersa + L;
  const pintura = fosco('#3b4048', 0.45, 0.2);
  const aco = metal('#c4cad2', 0.25);

  // ---- suporte fixo ----
  const pe = new THREE.Mesh(caixaArred(14, 1.2, 12, 1, 0.3), pintura);
  pe.position.set(xHaste, 0, zHaste);
  const alturaHaste = yBaixo + dy + 8;
  const haste = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, alturaHaste, 18), aco);
  haste.position.set(xHaste, alturaHaste / 2, zHaste);
  grupo.add(pe, haste);

  // ---- parte móvel: braço, garra e célula ----
  const movel = new THREE.Group();
  const mufa = new THREE.Mesh(new THREE.BoxGeometry(2.6, 2.6, 2.6), pintura);
  mufa.position.set(xHaste, 0, zHaste);
  const braco = cilindroEntre(new THREE.Vector3(xHaste, 0, zHaste), new THREE.Vector3(0, 0, 0), 0.38, aco, 12);
  const garra = new THREE.Mesh(new THREE.CylinderGeometry(r + 0.35, r + 0.35, 1.8, 20), pintura);
  movel.add(mufa, braco, garra);
  // célula de imersão: haste opaca, ponta de vidro aberta embaixo e, dentro dela, as duas placas platinizadas
  const celula = new THREE.Group();
  const hPonta = 2.6;
  const corpo = new THREE.Mesh(new THREE.CylinderGeometry(r, r, L - hPonta, 24).translate(0, hPonta + (L - hPonta) / 2, 0), fosco('#2c3a4a', 0.45));
  const faixa = new THREE.Mesh(new THREE.CylinderGeometry(r * 1.03, r * 1.03, 0.9, 24).translate(0, L - 5, 0), fosco('#d9a441', 0.45));
  const ponta = vidro(new THREE.CylinderGeometry(r, r, hPonta, 24, 1, true).translate(0, hPonta / 2, 0), { opacity: 0.22, fresnel: 0.9 });
  const matPlaca = fosco('#23252a', 0.85, 0.3);
  for (const s of [-1, 1]) {
    const placa = new THREE.Mesh(new THREE.BoxGeometry(0.07, 1.1, 0.7), matPlaca);
    placa.position.set(s * 0.26, 0.95, 0);
    const fio = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 1.2, 8), aco);
    fio.position.set(s * 0.26, 2.05, 0);
    celula.add(placa, fio);
  }
  const tampa = new THREE.Mesh(new THREE.CylinderGeometry(r * 1.1, r * 1.1, 3, 20), fosco('#1d2127', 0.55));
  tampa.position.y = L + 1.4;
  celula.add(corpo, faixa, ponta, tampa);
  celula.position.y = -L;
  movel.add(celula);
  grupo.add(movel);

  // ---- aparelho ----
  const corpoPos = new THREE.Vector3(xHaste + 16, 0, zHaste - 2);
  const aparelho = new THREE.Group();
  aparelho.position.copy(corpoPos);
  aparelho.add(new THREE.Mesh(caixaArred(W, H, D, 1.2, 0.35), fosco('#e6e9ee', 0.45)));
  const dw = W - 4;
  const dh = 4.2;
  const tela = canvasTex(512, Math.round((512 * dh) / dw), () => {});
  const lcd = new THREE.Mesh(new THREE.PlaneGeometry(dw, dh), new THREE.MeshBasicMaterial({ map: tela.tex, toneMapped: false }));
  lcd.position.set(0, H - 3.2, D / 2 + 0.02);
  const moldura = new THREE.Mesh(new THREE.PlaneGeometry(dw + 0.8, dh + 0.7), fosco('#2b3038', 0.5));
  moldura.position.set(0, H - 3.2, D / 2 + 0.01);
  aparelho.add(moldura, lcd);
  for (let i = 0; i < 4; i++) {
    const tecla = new THREE.Mesh(caixaArred(2.6, 0.5, 1.6, 0.4, 0.12), fosco('#3a3f47', 0.45));
    tecla.rotation.x = Math.PI / 2;
    tecla.position.set(-4.5 + i * 3.1, 1.9, D / 2 + 0.25);
    aparelho.add(tecla);
  }
  grupo.add(aparelho);
  let ultimo = '';
  const setLeitura = (texto: string, status = '') => {
    if (ultimo === texto + status) return;
    ultimo = texto + status;
    const { ctx, canvas } = tela;
    const { width: w, height: h } = canvas;
    ctx.fillStyle = '#10140f';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#8dff8d';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.font = `700 ${Math.round(h * 0.46)}px monospace`;
    ctx.fillText(texto, w * 0.05, h * 0.38);
    ctx.font = `600 ${Math.round(h * 0.17)}px sans-serif`;
    ctx.fillStyle = '#c9f5c9';
    ctx.fillText(status, w * 0.06, h * 0.82);
    tela.tex.needsUpdate = true;
  };
  setLeitura('–,–– mS/cm', 'sem calibração');

  // ---- lâmpada: base isolante, soquete, bulbo e filamento ----
  const lampadaPos = new THREE.Vector3(corpoPos.x + W / 2 + 7, 0, corpoPos.z + 5);
  const lamp = new THREE.Group();
  lamp.position.copy(lampadaPos);
  const baseLamp = new THREE.Mesh(caixaArred(8, 1.4, 6, 0.8, 0.25), fosco('#2f3640', 0.5));
  const soquete = new THREE.Mesh(new THREE.CylinderGeometry(1.35, 1.5, 2.4, 28).translate(0, 2.6, 0), fosco('#efe9dc', 0.5));
  const rosca = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.15, 0.9, 28).translate(0, 4.2, 0), aco);
  const perfil = [[1.1, 0], [1.25, 0.6], [2.1, 2], [2.5, 3.3], [2.25, 4.6], [1.3, 5.6], [0.001, 5.9]].map(([x, y]) => new THREE.Vector2(x, y));
  const matBulbo = new THREE.MeshPhysicalMaterial({ color: '#ffffff', emissive: '#ffc45a', emissiveIntensity: 0, transparent: true, opacity: 0.24, roughness: 0.05, clearcoat: 1, side: THREE.DoubleSide, depthWrite: false });
  const bulbo = new THREE.Mesh(new THREE.LatheGeometry(new THREE.SplineCurve(perfil).getPoints(36), 36), matBulbo);
  bulbo.position.y = 4.5;
  const matFil = new THREE.MeshBasicMaterial({ color: '#5b5f66', toneMapped: false });
  const filamento = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(Array.from({ length: 13 }, (_, i) => new THREE.Vector3(-0.9 + i * 0.15, 7.7 + (i % 2 ? 0.28 : 0), 0))), 60, 0.07, 6), matFil);
  for (const s of [-1, 1]) lamp.add(cilindroEntre(new THREE.Vector3(s * 0.4, 4.4, 0), new THREE.Vector3(s * 0.9, 7.7, 0), 0.05, aco, 8));
  const halo = canvasTex(128, 128, (ctx, w, h) => {
    const g = ctx.createRadialGradient(w / 2, h / 2, 2, w / 2, h / 2, w / 2);
    g.addColorStop(0, 'rgba(255,214,120,1)');
    g.addColorStop(0.35, 'rgba(255,190,80,0.45)');
    g.addColorStop(1, 'rgba(255,180,60,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
  });
  const brilho = new THREE.Sprite(new THREE.SpriteMaterial({ map: halo.tex, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }));
  brilho.position.y = 7.8;
  brilho.scale.setScalar(15);
  brilho.raycast = () => {}; // o halo não rouba o toque dos vizinhos
  lamp.add(baseLamp, soquete, rosca, bulbo, filamento, brilho);
  grupo.add(lamp);
  const apagado = new THREE.Color('#5b5f66');
  const aceso = new THREE.Color('#fff1c4');
  const setLampada = (b: number) => {
    matFil.color.lerpColors(apagado, aceso, Math.min(1, b * 1.6));
    matBulbo.emissiveIntensity = b * 1.1;
    matBulbo.opacity = 0.24 + 0.4 * b;
    brilho.material.opacity = b * 0.85;
  };

  // ---- cabos ----
  const matCabo = fosco('#16181c', 0.7);
  const cabo = new THREE.Mesh(new THREE.BufferGeometry(), matCabo);
  grupo.add(cabo);
  for (const [s, cor] of [[-1, '#c8322b'], [1, '#1b1e23']] as const) {
    const curva = new THREE.CatmullRomCurve3([
      new THREE.Vector3(corpoPos.x + W / 2 - 0.2, 2.6, corpoPos.z + s * 1.4),
      new THREE.Vector3(corpoPos.x + W / 2 + 1.8, 1, corpoPos.z + 2 + s * 1.2),
      new THREE.Vector3(lampadaPos.x - 4, 0.8, lampadaPos.z + s * 1.2),
    ]);
    grupo.add(new THREE.Mesh(new THREE.TubeGeometry(curva, 24, 0.18, 8), fosco(cor, 0.55)));
  }
  let y = yBaixo + dy; // começa erguida
  let alvoY = y;
  const aplicar = () => {
    movel.position.y = y;
    cabo.geometry.dispose();
    cabo.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, y + 2.6, 0), new THREE.Vector3(2.5, y + 4.4, -1.5), new THREE.Vector3(xHaste - 3, y + 1.6, zHaste + 1),
      new THREE.Vector3(xHaste + 2.5, Math.max(4, y - 12), zHaste + 3.5), new THREE.Vector3(corpoPos.x - W / 2 - 1.5, 3.4, corpoPos.z + 1), new THREE.Vector3(corpoPos.x - W / 2 + 0.3, 3.4, corpoPos.z),
    ]), 48, 0.2, 6);
  };
  aplicar();

  return {
    grupo,
    alvos: { condutivimetro: aparelho, celula: movel, lampada: lamp },
    corpoPos,
    lampadaPos,
    setLeitura,
    setLampada,
    setImersa(b) { alvoY = b ? yBaixo : yBaixo + dy; },
    atualizar(dt) {
      if (Math.abs(y - alvoY) <= 0.01) return;
      const passo = dt * 18;
      y = y < alvoY ? Math.min(alvoY, y + passo) : Math.max(alvoY, y - passo);
      aplicar();
    },
    destruir() { cabo.geometry.dispose(); },
  };
}
