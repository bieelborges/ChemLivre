// ============================================================
// cenaCicloCobre.ts — a BANCADA 3D do ciclo do cobre. Só desenha e anima; a química é do motor
// (src/lab/motor/ciclo-do-cobre.svelte.ts). Peças novas: pecasCicloCobre.ts.
// Unidade: cm. Tampo em y = 0.
// ============================================================
import * as THREE from 'three';
import { easeIO, liquidoMat } from './base';
import { V } from './fabrica';
import { fmt } from '../formato';
import { criarBancadaComum, gestoPassos, type GestoDeObjeto } from './bancadaComum';
import { balancaAnalitica } from './balanca';
import { vidroDeRelogio } from './frascoReagente';
import { capela } from './capela';
import { chapaAgitadora } from './chapa';
import { chaleira } from './funilPregueado';
import { bequer } from './vidraria';
import { flocos } from './pecasCaseina';
import { bolhasH2, fioDeCobre, nuvemNO2 } from './pecasCicloCobre';
import { quadroNaParede } from './quadroParede';
import a from '../../data/lab/pecas-balanca-frascos.json';
import b from '../../data/lab/pecas-chapa-bureta.json';
import dados from '../../data/lab/ciclo-do-cobre.json';
import type { Aparencia } from '../modelos/ciclo-cobre';

const CENA = dados.cena, SEG = dados.reagentes_seguranca.lista, COBRE = '#a5482a';
const POS = { balanca: new THREE.Vector3(-108, 0, -8), capela: new THREE.Vector3(-40, 0, -8), chapa: new THREE.Vector3(-34, 0, -4), coletor: new THREE.Vector3(-8, 0, 2), chaleira: new THREE.Vector3(48, 0, -8), produto: new THREE.Vector3(20, 0, 14) };
const A_CHAPA = new THREE.Vector3(POS.chapa.x, 9.75, POS.chapa.z - 3.8), A_VERTE = new THREE.Vector3(-19, 14, 1);

export interface EstadoCena {
  temFio: boolean; fio: number; V: number; visual: Aparencia; susp: number; restante: number;
  no2: number; h2: number; tilt: number; vertendo: boolean;
  T: number; aquecendo: boolean; agitando: boolean;
  coletor: number; seco: boolean; massa: number | null; produto: number; vazio: boolean;
  resLiquidos: boolean; resCobre: boolean;
  rotB: string; niveisBombonas: Record<string, number>;
}
export type Frasco = 'hno3' | 'hcl' | 'zn' | 'naoh' | 'h2so4';

