// ============================================================
// pecasAlAcac.ts — peças 3D específicas da bancada [Al(acac)3]:
//  • pHmetro de bancada com eletrodo combinado de vidro num suporte
//    (visor com pH vivo, calibração em 2 pontos, eletrodo que sobe e desce);
//  • pia (destino ERRADO de resíduo).
// Medidas: src/data/lab/al-acac3-bancada.json (seção "cena"), proporção
// aproximada [PENDENTE_FONTE]. Unidade: cm; base em y = 0; frente = +z.
// Origem do pHmetro = eixo do eletrodo no nível do tampo.
// Se outra bancada precisar de pHmetro, esta peça pode ser promovida a compartilhada.
// ============================================================
import * as THREE from 'three';
import { caixaArred, canvasTex, cilindroEntre, fosco, metal, vidro } from './base';
import type { Peca } from './fabrica';
import { formatarPh } from './pecasAlAcacLogica';

export interface DadosPhmetro {
  corpo_cm: [number, number, number];
  eletrodo_diametro_mm: number;
  eletrodo_comprimento_cm: number;
}

export type PHmetro = Peca & {
  /** pH no visor (null = eletrodo fora da solução) e linha de status */
  setLeitura(pH: number | null, status?: string): void;
  /** visor com texto livre (ex.: modo mV do eletrodo íon-seletivo) */
  setTexto(texto: string, status?: string): void;
  /** eletrodo na solução (true) ou erguido (false); anima */
  setImerso(b: boolean): void;
  /** y (local) da ponta do eletrodo quando mergulhado: ajuste para encostar no fundo do béquer */
  yPontaImersa: number;
  /** posição (local) do corpo do aparelho, para pôr rótulos */
  corpoPos: THREE.Vector3;
};

