// ============================================================
// cenaFluoreto.ts — a BANCADA 3D do fluoreto com eletrodo íon-seletivo (bancada A-6a).
// Só desenha e anima; quem decide a química é o motor (src/lab/motor/fluoreto-ise.svelte.ts).
// A tela (Bancada3DFluoreto.svelte) liga os dois. Molde: cenaTitulacao.ts (A-2): mesmo béquer,
// chapa e medidor (agora em mV); sem bureta nem balança. Unidade: cm. Tampo da bancada em y = 0.
// ============================================================
import * as THREE from 'three';
import { fosco } from './base';
import { V } from './fabrica';
import { criarBancadaComum } from './bancadaComum';
import { bequer } from './vidraria';
import { chapaAgitadora } from './chapa';
import { erlenmeyer, provetaGraduada } from './erlenmeyer';
import { phmetro } from './phmetroPia';
import { quadroNaParede } from './quadroParede';
import { alturaNoBequer } from './titulacaoLogica';
import type { TipoResiduo } from './pecasLogica';
import b from '../../data/lab/pecas-chapa-bureta.json';
import dados from '../../data/lab/fluoreto-ise.json';

const CENA = dados.cena;
const XB = -34;
const ZB = -10;
const PLACA_Y = 9.7; // topo da placa da chapa
const POS = {
  chapa: new THREE.Vector3(XB + 1.5, 0, ZB + 4),
  phmetro: new THREE.Vector3(XB + 3, 0, ZB + 0.2),
  recipiente: new THREE.Vector3(XB + 1.5, PLACA_Y, ZB + 0.2),
};
const PIA_POS = new THREE.Vector3(76, 0, 20);

export interface EstadoCena {
  frascos: Record<'p01' | 'p1' | 'p10' | 'tisab' | 'amostra' | 'acido' | 'base', number>;
  proveta_mL: number;
  liquido: { volume_mL: number; hex: string; opacidade: number; agitando: boolean };
  chapa: { ligada: boolean; rpm: number };
  /** texto do visor em mV (null = eletrodo fora da solução) */
  visor: { texto: string | null; imerso: boolean; status: string };
  residuos: { medidas: boolean };
  niveisBombonas: Record<string, number>;
  rotuloBequer: string;
}

