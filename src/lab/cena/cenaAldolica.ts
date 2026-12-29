// ============================================================
// cenaAldolica.ts — a BANCADA 3D da aldólica cruzada (dibenzalacetona). Só desenha e anima; a química é do motor
// (src/lab/motor/aldolica-cruzada.svelte.ts). Peças novas: pecasAldolica.ts.
// Unidade: cm. Tampo em y = 0.
// ============================================================
import * as THREE from 'three';
import { easeIO } from './base';
import { V } from './fabrica';
import { fmt } from '../formato';
import { criarBancadaComum, type GestoDeObjeto } from './bancadaComum';
import { balancaAnalitica } from './balanca';
import { vidroDeRelogio } from './frascoReagente';
import { chapaAgitadora } from './chapa';
import { erlenmeyer } from './erlenmeyer';
import { conjuntoBuchner } from './funilBuchner';
import { aparelhoPontoFusao } from './pecasAas';
import { flocos } from './pecasCaseina';
import { papelIndicador, peDeSeringa, seringa, suporteRmn } from './pecasAldolica';
import { quadroNaParede } from './quadroParede';
import a from '../../data/lab/pecas-balanca-frascos.json';
import b from '../../data/lab/pecas-chapa-bureta.json';
import c from '../../data/lab/pecas-filtracao-estufa.json';
import dados from '../../data/lab/aldolica-cruzada.json';

const CENA = dados.cena, SEG = dados.reagentes_seguranca.lista;
const POS = {
  balanca: new THREE.Vector3(-116, 0, -8), pf: new THREE.Vector3(-82, 0, -8), chapa: new THREE.Vector3(-16, 0, -6),
  buchner: new THREE.Vector3(44, 0, -10), produto: new THREE.Vector3(30, 0, 16), papel: new THREE.Vector3(45, 0, 14), rmn: new THREE.Vector3(80, 0, 10),
};
const S1 = new THREE.Vector3(-56, 2.6, 13), S2 = new THREE.Vector3(-44, 2.6, 13);
const A_CHAPA = new THREE.Vector3(POS.chapa.x, 9.75, POS.chapa.z - 3.8), A_VAZIO = new THREE.Vector3(10, 0, 14), B_CASA = new THREE.Vector3(14, 0, -10);
const AMARELO = '#e8a800', BRUTO = '#d99a00', PURO = '#f2b200', CLARA = '#e9f1f6', NUVEM = new THREE.Color('#e3a900');

export interface EstadoCena {
  base: boolean; agitando: boolean; vazio: boolean;
  /** 0 a 1: quanto já amarelou e quanto já precipitou */
  cor: number; solido: number; pegajoso: boolean;
  s1: number; s2: number; misturada: boolean;
  torta: number; seco: boolean; filtrado: boolean; pH: number | null;
  produto: number; puro: boolean; massa: number | null;
  tubo: boolean;
  resFiltrado: boolean; resMae: boolean; resTubo: boolean;
  rotA: string; rotPf: string;
  niveisBombonas: Record<string, number>;
}

