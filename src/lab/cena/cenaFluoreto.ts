// ============================================================
// cenaFluoreto.ts — a BANCADA 3D do fluoreto com eletrodo íon-seletivo (bancada A-6a).
// Só desenha e anima; quem decide a química é o motor (src/lab/motor/fluoreto-ise.svelte.ts).
// A tela (Bancada3DFluoreto.svelte) liga os dois. Molde: cenaTitulacao.ts (A-2): mesmo béquer,
// chapa e medidor (agora em mV); sem bureta nem balança. Unidade: cm. Tampo da bancada em y = 0.
// ============================================================
import * as THREE from 'three';
import { CSS2DObject } from 'three/addons/renderers/CSS2DRenderer.js';
import { easeIO, fosco } from './base';
import { criarFabricaDeCena, V } from './fabrica';
import { bequer } from './vidraria';
import { frascoReagente } from './frascoReagente';
import { bombonaResiduo } from './recipienteResiduo';
import { chapaAgitadora } from './chapa';
import { erlenmeyer, provetaGraduada } from './erlenmeyer';
import { phmetro, pia } from './pecasAlAcac';
import { quadroNaParede } from './quadroParede';
import { alturaNoBequer } from './pecasAlAcacLogica';
import type { TipoResiduo } from './pecasLogica';
import a from '../../data/lab/pecas-balanca-frascos.json';
import b from '../../data/lab/pecas-chapa-bureta.json';
import dados from '../../data/lab/fluoreto-ise.json';

const CENA = dados.cena;
const XB = -34;
const ZB = -10;
const PLACA_Y = 9.7; // topo da placa da chapa
const POS = {
  chapa: new THREE.Vector3(XB + 1.5, 0, ZB + 4),
  phmetro: new THREE.Vector3(XB + 3, 0, ZB + 0.2),
  recipiente: new THREE.Vector3(XB + 1.5, PLACA_Y, ZB + 0.2),
};
const PIA_POS = new THREE.Vector3(76, 0, 20);

export interface EstadoCena {
  frascos: Record<'p01' | 'p1' | 'p10' | 'tisab' | 'amostra' | 'acido' | 'base', number>;
  proveta_mL: number;
  liquido: { volume_mL: number; hex: string; opacidade: number; agitando: boolean };
  chapa: { ligada: boolean; rpm: number };
  /** texto do visor em mV (null = eletrodo fora da solução) */
  visor: { texto: string | null; imerso: boolean; status: string };
  residuos: { medidas: boolean };
  niveisBombonas: Record<string, number>;
  rotuloBequer: string;
}

