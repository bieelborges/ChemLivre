// ============================================================
// cenaExtracao.ts — a BANCADA 3D da extração ácido-base. Só desenha e anima; a química é do motor
// (src/lab/motor/extracao-acido-base.svelte.ts). Béqueres e Erlenmeyer andam sozinhos até o lugar que o estado pede.
// Unidade: cm. Tampo em y = 0. Peças comuns + funilSeparacao.ts.
// ============================================================
import * as THREE from 'three';
import { easeIO, fosco } from './base';
import { V } from './fabrica';
import { fmt } from '../formato';
import { criarBancadaComum, gestoTorneira } from './bancadaComum';
import { bequer } from './vidraria';
import { balancaAnalitica } from './balanca';
import { espatula, vidroDeRelogio } from './frascoReagente';
import { chapaAgitadora, banhoDeGelo } from './chapa';
import { erlenmeyer } from './erlenmeyer';
import { conjuntoBuchner } from './funilBuchner';
import { aparelhoPontoFusao } from './pecasAas';
import { cubaCcd, funilNoSuporte, type EstadoFunil, type Mancha } from './funilSeparacao';
import { quadroNaParede } from './quadroParede';
import a from '../../data/lab/pecas-balanca-frascos.json';
import b from '../../data/lab/pecas-chapa-bureta.json';
import c from '../../data/lab/pecas-filtracao-estufa.json';
import dados from '../../data/lab/extracao-acido-base.json';

const CENA = dados.cena;
const PLACA_Y = 9.7; // topo da placa da chapa
const X = { balanca: -100, funil: 14, gelo: 48, chapa: 76, buchner: 104, ccd: 128, pf: 164 };

export type Local = 'bancada' | 'funil' | 'gelo' | 'banho';
type Frasco = 'bq1' | 'bq2' | 'erl';
const LOCAIS: Record<Frasco, Partial<Record<Local, THREE.Vector3>>> = {
  bq1: { bancada: new THREE.Vector3(-8, 0, 17), funil: new THREE.Vector3(X.funil, 0.9, -4), gelo: new THREE.Vector3(X.gelo - 4.6, 0.6, -2) },
  bq2: { bancada: new THREE.Vector3(3, 0, 19), funil: new THREE.Vector3(X.funil, 0.9, -4), gelo: new THREE.Vector3(X.gelo + 4.6, 0.6, -2) },
  erl: { bancada: new THREE.Vector3(29, 0, 17), funil: new THREE.Vector3(X.funil, 0.9, -4), banho: new THREE.Vector3(X.chapa, PLACA_Y + 0.4, -9.8) },
};
export interface EstadoBequer { V: number; cor: string; opacidade: number; solido: number; corSolido: string; local: Local; pH: string }
export interface EstadoCena {
  niveis: { mistura: number; acetato: number; dcm: number; bic: number; hcl: number; naoh: number; sulfato: number };
  balanca: { leitura: number; vidro: boolean; po: number };
  funil: Omit<EstadoFunil, 'alturaQueda'>;
  bq1: EstadoBequer; bq2: EstadoBequer; erl: EstadoBequer;
  recipiente: Frasco;
  chapa: { ligada: boolean; T: number };
  vidros: { po: number; cor: string; massa: number | null }[];
  placa: { estado: string; manchas: Mancha[] };
  residuos: { aguas: boolean; solvente: boolean; solidos: boolean };
  niveisBombonas: Record<string, number>;
}