export function phmetro(d: DadosPhmetro, yPontaImersa = 10.3, gravacao = 'pH · CAL · READ'): PHmetro {
  const [W, H, D] = d.corpo_cm;
  const L = d.eletrodo_comprimento_cm;
  const r = d.eletrodo_diametro_mm / 20;
  const grupo = new THREE.Group();
  const alvos: Record<string, THREE.Object3D> = {};
  const xHaste = 20;
  const zHaste = -12;
  const dy = 11.6; // curso do eletrodo (erguido − mergulhado)
  const yBracoBaixo = yPontaImersa + L;
  const pintura = fosco('#3b4048', 0.45, 0.2);
  const aco = metal('#c4cad2', 0.25);

  // ---- suporte (fixo): base, haste ----
  const base = new THREE.Mesh(caixaArred(14, 1.2, 12, 1, 0.3), pintura);
  base.position.set(xHaste, 0, zHaste);
  const haste = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, yBracoBaixo + dy + 8, 18), aco);
  haste.position.set(xHaste, (yBracoBaixo + dy + 8) / 2, zHaste);
  grupo.add(base, haste);

  // ---- parte móvel: mufa + braço + garra + eletrodo ----
  const movel = new THREE.Group();
  const mufa = new THREE.Mesh(new THREE.BoxGeometry(2.6, 2.6, 2.6), pintura);
  mufa.position.set(xHaste, 0, zHaste);
  const braco = cilindroEntre(new THREE.Vector3(xHaste, 0, zHaste), new THREE.Vector3(0, 0, 0), 0.38, aco, 12);
  braco.geometry = new THREE.CylinderGeometry(0.38, 0.38, Math.hypot(xHaste, zHaste), 12);
  const garra = new THREE.Mesh(new THREE.CylinderGeometry(r + 0.35, r + 0.35, 1.8, 20), pintura);
  movel.add(mufa, braco, garra);

  // eletrodo combinado: corpo de vidro (referência) + bulbo sensível + tampa/plugue
  const eletrodo = new THREE.Group();
  const perfil = [
    [0.001, 0], [r * 0.62, 0.05], [r * 0.85, 0.55], [r, 1.5], [r, L - 0.2], [r * 0.95, L], [0.001, L],
  ].map(([x, y]) => new THREE.Vector2(x, y));
  // corpo de resina (cinza-claro, como nos eletrodos combinados) + ponta de vidro transparente
  const corpoResina = new THREE.Mesh(new THREE.CylinderGeometry(r, r, L - 3.4, 24).translate(0, 3.4 + (L - 3.4) / 2, 0), fosco('#cdd5de', 0.4));
  const faixaCor = new THREE.Mesh(new THREE.CylinderGeometry(r * 1.03, r * 1.03, 0.9, 24).translate(0, L - 5, 0), fosco('#3a7bd5', 0.45));
  const corpoVidro = vidro(new THREE.LatheGeometry(perfil.filter((q) => q.y <= 3.6), 24), { opacity: 0.25, fresnel: 0.9 });
  const solucaoInterna = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.72, r * 0.72, 3.2, 16), new THREE.MeshStandardMaterial({ color: '#8fb2d8', transparent: true, opacity: 0.35, roughness: 0.2 }));
  solucaoInterna.position.y = 1.8 + (L - 3.2) / 2;
  const bulbo = new THREE.Mesh(new THREE.SphereGeometry(r * 0.62, 16, 12), new THREE.MeshPhysicalMaterial({ color: '#cfe6ff', transparent: true, opacity: 0.55, roughness: 0.05, clearcoat: 1 }));
  bulbo.position.y = r * 0.62;
  const juncao = new THREE.Mesh(new THREE.CylinderGeometry(r * 1.02, r * 1.02, 0.35, 16), fosco('#1c2026', 0.6));
  juncao.position.y = 1.9;
  const tampa = new THREE.Mesh(new THREE.CylinderGeometry(r * 1.1, r * 1.1, 3.4, 20), fosco('#1d2127', 0.55));
  tampa.position.y = L + 1.5;
  eletrodo.add(corpoVidro, corpoResina, faixaCor, bulbo, juncao, tampa);
  void solucaoInterna;
  eletrodo.position.y = -L; // a ponta fica L abaixo do braço
  movel.add(eletrodo);
  grupo.add(movel);
  alvos.eletrodo = movel;

  // cabo do eletrodo ao aparelho (refeito quando o braço se move)
  const matCabo = fosco('#16181c', 0.7);
  const cabo = new THREE.Mesh(new THREE.BufferGeometry(), matCabo);
  grupo.add(cabo);

  // ---- aparelho de bancada ----
  const corpoPos = new THREE.Vector3(xHaste + 16, 0, zHaste - 2);
  const aparelho = new THREE.Group();
  aparelho.position.copy(corpoPos);
  const caixa = new THREE.Mesh(caixaArred(W, H, D, 1.2, 0.35), fosco('#e6e9ee', 0.45));
  aparelho.add(caixa);
  const dw = W - 4;
  const dh = 4.2;
  let ultimoTexto = 'pH –,––';
  let ultimoStatus = 'sem calibração';
  const desenhar = (ctx: CanvasRenderingContext2D, w: number, h: number) => {
    ctx.fillStyle = '#10140f';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#8dff8d';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.font = `700 ${Math.round(h * 0.52)}px monospace`;
    ctx.fillText(ultimoTexto, w * 0.06, h * 0.38);
    ctx.font = `600 ${Math.round(h * 0.17)}px sans-serif`;
    ctx.fillStyle = '#c9f5c9';
    ctx.fillText(ultimoStatus, w * 0.06, h * 0.82);
  };
  const tela = canvasTex(512, Math.round((512 * dh) / dw), desenhar);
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
  const rot = canvasTex(256, 48, (ctx, w, h) => {
    ctx.fillStyle = '#f2f4f7';
    ctx.font = '700 26px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(gravacao, w / 2, h / 2);
  });
  const gravura = new THREE.Mesh(new THREE.PlaneGeometry(8, 1.5), new THREE.MeshBasicMaterial({ map: rot.tex, transparent: true }));
  gravura.position.set(0, 0.75, D / 2 + 0.03);
  aparelho.add(gravura);
  grupo.add(aparelho);
  alvos.phmetro = aparelho;

  // ---- cabo: curva do plugue do eletrodo à traseira do aparelho ----
  const refazerCabo = (yBraco: number) => {
    const topo = new THREE.Vector3(0, yBraco + 1.6, 0);
    const curva = new THREE.CatmullRomCurve3([
      topo,
      new THREE.Vector3(2.5, yBraco + 3.4, -1.5),
      new THREE.Vector3(xHaste - 3, yBraco + 1.6, zHaste + 1),
      new THREE.Vector3(xHaste + 2.5, Math.max(4, yBraco - 12), zHaste + 3.5),
      new THREE.Vector3(corpoPos.x - W / 2 - 1.5, 3.4, corpoPos.z + 1),
      new THREE.Vector3(corpoPos.x - W / 2 + 0.3, 3.4, corpoPos.z),
    ]);
    cabo.geometry.dispose();
    cabo.geometry = new THREE.TubeGeometry(curva, 48, 0.2, 6);
  };

  let yBraco = yBracoBaixo + dy; // começa erguido
  let yAlvo = yBraco;
  const aplicar = () => {
    movel.position.y = yBraco;
    refazerCabo(yBraco);
  };
  aplicar();

  const setLeitura = (pH: number | null, status = '') => {
    ultimoTexto = formatarPh(pH);
    ultimoStatus = status;
    desenhar(tela.ctx, tela.canvas.width, tela.canvas.height);
    tela.tex.needsUpdate = true;
  };
  setLeitura(null, 'sem calibração');
  const setTexto = (texto: string, status = '') => {
    ultimoTexto = texto;
    ultimoStatus = status;
    desenhar(tela.ctx, tela.canvas.width, tela.canvas.height);
    tela.tex.needsUpdate = true;
  };

  return {
    grupo,
    alvos,
    yPontaImersa,
    corpoPos,
    setLeitura,
    setTexto,
    setImerso(b) {
      yAlvo = b ? yBracoBaixo : yBracoBaixo + dy;
    },
    atualizar(dt) {
      if (Math.abs(yBraco - yAlvo) > 0.01) {
        const passo = dt * 18;
        yBraco = yBraco < yAlvo ? Math.min(yAlvo, yBraco + passo) : Math.max(yAlvo, yBraco - passo);
        aplicar();
      }
    },
    destruir() {
      cabo.geometry.dispose();
    },
  };
}

