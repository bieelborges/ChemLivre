// ============================================================
// cenaFerro.ts — a BANCADA 3D do ferro(II) com 1,10-fenantrolina (bancada A-4).
// Só desenha e anima; quem decide a química é o motor (src/lab/motor/ferro-fenantrolina.svelte.ts).
// A tela (Bancada3DFerro.svelte) liga os dois. Aparelho, cubeta e béquer: os da Bancada 1 (cena.ts);
// frascos, bombonas e resíduos arrastáveis: os da A-3 (cenaDureza.ts). Unidade: cm. Tampo em y = 0.
// ============================================================
import * as THREE from 'three';
import { CSS2DObject } from 'three/addons/renderers/CSS2DRenderer.js';
import { easeIO } from './base';
import { criarFabricaDeCena, V } from './fabrica';
import { espectrofotometro, type DadosCarcaca } from './espectrofotometro';
import { balaoVolumetrico, bequer, cubeta, estante, type Recipiente } from './vidraria';
import { frascoReagente } from './frascoReagente';
import { bombonaResiduo } from './recipienteResiduo';
import { pia } from './pecasAlAcac';
import { quadroNaParede } from './quadroParede';
import a from '../../data/lab/pecas-balanca-frascos.json';
import co from '../../data/lab/co-acac3-bancada.json';
import dados from '../../data/lab/ferro-fenantrolina.json';

const CENA = dados.cena;
const N_EXT = dados.simulacao.n_baloes_externa;
const N_ADI = dados.simulacao.n_baloes_adicao;

const AP_POS = new THREE.Vector3(8, 0, -14);
const PASSO = 8;
const X_EXT = -118;
const X_ADI = -62;
const Z_RACK = 14;
const FRASCOS_X = [-118, -107, -96, -85, -74, -63];
const PIA_POS = new THREE.Vector3(96, 0, 20);
const POUSO = new THREE.Vector3(-14, 0, 24);
const RES_MEDIDAS = new THREE.Vector3(44, 0, 24);

export interface BalaoVis { visivel: boolean; nivel: number; hex: string; texto: string }
export interface EstadoCena {
  frascos: { padrao: number; redutor: number; fen: number; tampao: number; amostra: number; acido: number };
  ext: BalaoVis[];
  adi: BalaoVis[];
  residuos: { medidas: boolean; acidoDescartado: boolean };
  niveisBombonas: Record<string, number>;
}