export function criarCenaExtracao(container: HTMLElement) {
  const comum = criarBancadaComum(container, { tampo: { largura: 390, centroX: 62, centroZ: -7 } });
  const { f, T, mobile, por, reg, setRot, painelPreso, residuos } = comum;
  const { scene, rotulo } = f;

  // ---------------- pesagem e frascos ----------------
  const bal = por(balancaAnalitica(a.balanca as any), [X.balanca, 0, -6]);
  const vidroMist = por(vidroDeRelogio(a.vidro_de_relogio), new THREE.Vector3(X.balanca, 0, -6).add(bal.pratoPos), { 'vidro-relogio': 'vidro-mistura' });
  const rotBal = reg('bal', rotulo(bal.grupo, new THREE.Vector3(0, 33.5, 0), 'cima'));
  por(espatula(a.espatula), [X.balanca + 14, 0, 15]);
  const seg = dados.reagentes_seguranca.lista;
  const mist = { ...seg[1], nome: 'mistura (3 sólidos)', formula: 'ácido + amina + neutro', pictogramas: ['GHS05', 'GHS06', 'GHS08', 'GHS09'] };
  const fr = {
    mistura: comum.frasco('frasco-mistura', mist, -80, 'sólido', '#efdf95'),
    acetato: comum.frasco('frasco-acetato', seg[3], -68, 'líquido', '#eef3f8'),
    dcm: comum.frasco('frasco-dcm', seg[4], -56, 'líquido', '#eef3f8'),
    bic: comum.frasco('frasco-bic', seg[5], -44, 'líquido', '#eef3f8'),
    hcl: comum.frasco('frasco-hcl', seg[6], -32, 'líquido', '#f2f4ee'),
    naoh: comum.frasco('frasco-naoh', seg[7], -20, 'líquido', '#eef1f4'),
    sulfato: comum.frasco('frasco-sulfato', seg[8], -8, 'sólido', '#fbfbfb'),
  };

  // ---------------- funil, béqueres e Erlenmeyer ----------------
  const fun = por(funilNoSuporte(), [X.funil, 0, -4]);
  const rotFun = reg('fun', rotulo(fun.grupo, new THREE.Vector3(0, 39, 0), 'cima'));
  f.raioFixo.add('funil-torneira');
  const fazBequer = (nome: 'bq1' | 'bq2') => {
    const q = bequer(CENA.bequer_250);
    const monte = new THREE.Mesh(new THREE.SphereGeometry(2.9, 24, 10, 0, Math.PI * 2, 0, Math.PI / 2), fosco('#ffffff', 0.95));
    monte.position.y = 0.2;
    q.grupo.add(monte);
    q.grupo.position.copy(LOCAIS[nome].bancada!);
    scene.add(q.grupo);
    f.marcar(q.grupo, nome === 'bq1' ? 'bequer-1' : 'bequer-2');
    return { ...q, monte, rot: reg(nome, rotulo(q.grupo, new THREE.Vector3(0, 11.5, 0), 'cima')) };
  };
  const bqs = { bq1: fazBequer('bq1'), bq2: fazBequer('bq2') };
  const rIn = CENA.bequer_250.diametro_mm / 20 - 0.12;
  const util = CENA.bequer_250.altura_max_mm / 10 - 0.18 - 0.4;
  const nivelBq = (V: number) => Math.min(1, V / (Math.PI * rIn * rIn * util));
  const erl = erlenmeyer({ volume_mL: 125 });
  erl.grupo.position.copy(LOCAIS.erl.bancada!);
  scene.add(erl.grupo);
  f.marcar(erl.grupo, 'erlenmeyer');
  const rotErl = reg('erl', rotulo(erl.grupo, new THREE.Vector3(0, 14, 0), 'cima'));

  // ---------------- gelo, banho, filtração, produtos ----------------
  por(banhoDeGelo(b.banho_de_gelo as any), [X.gelo, 0, -2]).setGelo(0.55);
  const chapa = por(chapaAgitadora(b.chapa as any), [X.chapa, 0, -6]);
  chapa.setAgitacao(0);
  f.raioFixo.add('chapa-temp').add('chapa-agit').add('chapa-liga');
  const banho = bequer(CENA.banho_maria);
  banho.grupo.position.set(X.chapa, PLACA_Y, -9.8);
  banho.setNivel(0.4);
  banho.setCor('#cfe6f5', 0.3);
  scene.add(banho.grupo);
  f.marcar(banho.grupo, 'banho-maria');
  const rotBanho = reg('banho', rotulo(banho.grupo, new THREE.Vector3(0, 13, 0), 'cima'));
  const buch = por(conjuntoBuchner({ buchner: c.buchner, kitassato: c.kitassato, adaptador_borracha: c.adaptador_borracha, mangueira_vacuo: c.mangueira_vacuo } as any), [X.buchner, 0, -22]);
  buch.setPapel('seco');
  const vidros = [0, 1, 2].map((i) => {
    const v = por(vidroDeRelogio(a.vidro_de_relogio), [92 + i * 12, 0, 13], { 'vidro-relogio': `produto-${i}` });
    return { ...v, rot: reg('prod', rotulo(v.grupo, new THREE.Vector3(0, 5, 0), 'cima')) };
  });

  // ---------------- análise ----------------
  const ccd = por(cubaCcd(dados.simulacao.rf), [X.ccd, 0, -8]);
  const { ancora: ancoraPlaca, obj: objPlaca } = painelPreso(ccd.grupo, [25, 14, 0]);
  const pf = por(aparelhoPontoFusao(), [X.pf, 0, -10]);
  const rotPf = reg('pf', rotulo(pf.grupo, new THREE.Vector3(0, 21, 0), 'cima'));

  // ---------------- resíduos ----------------
  const BOMB = [
    { tipo: 'ácidos/bases aquosos' as const, id: 'aquoso', x: 192, cor: '#2f7bbf' },
    { tipo: 'orgânico não halogenado' as const, id: 'organico', x: 209, cor: '#e0702b' },
    { tipo: 'orgânico halogenado' as const, id: 'halogenado', x: 226, cor: '#8a4fb0' },
    { tipo: 'sólidos contaminados' as const, id: 'solidos', x: 243, cor: '#6b6f78' },
  ];
  let abertura = 0;
  let aoGirarTorneira: (x: number) => void = () => {};
  let aoDrenar: (mL: number) => void = () => {};
  const res = residuos({
    bombonas: BOMB, pia: { dados: CENA.pia, pos: new THREE.Vector3(176, 0, 24) }, alcance: 15,
    gestos: { 'funil-torneira': gestoTorneira(() => abertura, (x) => aoGirarTorneira(x)) },
  });
  const erlRes = (nome: string, x: number, cor: string) => {
    const e = erlenmeyer({ volume_mL: 125 });
    e.setNivel(0.55);
    e.setCor(cor, 0.5);
    por({ grupo: e.grupo, alvos: { [nome]: e.grupo }, atualizar: e.atualizar, destruir: e.destruir }, [x, 0, 26]);
    return e.grupo;
  };
  const resG = { aguas: erlRes('res-aguas', 206, '#e6eef7'), solvente: erlRes('res-solvente', 220, '#eef3f8'), solidos: erlRes('res-solidos', 234, '#d8d5c8') };

  // ---------------- quadros e câmera ----------------
  const QX = [-78, -30, 62, 110];
  dados.quadros.itens.forEach((q, i) => {
    f.adicionarPeca(quadroNaParede({ titulo: q.titulo, texto: q.curto, largura: 34, altura: 24, posicao: [QX[i], 64], alvo: q.alvo, tipo: i % 2 ? 'branco' : 'negro' }));
  });
  f.registrarVisao('geral', () => (mobile() ? V([20, 80, 210], [14, 26, -8]) : V([42, 92, 236], [42, 28, -8])));
  f.registrarVisao('quadros', () => (mobile() ? V([16, 80, 210], [16, 56, -40]) : V([16, 70, 200], [16, 56, -40])));
  f.registrarVisao('dentro', () => V([X.ccd + 24, 42, 62], [X.ccd + 24, 12, -8]));
  f.controls.maxDistance = 480;
  f.iniciarCamera();

  // ---------------- laço por quadro: vidraria anda até o lugar e os níveis acompanham ----------------
  let est: EstadoCena | null = null;
  const Vv = { bq1: 0, bq2: 0, erl: 0 };
  const andar = (o: THREE.Object3D, alvo: THREE.Vector3, dt: number) => {
    const dx = alvo.x - o.position.x;
    const dz = alvo.z - o.position.z;
    const d = Math.hypot(dx, dz);
    const passo = Math.min(d, 75 * dt);
    if (d > 1e-3) { o.position.x += (dx / d) * passo; o.position.z += (dz / d) * passo; }
    const y = alvo.y + Math.min(14, (d - passo) * 1.6); // sobe para passar por cima e desce ao chegar
    o.position.y += (y - o.position.y) * Math.min(1, dt * 14);
  };
  f.aoQuadro((dt) => {
    if (!est) return;
    for (const q of ['bq1', 'bq2', 'erl'] as const) {
      const e = est[q];
      const g = q === 'erl' ? erl : bqs[q];
      andar(g.grupo, LOCAIS[q][e.local] ?? LOCAIS[q].bancada!, dt);
      if (Math.abs(Vv[q] - e.V) > 0.05) {
        Vv[q] += (e.V - Vv[q]) * Math.min(1, dt * 4);
        if (Math.abs(Vv[q] - e.V) <= 0.05) Vv[q] = e.V;
        if (q === 'erl') erl.setVolume_mL(Math.min(125, Vv.erl));
        else bqs[q].setNivel(nivelBq(Vv[q]));
      }
    }
    if (abertura > 0 && est.funil.Vaq + est.funil.Vorg > 0) aoDrenar(abertura * dados.simulacao.vazao_mL_s * Math.min(dt, 0.1));
  });

  // ---------------- movimentos ----------------
  let fila: Promise<unknown> = Promise.resolve();
  const seq = <A>(fn: () => Promise<A>) => (fila = fila.then(fn, fn)) as Promise<A>;
  /** inverte o funil com a torneira para cima; `agitar` sacode e turva as camadas, que depois se separam */
  function inverter(agitar: boolean) {
    return seq(async () => {
      await T(0.7, (k) => fun.setPose(easeIO(k)));
      if (agitar) {
        await T(1.8, (k) => {
          fun.setTurvo(Math.min(1, k * 4));
          fun.setPose(1, 0.22 * Math.sin(k * Math.PI * 10) * (1 - k * 0.3));
        });
      } else await T(0.9, () => {});
      await T(0.7, (k) => fun.setPose(1 - easeIO(k)));
      if (agitar) await T(1.4, (k) => fun.setTurvo(1 - k));
    });
  }
  function filtrar(cor: string, po: number) {
    return seq(async () => {
      buch.setPapel('umido');
      buch.setVacuo(true);
      buch.setFiltrando(true);
      await T(1.8, (k) => { buch.setSolido(po * k, cor); buch.setFiltrado(0.1 + 0.5 * k, '#eef3f8'); });
      buch.setFiltrando(false);
      await T(0.6, (k) => buch.setSolido(po * (1 - k), cor));
      buch.setVacuo(false);
    });
  }
  function rampaPf(inicio: number, fim: number) {
    return seq(async () => {
      pf.setCapilar(true, 0);
      const T0 = inicio - 25;
      await T(2.2, (k) => {
        const t = T0 + (fim + 1 - T0) * k;
        const x = t < inicio ? 0 : Math.min(1, (t - inicio) / Math.max(0.5, fim - inicio));
        pf.setCapilar(true, x);
        pf.setLeitura(t, x <= 0 ? 'aquecendo' : x < 1 ? 'fundindo…' : `fundiu ${fmt(inicio, 1)}–${fmt(fim, 1)}`);
      });
      setRot(rotPf, `<b>${fmt(inicio, 1)}–${fmt(fim, 1)} °C</b>`);
    });
  }

  // ---------------- aplicar o estado do motor ----------------
  let chavePlaca = '';
  function aplicar(e: EstadoCena) {
    est = e;
    abertura = e.funil.abertura;
    for (const k of Object.keys(fr) as (keyof typeof fr)[]) fr[k].setNivel(e.niveis[k]);
    bal.setMassa(e.balanca.leitura);
    bal.setPorta(true);
    vidroMist.grupo.visible = e.balanca.vidro;
    vidroMist.setPo(e.balanca.po, '#f0e2a0');
    setRot(rotBal, `m = <b>${fmt(e.balanca.leitura, 4)} g</b>`);
    fun.setEstado({ ...e.funil, alturaQueda: 1.5 + nivelBq(e[e.recipiente].V) * util });
    const V = e.funil.Vaq + e.funil.Vorg;
    setRot(rotFun, V < 0.5 ? '' : `aquosa <b>${fmt(e.funil.Vaq, 0)} mL</b> · orgânica <b>${fmt(e.funil.Vorg, 0)} mL</b>`);
    for (const q of ['bq1', 'bq2'] as const) {
      const p = bqs[q];
      p.setCor(e[q].cor, e[q].opacidade);
      if (e[q].V < 0.05) p.setNivel(0);
      p.monte.visible = e[q].solido > 0.01;
      p.monte.scale.set(0.55 + 0.45 * e[q].solido, 0.2 + 0.4 * e[q].solido, 0.55 + 0.45 * e[q].solido);
      (p.monte.material as THREE.MeshStandardMaterial).color.set(e[q].corSolido);
      setRot(p.rot, `béquer ${q === 'bq1' ? 1 : 2}${e[q].V > 0.5 ? `: <b>${fmt(e[q].V, 0)} mL</b>${e[q].pH ? ` · pH <b>${e[q].pH}</b>` : ''}` : ''}`);
    }
    erl.setCor(e.erl.cor, e.erl.opacidade);
    setRot(rotErl, e.erl.V > 0.5 ? `fase orgânica: <b>${fmt(e.erl.V, 0)} mL</b>` : '');
    chapa.setLigada(e.chapa.ligada);
    chapa.setTemperatura(e.chapa.T);
    setRot(rotBanho, `banho <b>${fmt(e.chapa.T, 0)} °C</b>`);
    e.vidros.forEach((v, i) => {
      vidros[i].setPo(v.po, v.cor);
      setRot(vidros[i].rot, v.massa !== null ? `<b>${fmt(v.massa, 3)} g</b>` : '');
    });
    const kp = JSON.stringify(e.placa);
    if (kp !== chavePlaca) { chavePlaca = kp; ccd.setPlaca(e.placa.estado, e.placa.manchas); }
    for (const k of ['aguas', 'solvente', 'solidos'] as const) resG[k].visible = e.residuos[k];
    res.setNiveis(e.niveisBombonas);
  }

  return {
    ...comum.api,
    aplicar,
    ancoraPlaca,
    mostrarPlaca: (on: boolean) => (objPlaca.visible = on),
    aoGirarTorneira(cb: (x: number) => void) { aoGirarTorneira = cb; },
    aoDrenar(cb: (mL: number) => void) { aoDrenar = cb; },
    inverter,
    filtrar,
    rampaPf,
    zerarPf() { pf.setCapilar(false, 0); pf.setLeitura(null); setRot(rotPf, ''); },
  };
}
export type CenaExtracao = ReturnType<typeof criarCenaExtracao>;