// ---------------- pia (destino errado) ----------------
export function pia(d: { largura_cm: number; profundidade_cm: number; altura_cm: number }): Peca {
  const grupo = new THREE.Group();
  const aco = metal('#c9ced5', 0.3);
  const cuba = new THREE.Mesh(caixaArred(d.largura_cm, d.altura_cm, d.profundidade_cm, 1.5, 0.4), aco);
  const fundoEscuro = new THREE.Mesh(new THREE.BoxGeometry(d.largura_cm - 5, 0.1, d.profundidade_cm - 5), fosco('#2b3038', 0.6));
  fundoEscuro.position.y = d.altura_cm + 0.02;
  const ralo = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 1.4, 0.15, 24), fosco('#15181c', 0.6));
  ralo.position.set(0, d.altura_cm + 0.12, 2);
  // torneira
  const coluna = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 1, 9, 16), aco);
  coluna.position.set(0, d.altura_cm + 4.5, -d.profundidade_cm / 2 + 2.5);
  const bico = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 6, 14).rotateX(Math.PI / 2), aco);
  bico.position.set(0, d.altura_cm + 9, -d.profundidade_cm / 2 + 5);
  grupo.add(cuba, fundoEscuro, ralo, coluna, bico);
  const acerto = new THREE.Mesh(new THREE.BoxGeometry(d.largura_cm, d.altura_cm + 10, d.profundidade_cm), new THREE.MeshBasicMaterial({ visible: false }));
  acerto.position.y = (d.altura_cm + 10) / 2;
  grupo.add(acerto);
  return { grupo, alvos: { pia: grupo } };
}
