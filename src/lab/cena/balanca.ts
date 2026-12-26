// ============================================================
// balanca.ts — balança analítica genérica (4 casas, 0,0001 g) em escala.
// Medidas em src/data/lab/pecas-balanca-frascos.json (proporção aproximada,
// sem fonte conferida). Unidade: cm; origem no centro da base; +z = frente.
// Corta-vento de vidro com porta lateral deslizante, prato de aço,
// display em canvas e tecla TARA.
// ============================================================
import * as THREE from 'three';
import { canvasTex, caixaArred, fosco, metal, vidro } from './base';
import type { Peca } from './fabrica';
import { formatarLeitura, leituraInstavel } from './pecasLogica';

export interface DadosBalanca {
  largura_cm: number;
  profundidade_cm: number;
  altura_cm: number;
  base_altura_cm: number;
  camara_cm: { largura: number; profundidade: number; altura: number };
  prato_diametro_mm: number;
  prato_altura_cm: number;
}

export type BalancaAnalitica = Peca & {
  setMassa(g: number | null): void;
  setPorta(aberta: boolean): void;
  setEstavel(b: boolean): void;
  /** centro da face de cima do prato, no sistema do grupo */
  pratoPos: THREE.Vector3;
};

export function balancaAnalitica(d: DadosBalanca): BalancaAnalitica {
  const W = d.largura_cm;
  const D = d.profundidade_cm;
  const H = d.altura_cm;
  const hb = d.base_altura_cm;
  const c = d.camara_cm;
  const zF = D / 2;
  const zT = -D / 2;
  const zC = zF - 4 - c.profundidade / 2; // centro da câmara (deixa 4 cm de base à frente)
  const grupo = new THREE.Group();
  const alvos: Record<string, THREE.Object3D> = {};
  const corpoMat = fosco('#e6e9ee', 0.4);

  // ---- base: perfil lateral (frente baixa com display, topo plano sob a câmara) extrudado na largura
  const b = 0.4;
  const hFrente = 5.2;
  const perfil = new THREE.Shape();
  perfil.moveTo(zT + b, b);
  perfil.lineTo(zF - b, b);
  perfil.lineTo(zF - b, hFrente);
  perfil.lineTo(zF - 4, hb - b);
  perfil.lineTo(zT + b, hb - b);
  perfil.closePath();
  const geoBase = new THREE.ExtrudeGeometry(perfil, { depth: W - 2 * b, bevelEnabled: true, bevelThickness: b, bevelSize: b, bevelSegments: 3 });
  geoBase.rotateY(-Math.PI / 2);
  geoBase.translate(W / 2 - b, 0, 0);
  const base = new THREE.Mesh(geoBase, corpoMat);
  grupo.add(base);
  alvos.balanca = base;
  // pés niveladores
  for (const [x, z] of [[-W / 2 + 2, zF - 2.5], [W / 2 - 2, zF - 2.5], [-W / 2 + 2, zT + 2.5], [W / 2 - 2, zT + 2.5]]) {
    const pe = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.8, 0.3, 16), fosco('#2b3038', 0.6));
    pe.position.set(x, 0.1, z);
    grupo.add(pe);
  }

  // ---- coluna traseira (sustenta o topo do corta-vento)
  const colD = 7;
  const coluna = new THREE.Mesh(caixaArred(c.largura, H - hb + 0.2, colD, 0.8, 0.3), corpoMat);
  coluna.position.set(0, hb - 0.2, zT + colD / 2 + 0.4);
  grupo.add(coluna);

  // ---- display (canvas) na frente da base
  const dw = 7.2;
  const dh = 2.6;
  const tela = canvasTex(512, Math.round(512 * (dh / dw)), () => {});
  const lcd = new THREE.Mesh(new THREE.PlaneGeometry(dw, dh), new THREE.MeshBasicMaterial({ map: tela.tex, toneMapped: false }));
  lcd.position.set(-2.4, 2.9, zF + 0.01);
  const moldura = new THREE.Mesh(new THREE.PlaneGeometry(dw + 0.8, dh + 0.7), fosco('#2b3038', 0.5));
  moldura.position.set(-2.4, 2.9, zF + 0.005);
  grupo.add(moldura, lcd);
  alvos.display = lcd;

  // ---- tecla TARA (+ rótulo gravado)
  const tara = new THREE.Mesh(caixaArred(2.6, 0.5, 1.5, 0.4, 0.12), fosco('#3a3f47', 0.45));
  tara.rotation.x = Math.PI / 2;
  tara.position.set(W / 2 - 4.3, 2.9, zF + 0.25);
  grupo.add(tara);
  const rotTara = canvasTex(128, 48, (ctx, w, h) => {
    ctx.fillStyle = '#f2f4f7';
    ctx.font = '700 30px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('TARA', w / 2, h / 2);
  });
  const rt = new THREE.Mesh(new THREE.PlaneGeometry(2.0, 0.75), new THREE.MeshBasicMaterial({ map: rotTara.tex, transparent: true }));
  rt.position.set(W / 2 - 4.3, 2.9, zF + 0.52);
  grupo.add(rt);
  alvos.tara = tara;

  // ---- câmara de pesagem: base de aço, quadro, vidros e porta
  const yC0 = hb;
  const xE = c.largura / 2;
  const piso = new THREE.Mesh(caixaArred(c.largura, 0.25, c.profundidade, 0.4, 0.08), metal('#c6ccd3', 0.35));
  piso.position.set(0, yC0, zC);
  grupo.add(piso);
  const quadroMat = fosco('#c5cbd2', 0.35, 0.3);
  const montante = (x: number, z: number) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(0.4, c.altura, 0.4), quadroMat);
    m.position.set(x, yC0 + c.altura / 2, z);
    grupo.add(m);
  };
  for (const x of [-xE, xE]) for (const z of [zC - c.profundidade / 2 + 0.2, zC + c.profundidade / 2 - 0.2]) montante(x, z);
  const topo = new THREE.Mesh(caixaArred(c.largura + 0.4, 0.5, c.profundidade + 0.4, 0.5, 0.1), corpoMat);
  topo.position.set(0, yC0 + c.altura, zC);
  grupo.add(topo);
  // vidros fixos: frente, laterais esquerda e fundo-direito; topo é o próprio corpo
  const gl = (w: number, h: number, dd: number) => new THREE.BoxGeometry(w, h, dd);
  const vFrente = vidro(gl(c.largura - 0.6, c.altura - 0.5, 0.15), { opacity: 0.08 });
  vFrente.position.set(0, yC0 + c.altura / 2 + 0.1, zC + c.profundidade / 2 - 0.2);
  const vEsq = vidro(gl(0.15, c.altura - 0.5, c.profundidade - 0.6), { opacity: 0.08 });
  vEsq.position.set(-xE, yC0 + c.altura / 2 + 0.1, zC);
  const vFundo = vidro(gl(c.largura - 0.6, c.altura - 0.5, 0.15), { opacity: 0.08 });
  vFundo.position.set(0, yC0 + c.altura / 2 + 0.1, zC - c.profundidade / 2 + 0.2);
  const vDirFixo = vidro(gl(0.15, c.altura - 0.5, c.profundidade / 2 - 0.4), { opacity: 0.08 });
  vDirFixo.position.set(xE, yC0 + c.altura / 2 + 0.1, zC - c.profundidade / 4 + 0.2);
  grupo.add(vFrente, vEsq, vFundo, vDirFixo);
  // porta direita: desliza para trás (fica por fora do vidro fixo)
  const larguraPorta = c.profundidade / 2;
  const porta = new THREE.Group();
  porta.add(vidro(gl(0.15, c.altura - 0.5, larguraPorta), { opacity: 0.1 }));
  const puxador = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 2.6, 12), metal('#b8c0c9', 0.3));
  puxador.position.set(0.3, 0, larguraPorta / 2 - 0.9);
  porta.add(puxador);
  const molduraPorta = new THREE.Mesh(new THREE.BoxGeometry(0.2, c.altura - 0.3, 0.3), quadroMat);
  molduraPorta.position.set(0, 0, -larguraPorta / 2);
  porta.add(molduraPorta);
  // caixa de acerto invisível: facilita o toque no vidro
  const acerto = new THREE.Mesh(new THREE.BoxGeometry(0.6, c.altura - 0.5, larguraPorta), new THREE.MeshBasicMaterial({ visible: false }));
  porta.add(acerto);
  const zPortaFechada = zC + c.profundidade / 2 - 0.4 - larguraPorta / 2;
  const curso = c.profundidade / 2 - 0.4;
  porta.position.set(xE + 0.2, yC0 + c.altura / 2 + 0.1, zPortaFechada);
  grupo.add(porta);
  alvos.porta = porta;

  // ---- prato: haste + disco de aço com anel-guia
  const rPrato = d.prato_diametro_mm / 20;
  const yPrato = d.prato_altura_cm;
  const haste = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.5, yPrato - yC0 - 0.3, 16), metal('#9aa3ae', 0.35));
  haste.position.set(0, yC0 + (yPrato - yC0 - 0.3) / 2 + 0.1, zC);
  grupo.add(haste);
  const prato = new THREE.Group();
  const disco = new THREE.Mesh(new THREE.CylinderGeometry(rPrato, rPrato, 0.18, 48), metal('#d3d8de', 0.28));
  const aro = new THREE.Mesh(new THREE.TorusGeometry(rPrato, 0.07, 8, 48).rotateX(Math.PI / 2), metal('#e4e8ec', 0.25));
  aro.position.y = 0.09;
  prato.add(disco, aro);
  prato.position.set(0, yPrato - 0.09, zC);
  grupo.add(prato);
  alvos.prato = prato;
  const pratoPos = new THREE.Vector3(0, yPrato, zC);

  // ---- display vivo
  let massa: number | null = null;
  let estavel = true;
  let ultima = '';
  let quadro = 0;
  let acum = 0;
  function desenhar(texto: string) {
    if (texto === ultima) return;
    ultima = texto;
    const { ctx, canvas, tex } = tela;
    const w = canvas.width;
    const h = canvas.height;
    ctx.fillStyle = '#c7d9b4';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#1b2417';
    const [valor, un] = texto.split(' ');
    ctx.font = '700 104px monospace';
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    ctx.fillText(valor, w - 120, h * 0.52);
    ctx.font = '700 64px monospace';
    ctx.textAlign = 'left';
    ctx.fillText(un, w - 104, h * 0.56);
    // indicador de estabilidade: círculo cheio = estável
    ctx.beginPath();
    ctx.arc(34, h * 0.5, 14, 0, Math.PI * 2);
    if (estavel) ctx.fill();
    else {
      ctx.lineWidth = 4;
      ctx.stroke();
    }
    tex.needsUpdate = true;
  }
  const textoAtual = () => formatarLeitura(massa === null ? null : estavel ? massa : leituraInstavel(massa, quadro));
  desenhar(textoAtual());

  let alvoPorta = 0; // 0 fechada, 1 aberta
  let posPorta = 0;
  return {
    grupo,
    alvos,
    pratoPos,
    setMassa(g) {
      massa = g;
      desenhar(textoAtual());
    },
    setPorta(aberta) {
      alvoPorta = aberta ? 1 : 0;
    },
    setEstavel(b2) {
      estavel = b2;
      desenhar(textoAtual());
    },
    atualizar(dt) {
      if (posPorta !== alvoPorta) {
        const passo = (dt * 22) / curso;
        posPorta = alvoPorta > posPorta ? Math.min(alvoPorta, posPorta + passo) : Math.max(alvoPorta, posPorta - passo);
        porta.position.z = zPortaFechada - curso * posPorta;
      }
      if (!estavel && massa !== null) {
        acum += dt;
        if (acum > 0.12) {
          acum = 0;
          quadro++;
          desenhar(textoAtual());
        }
      }
    },
  };
}
