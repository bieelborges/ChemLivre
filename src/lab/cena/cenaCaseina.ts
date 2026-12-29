// ============================================================
// cenaCaseina.ts — a BANCADA 3D do isolamento da caseína. Só desenha e anima; a química é do motor
// (src/lab/motor/caseina-do-leite.svelte.ts). Peças novas: pecasCaseina.ts.
// Unidade: cm. Tampo em y = 0.
// ============================================================
import * as THREE from 'three';
import { easeIO, fosco } from './base';
import { V } from './fabrica';
import { fmt } from '../formato';
import { criarBancadaComum, gestoPassos, type GestoDeObjeto } from './bancadaComum';
import { balancaAnalitica } from './balanca';
import { vidroDeRelogio } from './frascoReagente';
import { banhoDeGelo, chapaAgitadora } from './chapa';
import { bequer } from './vidraria';
import { erlenmeyer } from './erlenmeyer';
import { conjuntoBuchner } from './funilBuchner';
import { estanteTubos } from './pecasAas';
import { phmetro } from './phmetroPia';
import { caixaLeite, contaGotas, flocos } from './pecasCaseina';
import { quadroNaParede } from './quadroParede';
import a from '../../data/lab/pecas-balanca-frascos.json';
import b from '../../data/lab/pecas-chapa-bureta.json';
import c from '../../data/lab/pecas-filtracao-estufa.json';
import dados from '../../data/lab/caseina-do-leite.json';

const CENA = dados.cena, SEG = dados.reagentes_seguranca.lista;
const POS = {
  balanca: new THREE.Vector3(-104, 0, -8), leite: new THREE.Vector3(-44, 0, 2), chapa: new THREE.Vector3(-16, 0, -6), gelo: new THREE.Vector3(50, 0, 4),
  buchner: new THREE.Vector3(76, 0, -10), produto: new THREE.Vector3(68, 0, 17), estante: new THREE.Vector3(102, 0, 10),
};
const A_CHAPA = new THREE.Vector3(POS.chapa.x, 9.75, POS.chapa.z - 3.8);
const A_GELO = POS.gelo.clone().setY(0.6);
const VAZIO = new THREE.Vector3(26, 0, 14);
const BRANCO = new THREE.Color('#fbfaf3'), CREME = new THREE.Color('#fbf3da'), SORO = new THREE.Color('#bfb548');
const SECO = '#f3e7bf', UMIDO = '#fffdf4', VIOLETA = '#6b3fa0', AZUL = '#5b9fd6';

export interface EstadoCena {
  onde: 'chapa' | 'gelo' | 'vazio';
  posto: boolean; integral: boolean; volume: number; solido: number; pH: number; T: number; Talvo: number;
  fluxo: 'fio' | 'gotas' | null;
  torta: number; seco: boolean; produto: number; soro: boolean; massa: number | null;
  tubos: 'nada' | 'azul' | 'violeta';
  resSoro: boolean; resTubos: boolean;
  rotBq: string;
  niveis: Record<'acetico' | 'hcl' | 'naoh', number>;
  niveisBombonas: Record<string, number>;
}