export function criarCenaFerro(container: HTMLElement) {
  const f = criarFabricaDeCena(container, { tampo: { largura: 250, centroX: -12, centroZ: -7 } });
  const { scene, rotulo, marcar, sombra, tween } = f;
  const reduzMov = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const T = (dur: number, fn: (k: number) => void) => tween(reduzMov ? 0.01 : dur, fn);
  const por = <P extends { grupo: THREE.Group; alvos?: Record<string, THREE.Object3D> }>(p: P, pos: THREE.Vector3 | [number, number, number]): P => {
    if (!p.alvos) p.alvos = {};
    f.adicionarPeca(p as any, Array.isArray(pos) ? pos : pos.clone());
    return p;
  };

  // ---------------- espectrofotômetro (o da Bancada 1) ----------------
  const ap = espectrofotometro(co.espectrofotometro.carcaca as unknown as DadosCarcaca);
  ap.grupo.position.copy(AP_POS);
  const alvosAp: Record<string, THREE.Object3D> = {};
  for (const [nome, o] of Object.entries(ap.alvos)) alvosAp[nome === 'janela' ? 'lambda' : nome] = o;
  f.adicionarPeca({ grupo: ap.grupo, alvos: alvosAp, atualizar: ap.atualizar });
  const rotInternos: CSS2DObject[] = ap.pecas.map((p) => {
    const el = document.createElement('div');
    el.className = 'rotulo-vivo peca';
    el.textContent = String(p.n);
    el.title = p.texto;
    const o = new CSS2DObject(el);
    o.position.copy(p.pos);
    o.visible = false;
    ap.grupo.add(o);
    return o;
  });

  // ---------------- frascos de reagente ----------------
  const lr = CENA.rotulos_frascos.itens;
  const frasco = (alvo: string, x: number, forma: 'sólido' | 'líquido', cor: string) => {
    const r = lr.find((i) => i.alvo === alvo)!;
    return por(
      frascoReagente({
        formaFrasco: forma,
        altura_mm: forma === 'sólido' ? a.frascos.solido.altura_mm : a.frascos.liquido.altura_mm,
        diametro_mm: 60,
        rotulo: { nome: r.nome, formula: r.formula, pictogramas: r.pictogramas, palavra: r.palavra as 'Perigo' | 'Atenção' },
        corConteudo: cor,
        alvo,
      }),
      [x, 0, -6],
    );
  };
  const frPadrao = frasco('frasco-padrao', FRASCOS_X[0], 'líquido', '#f3efe0');
  const frRedutor = frasco('frasco-redutor', FRASCOS_X[1], 'líquido', '#eef3f8');
  const frFen = frasco('frasco-fen', FRASCOS_X[2], 'líquido', '#f1e7d2');
  const frTampao = frasco('frasco-tampao', FRASCOS_X[3], 'líquido', '#e6eef6');
  const frAmostra = frasco('frasco-amostra', FRASCOS_X[4], 'líquido', '#d8c9a2');
  const frAcido = frasco('frasco-acido', FRASCOS_X[5], 'líquido', '#eef3f8');

  // ---------------- duas estantes de balões de 50 mL ----------------
  const rotulosBal: Record<string, HTMLDivElement> = {};
  const montarEstante = (serie: 'ext' | 'adi', n: number, x0: number, titulo: string) => {
    const est = estante(n, PASSO);
    est.position.set(x0 + (n * PASSO) / 2 - PASSO / 2, 0, Z_RACK);
    est.scale.set(PASSO / 5.4, 1, 1.15);
    scene.add(est);
    marcar(est, `estante-${serie}`);
    const rotEst = rotulo(est, new THREE.Vector3(0, 19, 0), 'cima');
    rotEst.textContent = titulo;
    rotulosBal[`estante-${serie}`] = rotEst;
    const baloes: (Recipiente & { marcaY: number })[] = [];
    for (let k = 0; k < n; k++) {
      const b = balaoVolumetrico(CENA.balao_50mL);
      b.grupo.position.set(x0 + k * PASSO, 0.8, Z_RACK);
      b.grupo.visible = false;
      scene.add(b.grupo);
      marcar(b.grupo, `${serie}-${k}`);
      baloes.push(b);
      rotulosBal[`${serie}-${k}`] = rotulo(b.grupo, new THREE.Vector3(0, 15.4, 0), 'cima balao');
    }
    return baloes;
  };
  const balExt = montarEstante('ext', N_EXT, X_EXT, 'curva externa (padrões em água)');
  const balAdi = montarEstante('adi', N_ADI, X_ADI, 'adição de padrão (amostra + padrão)');

  // ---------------- cubeta, água (o branco errado) ----------------
  const cub = cubeta(co.cubeta);
  cub.grupo.position.copy(POUSO);
  cub.setNivel(0);
  scene.add(cub.grupo);
  marcar(cub.grupo, 'cubeta');
  const rotCubeta = rotulo(cub.grupo, new THREE.Vector3(0, 5.6, 0), 'cima');
  const NO_APARELHO = ap.grupo.position.clone().add(ap.baseCubeta);
  const agua = bequer(co.bequer_50mL);
  agua.grupo.position.set(-2, 0, 24);
  agua.setNivel(0.55);
  agua.setCor('#eef4ff', 0.25);
  scene.add(agua.grupo);
  marcar(agua.grupo, 'agua');
  const rotAgua = rotulo(agua.grupo, new THREE.Vector3(0, 8, 0), 'cima');
  rotAgua.textContent = 'água pura';

  // lupa molecular: painel HTML preso à cubeta (montado pela tela)
  const ancoraLupa = document.createElement('div');
  ancoraLupa.className = 'ancora-lupa';
  const objLupa = new CSS2DObject(ancoraLupa);
  objLupa.position.set(1.6, 2.6, 0);
  objLupa.center.set(0, 0.5);
  objLupa.visible = false;
  cub.grupo.add(objLupa);

  // ---------------- resíduos: 2 bombonas + pia; item arrastável ----------------
  const BOMB = [
    { tipo: 'metais pesados' as const, id: 'metais', x: 46, cor: '#8a6d3b' },
    { tipo: 'ácidos/bases aquosos' as const, id: 'acidos', x: 63, cor: '#2f7bbf' },
  ];
  const bombonas = BOMB.map((bb) => {
    const p = por(bombonaResiduo({ tipo: bb.tipo, cor: bb.cor }), [bb.x, 0, -12]);
    p.setNivel(0.1);
    return { ...bb, p };
  });
  por(pia(CENA.pia), PIA_POS);
  const resMedidas = bequer(co.bequer_50mL);
  resMedidas.grupo.scale.setScalar(1.5);
  resMedidas.grupo.position.copy(RES_MEDIDAS);
  resMedidas.setNivel(0.7);
  resMedidas.setCor('#d8541f', 0.6);
  scene.add(sombra(resMedidas.grupo));
  marcar(resMedidas.grupo, 'res-medidas');
  resMedidas.grupo.visible = false;
  const rotRes = rotulo(resMedidas.grupo, new THREE.Vector3(0, 7, 0), 'cima');
  rotRes.textContent = 'soluções medidas';

  // ---------------- quadros nas paredes ----------------
  const QX = [-96, -50, -4, 42];
  dados.quadros.itens.forEach((q, i) => {
    f.adicionarPeca(quadroNaParede({ titulo: q.titulo, texto: q.curto, largura: 34, altura: 24, posicao: [QX[i], 64], alvo: q.alvo, tipo: i % 2 ? 'branco' : 'negro' }));
  });
  f.raioFixo.add('lambda').add('zero').add('cem').add('compartimento').add('mostrador');

  // ---------------- câmera ----------------
  const mobile = () => container.clientWidth < 700;
  const ax = AP_POS.x;
  f.registrarVisao('geral', () => (mobile() ? V([-14, 90, 225], [-14, 24, -6]) : V([-14, 85, 215], [-14, 24, -6])));
  f.registrarVisao('quadros', () => (mobile() ? V([-30, 80, 190], [-30, 56, -40]) : V([-30, 70, 190], [-30, 56, -40])));
  f.registrarVisao('aparelho', () => V([ax + 16, 44, 44], [ax, 14, -14]));
  f.registrarVisao('dentro', () => V([ax - 2, 78, 4], [ax - 1, 17, -19]));
  f.registrarVisao('painel', () => (mobile() ? V([ax, 36, 52], [ax, 12, -4]) : V([ax + 2, 26, 30], [ax, 14, -2])));
  f.registrarVisao('compartimento', () => V([ax - 4, 38, 6], [ax - 10, 21, -16]));
  f.registrarVisao('lambda', () => V([ax + 20, 36, 8], [ax + 13, 21, -16]));
  f.registrarVisao('estantes', () => V([-75, 44, 74], [-75, 6, Z_RACK]));
  f.registrarVisao('cubeta', () => {
    const c = cub.grupo.position.clone().add(new THREE.Vector3(0, 2.4, 0));
    return { pos: c.clone().add(new THREE.Vector3(1.5, 2.2, 10)), alvo: c.clone().add(new THREE.Vector3(2.2, 0, 0)) };
  });
  f.controls.maxDistance = 420;
  f.iniciarCamera();

  // ---------------- gestos: arrastar o λ; arrastar resíduos ----------------
  let aoArrastarLambda: (passos: number) => void = () => {};
  let arr = { x: 0, ultimo: 0 };
  const arrastaveis = new Set<string>();
  let aoSoltar: (item: string, destino: string) => void = () => {};
  const ray = new THREE.Raycaster();
  const ndc = new THREE.Vector2();
  const plano = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
  let modoGesto: 'nenhum' | 'lambda' | 'residuo' = 'nenhum';
  let item: { nome: string; obj: THREE.Object3D; origem: THREE.Vector3 } | null = null;
  const pontoNoPlano = (ev: PointerEvent, y: number) => {
    const rect = f.container.querySelector('canvas')!.getBoundingClientRect();
    ndc.set(((ev.clientX - rect.left) / rect.width) * 2 - 1, -((ev.clientY - rect.top) / rect.height) * 2 + 1);
    ray.setFromCamera(ndc, f.camera);
    plano.constant = -y;
    const p = new THREE.Vector3();
    return ray.ray.intersectPlane(plano, p) ? p : null;
  };
  const alvosBomb = bombonas.map((x) => ({ id: x.id, pos: new THREE.Vector3(x.x, 0, -12) }));
  f.definirGancho({
    down(alvo, e) {
      if (alvo === 'lambda') {
        modoGesto = 'lambda';
        arr = { x: e.clientX, ultimo: 0 };
        return true;
      }
      if (alvo && arrastaveis.has(alvo)) {
        const obj = f.objetos[alvo];
        modoGesto = 'residuo';
        item = { nome: alvo, obj, origem: obj.position.clone() };
        return true;
      }
      modoGesto = 'nenhum';
      return false;
    },
    move(e) {
      if (modoGesto === 'lambda') {
        const passos = Math.round((e.clientX - arr.x) / 14); // 14 px ≈ 5 nm
        if (passos !== arr.ultimo) {
          aoArrastarLambda(passos - arr.ultimo);
          arr.ultimo = passos;
        }
      } else if (modoGesto === 'residuo' && item) {
        const p = pontoNoPlano(e, item.origem.y + 3);
        if (p) item.obj.position.set(p.x, item.origem.y + 3, p.z);
      }
    },
    up(_e, dist) {
      if (modoGesto === 'lambda') {
        if (dist >= 6) f.emitirToque('lambda');
      } else if (modoGesto === 'residuo' && item) {
        const it = item;
        item = null;
        if (dist < 6) {
          it.obj.position.copy(it.origem);
          return;
        }
        let melhor: { id: string; d: number } | null = null;
        for (const bb of alvosBomb) {
          const dd = Math.hypot(it.obj.position.x - bb.pos.x, it.obj.position.z - bb.pos.z);
          if (dd < 12 && (!melhor || dd < melhor.d)) melhor = { id: bb.id, d: dd };
        }
        const dPia = Math.hypot(it.obj.position.x - PIA_POS.x, it.obj.position.z - PIA_POS.z);
        if (dPia < 22 && (!melhor || dPia < melhor.d)) melhor = { id: 'pia', d: dPia };
        if (melhor) {
          it.obj.position.copy(it.origem);
          aoSoltar(it.nome, melhor.id);
        } else {
          const de = it.obj.position.clone();
          T(0.3, (k) => it.obj.position.lerpVectors(de, it.origem, easeIO(k)));
        }
      }
      modoGesto = 'nenhum';
    },
  });

  // ---------------- cubeta: sobe, anda e desce até o aparelho ----------------
  let cubetaNoAparelho = false;
  let movendo = Promise.resolve();
  async function moverCubeta(paraAparelho: boolean) {
    if (paraAparelho === cubetaNoAparelho) return;
    cubetaNoAparelho = paraAparelho;
    const de = cub.grupo.position.clone();
    const ate = paraAparelho ? NO_APARELHO.clone() : POUSO.clone();
    const alto = 30;
    ap.setTampa(true);
    await T(0.35, () => {});
    await T(0.45, (k) => cub.grupo.position.set(de.x, de.y + (alto - de.y) * easeIO(k), de.z));
    await T(0.6, (k) => cub.grupo.position.set(de.x + (ate.x - de.x) * easeIO(k), alto, de.z + (ate.z - de.z) * easeIO(k)));
    await T(0.5, (k) => cub.grupo.position.set(ate.x, alto + (ate.y - alto) * easeIO(k), ate.z));
    ap.setTampa(false);
  }

  // ---------------- aplicar o estado do motor ----------------
  const aplicarBaloes = (lista: Recipiente[], tipo: 'ext' | 'adi', vis: BalaoVis[]) => {
    lista.forEach((b, k) => {
      const v = vis[k];
      b.grupo.visible = !!v?.visivel;
      if (!v) return;
      b.setNivel(v.nivel);
      b.setCor(v.hex, 0.55);
      const rot = rotulosBal[`${tipo}-${k}`];
      rot.innerHTML = `<b>${v.texto}</b>`;
    });
  };
  function aplicar(e: EstadoCena) {
    frPadrao.setNivel(e.frascos.padrao);
    frRedutor.setNivel(e.frascos.redutor);
    frFen.setNivel(e.frascos.fen);
    frTampao.setNivel(e.frascos.tampao);
    frAmostra.setNivel(e.frascos.amostra);
    frAcido.setNivel(e.frascos.acido);
    aplicarBaloes(balExt, 'ext', e.ext);
    aplicarBaloes(balAdi, 'adi', e.adi);
    resMedidas.grupo.visible = e.residuos.medidas;
    frAcido.grupo.visible = !e.residuos.acidoDescartado;
    bombonas.forEach((bb) => bb.p.setNivel(e.niveisBombonas[bb.id] ?? 0.1));
  }

  return {
    aplicar,
    aparelho: ap,
    pecas: ap.pecas.map(({ n, texto }) => ({ n, texto })),
    ancoraLupa,
    aoTocar: (cb: (alvo: string) => void) => f.aoTocar(cb),
    aoArrastarLambda(cb: (passos: number) => void) { aoArrastarLambda = cb; },
    aoSoltarResiduo(cb: (item: string, destino: string) => void) { aoSoltar = cb; },
    definirArrastaveis(ids: string[]) {
      arrastaveis.clear();
      ids.forEach((i) => arrastaveis.add(i));
    },
    destacar: (n: string | null) => f.destacar(n),
    focar: (n: string, dur?: number) => f.focar(n, dur),
    /** Enquadra o objeto `n`; margem maior = câmera mais longe. */
    focarObjeto: (n: string, margem = 1.25) => f.focarObjeto(n, { margem }),
    liberarTransparencias: () => f.liberarTransparencias(),
    posicaoJanelaAcoes: (n: string, janela?: { w: number; h: number }) => f.posicaoJanelaAcoes(n, janela),
    anticolisaoRotulos: (ativos: string[]) => f.anticolisaoRotulos(ativos),
    nomes: () => Object.keys(f.objetos),
    tem: (n: string) => !!f.objetos[n],
    emitirToque: (n: string) => f.emitirToque(n),
    /** só os rótulos pedidos aparecem (estante-ext, estante-adi, baloes, cubeta, agua, res); null = todos */
    mostrarRotulos(ids: string[] | null) {
      const ver = (id: string) => !ids || ids.includes(id);
      const alt = (el: HTMLElement, id: string) => el.classList.toggle('rot-off', !ver(id));
      for (const [nome, el] of Object.entries(rotulosBal)) alt(el, nome.startsWith('estante') ? nome : 'baloes');
      alt(rotCubeta, 'cubeta');
      alt(rotAgua, 'agua');
      alt(rotRes, 'res');
    },
    /** conteúdo da cubeta, posição (aparelho ou bancada) e T no λ atual */
    setCubeta(c: { texto: string; cor: string | null; noAparelho: boolean; T: number }) {
      cub.setNivel(c.cor ? 1 : 0);
      if (c.cor) cub.setCor(c.cor, c.cor === '#eef4ff' ? 0.22 : 0.7);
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
    mostrarLupa(on: boolean) { objLupa.visible = on; },
    destruir() { f.destruir(); },
  };
}

export type CenaFerro = ReturnType<typeof criarCenaFerro>;
