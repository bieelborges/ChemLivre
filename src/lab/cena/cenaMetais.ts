// ============================================================
// cenaMetais.ts — a BANCADA 3D dos metais-traço por DPASV (bancada A-6b).
// Só desenha e anima; quem decide a química é o motor (src/lab/motor/metais-asv.svelte.ts).
// A tela (Bancada3DMetais.svelte) liga os dois. Molde: cenaFluoreto.ts (A-6a): célula sobre a chapa,
// potenciostato com tela, cilindro de N₂, bombonas de metais e de mercúrio. Unidade: cm. Tampo em y = 0.
// ============================================================
import * as THREE from 'three';
import { fosco } from './base';
import { V } from './fabrica';
import { criarBancadaComum } from './bancadaComum';
import { bequer } from './vidraria';
import { chapaAgitadora } from './chapa';
import { erlenmeyer } from './erlenmeyer';
import { cilindroN2, potenciostato, tampaEletrodos, type CurvaTela, type ModoN2 } from './pecasVoltametria';
import { quadroNaParede } from './quadroParede';
import { alturaNoBequer } from './titulacaoLogica';
import type { TipoResiduo } from './pecasLogica';
import b from '../../data/lab/pecas-chapa-bureta.json';
import dados from '../../data/lab/metais-asv.json';

const CENA = dados.cena;
const JANELA: [number, number] = [dados.simulacao.janela_varredura_V[0], dados.simulacao.janela_varredura_V[1]];
const XB = -34;
const ZB = -10;
const PLACA_Y = 9.7; // topo da placa da chapa
const POS = {
  chapa: new THREE.Vector3(XB + 1.5, 0, ZB + 4),
  recipiente: new THREE.Vector3(XB + 1.5, PLACA_Y, ZB + 0.2),
  potenciostato: new THREE.Vector3(-2, 0, -14),
  cilindro: new THREE.Vector3(24, 0, -14),
};
const PIA_POS = new THREE.Vector3(104, 0, 20);

export interface EstadoCena {
  frascos: Record<'amostra' | 'eletrolito' | 'padrao' | 'hg', number>;
  liquido: { volume_mL: number; hex: string; opacidade: number; agitando: boolean };
  chapa: { ligada: boolean; rpm: number };
  tampaFechada: boolean;
  modoN2: ModoN2;
  tela: { curvas: CurvaTela[]; status: string; marcas: { rotulo: string; e: number }[] };
  residuos: { medidas: boolean; hgDescartado: boolean };
  niveisBombonas: Record<string, number>;
  rotuloCelula: string;
  rotuloN2: string;
}

