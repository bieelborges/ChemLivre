// ============================================================
// cenaAas.ts — a BANCADA 3D da síntese do AAS (bancada O-2).
// Só desenha e anima; quem decide a química é o motor
// (src/lab/motor/sintese-aas.svelte.ts). A tela liga os dois:
// lê o estado do motor e chama `aplicar(...)` e os movimentos daqui.
// Unidade: cm. Tampo em y = 0. Peças comuns + pecasAas.ts.
// ============================================================
import * as THREE from 'three';
import { easeIO, fosco, canvasTex } from './base';
import { V } from './fabrica';
import { fmt } from '../formato';
import { criarBancadaComum } from './bancadaComum';
import { bequer } from './vidraria';
import { balancaAnalitica } from './balanca';
import { espatula, vidroDeRelogio } from './frascoReagente';
import { chapaAgitadora, banhoDeGelo } from './chapa';
import { erlenmeyer, provetaGraduada } from './erlenmeyer';
import { conjuntoBuchner } from './funilBuchner';
import { estanteTubos, aparelhoPontoFusao, ftirAtr } from './pecasAas';
import { quadroNaParede } from './quadroParede';
import a from '../../data/lab/pecas-balanca-frascos.json';
import b from '../../data/lab/pecas-chapa-bureta.json';
import c from '../../data/lab/pecas-filtracao-estufa.json';
import dados from '../../data/lab/sintese-aas-bancada.json';

const CENA = dados.cena;
const PLACA_Y = 9.7; // topo da placa da chapa

/** Zonas da esquerda para a direita: pesagem e reagentes · reação (chapa) · gelo · filtração · análise (tubos, PF, FTIR) · resíduos. */
const POS = {
  balanca: new THREE.Vector3(-134, 0, -6),
  chapa: new THREE.Vector3(-26, 0, -6),
  gelo: new THREE.Vector3(-2, 0, -2),
  buchner: new THREE.Vector3(24, 0, -22),
  produto: new THREE.Vector3(22, 0, 12),
  estante: new THREE.Vector3(44, 0, 8),
  pf: new THREE.Vector3(64, 0, -10),
  ftir: new THREE.Vector3(90, 0, -12),
};
const ERL_LOCAL = {
  bancada: new THREE.Vector3(-40, 0, 16),
  banho: new THREE.Vector3(POS.chapa.x, PLACA_Y + 0.4, POS.chapa.z - 3.8),
  gelo: new THREE.Vector3(POS.gelo.x, 0.6, POS.gelo.z),
};

export type LocalErl = keyof typeof ERL_LOCAL;
export type LocalProduto = 'bancada' | 'balanca';

export interface EstadoCena {
  frascos: { sa: number; anidrido: number; h3po4: number; etanol: number; fecl3: number };
  balanca: { leitura: number | null; porta: boolean; vidroSa: boolean; saNoVidro: number };
  proveta_mL: number;
  erlenmeyer: { volume_mL: number; cor: string; opacidade: number; cristais: number; agitando: boolean };
  chapa: { ligada: boolean; T: number };
  buchner: { vacuo: boolean };
  produto: { po: number; cor: string };
  tubos: (string | null)[];
  pf: { T: number | null; estado: string; capilar: boolean; fundido: number };
  atr: { braco: number; amostra: boolean; medindo: boolean };
  capela: boolean;
  residuos: { filtrado: boolean; recristal: boolean; tubos: boolean };
  niveisBombonas: Record<string, number>;
}

