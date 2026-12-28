// ============================================================
// cenaBradford.ts — a BANCADA 3D da dosagem de proteínas. Só desenha e anima; a química é do motor
// (src/lab/motor/dosagem-de-proteinas.svelte.ts). Reaproveita espectrofotômetro, micropipetas e estante de cubetas;
// peças novas em pecasBradford.ts. Unidade: cm. Tampo em y = 0.
// ============================================================
import * as THREE from 'three';
import { easeIO } from './base';
import { V } from './fabrica';
import { criarBancadaComum, gestoPassos } from './bancadaComum';
import { espectrofotometro, type DadosCarcaca } from './espectrofotometro';
import { cubeta } from './vidraria';
import { estanteCubetas, micropipetas } from './micropipeta';
import { caixaPonteiras, cronometro, microtubos } from './pecasBradford';
import { quadroNaParede } from './quadroParede';
import co from '../../data/lab/co-acac3-bancada.json';
import dados from '../../data/lab/dosagem-de-proteinas.json';

const AP_POS = new THREE.Vector3(46, 0, -14);
const EST_POS = new THREE.Vector3(8, 0, 12);
const COLUNAS = 6;

export interface CubetaVis { cheia: boolean; cor: string; forte: boolean }
export interface EstadoCena {
  niveis: { bsa: number; agua: number; amostra: number; reagente: number };
  padroes: CubetaVis[];
  amostra?: CubetaVis;
  diluida?: CubetaVis;
  branco: CubetaVis;
  volume_uL: number;
  /** o que passou pela ponteira ('' = nova) */
  ponteira: string;
  tubos: [boolean, boolean];
  minutos: number | null;
  niveisBombonas: Record<string, number>;
}
export type Casa = { serie: 'padrao' | 'amostra' | 'diluida' | 'branco'; k: number };

