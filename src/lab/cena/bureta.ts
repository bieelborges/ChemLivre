// ============================================================
// bureta.ts — suporte universal + bureta de 25 ou 50 mL EM ESCALA.
// Medidas: src/data/lab/pecas-chapa-bureta.json. Escala impressa à maneira da
// ISO 385 (0 no topo, 0,1 mL por traço, numeração a cada 1 mL, classe A com
// tolerância gravada); diâmetros e comprimentos: sem fonte conferida -> proporção
// aproximada. O comprimento da escala sai de V / (π·r_int²), não de um valor solto.
// Unidade: cm. Origem = pé da bureta no tampo (eixo da bureta em x = 0, z = 0);
// a haste do suporte fica atrás (z < 0); +z = frente.
// Alvos: 'bureta', 'torneira', 'suporte'.
// ============================================================
import * as THREE from 'three';
import { canvasTex, caixaArred, fosco, liquidoMat, metal, vidro } from './base';
import type { Peca } from './fabrica';

const mm = (v: number) => v / 10;

// ---------------- lógica pura (testável sem WebGL) ----------------
export interface DadosBureta {
  volume_mL: 25 | 50;
  diametro_interno_mm: number;
  diametro_externo_mm: number;
  tolerancia_classe_A_mL: number;
  divisao_mL: number;
  altura_ponta_ao_tampo_cm: number;
  torneira_acima_da_ponta_cm: number;
  marca_final_acima_da_torneira_cm: number;
  folga_acima_do_zero_cm: number;
}

export interface GeometriaBureta {
  volume: number;
  rIn: number;
  rOut: number;
  /** mL por cm de tubo */
  areaPorCm: number;
  comprimentoEscala: number;
  yPonta: number;
  yTorneira: number;
  /** marca do volume nominal (50 ou 25) */
  yFim: number;
  /** marca do 0 */
  yZero: number;
  yTopo: number;
}

export function geometriaBureta(d: DadosBureta): GeometriaBureta {
  const rIn = mm(d.diametro_interno_mm) / 2;
  const areaPorCm = Math.PI * rIn * rIn; // cm² = mL/cm
  const comprimentoEscala = d.volume_mL / areaPorCm;
  const yPonta = d.altura_ponta_ao_tampo_cm;
  const yTorneira = yPonta + d.torneira_acima_da_ponta_cm;
  const yFim = yTorneira + d.marca_final_acima_da_torneira_cm;
  const yZero = yFim + comprimentoEscala;
  return { volume: d.volume_mL, rIn, rOut: mm(d.diametro_externo_mm) / 2, areaPorCm, comprimentoEscala, yPonta, yTorneira, yFim, yZero, yTopo: yZero + d.folga_acima_do_zero_cm };
}

/** Leitura na escala (mL gastos): 0 no topo; cheia até o zero -> 0. */
export function leituraBureta(g: GeometriaBureta, restantes: number): number {
  return g.volume - restantes;
}

/** Altura (y) do menisco para um volume restante (mL entre a marca final e o nível). */
export function yMenisco(g: GeometriaBureta, restantes: number): number {
  const r = Math.min(Math.max(restantes, 0), g.volume * 1.06); // até um pouco acima do zero
  return g.yFim + r / g.areaPorCm;
}

/** Inverso de yMenisco. */
export function restantesNoMenisco(g: GeometriaBureta, y: number): number {
  return (y - g.yFim) * g.areaPorCm;
}

/** Torneira: abertura 0 (fechada, cabo transversal) .. 1 (aberta, cabo paralelo ao tubo) -> rad. */
export function anguloTorneira(abertura: number): number {
  return (Math.min(1, Math.max(0, abertura)) * Math.PI) / 2;
}

/** Posição (cm de tubo a partir do zero) dos traços de 0,1 mL entre v0 e v1; k inteiro = décimos. */
export function tracosEscala(g: GeometriaBureta, divisao: number, v0: number, v1: number) {
  const out: { leitura: number; y: number; inteiro: boolean; meio: boolean }[] = [];
  const passo = Math.round(divisao * 100);
  for (let k = Math.round(v0 * 100); k <= Math.round(v1 * 100); k += passo) {
    const leitura = k / 100;
    const dez = Math.round(leitura * 10);
    out.push({ leitura, y: g.yZero - leitura / g.areaPorCm, inteiro: dez % 10 === 0, meio: dez % 5 === 0 });
  }
  return out;
}

// ---------------- peça ----------------
type Opcoes = Partial<DadosBureta> & { volume_mL: 25 | 50 };

