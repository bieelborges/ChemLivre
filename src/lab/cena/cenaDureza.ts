// ============================================================
// cenaDureza.ts — a BANCADA 3D da dureza da água com EDTA (bancada A-3).
// Só desenha e anima; quem decide a química é o motor (src/lab/motor/dureza-edta.svelte.ts).
// A tela (Bancada3DDureza.svelte) liga os dois. Molde: cenaTitulacao.ts (A-2); aqui não há
// pHmetro nem béquer: o erlenmeyer fica sob a bureta e o balão de 250 mL na frente.
// Unidade: cm. Tampo da bancada em y = 0.
// ============================================================
import * as THREE from 'three';
import { CSS2DObject } from 'three/addons/renderers/CSS2DRenderer.js';
import { easeIO, fosco } from './base';
import { criarFabricaDeCena, V } from './fabrica';
import { balaoVolumetrico } from './vidraria';
import { balancaAnalitica } from './balanca';
import { frascoReagente, espatula, vidroDeRelogio } from './frascoReagente';
import { bombonaResiduo } from './recipienteResiduo';
import { chapaAgitadora } from './chapa';
import { suporteComBureta } from './bureta';
import { erlenmeyer, alturaParaVolume } from './erlenmeyer';
import { pia } from './pecasAlAcac';
import { quadroNaParede } from './quadroParede';
import { fluxoBureta } from './pecasAlAcacLogica';
import a from '../../data/lab/pecas-balanca-frascos.json';
import b from '../../data/lab/pecas-chapa-bureta.json';
import dados from '../../data/lab/dureza-edta.json';

const SIM = dados.simulacao;
const CENA = dados.cena;

/** Zonas, da esquerda para a direita: pesagem e reagentes (x < -45) · titulação (-34) · resíduos (x > 15). */
const XB = -34;
const ZB = -10;
const PLACA_Y = 9.7; // topo da placa da chapa
const POS = {
  balanca: new THREE.Vector3(-134, 0, -6),
  chapa: new THREE.Vector3(XB + 1.5, 0, ZB + 4),
  bureta: new THREE.Vector3(XB, 0, ZB),
  recipiente: new THREE.Vector3(XB + 1.5, PLACA_Y, ZB + 0.2),
  balao: new THREE.Vector3(-98, 0, 18),
};
const PIA_POS = new THREE.Vector3(76, 0, 20);
const FRASCOS_X = [-116.5, -105.5, -94.5, -83.5, -72.5, -61.5, -50.5];

export interface EstadoCena {
  frascos: { caco3: number; hcl: number; edta: number; tampao: number; ebt: number; mgedta: number; amostra: number };
  balanca: { leitura: number; porta: boolean; poNoVidro: number };
  balao: { cheio: boolean; hex: string };
  recipiente: { volume_mL: number; hex: string; opacidade: number; agitando: boolean };
  chapa: { agitando: boolean; aquecendo: boolean };
  bureta: { restantes_mL: number; abertura: number; cheia: boolean; leitura: number };
  residuos: { titulado: boolean; indicadorDescartado: boolean };
  niveisBombonas: Record<string, number>;
}

