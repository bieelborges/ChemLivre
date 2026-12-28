// ============================================================
// cenaCinetica.ts — a BANCADA 3D da fosfatase alcalina. Só desenha e anima; a química é do motor
// (src/lab/motor/cinetica-enzimatica.svelte.ts). Espectrofotômetro da Bancada 1; peças novas: micropipeta.ts.
// Unidade: cm. Tampo em y = 0.
// ============================================================
import * as THREE from 'three';
import { easeIO } from './base';
import { V } from './fabrica';
import { criarBancadaComum, gestoPassos } from './bancadaComum';
import { espectrofotometro, type DadosCarcaca } from './espectrofotometro';
import { cubeta } from './vidraria';
import { blocoFrio, estanteCubetas, micropipetas, type QualPipeta } from './micropipeta';
import { quadroNaParede } from './quadroParede';
import co from '../../data/lab/co-acac3-bancada.json';
import dados from '../../data/lab/cinetica-enzimatica.json';

const SIM = dados.simulacao;
const AP_POS = new THREE.Vector3(46, 0, -14);
const EST_POS = new THREE.Vector3(8, 0, 12);
const COLUNAS = 6;

export interface CubetaVis { cheia: boolean; cor: string; forte: boolean }
export interface EstadoCena {
  niveis: { tampao: number; pnpp: number; fosfato: number; tampao6: number };
  /** série sem fosfato (fileira da frente) e com fosfato (de trás, depois do branco) */
  a: CubetaVis[];
  b: CubetaVis[];
  branco: boolean;
  volume_uL: number;
  gelo: boolean;
  niveisBombonas: Record<string, number>;
}
export type Casa = { serie: 'a' | 'b' | 'branco'; k: number };

export function criarCenaCinetica(container: HTMLElement) {
  const comum = criarBancadaComum(container, { tampo: { largura: 256, centroX: 24, centroZ: -7 } });
  const { f, T, mobile, por, reg, setRot, residuos } = comum;

  // ---------------- frascos, enzima, micropipetas ----------------
  const seg = dados.reagentes_seguranca.lista;
  const fr = {
    tampao: comum.frasco('frasco-tampao', seg[0], -84, 'líquido', '#eef3f8'),
    pnpp: comum.frasco('frasco-pnpp', seg[1], -71, 'líquido', '#f6f1dc'),
    fosfato: comum.frasco('frasco-fosfato', seg[2], -58, 'líquido', '#eef3f8'),
    tampao6: comum.frasco('frasco-tampao6', dados.cena.tampao_errado, -45, 'líquido', '#eef3f8'),
  };
  const frio = por(blocoFrio(), [-31, 0, 4]);
  const pip = por(micropipetas(), [-14, 0, -2]);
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
  const cubs = {
    a: Array.from({ length: COLUNAS }, (_, k) => criar(1, k)),
    branco: [criar(0, 0)],
    b: Array.from({ length: COLUNAS - 1 }, (_, k) => criar(0, k + 1)),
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
    if (v) o.setCor(v.cor, v.forte ? 0.75 : 0.4);
  }
  function aplicar(e: EstadoCena) {
    for (const k of Object.keys(fr) as (keyof typeof fr)[]) fr[k].setNivel(e.niveis[k]);
    cubs.a.forEach((o, k) => pintar(o, e.a[k]));
    cubs.b.forEach((o, k) => pintar(o, e.b[k]));
    pintar(cubs.branco[0], { cheia: e.branco, cor: '#eef4fa', forte: false });
    pip.setVolume(e.volume_uL, e.volume_uL > SIM.troca_de_pipeta_uL ? 'p1000' : 'p200');
    setRot(rotPip, `micropipeta: <b>${e.volume_uL} µL</b>`);
    setRot(rotEst, e.a.length ? `sem fosfato: <b>${e.a.length}</b>${e.b.length ? ` · com fosfato: <b>${e.b.length}</b>` : ''}` : '');
    frio.setNoGelo(e.gelo);
    res.setNiveis(e.niveisBombonas);
  }

  return {
    ...comum.api,
    aplicar,
    aparelho: ap,
    levar,
    /** micropipeta vai até a cubeta e aperta o êmbolo */
    pingar: (qual: QualPipeta, c: Casa) => pip.dispensar(qual, boca(c), T),
    /** inversão suave, para misturar sem espuma */
    async misturar(c: Casa) {
      const g = pegar(c).grupo;
      const y = g.position.y;
      await T(0.5, (k) => { g.position.y = y + 5 * Math.sin(k * Math.PI); g.rotation.z = Math.sin(k * Math.PI * 2) * 0.9; });
      g.rotation.z = 0;
      g.position.y = y;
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
export type CenaCinetica = ReturnType<typeof criarCenaCinetica>;
