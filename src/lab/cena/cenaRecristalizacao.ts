// ============================================================
// cenaRecristalizacao.ts — a BANCADA 3D da recristalização da acetanilida. Só desenha e anima; a química é do motor
// (src/lab/motor/recristalizacao.svelte.ts). Peças novas: funilPregueado.ts.
// Unidade: cm. Tampo em y = 0.
// ============================================================
import * as THREE from 'three';
import { easeIO, fosco, liquidoMat } from './base';
import { V } from './fabrica';
import { fmt } from '../formato';
import { criarBancadaComum, type GestoDeObjeto } from './bancadaComum';
import { balancaAnalitica } from './balanca';
import { espatula, vidroDeRelogio } from './frascoReagente';
import { banhoDeGelo, chapaAgitadora } from './chapa';
import { erlenmeyer, raioInterno } from './erlenmeyer';
import { conjuntoBuchner } from './funilBuchner';
import { aparelhoPontoFusao } from './pecasAas';
import { bastao, chaleira, funilPregueado, papelUsado, type ResiduoPapel } from './funilPregueado';
import { quadroNaParede } from './quadroParede';
import a from '../../data/lab/pecas-balanca-frascos.json';
import b from '../../data/lab/pecas-chapa-bureta.json';
import c from '../../data/lab/pecas-filtracao-estufa.json';
import dados from '../../data/lab/recristalizacao-acetanilida.json';

const CENA = dados.cena;
const POS = {
  balanca: new THREE.Vector3(-98, 0, -8), pf: new THREE.Vector3(-50, 0, -8), chapa: new THREE.Vector3(-14, 0, -6), chaleira: new THREE.Vector3(7, 0, -19),
  gelo: new THREE.Vector3(50, 0, 2), buchner: new THREE.Vector3(74, 0, -10), produto: new THREE.Vector3(70, 0, 15),
};
const A_CHAPA = new THREE.Vector3(POS.chapa.x, 9.75, POS.chapa.z - 3.8);
const A_BANCADA = new THREE.Vector3(-34, 0, 13);
const B_FUNIL = new THREE.Vector3(27, 0, 4);
const B_GELO = POS.gelo.clone().setY(0.6);
const BASTAO = new THREE.Vector3(10, 0.6, 12);
const CLARA = '#e8f1f7', AMBAR = '#c8892b', PRETA = '#1c1f24';

export interface EstadoCena {
  ondeA: 'chapa' | 'bancada' | 'vazio';
  V: number; restante: number; carvao: boolean; fervendo: boolean; vertendo: boolean; transbordou: boolean;
  T: number;
  ondeB: 'funil' | 'bancada' | 'gelo' | 'vazio';
  VB: number; corante: boolean; cristais: number; miudos: boolean;
  papel: ResiduoPapel; noPapel: number;
  torta: number; produto: number; mae: boolean; molhado: boolean;
  massa: number | null;
  resPapel: boolean; resMae: boolean;
  rotA: string; rotB: string; rotPf: string;
  niveis: { bruto: number; carvao: number };
  niveisBombonas: Record<string, number>;
}

/** cristais dentro do frasco: placas finas espalhadas perto do fundo, que crescem com `f` */
function cristaisNoFrasco(geo: ReturnType<typeof erlenmeyer>['geometria']) {
  const N = 220;
  const mesh = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 0.05, 0.28), new THREE.MeshPhysicalMaterial({ color: '#ffffff', roughness: 0.15, clearcoat: 0.8, transparent: true, opacity: 0.92, emissive: '#9fb4c4', emissiveIntensity: 0.6 }), N);
  mesh.count = 0;
  mesh.renderOrder = 3;
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), p = new THREE.Vector3(), s = new THREE.Vector3();
  let visto = '';
  return { mesh, set(f: number, miudos: boolean, altura: number) {
    const chave = `${f.toFixed(2)}${miudos}${altura.toFixed(1)}`;
    if (chave === visto) return;
    visto = chave;
    const n = f <= 0 ? 0 : miudos ? Math.round(N * f) : 90;
    for (let i = 0; i < n; i++) {
      const u = (i * 0.61803) % 1, w = (i * 0.7548) % 1, ang = i * 2.39996;
      const h = 0.15 + (miudos ? u * altura * 0.85 : u * u * altura * 0.7), r = Math.sqrt(w) * Math.max(0.2, raioInterno(geo, h) - (miudos ? 0.25 : 0.9));
      const t = miudos ? 0.3 : (0.8 + 1.6 * ((i * 0.37) % 1)) * Math.min(1, 0.15 + f);
      q.setFromEuler(new THREE.Euler(Math.sin(i * 7) * 1.2, ang * 3, Math.cos(i * 5) * 1.1));
      mesh.setMatrixAt(i, m.compose(p.set(Math.cos(ang) * r, geo.yFundo + h, Math.sin(ang) * r), q, s.set(t, miudos ? 0.8 : 1.4, t)));
    }
    mesh.count = n;
    mesh.instanceMatrix.needsUpdate = true;
  } };
}