export function criarCenaMetais(container: HTMLElement) {
  const comum = criarBancadaComum(container, { tampo: { largura: 310, centroX: -15, centroZ: -7 } });
  const { f, mobile, por, reg, setRot, painelPreso, residuos } = comum;
  const { scene, rotulo } = f;

  // ---------------- frascos de reagente ----------------
  const lr = CENA.rotulos_frascos.itens;
  const frasco = (alvo: string, x: number, forma: 'sólido' | 'líquido', cor: string) => comum.frasco(alvo, lr.find((i) => i.alvo === alvo)!, x, forma, cor);
  const X0 = -138;
  const frascos = {
    amostra: frasco('frasco-amostra', X0, 'líquido', '#e6efe9'),
    eletrolito: frasco('frasco-eletrolito', X0 + 13, 'sólido', '#f1f2f4'),
    padrao: frasco('frasco-padrao', X0 + 26, 'líquido', '#eaf2ff'),
    hg: frasco('frasco-hg', X0 + 39, 'líquido', '#cfd5dc'),
  };

  // ---------------- chapa, célula, tampa com eletrodos ----------------
  const chapa = por(chapaAgitadora(b.chapa as any), POS.chapa);
  chapa.setTemperatura(25);
  chapa.setLigada(false);
  chapa.setAgitacao(0);
  const bq = bequer(CENA.celula);
  bq.grupo.position.copy(POS.recipiente);
  scene.add(bq.grupo);
  f.marcar(bq.grupo, 'bequer');
  const rIn = (CENA.celula.diametro_mm - 2 * CENA.celula.parede_min_mm) / 20;
  const hBq = CENA.celula.altura_max_mm / 10;
  const fundoBq = (CENA.celula.parede_min_mm / 10) * 1.5;
  const utilBq = hBq - fundoBq - 0.4;
  const barraBq = new THREE.Mesh(new THREE.CapsuleGeometry(0.2, 1.4, 4, 10).rotateZ(Math.PI / 2), fosco('#f4f4f2', 0.4));
  barraBq.position.y = fundoBq + 0.25;
  bq.grupo.add(barraBq);
  const tampa = por(tampaEletrodos(hBq, fundoBq + 0.9, rIn), POS.recipiente.clone());
  const ancora = new THREE.Group();
  ancora.position.copy(POS.recipiente);
  scene.add(ancora);
  const rotCel = reg('rec', rotulo(ancora, new THREE.Vector3(0, 15, 0), 'cima'));
  const { ancora: ancoraLupa, obj: objLupa } = painelPreso(ancora, [4.2, 6, 0]);
  f.raioFixo.add('chapa-temp').add('chapa-agit').add('chapa-liga');

  // ---------------- potenciostato e cilindro de N₂ ----------------
  const pot = por(potenciostato(CENA.potenciostato as any, JANELA), POS.potenciostato);
  const rotPot = reg('pot', rotulo(pot.grupo, new THREE.Vector3(0, CENA.potenciostato.corpo_cm[1] + 2, 0), 'cima'));
  void rotPot;
  const cil = por(cilindroN2(CENA.cilindro_n2), POS.cilindro);
  const rotN2 = reg('n2', rotulo(cil.grupo, new THREE.Vector3(0, CENA.cilindro_n2.altura_cm + 3, 0), 'cima'));

  // cabos (só aparecem com a tampa fechada) e mangueira de N₂
  const cabos = new THREE.Group();
  scene.add(cabos);
  const tubo = (pts: THREE.Vector3[], r: number, cor: string) => {
    const m = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, r, 6), fosco(cor, 0.7));
    cabos.add(m);
    return m;
  };
  const alvoCabo = POS.potenciostato.clone().add(new THREE.Vector3(-CENA.potenciostato.corpo_cm[0] / 2 + 2, CENA.potenciostato.corpo_cm[1] * 0.6, CENA.potenciostato.corpo_cm[2] / 2 + 0.3));
  (['trabalho', 'referencia', 'contra'] as const).forEach((k, i) => {
    const p0 = POS.recipiente.clone().add(tampa.topos[k]);
    const p1 = alvoCabo.clone().add(new THREE.Vector3(i * 2.2, 0, 0));
    tubo([p0, p0.clone().add(new THREE.Vector3(0.5, 2.5 + i * 0.6, 0)), p1.clone().add(new THREE.Vector3(-6, 3 + i, 2)), p1], 0.1, ['#c43c3c', '#1c1c1c', '#2f5fb8'][i]);
  });
  const n2a = POS.cilindro.clone().add(cil.topoRegulador);
  const n2b = POS.recipiente.clone().add(tampa.topos.n2);
  tubo([n2a, n2a.clone().add(new THREE.Vector3(-4, -6, 6)), n2b.clone().add(new THREE.Vector3(5, 4, 6)), n2b], 0.14, '#7aa6d6');

  // ---------------- resíduos: 2 bombonas + pia; itens arrastáveis ----------------
  const BOMB = [
    { tipo: 'metais pesados' as TipoResiduo, id: 'metais', x: 52, cor: '#8a6d3b' },
    { tipo: 'mercúrio selado' as unknown as TipoResiduo, id: 'mercurio', x: 69, cor: '#b83a3a' },
  ];
  const res = residuos({ bombonas: BOMB, pia: { dados: CENA.pia, pos: PIA_POS } });
  const resCelula = erlenmeyer({ volume_mL: 125 });
  resCelula.setNivel(0.5);
  resCelula.setCor('#dfe8ee', 0.5);
  por({ grupo: resCelula.grupo, alvos: { 'res-celula': resCelula.grupo }, atualizar: resCelula.atualizar, destruir: resCelula.destruir }, [12, 0, 26]);

  // ---------------- quadros nas paredes ----------------
  const QX = [-118, -76, -10, 38];
  dados.quadros.itens.forEach((q, i) => {
    f.adicionarPeca(quadroNaParede({ titulo: q.titulo, texto: q.curto, largura: 34, altura: 24, posicao: [QX[i], 64], alvo: q.alvo, tipo: i % 2 ? 'branco' : 'negro' }));
  });

  // ---------------- câmera ----------------
  f.registrarVisao('geral', () => (mobile() ? V([-5, 85, 225], [-5, 28, -8]) : V([-10, 95, 235], [-10, 30, -8])));
  f.registrarVisao('quadros', () => (mobile() ? V([-30, 80, 190], [-30, 56, -40]) : V([-30, 70, 190], [-30, 56, -40])));
  f.controls.maxDistance = 440;
  f.iniciarCamera();

  // ---------------- gestos: arrastar resíduos ----------------
  let agit = false;

  f.aoQuadro((dt) => {
    barraBq.rotation.y += agit ? dt * 25 : 0;
  });

  // ---------------- aplicar o estado do motor ----------------
  let ultimaCor = '';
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
      tampa.setAlturaLiquido(fundoBq + (vol <= 0.05 ? 0 : Math.min(h, utilBq)));
    }
    agit = e.liquido.agitando;
    setRot(rotCel, e.rotuloCelula);
    chapa.setLigada(e.chapa.ligada);
    chapa.setAgitacao(e.chapa.rpm);
    tampa.setFechada(e.tampaFechada);
    tampa.setModoN2(e.modoN2);
    cabos.visible = e.tampaFechada;
    cil.setValvula(e.modoN2);
    setRot(rotN2, e.rotuloN2);
    pot.setTela(e.tela.curvas, e.tela.status, e.tela.marcas);
    resCelula.grupo.visible = e.residuos.medidas;
    frascos.hg.grupo.visible = !e.residuos.hgDescartado;
    res.setNiveis(e.niveisBombonas);
  }

  return {
    ...comum.api,
    aplicar,
    ancoraLupa,
    mostrarLupa(on: boolean) { objLupa.visible = on; },
  };
}

export type CenaMetais = ReturnType<typeof criarCenaMetais>;