export function criarCenaAldolica(container: HTMLElement) {
  const comum = criarBancadaComum(container, { tampo: { largura: 324, centroX: 26, centroZ: -7 } });
  const { f, T, mobile, por, reg, setRot, residuos } = comum;

  // ---------------- balança, fusão, frascos ----------------
  const bal = por(balancaAnalitica(a.balanca as any), POS.balanca);
  const prato = POS.balanca.clone().add(bal.pratoPos);
  const rotBal = reg('balanca', f.rotulo(bal.grupo, new THREE.Vector3(0, 35, 0), 'cima'));
  const vProd = por(vidroDeRelogio(a.vidro_de_relogio), POS.produto, { 'vidro-relogio': 'produto' });
  const pf = por(aparelhoPontoFusao(), POS.pf);
  const rotPf = reg('pf', f.rotulo(pf.grupo, new THREE.Vector3(0, 23, 0), 'cima'));
  comum.frasco('frasco-benz', SEG[0], -62, 'líquido', '#f6f1dc', -8);
  comum.frasco('frasco-acet', SEG[1], -51, 'líquido', '#edf3f8', -8);
  const fBase = comum.frasco('frasco-base', SEG[2], -40, 'líquido', '#e6eefa', -8);
  comum.frasco('frasco-acoet', SEG[3], 27, 'líquido', '#eef4f2', -10);
  comum.frasco('frasco-cdcl3', SEG[4], 80, 'líquido', '#eef2f6', -8);

  // ---------------- chapa, Erlenmeyers e seringas ----------------
  const chapa = por(chapaAgitadora(b.chapa as any), POS.chapa);
  chapa.setTemperatura(22);
  const frasco = (nome: string, pos: THREE.Vector3) => { const e = erlenmeyer({ volume_mL: 125 }); por({ grupo: e.grupo, alvos: { [nome]: e.grupo }, atualizar: e.atualizar, destruir: e.destruir } as any, pos); e.setVolume_mL(0); return e; };
  const A = frasco('erlenmeyer', A_CHAPA), B = frasco('erlenmeyer-2', B_CASA);
  const geo = A.geometria;
  const floA = flocos(geo.R0 - 0.9, geo.yFundo, AMARELO), floB = flocos(geo.R0 - 0.9, geo.yFundo, PURO);
  A.grupo.add(floA.grupo); B.grupo.add(floB.grupo);
  const rotA = reg('erlenmeyer', f.rotulo(A.grupo, new THREE.Vector3(0, 15, 0), 'cima'));
  const s1 = seringa(CENA.seringa, '#f3e2a0'), s2 = seringa(CENA.seringa, '#b9d8f0');
  por({ ...s1, alvos: { 'seringa-1': s1.grupo } }, S1); por({ ...s2, alvos: { 'seringa-2': s2.grupo } }, S2);
  por(peDeSeringa('benzaldeído'), [S1.x, 0, S1.z]); por(peDeSeringa('acetona'), [S2.x, 0, S2.z]);

  // ---------------- filtração, papel e RMN ----------------
  const buch = por(conjuntoBuchner({ buchner: c.buchner, kitassato: c.kitassato, adaptador_borracha: c.adaptador_borracha, mangueira_vacuo: c.mangueira_vacuo } as any), POS.buchner);
  buch.setPapel('seco');
  const papel = por(papelIndicador(), POS.papel);
  const rotPh = reg('papel-ph', f.rotulo(papel.grupo, new THREE.Vector3(0, 3, 0), 'cima'));
  const rmn = por(suporteRmn(CENA.tubo_rmn), POS.rmn);

  // ---------------- gestos e resíduos ----------------
  let aoSeringa: (qual: 'benz' | 'acet', d: number) => void = () => {}, aoJuntar: () => void = () => {}, aoFiltrar: () => void = () => {}, aoTubo: () => void = () => {};
  let ocupado = false, soltou = false, xIni = 0, yIni = 0, est: EstadoCena | null = null;
  const comeco = (e: PointerEvent) => { xIni = e.clientX; yIni = e.clientY; soltou = false; };
  // antes de misturar, arrastar na vertical puxa o êmbolo; depois, levar para a direita põe metade no Erlenmeyer
  const gSeringa = (qual: 'benz' | 'acet'): GestoDeObjeto => ({
    down: comeco,
    move(e) {
      if (ocupado || soltou || !est) return;
      if (!est.misturada) { const n = Math.trunc((yIni - e.clientY) / 4); if (n) { yIni -= n * 4; aoSeringa(qual, n); } }
      else if (qual === 'benz' && e.clientX - xIni > 60) { soltou = true; aoJuntar(); }
    },
    up: () => {},
  });
  const puxar = (px: number, fn: () => void): GestoDeObjeto => ({ down: comeco, move(e) { if (!soltou && !ocupado && Math.abs(e.clientX - xIni) + Math.abs(e.clientY - yIni) > px) { soltou = true; fn(); } }, up: () => {} });
  const res = residuos({
    bombonas: [
      { tipo: 'ácidos/bases aquosos', id: 'aquoso', x: 104, cor: '#2f7bbf' },
      { tipo: 'orgânico não halogenado', id: 'organico', x: 122, cor: '#4a8a3c' },
      { tipo: 'orgânico halogenado', id: 'halogenado', x: 140, cor: '#b3402e' },
    ],
    pia: { dados: CENA.pia, pos: new THREE.Vector3(166, 0, 12) }, alcance: 24, gestos: { 'seringa-1': gSeringa('benz'), 'seringa-2': gSeringa('acet'), erlenmeyer: puxar(70, () => aoFiltrar()), 'tubo-rmn': puxar(40, () => aoTubo()) },
  });
  const resto = (id: string, cor: string, x: number) => { const e = erlenmeyer({ volume_mL: 125 }); e.setNivel(0.5); e.setCor(cor, 0.6); por({ grupo: e.grupo, alvos: { [id]: e.grupo }, atualizar: e.atualizar, destruir: e.destruir } as any, [x, 0, 22]); return e.grupo; };
  const rFil = resto('res-filtrado', '#efe3a4', 58), rMae = resto('res-mae', '#f6e27a', 68);

  // ---------------- quadros e câmera ----------------
  dados.quadros.itens.forEach((q, i) => {
    f.adicionarPeca(quadroNaParede({ titulo: q.titulo, texto: q.curto, largura: 34, altura: 24, posicao: [-58 + i * 45, 66], alvo: q.alvo, tipo: i % 2 ? 'branco' : 'negro' }));
  });
  f.registrarVisao('geral', () => (mobile() ? V([4, 84, 196], [4, 26, -8]) : V([26, 94, 240], [26, 32, -8])));
  f.registrarVisao('quadros', () => (mobile() ? V([10, 80, 200], [10, 60, -40]) : V([10, 70, 175], [10, 60, -40])));
  f.registrarVisao('seringas', () => (mobile() ? V([-46, 36, 78], [-46, 12, 0]) : V([-46, 30, 62], [-46, 12, 0])));
  f.registrarVisao('chapa', () => (mobile() ? V([-22, 34, 62], [-22, 14, -4]) : V([-24, 28, 44], [-24, 14.5, -4])));
  f.registrarVisao('buchner', () => (mobile() ? V([38, 42, 84], [38, 13, 0]) : V([32, 38, 74], [32, 15, 0])));
  f.registrarVisao('cristais', () => (mobile() ? V([6, 42, 92], [6, 14, 0]) : V([6, 36, 80], [6, 15, 0])));
  f.registrarVisao('pf', () => (mobile() ? V([-82, 34, 62], [-82, 13, -6]) : V([-86, 30, 52], [-86, 14, -6])));
  f.registrarVisao('rmn', () => (mobile() ? V([80, 34, 66], [80, 12, 0]) : V([74, 32, 56], [74, 14, 0])));
  f.controls.maxDistance = 420;
  f.iniciarCamera();

  let aoTempo: (dt: number) => void = () => {};
  f.aoQuadro((dt) => { aoTempo(Math.min(dt, 0.1)); floA.atualizar?.(dt); floB.atualizar?.(dt); });

  async function levar(g: THREE.Object3D, ate: THREE.Vector3, alto: number, dur: number) {
    const de = g.position.clone();
    await T(dur * 0.3, (k) => (g.position.y = de.y + (alto - de.y) * easeIO(k)));
    await T(dur * 0.4, (k) => g.position.set(de.x + (ate.x - de.x) * easeIO(k), alto, de.z + (ate.z - de.z) * easeIO(k)));
    await T(dur * 0.3, (k) => (g.position.y = alto + (ate.y - alto) * easeIO(k)));
    g.position.copy(ate);
  }
  const mistura = new THREE.Color();
  function aplicar(e: EstadoCena) {
    est = e;
    chapa.setLigada(e.agitando && !e.vazio);
    chapa.setAgitacao(e.agitando && !e.vazio ? 400 : 0);
    A.setAgitando(e.agitando && !e.vazio);
    if (!ocupado) {
      mistura.set(CLARA).lerp(NUVEM, Math.min(1, e.cor));
      A.setCor(`#${mistura.getHexString()}`, 0.5 + 0.48 * e.cor);
      A.setVolume_mL(e.base && !e.vazio ? 45 + (dados.simulacao.alvo_benz_mL * e.cor > 0 ? 3 : 0) : 0);
      floA.set(e.vazio ? 0 : e.solido, 3.6, e.agitando && !e.pegajoso);
      A.grupo.position.copy(e.vazio ? A_VAZIO : A_CHAPA);
      s1.setVolume(e.s1); s2.setVolume(e.s2);
      buch.setSolido(e.torta, e.puro ? PURO : BRUTO);
      buch.setPapel(e.torta && !e.seco ? 'umido' : 'seco');
      buch.setFiltrado(e.filtrado ? 0.5 : 0, '#efe3a4');
      buch.setVacuo(e.torta > 0 && !e.seco);
      vProd.grupo.position.copy(e.massa !== null ? prato : POS.produto);
      vProd.setPo(e.produto, e.puro ? PURO : BRUTO);
      bal.setPorta(false);
      bal.setMassa(e.massa);
      B.setVolume_mL(0); floB.set(0, 1, false);
      rmn.tubo.position.set(0, 3, 0);
    }
    papel.setPh(e.pH);
    rmn.setCheio(e.tubo);
    rmn.grupo.visible = !e.tubo || e.resTubo;
    rFil.visible = e.resFiltrado; rMae.visible = e.resMae;
    fBase.setNivel(e.base ? 0.35 : 0.8);
    setRot(rotBal, e.massa === null ? '' : `m = <b>${fmt(e.massa, 4)} g</b>`);
    setRot(rotA, e.rotA); setRot(rotPf, e.rotPf); setRot(rotPh, e.pH === null ? '' : `papel: <b>pH ${fmt(e.pH, 0)}</b>`);
    res.setNiveis(e.niveisBombonas);
  }
  const animar = async (fn: () => Promise<void>, fim: () => void = () => {}) => { ocupado = true; try { await fn(); } finally { ocupado = false; fim(); if (est) aplicar(est); } };
  /** Erlenmeyer sobe, inclina sobre o Büchner e esvazia */
  const verter = async (e: ReturnType<typeof erlenmeyer>, flo: ReturnType<typeof flocos>, V0: number, solido: number, torta: number, cor: string, volta: THREE.Vector3) => {
    const g = e.grupo, ate = new THREE.Vector3(POS.buchner.x - geo.H - 1, 33, POS.buchner.z);
    buch.setPapel('umido'); buch.setVacuo(true);
    await levar(g, ate, 38, 1);
    await T(0.35, (k) => (g.rotation.z = -1.35 * easeIO(k)));
    buch.setFiltrando(true);
    await T(1.6, (k) => { e.setVolume_mL(V0 * (1 - k)); flo.set(solido * (1 - k), 3 * (1 - k) + 0.3, false); buch.setSolido(torta * k, cor); buch.setFiltrado(0.5 * k, '#efe3a4'); });
    buch.setFiltrando(false);
    await T(0.3, (k) => (g.rotation.z = -1.35 * (1 - easeIO(k))));
    await levar(g, volta, 32, 0.8);
  };

  return {
    ...comum.api,
    aplicar,
    /** a base entra pela boca do Erlenmeyer */
    porBase: () => animar(async () => {
      const g = fBase.grupo, de = g.position.clone(), boca = A_CHAPA.clone().add(new THREE.Vector3(-9, geo.H + 2, 0));
      await T(0.7, (k) => { g.position.lerpVectors(de, boca, easeIO(k)); g.position.y += Math.sin(k * Math.PI) * 8; g.rotation.z = -1.3 * easeIO(Math.max(0, k * 2 - 1)); });
      A.setCor(CLARA, 0.5);
      await T(1, (k) => A.setVolume_mL(45 * k));
      await T(0.7, (k) => { g.position.lerpVectors(boca, de, easeIO(k)); g.position.y += Math.sin(k * Math.PI) * 8; g.rotation.z = -1.3 * (1 - easeIO(Math.min(1, k * 2))); });
      g.position.copy(de); g.rotation.z = 0;
    }),
    /** a acetona passa para a seringa do benzaldeído */
    misturar: (total: number, v1: number, v2: number) => animar(async () => {
      const g = s2.grupo, perto = S1.clone().add(new THREE.Vector3(0.6, 15, 0));
      await levar(g, perto, 24, 0.9);
      await T(0.7, (k) => { s2.setVolume(v2 * (1 - k)); s1.setVolume(v1 + (total - v1) * k); });
      await levar(g, S2, 24, 0.9);
    }),
    juntar: (de: number, ate: number) => animar(async () => {
      const g = s1.grupo, boca = A_CHAPA.clone().add(new THREE.Vector3(0, geo.H + 1.2, 0));
      await levar(g, boca, 32, 1);
      await T(1, (k) => s1.setVolume(de + (ate - de) * k));
      await levar(g, S1, 32, 0.9);
    }),
    filtrar: (torta: number) => animar(async () => { await verter(A, floA, 48, est?.solido ?? 1, torta, BRUTO, A_VAZIO); }, () => { A.grupo.rotation.z = 0; }),
    passarNoFunil: (s: number) => animar(async () => { buch.setVacuo(true); buch.setFiltrando(true); await T(s, () => {}); buch.setFiltrando(false); }),
    pesar: (po: number) => animar(async () => {
      const g = vProd.grupo;
      buch.setSolido(0, BRUTO);
      vProd.setPo(po, BRUTO);
      bal.setPorta(true);
      const porta = new THREE.Vector3(prato.x + 17, prato.y + 0.4, prato.z);
      if (g.position.distanceTo(prato) > 1) { await levar(g, porta, 34, 1.4); await T(0.35, (k) => (g.position.x = porta.x + (prato.x - porta.x) * easeIO(k))); }
    }),
    /** dissolve no acetato de etila quente, esfria, cristaliza e filtra */
    recristalizar: (torta: number) => animar(async () => {
      vProd.setPo(0, BRUTO); vProd.grupo.position.copy(POS.produto); bal.setMassa(null);
      chapa.setLigada(true); chapa.setTemperatura(75);
      B.setCor('#e9b400', 0.75);
      floB.set(0.8, 1.2, true);
      await levar(B.grupo, A_CHAPA, 26, 0.9);
      await T(1.4, (k) => { B.setVolume_mL(9 * Math.min(1, k * 2)); floB.set(0.8 * (1 - k), 1.4, true); });
      await levar(B.grupo, B_CASA, 26, 0.9);
      await T(1.6, (k) => { floB.set(0.9 * k, 1.6, false); B.setCor('#e9b400', 0.75 - 0.3 * k); });
      await verter(B, floB, 9, 0.9, torta, PURO, B_CASA);
      await T(0.5, () => {});
    }, () => { B.grupo.rotation.z = 0; B.grupo.position.copy(B_CASA); chapa.setTemperatura(22); }),
    rampaPf: (ini: number, fim: number) => animar(async () => {
      const T0 = Math.max(25, ini - 22);
      await T(2.4, (k) => {
        const Tk = T0 + (fim + 0.6 - T0) * k, fu = Tk < ini ? 0 : Math.min(1, (Tk - ini) / Math.max(0.4, fim - ini));
        pf.setCapilar(true, fu);
        pf.setLeitura(Tk, fu <= 0 ? 'aquecendo' : fu < 1 ? 'fundindo…' : `fundiu ${fmt(ini, 1)}–${fmt(fim, 1)}`);
      });
      pf.setLeitura(fim, `fundiu ${fmt(ini, 1)}–${fmt(fim, 1)}`);
    }),
    /** o tubo sobe para o espectrômetro, que fica em outra sala, e volta */
    medirRmn: () => animar(async () => {
      rmn.setCheio(true); rmn.grupo.visible = true;
      await T(1, (k) => (rmn.tubo.position.y = 3 + 60 * easeIO(k)));
      await T(0.6, () => {});
      await T(0.8, (k) => (rmn.tubo.position.y = 63 - 60 * easeIO(k)));
    }),
    arrumar() { if (!ocupado) { pf.setCapilar(false, 0); if (!est?.rotPf) pf.setLeitura(null, ''); } },
    aoSeringa(cb: typeof aoSeringa) { aoSeringa = cb; },
    aoJuntar(cb: () => void) { aoJuntar = cb; },
    aoFiltrar(cb: () => void) { aoFiltrar = cb; },
    aoTubo(cb: () => void) { aoTubo = cb; },
    aoTempo(cb: (dt: number) => void) { aoTempo = cb; },
  };
}
export type CenaAldolica = ReturnType<typeof criarCenaAldolica>;