export function criarCenaFluoreto(container: HTMLElement) {
  const f = criarFabricaDeCena(container, { tampo: { largura: 290, centroX: -25, centroZ: -7 } });
  const { scene, rotulo, tween } = f;
  const reduzMov = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const T = (dur: number, fn: (k: number) => void) => tween(reduzMov ? 0.01 : dur, fn);
  const por = <P extends { grupo: THREE.Group; alvos?: Record<string, THREE.Object3D> }>(p: P, pos: THREE.Vector3 | [number, number, number]): P => {
    if (!p.alvos) p.alvos = {};
    f.adicionarPeca(p as any, Array.isArray(pos) ? pos : pos.clone());
    return p;
  };
  // rótulos vivos: só os relevantes à etapa/seleção aparecem (relevantes = null mostra todos)
  const nomeRot = new Map<HTMLElement, string>();
  const htmlRot = new Map<HTMLElement, string>();
  let relevantes: Set<string> | null = null;
  const objRot = new Map<HTMLElement, THREE.Object3D>();
  const aplicarRot = (el: HTMLElement) => {
    if (!objRot.has(el)) scene.traverse((o) => { if ((o as CSS2DObject).element === el) objRot.set(el, o); });
    const h = htmlRot.get(el) ?? '';
    const nome = nomeRot.get(el);
    el.innerHTML = h;
    const o = objRot.get(el);
    if (o) o.visible = !!h && (!relevantes || !nome || relevantes.has(nome));
  };
  const setRot = (el: HTMLElement, html: string) => { htmlRot.set(el, html); aplicarRot(el); };
  const reg = (nome: string, el: HTMLElement) => { nomeRot.set(el, nome); return el; };

  // ---------------- frascos de reagente e proveta ----------------
  const lr = CENA.rotulos_frascos.itens;
  const frasco = (alvo: string, x: number, cor: string) => {
    const r = lr.find((i) => i.alvo === alvo)!;
    return por(
      frascoReagente({
        formaFrasco: 'líquido',
        altura_mm: a.frascos.liquido.altura_mm,
        diametro_mm: 60,
        rotulo: { nome: r.nome, formula: r.formula, pictogramas: r.pictogramas, palavra: r.palavra as 'Perigo' | 'Atenção' },
        corConteudo: cor,
        alvo,
      }),
      [x, 0, -6],
    );
  };
  const X0 = -138;
  const frascos = {
    p01: frasco('frasco-p01', X0, '#eaf2ff'),
    p1: frasco('frasco-p1', X0 + 13, '#eaf2ff'),
    p10: frasco('frasco-p10', X0 + 26, '#eaf2ff'),
    tisab: frasco('frasco-tisab', X0 + 39, '#f3efe0'),
    amostra: frasco('frasco-amostra', X0 + 52, '#e6efe9'),
    acido: frasco('frasco-acido', X0 + 65, '#eef3f8'),
    base: frasco('frasco-base', X0 + 78, '#eef3f8'),
  };
  const prov = por(provetaGraduada((b.proveta.variantes as any)['50']), [-47, 0, -6]);
  prov.setCor('#dce9f7', 0.45);
  prov.setNivel(25 / 50);
  const rotProv = reg('prov', rotulo(prov.grupo, new THREE.Vector3(0, 25, 0), 'cima'));
  setRot(rotProv, 'água desionizada');

  // ---------------- chapa, béquer, medidor ----------------
  const chapa = por(chapaAgitadora(b.chapa as any), POS.chapa);
  chapa.setTemperatura(25);
  chapa.setLigada(false);
  chapa.setAgitacao(0);
  const bq = bequer(CENA.bequer_100mL);
  bq.grupo.position.copy(POS.recipiente);
  scene.add(bq.grupo);
  f.marcar(bq.grupo, 'bequer');
  const rIn = (CENA.bequer_100mL.diametro_mm - 2 * CENA.bequer_100mL.parede_min_mm) / 20;
  const hBq = CENA.bequer_100mL.altura_max_mm / 10;
  const fundoBq = (CENA.bequer_100mL.parede_min_mm / 10) * 1.5;
  const utilBq = hBq - fundoBq - 0.4;
  const barraBq = new THREE.Mesh(new THREE.CapsuleGeometry(0.22, 1.7, 4, 10).rotateZ(Math.PI / 2), fosco('#f4f4f2', 0.4));
  barraBq.position.y = fundoBq + 0.28;
  bq.grupo.add(barraBq);
  const ancora = new THREE.Group();
  ancora.position.copy(POS.recipiente);
  scene.add(ancora);
  const rotRec = reg('rec', rotulo(ancora, new THREE.Vector3(0, 12.5, 0), 'cima'));
  const ancoraLupa = document.createElement('div');
  ancoraLupa.className = 'ancora-lupa';
  const objLupa = new CSS2DObject(ancoraLupa);
  objLupa.position.set(4.4, 7, 0);
  objLupa.center.set(0, 0.5);
  objLupa.visible = false;
  ancora.add(objLupa);
  f.raioFixo.add('chapa-temp').add('chapa-agit').add('chapa-liga');
  const phm = por(phmetro(CENA.phmetro as any, PLACA_Y + 0.9, 'mV · ISE F⁻'), POS.phmetro);
  const rotPh = reg('ph', rotulo(phm.grupo, new THREE.Vector3(phm.corpoPos.x, 11.5, phm.corpoPos.z), 'cima'));

  // ---------------- resíduos: 2 bombonas + pia; itens arrastáveis ----------------
  const BOMB = [
    { tipo: 'fluoretos aquosos' as unknown as TipoResiduo, id: 'fluoretos', x: 22, cor: '#7a5fc4' },
    { tipo: 'ácidos/bases aquosos' as TipoResiduo, id: 'aquosos', x: 39, cor: '#2f7bbf' },
  ];
  const bombonas = BOMB.map((bb) => {
    const p = por(bombonaResiduo({ tipo: bb.tipo, cor: bb.cor }), [bb.x, 0, -12]);
    p.setNivel(0.1);
    return { ...bb, p };
  });
  por(pia(CENA.pia), PIA_POS);
  const resMedidas = erlenmeyer({ volume_mL: 125 });
  resMedidas.setNivel(0.6);
  resMedidas.setCor('#dfe8ee', 0.5);
  por({ grupo: resMedidas.grupo, alvos: { 'res-medidas': resMedidas.grupo }, atualizar: resMedidas.atualizar, destruir: resMedidas.destruir }, [12, 0, 26]);

  // ---------------- quadros nas paredes ----------------
  const QX = [-118, -76, -10, 38];
  dados.quadros.itens.forEach((q, i) => {
    f.adicionarPeca(quadroNaParede({ titulo: q.titulo, texto: q.curto, largura: 34, altura: 24, posicao: [QX[i], 64], alvo: q.alvo, tipo: i % 2 ? 'branco' : 'negro' }));
  });

  // ---------------- câmera ----------------
  const mobile = () => container.clientWidth < 700;
  f.registrarVisao('geral', () => (mobile() ? V([-20, 85, 215], [-20, 28, -8]) : V([-25, 95, 225], [-25, 30, -8])));
  f.registrarVisao('quadros', () => (mobile() ? V([-30, 80, 190], [-30, 56, -40]) : V([-30, 70, 190], [-30, 56, -40])));
  f.controls.maxDistance = 420;
  f.iniciarCamera();

  // ---------------- estado local ----------------
  let agit = false;
  let tVis = 0;
  let textoAlvo: string | null = null;
  let status = '';
  let ultimaCor = '';

  // ---------------- gestos: arrastar resíduos ----------------
  const arrastaveis = new Set<string>();
  let aoSoltar: (item: string, destino: string) => void = () => {};
  const ray = new THREE.Raycaster();
  const ndc = new THREE.Vector2();
  const plano = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
  let arrastando = false;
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
    down(alvo) {
      if (alvo && arrastaveis.has(alvo)) {
        const obj = f.objetos[alvo];
        arrastando = true;
        item = { nome: alvo, obj, origem: obj.position.clone() };
        return true;
      }
      arrastando = false;
      return false;
    },
    move(e) {
      if (arrastando && item) {
        const p = pontoNoPlano(e, item.origem.y + 3);
        if (p) item.obj.position.set(p.x, item.origem.y + 3, p.z);
      }
    },
    up(_e, dist) {
      if (!arrastando || !item) return;
      const it = item;
      item = null;
      arrastando = false;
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
    },
  });

  // ---------------- laço por quadro: barra girando; visor "respira" ----------------
  f.aoQuadro((dt, t) => {
    barraBq.rotation.y += agit ? dt * 25 : 0;
    tVis += dt;
    if (textoAlvo === null) phm.setTexto('mV –––,–', status);
    else if (tVis > 0.45) {
      tVis = 0;
      phm.setTexto(textoAlvo, status);
    }
    void t;
  });

  // ---------------- aplicar o estado do motor ----------------
  function aplicar(e: EstadoCena) {
    (Object.keys(frascos) as (keyof typeof frascos)[]).forEach((k) => frascos[k].setNivel(e.frascos[k]));
    const chave = `${e.liquido.hex}${e.liquido.opacidade.toFixed(2)}${e.liquido.volume_mL.toFixed(2)}`;
    if (chave !== ultimaCor) {
      ultimaCor = chave;
      const vol = e.liquido.volume_mL;
      const h = alturaNoBequer(vol, rIn);
      bq.setNivel(vol <= 0.05 ? 0 : Math.min(1, h / utilBq));
      bq.setCor(e.liquido.hex, e.liquido.opacidade);
      barraBq.visible = vol > 0.3;
    }
    agit = e.liquido.agitando;
    setRot(rotRec, e.rotuloBequer);
    chapa.setLigada(e.chapa.ligada);
    chapa.setAgitacao(e.chapa.rpm);
    phm.setImerso(e.visor.imerso);
    textoAlvo = e.visor.texto;
    status = e.visor.status;
    setRot(rotPh, e.visor.texto === null ? '' : `<b>${e.visor.texto}</b>`);
    resMedidas.grupo.visible = e.residuos.medidas;
    bombonas.forEach((bb) => bb.p.setNivel(e.niveisBombonas[bb.id] ?? 0.1));
  }

  return {
    aplicar,
    ancoraLupa,
    aoTocar: (cb: (alvo: string) => void) => f.aoTocar(cb),
    aoSoltarResiduo(cb: (item: string, destino: string) => void) { aoSoltar = cb; },
    definirArrastaveis(ids: string[]) {
      arrastaveis.clear();
      ids.forEach((i) => arrastaveis.add(i));
    },
    destacar: (n: string | null) => f.destacar(n),
    focar: (n: string, dur?: number) => f.focar(n, dur),
    /** Enquadra o objeto `n`, voltando antes a câmera ao lado de FRENTE da bancada. */
    async focarObjeto(n: string, margem?: number, deslocar: 'lado' | 'cima' | null = null) {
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
      if (deslocar) {
        const o = f.objetos[n];
        if (o) {
          const c = new THREE.Box3().setFromObject(o).getCenter(new THREE.Vector3());
          const d = f.camera.position.distanceTo(c);
          const alturaVista = 2 * d * Math.tan(THREE.MathUtils.degToRad(f.camera.fov / 2));
          f.camera.updateMatrixWorld();
          const e = f.camera.matrixWorld.elements;
          const eixo = deslocar === 'lado' ? new THREE.Vector3(e[0], e[1], e[2]).multiplyScalar(alturaVista * f.camera.aspect * 0.2) : new THREE.Vector3(e[4], e[5], e[6]).multiplyScalar(-alturaVista * 0.3);
          await f.irPara({ pos: f.camera.position.clone().add(eixo), alvo: f.controls.target.clone().add(eixo) }, 0.4);
        }
      }
    },
    liberarTransparencias: () => f.liberarTransparencias(),
    posicaoJanelaAcoes: (n: string, janela?: { w: number; h: number }) => f.posicaoJanelaAcoes(n, janela),
    anticolisaoRotulos: (ativos: string[]) => f.anticolisaoRotulos(ativos),
    nomes: () => Object.keys(f.objetos),
    tem: (n: string) => !!f.objetos[n],
    emitirToque: (n: string) => f.emitirToque(n),
    /** só os rótulos pedidos aparecem (ids: prov, rec, ph); null = todos */
    mostrarRotulos(ids: string[] | null) {
      relevantes = ids ? new Set(ids) : null;
      for (const el of nomeRot.keys()) aplicarRot(el);
    },
    mostrarLupa(on: boolean) { objLupa.visible = on; },
    destruir() { f.destruir(); },
  };
}

export type CenaFluoreto = ReturnType<typeof criarCenaFluoreto>;
