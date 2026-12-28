// ============================================================
// cenaCalorimetria.ts — a BANCADA 3D da calorimetria. Só desenha e anima; a química é do motor
// (src/lab/motor/calorimetria.svelte.ts). Peças novas: calorimetro.ts e termometroDigital.ts.
// Unidade: cm. Tampo em y = 0.
// ============================================================
import * as THREE from 'three';
import { easeIO, liquidoMat } from './base';
import { V } from './fabrica';
import { criarBancadaComum, gestoPassos } from './bancadaComum';
import { bequer } from './vidraria';
import { provetaGraduada, type DadosProveta } from './erlenmeyer';
import { chapaAgitadora } from './chapa';
import { copoIsopor, tampaComAgitador } from './calorimetro';
import { termometroDigital, type TelaTermometro } from './termometroDigital';
import { quadroNaParede } from './quadroParede';
import { fmt } from '../formato';
import pecas from '../../data/lab/pecas-chapa-bureta.json';
import dados from '../../data/lab/calorimetria-neutralizacao.json';

const CENA = dados.cena;
const COPO = new THREE.Vector3(12, 0, 8);
const CHAPA = new THREE.Vector3(-22, 0, -6);
const LUGAR = { chapa: new THREE.Vector3(CHAPA.x, 9.7, CHAPA.z - 3.8), mesa: new THREE.Vector3(-3, 0, 14) };
const PROVETA = new THREE.Vector3(-41, 0, 6);
const DESCANSO = new THREE.Vector3(25, 0, 21);
const PORCAO_mL = dados.simulacao.volume_mL;

export interface EstadoCena {
  copo_mL: number;
  /** béquer da porção que vai ser despejada: água na chapa, ácido na mesa */
  bequer: { onde: 'chapa' | 'mesa'; mL: number; rotulo: string };
  chapa: { ligada: boolean; T: number };
  tampaPosta: boolean;
  porDentro: boolean;
  sondaDentro: boolean;
  tela: TelaTermometro;
  rotCopo: string;
  agitando: boolean;
  niveis: { agua: number; naoh: number; hcl: number; hno3: number; hac: number };
  niveisBombonas: Record<string, number>;
}

