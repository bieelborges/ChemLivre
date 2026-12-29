// ============================================================
// cenaGas.ts — a BANCADA 3D do volume molar do hidrogênio. Só desenha e anima; a física é do motor
// (src/lab/motor/volume-molar-gas.svelte.ts). Peças novas: pecasGas.ts. Unidade: cm. Tampo em y = 0.
// ============================================================
import * as THREE from 'three';
import { easeIO } from './base';
import { V } from './fabrica';
import { fmt } from '../formato';
import { balancaAnalitica } from './balanca';
import { criarBancadaComum, type GestoDeObjeto } from './bancadaComum';
import { suporteGarra } from './pecasFischer';
import { ACIDO, AGUA, L_TUBO, estacaoTP, eudiometro, placaDaFita, provetaAlta } from './pecasGas';
import { quadroNaParede } from './quadroParede';
import { bequer } from './vidraria';
import a from '../../data/lab/pecas-balanca-frascos.json';
import dados from '../../data/lab/volume-molar-gas.json';

const CENA = dados.cena, SEG = dados.reagentes_seguranca.lista, SIM = dados.simulacao;
const Y_BQ = 8, Y_PROV = 28;
const POS = { balanca: new THREE.Vector3(-24, 0, -6), placa: new THREE.Vector3(2, 0, 13), tubo: new THREE.Vector3(26, 0, 0), proveta: new THREE.Vector3(50, 0, 0) };
const EM_PE = POS.tubo.clone().setY(14), NO_BQ = POS.tubo.clone().setY(Y_BQ + 22);
export interface EstadoCena {
  comp: number; lixada: boolean; fitaNaPlaca: boolean; massa: number | null; acido: boolean; agua: boolean; fechado: boolean; invertido: boolean; gas: number; resta: number; desce: number; reagindo: number; presas: number;
  naProveta: boolean; topo: number; leitura: string; niveis: string; T: number; P: number; resSolucao: boolean; niveisBombonas: Record<string, number>;
}