export function criarCenaFluoreto(container: HTMLElement) {
  const comum = criarBancadaComum(container, { tampo: { largura: 290, centroX: -25, centroZ: -7 } });
  const { f, mobile, por, reg, setRot, painelPreso, residuos } = comum;
  const { scene, rotulo } = f;

  // ---------------- frascos de reagente e proveta ----------------
  const lr = CENA.rotulos_frascos.itens;
  const frasco = (alvo: string, x: number, cor: string) => comum.frasco(alvo, lr.find((i) => i.alvo === alvo)!, x, 'líquido', cor);
  const X0 = -138;
  const frascos = {
    p01: frasco('frasco-p01', X0, '#eaf2ff'),
    p1: frasco('frasco-p1', X0 + 13, '#eaf2ff'),
    p10: frasco('frasco-p10', X0 + 26, '#eaf2ff'),
    tisab: frasco('frasco-tisab', X0 + 39, '#f3efe0'),
    amostra: frasco('frasco-amostra', X0 + 52, '#e6efe9'),
    acido: frasco('frasco-acido', X0 + 65, '#eef3f8'),
    base: frasco('frasco-base', X0 + 78, '#eef3f8'),
  };
  const prov = por(provetaGraduada((b.proveta.variantes as any)['50']), [-47, 0, -6]);
  prov.setCor('#dce9f7', 0.45);
  prov.setNivel(25 / 50);
  const rotProv = reg('prov', rotulo(prov.grupo, new THREE.Vector3(0, 25, 0), 'cima'));
  setRot(rotProv, 'água desionizada');

  // ---------------- chapa, béquer, medidor ----------------
  const chapa = por(chapaAgitadora(b.chapa as any), POS.chapa);
  chapa.setTemperatura(25);
  chapa.setLigada(false);
  chapa.setAgitacao(0);
  const bq = bequer(CENA.bequer_100mL);
  bq.grupo.position.copy(POS.recipiente);
  scene.add(bq.grupo);
  f.marcar(bq.grupo, 'bequer');
  const rIn = (CENA.bequer_100mL.diametro_mm - 2 * CENA.bequer_100mL.parede_min_mm) / 20;
  const hBq = CENA.bequer_100mL.altura_max_mm / 10;
  const fundoBq = (CENA.bequer_100mL.parede_min_mm / 10) * 1.5;
  const utilBq = hBq - fundoBq - 0.4;
  const barraBq = new THREE.Mesh(new THREE.CapsuleGeometry(0.22, 1.7, 4, 10).rotateZ(Math.PI / 2), fosco('#f4f4f2', 0.4));
  barraBq.position.y = fundoBq + 0.28;
  bq.grupo.add(barraBq);
  const ancora = new THREE.Group();
  ancora.position.copy(POS.recipiente);
  scene.add(ancora);
  const rotRec = reg('rec', rotulo(ancora, new THREE.Vector3(0, 12.5, 0), 'cima'));
  const { ancora: ancoraLupa, obj: objLupa } = painelPreso(ancora, [4.4, 7, 0]);
  f.raioFixo.add('chapa-temp').add('chapa-agit').add('chapa-liga');
  const phm = por(phmetro(CENA.phmetro as any, PLACA_Y + 0.9, 'mV · ISE F⁻'), POS.phmetro);
  const rotPh = reg('ph', rotulo(phm.grupo, new THREE.Vector3(phm.corpoPos.x, 11.5, phm.corpoPos.z), 'cima'));

  // ---------------- resíduos: 2 bombonas + pia; itens arrastáveis ----------------
  const BOMB = [
    { tipo: 'fluoretos aquosos' as unknown as TipoResiduo, id: 'fluoretos', x: 22, cor: '#7a5fc4' },
    { tipo: 'ácidos/bases aquosos' as TipoResiduo, id: 'aquosos', x: 39, cor: '#2f7bbf' },
  ];
  const res = residuos({ bombonas: BOMB, pia: { dados: CENA.pia, pos: PIA_POS } });
  const resMedidas = erlenmeyer({ volume_mL: 125 });
  resMedidas.setNivel(0.6);
  resMedidas.setCor('#dfe8ee', 0.5);
  por({ grupo: resMedidas.grupo, alvos: { 'res-medidas': resMedidas.grupo }, atualizar: resMedidas.atualizar, destruir: resMedidas.destruir }, [12, 0, 26]);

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

  // ---------------- estado local ----------------
  let agit = false;
  let tVis = 0;
  let textoAlvo: string | null = null;
  let status = '';
  let ultimaCor = '';


  // ---------------- laço por quadro: barra girando; visor "respira" ----------------
  f.aoQuadro((dt, t) => {
    barraBq.rotation.y += agit ? dt * 25 : 0;
    tVis += dt;
    if (textoAlvo === null) phm.setTexto('mV –––,–', status);
    else if (tVis > 0.45) {
      tVis = 0;
      phm.setTexto(textoAlvo, status);
    }
    void t;
  });

  // ---------------- aplicar o estado do motor ----------------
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
    }
    agit = e.liquido.agitando;
    setRot(rotRec, e.rotuloBequer);
    chapa.setLigada(e.chapa.ligada);
    chapa.setAgitacao(e.chapa.rpm);
    phm.setImerso(e.visor.imerso);
    textoAlvo = e.visor.texto;
    status = e.visor.status;
    setRot(rotPh, e.visor.texto === null ? '' : `<b>${e.visor.texto}</b>`);
    resMedidas.grupo.visible = e.residuos.medidas;
    res.setNiveis(e.niveisBombonas);
  }

  return {
    ...comum.api,
    aplicar,
    ancoraLupa,
    mostrarLupa(on: boolean) { objLupa.visible = on; },
  };
}

export type CenaFluoreto = ReturnType<typeof criarCenaFluoreto>;