export function criarCenaRecristalizacao(container: HTMLElement) {
  const comum = criarBancadaComum(container, { tampo: { largura: 284, centroX: 20, centroZ: -7 } });
  const { f, T, mobile, por, reg, setRot, residuos } = comum;

  // ---------------- pesagem, frascos e ponto de fusão ----------------
  const bal = por(balancaAnalitica(a.balanca as any), POS.balanca);
  const prato = POS.balanca.clone().add(bal.pratoPos);
  const rotBal = reg('balanca', f.rotulo(bal.grupo, new THREE.Vector3(0, 35, 0), 'cima'));
  const vProd = por(vidroDeRelogio(a.vidro_de_relogio), POS.produto, { 'vidro-relogio': 'produto' });
  const fBruto = comum.frasco('frasco-bruto', dados.reagentes_seguranca.lista[0], -78, 'sólido', '#d9c39a', -8);
  const fCarvao = comum.frasco('frasco-carvao', CENA.carvao, -68, 'sólido', '#1d2024', -8);
  const pf = por(aparelhoPontoFusao(), POS.pf);
  const rotPf = reg('pf', f.rotulo(pf.grupo, new THREE.Vector3(0, 23, 0), 'cima'));

  // ---------------- chapa, frascos cônicos e funil quente ----------------
  const chapa = por(chapaAgitadora(b.chapa as any), POS.chapa);
  chapa.setLigada(true); chapa.setAgitacao(0); chapa.setTemperatura(120);
  const frasco = (nome: string, pos: THREE.Vector3) => { const e = erlenmeyer({ volume_mL: 250 }); por({ grupo: e.grupo, alvos: { [nome]: e.grupo }, atualizar: e.atualizar, destruir: e.destruir } as any, pos); e.setVolume_mL(0); return e; };
  const A = frasco('erlenmeyer-a', A_CHAPA), B = frasco('erlenmeyer-b', B_FUNIL);
  const geo = A.geometria;
  const rotA = reg('erlenmeyer-a', f.rotulo(A.grupo, new THREE.Vector3(0, 17, 0), 'cima'));
  const rotB = reg('erlenmeyer-b', f.rotulo(B.grupo, new THREE.Vector3(0, 24, 0), 'cima'));
  // sólido no fundo de A: monte que some e areia que fica
  const monte = new THREE.Mesh(new THREE.SphereGeometry(1, 28, 12, 0, Math.PI * 2, 0, Math.PI / 2), fosco('#b98f4e', 0.95));
  monte.position.y = geo.yFundo;
  const areia = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(0.13), fosco('#4a3820', 0.9), 40);
  const mm = new THREE.Matrix4();
  for (let i = 0; i < 40; i++) { const r = Math.sqrt((i * 0.618) % 1) * (geo.R0 - 0.7), t = i * 2.4; areia.setMatrixAt(i, mm.makeTranslation(Math.cos(t) * r, geo.yFundo + 0.12, Math.sin(t) * r)); }
  A.grupo.add(monte, areia);
  const bolhas = Array.from({ length: 26 }, (_, i) => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 8), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.75 })); m.userData.f = (i * 0.618) % 1; m.visible = false; m.renderOrder = 6; A.grupo.add(m); return m; });
  const poca = new THREE.Mesh(new THREE.CylinderGeometry(7.5, 7.8, 0.15, 40), new THREE.MeshStandardMaterial({ color: PRETA, roughness: 0.25 }));
  poca.position.copy(A_CHAPA).setY(9.85);
  poca.scale.z = 0.8;
  poca.visible = false;
  f.scene.add(poca);
  const cris = cristaisNoFrasco(geo);
  B.grupo.add(cris.mesh);
  const fun = funilPregueado(CENA.funil);
  const yFunil = geo.H - geo.Rn / fun.tan + 0.1;
  const F_CASA = B_FUNIL.clone().setY(yFunil), F_APOIO = new THREE.Vector3(27, 4.8, -14);
  por(fun, F_CASA);
  const apoioF = new THREE.Mesh(new THREE.TorusGeometry(2.2, 0.25, 10, 32).rotateX(Math.PI / 2), fosco('#59626e', 0.5));
  apoioF.position.copy(F_APOIO).setY(F_APOIO.y + 3.6);
  const hasteF = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 8.6, 12), fosco('#59626e', 0.5));
  hasteF.position.set(F_APOIO.x + 2.6, 4.3, F_APOIO.z);
  f.scene.add(apoioF, hasteF);
  const chal = por(chaleira(CENA.chaleira), POS.chaleira);
  const jato = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.16, 1, 12).translate(0, -0.5, 0), liquidoMat('#d6e8f4', 0.8));
  jato.visible = false;
  f.scene.add(jato);
  const esp = por(espatula(a.espatula), [-62, 0, 14]);
  const bast = por(bastao(), BASTAO);
  const copo = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 2.3, 8, 32, 1, true).translate(0, 4, 0), new THREE.MeshStandardMaterial({ color: '#4d5b6b', roughness: 0.6, side: THREE.DoubleSide }));
  const gCopo = new THREE.Group();
  gCopo.add(copo);
  por({ grupo: gCopo, alvos: { 'copo-bastao': gCopo } }, new THREE.Vector3(BASTAO.x, 0, BASTAO.z));
  const INCL = -0.14;
  const guardado = () => { bast.grupo.rotation.set(0, 0, INCL); bast.grupo.position.copy(BASTAO); };
  guardado();

  // ---------------- gelo e Büchner ----------------
  por(banhoDeGelo(b.banho_de_gelo as any), POS.gelo).setGelo(0.85);
  const buch = por(conjuntoBuchner({ buchner: c.buchner, kitassato: c.kitassato, adaptador_borracha: c.adaptador_borracha, mangueira_vacuo: c.mangueira_vacuo } as any), POS.buchner);
  buch.setPapel('seco');

  // ---------------- resíduos e gestos ----------------
  let aoA: (p: 'chapa' | 'bancada' | 'filtrar') => void = () => {}, aoB: (p: 'bancada' | 'gelo' | 'buchner') => void = () => {}, aoRaspar: () => void = () => {};
  let ocupado = false, soltou = false, xIni = 0, ondeA: EstadoCena['ondeA'] = 'chapa', ondeB: EstadoCena['ondeB'] = 'vazio';
  const casaA = () => (ondeA === 'bancada' ? A_BANCADA : A_CHAPA), casaB = () => (ondeB === 'gelo' ? B_GELO : B_FUNIL);
  const arrasto = (g: () => THREE.Object3D, casa: () => THREE.Vector3, fim: (dir: 1 | -1) => void): GestoDeObjeto => ({
    down: (e) => { xIni = e.clientX; soltou = false; },
    move(e) {
      if (soltou || ocupado) return;
      const dx = e.clientX - xIni;
      g().position.y = casa().y + Math.min(3, Math.abs(dx) * 0.04);
      if (Math.abs(dx) > 70) { soltou = true; fim(dx > 0 ? 1 : -1); }
    },
    up: () => { if (!soltou && !ocupado) g().position.copy(casa()); },
  });
  const gBastao: GestoDeObjeto = { down: (e) => { xIni = e.clientX; soltou = false; }, move(e) { if (!soltou && Math.abs(e.clientX - xIni) > 25) { soltou = true; aoRaspar(); } }, up: () => {} };
  const gestos: Record<string, GestoDeObjeto> = {
    'erlenmeyer-a': arrasto(() => A.grupo, casaA, (dir) => (ondeA === 'bancada' ? dir > 0 && aoA('chapa') : aoA(dir > 0 ? 'filtrar' : 'bancada'))),
    'erlenmeyer-b': arrasto(() => B.grupo, casaB, (dir) => { if (dir > 0) aoB(ondeB === 'gelo' ? 'buchner' : 'gelo'); else if (ondeB === 'funil') aoB('bancada'); }),
    bastao: gBastao, 'copo-bastao': gBastao,
    // com o frasco dentro do gelo, a cuba tapa quase todo o vidro: puxar por ela também vale
    'banho-gelo': { down: (e) => { xIni = e.clientX; soltou = false; }, move(e) { if (!soltou && ondeB === 'gelo' && e.clientX - xIni > 70) { soltou = true; aoB('buchner'); } }, up: () => {} },
  };
  const res = residuos({
    bombonas: [
      { tipo: 'ácidos/bases aquosos', id: 'aquoso', x: 98, cor: '#2f7bbf' },
      { tipo: 'sólidos contaminados', id: 'solidos', x: 116, cor: '#6b6f78' },
    ],
    pia: { dados: CENA.pia, pos: new THREE.Vector3(140, 0, 12) }, alcance: 24, gestos,
  });
  const rPapel = por(papelUsado(), [90, 0, 20]);
  const rMae = erlenmeyer({ volume_mL: 125 });
  rMae.setNivel(0.6); rMae.setCor('#efe6c8', 0.6);
  por({ grupo: rMae.grupo, alvos: { 'res-mae': rMae.grupo }, atualizar: rMae.atualizar, destruir: rMae.destruir } as any, [101, 0, 20]);

  // ---------------- quadros e câmera ----------------
  dados.quadros.itens.forEach((q, i) => {
    f.adicionarPeca(quadroNaParede({ titulo: q.titulo, texto: q.curto, largura: 34, altura: 24, posicao: [-52 + i * 45, 66], alvo: q.alvo, tipo: i % 2 ? 'branco' : 'negro' }));
  });
  f.registrarVisao('geral', () => (mobile() ? V([14, 84, 196], [14, 26, -8]) : V([18, 86, 206], [18, 29, -8])));
  f.registrarVisao('quadros', () => (mobile() ? V([16, 80, 200], [16, 60, -40]) : V([16, 70, 175], [16, 60, -40])));
  f.registrarVisao('chapa', () => (mobile() ? V([-12, 42, 84], [-12, 15, 0]) : V([-14, 36, 66], [-14, 17, 0])));
  f.registrarVisao('filtro', () => (mobile() ? V([10, 44, 92], [10, 16, 0]) : V([6, 38, 78], [6, 17, 0])));
  f.registrarVisao('gelo', () => (mobile() ? V([38, 36, 76], [38, 11, 0]) : V([36, 30, 58], [36, 12, 0])));
  f.registrarVisao('buchner', () => (mobile() ? V([64, 42, 88], [64, 15, 0]) : V([58, 38, 78], [58, 17, 0])));
  f.registrarVisao('pf', () => (mobile() ? V([-50, 34, 62], [-50, 13, -6]) : V([-54, 30, 52], [-54, 14, -6])));
  f.controls.maxDistance = 420;
  f.iniciarCamera();

  // ---------------- a cada quadro ----------------
  let est: EstadoCena | null = null, volA = 0, volB = 0, vertAnt = 0;
  const casaC = POS.chaleira.clone(), verteC = new THREE.Vector3();
  const altura = (mL: number) => Math.min(geo.yCone, mL / 12);
  /** chaleira inclinada sobre uma boca; k = 0 no apoio, 1 vertendo */
  const porChaleira = (boca: THREE.Vector3, k: number) => {
    const ang = -0.75 * k, g = chal.grupo;
    const bx = chal.bico.x * Math.cos(ang) - chal.bico.y * Math.sin(ang), by = chal.bico.x * Math.sin(ang) + chal.bico.y * Math.cos(ang);
    verteC.set(boca.x - bx, boca.y + 2.6 - by, boca.z);
    g.position.lerpVectors(casaC, verteC, k);
    g.position.y += Math.sin(k * Math.PI) * 9;
    g.rotation.z = ang;
  };
  f.aoQuadro((dt, t) => {
    aoTempo(Math.min(dt, 0.1));
    if (!est) return;
    if (!ocupado) {
      const k = est.vertendo ? 1 : 0;
      if (vertAnt !== k) { vertAnt += Math.sign(k - vertAnt) * Math.min(dt * 2.4, Math.abs(k - vertAnt)); porChaleira(A.grupo.position.clone().setY(A.grupo.position.y + geo.H), easeIO(vertAnt)); }
      jato.visible = est.vertendo && vertAnt > 0.95;
      if (jato.visible) { jato.position.copy(A.grupo.position).setY(A.grupo.position.y + geo.H + 2.6); jato.scale.y = geo.H - altura(volA) + 2; }
      if (volA !== est.V) { volA = est.ondeA === 'vazio' ? 0 : est.V; A.setVolume_mL(volA); }
      if (volB !== est.VB) { volB = est.VB; B.setVolume_mL(volB); }
    }
    const h = altura(volA);
    bolhas.forEach((m, i) => {
      m.visible = est!.fervendo && volA > 5;
      if (!m.visible) return;
      const u = (t * 1.3 + m.userData.f) % 1, r = (geo.R0 - 0.9) * Math.sqrt((i * 0.37) % 1) * (1 - 0.5 * u);
      m.position.set(Math.cos(i * 2.4) * r, geo.yFundo + 0.2 + u * h, Math.sin(i * 2.4) * r);
    });
  });
  let aoTempo: (dt: number) => void = () => {};

  async function levar(g: THREE.Object3D, ate: THREE.Vector3, alto: number, dur: number) {
    const de = g.position.clone();
    await T(dur * 0.3, (k) => (g.position.y = de.y + (alto - de.y) * easeIO(k)));
    await T(dur * 0.4, (k) => g.position.set(de.x + (ate.x - de.x) * easeIO(k), alto, de.z + (ate.z - de.z) * easeIO(k)));
    await T(dur * 0.3, (k) => (g.position.y = alto + (ate.y - alto) * easeIO(k)));
    g.position.copy(ate);
  }
  const corA = (e: EstadoCena) => (e.carvao ? A.setCor(PRETA, 0.93) : A.setCor(AMBAR, 0.72));
  function aplicar(e: EstadoCena) {
    est = e;
    if (!ocupado) { corA(e); poca.visible = e.transbordou; fun.setResiduo(e.papel, e.noPapel); }
    const s = Math.cbrt(e.restante / 5);
    monte.visible = e.restante > 0.01 && e.ondeA !== 'vazio';
    monte.scale.set(2.9 * s + 0.01, 1.7 * s + 0.01, 2.9 * s + 0.01);
    areia.visible = e.ondeA !== 'vazio' && !e.carvao;
    if (e.ondeA !== ondeA) { ondeA = e.ondeA; if (!ocupado && ondeA !== 'vazio') void levar(A.grupo, casaA(), 24, 0.9); else if (!ocupado) A.grupo.position.copy(A_BANCADA); }
    if (e.ondeB !== ondeB) {
      const antes = ondeB;
      ondeB = e.ondeB;
      if (!ocupado) {
        if (ondeB === 'gelo') void levar(B.grupo, B_GELO, 16, 0.9); else if (antes === 'gelo' || ondeB === 'vazio') B.grupo.position.copy(B_FUNIL);
      }
    }
    // com o frasco fora dali, o funil descansa no anel
    if (!ocupado) fun.grupo.position.copy(e.ondeB === 'funil' || (e.ondeB === 'vazio' && !e.torta && !e.produto) ? F_CASA : F_APOIO);
    B.setCor(e.corante ? AMBAR : CLARA, 0.55);
    if (!ocupado) cris.set(e.cristais, e.miudos, altura(e.VB) || 4);
    if (!ocupado) {
      buch.setSolido(e.torta, e.corante ? '#f3e6bd' : '#fdfdfb');
      buch.setPapel(e.torta || e.molhado ? 'umido' : 'seco');
      buch.setFiltrado(e.mae ? 0.4 : 0, e.corante ? AMBAR : '#efe9d2');
      buch.setVacuo(e.torta > 0);
      vProd.grupo.position.copy(e.massa !== null ? prato : POS.produto);
      vProd.setPo(e.produto, e.corante ? '#f3e6bd' : '#fdfdfb');
      bal.setPorta(false);
      bal.setMassa(e.massa);
    }
    setRot(rotBal, e.massa === null ? '' : `m = <b>${fmt(e.massa, 4)} g</b>`);
    rPapel.grupo.visible = e.resPapel; rMae.grupo.visible = e.resMae;
    setRot(rotA, e.rotA); setRot(rotB, e.rotB); setRot(rotPf, e.rotPf);
    fBruto.setNivel(e.niveis.bruto); fCarvao.setNivel(e.niveis.carvao);
    res.setNiveis(e.niveisBombonas);
  }
  const animar = async (fn: () => Promise<void>, fim: () => void = () => {}) => { ocupado = true; try { await fn(); } finally { ocupado = false; jato.visible = false; fim(); if (est) aplicar(est); } };

  return {
    ...comum.api,
    aplicar,
    /** espátula com carvão até a boca do frasco; se fervia, a espuma preta sobe e transborda */
    porCarvao: (transborda: boolean) => animar(async () => {
      const g = esp.grupo, de = g.position.clone(), boca = A.grupo.position.clone().add(new THREE.Vector3(-5, geo.H + 2.5, 0));
      await T(0.7, (k) => { g.position.lerpVectors(de, boca, easeIO(k)); g.position.y += Math.sin(k * Math.PI) * 12; });
      await T(0.35, (k) => (g.rotation.z = -0.7 * easeIO(k)));
      A.setCor(PRETA, 0.93);
      if (transborda) { poca.visible = true; await T(1, (k) => { A.setVolume_mL(volA + (290 - volA) * Math.sin(k * Math.PI)); poca.scale.set(k, 1, 0.8 * k); }); poca.scale.set(1, 1, 0.8); }
      await T(0.5, (k) => { g.rotation.z = -0.7 * (1 - easeIO(k)); g.position.lerpVectors(boca, de, easeIO(k)); g.position.y += Math.sin(k * Math.PI) * 12; });
    }, () => { esp.grupo.position.set(-62, 0, 14); esp.grupo.rotation.z = 0; A.setVolume_mL(volA); }),
    aquecerFunil: () => animar(async () => {
      const boca = F_CASA.clone().setY(F_CASA.y + fun.H);
      await T(0.6, (k) => porChaleira(boca, easeIO(k)));
      jato.position.copy(boca).setY(boca.y + 2.4); jato.scale.y = 4; jato.visible = true;
      await T(0.9, () => {});
      jato.visible = false;
      await T(0.6, (k) => porChaleira(boca, 1 - easeIO(k)));
    }, () => { chal.grupo.position.copy(casaC); chal.grupo.rotation.z = 0; }),
    /** A passa por cima do funil e verte; o filtrado aparece embaixo */
    filtrar: (papel: ResiduoPapel, noPapel: number, corante: boolean) => animar(async () => {
      const g = A.grupo, V0 = volA, ate = new THREE.Vector3(F_CASA.x - geo.H - 1.5, F_CASA.y + fun.H + 3.5, F_CASA.z);
      B.setCor(corante ? AMBAR : CLARA, 0.55);
      monte.visible = areia.visible = false;
      bolhas.forEach((m) => (m.visible = false));
      await levar(g, ate, 32, 1);
      await T(0.35, (k) => (g.rotation.z = -1.35 * easeIO(k)));
      jato.position.set(F_CASA.x - 0.8, F_CASA.y + fun.H + 2.6, F_CASA.z); jato.scale.y = 5; jato.visible = true;
      await T(1.8, (k) => { A.setVolume_mL(V0 * (1 - k)); volB = V0 * k; B.setVolume_mL(volB); fun.setResiduo(k > 0.3 ? papel : 'limpo', noPapel * k); });
      jato.visible = false;
      await T(0.3, (k) => (g.rotation.z = -1.35 * (1 - easeIO(k))));
      await levar(g, A_BANCADA, 30, 0.9);
    }, () => { A.grupo.rotation.z = 0; A.grupo.position.copy(A_BANCADA); volA = 0; A.setVolume_mL(0); }),
    raspar: () => animar(async () => {
      const g = bast.grupo, dentro = B.grupo.position.clone().add(new THREE.Vector3(1.6, 2.2, 0.6));
      fun.grupo.position.copy(F_APOIO);
      await T(0.7, (k) => { g.position.lerpVectors(BASTAO, dentro, easeIO(k)); g.position.y += Math.sin(k * Math.PI) * 20; g.rotation.z = INCL * (1 - k) + 0.1 * k; });
      await T(1.1, (k) => { g.position.y = dentro.y + 1.4 * Math.sin(k * 26); cris.set(0.05 * k, false, 6); });
      await T(0.7, (k) => { g.position.lerpVectors(dentro, BASTAO, easeIO(k)); g.position.y += Math.sin(k * Math.PI) * 20; g.rotation.z = 0.1 * (1 - k) + INCL * k; });
    }, guardado),
    filtrarFrio: (torta: number, corante: boolean) => animar(async () => {
      const g = B.grupo, V0 = volB, ate = new THREE.Vector3(POS.buchner.x - geo.H - 1, 33, POS.buchner.z);
      buch.setPapel('umido'); buch.setVacuo(true);
      await levar(g, ate, 38, 1);
      await T(0.35, (k) => (g.rotation.z = -1.35 * easeIO(k)));
      buch.setFiltrando(true);
      await T(1.6, (k) => { B.setVolume_mL(V0 * (1 - k)); cris.set(1 - k, est?.miudos ?? false, altura(V0 * (1 - k)) || 1); buch.setSolido(torta * k, corante ? '#f3e6bd' : '#fdfdfb'); buch.setFiltrado(0.4 * k, corante ? AMBAR : '#efe9d2'); });
      buch.setFiltrando(false);
      await T(0.3, (k) => (g.rotation.z = -1.35 * (1 - easeIO(k))));
      await levar(g, B_FUNIL, 34, 0.8);
    }, () => { B.grupo.rotation.z = 0; B.grupo.position.copy(casaB()); volB = 0; B.setVolume_mL(0); cris.set(0, false, 1); }),
    /** água sobre a torta, ou só ar: gotas e bolhas no Kitasato */
    passarNoFunil: (s: number) => animar(async () => { buch.setVacuo(true); buch.setFiltrando(true); await T(s, () => {}); buch.setFiltrando(false); }),
    pesar: (po: number, corante: boolean) => animar(async () => {
      const g = vProd.grupo;
      buch.setSolido(0, '#fdfdfb');
      vProd.setPo(po, corante ? '#f3e6bd' : '#fdfdfb');
      bal.setPorta(true);
      const porta = new THREE.Vector3(prato.x + 17, prato.y + 0.4, prato.z);
      if (g.position.distanceTo(prato) > 1) { await levar(g, porta, 34, 1.4); await T(0.35, (k) => (g.position.x = porta.x + (prato.x - porta.x) * easeIO(k))); }
    }),
    /** rampa do aparelho até o fim da faixa */
    rampaPf: (ini: number, fim: number) => animar(async () => {
      const T0 = Math.max(60, ini - 22);
      await T(3, (k) => {
        const Tk = T0 + (fim + 0.6 - T0) * k, fu = Tk < ini ? 0 : Math.min(1, (Tk - ini) / Math.max(0.4, fim - ini));
        pf.setCapilar(true, fu);
        pf.setLeitura(Tk, fu <= 0 ? 'aquecendo' : fu < 1 ? 'fundindo…' : `fundiu ${fmt(ini, 1)}–${fmt(fim, 1)}`);
      });
      pf.setLeitura(fim, `fundiu ${fmt(ini, 1)}–${fmt(fim, 1)}`);
    }),
    zerar() { pf.setCapilar(false, 0); pf.setLeitura(null, ''); A.grupo.position.copy(A_CHAPA); ondeA = 'chapa'; B.grupo.position.copy(B_FUNIL); },
    arrumar() { if (!ocupado) { if (ondeA !== 'vazio') A.grupo.position.copy(casaA()); B.grupo.position.copy(casaB()); } },
    aoA(cb: typeof aoA) { aoA = cb; },
    aoB(cb: typeof aoB) { aoB = cb; },
    aoRaspar(cb: () => void) { aoRaspar = cb; },
    aoTempo(cb: (dt: number) => void) { aoTempo = cb; },
  };
}
export type CenaRecristalizacao = ReturnType<typeof criarCenaRecristalizacao>;
