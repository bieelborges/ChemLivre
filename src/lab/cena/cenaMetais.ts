// ============================================================
// cenaMetais.ts — a BANCADA 3D dos metais-traço por DPASV (bancada A-6b).
// Só desenha e anima; quem decide a química é o motor (src/lab/motor/metais-asv.svelte.ts).
// A tela (Bancada3DMetais.svelte) liga os dois. Molde: cenaFluoreto.ts (A-6a): célula sobre a chapa,
// potenciostato com tela, cilindro de N₂, bombonas de metais e de mercúrio. Unidade: cm. Tampo em y = 0.
// ============================================================
import * as THREE from 'three';
import { CSS2DObject } from 'three/addons/renderers/CSS2DRenderer.js';
import { easeIO, fosco } from './base';
import { criarFabricaDeCena, V } from './fabrica';
import { bequer } from './vidraria';
import { frascoReagente } from './frascoReagente';
import { bombonaResiduo } from './recipienteResiduo';
import { chapaAgitadora } from './chapa';
import { erlenmeyer } from './erlenmeyer';
import { pia } from './pecasAlAcac';
import { cilindroN2, potenciostato, tampaEletrodos, type CurvaTela, type ModoN2 } from './pecasVoltametria';
import { quadroNaParede } from './quadroParede';
import { alturaNoBequer } from './pecasAlAcacLogica';
import type { TipoResiduo } from './pecasLogica';
import a from '../../data/lab/pecas-balanca-frascos.json';
import b from '../../data/lab/pecas-chapa-bureta.json';
import dados from '../../data/lab/metais-asv.json';

const CENA = dados.cena;
const JANELA: [number, number] = [dados.simulacao.janela_varredura_V[0], dados.simulacao.janela_varredura_V[1]];
const XB = -34;
const ZB = -10;
const PLACA_Y = 9.7; // topo da placa da chapa
const POS = {
  chapa: new THREE.Vector3(XB + 1.5, 0, ZB + 4),
  recipiente: new THREE.Vector3(XB + 1.5, PLACA_Y, ZB + 0.2),
  potenciostato: new THREE.Vector3(-2, 0, -14),
  cilindro: new THREE.Vector3(24, 0, -14),
};
const PIA_POS = new THREE.Vector3(104, 0, 20);

export interface EstadoCena {
  frascos: Record<'amostra' | 'eletrolito' | 'padrao' | 'hg', number>;
  liquido: { volume_mL: number; hex: string; opacidade: number; agitando: boolean };
  chapa: { ligada: boolean; rpm: number };
  tampaFechada: boolean;
  modoN2: ModoN2;
  tela: { curvas: CurvaTela[]; status: string; marcas: { rotulo: string; e: number }[] };
  residuos: { medidas: boolean; hgDescartado: boolean };
  niveisBombonas: Record<string, number>;
  rotuloCelula: string;
  rotuloN2: string;
}