export function criarCenaDureza(container: HTMLElement) {
  const f = criarFabricaDeCena(container, { tampo: { largura: 290, centroX: -25, centroZ: -7 } });
  const { scene, rotulo, tween } = f;
  const reduzMov = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const T = (dur: number, fn: (k: number) => void) => tween(reduzMov ? 0.01 : dur, fn);
  const por = <P extends { grupo: THREE.Group; alvos?: Record<string, THREE.Object3D> }>(p: P, pos: THREE.Vector3 | [number, number, number], rename?: Record<string, string>): P => {
    if (!p.alvos) p.alvos = {};
    if (rename) {
      const novo: Record<string, THREE.Object3D> = {};
      for (const [k, v] of Object.entries(p.alvos)) novo[rename[k] ?? k] = v;
      p.alvos = novo;
    }
    f.adicionarPeca(p as any, Array.isArray(pos) ? pos : pos.clone());
    return p;
  };
  const fmt = (x: number, n: number) => x.toFixed(n).replace('.', ',');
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

  // ---------------- balança, vidro de relógio, espátula ----------------
  const bal = por(balancaAnalitica(a.balanca as any), POS.balanca);
  bal.setMassa(null);
  const vidroCaco3 = por(vidroDeRelogio(a.vidro_de_relogio), POS.balanca.clone().add(bal.pratoPos), { 'vidro-relogio': 'vidro-caco3' });
  const rotBal = reg('bal', rotulo(bal.grupo, new THREE.Vector3(0, 33.5, 0), 'cima'));
  por(espatula(a.espatula), [-122, 0, 14]);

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
  const frCaco3 = frasco('frasco-caco3', FRASCOS_X[0], 'sólido', '#f1f2f4');
  const frHcl = frasco('frasco-hcl', FRASCOS_X[1], 'líquido', '#eef3f8');
  const frEdta = frasco('frasco-edta', FRASCOS_X[2], 'líquido', '#eaf2ff');
  const frTampao = frasco('frasco-tampao', FRASCOS_X[3], 'líquido', '#e6eef6');
  const frEbt = frasco('frasco-ebt', FRASCOS_X[4], 'líquido', '#6b2140');
  const frMgEdta = frasco('frasco-mgedta', FRASCOS_X[5], 'líquido', '#eaf2ff');
  const frAmostra = frasco('frasco-amostra', FRASCOS_X[6], 'líquido', '#e4f0f7');

  // ---------------- balão volumétrico de 250 mL (padrão) ----------------
  const balao = balaoVolumetrico(CENA.balao_250mL);
  balao.grupo.position.copy(POS.balao);
  scene.add(balao.grupo);
  f.marcar(balao.grupo, 'balao');
  balao.setNivel(0);
  const rotBalao = reg('balao', rotulo(balao.grupo, new THREE.Vector3(0, CENA.balao_250mL.altura_mm / 10 + 3, 0), 'cima'));

  // ---------------- chapa, erlenmeyer, bureta ----------------
  const chapa = por(chapaAgitadora(b.chapa as any), POS.chapa);
  chapa.setTemperatura(25);
  chapa.setLigada(false);
  chapa.setAgitacao(0);
  const erl = erlenmeyer({ volume_mL: 250 });
  por({ grupo: erl.grupo, alvos: { erlenmeyer: erl.grupo }, atualizar: erl.atualizar, destruir: erl.destruir }, POS.recipiente.clone());
  const barraMat = fosco('#f4f4f2', 0.4);
  const barraGeo = new THREE.CapsuleGeometry(0.22, 1.7, 4, 10).rotateZ(Math.PI / 2);
  const barraErl = new THREE.Mesh(barraGeo, barraMat);
  barraErl.position.y = erl.geometria.yFundo + 0.28;
  erl.grupo.add(barraErl);
  // âncora comum (rótulo do recipiente e lupa)
  const ancora = new THREE.Group();
  ancora.position.copy(POS.recipiente);
  scene.add(ancora);
  const rotRec = reg('rec', rotulo(ancora, new THREE.Vector3(0, 17, 0), 'cima'));
  const ancoraLupa = document.createElement('div');
  ancoraLupa.className = 'ancora-lupa';
  const objLupa = new CSS2DObject(ancoraLupa);
  objLupa.position.set(5.2, 7, 0);
  objLupa.center.set(0, 0.5);
  objLupa.visible = false;
  ancora.add(objLupa);

  const bur = por(suporteComBureta({ volume_mL: 25, altura_ponta_ao_tampo_cm: CENA.bureta.altura_ponta_ao_tampo_cm }), POS.bureta);
  // a base do suporte atrapalharia a chapa: encolhe e leva para trás da haste
  const sup = bur.alvos.suporte as THREE.Group;
  sup.children.forEach((o) => {
    const m = o as THREE.Mesh;
    if (m.position.y < 0 && m.position.z === 6) m.visible = false; // pés
  });
  const baseSup = sup.children[0] as THREE.Mesh;
  baseSup.position.z = -13;
  baseSup.scale.set(0.8, 1, 0.32);
  const rotBur = reg('bur', rotulo(bur.grupo, new THREE.Vector3(2.4, bur.geometria.yTorneira - 2.5, 0), 'cima'));
  f.raioFixo.add('chapa-temp').add('chapa-agit').add('chapa-liga').add('torneira');

  // ---------------- resíduos: 2 bombonas + pia; itens arrastáveis ----------------
  const BOMB = [
    { tipo: 'ácidos/bases aquosos' as const, id: 'aquoso', x: 22, cor: '#2f7bbf' },
    { tipo: 'orgânico não halogenado' as const, id: 'organico', x: 39, cor: '#e0702b' },
  ];
  const bombonas = BOMB.map((bb) => {
    const p = por(bombonaResiduo({ tipo: bb.tipo, cor: bb.cor }), [bb.x, 0, -12]);
    p.setNivel(0.1);
    return { ...bb, p, alvo: Object.keys(p.alvos)[0] };
  });
  por(pia(CENA.pia), PIA_POS);
  const resTitulado = erlenmeyer({ volume_mL: 250 });
  resTitulado.setNivel(0.3);
  resTitulado.setCor('#5b6fc4', 0.5);
  por({ grupo: resTitulado.grupo, alvos: { 'res-titulado': resTitulado.grupo }, atualizar: resTitulado.atualizar, destruir: resTitulado.destruir }, [12, 0, 26]);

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

  // ---------------- estado local da cena ----------------
  let agit = false;
  let abertura = 0;
  let cheia = false;
  let restantes = 0;
  let gotaAc = 0;
  let aoDosar: (mL: number, jorro: boolean) => void = () => {};
  let ultimaCor = '';

  // ---------------- gestos: girar a torneira; arrastar resíduos ----------------
  const arrastaveis = new Set<string>();
  let aoSoltar: (item: string, destino: string) => void = () => {};
  const ray = new THREE.Raycaster();
  const ndc = new THREE.Vector2();
  const plano = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
  let modoGesto: 'nenhum' | 'torneira' | 'residuo' = 'nenhum';
  let ini = { x: 0, a: 0 };
  let item: { nome: string; obj: THREE.Object3D; origem: THREE.Vector3 } | null = null;
  const pontoNoPlano = (ev: PointerEvent, y: number) => {
    const rect = f.container.querySelector('canvas')!.getBoundingClientRect();
    ndc.set(((ev.clientX - rect.left) / rect.width) * 2 - 1, -((ev.clientY - rect.top) / rect.height) * 2 + 1);
    ray.setFromCamera(ndc, f.camera);
    plano.constant = -y;
    const p = new THREE.Vector3();
    return ray.ray.intersectPlane(plano, p) ? p : null;
  };
  let aoGirarTorneira: (a: number) => void = () => {};
  const alvosBomb = bombonas.map((x) => ({ id: x.id, pos: new THREE.Vector3(x.x, 0, -12) }));
  f.definirGancho({
    down(alvo, e) {
      if (alvo === 'torneira') {
        modoGesto = 'torneira';
        ini = { x: e.clientX, a: abertura };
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
      if (modoGesto === 'torneira') {
        const a = Math.min(1, Math.max(0, ini.a + (e.clientX - ini.x) / 150));
        aoGirarTorneira(Math.round(a * 100) / 100);
      } else if (modoGesto === 'residuo' && item) {
        const p = pontoNoPlano(e, item.origem.y + 3);
        if (p) item.obj.position.set(p.x, item.origem.y + 3, p.z);
      }
    },
    up(_e, dist) {
      if (modoGesto === 'torneira') {
        if (dist >= 6) f.emitirToque('torneira');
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

  // ---------------- laço por quadro ----------------
  f.aoQuadro((dt) => {
    const fl = fluxoBureta(abertura, SIM.jorro_acima_de_abertura, SIM.volume_gota_mL);
    const pode = cheia && restantes > 0.001 && fl.mLporSeg > 0;
    bur.setTorneira(abertura);
    if (pode) {
      gotaAc += dt * fl.gotasPorSeg;
      while (gotaAc >= 1) {
        gotaAc -= 1;
        bur.gota();
      }
      aoDosar(Math.min(restantes, fl.mLporSeg * dt), fl.jorro);
    }
    barraErl.rotation.y += agit ? dt * 25 : 0;
  });

  // ---------------- nível e cor do líquido no erlenmeyer ----------------
  function setLiquido(vol: number, hex: string, op: number) {
    barraErl.visible = vol > 0.3;
    erl.setVolume_mL(vol <= 0.05 ? 0 : vol);
    const yLiquido = POS.recipiente.y + erl.geometria.yFundo + (vol <= 0.05 ? 0 : alturaParaVolume(erl.geometria, vol));
    erl.setCor(hex, op);
    bur.setAlturaQueda(yLiquido - POS.bureta.y + 0.05);
  }

  // ---------------- aplicar o estado do motor ----------------
  function aplicar(e: EstadoCena) {
    frCaco3.setNivel(e.frascos.caco3);
    frHcl.setNivel(e.frascos.hcl);
    frEdta.setNivel(e.frascos.edta);
    frTampao.setNivel(e.frascos.tampao);
    frEbt.setNivel(e.frascos.ebt);
    frMgEdta.setNivel(e.frascos.mgedta);
    frAmostra.setNivel(e.frascos.amostra);
    // balança
    bal.setMassa(e.balanca.leitura);
    bal.setPorta(e.balanca.porta);
    vidroCaco3.setPo(Math.min(1, e.balanca.poNoVidro / 0.3), '#fbfbf8');
    setRot(rotBal, `m = <b>${fmt(e.balanca.leitura, 4)} g</b>`);
    // balão do padrão
    balao.setNivel(e.balao.cheio ? 1 : 0);
    balao.setCor(e.balao.hex, 0.45);
    setRot(rotBalao, e.balao.cheio ? 'balão: <b>250 mL</b>' : '');
    // erlenmeyer
    const chave = `${e.recipiente.hex}${e.recipiente.opacidade.toFixed(2)}${e.recipiente.volume_mL.toFixed(2)}`;
    if (chave !== ultimaCor) {
      ultimaCor = chave;
      setLiquido(e.recipiente.volume_mL, e.recipiente.hex, e.recipiente.opacidade);
    }
    agit = e.recipiente.agitando;
    setRot(rotRec, e.recipiente.volume_mL > 0.05 ? `erlenmeyer: <b>${fmt(e.recipiente.volume_mL, 1)} mL</b>` : '');
    chapa.setTemperatura(e.chapa.aquecendo ? 80 : 25);
    chapa.setLigada(e.chapa.aquecendo || e.chapa.agitando);
    chapa.setAgitacao(e.chapa.agitando ? 400 : 0);
    // bureta
    cheia = e.bureta.cheia;
    restantes = e.bureta.restantes_mL;
    bur.setVolume(e.bureta.cheia ? e.bureta.restantes_mL : 0);
    abertura = e.bureta.abertura;
    setRot(rotBur, e.bureta.cheia ? `leitura = <b>${fmt(e.bureta.leitura, 2)} mL</b>` : '');
    // resíduos
    resTitulado.grupo.visible = e.residuos.titulado;
    frEbt.grupo.visible = !e.residuos.indicadorDescartado;
    bombonas.forEach((bb) => bb.p.setNivel(e.niveisBombonas[bb.id] ?? 0.1));
  }

  return {
    aplicar,
    ancoraLupa,
    aoTocar: (cb: (alvo: string) => void) => f.aoTocar(cb),
    aoDosar(cb: (mL: number, jorro: boolean) => void) { aoDosar = cb; },
    aoGirarTorneira(cb: (a: number) => void) { aoGirarTorneira = cb; },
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
    /** só os rótulos pedidos aparecem (ids: bal, balao, rec, bur); null = todos */
    mostrarRotulos(ids: string[] | null) {
      relevantes = ids ? new Set(ids) : null;
      for (const el of nomeRot.keys()) aplicarRot(el);
    },
    mostrarLupa(on: boolean) { objLupa.visible = on; },
    setPortaBalanca: (on: boolean) => bal.setPorta(on),
    /** gota avulsa (botão "1 gota") */
    gota: () => bur.gota(),
    destruir() { f.destruir(); },
  };
}

export type CenaDureza = ReturnType<typeof criarCenaDureza>;