export function criarCenaBradford(container: HTMLElement) {
  const comum = criarBancadaComum(container, { tampo: { largura: 256, centroX: 24, centroZ: -7 } });
  const { f, T, mobile, por, reg, setRot, residuos } = comum;

  // ---------------- frascos, tubos, ponteiras, micropipetas ----------------
  const it = dados.cena.frascos.itens;
  const fr = {
    bsa: comum.frasco('frasco-bsa', it[0], -86, 'líquido', '#f3efdf'),
    agua: comum.frasco('frasco-agua', it[1], -73, 'líquido', '#eef3f8'),
    amostra: comum.frasco('frasco-amostra', it[2], -60, 'líquido', '#f3efdf'),
    reagente: comum.frasco('frasco-reagente', it[3], -47, 'líquido', '#8a5236'),
  };
  const PONT = new THREE.Vector3(-31, 0, 12);
  const TUBOS = new THREE.Vector3(-46, 0, 13);
  por(caixaPonteiras(dados.cena.ponteiras.medidas_cm), PONT);
  const tubos = por(microtubos(), TUBOS);
  const crono = por(cronometro(dados.cena.cronometro.medidas_cm), [31, 0, 16]);
  const pip = por(micropipetas(), [-13, 0, -2]);
  const rotPip = reg('pip', f.rotulo(pip.grupo, new THREE.Vector3(0, 29, 0), 'cima'));

  // ---------------- cubetas na estante ----------------
  const est = por(estanteCubetas(COLUNAS), EST_POS);
  const criar = (fileira: number, coluna: number) => {
    const c = cubeta(co.cubeta);
    const casa = est.casa(fileira, coluna);
    c.grupo.position.copy(casa);
    c.grupo.visible = false;
    c.setNivel(1);
    est.grupo.add(c.grupo);
    return { ...c, casa };
  };
  // frente: cinco padrões e a amostra; atrás: branco e amostra diluída
  const cubs = {
    padrao: Array.from({ length: COLUNAS - 1 }, (_, k) => criar(1, k)),
    amostra: [criar(1, COLUNAS - 1)],
    branco: [criar(0, 0)],
    diluida: [criar(0, COLUNAS - 1)],
  };
  const rotEst = reg('est', f.rotulo(est.grupo, new THREE.Vector3(0, 11, -2), 'cima'));

  // ---------------- espectrofotômetro ----------------
  const ap = espectrofotometro(co.espectrofotometro.carcaca as unknown as DadosCarcaca);
  ap.grupo.position.copy(AP_POS);
  const alvosAp: Record<string, THREE.Object3D> = {};
  for (const [nome, o] of Object.entries(ap.alvos)) alvosAp[nome === 'janela' ? 'lambda' : nome] = o;
  f.adicionarPeca({ grupo: ap.grupo, alvos: alvosAp, atualizar: ap.atualizar });
  f.raioFixo.add('lambda').add('zero').add('cem').add('compartimento').add('mostrador');

  // ---------------- resíduos ----------------
  let aoArrastarLambda: (passos: number) => void = () => {};
  let aoGirarPipeta: (passos: number) => void = () => {};
  const res = residuos({
    bombonas: [
      { tipo: 'orgânico não halogenado', id: 'organico', x: 84, cor: '#c98a2b' },
      { tipo: 'ácidos/bases aquosos', id: 'aquoso', x: 101, cor: '#2f7bbf' },
    ],
    pia: { dados: dados.cena.pia, pos: new THREE.Vector3(127, 0, 14) },
    alcance: 26, // a estante é larga: basta encostá-la na bombona
    gestos: { lambda: gestoPassos((p) => aoArrastarLambda(p)), micropipeta: gestoPassos((p) => aoGirarPipeta(p)) },
  });

  // ---------------- quadros e câmera ----------------
  const QX = [-72, -26, 20, 66];
  dados.quadros.itens.forEach((q, i) => {
    f.adicionarPeca(quadroNaParede({ titulo: q.titulo, texto: q.curto, largura: 34, altura: 24, posicao: [QX[i], 64], alvo: q.alvo, tipo: i % 2 ? 'branco' : 'negro' }));
  });
  f.registrarVisao('geral', () => (mobile() ? V([10, 80, 190], [10, 28, -8]) : V([14, 84, 196], [14, 30, -8])));
  f.registrarVisao('quadros', () => (mobile() ? V([-3, 80, 190], [-3, 58, -40]) : V([-3, 70, 170], [-3, 58, -40])));
  f.registrarVisao('leitura', () => V([30, 46, 62], [30, 13, -2]));
  f.controls.maxDistance = 400;
  f.iniciarCamera();

  // ---------------- cubeta: sobe, anda e desce até o aparelho ----------------
  const pegar = (c: Casa) => cubs[c.serie][c.k];
  const emTubo = (k: number) => TUBOS.clone().add(new THREE.Vector3(k ? 1.8 : -1.8, 5.4, 0));
  const noAparelho = () => est.grupo.worldToLocal(AP_POS.clone().add(ap.baseCubeta));
  let dentro: Casa | null = null;
  async function levar(c: Casa, paraAparelho: boolean) {
    const o = pegar(c);
    const g = o.grupo;
    const de = g.position.clone();
    const ate = paraAparelho ? noAparelho() : o.casa.clone();
    const alto = 30;
    dentro = paraAparelho ? c : null;
    ap.setTampa(true);
    await T(0.25, () => {});
    await T(0.35, (k) => g.position.set(de.x, de.y + (alto - de.y) * easeIO(k), de.z));
    await T(0.45, (k) => g.position.set(de.x + (ate.x - de.x) * easeIO(k), alto, de.z + (ate.z - de.z) * easeIO(k)));
    await T(0.35, (k) => g.position.set(ate.x, alto + (ate.y - alto) * easeIO(k), ate.z));
    g.position.copy(ate);
    ap.setTampa(false);
  }
  const boca = (c: Casa) => est.grupo.localToWorld(pegar(c).casa.clone()).add(new THREE.Vector3(0, 4.3, 0));

  function pintar(o: ReturnType<typeof criar>, v: CubetaVis | undefined) {
    o.grupo.visible = !!v?.cheia;
    if (v) o.setCor(v.cor, v.forte ? 0.96 : 0.4);
  }
  function aplicar(e: EstadoCena) {
    for (const k of Object.keys(fr) as (keyof typeof fr)[]) fr[k].setNivel(e.niveis[k]);
    cubs.padrao.forEach((o, k) => pintar(o, e.padroes[k]));
    pintar(cubs.amostra[0], e.amostra);
    pintar(cubs.diluida[0], e.diluida);
    pintar(cubs.branco[0], e.branco);
    pip.setVolume(e.volume_uL, 'p200');
    setRot(rotPip, `<b>${e.volume_uL} µL</b> · ponteira ${e.ponteira ? `com ${e.ponteira}` : 'nova'}`);
    setRot(rotEst, e.padroes.length ? `padrões: <b>${e.padroes.length}</b> de 5` : '');
    tubos.setCheios(e.tubos);
    crono.setMinutos(e.minutos);
    res.setNiveis(e.niveisBombonas);
  }

  return {
    ...comum.api,
    aplicar,
    aparelho: ap,
    levar,
    /** micropipeta vai até a cubeta e aperta o êmbolo */
    pingar: (c: Casa) => pip.dispensar('p200', boca(c), T),
    /** até o tubo de diluição: 0 = BSA, 1 = amostra */
    pingarTubo: (k: number) => pip.dispensar('p200', emTubo(k), T),
    pegarPonteira: () => pip.dispensar('p200', PONT.clone().add(new THREE.Vector3(0, 5.2, 0)), T),
    /** reagente com a pipeta maior, na estante, e inversão de todas as cubetas de uma vez */
    async corar(casas: Casa[]) {
      for (const c of [casas[0], casas[casas.length - 1]]) await pip.dispensar('p1000', boca(c), T);
      const gs = casas.map((c) => pegar(c).grupo);
      const y = gs.map((g) => g.position.y);
      await T(0.9, (k) => gs.forEach((g, i) => { g.position.y = y[i] + 5 * Math.sin(k * Math.PI); g.rotation.z = Math.sin(k * Math.PI * 2) * 0.9; }));
      gs.forEach((g, i) => { g.rotation.z = 0; g.position.y = y[i]; });
    },
    /** tudo de volta às casas (recomeço) */
    arrumar() {
      if (dentro) ap.setTampa(false);
      dentro = null;
      for (const l of Object.values(cubs)) for (const o of l) { o.grupo.position.copy(o.casa); o.grupo.rotation.z = 0; }
    },
    aoArrastarLambda(cb: (passos: number) => void) { aoArrastarLambda = cb; },
    aoGirarPipeta(cb: (passos: number) => void) { aoGirarPipeta = cb; },
  };
}
export type CenaBradford = ReturnType<typeof criarCenaBradford>;
