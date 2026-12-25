// ============================================================
// cenaTitulacao.ts — a BANCADA 3D da titulação ácido-base (bancada A-2).
// Só desenha e anima; quem decide a química é o motor
// (src/lab/motor/titulacao-acido-base.svelte.ts). A tela (Bancada3DTitulacao.svelte)
// liga os dois. Peças e lógica de gestos reaproveitadas de cenaAlAcac.ts; o béquer e o
// erlenmeyer ficam no MESMO lugar, sob a bureta (aparece o que está em uso).
// Unidade: cm. Tampo da bancada em y = 0.
// ============================================================
import * as THREE from 'three';
import { fosco } from './base';
import { V } from './fabrica';
import { fmt } from '../formato';
import { criarBancadaComum, gestoTorneira } from './bancadaComum';
import { bequer } from './vidraria';
import { balancaAnalitica } from './balanca';
import { espatula, vidroDeRelogio } from './frascoReagente';
import { chapaAgitadora } from './chapa';
import { suporteComBureta } from './bureta';
import { erlenmeyer, alturaParaVolume, provetaGraduada } from './erlenmeyer';
import { phmetro } from './phmetroPia';
import { quadroNaParede } from './quadroParede';
import { alturaNoBequer, fluxoBureta } from './titulacaoLogica';
import a from '../../data/lab/pecas-balanca-frascos.json';
import b from '../../data/lab/pecas-chapa-bureta.json';
import dados from '../../data/lab/titulacao-acido-base.json';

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
  phmetro: new THREE.Vector3(XB + 3, 0, ZB + 0.2),
  recipiente: new THREE.Vector3(XB + 1.5, PLACA_Y, ZB + 0.2),
};
const PIA_POS = new THREE.Vector3(76, 0, 20);

export type RecipienteEmUso = 'erlenmeyer' | 'bequer';
export interface EstadoCena {
  frascos: { khp: number; naoh: number; h3po4: number; bcg: number; pp: number };
  balanca: { leitura: number; porta: boolean; khpNoVidro: number };
  proveta_mL: number;
  recipiente: RecipienteEmUso;
  liquido: { volume_mL: number; hex: string; opacidade: number; agitando: boolean };
  chapa: { ligada: boolean; rpm: number };
  bureta: { restantes_mL: number; abertura: number; cheia: boolean; leitura: number };
  ph: { valor: number | null; imerso: boolean; status: string };
  residuos: { titulado: boolean; indicadorDescartado: boolean };
  niveisBombonas: Record<string, number>;
}

