// ============================================================
// cenaCrioscopia.ts — a BANCADA 3D da crioscopia. Só desenha e anima; a química é do motor
// (src/lab/motor/crioscopia.svelte.ts). Peças novas: tuboCrioscopia.ts e capela.ts.
// Unidade: cm. Tampo em y = 0.
// ============================================================
import * as THREE from 'three';
import { easeIO, liquidoMat } from './base';
import { V } from './fabrica';
import { criarBancadaComum, type GestoDeObjeto } from './bancadaComum';
import { balancaAnalitica } from './balanca';
import { vidroDeRelogio } from './frascoReagente';
import { bequer } from './vidraria';
import { banhoDeGelo } from './chapa';
import { capela } from './capela';
import { camisaDeAr, tuboCrioscopia } from './tuboCrioscopia';
import { termometroDigital, type TelaTermometro } from './termometroDigital';
import { quadroNaParede } from './quadroParede';
import { fmt } from '../formato';
import pesos from '../../data/lab/pecas-balanca-frascos.json';
import pecas from '../../data/lab/pecas-chapa-bureta.json';
import dados from '../../data/lab/crioscopia.json';

const CENA = dados.cena;
const CAPELA = new THREE.Vector3(-84, 0, -6);
const BALANCA = new THREE.Vector3(-70, 0.2, -8);
const GELO = new THREE.Vector3(14, 0, 2);
const SUPORTE = new THREE.Vector3(-20, 0, 12);
const APOIO = { diametro_mm: 50, altura_max_mm: 70, parede_min_mm: 0.9 };
const NO_SUPORTE = SUPORTE.clone().setY(0.25);
const NO_GELO = GELO.clone().setY(1.7);
const ENCHER = new THREE.Vector3(-95, 0.3, 8);
const VIDRO_CASA = new THREE.Vector3(-40, 0, 12);

export interface EstadoCena {
  /** g de cicloexano no tubo */
  solvente: number | null;
  solido: number;
  parede: boolean;
  onde: 'suporte' | 'gelo';
  agitando: boolean;
  /** pó na barquinha */
  po: number;
  tela: TelaTermometro;
  rotTubo: string;
  niveis: { ciclo: number; naftaleno: number; desconhecido: number };
  niveisBombonas: Record<string, number>;
}

