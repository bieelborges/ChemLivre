// ============================================================
// cena.ts — a BANCADA 3D da bancada 1 ([Co(acac)3] + UV-Vis).
// Só desenha e anima; quem decide a química é o motor
// (src/lab/motor/bancada.svelte.ts). A tela (Bancada3D.svelte) liga
// os dois: lê o estado do motor e chama os "set..." daqui.
// Parte genérica (sala, câmera, toque, rótulos): ./fabrica.ts.
// Unidade: cm. Tampo da bancada em y = 0.
// ============================================================
import * as THREE from 'three';
import { CSS2DObject } from 'three/addons/renderers/CSS2DRenderer.js';
import { easeIO } from './base';
import { criarFabricaDeCena, V } from './fabrica';
import { espectrofotometro, type DadosCarcaca } from './espectrofotometro';
import { balaoVolumetrico, bequer, cubeta, estante, type Recipiente } from './vidraria';
import { quadroNaParede } from './quadroParede';
export interface DadosCena {
  carcaca: DadosCarcaca;
  bequer: { diametro_mm: number; altura_max_mm: number; parede_min_mm: number };
  balao: { diametro_mm: number; altura_mm: number; gargalo_interno_mm: number };
  cubeta: { externo_mm: number[]; caminho_mm: number };
  /** quadros da parede: alvo ('quadro-1'…), título e texto curto */
  quadros?: { alvo: string; titulo: string; curto: string }[];
}

export type Alvo = string; // 'aparelho' | 'lambda' | 'zero' | 'cem' | 'mostrador' | 'compartimento' | 'cubeta' | 'etanol' | 'amostra' | 'descarte' | 'estante' | 'padrao-0'…

const MAX_PADROES = 7;