const PADRAO: Record<25 | 50, DadosBureta> = {
  25: { volume_mL: 25, diametro_interno_mm: 8, diametro_externo_mm: 10.5, tolerancia_classe_A_mL: 0.03, divisao_mL: 0.1, altura_ponta_ao_tampo_cm: 17, torneira_acima_da_ponta_cm: 7, marca_final_acima_da_torneira_cm: 6, folga_acima_do_zero_cm: 4 },
  50: { volume_mL: 50, diametro_interno_mm: 11, diametro_externo_mm: 14, tolerancia_classe_A_mL: 0.05, divisao_mL: 0.1, altura_ponta_ao_tampo_cm: 17, torneira_acima_da_ponta_cm: 7, marca_final_acima_da_torneira_cm: 6, folga_acima_do_zero_cm: 4 },
};

const PX_CM = 90;

function faixaCurva(r: number, y0: number, y1: number, arcoGraus: number, centroGraus: number, tex: THREE.Texture) {
  const th = THREE.MathUtils.degToRad(arcoGraus);
  const c = THREE.MathUtils.degToRad(centroGraus - arcoGraus / 2);
  const geo = new THREE.CylinderGeometry(r, r, y1 - y0, 20, 1, true, c, th).translate(0, (y0 + y1) / 2, 0);
  const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: tex, transparent: true, roughness: 0.7, depthWrite: false }));
  m.renderOrder = 6;
  return m;
}

