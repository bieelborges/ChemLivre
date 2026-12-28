// ============================================================
// cenaGlicina.ts — a BANCADA 3D da titulação da glicina. Só desenha e anima; a química é do motor
// (src/lab/motor/titulacao-glicina.svelte.ts). Bureta, chapa e pHmetro na mesma montagem da titulação ácido-base.
// Unidade: cm. Tampo em y = 0. Peça nova: cubaEletroforese.ts.
// ============================================================
import * as THREE from 'three';
import { easeIO, fosco } from './base';
import { V } from './fabrica';
import { fmt } from '../formato';
import { criarBancadaComum, gestoTorneira } from './bancadaComum';
import { bequer } from './vidraria';
import { chapaAgitadora } from './chapa';
import { suporteComBureta } from './bureta';
import { phmetro } from './phmetroPia';
import { cubaEletroforese } from './cubaEletroforese';
import { quadroNaParede } from './quadroParede';
import { alturaNoBequer, fluxoBureta } from './titulacaoLogica';
import b from '../../data/lab/pecas-chapa-bureta.json';
import dados from '../../data/lab/titulacao-glicina.json';

const SIM = dados.simulacao;
const CENA = dados.cena;
const PLACA_Y = 9.7; // topo da placa da chapa
const XB = -30;
const ZB = -10;
const POS_BQ = new THREE.Vector3(XB + 1.5, PLACA_Y, ZB + 0.2);
const X_CUBA = 48;

export interface EstadoCena {
  niveis: { glicina: number; hcl: number; naoh: number };
  volume_mL: number;
  agitando: boolean;
  bureta: { restantes_mL: number; abertura: number; cheia: boolean };
  ph: { valor: number | null; imerso: boolean; bolha: boolean; status: string };
  niveisBombonas: Record<string, number>;
}

