// ============================================================
// cenaCondutividade.ts — a BANCADA 3D de precipitação e condutividade. Só desenha e anima; a química é do motor
// (src/lab/motor/precipitacao-condutividade.svelte.ts). Bureta e chapa na montagem da titulação; peça nova: condutivimetro.ts.
// Unidade: cm. Tampo em y = 0.
// ============================================================
import * as THREE from 'three';
import { fosco } from './base';
import { V } from './fabrica';
import { fmt } from '../formato';
import { criarBancadaComum, gestoTorneira } from './bancadaComum';
import { bequer } from './vidraria';
import { chapaAgitadora } from './chapa';
import { suporteComBureta } from './bureta';
import { condutivimetro } from './condutivimetro';
import { estanteTubos } from './pecasAas';
import { quadroNaParede } from './quadroParede';
import { alturaNoBequer, fluxoBureta, particulasPrecipitado } from './titulacaoLogica';
import b from '../../data/lab/pecas-chapa-bureta.json';
import dados from '../../data/lab/precipitacao-condutividade.json';

const SIM = dados.simulacao;
const CENA = dados.cena;
const PLACA_Y = 9.7; // topo da placa da chapa
const XB = -30;
const ZB = -10;
const X_ESTANTE = 53;

export interface EstadoCena {
  niveis: { base: number; acido: number; kcl: number };
  /** resultado de cada mistura já feita, na ordem */
  misturas: ('turvo' | 'limpido')[];
  volume_mL: number;
  /** fração do bário já como BaSO4 (0 a 1) */
  solido: number;
  agitando: boolean;
  bureta: { restantes_mL: number; abertura: number; cheia: boolean };
  aparelho: { texto: string; status: string; imersa: boolean; brilho: number; rotulo: string };
  niveisBombonas: Record<string, number>;
}

