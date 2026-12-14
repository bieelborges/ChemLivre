// ============================================================
// cenaAlAcac.ts — a BANCADA 3D da síntese do [Al(acac)3].
// Só desenha e anima; quem decide a química é o motor
// (src/lab/motor/al-acac.svelte.ts). A tela (Bancada3DAlAcac.svelte)
// liga os dois: lê o estado do motor e chama `aplicar(...)` e os
// movimentos (Promises) daqui. Parte genérica: ./fabrica.ts.
// Unidade: cm. Tampo da bancada em y = 0. Peças compartilhadas + pHmetro e pia (pecasAlAcac.ts).
// ============================================================
import * as THREE from 'three';
import { CSS2DObject } from 'three/addons/renderers/CSS2DRenderer.js';
import { easeIO, fosco, canvasTex } from './base';
import { criarFabricaDeCena, V } from './fabrica';
import { bequer } from './vidraria';
import { balancaAnalitica } from './balanca';
import { frascoReagente, espatula, vidroDeRelogio } from './frascoReagente';
import { bombonaResiduo } from './recipienteResiduo';
import { chapaAgitadora } from './chapa';
import { banhoDeGelo } from './chapa';
import { suporteComBureta } from './bureta';
import { erlenmeyer, provetaGraduada } from './erlenmeyer';
import { conjuntoBuchner } from './funilBuchner';
import { estufa } from './estufa';
import { phmetro, pia } from './pecasAlAcac';
import { quadroNaParede } from './quadroParede';
import { alturaNoBequer, corDoLiquido, fluxoBureta, particulasPrecipitado } from './pecasAlAcacLogica';
import a from '../../data/lab/pecas-balanca-frascos.json';
import b from '../../data/lab/pecas-chapa-bureta.json';
import c from '../../data/lab/pecas-filtracao-estufa.json';
import dados from '../../data/lab/al-acac3-bancada.json';

const SIM = dados.simulacao;
const CENA = dados.cena;

/**
 * Posições fixas (cm), em ZONAS por fase, da esquerda para a direita:
 * pesagem e reagentes (x < -45) · reação e titulação (-45 a -15; o corpo do pHmetro fica ~36 cm à direita do béquer) ·
 * resfriar (-8) · filtração (30) · secagem (70) · resíduos (extremidade direita, x > 95).
 * Nada fica à frente de outra peça da mesma etapa: o que é alto fica atrás ou ao lado.
 */
const XB = -34;
const ZB = -10;
const PLACA_Y = 9.7; // topo da placa da chapa
const POS = {
  balanca: new THREE.Vector3(-134, 0, -6),
  chapa: new THREE.Vector3(XB + 1.5, 0, ZB + 4),
  bureta: new THREE.Vector3(XB, 0, ZB),
  phmetro: new THREE.Vector3(XB + 3, 0, ZB + 0.2),
  gelo: new THREE.Vector3(-8, 0, -2),
  buchner: new THREE.Vector3(30, 0, -22),
  estufa: new THREE.Vector3(70, 0, -20),
  produto: new THREE.Vector3(26, 0, 12),
};
const BEQUER_LOCAL = {
  chapa: new THREE.Vector3(XB + 1.5, PLACA_Y, ZB + 0.2),
  gelo: new THREE.Vector3(POS.gelo.x, 0.6, POS.gelo.z),
};

export type LocalBequer = 'chapa' | 'gelo' | 'repouso';
export type LocalProduto = 'bancada' | 'estufa' | 'balanca';

export interface EstadoCena {
  frascos: { sal: number; hacac: number; nh3: number; clf: number };
  balanca: { leitura: number | null; porta: boolean; vidroSal: boolean; salNoVidro: number };
  proveta_mL: number;
  bequer: { volume_mL: number; fracao: number; po: number; agitando: boolean };
  chapa: { ligada: boolean; rpm: number };
  bureta: { restantes_mL: number; abertura: number; cheia: boolean };
  ph: { valor: number | null; imerso: boolean; status: string };
  buchner: { vacuo: boolean };
  produto: { po: number; cor: string };
  estufa: { ligada: boolean; setpoint: number; porDentro: boolean };
  residuos: { filtrado: boolean; recristal: boolean; capela: boolean; livre: boolean; clfDescartado: boolean };
  niveisBombonas: Record<string, number>;
}