export function criarCenaCaseina(container: HTMLElement) {
  const comum = criarBancadaComum(container, { tampo: { largura: 306, centroX: 26, centroZ: -7 } });
  const { f, T, mobile, por, reg, setRot, residuos } = comum;

  // ---------------- balança, reagentes e leite ----------------
  const bal = por(balancaAnalitica(a.balanca as any), POS.balanca);
  const prato = POS.balanca.clone().add(bal.pratoPos);
  const rotBal = reg('balanca', f.rotulo(bal.grupo, new THREE.Vector3(0, 35, 0), 'cima'));
  const vProd = por(vidroDeRelogio(a.vidro_de_relogio), POS.produto, { 'vidro-relogio': 'produto' });
  const fr = {
    acetico: comum.frasco('frasco-acetico', SEG[0], -80, 'líquido', '#eef3f8', -8),
    hcl: comum.frasco('frasco-hcl', SEG[1], -70, 'líquido', '#f2f4ee', -8),
    naoh: comum.frasco('frasco-naoh', SEG[2], -60, 'líquido', '#eaf2ff', -8),
  };
  comum.frasco('frasco-biureto', SEG[3], 102, 'líquido', '#3f86c8', -8).setNivel(0.6);
  const cx = por(caixaLeite(CENA.caixa_leite), POS.leite);

  // ---------------- chapa, béquer e pHmetro ----------------
  const chapa = por(chapaAgitadora(b.chapa as any), POS.chapa);
  chapa.setAgitacao(0); chapa.setTemperatura(22);
  const bq = bequer(CENA.bequer);
  por({ grupo: bq.grupo, alvos: { bequer: bq.grupo } } as any, A_CHAPA);
  const parede = CENA.bequer.parede_min_mm / 10, rIn = CENA.bequer.diametro_mm / 20 - parede, fundo = parede * 1.5, util = CENA.bequer.altura_max_mm / 10 - fundo - 0.4;
  const altura = (mL: number) => Math.min(util, mL / (Math.PI * rIn * rIn));
  const barra = new THREE.Mesh(new THREE.CapsuleGeometry(0.25, 2.2, 4, 10).rotateZ(Math.PI / 2), fosco('#f4f4f2', 0.4));
  barra.position.y = fundo + 0.3;
  const flo = flocos(rIn, fundo);
  bq.grupo.add(barra, flo.grupo);
  const rotBq = reg('bequer', f.rotulo(bq.grupo, new THREE.Vector3(0, 15, 0), 'cima'));
  const phm = por(phmetro(CENA.phmetro as any, A_CHAPA.y + 1), [A_CHAPA.x + 1.6, 0, A_CHAPA.z]);
  const cg = por(contaGotas(), [A_CHAPA.x - 1.7, A_CHAPA.y + 11.5, A_CHAPA.z + 0.6]);
  cg.setFluxo(null, 5);

  // ---------------- gelo, Büchner e biureto ----------------
  por(banhoDeGelo(b.banho_de_gelo as any), POS.gelo).setGelo(0.85);
  const buch = por(conjuntoBuchner({ buchner: c.buchner, kitassato: c.kitassato, adaptador_borracha: c.adaptador_borracha, mangueira_vacuo: c.mangueira_vacuo } as any), POS.buchner);
  buch.setPapel('seco');
  const est = por(estanteTubos(['sólido', 'soro']), POS.estante);

  // ---------------- gestos e resíduos ----------------
  let aoT: (d: number) => void = () => {}, aoMover: (para: 'gelo' | 'buchner') => void = () => {}, aoLeite: () => void = () => {};
  let ocupado = false, soltou = false, xIni = 0, onde: EstadoCena['onde'] = 'chapa';
  const casa = () => (onde === 'chapa' ? A_CHAPA : onde === 'gelo' ? A_GELO : VAZIO);
  const comeco = (e: PointerEvent) => { xIni = e.clientX; soltou = false; };
  const gestos: Record<string, GestoDeObjeto> = {
    'chapa-temp': gestoPassos((d) => aoT(d)),
    bequer: {
      down: comeco,
      move(e) {
        if (soltou || ocupado) return;
        const dx = e.clientX - xIni;
        bq.grupo.position.y = casa().y + Math.min(3, Math.abs(dx) * 0.04);
        if (dx > 70) { soltou = true; aoMover(onde === 'gelo' ? 'buchner' : 'gelo'); }
      },
      up: () => { if (!soltou && !ocupado) bq.grupo.position.copy(casa()); },
    },
    // com o béquer no gelo, a cuba tapa quase todo o vidro: puxar por ela também vale
    'banho-gelo': { down: comeco, move(e) { if (!soltou && onde === 'gelo' && e.clientX - xIni > 70) { soltou = true; aoMover('buchner'); } }, up: () => {} },
    leite: { down: comeco, move(e) { if (!soltou && e.clientX - xIni > 40) { soltou = true; aoLeite(); } }, up: () => {} },
  };
  const res = residuos({
    bombonas: [
      { tipo: 'ácidos/bases aquosos', id: 'aquoso', x: 122, cor: '#2f7bbf' },
      { tipo: 'metais pesados', id: 'metais', x: 140, cor: '#b3402e' },
    ],
    pia: { dados: CENA.pia, pos: new THREE.Vector3(164, 0, 12) }, alcance: 24, gestos,
  });
  const rSoro = erlenmeyer({ volume_mL: 250 });
  rSoro.setNivel(0.5); rSoro.setCor('#cfc765', 0.6);
  por({ grupo: rSoro.grupo, alvos: { 'res-soro': rSoro.grupo }, atualizar: rSoro.atualizar, destruir: rSoro.destruir } as any, [118, 0, 22]);

  // ---------------- quadros e câmera ----------------
  dados.quadros.itens.forEach((q, i) => {
    f.adicionarPeca(quadroNaParede({ titulo: q.titulo, texto: q.curto, largura: 34, altura: 24, posicao: [-46 + i * 45, 66], alvo: q.alvo, tipo: i % 2 ? 'branco' : 'negro' }));
  });
  f.registrarVisao('geral', () => (mobile() ? V([14, 84, 196], [14, 26, -8]) : V([30, 92, 232], [30, 31, -8])));
  f.registrarVisao('quadros', () => (mobile() ? V([20, 80, 200], [20, 60, -40]) : V([20, 70, 175], [20, 60, -40])));
  f.registrarVisao('chapa', () => (mobile() ? V([-12, 32, 60], [-12, 11, -5]) : V([-8, 28, 50], [-8, 11.5, -5])));
  f.registrarVisao('leite', () => (mobile() ? V([-28, 42, 80], [-28, 17, 0]) : V([-26, 36, 64], [-26, 18, 0])));
  f.registrarVisao('gelo', () => (mobile() ? V([34, 42, 88], [34, 13, 0]) : V([30, 36, 74], [30, 15, 0])));
  f.registrarVisao('buchner', () => (mobile() ? V([66, 42, 88], [66, 15, 0]) : V([60, 38, 78], [60, 17, 0])));
  f.registrarVisao('tubos', () => (mobile() ? V([102, 30, 60], [102, 9, 0]) : V([98, 27, 50], [98, 10, 0])));
  f.controls.maxDistance = 420;
  f.iniciarCamera();

  // ---------------- a cada quadro ----------------
  let est0: EstadoCena | null = null, vol = 0;
  const cor = new THREE.Color();
  const pintar = (mL: number, solido: number) => {
    const k = Math.min(1, solido / 0.97), h = altura(mL);
    cor.copy(est0?.integral ? CREME : BRANCO).lerp(SORO, k);
    bq.setCor(`#${cor.getHexString()}`, 0.98 - 0.3 * k);
    bq.setNivel(h / util);
    flo.set(mL > 1 ? solido : 0, h, !!est0 && est0.onde === 'chapa' && est0.posto);
  };
  let aoTempo: (dt: number) => void = () => {};
  f.aoQuadro((dt) => {
    aoTempo(Math.min(dt, 0.1));
    flo.atualizar?.(dt);
    if (!est0) return;
    if (est0.posto && est0.onde === 'chapa') barra.rotation.y += dt * 14;
    if (!ocupado) { vol = est0.volume; pintar(vol, est0.solido); }
  });

  async function levar(g: THREE.Object3D, ate: THREE.Vector3, alto: number, dur: number) {
    const de = g.position.clone();
    await T(dur * 0.3, (k) => (g.position.y = de.y + (alto - de.y) * easeIO(k)));
    await T(dur * 0.4, (k) => g.position.set(de.x + (ate.x - de.x) * easeIO(k), alto, de.z + (ate.z - de.z) * easeIO(k)));
    await T(dur * 0.3, (k) => (g.position.y = alto + (ate.y - alto) * easeIO(k)));
    g.position.copy(ate);
  }
  function aplicar(e: EstadoCena) {
    est0 = e;
    cx.setTipo(e.integral ? 'integral' : 'desnatado');
    chapa.setLigada(e.onde === 'chapa' && (e.Talvo > 22 || e.posto));
    chapa.setTemperatura(e.Talvo);
    chapa.setAgitacao(e.posto && e.onde === 'chapa' ? 300 : 0);
    const imerso = e.posto && e.onde === 'chapa';
    phm.setImerso(imerso);
    phm.setLeitura(imerso ? Math.round(e.pH * 100) / 100 : null, imerso ? `${fmt(e.T, 0)} °C` : 'fora da solução');
    cg.setFluxo(e.fluxo, 11.5 - fundo - altura(e.volume));
    onde = e.onde;
    if (!ocupado) {
      bq.grupo.position.copy(casa());
      buch.setSolido(e.torta, e.seco ? SECO : UMIDO);
      buch.setPapel(e.torta ? 'umido' : 'seco');
      buch.setFiltrado(e.soro ? 0.5 : 0, '#cfc765');
      buch.setVacuo(e.torta > 0);
      vProd.grupo.position.copy(e.massa !== null ? prato : POS.produto);
      vProd.setPo(e.produto, e.seco ? SECO : UMIDO);
      bal.setPorta(false);
      bal.setMassa(e.massa);
      est.setTubo(0, e.tubos === 'nada' ? null : e.tubos === 'azul' ? AZUL : VIOLETA);
      est.setTubo(1, e.tubos === 'nada' ? null : e.tubos === 'azul' ? AZUL : '#8d68bd');
    }
    est.grupo.visible = e.resTubos || e.tubos !== 'violeta';
    rSoro.grupo.visible = e.resSoro;
    setRot(rotBal, e.massa === null ? '' : `m = <b>${fmt(e.massa, 4)} g</b>`);
    setRot(rotBq, e.rotBq);
    for (const k of ['acetico', 'hcl', 'naoh'] as const) fr[k].setNivel(e.niveis[k]);
    res.setNiveis(e.niveisBombonas);
  }
  const animar = async (fn: () => Promise<void>, fim: () => void = () => {}) => { ocupado = true; try { await fn(); } finally { ocupado = false; fim(); if (est0) aplicar(est0); } };

  return {
    ...comum.api,
    aplicar,
    /** a caixa vai até o béquer e verte 100 mL */
    porLeite: () => animar(async () => {
      const g = cx.grupo, boca = A_CHAPA.clone().add(new THREE.Vector3(-11, 15, 1));
      await T(0.7, (k) => { g.position.lerpVectors(POS.leite, boca, easeIO(k)); g.rotation.z = -1.15 * easeIO(Math.max(0, k * 2 - 1)); });
      await T(1.1, (k) => { vol = 100 * k; pintar(vol, 0); });
      await T(0.7, (k) => { g.position.lerpVectors(boca, POS.leite, easeIO(k)); g.rotation.z = -1.15 * (1 - easeIO(Math.min(1, k * 2))); });
    }, () => { cx.grupo.position.copy(POS.leite); cx.grupo.rotation.z = 0; }),
    gelar: () => animar(async () => {
      phm.setImerso(false);
      await T(0.6, () => {});
      await levar(bq.grupo, A_GELO, 26, 1);
    }),
    filtrar: (torta: number) => animar(async () => {
      const g = bq.grupo, V0 = vol, s0 = est0?.solido ?? 0, ate = new THREE.Vector3(POS.buchner.x - 11, 34, POS.buchner.z);
      buch.setPapel('umido'); buch.setVacuo(true);
      phm.setImerso(false);
      await T(0.4, () => {});
      await levar(g, ate, 38, 1);
      await T(0.35, (k) => (g.rotation.z = -1.25 * easeIO(k)));
      buch.setFiltrando(true);
      await T(1.7, (k) => { vol = V0 * (1 - k); pintar(vol, s0); buch.setSolido(torta * k, UMIDO); buch.setFiltrado(0.5 * k, '#cfc765'); });
      buch.setFiltrando(false);
      await T(0.3, (k) => (g.rotation.z = -1.25 * (1 - easeIO(k))));
      await levar(g, VAZIO, 30, 0.8);
    }, () => { bq.grupo.rotation.z = 0; }),
    passarNoFunil: (s: number) => animar(async () => { buch.setVacuo(true); buch.setFiltrando(true); await T(s, () => {}); buch.setFiltrando(false); }),
    pesar: (po: number, seco: boolean) => animar(async () => {
      const g = vProd.grupo;
      buch.setSolido(0, UMIDO);
      vProd.setPo(po, seco ? SECO : UMIDO);
      bal.setPorta(true);
      const porta = new THREE.Vector3(prato.x + 17, prato.y + 0.4, prato.z);
      if (g.position.distanceTo(prato) > 1) { await levar(g, porta, 34, 1.4); await T(0.35, (k) => (g.position.x = porta.x + (prato.x - porta.x) * easeIO(k))); }
    }),
    /** o reagente entra azul e vira violeta onde há proteína */
    testar: () => animar(async () => {
      est.setTubo(0, AZUL); est.setTubo(1, AZUL);
      await T(1, () => {});
      const x = new THREE.Color(AZUL), v = new THREE.Color(VIOLETA), v2 = new THREE.Color('#8d68bd'), m = new THREE.Color();
      await T(1.6, (k) => { est.setTubo(0, `#${m.lerpColors(x, v, k).getHexString()}`); est.setTubo(1, `#${m.lerpColors(x, v2, k).getHexString()}`); });
    }),
    arrumar() { if (!ocupado) bq.grupo.position.copy(casa()); },
    aoT(cb: typeof aoT) { aoT = cb; },
    aoMover(cb: typeof aoMover) { aoMover = cb; },
    aoLeite(cb: () => void) { aoLeite = cb; },
    aoTempo(cb: (dt: number) => void) { aoTempo = cb; },
  };
}
export type CenaCaseina = ReturnType<typeof criarCenaCaseina>;
