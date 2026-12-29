// ============================================================
// bancadaComum.ts — o que as cenas de bancada repetem, em cima de fabrica.ts:
// pôr peças, rótulos vivos por etapa, foco de frente, lupa presa a um objeto,
// frascos rotulados, bombonas + pia e arrastar resíduo até o destino.
// A cena da bancada espalha `...comum.api` no objeto que devolve.
// Unidade: cm. Tampo em y = 0.
// ============================================================
import * as THREE from 'three';
import { CSS2DObject } from 'three/addons/renderers/CSS2DRenderer.js';
import { easeIO } from './base';
import { criarFabricaDeCena, type OpcoesFabrica } from './fabrica';
import { frascoReagente } from './frascoReagente';
import { bombonaResiduo } from './recipienteResiduo';
import type { TipoResiduo } from './pecasLogica';
import { pia } from './phmetroPia';
import { destinoDoResiduo } from './ux3d';
import medidas from '../../data/lab/pecas-balanca-frascos.json';

type Pos = THREE.Vector3 | [number, number, number];
type PecaSolta = { grupo: THREE.Group; alvos?: Record<string, THREE.Object3D> };

/** gesto próprio de um objeto da cena (torneira, botão de λ…) */
export interface GestoDeObjeto {
  down(e: PointerEvent): void;
  move(e: PointerEvent): void;
  /** fim do arraste; quem define isto não abre a janela do objeto ao soltar */
  up?(): void;
}
export interface Bombona { tipo: TipoResiduo; id: string; x: number; cor: string }
export interface DadosFrasco { alvo?: string; nome: string; formula: string; pictogramas: string[]; palavra: string }

/** Arrastar na horizontal gira a torneira: 150 px = de fechada a toda aberta. */
export function gestoTorneira(abertura: () => number, aoGirar: (a: number) => void): GestoDeObjeto {
  let ini = { x: 0, a: 0 };
  return {
    down: (e) => (ini = { x: e.clientX, a: abertura() }),
    move: (e) => aoGirar(Math.round(Math.min(1, Math.max(0, ini.a + (e.clientX - ini.x) / 150)) * 100) / 100),
  };
}
/** Arrastar na horizontal dá passos inteiros (14 px cada): botão de λ, % de fase móvel… */
export function gestoPassos(aoAndar: (passos: number) => void): GestoDeObjeto {
  let ini = { x: 0, ultimo: 0 };
  return {
    down: (e) => (ini = { x: e.clientX, ultimo: 0 }),
    move(e) {
      const passos = Math.round((e.clientX - ini.x) / 14);
      if (passos === ini.ultimo) return;
      aoAndar(passos - ini.ultimo);
      ini.ultimo = passos;
    },
  };
}