export function criarCenaCalorimetria(container: HTMLElement) {
  const comum = criarBancadaComum(container, { tampo: { largura: 244, centroX: 14, centroZ: -7 } });
  const { f, T, mobile, por, reg, setRot, residuos } = comum;

  // ---------------- frascos e proveta ----------------
  const seg = dados.reagentes_seguranca.lista;
  const fr = {
    agua: comum.frasco('frasco-agua', CENA.agua, -101, 'líquido', '#eef3f8'),
    naoh: comum.frasco('frasco-naoh', seg[0], -89, 'líquido', '#eef3f8'),
    hcl: comum.frasco('frasco-hcl', seg[1], -77, 'líquido', '#eef3f8'),
    hno3: comum.frasco('frasco-hno3', seg[2], -65, 'líquido', '#eef3f8'),
    hac: comum.frasco('frasco-hac', seg[3], -53, 'líquido', '#eef3f8'),
  };
  const prov = por(provetaGraduada(pecas.proveta.variantes['50'] as DadosProveta), PROVETA);
  prov.setNivel(0);

  // ---------------- chapa e béquer da porção ----------------
  const chapa = por(chapaAgitadora(pecas.chapa), CHAPA);
  f.raioFixo.add('chapa-temp').add('chapa-agit').add('chapa-liga');
  const beq = bequer(CENA.bequer_porcao);
  por({ grupo: beq.grupo, alvos: { bequer: beq.grupo } }, LUGAR.chapa);
  beq.setCor('#cfe6f7', 0.5);
  const rotBeq = reg('bequer', f.rotulo(beq.grupo, new THREE.Vector3(0, 9.6, 0), 'cima'));
  const areaBeq = Math.PI * ((CENA.bequer_porcao.diametro_mm / 2 - CENA.bequer_porcao.parede_min_mm) / 10) ** 2;
  const nivelBeq = (mL: number) => mL / areaBeq / (CENA.bequer_porcao.altura_max_mm / 10 - 0.55);

  // ---------------- calorímetro, tampa e termômetro ----------------
  const copo = por(copoIsopor(CENA.copo, CENA.bequer_calorimetro), COPO);
  const rotCopo = reg('copo', f.rotulo(copo.grupo, new THREE.Vector3(-5.5, 8, 4), 'lado'));
  const tampa = tampaComAgitador(CENA.copo.raio_boca_cm + 0.15, copo.topo - 3);
  const descanso = bequer(CENA.bequer_calorimetro);
  descanso.setNivel(0);
  descanso.grupo.position.copy(DESCANSO);
  f.scene.add(descanso.grupo);
  const tampaCasa = DESCANSO.clone().setY(CENA.bequer_calorimetro.altura_max_mm / 10 + 0.1);
  const tampaNoCopo = COPO.clone().setY(copo.topo);
  por(tampa, tampaCasa);
  // a ponta da sonda fica no líquido mesmo com só 50 mL
  const termo = por(termometroDigital({ corpo_cm: CENA.termometro_digital.corpo_cm, posCorpo: [33, -10], yDentro: 2.5, yFora: 15.5, comprimento: 23 }), [COPO.x, 0, COPO.z - 0.9]);

  // ---------------- resíduos e gestos ----------------
  let aoAquecer: (passos: number) => void = () => {};
  let aoArrastarTampa: (posta: boolean) => void = () => {};
  let aoVerter: () => void = () => {};
  let soltou = false, xIni = 0;
  const res = residuos({
    bombonas: [
      { tipo: 'ácidos/bases aquosos', id: 'aquoso', x: 66, cor: '#2f7bbf' },
      { tipo: 'orgânico não halogenado', id: 'organico', x: 84, cor: '#c98a2b' },
    ],
    pia: { dados: CENA.pia, pos: new THREE.Vector3(112, 0, 12) },
    gestos: {
      'chapa-temp': gestoPassos((p) => aoAquecer(p)),
      tampa: gestoPassos((p) => aoArrastarTampa(p < 0)),
      // arrastar o béquer na direção do copo despeja
      bequer: {
        down: (e) => { xIni = e.clientX; soltou = false; },
        move(e) {
          if (soltou || ocupado) return;
          const dx = Math.max(0, e.clientX - xIni);
          beq.grupo.position.x = LUGAR[onde].x + Math.min(9, dx * 0.1);
          if (dx > 90) { soltou = true; aoVerter(); }
        },
      },
    },
  });

  // ---------------- quadros e câmera ----------------
  const QX = [-75, -29, 17, 63];
  dados.quadros.itens.forEach((q, i) => {
    f.adicionarPeca(quadroNaParede({ titulo: q.titulo, texto: q.curto, largura: 34, altura: 24, posicao: [QX[i], 64], alvo: q.alvo, tipo: i % 2 ? 'branco' : 'negro' }));
  });
  f.registrarVisao('geral', () => (mobile() ? V([6, 78, 180], [6, 26, -8]) : V([6, 82, 188], [6, 29, -8])));
  f.registrarVisao('quadros', () => (mobile() ? V([-6, 80, 190], [-6, 58, -40]) : V([-6, 70, 170], [-6, 58, -40])));
  f.registrarVisao('mistura', () => (mobile() ? V([10, 36, 88], [10, 10, 0]) : V([18, 32, 74], [18, 13, 0])));
  f.controls.maxDistance = 400;
  f.iniciarCamera();

  // ---------------- níveis que sobem e descem aos poucos ----------------
  let onde: 'chapa' | 'mesa' = 'chapa', ocupado = false, esperarVirar = false, agitando = false, tampaPosta = false;
  const alvo = { copo: 0, beq: 0 }, agora = { copo: 0, beq: 0 };
  f.aoQuadro((dt, t) => {
    if (!esperarVirar) for (const k of ['copo', 'beq'] as const) {
      if (agora[k] === alvo[k]) continue;
      const passo = 90 * dt;
      agora[k] += Math.sign(alvo[k] - agora[k]) * Math.min(passo, Math.abs(alvo[k] - agora[k]));
      if (k === 'copo') copo.setVolume(agora.copo); else beq.setNivel(nivelBeq(agora.beq));
    }
    tampa.agitar(agitando ? 0.55 + 0.55 * Math.sin(t * 7) : 0);
  });
  copo.setVolume(0);
  beq.setNivel(0);

  // ---------------- despejar no copo ----------------
  const jato = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.12, 1, 10).translate(0, -0.5, 0), liquidoMat('#cfe6f7', 0.7));
  jato.visible = false;
  f.scene.add(jato);
  const ANG = 1.2;
  async function despejar(g: THREE.Group, altura: number, volta: () => THREE.Vector3, aoVirar: (k: number) => void) {
    ocupado = esperarVirar = true;
    const de = g.position.clone();
    // com o recipiente inclinado, a borda fica logo acima da boca do copo
    const ate = new THREE.Vector3(COPO.x - 1.4 - altura * Math.sin(ANG), copo.topo + 2.6 - altura * Math.cos(ANG), COPO.z + 1.2);
    const alto = Math.max(de.y, ate.y) + 11;
    const arco = (a: THREE.Vector3, b: THREE.Vector3) => (k: number) => {
      g.position.lerpVectors(a, b, easeIO(k));
      g.position.y += Math.sin(k * Math.PI) * (alto - Math.max(a.y, b.y)) * 0.8;
    };
    try {
      await T(0.7, arco(de, ate));
      await T(0.3, (k) => (g.rotation.z = -ANG * easeIO(k)));
      esperarVirar = false;
      jato.position.set(COPO.x - 1.4, copo.topo + 2.5, COPO.z + 1.2);
      jato.scale.y = copo.topo - 1;
      jato.visible = true;
      await T(0.6, aoVirar);
      jato.visible = false;
      await T(0.25, (k) => (g.rotation.z = -ANG * (1 - easeIO(k))));
      const v = volta();
      await T(0.6, arco(ate, v));
      g.position.copy(v);
    } finally {
      g.rotation.z = 0;
      jato.visible = ocupado = esperarVirar = false;
    }
  }
  async function moverTampa(posta: boolean) {
    if (posta === tampaPosta) return;
    tampaPosta = posta;
    const g = tampa.grupo, de = g.position.clone(), ate = (posta ? tampaNoCopo : tampaCasa).clone(), alto = 23.5;
    await T(0.3, (k) => { if (tampaPosta === posta) g.position.y = de.y + (alto - de.y) * easeIO(k); });
    await T(0.4, (k) => { if (tampaPosta === posta) g.position.set(de.x + (ate.x - de.x) * easeIO(k), alto, de.z + (ate.z - de.z) * easeIO(k)); });
    await T(0.35, (k) => { if (tampaPosta === posta) g.position.y = alto + (ate.y - alto) * easeIO(k); });
    if (tampaPosta === posta) g.position.copy(ate);
  }

  function aplicar(e: EstadoCena) {
    alvo.copo = e.copo_mL;
    alvo.beq = e.bequer.mL;
    if (e.bequer.onde !== onde) {
      onde = e.bequer.onde;
      if (!ocupado) {
        const g = beq.grupo, de = g.position.clone(), ate = LUGAR[onde].clone(), minha = onde;
        void T(0.7, (k) => { if (minha !== onde || ocupado) return; g.position.lerpVectors(de, ate, easeIO(k)); g.position.y += Math.sin(k * Math.PI) * 9; });
      }
    }
    chapa.setLigada(e.chapa.ligada);
    chapa.setTemperatura(e.chapa.T);
    chapa.setPotencia(e.chapa.ligada ? e.chapa.T / 100 : 0);
    copo.setPorDentro(e.porDentro);
    termo.desenhar(e.tela);
    termo.setSonda(e.sondaDentro, T);
    if (!ocupado) void moverTampa(e.tampaPosta);
    agitando = e.agitando;
    setRot(rotBeq, e.bequer.rotulo);
    setRot(rotCopo, e.rotCopo);
    for (const k of Object.keys(fr) as (keyof typeof fr)[]) fr[k].setNivel(e.niveis[k]);
    res.setNiveis(e.niveisBombonas);
  }

  return {
    ...comum.api,
    aplicar,
    /** 50 mL da proveta para o copo */
    async verterProveta() {
      prov.setNivel(1);
      await despejar(prov.grupo, 20, () => PROVETA.clone(), (k) => prov.setNivel(1 - k));
      prov.setNivel(0);
    },
    /** béquer para o copo, de uma vez; a tampa fecha em seguida */
    async verterBequer(tampar: boolean) {
      await despejar(beq.grupo, CENA.bequer_porcao.altura_max_mm / 10, () => LUGAR[onde].clone(), () => {});
      await moverTampa(tampar);
    },
    /** o béquer foi solto antes de chegar ao copo */
    arrumarBequer() { if (!ocupado) beq.grupo.position.copy(LUGAR[onde]); },
    aoAquecer(cb: (passos: number) => void) { aoAquecer = cb; },
    aoArrastarTampa(cb: (posta: boolean) => void) { aoArrastarTampa = cb; },
    aoVerter(cb: () => void) { aoVerter = cb; },
  };
}
export type CenaCalorimetria = ReturnType<typeof criarCenaCalorimetria>;
export { PORCAO_mL };