export function criarCenaMetais(container: HTMLElement) {
  const f = criarFabricaDeCena(container, { tampo: { largura: 310, centroX: -15, centroZ: -7 } });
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
  const X0 = -138;
  const frascos = {
    amostra: frasco('frasco-amostra', X0, 'líquido', '#e6efe9'),
    eletrolito: frasco('frasco-eletrolito', X0 + 13, 'sólido', '#f1f2f4'),
    padrao: frasco('frasco-padrao', X0 + 26, 'líquido', '#eaf2ff'),
    hg: frasco('frasco-hg', X0 + 39, 'líquido', '#cfd5dc'),
  };

  // ---------------- chapa, célula, tampa com eletrodos ----------------
  const chapa = por(chapaAgitadora(b.chapa as any), POS.chapa);
  chapa.setTemperatura(25);
  chapa.setLigada(false);
  chapa.setAgitacao(0);
  const bq = bequer(CENA.celula);
  bq.grupo.position.copy(POS.recipiente);
  scene.add(bq.grupo);
  f.marcar(bq.grupo, 'bequer');
  const rIn = (CENA.celula.diametro_mm - 2 * CENA.celula.parede_min_mm) / 20;
  const hBq = CENA.celula.altura_max_mm / 10;
  const fundoBq = (CENA.celula.parede_min_mm / 10) * 1.5;
  const utilBq = hBq - fundoBq - 0.4;
  const barraBq = new THREE.Mesh(new THREE.CapsuleGeometry(0.2, 1.4, 4, 10).rotateZ(Math.PI / 2), fosco('#f4f4f2', 0.4));
  barraBq.position.y = fundoBq + 0.25;
  bq.grupo.add(barraBq);
  const tampa = por(tampaEletrodos(hBq, fundoBq + 0.9, rIn), POS.recipiente.clone());
  const ancora = new THREE.Group();
  ancora.position.copy(POS.recipiente);
  scene.add(ancora);
  const rotCel = reg('rec', rotulo(ancora, new THREE.Vector3(0, 15, 0), 'cima'));
  const ancoraLupa = document.createElement('div');
  ancoraLupa.className = 'ancora-lupa';
  const objLupa = new CSS2DObject(ancoraLupa);
  objLupa.position.set(4.2, 6, 0);
  objLupa.center.set(0, 0.5);
  objLupa.visible = false;
  ancora.add(objLupa);
  f.raioFixo.add('chapa-temp').add('chapa-agit').add('chapa-liga');

  // ---------------- potenciostato e cilindro de N₂ ----------------
  const pot = por(potenciostato(CENA.potenciostato as any, JANELA), POS.potenciostato);
  const rotPot = reg('pot', rotulo(pot.grupo, new THREE.Vector3(0, CENA.potenciostato.corpo_cm[1] + 2, 0), 'cima'));
  void rotPot;
  const cil = por(cilindroN2(CENA.cilindro_n2), POS.cilindro);
  const rotN2 = reg('n2', rotulo(cil.grupo, new THREE.Vector3(0, CENA.cilindro_n2.altura_cm + 3, 0), 'cima'));

  // cabos (só aparecem com a tampa fechada) e mangueira de N₂
  const cabos = new THREE.Group();
  scene.add(cabos);
  const tubo = (pts: THREE.Vector3[], r: number, cor: string) => {
    const m = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, r, 6), fosco(cor, 0.7));
    cabos.add(m);
    return m;
  };
  const alvoCabo = POS.potenciostato.clone().add(new THREE.Vector3(-CENA.potenciostato.corpo_cm[0] / 2 + 2, CENA.potenciostato.corpo_cm[1] * 0.6, CENA.potenciostato.corpo_cm[2] / 2 + 0.3));
  (['trabalho', 'referencia', 'contra'] as const).forEach((k, i) => {
    const p0 = POS.recipiente.clone().add(tampa.topos[k]);
    const p1 = alvoCabo.clone().add(new THREE.Vector3(i * 2.2, 0, 0));
    tubo([p0, p0.clone().add(new THREE.Vector3(0.5, 2.5 + i * 0.6, 0)), p1.clone().add(new THREE.Vector3(-6, 3 + i, 2)), p1], 0.1, ['#c43c3c', '#1c1c1c', '#2f5fb8'][i]);
  });
  const n2a = POS.cilindro.clone().add(cil.topoRegulador);
  const n2b = POS.recipiente.clone().add(tampa.topos.n2);
  tubo([n2a, n2a.clone().add(new THREE.Vector3(-4, -6, 6)), n2b.clone().add(new THREE.Vector3(5, 4, 6)), n2b], 0.14, '#7aa6d6');

  // ---------------- resíduos: 2 bombonas + pia; itens arrastáveis ----------------
  const BOMB = [
    { tipo: 'metais pesados' as TipoResiduo, id: 'metais', x: 52, cor: '#8a6d3b' },
    { tipo: 'mercúrio selado' as unknown as TipoResiduo, id: 'mercurio', x: 69, cor: '#b83a3a' },
  ];
  const bombonas = BOMB.map((bb) => {
    const p = por(bombonaResiduo({ tipo: bb.tipo, cor: bb.cor }), [bb.x, 0, -12]);
    p.setNivel(0.1);
    return { ...bb, p };
  });
  por(pia(CENA.pia), PIA_POS);
  const resCelula = erlenmeyer({ volume_mL: 125 });
  resCelula.setNivel(0.5);
  resCelula.setCor('#dfe8ee', 0.5);
  por({ grupo: resCelula.grupo, alvos: { 'res-celula': resCelula.grupo }, atualizar: resCelula.atualizar, destruir: resCelula.destruir }, [12, 0, 26]);

  // ---------------- quadros nas paredes ----------------
  const QX = [-118, -76, -10, 38];
  dados.quadros.itens.forEach((q, i) => {
    f.adicionarPeca(quadroNaParede({ titulo: q.titulo, texto: q.curto, largura: 34, altura: 24, posicao: [QX[i], 64], alvo: q.alvo, tipo: i % 2 ? 'branco' : 'negro' }));
  });

  // ---------------- câmera ----------------
  const mobile = () => container.clientWidth < 700;
  f.registrarVisao('geral', () => (mobile() ? V([-5, 85, 225], [-5, 28, -8]) : V([-10, 95, 235], [-10, 30, -8])));
  f.registrarVisao('quadros', () => (mobile() ? V([-30, 80, 190], [-30, 56, -40]) : V([-30, 70, 190], [-30, 56, -40])));
  f.controls.maxDistance = 440;
  f.iniciarCamera();

  // ---------------- gestos: arrastar resíduos ----------------
  let agit = false;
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

  f.aoQuadro((dt) => {
    barraBq.rotation.y += agit ? dt * 25 : 0;
  });

  // ---------------- aplicar o estado do motor ----------------
  let ultimaCor = '';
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
      tampa.setAlturaLiquido(fundoBq + (vol <= 0.05 ? 0 : Math.min(h, utilBq)));
    }
    agit = e.liquido.agitando;
    setRot(rotCel, e.rotuloCelula);
    chapa.setLigada(e.chapa.ligada);
    chapa.setAgitacao(e.chapa.rpm);
    tampa.setFechada(e.tampaFechada);
    tampa.setModoN2(e.modoN2);
    cabos.visible = e.tampaFechada;
    cil.setValvula(e.modoN2);
    setRot(rotN2, e.rotuloN2);
    pot.setTela(e.tela.curvas, e.tela.status, e.tela.marcas);
    resCelula.grupo.visible = e.residuos.medidas;
    frascos.hg.grupo.visible = !e.residuos.hgDescartado;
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
    /** só os rótulos pedidos aparecem (ids: rec, pot, n2); null = todos */
    mostrarRotulos(ids: string[] | null) {
      relevantes = ids ? new Set(ids) : null;
      for (const el of nomeRot.keys()) aplicarRot(el);
    },
    mostrarLupa(on: boolean) { objLupa.visible = on; },
    destruir() { f.destruir(); },
  };
}

export type CenaMetais = ReturnType<typeof criarCenaMetais>;