export function criarBancadaComum(container: HTMLElement, opcoes: OpcoesFabrica) {
  const f = criarFabricaDeCena(container, opcoes);
  const reduzMov = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  /** anima por `dur` segundos (quase instantâneo com movimento reduzido) */
  const T = (dur: number, fn: (k: number) => void) => f.tween(reduzMov ? 0.01 : dur, fn);
  const mobile = () => container.clientWidth < 700;

  /** põe a peça na cena; `rename` troca o nome dos alvos tocáveis (duas peças iguais na mesma bancada) */
  function por<P extends PecaSolta>(p: P, pos: Pos, rename?: Record<string, string>): P {
    p.alvos = Object.fromEntries(Object.entries(p.alvos ?? {}).map(([k, v]) => [rename?.[k] ?? k, v]));
    f.adicionarPeca(p as any, Array.isArray(pos) ? pos : pos.clone());
    return p;
  }

  // ---------------- rótulos vivos: só os da etapa/seleção aparecem (relevantes = null mostra todos) ----------------
  const rot = new Map<HTMLElement, { nome?: string; html: string; obj?: THREE.Object3D }>();
  let relevantes: Set<string> | null = null;
  const dadosRot = (el: HTMLElement) => {
    if (!rot.has(el)) rot.set(el, { html: '' });
    return rot.get(el)!;
  };
  function aplicarRot(el: HTMLElement) {
    const r = dadosRot(el);
    if (!r.obj) f.scene.traverse((o) => { if ((o as CSS2DObject).element === el) r.obj = o; });
    el.innerHTML = r.html;
    // o CSS2DRenderer reescreve style.display a cada quadro; por isso escondemos pelo objeto (visible)
    if (r.obj) r.obj.visible = !!r.html && (!relevantes || !r.nome || relevantes.has(r.nome));
  }
  /** dá nome ao rótulo, para mostrarRotulos(ids) */
  const reg = (nome: string, el: HTMLElement) => {
    dadosRot(el).nome = nome;
    return el;
  };
  /** troca o texto do rótulo ('' esconde) */
  const setRot = (el: HTMLElement, html: string) => {
    dadosRot(el).html = html;
    aplicarRot(el);
  };
  const mostrarRotulos = (ids: string[] | null) => {
    relevantes = ids ? new Set(ids) : null;
    for (const [el, r] of rot) if (r.nome) aplicarRot(el);
  };

  // ---------------- painel HTML preso a um objeto (lupa molecular, espectro) ----------------
  function painelPreso(pai: THREE.Object3D, pos: [number, number, number]) {
    const ancora = document.createElement('div');
    ancora.className = 'ancora-lupa';
    const obj = new CSS2DObject(ancora);
    obj.position.set(...pos);
    obj.center.set(0, 0.5);
    obj.visible = false;
    pai.add(obj);
    return { ancora, obj };
  }

  // ---------------- frascos rotulados (GHS) ----------------
  function frasco(alvo: string, r: DadosFrasco, x: number, forma: 'sólido' | 'líquido', cor: string, z = -6) {
    return por(
      frascoReagente({
        formaFrasco: forma,
        altura_mm: forma === 'sólido' ? medidas.frascos.solido.altura_mm : medidas.frascos.liquido.altura_mm,
        diametro_mm: 60,
        rotulo: { nome: r.nome, formula: r.formula, pictogramas: r.pictogramas, palavra: r.palavra as 'Perigo' | 'Atenção' },
        corConteudo: cor,
        alvo,
      }),
      [x, 0, z],
    );
  }

  // ---------------- resíduos: bombonas + pia, e o arrastar até o destino ----------------
  const arrastaveis = new Set<string>();
  let aoSoltar: (item: string, destino: string) => void = () => {};
  /** Monta bombonas e pia e liga os gestos da cena; `gestos` são os objetos que giram ou arrastam por conta própria. */
  function residuos(o: { bombonas: readonly Bombona[]; pia: { dados: any; pos: THREE.Vector3 }; alcance?: number; gestos?: Record<string, GestoDeObjeto> }) {
    const Z = -12;
    const lista = o.bombonas.map((b) => {
      const p = por(bombonaResiduo({ tipo: b.tipo, cor: b.cor }), [b.x, 0, Z]);
      p.setNivel(0.1);
      return { ...b, z: Z, p, alvo: Object.keys(p.alvos)[0] };
    });
    por(pia(o.pia.dados), o.pia.pos);

    const ray = new THREE.Raycaster();
    const ndc = new THREE.Vector2();
    const plano = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
    const pontoNoPlano = (ev: PointerEvent, y: number) => {
      const r = container.querySelector('canvas')!.getBoundingClientRect();
      ndc.set(((ev.clientX - r.left) / r.width) * 2 - 1, -((ev.clientY - r.top) / r.height) * 2 + 1);
      ray.setFromCamera(ndc, f.camera);
      plano.constant = -y;
      return ray.ray.intersectPlane(plano, new THREE.Vector3());
    };
    /** soltar sobre o corpo da bombona vale, mesmo que o ponto no tampo caia atrás dela */
    const bombonaSob = (ev: PointerEvent) => {
      pontoNoPlano(ev, 0);
      return lista.find((b) => ray.intersectObject(b.p.grupo, true).length > 0)?.id ?? null;
    };
    let gesto: { alvo: string; g: GestoDeObjeto } | null = null;
    let item: { nome: string; obj: THREE.Object3D; origem: THREE.Vector3 } | null = null;
    f.definirGancho({
      down(alvo, e) {
        gesto = item = null;
        if (!alvo) return false;
        if (o.gestos?.[alvo]) {
          gesto = { alvo, g: o.gestos[alvo] };
          gesto.g.down(e);
          return true;
        }
        if (!arrastaveis.has(alvo)) return false;
        const obj = f.objetos[alvo];
        item = { nome: alvo, obj, origem: obj.position.clone() };
        return true;
      },
      move(e) {
        if (gesto) return gesto.g.move(e);
        const p = item && pontoNoPlano(e, item.origem.y + 3);
        if (item && p) item.obj.position.set(p.x, item.origem.y + 3, p.z);
      },
      up(e, dist) {
        if (gesto) {
          if (gesto.g.up && dist >= 6) gesto.g.up();
          else if (dist >= 6) f.emitirToque(gesto.alvo); // o arraste também seleciona; o toque simples a fábrica já emite
          gesto = null;
          return;
        }
        if (!item) return;
        const { nome, obj, origem } = item;
        item = null;
        const destino = dist < 6 ? null : destinoDoResiduo(obj.position, lista, o.pia.pos, o.alcance) ?? bombonaSob(e);
        if (dist < 6 || destino) {
          obj.position.copy(origem);
          if (destino) aoSoltar(nome, destino);
          return;
        }
        const de = obj.position.clone();
        void T(0.3, (k) => obj.position.lerpVectors(de, origem, easeIO(k)));
      },
    });
    return { lista, setNiveis: (n: Record<string, number>) => lista.forEach((b) => b.p.setNivel(n[b.id] ?? 0.1)) };
  }

  /**
   * Enquadra `n` voltando antes à frente da bancada (as órbitas de oclusão anteriores se acumulariam e
   * deixariam a vista de lado); `deslocar` empurra o objeto para o canto, abrindo lugar à janela de ações.
   */
  async function focarDeFrente(n: string, margem?: number, deslocar: 'lado' | 'cima' | null = null) {
    const rel = f.camera.position.clone().sub(f.controls.target);
    const dist = rel.length();
    const az = Math.atan2(rel.x, rel.z);
    const el = Math.asin(THREE.MathUtils.clamp(rel.y / dist, -1, 1));
    const elOk = THREE.MathUtils.clamp(el, 0.38, 0.7);
    if (Math.abs(az) > 0.3 || Math.abs(el - elOk) > 0.15) {
      const alvo = f.controls.target.clone();
      const dir = new THREE.Vector3(0, Math.sin(elOk), Math.cos(elOk)).multiplyScalar(dist);
      await f.irPara({ pos: alvo.clone().add(dir), alvo }, 0.4);
    }
    await f.focarObjeto(n, margem ? { margem } : {});
    const o = f.objetos[n];
    if (!deslocar || !o) return;
    const centro = new THREE.Box3().setFromObject(o).getCenter(new THREE.Vector3());
    const alturaVista = 2 * f.camera.position.distanceTo(centro) * Math.tan(THREE.MathUtils.degToRad(f.camera.fov / 2));
    f.camera.updateMatrixWorld();
    const m = f.camera.matrixWorld.elements;
    const eixo = deslocar === 'lado'
      ? new THREE.Vector3(m[0], m[1], m[2]).multiplyScalar(alturaVista * f.camera.aspect * 0.2)
      : new THREE.Vector3(m[4], m[5], m[6]).multiplyScalar(-alturaVista * 0.3);
    await f.irPara({ pos: f.camera.position.clone().add(eixo), alvo: f.controls.target.clone().add(eixo) }, 0.4);
  }

  /** parte da API que toda cena devolve à tela */
  const api = {
    aoTocar: (cb: (alvo: string) => void) => f.aoTocar(cb),
    aoSoltarResiduo(cb: (item: string, destino: string) => void) { aoSoltar = cb; },
    definirArrastaveis(ids: string[]) {
      arrastaveis.clear();
      ids.forEach((i) => arrastaveis.add(i));
    },
    destacar: (n: string | null) => f.destacar(n),
    focar: (n: string, dur?: number) => f.focar(n, dur),
    focarObjeto: focarDeFrente,
    liberarTransparencias: () => f.liberarTransparencias(),
    posicaoJanelaAcoes: (n: string, janela?: { w: number; h: number }) => f.posicaoJanelaAcoes(n, janela),
    anticolisaoRotulos: (ativos: string[]) => f.anticolisaoRotulos(ativos),
    nomes: () => Object.keys(f.objetos),
    tem: (n: string) => !!f.objetos[n],
    emitirToque: (n: string) => f.emitirToque(n),
    mostrarRotulos,
    destruir: () => f.destruir(),
  };

  return { f, T, mobile, por, reg, setRot, painelPreso, frasco, residuos, api };
}