export function criarCenaGas(container: HTMLElement) {
  const comum = criarBancadaComum(container, { tampo: { largura: 230, centroX: 32, centroZ: -7 } });
  const { f, T, mobile, por, reg, setRot, frasco, residuos } = comum;
  const hcl = frasco('frasco-hcl', SEG[0] as any, -56, 'líquido', '#eef3f8', 4).grupo;
  const agua = bequer({ diametro_mm: 70, altura_max_mm: 95, parede_min_mm: 1.2 }); agua.setCor(AGUA, 0.5); agua.setNivel(0.85);
  por({ grupo: agua.grupo, alvos: { 'agua-destilada': agua.grupo } } as any, [-43, 0, 6]);
  const bal = por(balancaAnalitica(a.balanca as any), POS.balanca); bal.setPorta(true);
  const PRATO = POS.balanca.clone().add(bal.pratoPos), rotBal = reg('balanca', f.rotulo(bal.grupo, new THREE.Vector3(0, 33.5, 0), 'cima'));

  // ---------------- fita ----------------
  const placa = placaDaFita(), FITA = POS.placa.clone().add(new THREE.Vector3(-6, 0.75, 0.6));
  por({ grupo: placa.grupo, alvos: { lixa: placa.lixa } } as any, POS.placa);
  por({ grupo: placa.fita, alvos: { fita: placa.fita } } as any, FITA);
  const rotFita = reg('fita', f.rotulo(placa.grupo, new THREE.Vector3(-2, 3.6, -3), 'cima'));

  // ---------------- tubo, béquer e proveta alta ----------------
  const bq = bequer(CENA.bequer_600); bq.setCor(AGUA, 0.35); bq.setNivel(Y_BQ / 12.1);
  por({ grupo: bq.grupo, alvos: { 'bequer-tubo': bq.grupo } } as any, POS.tubo);
  const garra = suporteGarra(46, 24, 9); garra.position.copy(POS.tubo); f.scene.add(garra);
  const alta = provetaAlta(Y_PROV);
  por({ grupo: alta, alvos: { 'proveta-alta': alta } } as any, POS.proveta);
  const tubo = eudiometro(SIM.area_cm2, 50);
  por({ grupo: tubo.grupo, alvos: { tubo: tubo.grupo }, atualizar: (dt: number) => tubo.atualizar(dt) } as any, EM_PE);
  tubo.grupo.rotation.z = Math.PI;
  const rotTubo = reg('tubo', f.rotulo(tubo.grupo, new THREE.Vector3(0, 2.5, 0), 'cima')), rotNivel = reg('nivel', f.rotulo(alta, new THREE.Vector3(10, Y_PROV, 0), 'baixo'));
  const est = estacaoTP(); por({ grupo: est.grupo, alvos: { estacao: est.grupo } } as any, [70, 0, -13]);
  const fio = tubo.cobre.clone(); fio.scale.setScalar(1.6); fio.visible = false; fio.position.set(76, 0.4, 14); fio.rotation.x = Math.PI / 2; f.scene.add(fio);

  // ---------------- gestos ----------------
  let e0: EstadoCena | null = null, ocupado = false;
  let aoCortar: (cm: number) => void = () => {}, aoInverter: () => void = () => {}, aoBater: () => void = () => {}, aoLevar: () => void = () => {}, aoMover: (cm: number) => void = () => {};
  let ini = { x: 0, y: 0, v: 0 }, fez = false;
  const gFita: GestoDeObjeto = { down: (e) => (ini = { x: e.clientX, y: e.clientY, v: e0?.comp ?? 0 }), move: (e) => { if (e0?.fitaNaPlaca) aoCortar(ini.v + (e.clientX - ini.x) / 36); }, up() {} };
  const gTubo: GestoDeObjeto = {
    down: (e) => { ini = { x: e.clientX, y: e.clientY, v: e0?.topo ?? 0 }; fez = false; },
    move(e) {
      if (ocupado || fez || !e0) return;
      const dx = e.clientX - ini.x, dy = e.clientY - ini.y;
      if (e0.naProveta) return aoMover(ini.v - dy / 14);
      if (!e0.invertido) { if (Math.hypot(dx, dy) > 60) { fez = true; aoInverter(); } return; }
      if (e0.presas) { if (Math.abs(dx) > 26) { fez = true; aoBater(); } } else if (dx > 70) { fez = true; aoLevar(); }
    },
    up() {},
  };
  const res = residuos({
    bombonas: [{ tipo: 'ácidos/bases aquosos', id: 'aquosos', x: 92, cor: '#2f7bbf' }], pia: { dados: CENA.pia, pos: new THREE.Vector3(122, 0, 10) }, alcance: 22,
    gestos: { fita: gFita, tubo: gTubo },
  });
  const rSol = bequer(CENA.bequer_600); rSol.setCor(ACIDO, 0.35); rSol.setNivel(0.6);
  por({ grupo: rSol.grupo, alvos: { 'res-solucao': rSol.grupo } } as any, [94, 0, 16]);

  // ---------------- quadros e câmera ----------------
  dados.quadros.itens.forEach((q, i) => {
    f.adicionarPeca(quadroNaParede({ titulo: q.titulo, texto: q.curto, largura: 34, altura: 24, posicao: [-30 + i * 40, 78], alvo: q.alvo, tipo: i % 2 ? 'branco' : 'negro' }));
  });
  f.registrarVisao('geral', () => (mobile() ? V([26, 74, 215], [26, 26, -6]) : V([26, 80, 196], [26, 33, -8])));
  f.registrarVisao('quadros', () => (mobile() ? V([30, 90, 200], [30, 74, -40]) : V([30, 82, 148], [30, 73, -40])));
  f.registrarVisao('fita', () => (mobile() ? V([-6, 32, 64], [-6, 8, 4]) : V([-12, 28, 48], [-12, 8, 4])));
  f.registrarVisao('tubo', () => (mobile() ? V([26, 34, 88], [26, 21, 0]) : V([12, 32, 76], [12, 21, 0])));
  f.registrarVisao('reagir', () => (mobile() ? V([26, 28, 66], [26, 16.5, 0]) : V([18, 25, 52], [17, 16.5, 0])));
  f.registrarVisao('verter', () => (mobile() ? V([-2, 46, 140], [-2, 24, 0]) : V([-4, 42, 106], [-6, 24, 0])));
  f.registrarVisao('levar', () => (mobile() ? V([38, 48, 140], [38, 34, 0]) : V([32, 44, 112], [32, 34, 0])));
  f.registrarVisao('nivel', () => (mobile() ? V([50, 38, 72], [50, 32, 0]) : V([40, 37, 60], [40, 31.5, 0])));
  f.registrarVisao('fim', () => (mobile() ? V([104, 46, 104], [104, 8, 4]) : V([98, 46, 96], [98, 10, 4])));
  f.controls.maxDistance = 400;
  f.iniciarCamera();

  let aoTempo: (dt: number) => void = () => {};
  f.aoQuadro((dt) => aoTempo(Math.min(dt, 0.1)));

  function aplicar(e: EstadoCena) {
    e0 = e;
    placa.setFita(e.comp, e.lixada); placa.fita.visible = e.fitaNaPlaca || ocupado && !e.fechado;
    setRot(rotFita, e.fitaNaPlaca ? `fita: <b>${fmt(e.comp, 1)} cm</b>` : '');
    if (!ocupado) { placa.fita.position.copy(FITA); bal.setMassa(e.massa); setRot(rotBal, e.massa !== null ? `<b>${fmt(e.massa, 4)} g</b>` : ''); }
    tubo.setLiquidos({ gas: e.gas, acido: e.acido ? 10 : 0, cheio: e.agua, desce: e.desce });
    tubo.setRolha(e.fechado, e.resta); tubo.setBolhas(e.reagindo, e.presas);
    if (!ocupado) {
      tubo.grupo.rotation.z = e.invertido ? 0 : Math.PI;
      tubo.grupo.position.copy(e.naProveta ? POS.proveta.clone().setY(Y_PROV + e.topo) : e.invertido ? NO_BQ : EM_PE);
    }
    tubo.grupo.visible = !e.resSolucao || !e.naProveta; fio.visible = e.resSolucao;
    setRot(rotTubo, e.leitura ? `<b>${e.leitura}</b>` : ''); setRot(rotNivel, e.niveis);
    est.setLeitura(`${fmt(e.T, 1)} °C`, `${fmt(e.P, 1)} kPa`);
    rSol.grupo.visible = e.resSolucao;
    res.setNiveis(e.niveisBombonas);
  }
  const animar = async (fn: () => Promise<void>) => { ocupado = true; try { await fn(); } finally { ocupado = false; if (e0) aplicar(e0); } };
  const levar = (o: THREE.Object3D, de: THREE.Vector3, ate: THREE.Vector3, t: number, alto = 5, frente = 0) => T(t, (u) => { const k = easeIO(u), s = Math.sin(Math.PI * k); o.position.lerpVectors(de, ate, k); o.position.y += s * alto; o.position.z += s * frente; });
  /** com o tubo inclinado, o frasco verte na boca e volta */
  async function encher(o: THREE.Object3D) {
    const de = o.position.clone(), g = tubo.grupo, w = 0.5, boca = EM_PE.clone().add(new THREE.Vector3(-Math.sin(w) * L_TUBO, Math.cos(w) * L_TUBO, 0)), perto = boca.clone().add(new THREE.Vector3(-9, 1, 0));
    await T(0.35, (u) => (g.rotation.z = Math.PI + w * easeIO(u)));
    await levar(o, de, perto, 0.6, 8);
    await T(0.7, (u) => (o.rotation.z = -1.3 * easeIO(Math.min(1, u * 1.8))));
    await T(0.2, (u) => (o.rotation.z = -1.3 * (1 - u)));
    await Promise.all([levar(o, perto, de, 0.5, 8), T(0.5, (u) => (g.rotation.z = Math.PI + w * (1 - easeIO(u))))]);
    o.position.copy(de); o.rotation.z = 0;
  }

  return {
    ...comum.api,
    aplicar,
    lixar: () => animar(async () => {
      const de = placa.lixa.position.clone(), em = new THREE.Vector3(-4, 1.1, 0.6);
      await T(0.3, (u) => placa.lixa.position.lerpVectors(de, em, easeIO(u)));
      await T(0.9, (u) => (placa.lixa.position.x = em.x + 3 * Math.abs(Math.sin(u * Math.PI * 3))));
      await T(0.3, (u) => placa.lixa.position.lerpVectors(em, de, easeIO(u)));
    }),
    pesar: (g: number) => animar(async () => {
      const em = PRATO.clone().add(new THREE.Vector3(-3, 0.2, 0));
      await levar(placa.fita, FITA, em, 0.6, 6, 12);
      await T(0.9, (u) => { bal.setMassa(g * Math.min(1, u * 1.8)); setRot(rotBal, `<b>${fmt(g, 4)} g</b>`); });
      await levar(placa.fita, em, FITA, 0.6, 6, 12);
    }),
    porAcido: () => animar(() => encher(hcl)),
    porAgua: () => animar(() => encher(agua.grupo)),
    fechar: () => animar(async () => {
      const boca = EM_PE.clone().setY(EM_PE.y + L_TUBO);
      placa.fita.visible = true; tubo.setRolha(false, 1);
      await levar(placa.fita, FITA, boca, 0.8, 8); placa.fita.visible = false; tubo.setRolha(true, 1);
    }),
    inverter: () => animar(async () => {
      const g = tubo.grupo, c0 = EM_PE.y + L_TUBO / 2, c1 = NO_BQ.y - L_TUBO / 2;
      const pose = (rot: number, c: number, z: number) => { g.rotation.z = rot; g.position.set(POS.tubo.x - Math.sin(rot) * (L_TUBO / 2), c + Math.cos(rot) * (L_TUBO / 2), POS.tubo.z + z); };
      await T(0.35, (u) => pose(Math.PI, c0 + 3 * easeIO(u), 9 * easeIO(u)));
      await T(0.7, (u) => pose(Math.PI * (1 - easeIO(u)), c0 + 3, 9));
      await T(0.45, (u) => { const k = easeIO(u); pose(0, c0 + 3 + (c1 + 11 - c0 - 3) * k, 9 * (1 - k)); });
      await T(0.35, (u) => pose(0, c1 + 11 * (1 - easeIO(u)), 0));
    }),
    bater: () => animar(async () => { await T(0.5, (u) => (tubo.grupo.rotation.z = 0.045 * Math.sin(u * Math.PI * 8) * (1 - u))); }),
    levar: (topo: number) => animar(async () => {
      const g = tubo.grupo, cima = NO_BQ.clone().setY(L_TUBO + 34), sobre = POS.proveta.clone().setY(L_TUBO + 34), fim = POS.proveta.clone().setY(Y_PROV + topo);
      await T(0.6, (u) => g.position.lerpVectors(NO_BQ, cima, easeIO(u)));
      await T(0.5, (u) => g.position.lerpVectors(cima, sobre, easeIO(u)));
      await T(0.7, (u) => g.position.lerpVectors(sobre, fim, easeIO(u)));
    }),
    /** as repetições, aceleradas: o gás cresce até o volume de cada fita */
    repetir: (vs: number[]) => animar(async () => {
      for (const v of vs) {
        await T(1.1, (u) => { const k = easeIO(u), topo = (v * k) / SIM.area_cm2; tubo.setLiquidos({ gas: v * k, acido: 10, cheio: true, desce: 1 }); tubo.setBolhas(k < 0.9 ? 1 : 0, 0); tubo.grupo.position.setY(Y_PROV + Math.max(4, topo)); setRot(rotTubo, `<b>${fmt(v * k, 1)} mL</b>`); });
        await T(0.4, () => {});
      }
    }),
    aoCortar(cb: typeof aoCortar) { aoCortar = cb; }, aoInverter(cb: typeof aoInverter) { aoInverter = cb; }, aoBater(cb: typeof aoBater) { aoBater = cb; }, aoLevar(cb: typeof aoLevar) { aoLevar = cb; }, aoMover(cb: typeof aoMover) { aoMover = cb; },
    aoTempo(cb: (dt: number) => void) { aoTempo = cb; },
  };
}
export type CenaGas = ReturnType<typeof criarCenaGas>;