export function criarCenaCrioscopia(container: HTMLElement) {
  const comum = criarBancadaComum(container, { tampo: { largura: 250, centroX: 8, centroZ: -7 } });
  const { f, T, mobile, por, reg, setRot, residuos } = comum;

  // ---------------- capela: frascos e balança ----------------
  por(capela(CENA.capela), CAPELA);
  const seg = dados.reagentes_seguranca.lista;
  const fr = {
    ciclo: comum.frasco('frasco-ciclo', seg[0], -108, 'líquido', '#eef3f8', -10),
    naftaleno: comum.frasco('frasco-naftaleno', seg[1], -99.5, 'sólido', '#fbfbf8', -10),
    desconhecido: comum.frasco('frasco-desconhecido', seg[2], -91, 'sólido', '#f6f4ea', -10),
  };
  const bal = por(balancaAnalitica(pesos.balanca as any), BALANCA);
  const rotBal = reg('balanca', f.rotulo(bal.grupo, new THREE.Vector3(0, 35, 0), 'cima'));
  const prato = BALANCA.clone().add(bal.pratoPos);
  const barca = por(vidroDeRelogio(pesos.vidro_de_relogio), VIDRO_CASA, { 'vidro-relogio': 'barquinha' });

  // ---------------- tubo, apoio, gelo e termômetro ----------------
  const apoio = bequer(APOIO);
  apoio.setNivel(0);
  apoio.grupo.position.copy(SUPORTE);
  f.scene.add(apoio.grupo);
  const banho = por(banhoDeGelo(pecas.banho_de_gelo), GELO);
  banho.setGelo(1);
  const camisa = camisaDeAr(CENA.camisa);
  camisa.grupo.position.copy(GELO).setY(0.5);
  f.scene.add(camisa.grupo);
  const tubo = por(tuboCrioscopia(CENA.tubo), NO_SUPORTE);
  const rotTubo = reg('tubo', f.rotulo(tubo.grupo, new THREE.Vector3(-1.6, 9, 0), 'lado'));
  const termo = por(termometroDigital({ corpo_cm: CENA.termometro_digital.corpo_cm, posCorpo: [31, 4], yDentro: 2.7, yFora: 21, comprimento: 25 }), GELO);

  // ---------------- resíduos e gestos ----------------
  let aoMergulhar: () => void = () => {}, aoAquecer: () => void = () => {}, aoAgitar: (liga: boolean) => void = () => {};
  let onde: 'suporte' | 'gelo' = 'suporte', ocupado = false, soltou = false, xIni = 0;
  /** arrastar o tubo para o gelo ou de volta */
  const gestoTubo: GestoDeObjeto = {
    down: (e) => { xIni = e.clientX; soltou = false; },
    move(e) {
      if (soltou || ocupado) return;
      const dx = (e.clientX - xIni) * (onde === 'suporte' ? 1 : -1), casa = onde === 'suporte' ? NO_SUPORTE : NO_GELO;
      tubo.grupo.position.y = casa.y + Math.min(3, Math.max(0, dx * 0.035));
      if (dx > 90) { soltou = true; if (onde === 'suporte') aoMergulhar(); else aoAquecer(); }
    },
  };
  let yIni = 0;
  const gestos: Record<string, GestoDeObjeto> = {
    tubo: gestoTubo,
    agitador: {
      down: (e) => { yIni = e.clientY; soltou = false; },
      move(e) { if (!soltou && Math.abs(e.clientY - yIni) > 18) { soltou = true; aoAgitar(true); } },
    },
  };
  const res = residuos({
    bombonas: [
      { tipo: 'orgânico não halogenado', id: 'organico', x: 68, cor: '#c98a2b' },
      { tipo: 'ácidos/bases aquosos', id: 'aquoso', x: 86, cor: '#2f7bbf' },
    ],
    pia: { dados: CENA.pia, pos: new THREE.Vector3(112, 0, 12) },
    alcance: 26,
    gestos,
  });

  // ---------------- quadros e câmera ----------------
  const QX = [-80, -34, 12, 58];
  dados.quadros.itens.forEach((q, i) => {
    f.adicionarPeca(quadroNaParede({ titulo: q.titulo, texto: q.curto, largura: 34, altura: 24, posicao: [QX[i], 66], alvo: q.alvo, tipo: i % 2 ? 'branco' : 'negro' }));
  });
  f.registrarVisao('geral', () => (mobile() ? V([4, 78, 184], [4, 26, -8]) : V([4, 82, 190], [4, 29, -8])));
  f.registrarVisao('quadros', () => (mobile() ? V([-11, 80, 190], [-11, 60, -40]) : V([-11, 70, 170], [-11, 60, -40])));
  f.registrarVisao('gelo', () => (mobile() ? V([14, 36, 84], [14, 13, 0]) : V([23, 30, 72], [23, 14, 0])));
  f.registrarVisao('capela', () => (mobile() ? V([-84, 40, 104], [-84, 18, 0]) : V([-78, 38, 88], [-78, 18, 0])));
  f.controls.maxDistance = 400;
  f.iniciarCamera();

  // ---------------- a cada quadro ----------------
  let agitando = false;
  const alvo = { vol: 0 };
  let vol = 0;
  f.aoQuadro((dt, t) => {
    if (vol !== alvo.vol && !ocupado) {
      vol += Math.sign(alvo.vol - vol) * Math.min(40 * dt, Math.abs(alvo.vol - vol));
      tubo.setVolume(vol);
    }
    tubo.agitar(agitando ? 0.9 + 0.9 * Math.sin(t * 6) : 0);
  });

  /** leva um grupo de onde está até `ate`, por cima dos obstáculos */
  async function levar(g: THREE.Object3D, ate: THREE.Vector3, alto: number, dur = 0.8) {
    const de = g.position.clone();
    await T(dur * 0.3, (k) => (g.position.y = de.y + (alto - de.y) * easeIO(k)));
    await T(dur * 0.45, (k) => g.position.set(de.x + (ate.x - de.x) * easeIO(k), alto, de.z + (ate.z - de.z) * easeIO(k)));
    await T(dur * 0.35, (k) => (g.position.y = alto + (ate.y - alto) * easeIO(k)));
    g.position.copy(ate);
  }
  const jato = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.1, 1, 10).translate(0, -0.5, 0), liquidoMat('#cfe6f7', 0.7));
  jato.visible = false;
  f.scene.add(jato);
  let leitura: number | null = null;
  const mostrar = (g: number | null) => {
    leitura = g;
    bal.setMassa(g);
    setRot(rotBal, g === null ? '' : `m = <b>${fmt(g, 4)} g</b>`);
  };
  mostrar(null);

  function aplicar(e: EstadoCena) {
    alvo.vol = e.solvente === null ? 0 : e.solvente / 0.774;
    tubo.setSolido(e.solido);
    tubo.setParede(e.parede);
    agitando = e.agitando;
    if (e.onde !== onde) {
      onde = e.onde;
      if (!ocupado) {
        const minha = onde;
        void levar(tubo.grupo, onde === 'gelo' ? NO_GELO : NO_SUPORTE, 17, 0.9).then(() => { if (minha === onde) tubo.grupo.position.copy(onde === 'gelo' ? NO_GELO : NO_SUPORTE); });
      }
    }
    termo.desenhar(e.tela);
    termo.setSonda(e.onde === 'gelo', T);
    if (!ocupado) {
      const naBalanca = e.po > 0;
      barca.grupo.position.copy(naBalanca ? prato : VIDRO_CASA);
      barca.setPo(Math.min(1, Math.sqrt(e.po) * 1.1), '#fbfbf8');
      bal.setPorta(false);
      mostrar(naBalanca ? e.po : null);
    }
    setRot(rotTubo, e.rotTubo);
    for (const k of Object.keys(fr) as (keyof typeof fr)[]) fr[k].setNivel(e.niveis[k]);
    res.setNiveis(e.niveisBombonas);
  }

  return {
    ...comum.api,
    aplicar,
    /** tubo vai à capela, recebe o solvente, passa pela balança e volta */
    async encher(m: number) {
      ocupado = true;
      const g = tubo.grupo, fc = fr.ciclo.grupo, casa = fc.position.clone(), ANG = 1.75;
      const boca = ENCHER.clone().setY(ENCHER.y + CENA.tubo.altura_cm);
      try {
        await levar(g, ENCHER, 14, 0.9);
        // com o frasco deitado, o gargalo fica logo acima da boca do tubo
        const h = 11, verte = new THREE.Vector3(boca.x - h * Math.sin(ANG) - 0.4, boca.y + 2.4 - h * Math.cos(ANG), boca.z);
        await T(0.5, (k) => { fc.position.lerpVectors(casa, verte, easeIO(k)); fc.position.y += Math.sin(k * Math.PI) * 5; });
        await T(0.25, (k) => (fc.rotation.z = -ANG * easeIO(k)));
        tubo.setAberto(true);
        jato.position.copy(boca).setY(boca.y + 2.2);
        jato.scale.y = 14;
        jato.visible = true;
        await T(0.7, (k) => { vol = (m / 0.774) * k; tubo.setVolume(vol); });
        jato.visible = false;
        tubo.setAberto(false);
        await T(0.25, (k) => (fc.rotation.z = -ANG * (1 - easeIO(k))));
        await T(0.4, (k) => { fc.position.lerpVectors(verte, casa, easeIO(k)); fc.position.y += Math.sin(k * Math.PI) * 5; });
        bal.setPorta(true);
        // entra pela porta lateral, à direita
        const porta = new THREE.Vector3(prato.x + 17, prato.y + 0.2, prato.z);
        await levar(g, porta, 20, 0.8);
        await T(0.35, (k) => (g.position.x = porta.x + (prato.x - porta.x) * easeIO(k)));
        mostrar(m);
        await T(1.3, () => {});
        await T(0.35, (k) => (g.position.x = prato.x + (porta.x - prato.x) * easeIO(k)));
        mostrar(null);
        bal.setPorta(false);
        await levar(g, NO_SUPORTE, 20, 0.8);
      } finally {
        fc.position.copy(casa); fc.rotation.z = 0;
        jato.visible = ocupado = false;
        tubo.setAberto(false);
        g.position.copy(onde === 'gelo' ? NO_GELO : NO_SUPORTE);
      }
    },
    /** barquinha da balança até a boca do tubo */
    async juntar() {
      ocupado = true;
      const g = barca.grupo, cheia = leitura ?? 0.2;
      g.position.copy(prato);
      barca.setPo(Math.min(1, Math.sqrt(cheia) * 1.1), '#fbfbf8');
      tubo.setParede(false);
      const ate = new THREE.Vector3(NO_SUPORTE.x - 3.6, NO_SUPORTE.y + CENA.tubo.altura_cm + 4.6, NO_SUPORTE.z);
      try {
        bal.setPorta(true);
        const porta = new THREE.Vector3(prato.x + 17, prato.y + 0.4, prato.z);
        await T(0.35, (k) => (g.position.x = prato.x + (porta.x - prato.x) * easeIO(k)));
        mostrar(null);
        tubo.setAberto(true);
        await levar(g, ate, 26, 0.9);
        await T(0.3, (k) => (g.rotation.z = -1.1 * easeIO(k)));
        await T(0.4, (k) => barca.setPo(Math.min(1, Math.sqrt(cheia) * 1.1) * (1 - k)));
        tubo.setParede(true);
        await T(0.25, (k) => (g.rotation.z = -1.1 * (1 - easeIO(k))));
        await levar(g, VIDRO_CASA, 26, 0.6);
      } finally {
        g.rotation.z = 0; g.position.copy(VIDRO_CASA); barca.setPo(0); bal.setPorta(false); tubo.setAberto(false); ocupado = false;
      }
    },
    /** inclina e gira o tubo: o líquido lava o vidro */
    async girar() {
      ocupado = true;
      const g = tubo.grupo;
      try {
        await T(0.3, (k) => (g.position.y = NO_SUPORTE.y + 9 * easeIO(k)));
        await T(1.4, (k) => { const s = Math.sin(k * Math.PI) * 0.62; g.rotation.set(s * Math.sin(k * 18), 0, s * Math.cos(k * 18)); });
        await T(0.3, (k) => (g.position.y = NO_SUPORTE.y + 9 * (1 - easeIO(k))));
      } finally { g.rotation.set(0, 0, 0); g.position.copy(NO_SUPORTE); ocupado = false; }
    },
    /** com o tubo pronto para o descarte, arrastá-lo leva à bombona; antes disso, ao gelo */
    modoDescarte(sim: boolean) { if (sim) delete gestos.tubo; else gestos.tubo = gestoTubo; },
    arrumarTubo() { if (!ocupado) tubo.grupo.position.copy(onde === 'gelo' ? NO_GELO : NO_SUPORTE); },
    aoMergulhar(cb: () => void) { aoMergulhar = cb; },
    aoAquecer(cb: () => void) { aoAquecer = cb; },
    aoAgitar(cb: (liga: boolean) => void) { aoAgitar = cb; },
  };
}
export type CenaCrioscopia = ReturnType<typeof criarCenaCrioscopia>;