export function criarCenaCondutividade(container: HTMLElement) {
  const comum = criarBancadaComum(container, { tampo: { largura: 256, centroX: 24, centroZ: -7 } });
  const { f, mobile, por, reg, setRot, residuos } = comum;
  const { rotulo, scene } = f;

  // ---------------- frascos ----------------
  const seg = dados.reagentes_seguranca.lista;
  const fr = {
    base: comum.frasco('frasco-base', seg[0], -82, 'líquido', '#eaf2ff'),
    acido: comum.frasco('frasco-acido', seg[1], -69, 'líquido', '#f2f4ee'),
    kcl: comum.frasco('frasco-kcl', seg[2], -56, 'líquido', '#eef3f8'),
  };

  // ---------------- chapa, béquer, bureta, condutivímetro ----------------
  const chapa = por(chapaAgitadora(b.chapa as any), [XB + 1.5, 0, ZB + 4]);
  chapa.setTemperatura(25);
  chapa.setLigada(false);
  chapa.setAgitacao(0);
  const dBq = CENA.bequer_250mL;
  const bq = bequer(dBq);
  bq.grupo.position.set(XB + 1.5, PLACA_Y, ZB + 0.2);
  scene.add(bq.grupo);
  f.marcar(bq.grupo, 'bequer');
  const parede = dBq.parede_min_mm / 10;
  const rIn = dBq.diametro_mm / 20 - parede;
  const fundo = parede * 1.5;
  const util = dBq.altura_max_mm / 10 - fundo - 0.4;
  const barra = new THREE.Mesh(new THREE.CapsuleGeometry(0.22, 1.7, 4, 10).rotateZ(Math.PI / 2), fosco('#f4f4f2', 0.4));
  barra.position.y = fundo + 0.28;
  bq.grupo.add(barra);
  const rotBq = reg('bq', rotulo(bq.grupo, new THREE.Vector3(0, 12, 0), 'cima'));
  // precipitado: grãos que giram com a agitação e assentam sem ela
  const NP = 260;
  const pos = new Float32Array(NP * 3);
  const graos = Array.from({ length: NP }, (_, i) => {
    const h = (n: number) => ((Math.sin(i * 12.9898 + n * 78.233) * 43758.5453) % 1 + 1) % 1;
    return { a: h(1) * Math.PI * 2, r: Math.sqrt(h(2)) * (rIn - 0.3), h: h(3), w: 0.6 + h(4), y: 0 };
  });
  const geoP = new THREE.BufferGeometry();
  geoP.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geoP.setDrawRange(0, 0);
  const nuvem = new THREE.Points(geoP, new THREE.PointsMaterial({ color: '#ffffff', size: 0.26, transparent: true, opacity: 0.95, depthWrite: false }));
  nuvem.renderOrder = 4;
  nuvem.frustumCulled = false;
  nuvem.raycast = () => {};
  bq.grupo.add(nuvem);

  const bur = por(suporteComBureta({ volume_mL: 25, altura_ponta_ao_tampo_cm: CENA.bureta.altura_ponta_ao_tampo_cm }), [XB, 0, ZB]);
  // a base do suporte atrapalharia a chapa: encolhe e vai para trás da haste
  const sup = bur.alvos.suporte as THREE.Group;
  sup.children.forEach((o) => { if (o.position.y < 0 && o.position.z === 6) o.visible = false; });
  sup.children[0].position.z = -13;
  sup.children[0].scale.set(0.8, 1, 0.32);
  const rotBur = reg('bur', rotulo(bur.grupo, new THREE.Vector3(2.4, bur.geometria.yTorneira - 2.5, 0), 'cima'));
  f.raioFixo.add('chapa-temp').add('chapa-agit').add('chapa-liga').add('torneira');

  const cond = por(condutivimetro(CENA.condutivimetro as any, PLACA_Y + 0.75), [XB + 3.2, 0, ZB + 0.2]);
  const rotK = reg('k', rotulo(cond.grupo, new THREE.Vector3(cond.corpoPos.x, 11.5, cond.corpoPos.z), 'cima'));

  // ---------------- estante: cinco soluções e, ao lado, as misturas ----------------
  const est = estanteTubos(dados.solucoes.itens.map((s) => s.formula));
  const mis = estanteTubos(['1', '2', '3']);
  dados.solucoes.itens.forEach((_, i) => est.setTubo(i, '#dbe8f5', 0.4));
  mis.grupo.position.x = 19.5;
  est.grupo.add(mis.grupo);
  est.alvos = { estante: est.grupo };
  por(est, [X_ESTANTE - 10, 0, 2]);

  // ---------------- resíduos ----------------
  let abertura = 0;
  let aoGirarTorneira: (a: number) => void = () => {};
  const res = residuos({
    bombonas: [
      { tipo: 'metais pesados', id: 'metais', x: 86, cor: '#7a5bb0' },
      { tipo: 'ácidos/bases aquosos', id: 'aquoso', x: 103, cor: '#2f7bbf' },
    ],
    pia: { dados: CENA.pia, pos: new THREE.Vector3(128, 0, 14) },
    gestos: { torneira: gestoTorneira(() => abertura, (a) => aoGirarTorneira(a)) },
  });

  // ---------------- quadros e câmera ----------------
  const QX = [-72, 2, 42, 82];
  dados.quadros.itens.forEach((q, i) => {
    f.adicionarPeca(quadroNaParede({ titulo: q.titulo, texto: q.curto, largura: 34, altura: 24, posicao: [QX[i], 64], alvo: q.alvo, tipo: i % 2 ? 'branco' : 'negro' }));
  });
  f.registrarVisao('geral', () => (mobile() ? V([-8, 80, 190], [-8, 30, -8]) : V([14, 84, 196], [14, 32, -8])));
  f.registrarVisao('quadros', () => (mobile() ? V([5, 80, 190], [5, 58, -40]) : V([5, 70, 170], [5, 58, -40])));
  f.controls.maxDistance = 400;
  f.iniciarCamera();

  // ---------------- laço por quadro ----------------
  let est0: EstadoCena | null = null;
  let aoDosar: (mL: number, jorro: boolean) => void = () => {};
  let gotaAc = 0;
  let Vv = 0;
  let hLiq = 0;
  let brilho = 0;
  let suspenso = 1; // 1 = grãos espalhados, 0 = assentados
  f.aoQuadro((dt) => {
    const e = est0;
    if (!e) return;
    const fl = fluxoBureta(abertura, SIM.jorro_acima_de_abertura, SIM.volume_gota_mL);
    if (e.bureta.cheia && e.bureta.restantes_mL > 0.001 && fl.mLporSeg > 0) {
      gotaAc += dt * fl.gotasPorSeg;
      while (gotaAc >= 1) { gotaAc -= 1; bur.gota(); }
      aoDosar(Math.min(e.bureta.restantes_mL, fl.mLporSeg * Math.min(dt, 0.1)), fl.jorro);
    }
    if (e.agitando) barra.rotation.y += dt * 25;
    if (Math.abs(Vv - e.volume_mL) > 0.02) {
      Vv += (e.volume_mL - Vv) * Math.min(1, dt * 5);
      if (Math.abs(Vv - e.volume_mL) <= 0.02) Vv = e.volume_mL;
      hLiq = Vv <= 0.05 ? 0 : Math.min(util, alturaNoBequer(Vv, rIn));
      bq.setNivel(hLiq / util);
      bur.setAlturaQueda(PLACA_Y + fundo + hLiq + 0.05);
    }
    if (Math.abs(brilho - e.aparelho.brilho) > 0.002) {
      brilho += (e.aparelho.brilho - brilho) * Math.min(1, dt * 6);
      cond.setLampada(brilho < 0.004 ? 0 : brilho);
    }
    const n = hLiq > 0 ? particulasPrecipitado(e.solido, NP) : 0;
    geoP.setDrawRange(0, n);
    if (n) {
      suspenso += ((e.agitando ? 1 : 0) - suspenso) * Math.min(1, dt * (e.agitando ? 2 : 0.35));
      for (let i = 0; i < n; i++) {
        const g = graos[i];
        if (e.agitando) g.a += dt * 3 * g.w;
        const y = fundo + 0.08 + g.h * (0.25 + suspenso * Math.max(0, hLiq - 0.4));
        pos.set([Math.cos(g.a) * g.r, y, Math.sin(g.a) * g.r], i * 3);
      }
      geoP.attributes.position.needsUpdate = true;
    }
  });

  const limpido = new THREE.Color('#d6e6f6');
  const leitoso = new THREE.Color('#fbfbf7');
  const cor = new THREE.Color();
  function aplicar(e: EstadoCena) {
    est0 = e;
    for (const k of Object.keys(fr) as (keyof typeof fr)[]) fr[k].setNivel(e.niveis[k]);
    for (let i = 0; i < 3; i++) {
      const m = e.misturas[e.misturas.length > 3 ? e.misturas.length - 3 + i : i];
      mis.setTubo(i, m ? (m === 'turvo' ? '#fafaf6' : '#dbe8f5') : null, m === 'turvo' ? 0.96 : 0.4);
    }
    // a suspensão fica leitosa logo nos primeiros mililitros
    const t = Math.min(1, e.solido) ** 0.5;
    bq.setCor(`#${cor.lerpColors(limpido, leitoso, t).getHexString()}`, 0.42 + 0.42 * t);
    barra.visible = e.volume_mL > 0.3;
    chapa.setLigada(e.agitando);
    chapa.setAgitacao(e.agitando ? 400 : 0);
    abertura = e.bureta.abertura;
    bur.setTorneira(abertura);
    bur.setVolume(e.bureta.cheia ? e.bureta.restantes_mL : 0);
    setRot(rotBur, e.bureta.cheia ? `H₂SO₄ gasto: <b>${fmt(SIM.volume_bureta_mL - e.bureta.restantes_mL, 2)} mL</b>` : '');
    setRot(rotBq, e.volume_mL > 0.05 ? `béquer: <b>${fmt(e.volume_mL, 1)} mL</b>` : '');
    cond.setImersa(e.aparelho.imersa);
    cond.setLeitura(e.aparelho.texto, e.aparelho.status);
    setRot(rotK, e.aparelho.rotulo ? `κ = <b>${e.aparelho.rotulo}</b>` : '');
    res.setNiveis(e.niveisBombonas);
  }

  return {
    ...comum.api,
    aplicar,
    aoDosar(cb: (mL: number, jorro: boolean) => void) { aoDosar = cb; },
    aoGirarTorneira(cb: (a: number) => void) { aoGirarTorneira = cb; },
    gota: () => bur.gota(),
  };
}
export type CenaCondutividade = ReturnType<typeof criarCenaCondutividade>;