export function suporteComBureta(entrada: Opcoes): Peca & {
  geometria: GeometriaBureta;
  /** extremidade da ponta, em coordenadas LOCAIS do grupo */
  pontaPos: THREE.Vector3;
  pontaMundo(): THREE.Vector3;
  setVolume(restantes_mL: number): void;
  setTorneira(abertura: number): void;
  gota(): void;
  /** y (local) onde a gota/jato termina (nível do líquido no frasco) */
  setAlturaQueda(y: number): void;
} {
  const d: DadosBureta = { ...PADRAO[entrada.volume_mL], ...entrada };
  const g = geometriaBureta(d);
  const grupo = new THREE.Group();
  const alvos: Record<string, THREE.Object3D> = {};

  // ---- suporte universal: base, haste, mufa, braço e garra ----
  const pintura = fosco('#3b4048', 0.45, 0.2);
  const aco = metal('#c4cad2', 0.25);
  const suporte = new THREE.Group();
  const zHaste = -13;
  const yGarra = g.yZero + 1.5;
  const base = new THREE.Mesh(caixaArred(20, 1.2, 25, 1, 0.3), pintura);
  base.position.z = -3;
  const hasteH = yGarra + 12;
  const haste = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.6, hasteH, 20), aco);
  haste.position.set(0, hasteH / 2, zHaste);
  const mufa = new THREE.Mesh(new THREE.BoxGeometry(2.6, 2.6, 2.6), pintura);
  mufa.position.set(0, yGarra, zHaste);
  const parafuso = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.25, 3, 10).rotateZ(Math.PI / 2), aco);
  parafuso.position.set(2.4, yGarra, zHaste);
  const braco = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.4, 11.5, 12).rotateX(Math.PI / 2), aco);
  braco.position.set(0, yGarra, zHaste + 5.75 + 1.3);
  suporte.add(base, haste, mufa, parafuso, braco);
  // garra em "V" aberta para a frente: dois dedos com borracha
  for (const s of [-1, 1]) {
    const dedo = new THREE.Mesh(new THREE.BoxGeometry(0.5, 2.2, 3.2), pintura);
    dedo.position.set(s * (g.rOut + 0.45), yGarra, -0.3);
    dedo.rotation.y = s * 0.35;
    const borracha = new THREE.Mesh(new THREE.BoxGeometry(0.25, 1.8, 1.6), fosco('#a8322d', 0.8));
    borracha.position.set(s * (g.rOut + 0.12), yGarra, -0.4);
    suporte.add(dedo, borracha);
  }
  const pes = [-8, 8].map((x) => {
    const p = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 1, 0.3, 14), fosco('#1c2026', 0.9));
    p.position.set(x, -0.05, 6);
    return p;
  });
  suporte.add(...pes);
  grupo.add(suporte);
  alvos.suporte = suporte;

  // ---- bureta de vidro: tubo + gargalo + corpo da torneira + ponta ----
  const bureta = new THREE.Group();
  const yBaseTubo = g.yTorneira + 2.2;
  // tubo (casca) + ponto de afunilamento do fundo
  bureta.add(vidro(new THREE.LatheGeometry([new THREE.Vector2(g.rOut, yBaseTubo + 0.6), new THREE.Vector2(g.rOut, g.yTopo - 0.3), new THREE.Vector2(g.rOut + 0.12, g.yTopo), new THREE.Vector2(g.rIn + 0.05, g.yTopo), new THREE.Vector2(g.rIn, g.yTopo - 0.3), new THREE.Vector2(g.rIn, yBaseTubo + 0.9), new THREE.Vector2(0.3, yBaseTubo - 0.2)], 32), { fresnel: 0.95 }));
  const gargalo = vidro(new THREE.CylinderGeometry(0.42, 0.42, 2.0, 18, 1, true).translate(0, g.yTorneira + 1.0, 0));
  const corpoTorn = vidro(new THREE.CylinderGeometry(0.5, 0.5, 2.6, 20).rotateX(Math.PI / 2).translate(0, g.yTorneira, 0), { opacity: 0.16 });
  const yIniPonta = g.yTorneira - 0.9;
  const ponta = vidro(new THREE.CylinderGeometry(0.34, 0.13, yIniPonta - g.yPonta, 18, 1, true).translate(0, (yIniPonta + g.yPonta) / 2, 0));
  bureta.add(gargalo, corpoTorn, ponta);

  // escala impressa: 2 faixas (metades do volume) para a textura não passar de ~2400 px
  const metade = d.volume_mL / 2;
  for (const [v0, v1] of [[0, metade], [metade, d.volume_mL]] as const) {
    const margem = 0.5; // cm acima/abaixo
    const yTopoF = g.yZero - v0 / g.areaPorCm + margem;
    const yBaseF = g.yZero - v1 / g.areaPorCm - margem;
    const Hpx = Math.round((yTopoF - yBaseF) * PX_CM);
    const arco = 100;
    const Wpx = Math.round(g.rOut * THREE.MathUtils.degToRad(arco) * PX_CM);
    const { tex } = canvasTex(Wpx, Hpx, (ctx) => {
      ctx.clearRect(0, 0, Wpx, Hpx);
      ctx.fillStyle = '#1b2a4a';
      ctx.strokeStyle = '#1b2a4a';
      ctx.font = `600 ${Math.round(0.3 * PX_CM)}px monospace`;
      ctx.textBaseline = 'middle';
      for (const t of tracosEscala(g, d.divisao_mL, v0, v1)) {
        const y = (yTopoF - t.y) * PX_CM;
        const L = t.inteiro ? 0.42 : t.meio ? 0.3 : 0.18;
        ctx.lineWidth = t.inteiro ? 3 : 2;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(L * PX_CM, y);
        ctx.stroke();
        if (t.inteiro) ctx.fillText(String(Math.round(t.leitura)), 0.48 * PX_CM, y);
      }
    });
    bureta.add(faixaCurva(g.rOut + 0.004, yBaseF, yTopoF, arco, 18, tex));
  }
  // inscrições gravadas ao lado: norma, volume, tolerância, classe, temperatura, "Ex"
  {
    const compr = Math.min(20, g.comprimentoEscala * 0.6);
    const arco = 46;
    const Wpx = Math.round(g.rOut * THREE.MathUtils.degToRad(arco) * PX_CM);
    const Hpx = Math.round(compr * PX_CM);
    const tol = String(d.tolerancia_classe_A_mL).replace('.', ',');
    const { tex } = canvasTex(Wpx, Hpx, (ctx) => {
      ctx.clearRect(0, 0, Wpx, Hpx);
      ctx.fillStyle = '#1b2a4a';
      ctx.font = `600 ${Math.round(0.26 * PX_CM)}px sans-serif`;
      ctx.textBaseline = 'middle';
      ctx.textAlign = 'left';
      ctx.translate(Wpx / 2, Hpx);
      ctx.rotate(-Math.PI / 2);
      ctx.fillText(`${d.volume_mL} mL ± ${tol}   A   20 °C   Ex`, 8, 0);
    });
    bureta.add(faixaCurva(g.rOut + 0.004, g.yZero - compr - 2, g.yZero - 2, arco, -60, tex));
  }
  grupo.add(bureta);
  alvos.bureta = bureta;

  // ---- líquido: coluna no tubo, ponta cheia, menisco ----
  const mat = liquidoMat('#e9f1ff', 0.24);
  const coluna = new THREE.Mesh(new THREE.CylinderGeometry(g.rIn - 0.02, g.rIn - 0.02, 1, 24).translate(0, 0.5, 0), mat);
  coluna.renderOrder = 2;
  coluna.position.y = yBaseTubo + 0.9;
  const pescoco = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, yBaseTubo + 0.9 - yIniPonta, 12).translate(0, (yBaseTubo + 0.9 - yIniPonta) / 2, 0), mat);
  pescoco.position.y = yIniPonta;
  pescoco.renderOrder = 2;
  const pontaLiq = new THREE.Mesh(new THREE.CylinderGeometry(0.27, 0.1, yIniPonta - g.yPonta, 12).translate(0, (yIniPonta - g.yPonta) / 2, 0), mat);
  pontaLiq.position.y = g.yPonta;
  pontaLiq.renderOrder = 2;
  const menisco = new THREE.Mesh(new THREE.TorusGeometry(g.rIn - 0.07, 0.07, 8, 28).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#1d2430', transparent: true, opacity: 0.75, depthWrite: false }));
  menisco.renderOrder = 3;
  const discoMenisco = new THREE.Mesh(new THREE.SphereGeometry(g.rIn - 0.03, 20, 8, 0, Math.PI * 2, Math.PI * 0.62, Math.PI * 0.38), new THREE.MeshBasicMaterial({ color: '#c9d6ea', transparent: true, opacity: 0.35, depthWrite: false }));
  discoMenisco.renderOrder = 3;
  grupo.add(coluna, pescoco, pontaLiq, menisco, discoMenisco);

  // ---- torneira de PTFE: chave no eixo z, cabo transversal (fechada) ----
  const torneira = new THREE.Group();
  const ptfe = fosco('#eef1f4', 0.5);
  const chave = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.3, 3.4, 18).rotateX(Math.PI / 2), ptfe);
  const cabo = new THREE.Mesh(caixaArred(2.8, 0.5, 0.5, 0.2, 0.08), ptfe);
  cabo.position.set(1.35, 0, 1.75); // aponta para +x (fechada)
  const porca = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.5, 6).rotateX(Math.PI / 2), fosco('#3a7bd5', 0.5));
  porca.position.z = -1.7;
  torneira.add(chave, cabo, porca);
  torneira.position.set(0, g.yTorneira, 0);
  grupo.add(torneira);
  alvos.torneira = torneira;

  // ---- gotas e jato ----
  const pontaPos = new THREE.Vector3(0, g.yPonta, 0);
  let yAlvo = 0;
  let abertura = 0;
  const matGota = liquidoMat('#e9f1ff', 0.7);
  const jato = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 1, 8).translate(0, -0.5, 0), matGota);
  jato.position.copy(pontaPos);
  jato.visible = false;
  grupo.add(jato);
  const gotas: { m: THREE.Mesh; t: number; y: number; v: number }[] = [];
  const GRAV = 600; // cm/s² (mais lento que a real, para dar para ver)

  function ajustarJato() {
    jato.visible = abertura > 0.75;
    jato.scale.y = Math.max(0.01, pontaPos.y - yAlvo);
  }

  function atualizarMenisco(restantes: number) {
    const y = yMenisco(g, restantes);
    const acima = Math.max(0, y - (yBaseTubo + 0.9));
    coluna.visible = acima > 0.01;
    coluna.scale.y = Math.max(0.001, acima);
    menisco.position.y = y;
    discoMenisco.position.y = y;
  }
  atualizarMenisco(g.volume);

  return {
    grupo,
    alvos,
    geometria: g,
    pontaPos,
    pontaMundo: () => grupo.localToWorld(pontaPos.clone()),
    setVolume(restantes) {
      atualizarMenisco(restantes);
    },
    setTorneira(a) {
      abertura = Math.min(1, Math.max(0, a));
      torneira.rotation.z = anguloTorneira(abertura);
      ajustarJato();
    },
    setAlturaQueda(y) {
      yAlvo = y;
      ajustarJato();
    },
    gota() {
      const m = new THREE.Mesh(new THREE.SphereGeometry(0.17, 12, 10), matGota);
      m.position.copy(pontaPos);
      m.scale.setScalar(0.1);
      grupo.add(m);
      gotas.push({ m, t: 0, y: pontaPos.y - 0.1, v: 0 });
    },
    atualizar(dt) {
      for (let i = gotas.length - 1; i >= 0; i--) {
        const q = gotas[i];
        q.t += dt;
        if (q.t < 0.15) {
          q.m.scale.setScalar(0.1 + 0.9 * (q.t / 0.15)); // a gota cresce na ponta
          q.m.position.y = pontaPos.y - 0.1 * (q.t / 0.15);
          continue;
        }
        q.v += GRAV * dt;
        q.y -= q.v * dt;
        q.m.position.y = q.y;
        q.m.scale.set(0.8, 1.15, 0.8); // alongada em queda
        if (q.y <= yAlvo) {
          grupo.remove(q.m);
          q.m.geometry.dispose();
          gotas.splice(i, 1);
        }
      }
    },
    destruir() {
      matGota.dispose();
    },
  };
}