export interface DadosVis {
  geral: string;
}

export function criarCenaAlAcac(container: HTMLElement) {
  const f = criarFabricaDeCena(container, { tampo: { largura: 330, centroX: 0, centroZ: -7 } });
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
  // o CSS2DRenderer reescreve style.display a cada quadro; por isso escondemos pelo objeto (visible)
  const objRot = new Map<HTMLElement, THREE.Object3D>();
  const aplicarRot = (el: HTMLElement) => {
    if (!objRot.has(el)) scene.traverse((o) => { if ((o as CSS2DObject).element === el) objRot.set(el, o); });
    const h = htmlRot.get(el) ?? '';
    const nome = nomeRot.get(el);
    el.innerHTML = h;
    const o = objRot.get(el);
    if (o) o.visible = !!h && (!relevantes || !nome || relevantes.has(nome));
  };
  const setRot = (el: HTMLElement, html: string) => {
    htmlRot.set(el, html);
    aplicarRot(el);
  };
  const reg = (nome: string, el: HTMLElement) => {
    nomeRot.set(el, nome);
    return el;
  };

  // ---------------- balança + vidro de relógio do sal ----------------
  const bal = por(balancaAnalitica(a.balanca as any), POS.balanca);
  bal.setMassa(null);
  const vidroSal = por(vidroDeRelogio(a.vidro_de_relogio), POS.balanca.clone().add(bal.pratoPos), { 'vidro-relogio': 'vidro-sal' });
  const rotBal = reg('bal', rotulo(bal.grupo, new THREE.Vector3(0, 33.5, 0), 'cima'));
  const espat = por(espatula(a.espatula), [-122, 0, 14]);

  // ---------------- frascos de reagente ----------------
  const lr = CENA.rotulos_frascos.itens;
  const frasco = (alvo: string, x: number, forma: 'sólido' | 'líquido', cor: string, nome: string) => {
    const r = lr.find((i) => i.alvo === alvo)!;
    const fr = por(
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
    void nome;
    return fr;
  };
  const frSal = frasco('frasco-sal', -112, 'sólido', '#f1f2f4', 'sal de Al³⁺');
  const frHacac = frasco('frasco-hacac', -99, 'líquido', '#f1e6b8', 'Hacac');
  const frNh3 = frasco('frasco-nh3', -86, 'líquido', '#eaf2ff', 'NH₃ 2,0 mol/L');
  const frClf = frasco('frasco-clf', -73, 'líquido', '#eef3f8', 'CHCl₃');
  const frCo = frasco('frasco-co', -60, 'sólido', '#2f6b3f', '[Co(acac)₃]');

  // proveta de água
  const prov = por(provetaGraduada((b.proveta.variantes as any)['50']), [-47, 0, -6]);
  prov.setCor('#dce9f7', 0.45);
  const rotProv = reg('prov', rotulo(prov.grupo, new THREE.Vector3(0, 25, 0), 'cima'));

  // ---------------- chapa, béquer, bureta, pHmetro ----------------
  const chapa = por(chapaAgitadora(b.chapa as any), POS.chapa);
  chapa.setTemperatura(25);
  chapa.setLigada(false);
  chapa.setAgitacao(0);
  const bq = bequer(CENA.bequer_100mL);
  bq.grupo.position.copy(BEQUER_LOCAL.chapa);
  scene.add(bq.grupo);
  f.marcar(bq.grupo, 'bequer');
  const rIn = (CENA.bequer_100mL.diametro_mm - 2 * CENA.bequer_100mL.parede_min_mm) / 20;
  const hBq = CENA.bequer_100mL.altura_max_mm / 10;
  const fundoBq = (CENA.bequer_100mL.parede_min_mm / 10) * 1.5;
  const utilBq = hBq - fundoBq - 0.4;
  const rotBq = reg('bq', rotulo(bq.grupo, new THREE.Vector3(0, hBq + 3.2, 0), 'cima'));
  // barra magnética e pó (sal ainda seco)
  const barra = new THREE.Mesh(new THREE.CapsuleGeometry(0.22, 1.7, 4, 10).rotateZ(Math.PI / 2), fosco('#f4f4f2', 0.4));
  barra.position.y = fundoBq + 0.28;
  barra.visible = false;
  const monte = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), fosco('#ffffff', 0.95));
  monte.position.y = fundoBq;
  monte.visible = false;
  bq.grupo.add(barra, monte);
  // precipitado: nuvem de partículas (sobe e gira com a agitação; assenta sem agitação)
  const NP = 260;
  const posP = new Float32Array(NP * 3);
  const sem = Array.from({ length: NP }, (_, i) => {
    const h = (n: number) => ((Math.sin(i * 12.9898 + n * 78.233) * 43758.5453) % 1 + 1) % 1;
    return { a: h(1) * Math.PI * 2, r: Math.sqrt(h(2)) * (rIn - 0.35), h: h(3), w: 0.6 + h(4) };
  });
  const geoP = new THREE.BufferGeometry();
  geoP.setAttribute('position', new THREE.BufferAttribute(posP, 3));
  geoP.setDrawRange(0, 0);
  const nuvem = new THREE.Points(geoP, new THREE.PointsMaterial({ color: '#f7f2d9', size: 0.3, sizeAttenuation: true, transparent: true, opacity: 0.95, depthWrite: false }));
  nuvem.renderOrder = 4;
  nuvem.frustumCulled = false;
  bq.grupo.add(nuvem);
  // lupa molecular presa ao béquer
  const ancoraLupa = document.createElement('div');
  ancoraLupa.className = 'ancora-lupa';
  const objLupa = new CSS2DObject(ancoraLupa);
  objLupa.position.set(3.4, 5.5, 0);
  objLupa.center.set(0, 0.5);
  objLupa.visible = false;
  bq.grupo.add(objLupa);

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

  const phm = por(phmetro(CENA.phmetro as any, PLACA_Y + 0.9), POS.phmetro);
  const rotPh = reg('ph', rotulo(phm.grupo, new THREE.Vector3(phm.corpoPos.x, 11.5, phm.corpoPos.z), 'cima'));

  // ---------------- banho de gelo, Büchner, produto, estufa ----------------
  const gelo = por(banhoDeGelo(b.banho_de_gelo as any), POS.gelo);
  gelo.setGelo(0.8);
  const buch = por(conjuntoBuchner({ buchner: c.buchner, kitassato: c.kitassato, adaptador_borracha: c.adaptador_borracha, mangueira_vacuo: c.mangueira_vacuo } as any), POS.buchner);
  buch.setPapel('seco');
  const vidroProd = por(vidroDeRelogio(a.vidro_de_relogio), POS.produto, { 'vidro-relogio': 'vidro-produto' });
  const rotProd = reg('prod', rotulo(vidroProd.grupo, new THREE.Vector3(0, 6, 0), 'cima'));
  const estu = por(estufa(c.estufa as any), POS.estufa);
  estu.setTemperatura(105);
  const rotEstu = reg('estu', rotulo(estu.grupo, new THREE.Vector3(0, (c.estufa as any).altura_cm + 3, 0), 'cima'));

  // ---------------- resíduos: 3 bombonas + pia; itens arrastáveis ----------------
  const BOMB = [
    { tipo: 'ácidos/bases aquosos' as const, id: 'aquoso', x: 122, cor: '#2f7bbf' },
    { tipo: 'orgânico halogenado' as const, id: 'halogenado', x: 139, cor: '#b23a3a' },
    { tipo: 'orgânico não halogenado' as const, id: 'organico', x: 156, cor: '#e0702b' },
  ];
  const bombonas = BOMB.map((bb) => {
    const p = por(bombonaResiduo({ tipo: bb.tipo, cor: bb.cor }), [bb.x, 0, -12]);
    p.setNivel(0.1);
    return { ...bb, p, alvo: Object.keys(p.alvos)[0] };
  });
  const PIA_POS = new THREE.Vector3(102, 0, 20);
  const piaP = por(pia(CENA.pia), PIA_POS);
  const erl = (nome: string, pos: [number, number, number], nivel: number, cor: string, op: number) => {
    const e = erlenmeyer({ volume_mL: 125 });
    e.setNivel(nivel);
    e.setCor(cor, op);
    por({ grupo: e.grupo, alvos: { [nome]: e.grupo }, atualizar: e.atualizar, destruir: e.destruir }, pos);
    return e;
  };
  const resFiltrado = erl('res-filtrado', [132, 0, 26], 0.6, '#e6eef7', 0.45);
  const recr = erl('recristal', [148, 0, 26], 0.5, '#eadfb8', 0.5);
  // placa da capela (só modo livre)
  const capGrupo = new THREE.Group();
  const placaTex = canvasTex(256, 96, (ctx, w, h) => {
    ctx.fillStyle = '#2b3038';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#f2f4f7';
    ctx.font = '700 34px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('CAPELA · exaustão', w / 2, h * 0.38);
    ctx.font = '600 24px sans-serif';
    ctx.fillText('toque para ligar', w / 2, h * 0.75);
  });
  const placa = new THREE.Mesh(new THREE.PlaneGeometry(12, 4.5), new THREE.MeshBasicMaterial({ map: placaTex.tex }));
  placa.position.y = 5.6;
  const poste = new THREE.Mesh(new THREE.BoxGeometry(0.5, 5, 0.5), fosco('#2b3038', 0.5));
  poste.position.y = 2.5;
  const led = new THREE.Mesh(new THREE.SphereGeometry(0.45, 12, 8), new THREE.MeshBasicMaterial({ color: '#7a2f2f' }));
  led.position.set(4.8, 7.4, 0.2);
  capGrupo.add(poste, placa, led);
  capGrupo.position.set(68, 0, 28);
  scene.add(capGrupo);
  f.marcar(capGrupo, 'capela');

  // ---------------- quadros nas paredes (o texto inteiro abre na tela, ao tocar) ----------------
  const QX = [-118, -76, -10, 132];
  dados.quadros.itens.forEach((q, i) => {
    f.adicionarPeca(quadroNaParede({ titulo: q.titulo, texto: q.curto, largura: 34, altura: 24, posicao: [QX[i], 64], alvo: q.alvo, tipo: i % 2 ? 'branco' : 'negro' }));
  });

  // ---------------- câmera ----------------
  const mobile = () => container.clientWidth < 700;
  // 'geral' mostra a bancada toda; 'quadros' olha a parede; 'dentro' abre a estufa. O resto é focarObjeto.
  f.registrarVisao('geral', () => (mobile() ? V([-10, 90, 250], [-10, 28, -8]) : V([0, 100, 252], [0, 30, -8])));
  f.registrarVisao('quadros', () => (mobile() ? V([-20, 80, 190], [-20, 56, -40]) : V([0, 70, 190], [0, 56, -40])));
  f.registrarVisao('dentro', () => V([70, 62, 36], [70, 20, -17]));
  f.controls.maxDistance = 460; // a bancada é larga (≈ 3 m)
  f.iniciarCamera();

  // ---------------- estado local da cena ----------------
  let hLiq = 0;
  let fracPrec = 0;
  let agit = false;
  let sedim = 0;
  let fase = 0;
  let abertura = 0;
  let cheia = false;
  let restantes = 0;
  let gotaAc = 0;
  let aoDosar: (mL: number, jorro: boolean) => void = () => {};
  let localBq: LocalBequer = 'chapa';
  let localProd: LocalProduto = 'bancada';
  let tPhPisca = 0;
  let phAlvo: number | null = null;
  let phExib: number | null = null;
  let phStatus = '';
  let setpointEstufa = 105;
  let tEstufa = 25;
  let estufaLigada = false;
  let ultimoVolume = -1;
  let ultimaCor = '';
  let despejando = false;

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
  const nomesBomb = bombonas.map((x) => ({ alvo: x.alvo, id: x.id, pos: new THREE.Vector3(x.x, 0, -12) }));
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
    up(e, dist) {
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
        for (const bb of nomesBomb) {
          const dd = Math.hypot(it.obj.position.x - bb.pos.x, it.obj.position.z - bb.pos.z);
          if (dd < 15 && (!melhor || dd < melhor.d)) melhor = { id: bb.id, d: dd };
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
  f.aoQuadro((dt, t) => {
    // vazão da bureta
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
    // precipitado e barra
    fase += dt * (agit ? 3.2 : 0);
    sedim += ((agit ? 0 : 1) - sedim) * Math.min(1, dt * (agit ? 3 : 0.8));
    barra.visible = hLiq > 0.3;
    if (agit && barra.visible) barra.rotation.y += dt * 25;
    const n = geoP.drawRange.count;
    if (n > 0) {
      const topo = Math.max(0.4, hLiq - 0.35);
      for (let i = 0; i < n; i++) {
        const s = sem[i];
        const ang = s.a + fase * s.w;
        const yAg = fundoBq + 0.25 + s.h * topo + (agit ? Math.sin(t * 2 + i) * 0.12 : 0);
        const yRep = fundoBq + 0.15 + s.h * 0.22;
        posP[i * 3] = Math.cos(ang) * s.r;
        posP[i * 3 + 1] = yAg + (yRep - yAg) * sedim;
        posP[i * 3 + 2] = Math.sin(ang) * s.r;
      }
      (geoP.attributes.position as THREE.BufferAttribute).needsUpdate = true;
    }
    // visor do pHmetro (a leitura "respira" um pouco, como a real) e temperatura da estufa
    tPhPisca += dt;
    if (phAlvo === null) {
      if (phExib !== null) {
        phExib = null;
        phm.setLeitura(null, phStatus);
      }
    } else if (tPhPisca > 0.45) {
      tPhPisca = 0;
      phExib = Math.round((phAlvo + Math.sin(t * 7.3) * 0.006) * 100) / 100;
      phm.setLeitura(phExib, phStatus);
    }
    const tAlvo = estufaLigada ? setpointEstufa : 25;
    tEstufa += (tAlvo - tEstufa) * Math.min(1, dt * 0.6);
  });

  // ---------------- movimentos ----------------
  let movendo: Promise<unknown> = Promise.resolve();
  const seq = <A>(fn: () => Promise<A>) => (movendo = movendo.then(fn, fn)) as Promise<A>;
  const subir = 32;
  function irBequer(destino: LocalBequer) {
    return seq(async () => {
      if (destino === localBq) return;
      const de = bq.grupo.position.clone();
      const ate = destino === 'repouso' ? BEQUER_LOCAL.chapa.clone() : BEQUER_LOCAL[destino].clone();
      localBq = destino;
      const da = de.clone();
      // sai de baixo da ponta da bureta: desliza para a frente, sobe, anda, desce
      await T(0.35, (k) => bq.grupo.position.set(da.x, da.y, da.z + 8 * easeIO(k)));
      const d1 = bq.grupo.position.clone();
      await T(0.45, (k) => bq.grupo.position.set(d1.x, d1.y + (subir - d1.y) * easeIO(k), d1.z));
      const d2 = bq.grupo.position.clone();
      const alvoXZ = destino === 'chapa' || destino === 'repouso' ? new THREE.Vector3(ate.x, 0, ate.z + 8) : ate;
      await T(0.7, (k) => bq.grupo.position.set(d2.x + (alvoXZ.x - d2.x) * easeIO(k), subir, d2.z + (alvoXZ.z - d2.z) * easeIO(k)));
      const d3 = bq.grupo.position.clone();
      const yFim = destino === 'chapa' || destino === 'repouso' ? ate.y + 0.4 : ate.y;
      await T(0.45, (k) => bq.grupo.position.set(d3.x, d3.y + (yFim - d3.y) * easeIO(k), d3.z));
      if (destino === 'chapa' || destino === 'repouso') {
        const d4 = bq.grupo.position.clone();
        await T(0.35, (k) => bq.grupo.position.set(d4.x + (ate.x - d4.x) * easeIO(k), d4.y + (ate.y - d4.y) * easeIO(k), d4.z + (ate.z - d4.z) * easeIO(k)));
      }
    });
  }
  /** despeja a suspensão no funil: o béquer vai sobre o funil, inclina e esvazia; o sólido forma a torta. */
  function despejar(corSolido: string, solidoFinal: number) {
    return seq(async () => {
      despejando = true;
      const de = bq.grupo.position.clone();
      const volume0 = ultimoVolume;
      const xF = POS.buchner.x;
      const zF = POS.buchner.z;
      await T(0.4, (k) => bq.grupo.position.set(de.x, de.y + (subir - de.y) * easeIO(k), de.z));
      const d2 = bq.grupo.position.clone();
      const ate = new THREE.Vector3(xF - 5, 29, zF);
      await T(0.9, (k) => bq.grupo.position.set(d2.x + (ate.x - d2.x) * easeIO(k), subir + (ate.y - subir) * easeIO(k), d2.z + (ate.z - d2.z) * easeIO(k)));
      buch.setPapel('umido');
      buch.setFiltrando(true);
      buch.setVacuo(true);
      await T(2.0, (k) => {
        bq.grupo.rotation.z = -1.05 * Math.min(1, k * 2.5);
        buch.setSolido(solidoFinal * Math.min(1, k * 1.2), corSolido);
        buch.setFiltrado(0.1 + 0.55 * k, '#eef3f8');
        setNivelLiquido(Math.max(0, volume0 * (1 - Math.min(1, k * 1.15))));
      });
      buch.setFiltrando(false);
      bq.grupo.rotation.z = 0;
      const d3 = bq.grupo.position.clone();
      const volta = BEQUER_LOCAL.chapa.clone().add(new THREE.Vector3(0, 0.4, 8));
      await T(0.8, (k) => bq.grupo.position.set(d3.x + (volta.x - d3.x) * easeIO(k), d3.y + (subir - d3.y) * easeIO(k), d3.z + (volta.z - d3.z) * easeIO(k)));
      const d4 = bq.grupo.position.clone();
      await T(0.5, (k) => bq.grupo.position.set(d4.x, d4.y + (BEQUER_LOCAL.chapa.y + 0.4 - d4.y) * easeIO(k), d4.z));
      localBq = 'repouso';
      despejando = false;
    });
  }
  /** lava o sólido com água gelada (proveta sobre o funil) */
  function lavarSolido(corSolido: string, solido: number) {
    return seq(async () => {
      buch.setFiltrando(true);
      await T(1.8, (k) => {
        buch.setSolido(solido, k > 0.5 ? corSolido : '#efe9cf');
        buch.setFiltrado(0.65 + 0.2 * k, '#eef3f8');
      });
      buch.setFiltrando(false);
    });
  }
  /** passa o sólido do funil para o vidro de relógio do produto */
  function transferirSolido(po: number, cor: string) {
    return seq(async () => {
      await T(0.8, (k) => {
        buch.setSolido(0.9 * (1 - k), cor);
        vidroProd.setPo(po * k, cor);
      });
      buch.setSolido(0, cor);
      buch.setVacuo(false);
    });
  }
  function levarProduto(destino: LocalProduto) {
    return seq(async () => {
      if (destino === localProd) return;
      const g = vidroProd.grupo;
      const origem = localProd;
      localProd = destino;
      // tira da peça onde estava
      if (origem === 'estufa') {
        const o = estu.retirar();
        if (o) {
          scene.add(o);
          o.position.copy(estu.grupo.position).add(new THREE.Vector3(0, 24, 8));
        }
      }
      const de = g.position.clone();
      const alvoMundo =
        destino === 'bancada'
          ? POS.produto.clone()
          : destino === 'balanca'
            ? POS.balanca.clone().add(bal.pratoPos)
            : estu.grupo.position.clone().add(new THREE.Vector3(0, 26, 10));
      const alto = Math.max(de.y, alvoMundo.y) + 14;
      await T(0.4, (k) => g.position.set(de.x, de.y + (alto - de.y) * easeIO(k), de.z));
      await T(0.8, (k) => g.position.set(de.x + (alvoMundo.x - de.x) * easeIO(k), alto, de.z + (alvoMundo.z - de.z) * easeIO(k)));
      await T(0.4, (k) => g.position.set(alvoMundo.x, alto + (alvoMundo.y - alto) * easeIO(k), alvoMundo.z));
      if (destino === 'estufa') {
        scene.remove(g);
        estu.colocar(g, 0);
      }
    });
  }
  function secarNaEstufa() {
    return seq(async () => {
      estufaLigada = true;
      estu.setLigada(true);
      estu.setTemperatura(setpointEstufa);
      await T(2.4, () => estu.setTemperatura(Math.round(tEstufa)));
      estu.setTemperatura(setpointEstufa);
    });
  }

  // ---------------- nível do líquido (béquer) ----------------
  function setNivelLiquido(V_mL: number, vol0?: number) {
    void vol0;
    ultimoVolume = V_mL;
    const h = alturaNoBequer(V_mL, rIn);
    const fr = Math.min(1, h / utilBq);
    bq.setNivel(V_mL <= 0.05 ? 0 : fr);
    hLiq = V_mL <= 0.05 ? 0 : fr * utilBq;
    bur.setAlturaQueda(bq.grupo.position.y + fundoBq + hLiq + 0.05);
  }

  // ---------------- aplicar o estado do motor ----------------
  function aplicar(e: EstadoCena) {
    frSal.setNivel(e.frascos.sal);
    frHacac.setNivel(e.frascos.hacac);
    frNh3.setNivel(e.frascos.nh3);
    frClf.setNivel(e.frascos.clf);
    // balança
    bal.setMassa(e.balanca.leitura);
    bal.setPorta(e.balanca.porta);
    vidroSal.grupo.visible = e.balanca.vidroSal;
    vidroSal.setPo(Math.min(1, e.balanca.salNoVidro / 4), '#fbfbf8');
    setRot(rotBal, e.balanca.leitura === null ? '' : `m = <b>${fmt(e.balanca.leitura, 4)} g</b>`);
    // proveta
    prov.setNivel(e.proveta_mL / 50);
    setRot(rotProv, `água <b>${fmt(e.proveta_mL, 0)} mL</b>`);
    // béquer
    const cor = corDoLiquido(e.bequer.fracao);
    const chave = `${cor.hex}${cor.opacidade.toFixed(2)}`;
    if (chave !== ultimaCor) {
      ultimaCor = chave;
      bq.setCor(cor.hex, cor.opacidade);
    }
    if (Math.abs(e.bequer.volume_mL - ultimoVolume) > 1e-3 && !despejando) setNivelLiquido(e.bequer.volume_mL);
    fracPrec = e.bequer.fracao;
    geoP.setDrawRange(0, particulasPrecipitado(fracPrec, NP));
    agit = e.bequer.agitando;
    monte.visible = e.bequer.po > 0 && e.bequer.volume_mL <= 0.05;
    if (monte.visible) {
      const s = 0.5 + 0.9 * Math.min(1, e.bequer.po / 4);
      monte.scale.set(s, s * 0.45, s);
    }
    // chapa
    chapa.setLigada(e.chapa.ligada);
    chapa.setAgitacao(e.chapa.rpm);
    // bureta
    cheia = e.bureta.cheia;
    restantes = e.bureta.restantes_mL;
    bur.setVolume(e.bureta.cheia ? e.bureta.restantes_mL : 0);
    abertura = e.bureta.abertura;
    setRot(rotBur, e.bureta.cheia ? `V = <b>${fmt(25 - e.bureta.restantes_mL, 2)} mL</b>` : '');
    // pHmetro
    phm.setImerso(e.ph.imerso);
    phAlvo = e.ph.valor;
    phStatus = e.ph.status;
    if (e.ph.valor === null) phm.setLeitura(null, e.ph.status);
    setRot(rotPh, e.ph.valor === null ? '' : `pH = <b>${fmt(e.ph.valor, 2)}</b>`);
    setRot(rotBq, e.bequer.volume_mL > 0.05 ? `béquer: <b>${fmt(e.bequer.volume_mL, 1)} mL</b>${e.ph.valor !== null && e.ph.imerso ? ` · pH <b>${fmt(e.ph.valor, 2)}</b>` : ''}` : '');
    // Büchner
    buch.setVacuo(e.buchner.vacuo);
    if (!e.buchner.vacuo) buch.setFiltrando(false);
    // estufa
    estufaLigada = e.estufa.ligada;
    setpointEstufa = e.estufa.setpoint;
    estu.setLigada(e.estufa.ligada);
    estu.setTemperatura(e.estufa.ligada ? Math.round(tEstufa) : e.estufa.setpoint);
    estu.setPorDentro(e.estufa.porDentro);
    setRot(rotEstu, e.estufa.ligada ? `T = <b>${fmt(Math.round(tEstufa), 0)} °C</b>` : `estufa: ${fmt(e.estufa.setpoint, 0)} °C`);
    // produto
    vidroProd.setPo(e.produto.po, e.produto.cor);
    setRot(rotProd, e.produto.po > 0 ? 'produto' : '');
    // resíduos
    frClf.grupo.visible = !e.residuos.clfDescartado;
    resFiltrado.grupo.visible = e.residuos.filtrado;
    recr.grupo.visible = e.residuos.livre && e.residuos.recristal;
    capGrupo.visible = e.residuos.livre;
    (led.material as THREE.MeshBasicMaterial).color.set(e.residuos.capela ? '#3fd16a' : '#7a2f2f');
    bombonas.forEach((bb) => bb.p.setNivel(e.niveisBombonas[bb.id] ?? 0.1));
  }
  
  // ---------------- painel de detalhes ----------------
  return {
    aplicar,
    ancoraLupa,
    pecasBureta: bur.geometria,
    aoTocar: (cb: (alvo: string) => void) => f.aoTocar(cb),
    aoDosar(cb: (mL: number, jorro: boolean) => void) {
      aoDosar = cb;
    },
    aoGirarTorneira(cb: (a: number) => void) {
      aoGirarTorneira = cb;
    },
    aoSoltarResiduo(cb: (item: string, destino: string) => void) {
      aoSoltar = cb;
    },
    definirArrastaveis(ids: string[]) {
      arrastaveis.clear();
      ids.forEach((i) => arrastaveis.add(i));
    },
    destacar: (n: string | null) => f.destacar(n),
    focar: (n: string, dur?: number) => f.focar(n, dur),
    /**
     * Enquadra o objeto `n`. Antes, devolve a câmera ao lado de FRENTE da bancada (a direção atual é mantida
     * por focarObjeto, e as órbitas de oclusão anteriores se acumulariam e deixariam a vista de lado).
     */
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
        // empurra o objeto para um canto do quadro (esquerda ou alto) para sobrar lugar para a janela de ações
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
    /** só os rótulos pedidos aparecem (ids: bal, prov, bq, bur, ph, prod, estu); null = todos */
    mostrarRotulos(ids: string[] | null) {
      relevantes = ids ? new Set(ids) : null;
      for (const el of nomeRot.keys()) aplicarRot(el);
    },
    mostrarLupa(on: boolean) {
      objLupa.visible = on;
    },
    setRaioX(on: boolean) {
      estu.setPorDentro(on);
      estu.setPorta(on);
    },
    setPortaEstufa: (on: boolean) => estu.setPorta(on),
    setPortaBalanca: (on: boolean) => bal.setPorta(on),
    setGelo: (g: number) => gelo.setGelo(g),
    /** o béquer volta ao topo da chapa/sai dela; devolve quando termina */
    irBequer,
    despejar,
    lavarSolido,
    transferirSolido,
    levarProduto,
    secarNaEstufa,
    get localBequer() {
      return localBq;
    },
    get localProduto() {
      return localProd;
    },
    /** gota de amônia avulsa (botão "1 gota") */
    gota: () => bur.gota(),
    tempoEstufa: () => tEstufa,
    destruir() {
      f.destruir();
    },
  };
}

export type CenaAlAcac = ReturnType<typeof criarCenaAlAcac>;
void fosco;
