// ============================================================
// cenaDureza.ts — a BANCADA 3D da dureza da água com EDTA (bancada A-3).
// Só desenha e anima; quem decide a química é o motor (src/lab/motor/dureza-edta.svelte.ts).
// A tela (Bancada3DDureza.svelte) liga os dois. Molde: cenaTitulacao.ts (A-2); aqui não há
// pHmetro nem béquer: o erlenmeyer fica sob a bureta e o balão de 250 mL na frente.
// Unidade: cm. Tampo da bancada em y = 0.
// ============================================================
import * as THREE from 'three';
import { fosco } from './base';
import { V } from './fabrica';
import { fmt } from '../formato';
import { criarBancadaComum, gestoTorneira } from './bancadaComum';
import { balaoVolumetrico } from './vidraria';
import { balancaAnalitica } from './balanca';
import { espatula, vidroDeRelogio } from './frascoReagente';
import { chapaAgitadora } from './chapa';
import { suporteComBureta } from './bureta';
import { erlenmeyer, alturaParaVolume } from './erlenmeyer';
import { quadroNaParede } from './quadroParede';
import { fluxoBureta } from './titulacaoLogica';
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
  const comum = criarBancadaComum(container, { tampo: { largura: 290, centroX: -25, centroZ: -7 } });
  const { f, mobile, por, reg, setRot, painelPreso, residuos } = comum;
  const { scene, rotulo } = f;

  // ---------------- balança, vidro de relógio, espátula ----------------
  const bal = por(balancaAnalitica(a.balanca as any), POS.balanca);
  bal.setMassa(null);
  const vidroCaco3 = por(vidroDeRelogio(a.vidro_de_relogio), POS.balanca.clone().add(bal.pratoPos), { 'vidro-relogio': 'vidro-caco3' });
  const rotBal = reg('bal', rotulo(bal.grupo, new THREE.Vector3(0, 33.5, 0), 'cima'));
  por(espatula(a.espatula), [-122, 0, 14]);

  // ---------------- frascos de reagente ----------------
  const lr = CENA.rotulos_frascos.itens;
  const frasco = (alvo: string, x: number, forma: 'sólido' | 'líquido', cor: string) => comum.frasco(alvo, lr.find((i) => i.alvo === alvo)!, x, forma, cor);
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
  const { ancora: ancoraLupa, obj: objLupa } = painelPreso(ancora, [5.2, 7, 0]);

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
  let aoGirarTorneira: (a: number) => void = () => {};
  const res = residuos({ bombonas: BOMB, pia: { dados: CENA.pia, pos: PIA_POS }, gestos: { torneira: gestoTorneira(() => abertura, (a) => aoGirarTorneira(a)) } });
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

export type CenaDureza = ReturnType<typeof criarCenaDureza>;