export function criarCena(container: HTMLElement, d: DadosCena) {
  const f = criarFabricaDeCena(container);
  const { scene, rotulo, marcar, sombra, tween } = f;

  // ---------------- espectrofotômetro ----------------
  const ap = espectrofotometro(d.carcaca);
  ap.grupo.position.set(0, 0, -14);
  const alvosAp: Record<string, THREE.Object3D> = {};
  for (const [nome, o] of Object.entries(ap.alvos)) alvosAp[nome === 'janela' ? 'lambda' : nome] = o;
  f.adicionarPeca({ grupo: ap.grupo, alvos: alvosAp, atualizar: ap.atualizar });

  // ---------------- vidraria em escala ----------------
  // estante com os balões dos padrões (à esquerda)
  const PASSO = 5.4;
  const xEst = -66;
  const est = estante(MAX_PADROES, PASSO);
  est.position.set(xEst + (MAX_PADROES * PASSO) / 2 - PASSO / 2, 0, 8);
  scene.add(est);
  marcar(est, 'estante');
  const rotEstante = rotulo(est, new THREE.Vector3(0, 16.5, 0), 'cima');
  rotEstante.textContent = 'padrões (mmol/L)';
  const baloes: (Recipiente & { marcaY: number })[] = [];
  const rotBaloes: HTMLDivElement[] = [];
  for (let k = 0; k < MAX_PADROES; k++) {
    const b = balaoVolumetrico(d.balao);
    b.grupo.position.set(xEst + k * PASSO, 0.8, 8);
    b.grupo.visible = false;
    scene.add(b.grupo);
    marcar(b.grupo, `padrao-${k}`);
    baloes.push(b);
    rotBaloes.push(rotulo(b.grupo, new THREE.Vector3(0, 12.6, 0), 'cima balao'));
  }
  // balão com o produto dissolvido (à direita da estante)
  const balaoAmostra = balaoVolumetrico(d.balao);
  balaoAmostra.grupo.position.set(-20, 0, 14);
  scene.add(sombra(balaoAmostra.grupo));
  marcar(balaoAmostra.grupo, 'amostra');
  const rotAmostra = rotulo(balaoAmostra.grupo, new THREE.Vector3(0, 13.4, 0), 'cima');
  // béquer de etanol (o branco) e béquer de descarte (à direita)
  const etanol = bequer(d.bequer);
  etanol.grupo.position.set(30, 0, 12);
  etanol.setNivel(0.55);
  etanol.setCor('#eef4ff', 0.25);
  scene.add(etanol.grupo);
  marcar(etanol.grupo, 'etanol');
  const rotEtanol = rotulo(etanol.grupo, new THREE.Vector3(0, 8, 0), 'cima');
  rotEtanol.innerHTML = 'etanol <b>(branco)</b>';
  const descarte = bequer(d.bequer);
  descarte.grupo.position.set(40, 0, 2);
  descarte.setNivel(0.15);
  descarte.setCor('#bcd6b4', 0.4);
  scene.add(descarte.grupo);
  marcar(descarte.grupo, 'descarte');
  const rotDescarte = rotulo(descarte.grupo, new THREE.Vector3(0, 8, 0), 'cima');
  rotDescarte.textContent = 'descarte';

  // cubeta (12,5 × 12,5 × 45 mm)
  const cub = cubeta(d.cubeta);
  const POUSO = new THREE.Vector3(24, 0, 20);
  cub.grupo.position.copy(POUSO);
  cub.setNivel(0);
  scene.add(cub.grupo);
  marcar(cub.grupo, 'cubeta');
  const rotCubeta = rotulo(cub.grupo, new THREE.Vector3(0, 5.6, 0), 'cima');
  const NO_APARELHO = ap.grupo.position.clone().add(ap.baseCubeta);

  // lupa molecular: um painel HTML preso à cubeta (montado pela tela)
  const ancoraLupa = document.createElement('div');
  ancoraLupa.className = 'ancora-lupa';
  const objLupa = new CSS2DObject(ancoraLupa);
  objLupa.position.set(1.6, 2.6, 0);
  objLupa.center.set(0, 0.5);
  objLupa.visible = false;
  cub.grupo.add(objLupa);

  // etiquetas das peças internas (só com o aparelho "por dentro")
  const rotInternos: CSS2DObject[] = ap.pecas.map((p) => {
    const el = document.createElement('div');
    el.className = 'rotulo-vivo peca';
    el.textContent = String(p.n); // número na ordem do caminho da luz; o nome fica na legenda
    el.title = p.texto;
    const o = new CSS2DObject(el);
    o.position.copy(p.pos);
    o.visible = false;
    ap.grupo.add(o);
    return o;
  });

  // ---------------- quadros nas paredes (acima do aparelho, que tem 21,6 cm de altura) ----------------
  // quatro quadros em fileira: x = −55,5 · −18,5 · 18,5 · 55,5; o do meio fica atrás do aparelho, mas bem acima dele
  (d.quadros ?? []).forEach((q, k) => {
    f.adicionarPeca(quadroNaParede({ titulo: q.titulo, texto: q.curto, largura: 33, altura: 20, posicao: [-55.5 + 37 * k, 40], alvo: q.alvo, tipo: k % 2 ? 'branco' : 'negro' }));
  });

  f.raioFixo.add('lambda').add('zero').add('cem').add('compartimento').add('mostrador');

  // ---------------- câmera ----------------
  const mobile = () => container.clientWidth < 700;
  f.registrarVisao('geral', () => (mobile() ? V([0, 80, 142], [0, 20, -14]) : V([0, 58, 130], [0, 15, -14])));
  f.registrarVisao('aparelho', () => V([16, 44, 44], [0, 14, -14]));
  f.registrarVisao('dentro', () => V([-2, 78, 4], [-1, 17, -19])); // de cima: o painel inclinado não tampa as peças
  f.registrarVisao('painel', () => (mobile() ? V([0, 36, 52], [0, 12, -4]) : V([2, 26, 30], [0, 14, -2])));
  f.registrarVisao('compartimento', () => V([-4, 38, 6], [-10, 21, -16]));
  f.registrarVisao('lambda', () => V([20, 36, 8], [13, 21, -16]));
  f.registrarVisao('quadros', () => (mobile() ? V([0, 46, 40], [0, 36, -40]) : V([0, 44, 52], [0, 34, -40])));
  f.registrarVisao('estante', () => V([-44, 26, 44], [-50, 6, 8]));
  f.registrarVisao('bancadaDireita', () => V([34, 22, 40], [32, 4, 10]));
  f.registrarVisao('cubeta', () => {
    const c = cub.grupo.position.clone().add(new THREE.Vector3(0, 2.4, 0));
    return { pos: c.clone().add(new THREE.Vector3(1.5, 2.2, 10)), alvo: c.clone().add(new THREE.Vector3(2.2, 0, 0)) }; // de frente: o feixe cruza a tela
  });
  f.iniciarCamera();

  // ---------------- arraste do λ (gesto do botão, não da câmera) ----------------
  let aoArrastarLambda: (passos: number) => void = () => {};
  let arr = { x: 0, ultimo: 0 };
  f.definirGancho({
    down(alvo, e) {
      arr = { x: e.clientX, ultimo: 0 };
      return alvo === 'lambda';
    },
    move(e) {
      const passos = Math.round((e.clientX - arr.x) / 14); // 14 px ≈ 5 nm
      if (passos !== arr.ultimo) {
        aoArrastarLambda(passos - arr.ultimo);
        arr.ultimo = passos;
      }
    },
    up(_e, dist) {
      if (dist >= 6) f.emitirToque('lambda');
    },
  });

  // ---------------- estado vindo da tela ----------------
  let cubetaNoAparelho = false;
  let movendo = Promise.resolve();
  async function moverCubeta(paraAparelho: boolean) {
    if (paraAparelho === cubetaNoAparelho) return;
    cubetaNoAparelho = paraAparelho;
    const de = cub.grupo.position.clone();
    const ate = paraAparelho ? NO_APARELHO.clone() : POUSO.clone();
    const alto = 30;
    ap.setTampa(true);
    await tween(0.35, () => {});
    await tween(0.45, (k) => cub.grupo.position.set(de.x, de.y + (alto - de.y) * easeIO(k), de.z));
    await tween(0.6, (k) => cub.grupo.position.set(de.x + (ate.x - de.x) * easeIO(k), alto, de.z + (ate.z - de.z) * easeIO(k)));
    await tween(0.5, (k) => cub.grupo.position.set(ate.x, alto + (ate.y - alto) * easeIO(k), ate.z));
    if (paraAparelho) ap.setTampa(false);
    else ap.setTampa(false);
  }


  return {
    aparelho: ap,
    pecas: ap.pecas.map(({ n, texto }) => ({ n, texto })),
    ancoraLupa,
    aoTocar(cb: (a: Alvo) => void) {
      f.aoTocar(cb);
    },
    aoArrastarLambda(cb: (passos: number) => void) {
      aoArrastarLambda = cb;
    },
    destacar: (nome: Alvo | null) => f.destacar(nome),
    focar: (nome: string, dur?: number) => f.focar(nome, dur),
    /** câmera enquadra ESSE objeto (trata oclusão); margem maior = câmera mais longe */
    focarObjeto: (nome: string, margem = 1.25) => f.focarObjeto(nome, { margem }),
    posicaoJanelaAcoes: f.posicaoJanelaAcoes,
    anticolisaoRotulos: f.anticolisaoRotulos,
    liberarTransparencias: f.liberarTransparencias,
    emitirToque: f.emitirToque,
    /** mostra só os rótulos de `ids` (estante, padroes, amostra, etanol, descarte, cubeta); null = todos */
    mostrarRotulos(ids: string[] | null) {
      // classe `rot-off` (display:none na tela): o CSS2DRenderer reescreve style.display a cada quadro
      const ver = (id: string) => !ids || ids.includes(id);
      const alt = (el: HTMLElement, id: string) => el.classList.toggle('rot-off', !ver(id));
      alt(rotEstante, 'estante');
      rotBaloes.forEach((r) => alt(r, 'padroes'));
      alt(rotAmostra, 'amostra');
      alt(rotEtanol, 'etanol');
      alt(rotDescarte, 'descarte');
      alt(rotCubeta, 'cubeta');
    },
    /** padrões preparados: concentração (texto já formatado) e cor calculada */
    setPadroes(lista: { texto: string; cor: string }[]) {
      baloes.forEach((b, k) => {
        const p = lista[k];
        b.grupo.visible = !!p;
        if (!p) return;
        b.setNivel(1);
        b.setCor(p.cor);
        rotBaloes[k].innerHTML = `<b>${p.texto}</b>`; // só o número: a unidade está no rótulo da estante
      });
    },
    setAmostra(texto: string, cor: string) {
      balaoAmostra.setNivel(1);
      balaoAmostra.setCor(cor);
      rotAmostra.innerHTML = texto;
    },
    /** conteúdo da cubeta e posição (no aparelho ou na bancada); T no λ atual */
    setCubeta(c: { texto: string; cor: string | null; noAparelho: boolean; T: number }) {
      cub.setNivel(c.cor ? 1 : 0);
      if (c.cor) cub.setCor(c.cor, c.texto.startsWith('etanol') ? 0.22 : 0.7);
      rotCubeta.innerHTML = `cubeta: <b>${c.texto}</b>`;
      movendo = movendo.then(() => moverCubeta(c.noAparelho));
      ap.setCubeta(c.noAparelho, c.T);
      return movendo;
    },
    setRaioX(on: boolean) {
      ap.setRaioX(on);
      ap.setLuz(on);
      rotInternos.forEach((o) => (o.visible = on));
    },
    mostrarLupa(on: boolean) {
      objLupa.visible = on;
    },
    destruir() {
      f.destruir();
    },
  };
}

export type Cena = ReturnType<typeof criarCena>;