export function criarCenaAas(container: HTMLElement) {
  const comum = criarBancadaComum(container, { tampo: { largura: 330, centroX: 0, centroZ: -7 } });
  const { f, T, mobile, por, reg, setRot, painelPreso, residuos } = comum;
  const { scene, rotulo } = f;

  // ---------------- balança, vidro de relógio, espátula ----------------
  const bal = por(balancaAnalitica(a.balanca as any), POS.balanca);
  bal.setMassa(null);
  const vidroSa = por(vidroDeRelogio(a.vidro_de_relogio), POS.balanca.clone().add(bal.pratoPos), { 'vidro-relogio': 'vidro-sa' });
  const rotBal = reg('bal', rotulo(bal.grupo, new THREE.Vector3(0, 33.5, 0), 'cima'));
  por(espatula(a.espatula), [-122, 0, 14]);

  // ---------------- frascos ----------------
  const seg = dados.reagentes_seguranca.lista;
  const frasco = (alvo: string, k: number, x: number, forma: 'sólido' | 'líquido', cor: string) => comum.frasco(alvo, seg[k], x, forma, cor);
  const frSa = frasco('frasco-sa', 0, -112, 'sólido', '#f6f6f3');
  const frAnid = frasco('frasco-anidrido', 1, -99, 'líquido', '#f2f4f6');
  const frH3po4 = frasco('frasco-h3po4', 2, -86, 'líquido', '#eef1f4');
  const frEtanol = frasco('frasco-etanol', 3, -73, 'líquido', '#eef3f8');
  const frFecl3 = frasco('frasco-fecl3', 4, -60, 'líquido', '#d8a53a');

  // proveta de água gelada
  const prov = por(provetaGraduada((b.proveta.variantes as any)['50']), [-47, 0, -6]);
  prov.setCor('#dce9f7', 0.45);
  const rotProv = reg('prov', rotulo(prov.grupo, new THREE.Vector3(0, 25, 0), 'cima'));

  // ---------------- chapa + banho-maria + Erlenmeyer ----------------
  const chapa = por(chapaAgitadora(b.chapa as any), POS.chapa);
  chapa.setTemperatura(25);
  chapa.setLigada(false);
  chapa.setAgitacao(0);
  f.raioFixo.add('chapa-temp').add('chapa-agit').add('chapa-liga');
  const banho = bequer(CENA.banho_maria);
  banho.grupo.position.set(POS.chapa.x, PLACA_Y, POS.chapa.z - 3.8);
  banho.setNivel(0.55);
  banho.setCor('#cfe6f5', 0.3);
  scene.add(banho.grupo);
  f.marcar(banho.grupo, 'banho-maria');
  const rotBanho = reg('banho', rotulo(banho.grupo, new THREE.Vector3(0, 14.5, 0), 'cima'));

  const erl = erlenmeyer({ volume_mL: 125 });
  erl.grupo.position.copy(ERL_LOCAL.bancada);
  scene.add(erl.grupo);
  f.marcar(erl.grupo, 'erlenmeyer');
  const rotErl = reg('erl', rotulo(erl.grupo, new THREE.Vector3(0, 14, 0), 'cima'));
  // cristais no fundo do Erlenmeyer
  const monte = new THREE.Mesh(new THREE.SphereGeometry(2.4, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), fosco('#fbfbf6', 0.95));
  monte.position.y = erl.geometria.yFundo;
  monte.visible = false;
  erl.grupo.add(monte);
  // lupa molecular presa ao Erlenmeyer
  const { ancora: ancoraLupa, obj: objLupa } = painelPreso(erl.grupo, [5, 8, 0]);

  // ---------------- gelo, Büchner, produto ----------------
  const gelo = por(banhoDeGelo(b.banho_de_gelo as any), POS.gelo);
  gelo.setGelo(0.8);
  const buch = por(conjuntoBuchner({ buchner: c.buchner, kitassato: c.kitassato, adaptador_borracha: c.adaptador_borracha, mangueira_vacuo: c.mangueira_vacuo } as any), POS.buchner);
  buch.setPapel('seco');
  const vidroProd = por(vidroDeRelogio(a.vidro_de_relogio), POS.produto, { 'vidro-relogio': 'vidro-produto' });
  const rotProd = reg('prod', rotulo(vidroProd.grupo, new THREE.Vector3(0, 6, 0), 'cima'));

  // ---------------- análise: tubos, PF, FTIR-ATR ----------------
  const est = por(estanteTubos(['padrão', 'bruto', 'recrist.']), POS.estante);
  const rotEst = reg('est', rotulo(est.grupo, new THREE.Vector3(0, 15, 0), 'cima'));
  const pf = por(aparelhoPontoFusao(), POS.pf);
  const rotPf = reg('pf', rotulo(pf.grupo, new THREE.Vector3(0, 21, 0), 'cima'));
  const ir = por(ftirAtr(), POS.ftir);
  const rotIr = reg('ir', rotulo(ir.grupo, new THREE.Vector3(0, 27, 0), 'cima'));
  const { ancora: ancoraEspectro, obj: objEsp } = painelPreso(ir.grupo, [16, 16, 0]);

  // ---------------- capela (placa com LED, perto do anidrido) ----------------
  const capGrupo = new THREE.Group();
  const placaTex = canvasTex(256, 96, (ctx, w, h) => {
    ctx.fillStyle = '#2b3038';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#f2f4f7';
    ctx.font = '700 34px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('CAPELA · exaustão', w / 2, h * 0.38);
    ctx.font = '600 24px sans-serif';
    ctx.fillText('toque para ligar', w / 2, h * 0.75);
  });
  const placa = new THREE.Mesh(new THREE.PlaneGeometry(12, 4.5), new THREE.MeshBasicMaterial({ map: placaTex.tex }));
  placa.position.y = 5.6;
  const poste = new THREE.Mesh(new THREE.BoxGeometry(0.5, 5, 0.5), fosco('#2b3038', 0.5));
  poste.position.y = 2.5;
  const led = new THREE.Mesh(new THREE.SphereGeometry(0.45, 12, 8), new THREE.MeshBasicMaterial({ color: '#7a2f2f' }));
  led.position.set(4.8, 7.4, 0.2);
  capGrupo.add(poste, placa, led);
  capGrupo.position.set(-92, 0, 24);
  scene.add(capGrupo);
  f.marcar(capGrupo, 'capela');

  // ---------------- resíduos: 3 bombonas + pia; itens arrastáveis ----------------
  const BOMB = [
    { tipo: 'ácidos/bases aquosos' as const, id: 'aquoso', x: 122, cor: '#2f7bbf' },
    { tipo: 'orgânico não halogenado' as const, id: 'organico', x: 139, cor: '#e0702b' },
    { tipo: 'metais pesados' as const, id: 'metais', x: 156, cor: '#6b6f78' },
  ];
  const PIA_POS = new THREE.Vector3(106, 0, 22);
  const res = residuos({ bombonas: BOMB, pia: { dados: CENA.pia, pos: PIA_POS }, alcance: 15 });
  const erlRes = (nome: string, pos: [number, number, number], cor: string) => {
    const e = erlenmeyer({ volume_mL: 125 });
    e.setNivel(0.55);
    e.setCor(cor, 0.45);
    por({ grupo: e.grupo, alvos: { [nome]: e.grupo }, atualizar: e.atualizar, destruir: e.destruir }, pos);
    return e;
  };
  const resFiltrado = erlRes('res-filtrado', [137, 0, 26], '#e6eef7');
  const resRecristal = erlRes('res-recristal', [149, 0, 26], '#eef3f8');
  const resTubos = erlRes('res-tubos', [161, 0, 26], '#b48ab8');

  // ---------------- quadros nas paredes ----------------
  const QX = [-118, -76, -10, 56];
  dados.quadros.itens.forEach((q, i) => {
    f.adicionarPeca(quadroNaParede({ titulo: q.titulo, texto: q.curto, largura: 34, altura: 24, posicao: [QX[i], 64], alvo: q.alvo, tipo: i % 2 ? 'branco' : 'negro' }));
  });

  // ---------------- câmera ----------------
  f.registrarVisao('geral', () => (mobile() ? V([-10, 90, 250], [-10, 28, -8]) : V([0, 100, 252], [0, 30, -8])));
  f.registrarVisao('quadros', () => (mobile() ? V([-20, 80, 190], [-20, 56, -40]) : V([0, 70, 190], [0, 56, -40])));
  f.registrarVisao('dentro', () => V([POS.ftir.x + 4, 40, 30], [POS.ftir.x + 4, 15, -10]));
  f.controls.maxDistance = 460;
  f.iniciarCamera();


  // ---------------- laço por quadro: agitação suave do Erlenmeyer no banho ----------------
  let agitando = false;
  f.aoQuadro((_dt, t) => {
    if (agitando && localErl === 'banho') erl.grupo.rotation.z = Math.sin(t * 2.2) * 0.05;
    else if (erl.grupo.rotation.z !== 0 && !despejando) erl.grupo.rotation.z = 0;
  });

  // ---------------- movimentos ----------------
  let movendo: Promise<unknown> = Promise.resolve();
  const seq = <A>(fn: () => Promise<A>) => (movendo = movendo.then(fn, fn)) as Promise<A>;
  const subir = 36;
  let localErl: LocalErl = 'bancada';
  let localProd: LocalProduto = 'bancada';
  let despejando = false;
  /** leva o Erlenmeyer: sobe, anda por cima e desce no destino */
  function irErlenmeyer(destino: LocalErl) {
    return seq(async () => {
      if (destino === localErl) return;
      localErl = destino;
      const de = erl.grupo.position.clone();
      const ate = ERL_LOCAL[destino].clone();
      await T(0.45, (k) => erl.grupo.position.set(de.x, de.y + (subir - de.y) * easeIO(k), de.z));
      await T(0.8, (k) => erl.grupo.position.set(de.x + (ate.x - de.x) * easeIO(k), subir, de.z + (ate.z - de.z) * easeIO(k)));
      await T(0.5, (k) => erl.grupo.position.set(ate.x, subir + (ate.y - subir) * easeIO(k), ate.z));
    });
  }
  /** despeja a suspensão do Erlenmeyer no funil (inclina e esvazia; os cristais formam a torta) */
  function despejar(solidoFinal: number, corFiltrado = '#eef3f8') {
    return seq(async () => {
      despejando = true;
      const de = erl.grupo.position.clone();
      await T(0.45, (k) => erl.grupo.position.set(de.x, de.y + (subir - de.y) * easeIO(k), de.z));
      const d2 = erl.grupo.position.clone();
      const ate = new THREE.Vector3(POS.buchner.x - 6, 31, POS.buchner.z);
      await T(0.9, (k) => erl.grupo.position.set(d2.x + (ate.x - d2.x) * easeIO(k), subir + (ate.y - subir) * easeIO(k), d2.z + (ate.z - d2.z) * easeIO(k)));
      buch.setPapel('umido');
      buch.setFiltrando(true);
      buch.setVacuo(true);
      await T(2.0, (k) => {
        erl.grupo.rotation.z = -1.2 * Math.min(1, k * 2.5);
        buch.setSolido(solidoFinal * Math.min(1, k * 1.2), '#fbfbf6');
        buch.setFiltrado(0.1 + 0.55 * k, corFiltrado);
        erl.setNivel(Math.max(0, 0.5 * (1 - Math.min(1, k * 1.15))));
        monte.scale.setScalar(Math.max(0.01, 1 - k));
      });
      monte.visible = false;
      buch.setFiltrando(false);
      erl.grupo.rotation.z = 0;
      despejando = false;
      localErl = 'bancada';
      const d3 = erl.grupo.position.clone();
      const volta = ERL_LOCAL.bancada.clone();
      await T(0.8, (k) => erl.grupo.position.set(d3.x + (volta.x - d3.x) * easeIO(k), d3.y + (subir - d3.y) * easeIO(k), d3.z + (volta.z - d3.z) * easeIO(k)));
      const d4 = erl.grupo.position.clone();
      await T(0.5, (k) => erl.grupo.position.set(d4.x, d4.y * (1 - easeIO(k)), d4.z));
      monte.scale.setScalar(1);
    });
  }
  /** lava a torta no funil; `encolhe` < 1 mostra cristais perdidos (água quente) */
  function lavarSolido(solido: number, encolhe = 1) {
    return seq(async () => {
      buch.setFiltrando(true);
      await T(1.8, (k) => {
        buch.setSolido(solido * (1 - (1 - encolhe) * k), '#fbfbf6');
        buch.setFiltrado(0.65 + 0.2 * k, '#eef3f8');
      });
      buch.setFiltrando(false);
    });
  }
  /** passa os cristais do funil de volta ao Erlenmeyer (para recristalizar) */
  function devolverAoErlenmeyer() {
    return seq(async () => {
      await T(0.8, (k) => buch.setSolido(0.6 * (1 - k), '#fbfbf6'));
      buch.setSolido(0, '#fbfbf6');
      buch.setPapel('seco');
      buch.setFiltrado(0, '#eef3f8');
      monte.visible = true;
      monte.scale.setScalar(0.8);
    });
  }
  /** passa o sólido do funil para o vidro de relógio do produto */
  function transferirSolido(po: number) {
    return seq(async () => {
      await T(0.8, (k) => {
        buch.setSolido(0.6 * (1 - k), '#fbfbf6');
        vidroProd.setPo(po * k, '#fbfbf6');
      });
      buch.setSolido(0, '#fbfbf6');
      buch.setVacuo(false);
    });
  }
  function levarProduto(destino: LocalProduto) {
    return seq(async () => {
      if (destino === localProd) return;
      localProd = destino;
      const g = vidroProd.grupo;
      const de = g.position.clone();
      const alvo = destino === 'bancada' ? POS.produto.clone() : POS.balanca.clone().add(bal.pratoPos);
      const alto = Math.max(de.y, alvo.y) + 14;
      await T(0.4, (k) => g.position.set(de.x, de.y + (alto - de.y) * easeIO(k), de.z));
      await T(1.0, (k) => g.position.set(de.x + (alvo.x - de.x) * easeIO(k), alto, de.z + (alvo.z - de.z) * easeIO(k)));
      await T(0.4, (k) => g.position.set(alvo.x, alto + (alvo.y - alto) * easeIO(k), alvo.z));
    });
  }
  /** rampa de aquecimento do aparelho de PF até o fim da faixa de fusão */
  function rampaPf(inicio: number, fim: number) {
    return seq(async () => {
      pf.setCapilar(true, 0);
      const T0 = Math.max(100, inicio - 25);
      await T(3.2, (k) => {
        const Tk = T0 + (fim + 1 - T0) * k;
        const fund = Tk < inicio ? 0 : Math.min(1, (Tk - inicio) / Math.max(0.5, fim - inicio));
        pf.setCapilar(true, fund);
        pf.setLeitura(Tk, fund <= 0 ? 'aquecendo' : fund < 1 ? 'fundindo…' : `fundiu ${fmt(inicio, 1)}–${fmt(fim, 1)}`);
      });
      pf.setLeitura(fim, `fundiu ${fmt(inicio, 1)}–${fmt(fim, 1)}`);
    });
  }
  /** braço do ATR desce/sobe */
  let bracoAtual = 0;
  function moverBraco(alvo: number) {
    return seq(async () => {
      const de = bracoAtual;
      await T(0.6, (k) => ir.setBraco(de + (alvo - de) * easeIO(k)));
      bracoAtual = alvo;
    });
  }

  // ---------------- aplicar o estado do motor ----------------
  let ultimaChave = '';
  function aplicar(e: EstadoCena) {
    frSa.setNivel(e.frascos.sa);
    frAnid.setNivel(e.frascos.anidrido);
    frH3po4.setNivel(e.frascos.h3po4);
    frEtanol.setNivel(e.frascos.etanol);
    frFecl3.setNivel(e.frascos.fecl3);
    bal.setMassa(e.balanca.leitura);
    bal.setPorta(e.balanca.porta);
    vidroSa.grupo.visible = e.balanca.vidroSa;
    vidroSa.setPo(Math.min(1, e.balanca.saNoVidro / 4), '#fbfbf8');
    setRot(rotBal, e.balanca.leitura === null ? '' : `m = <b>${fmt(e.balanca.leitura, 4)} g</b>`);
    prov.setNivel(e.proveta_mL / 50);
    setRot(rotProv, `água gelada <b>${fmt(e.proveta_mL, 0)} mL</b>`);
    // Erlenmeyer
    const chave = `${e.erlenmeyer.volume_mL.toFixed(1)}${e.erlenmeyer.cor}${e.erlenmeyer.opacidade}`;
    if (chave !== ultimaChave && !despejando) {
      ultimaChave = chave;
      erl.setVolume_mL(e.erlenmeyer.volume_mL);
      erl.setCor(e.erlenmeyer.cor, e.erlenmeyer.opacidade);
    }
    if (!despejando) {
      monte.visible = e.erlenmeyer.cristais > 0;
      if (monte.visible) monte.scale.set(0.5 + 0.6 * e.erlenmeyer.cristais, 0.35 + 0.4 * e.erlenmeyer.cristais, 0.5 + 0.6 * e.erlenmeyer.cristais);
    }
    agitando = e.erlenmeyer.agitando;
    setRot(rotErl, e.erlenmeyer.volume_mL > 0.05 ? `Erlenmeyer: <b>${fmt(e.erlenmeyer.volume_mL, 1)} mL</b>` : '');
    // chapa e banho
    chapa.setLigada(e.chapa.ligada);
    chapa.setTemperatura(e.chapa.T);
    chapa.setAgitacao(0);
    setRot(rotBanho, `banho <b>${fmt(e.chapa.T, 0)} °C</b>`);
    // Büchner e produto
    buch.setVacuo(e.buchner.vacuo);
    if (!e.buchner.vacuo) buch.setFiltrando(false);
    vidroProd.setPo(e.produto.po, e.produto.cor);
    setRot(rotProd, e.produto.po > 0 ? 'produto' : '');
    // análise
    e.tubos.forEach((cor, i) => est.setTubo(i, cor));
    setRot(rotEst, e.tubos.some(Boolean) ? 'FeCl₃' : '');
    if (e.pf.T === null) pf.setLeitura(null, e.pf.estado);
    pf.setCapilar(e.pf.capilar, e.pf.fundido);
    setRot(rotPf, e.pf.estado ? `<b>${e.pf.estado}</b>` : '');
    ir.setAmostra(e.atr.amostra);
    ir.setMedindo(e.atr.medindo);
    if (Math.abs(e.atr.braco - bracoAtual) > 0.01) void moverBraco(e.atr.braco);
    setRot(rotIr, e.atr.amostra ? (e.atr.braco > 0.5 ? 'braço baixado' : 'braço erguido') : '');
    // capela e resíduos
    (led.material as THREE.MeshBasicMaterial).color.set(e.capela ? '#3fd16a' : '#7a2f2f');
    resFiltrado.grupo.visible = e.residuos.filtrado;
    resRecristal.grupo.visible = e.residuos.recristal;
    resTubos.grupo.visible = e.residuos.tubos;
    res.setNiveis(e.niveisBombonas);
  }

  return {
    ...comum.api,
    aplicar,
    ancoraLupa,
    ancoraEspectro,
    mostrarLupa: (on: boolean) => (objLupa.visible = on),
    mostrarEspectro: (on: boolean) => (objEsp.visible = on),
    setPortaBalanca: (on: boolean) => bal.setPorta(on),
    setGelo: (g: number) => gelo.setGelo(g),
    irErlenmeyer,
    despejar,
    lavarSolido,
    devolverAoErlenmeyer,
    transferirSolido,
    levarProduto,
    rampaPf,
    get localErlenmeyer() {
      return localErl;
    },
    get localProduto() {
      return localProd;
    },
  };
}

export type CenaAas = ReturnType<typeof criarCenaAas>;