export function criarCenaCicloCobre(container: HTMLElement) {
  const comum = criarBancadaComum(container, { tampo: { largura: 300, centroX: 18, centroZ: -7 } });
  const { f, T, mobile, por, reg, setRot, residuos } = comum;

  // ---------------- balança, capela e frascos ----------------
  const bal = por(balancaAnalitica(a.balanca as any), POS.balanca);
  const prato = POS.balanca.clone().add(bal.pratoPos);
  const rotBal = reg('balanca', f.rotulo(bal.grupo, new THREE.Vector3(0, 35, 0), 'cima'));
  const vProd = por(vidroDeRelogio(a.vidro_de_relogio), prato, { 'vidro-relogio': 'produto' });
  por(capela(CENA.capela), POS.capela);
  const fr: Record<Frasco, THREE.Object3D> = {
    hno3: comum.frasco('frasco-hno3', SEG[0], -78, 'líquido', '#f2efd8', -12).grupo,
    hcl: comum.frasco('frasco-hcl', SEG[1], -67, 'líquido', '#f4f4ea', -12).grupo,
    zn: comum.frasco('frasco-zn', SEG[4], -56, 'sólido', '#8f979f', -12).grupo,
    naoh: comum.frasco('frasco-naoh', SEG[2], 18, 'líquido', '#eaf2ff', -8).grupo,
    h2so4: comum.frasco('frasco-h2so4', SEG[3], 30, 'líquido', '#eef3f8', -8).grupo,
  };

  // ---------------- chapa, béquer e coletor ----------------
  const chapa = por(chapaAgitadora(b.chapa as any), POS.chapa);
  const bq = bequer(CENA.bequer);
  por({ grupo: bq.grupo, alvos: { bequer: bq.grupo } } as any, A_CHAPA);
  const par = CENA.bequer.parede_min_mm / 10, rIn = CENA.bequer.diametro_mm / 20 - par, fundo = par * 1.5, Hb = CENA.bequer.altura_max_mm / 10, util = Hb - fundo - 0.4;
  const altura = (mL: number) => Math.min(util, mL / (Math.PI * rIn * rIn));
  const flo = flocos(rIn, fundo, '#6fb7e6', 0.16), fio = fioDeCobre(), no2 = nuvemNO2(rIn), h2 = bolhasH2(rIn);
  no2.grupo.position.y = fundo; h2.grupo.position.y = fundo;
  bq.grupo.add(flo.grupo, no2.grupo, h2.grupo);
  f.scene.add(fio.grupo);
  const rotB = reg('bequer', f.rotulo(bq.grupo, new THREE.Vector3(0, 13, 0), 'cima'));
  const col = bequer(CENA.coletor);
  por({ grupo: col.grupo, alvos: { 'res-liquidos': col.grupo } } as any, POS.coletor);
  col.setCor('#b9d3df', 0.6);
  const jato = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.14, 1, 12).translate(0, -0.5, 0), liquidoMat('#c7dce6', 0.8));
  jato.visible = false;
  f.scene.add(jato);
  const chal = por(chaleira(CENA.chaleira), POS.chaleira);
  // banho quente: béquer largo com água em volta, só na secagem
  const banho = bequer({ diametro_mm: 110, altura_max_mm: 70, parede_min_mm: 1.4 });
  banho.setCor('#a9cfe6', 0.55); banho.setNivel(0.6);
  banho.grupo.position.copy(A_CHAPA);
  f.scene.add(banho.grupo);

  // ---------------- gestos e resíduos ----------------
  let aoInclinar: (t: number) => boolean = () => false, aoT: (d: number) => void = () => {};
  let ocupado = false, soltou = false, xIni = 0;
  const gestos: Record<string, GestoDeObjeto> = {
    bequer: {
      down: (e) => { xIni = e.clientX; soltou = false; },
      move(e) { if (soltou || ocupado) return; const t = Math.max(0, e.clientX - xIni - 8) / 170; if (t > 0 && !aoInclinar(Math.min(1, t))) soltou = true; },
      up: () => { if (!soltou) aoInclinar(0); },
    },
    'chapa-temp': gestoPassos((d) => aoT(d)),
  };
  const res = residuos({
    bombonas: [{ tipo: 'metais pesados', id: 'metais', x: 78, cor: '#b3402e' }, { tipo: 'sólidos contaminados', id: 'solidos', x: 97, cor: '#6b6f78' }],
    pia: { dados: CENA.pia, pos: new THREE.Vector3(128, 0, 12) }, alcance: 24, gestos,
  });
  const vRes = por(vidroDeRelogio(a.vidro_de_relogio), POS.produto, { 'vidro-relogio': 'res-cobre' });
  vRes.setPo(0.45, COBRE);

  // ---------------- quadros e câmera ----------------
  dados.quadros.itens.forEach((q, i) => {
    f.adicionarPeca(quadroNaParede({ titulo: q.titulo, texto: q.curto, largura: 34, altura: 24, posicao: [-58 + i * 45, 80], alvo: q.alvo, tipo: i % 2 ? 'branco' : 'negro' }));
  });
  f.registrarVisao('geral', () => (mobile() ? V([-12, 86, 200], [-12, 28, -8]) : V([14, 94, 222], [14, 36, -8])));
  f.registrarVisao('quadros', () => (mobile() ? V([10, 92, 200], [10, 74, -40]) : V([10, 82, 175], [10, 74, -40])));
  f.registrarVisao('chapa', () => (mobile() ? V([-30, 38, 74], [-30, 16, -4]) : V([-34, 33, 54], [-34, 15.5, -4])));
  f.registrarVisao('verter', () => (mobile() ? V([-20, 36, 72], [-20, 15, 0]) : V([-26, 32, 54], [-26, 14.5, 0])));
  f.registrarVisao('balanca', () => (mobile() ? V([-90, 40, 84], [-90, 16, -6]) : V([-84, 36, 74], [-84, 17, -6])));
  f.registrarVisao('fim', () => (mobile() ? V([40, 46, 100], [40, 14, 0]) : V([42, 50, 108], [42, 16, 0])));
  f.controls.maxDistance = 420;
  f.iniciarCamera();

  // ---------------- a cada quadro ----------------
  let est: EstadoCena | null = null, k = 0, inc = 0, aoTempo: (dt: number) => void = () => {};
  const liq = new THREE.Color(), sol = new THREE.Color(), boca = new THREE.Vector3();
  f.aoQuadro((dt) => {
    aoTempo(Math.min(dt, 0.1));
    flo.atualizar?.(dt); no2.atualizar?.(dt); h2.atualizar?.(dt);
    if (!est || ocupado) return;
    // o béquer sai da chapa quando inclina e volta quando endireita
    const alvoK = est.tilt > 0 ? 1 : 0;
    k += Math.sign(alvoK - k) * Math.min(dt * 2.6, Math.abs(alvoK - k));
    inc += (est.tilt - inc) * Math.min(1, dt * 9);
    const e = easeIO(k);
    bq.grupo.position.lerpVectors(A_CHAPA, A_VERTE, e);
    bq.grupo.position.y += Math.sin(Math.PI * k) * 3;
    bq.grupo.rotation.z = -1.35 * inc * e;
    jato.visible = est.vertendo && k > 0.9;
    if (jato.visible) {
      const r = bq.grupo.rotation.z;
      boca.set(rIn * Math.cos(r) - Hb * Math.sin(r), rIn * Math.sin(r) + Hb * Math.cos(r), 0).add(bq.grupo.position);
      jato.position.copy(boca);
      jato.scale.set(0.6 + 1.6 * est.tilt, Math.max(1, boca.y - 1 - est.coletor * 9), 0.6 + 1.6 * est.tilt);
    }
  });

  const noBequer = () => { fio.grupo.position.copy(A_CHAPA).setY(A_CHAPA.y + fundo); fio.grupo.visible = !!est?.temFio; };
  function aplicar(e: EstadoCena) {
    est = e;
    chapa.setLigada(e.aquecendo || e.agitando);
    chapa.setTemperatura(e.aquecendo ? 120 : Math.round(e.T));
    chapa.setAgitacao(e.agitando ? 300 : 0);
    const h = altura(e.V), q = e.visual;
    // sólido suspenso turva o líquido com a própria cor
    const turvo = Math.min(1, q.quanto) * e.susp * 0.75;
    liq.set(q.liq).lerp(sol.set(q.solido), turvo);
    if (e.V > 0.5) { bq.setNivel(h / util); bq.setCor(`#${liq.getHexString()}`, Math.min(0.97, q.op + 0.45 * turvo)); } else bq.setNivel(0);
    flo.setCor(q.solido);
    flo.set(e.vazio ? 0 : q.quanto * (0.35 + 0.65 * e.restante), Math.max(0.9, h), e.agitando || e.susp > 0.35);
    no2.setForca(e.no2);
    h2.set(e.h2, Math.max(0.6, h - 0.3));
    fio.setResto(e.fio);
    if (!ocupado) {
      noBequer();
      vProd.grupo.position.copy(prato);
      vProd.setPo(e.produto, COBRE);
      bal.setPorta(false);
      bal.setMassa(e.massa);
    }
    col.setNivel(e.coletor);
    col.grupo.visible = !e.resLiquidos ? e.niveisBombonas.metais < 0.2 : true;
    banho.grupo.visible = false;
    vRes.grupo.visible = e.resCobre;
    setRot(rotBal, e.massa === null ? '' : `m = <b>${fmt(e.massa, 4)} g</b>`);
    setRot(rotB, e.rotB);
    res.setNiveis(e.niveisBombonas);
  }
  const animar = async (fn: () => Promise<void>, fim: () => void = () => {}) => { ocupado = true; jato.visible = false; try { await fn(); } finally { ocupado = false; fim(); if (est) aplicar(est); } };

  return {
    ...comum.api,
    aplicar,
    /** o fio aparece no prato, a massa é lida e ele vai para o béquer */
    pesarFio: (g: number) => animar(async () => {
      bal.setPorta(true);
      fio.setResto(1); fio.grupo.visible = true;
      const cima = prato.clone().setY(prato.y + 0.4);
      await T(0.6, (u) => fio.grupo.position.copy(cima).setX(cima.x + 14 * (1 - easeIO(u))));
      bal.setMassa(g); setRot(rotBal, `m = <b>${fmt(g, 4)} g</b>`);
      await T(1.1, () => {});
      const ate = A_CHAPA.clone().setY(A_CHAPA.y + fundo);
      await T(1.1, (u) => { fio.grupo.position.lerpVectors(cima, ate, easeIO(u)); fio.grupo.position.y += Math.sin(Math.PI * u) * 24; });
    }),
    /** um frasco vai até o béquer, inclina e volta */
    juntar: (qual: Frasco) => animar(async () => {
      const g = fr[qual], de = g.position.clone(), alto = A_CHAPA.clone().add(new THREE.Vector3(-9.5, Hb + 2, 0));
      await T(0.7, (u) => { g.position.lerpVectors(de, alto, easeIO(u)); g.position.y += Math.sin(u * Math.PI) * 8; g.rotation.z = -1.35 * easeIO(Math.max(0, u * 2 - 1)); });
      await T(0.5, () => {});
      await T(0.7, (u) => { g.position.lerpVectors(alto, de, easeIO(u)); g.position.y += Math.sin(u * Math.PI) * 8; g.rotation.z = -1.35 * (1 - easeIO(Math.min(1, u * 2))); });
      g.position.copy(de); g.rotation.z = 0;
    }),
    /** água quente da chaleira */
    agua: (de: number, ate: number) => animar(async () => {
      const g = chal.grupo, casa = POS.chaleira.clone(), alvo = A_CHAPA.clone().setY(A_CHAPA.y + Hb), v = new THREE.Vector3();
      const por1 = (u: number) => { const ang = 0.75 * u; g.rotation.set(0, Math.PI * u, 0); g.rotation.z = -ang; v.set(alvo.x + chal.bico.x + 1.5, alvo.y + 4 - chal.bico.y * 0.6, alvo.z); g.position.lerpVectors(casa, v, u); g.position.y += Math.sin(Math.PI * u) * 10; };
      await T(0.8, (u) => por1(easeIO(u)));
      jato.position.copy(alvo).setY(alvo.y + 3); jato.scale.set(1, 8, 1); jato.visible = true;
      await T(0.9, (u) => bq.setNivel(altura(de + (ate - de) * u) / util));
      jato.visible = false;
      await T(0.7, (u) => por1(1 - easeIO(u)));
      g.position.copy(casa); g.rotation.set(0, 0, 0);
    }),
    secar: () => animar(async () => {
      banho.grupo.visible = true;
      chapa.setLigada(true); chapa.setTemperatura(95);
      await T(2, (u) => { bq.setNivel(altura(5 * (1 - u)) / util); });
      banho.grupo.visible = false;
    }),
    pesar: (g: number, po: number) => animar(async () => {
      bal.setPorta(true);
      bal.setMassa(0); vProd.setPo(0, COBRE);
      const g0 = bq.grupo, casa = A_CHAPA.clone(), perto = new THREE.Vector3(prato.x + 12, prato.y + 8, prato.z);
      await T(1, (u) => { g0.position.lerpVectors(casa, perto, easeIO(u)); g0.position.y += Math.sin(Math.PI * u) * 16; });
      await T(0.7, (u) => { g0.rotation.z = 1.5 * easeIO(u); vProd.setPo(po * u, COBRE); });
      flo.set(0, 1, false);
      bal.setMassa(g);
      await T(0.9, (u) => { g0.rotation.z = 1.5 * (1 - easeIO(Math.min(1, u * 2))); g0.position.lerpVectors(perto, casa, easeIO(u)); g0.position.y += Math.sin(Math.PI * u) * 16; });
    }, () => { bq.grupo.rotation.z = 0; }),
    arrumar() { if (!ocupado && est && est.tilt === 0) { k = 0; inc = 0; } },
    aoInclinar(cb: typeof aoInclinar) { aoInclinar = cb; },
    aoT(cb: typeof aoT) { aoT = cb; },
    aoTempo(cb: (dt: number) => void) { aoTempo = cb; },
  };
}
export type CenaCicloCobre = ReturnType<typeof criarCenaCicloCobre>;