export function criarCenaGlicina(container: HTMLElement) {
  const comum = criarBancadaComum(container, { tampo: { largura: 250, centroX: 22, centroZ: -7 } });
  const { f, T, mobile, por, reg, setRot, residuos } = comum;
  const { scene, rotulo } = f;

  // ---------------- frascos ----------------
  const seg = dados.reagentes_seguranca.lista;
  const fr = {
    glicina: comum.frasco('frasco-glicina', seg[0], -82, 'líquido', '#eef3f8'),
    hcl: comum.frasco('frasco-hcl', seg[1], -69, 'líquido', '#f2f4ee'),
    naoh: comum.frasco('frasco-naoh', seg[2], -56, 'líquido', '#eaf2ff'),
  };

  // ---------------- chapa, béquer, bureta, pHmetro ----------------
  const chapa = por(chapaAgitadora(b.chapa as any), [XB + 1.5, 0, ZB + 4]);
  chapa.setTemperatura(25);
  chapa.setLigada(false);
  chapa.setAgitacao(0);
  const bq = bequer(CENA.bequer_150mL);
  bq.grupo.position.copy(POS_BQ);
  bq.setCor('#d6e6f6', 0.42);
  scene.add(bq.grupo);
  f.marcar(bq.grupo, 'bequer');
  const parede = CENA.bequer_150mL.parede_min_mm / 10;
  const rIn = CENA.bequer_150mL.diametro_mm / 20 - parede;
  const fundo = parede * 1.5;
  const util = CENA.bequer_150mL.altura_max_mm / 10 - fundo - 0.4;
  const barra = new THREE.Mesh(new THREE.CapsuleGeometry(0.22, 1.7, 4, 10).rotateZ(Math.PI / 2), fosco('#f4f4f2', 0.4));
  barra.position.y = fundo + 0.28;
  bq.grupo.add(barra);
  const rotBq = reg('bq', rotulo(bq.grupo, new THREE.Vector3(0, 10.5, 0), 'cima'));

  const bur = por(suporteComBureta({ volume_mL: 50, altura_ponta_ao_tampo_cm: CENA.bureta.altura_ponta_ao_tampo_cm }), [XB, 0, ZB]);
  // a base do suporte atrapalharia a chapa: encolhe e vai para trás da haste
  const sup = bur.alvos.suporte as THREE.Group;
  sup.children.forEach((o) => { if (o.position.y < 0 && o.position.z === 6) o.visible = false; });
  const baseSup = sup.children[0];
  baseSup.position.z = -13;
  baseSup.scale.set(0.8, 1, 0.32);
  const rotBur = reg('bur', rotulo(bur.grupo, new THREE.Vector3(2.4, bur.geometria.yTorneira - 2.5, 0), 'cima'));
  f.raioFixo.add('chapa-temp').add('chapa-agit').add('chapa-liga').add('torneira');

  const phm = por(phmetro(CENA.phmetro as any, PLACA_Y + 0.75), [XB + 3, 0, ZB + 0.2]);
  const rotPh = reg('ph', rotulo(phm.grupo, new THREE.Vector3(phm.corpoPos.x, 11.5, phm.corpoPos.z), 'cima'));
  // bolha de ar presa no bulbo (acompanha o eletrodo)
  const bolha = new THREE.Mesh(new THREE.SphereGeometry(0.34, 16, 12), new THREE.MeshPhysicalMaterial({ color: '#ffffff', transparent: true, opacity: 0.75, roughness: 0.05, clearcoat: 1 }));
  bolha.position.set(0.3, -CENA.phmetro.eletrodo_comprimento_cm + 0.12, 0.42);
  phm.alvos!.eletrodo.add(bolha);

  // ---------------- cuba de eletroforese ----------------
  const cuba = por(cubaEletroforese(CENA.cuba_eletroforese), [X_CUBA, 0, 4]);
  cuba.setMancha(0);

  // ---------------- resíduos ----------------
  let abertura = 0;
  let aoGirarTorneira: (a: number) => void = () => {};
  const res = residuos({
    bombonas: [
      { tipo: 'ácidos/bases aquosos', id: 'aquoso', x: 80, cor: '#2f7bbf' },
      { tipo: 'orgânico não halogenado', id: 'organico', x: 97, cor: '#e0702b' },
    ],
    pia: { dados: CENA.pia, pos: new THREE.Vector3(122, 0, 14) },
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
  let est: EstadoCena | null = null;
  let aoDosar: (mL: number, jorro: boolean) => void = () => {};
  let gotaAc = 0;
  let Vv = 0;
  let tPisca = 0;
  f.aoQuadro((dt, t) => {
    if (!est) return;
    const fl = fluxoBureta(abertura, SIM.jorro_acima_de_abertura, SIM.volume_gota_mL);
    if (est.bureta.cheia && est.bureta.restantes_mL > 0.001 && fl.mLporSeg > 0) {
      gotaAc += dt * fl.gotasPorSeg;
      while (gotaAc >= 1) { gotaAc -= 1; bur.gota(); }
      aoDosar(Math.min(est.bureta.restantes_mL, fl.mLporSeg * Math.min(dt, 0.1)), fl.jorro);
    }
    if (est.agitando) barra.rotation.y += dt * 25;
    if (Math.abs(Vv - est.volume_mL) > 0.02) {
      Vv += (est.volume_mL - Vv) * Math.min(1, dt * 5);
      if (Math.abs(Vv - est.volume_mL) <= 0.02) Vv = est.volume_mL;
      const h = Math.min(util, alturaNoBequer(Vv, rIn));
      bq.setNivel(Vv <= 0.05 ? 0 : h / util);
      bur.setAlturaQueda(PLACA_Y + fundo + h + 0.05);
    }
    // o visor "respira" como o real; com bolha, pula
    tPisca += dt;
    if (est.ph.valor !== null && tPisca > 0.45) {
      tPisca = 0;
      phm.setLeitura(Math.round((est.ph.valor + Math.sin(t * 7.3) * (est.ph.bolha ? 0.2 : 0.006)) * 100) / 100, est.ph.status);
    }
  });

  function aplicar(e: EstadoCena) {
    est = e;
    for (const k of Object.keys(fr) as (keyof typeof fr)[]) fr[k].setNivel(e.niveis[k]);
    barra.visible = e.volume_mL > 0.3;
    chapa.setLigada(e.agitando);
    chapa.setAgitacao(e.agitando ? 400 : 0);
    abertura = e.bureta.abertura;
    bur.setTorneira(abertura);
    bur.setVolume(e.bureta.cheia ? e.bureta.restantes_mL : 0);
    setRot(rotBur, e.bureta.cheia ? `NaOH gasto: <b>${fmt(SIM.volume_bureta_mL - e.bureta.restantes_mL, 2)} mL</b>` : '');
    setRot(rotBq, e.volume_mL > 0.05 ? `béquer: <b>${fmt(e.volume_mL, 1)} mL</b>` : '');
    phm.setImerso(e.ph.imerso);
    bolha.visible = e.ph.bolha;
    if (e.ph.valor === null) phm.setLeitura(null, e.ph.status);
    setRot(rotPh, e.ph.valor === null ? '' : `pH = <b>${fmt(e.ph.valor, 2)}</b>`);
    res.setNiveis(e.niveisBombonas);
  }

  let corrida = 0;
  return {
    ...comum.api,
    aplicar,
    aoDosar(cb: (mL: number, jorro: boolean) => void) { aoDosar = cb; },
    aoGirarTorneira(cb: (a: number) => void) { aoGirarTorneira = cb; },
    gota: () => bur.gota(),
    /** liga a fonte e leva a mancha da origem até x (−1 cátodo … +1 ânodo) */
    async correrFita(pH: number, x: number) {
      const minha = ++corrida;
      cuba.setMancha(0);
      cuba.setFonte(true, `pH ${pH} ligada`);
      await T(2, (k) => { if (minha === corrida) cuba.setMancha(x * easeIO(k)); });
      if (minha === corrida) cuba.setFonte(false, `pH ${pH} fim`);
    },
    fitaNova(pH: number | null) { corrida++; cuba.setMancha(0); cuba.setFonte(false, pH === null ? 'desligada' : `pH ${pH}`); },
  };
}
export type CenaGlicina = ReturnType<typeof criarCenaGlicina>;