export function criarCenaTitulacao(container: HTMLElement) {
  const comum = criarBancadaComum(container, { tampo: { largura: 290, centroX: -25, centroZ: -7 } });
  const { f, mobile, por, reg, setRot, painelPreso, residuos } = comum;
  const { scene, rotulo } = f;

  // ---------------- balança, vidro de relógio, espátula ----------------
  const bal = por(balancaAnalitica(a.balanca as any), POS.balanca);
  bal.setMassa(null);
  const vidroKhp = por(vidroDeRelogio(a.vidro_de_relogio), POS.balanca.clone().add(bal.pratoPos), { 'vidro-relogio': 'vidro-khp' });
  const rotBal = reg('bal', rotulo(bal.grupo, new THREE.Vector3(0, 33.5, 0), 'cima'));
  por(espatula(a.espatula), [-122, 0, 14]);

  // ---------------- frascos de reagente e proveta ----------------
  const lr = CENA.rotulos_frascos.itens;
  const frasco = (alvo: string, x: number, forma: 'sólido' | 'líquido', cor: string) => comum.frasco(alvo, lr.find((i) => i.alvo === alvo)!, x, forma, cor);
  const frKhp = frasco('frasco-khp', -112, 'sólido', '#f1f2f4');
  const frNaoh = frasco('frasco-naoh', -99, 'líquido', '#eaf2ff');
  const frH3po4 = frasco('frasco-h3po4', -86, 'líquido', '#eef3f8');
  const frBcg = frasco('frasco-bcg', -73, 'líquido', '#d8c84a');
  const frPp = frasco('frasco-pp', -60, 'líquido', '#e9eef2');
  const prov = por(provetaGraduada((b.proveta.variantes as any)['50']), [-47, 0, -6]);
  prov.setCor('#dce9f7', 0.45);
  const rotProv = reg('prov', rotulo(prov.grupo, new THREE.Vector3(0, 25, 0), 'cima'));

  // ---------------- chapa, recipientes, bureta, pHmetro ----------------
  const chapa = por(chapaAgitadora(b.chapa as any), POS.chapa);
  chapa.setTemperatura(25);
  chapa.setLigada(false);
  chapa.setAgitacao(0);
  const bq = bequer(CENA.bequer_100mL);
  bq.grupo.position.copy(POS.recipiente);
  scene.add(bq.grupo);
  f.marcar(bq.grupo, 'bequer');
  const erl = erlenmeyer({ volume_mL: 125 });
  por({ grupo: erl.grupo, alvos: { erlenmeyer: erl.grupo }, atualizar: erl.atualizar, destruir: erl.destruir }, POS.recipiente.clone());
  const rIn = (CENA.bequer_100mL.diametro_mm - 2 * CENA.bequer_100mL.parede_min_mm) / 20;
  const hBq = CENA.bequer_100mL.altura_max_mm / 10;
  const fundoBq = (CENA.bequer_100mL.parede_min_mm / 10) * 1.5;
  const utilBq = hBq - fundoBq - 0.4;
  const barraMat = fosco('#f4f4f2', 0.4);
  const barraGeo = new THREE.CapsuleGeometry(0.22, 1.7, 4, 10).rotateZ(Math.PI / 2);
  const barraBq = new THREE.Mesh(barraGeo, barraMat);
  barraBq.position.y = fundoBq + 0.28;
  bq.grupo.add(barraBq);
  const barraErl = new THREE.Mesh(barraGeo, barraMat);
  barraErl.position.y = erl.geometria.yFundo + 0.28;
  erl.grupo.add(barraErl);
  // âncora comum (rótulo do recipiente e lupa), no lugar do recipiente em uso
  const ancora = new THREE.Group();
  ancora.position.copy(POS.recipiente);
  scene.add(ancora);
  const rotRec = reg('rec', rotulo(ancora, new THREE.Vector3(0, 15.5, 0), 'cima'));
  const { ancora: ancoraLupa, obj: objLupa } = painelPreso(ancora, [4.4, 7, 0]);

  const bur = por(suporteComBureta({ volume_mL: 50, altura_ponta_ao_tampo_cm: CENA.bureta.altura_ponta_ao_tampo_cm }), POS.bureta);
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

  // ---------------- resíduos: 2 bombonas + pia; itens arrastáveis ----------------
  const BOMB = [
    { tipo: 'ácidos/bases aquosos' as const, id: 'aquoso', x: 22, cor: '#2f7bbf' },
    { tipo: 'orgânico não halogenado' as const, id: 'organico', x: 39, cor: '#e0702b' },
  ];
  let aoGirarTorneira: (a: number) => void = () => {};
  const res = residuos({ bombonas: BOMB, pia: { dados: CENA.pia, pos: PIA_POS }, gestos: { torneira: gestoTorneira(() => abertura, (a) => aoGirarTorneira(a)) } });
  const resTitulado = erlenmeyer({ volume_mL: 125 });
  resTitulado.setNivel(0.6);
  resTitulado.setCor('#e8d3e2', 0.5);
  por({ grupo: resTitulado.grupo, alvos: { 'res-titulado': resTitulado.grupo }, atualizar: resTitulado.atualizar, destruir: resTitulado.destruir }, [12, 0, 26]);

  // ---------------- quadros nas paredes ----------------
  const QX = [-118, -76, -10, 38];
  dados.quadros.itens.forEach((q, i) => {
    f.adicionarPeca(quadroNaParede({ titulo: q.titulo, texto: q.curto, largura: 34, altura: 24, posicao: [QX[i], 64], alvo: q.alvo, tipo: i % 2 ? 'branco' : 'negro' }));
  });

  // ---------------- câmera ----------------
  f.registrarVisao('geral', () => (mobile() ? V([-20, 85, 215], [-20, 28, -8]) : V([-25, 95, 225], [-25, 30, -8])));
  f.registrarVisao('quadros', () => (mobile() ? V([-30, 80, 190], [-30, 56, -40]) : V([-30, 70, 190], [-30, 56, -40])));
  f.controls.maxDistance = 420;
  f.iniciarCamera();

  // ---------------- estado local da cena ----------------
  let rec: RecipienteEmUso = 'erlenmeyer';
  let agit = false;
  let abertura = 0;
  let cheia = false;
  let restantes = 0;
  let gotaAc = 0;
  let aoDosar: (mL: number, jorro: boolean) => void = () => {};
  let tPhPisca = 0;
  let phAlvo: number | null = null;
  let phExib: number | null = null;
  let phStatus = '';
  let ultimaCor = '';


  // ---------------- laço por quadro ----------------
  f.aoQuadro((dt, t) => {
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
    const girando = agit;
    (rec === 'bequer' ? barraBq : barraErl).rotation.y += girando ? dt * 25 : 0;
    // visor do pHmetro: a leitura "respira" um pouco, como a real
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
  });

  // ---------------- nível e cor do líquido no recipiente em uso ----------------
  function setLiquido(vol: number, hex: string, op: number) {
    const ativoBq = rec === 'bequer';
    const outro = ativoBq ? erl : bq;
    outro.setNivel(0);
    const barraAtiva = ativoBq ? barraBq : barraErl;
    (ativoBq ? barraErl : barraBq).visible = false;
    barraAtiva.visible = vol > 0.3;
    let yLiquido: number;
    if (ativoBq) {
      const h = alturaNoBequer(vol, rIn);
      bq.setNivel(vol <= 0.05 ? 0 : Math.min(1, h / utilBq));
      yLiquido = POS.recipiente.y + fundoBq + (vol <= 0.05 ? 0 : Math.min(h, utilBq));
    } else {
      erl.setVolume_mL(vol <= 0.05 ? 0 : vol);
      yLiquido = POS.recipiente.y + erl.geometria.yFundo + (vol <= 0.05 ? 0 : alturaParaVolume(erl.geometria, vol));
    }
    (ativoBq ? bq : erl).setCor(hex, op);
    bur.setAlturaQueda(yLiquido - POS.bureta.y + 0.05);
  }

  // ---------------- aplicar o estado do motor ----------------
  function aplicar(e: EstadoCena) {
    frKhp.setNivel(e.frascos.khp);
    frNaoh.setNivel(e.frascos.naoh);
    frH3po4.setNivel(e.frascos.h3po4);
    frBcg.setNivel(e.frascos.bcg);
    frPp.setNivel(e.frascos.pp);
    // balança
    bal.setMassa(e.balanca.leitura);
    bal.setPorta(e.balanca.porta);
    vidroKhp.setPo(Math.min(1, e.balanca.khpNoVidro / 1), '#fbfbf8');
    setRot(rotBal, `m = <b>${fmt(e.balanca.leitura, 4)} g</b>`);
    prov.setNivel(e.proveta_mL / 50);
    setRot(rotProv, `água <b>${fmt(e.proveta_mL, 0)} mL</b>`);
    // recipiente em uso
    rec = e.recipiente;
    erl.grupo.visible = rec === 'erlenmeyer';
    bq.grupo.visible = rec === 'bequer';
    const chave = `${rec}${e.liquido.hex}${e.liquido.opacidade.toFixed(2)}${e.liquido.volume_mL.toFixed(2)}`;
    if (chave !== ultimaCor) {
      ultimaCor = chave;
      setLiquido(e.liquido.volume_mL, e.liquido.hex, e.liquido.opacidade);
    }
    agit = e.liquido.agitando;
    setRot(rotRec, e.liquido.volume_mL > 0.05 ? `${rec === 'bequer' ? 'béquer' : 'erlenmeyer'}: <b>${fmt(e.liquido.volume_mL, 1)} mL</b>${e.ph.valor !== null && e.ph.imerso ? ` · pH <b>${fmt(e.ph.valor, 2)}</b>` : ''}` : '');
    chapa.setLigada(e.chapa.ligada);
    chapa.setAgitacao(e.chapa.rpm);
    // bureta
    cheia = e.bureta.cheia;
    restantes = e.bureta.restantes_mL;
    bur.setVolume(e.bureta.cheia ? e.bureta.restantes_mL : 0);
    abertura = e.bureta.abertura;
    setRot(rotBur, e.bureta.cheia ? `leitura = <b>${fmt(e.bureta.leitura, 2)} mL</b>` : '');
    // pHmetro
    phm.setImerso(e.ph.imerso);
    phAlvo = e.ph.valor;
    phStatus = e.ph.status;
    if (e.ph.valor === null) phm.setLeitura(null, e.ph.status);
    setRot(rotPh, e.ph.valor === null ? '' : `pH = <b>${fmt(e.ph.valor, 2)}</b>`);
    // resíduos
    resTitulado.grupo.visible = e.residuos.titulado;
    frPp.grupo.visible = !e.residuos.indicadorDescartado;
    res.setNiveis(e.niveisBombonas);
  }

  return {
    ...comum.api,
    aplicar,
    ancoraLupa,
    aoDosar(cb: (mL: number, jorro: boolean) => void) { aoDosar = cb; },
    aoGirarTorneira(cb: (a: number) => void) { aoGirarTorneira = cb; },
    mostrarLupa(on: boolean) { objLupa.visible = on; },
    setPortaBalanca: (on: boolean) => bal.setPorta(on),
    /** gota avulsa (botão "1 gota") */
    gota: () => bur.gota(),
  };
}

export type CenaTitulacao = ReturnType<typeof criarCenaTitulacao>;
