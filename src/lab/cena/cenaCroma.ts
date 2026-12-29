// ============================================================
// cenaCroma.ts — a BANCADA 3D da cromatografia em papel. Só desenha e anima; a química é do motor
// (src/lab/motor/cromatografia-aminoacidos.svelte.ts). Peças novas: pecasCroma.ts.
// Unidade: cm. Tampo em y = 0.
// ============================================================
import * as THREE from 'three';
import { easeIO, fosco } from './base';
import { V } from './fabrica';
import { fmt } from '../formato';
import { criarBancadaComum, type GestoDeObjeto } from './bancadaComum';
import { capela } from './capela';
import { borrifador, caixaLuvas, cubaPapel, estanteAmostras, folhaPapel, secador, type VistaFolha } from './pecasCroma';
import { quadroNaParede } from './quadroParede';
import { xRaia, FOLHA } from '../modelos/cromatografia-papel';
import dados from '../../data/lab/cromatografia-aminoacidos.json';

const CENA = dados.cena, SEG = dados.reagentes_seguranca.lista;
const POS = { luvas: new THREE.Vector3(-94, 0, -4), mesa: new THREE.Vector3(-62, 0.6, 12), amostras: new THREE.Vector3(-62, 0, -8), capela: new THREE.Vector3(14, 0, -8), cuba: new THREE.Vector3(0, 0, -2), apoio: new THREE.Vector3(24, 1.2, 0), borrifador: new THREE.Vector3(39, 0, -4), secador: new THREE.Vector3(54, 0, 2) };
export type Lugar = 'mesa' | 'cuba' | 'apoio' | 'fora';
export interface EstadoCena extends VistaFolha {
  lugar: Lugar; fecho: number; grampo: boolean; nivel: number; luvas: boolean; quente: boolean;
  resEluente: boolean; resFolha: boolean; rot: string; niveisBombonas: Record<string, number>;
}

export function criarCenaCroma(container: HTMLElement) {
  const comum = criarBancadaComum(container, { tampo: { largura: 290, centroX: 16, centroZ: -7 } });
  const { f, T, mobile, por, reg, setRot, residuos } = comum;
  const luvas = por(caixaLuvas(), POS.luvas);
  const est6 = por(estanteAmostras(), POS.amostras);
  f.scene.add(est6.capilar);
  // forro de papel-toalha sob a folha
  const forro = new THREE.Mesh(new THREE.BoxGeometry(18, 0.3, 18), fosco('#e3e8ee', 0.95));
  forro.position.set(POS.mesa.x, 0.15, POS.mesa.z - 1);
  f.scene.add(forro);
  por(capela(CENA.capela), POS.capela);
  const eluente = comum.frasco('frasco-eluente', { ...SEG[0], nome: 'Eluente', formula: 'BuOH + AcOH + H2O' } as any, -20, 'líquido', '#8fb6dc', -8).grupo;
  const cuba = por(cubaPapel(CENA.cuba), POS.cuba);
  const bor = por(borrifador(), POS.borrifador), sec = por(secador(), POS.secador);
  const apoio = new THREE.Mesh(new THREE.BoxGeometry(15, 15, 0.5).translate(0, 7.5, 0), fosco('#8b97a5', 0.7));
  apoio.position.set(POS.apoio.x, 0.4, POS.apoio.z - 0.6); apoio.rotation.x = -0.28;
  f.scene.add(apoio);
  const folha = por(folhaPapel(), POS.mesa);
  const rotCuba = reg('cuba', f.rotulo(cuba.grupo, new THREE.Vector3(0, 22, 0), 'cima'));

  // ---------------- lugares da folha ----------------
  const pose = (l: Lugar, fecho: number) => {
    if (l === 'mesa') {
      const u = Math.min(1, fecho * 4); // ao enrolar, a folha sai de deitada e fica de pé
      return { p: new THREE.Vector3(POS.mesa.x, POS.mesa.y, POS.mesa.z + 5.5 * (1 - u)), r: (-Math.PI / 2) * (1 - u) };
    }
    if (l === 'cuba') return { p: new THREE.Vector3(POS.cuba.x, 0.45, POS.cuba.z), r: 0 };
    return { p: new THREE.Vector3(POS.apoio.x, POS.apoio.y, POS.apoio.z + 0.2), r: -0.28 };
  };
  const por1 = (l: Lugar, fecho: number) => { const { p, r } = pose(l, fecho); folha.grupo.position.copy(p); folha.grupo.rotation.set(r, 0, 0); folha.setFecho(l === 'apoio' ? 0 : fecho); };

  // ---------------- gestos ----------------
  let est: EstadoCena | null = null, ocupado = false;
  let aoFechar: (v: number) => void = () => {}, aoPor: () => void = () => {}, aoTirar: () => void = () => {}, aoRegua: (y: number) => void = () => {};
  let ini = { x: 0, y: 0, v: 0 }, fez = false;
  const gFolha: GestoDeObjeto = {
    down: (e) => { ini = { x: e.clientX, y: e.clientY, v: est?.lugar === 'apoio' ? (est.regua ?? 0) : (est?.fecho ?? 0) }; fez = false; },
    move(e) {
      if (!est || ocupado) return;
      const dx = e.clientX - ini.x, dy = ini.y - e.clientY;
      if (est.lugar === 'mesa' && !est.grampo) aoFechar(Math.max(0, Math.min(1, ini.v + dx / 260)));
      else if (est.lugar === 'mesa' && dx > 60 && !fez) { fez = true; aoPor(); }
      else if (est.lugar === 'cuba' && dy > 45 && !fez) { fez = true; aoTirar(); }
      else if (est.lugar === 'apoio') aoRegua(ini.v + dy / 22);
    },
    up() {},
  };
  // com a folha dentro, puxar a cuba para cima também tira a folha
  const gCuba: GestoDeObjeto = { ...gFolha, move: (e) => { if (est?.lugar === 'cuba') gFolha.move(e); } };
  const res = residuos({
    bombonas: [{ tipo: 'orgânico não halogenado', id: 'organicos', x: 80, cor: '#2f8f4e' }, { tipo: 'sólidos contaminados', id: 'solidos', x: 99, cor: '#6b6f78' }],
    pia: { dados: CENA.pia, pos: new THREE.Vector3(130, 0, 12) }, alcance: 24, gestos: { folha: gFolha, cuba: gCuba },
  });
  const bq = cubaPapel({ diametro_cm: 7, altura_cm: 8 });
  bq.tampa.visible = false; bq.setNivel(2.4);
  por({ grupo: bq.grupo, alvos: { 'res-eluente': bq.grupo } } as any, [8, 0, 24]);
  const rolo = folhaPapel(); rolo.setFecho(0.9);
  por({ grupo: rolo.grupo, alvos: { 'res-folha': rolo.grupo } } as any, [26, 0, 22]);
  rolo.grupo.scale.setScalar(0.75);

  // ---------------- quadros e câmera ----------------
  dados.quadros.itens.forEach((q, i) => {
    f.adicionarPeca(quadroNaParede({ titulo: q.titulo, texto: q.curto, largura: 34, altura: 24, posicao: [-58 + i * 45, 80], alvo: q.alvo, tipo: i % 2 ? 'branco' : 'negro' }));
  });
  f.registrarVisao('geral', () => (mobile() ? V([-30, 86, 205], [-30, 28, -8]) : V([12, 94, 222], [12, 36, -8])));
  f.registrarVisao('quadros', () => (mobile() ? V([10, 92, 200], [10, 74, -40]) : V([10, 82, 175], [10, 74, -40])));
  f.registrarVisao('mesa', () => (mobile() ? V([-62, 46, 48], [-62, 4, 6]) : V([-67, 34, 36], [-67, 2, 7])));
  f.registrarVisao('enrolar', () => (mobile() ? V([-62, 34, 58], [-62, 9, 8]) : V([-68, 32, 52], [-68, 9, 8])));
  f.registrarVisao('cuba', () => (mobile() ? V([-4, 26, 54], [-4, 10, -2]) : V([-8, 24, 48], [-8, 10.5, -2])));
  f.registrarVisao('apoio', () => (mobile() ? V([26, 28, 52], [26, 9, 0]) : V([19, 22, 36], [19, 8.5, 0])));
  f.registrarVisao('fim', () => (mobile() ? V([50, 46, 105], [50, 14, 0]) : V([46, 52, 112], [46, 16, 0])));
  f.controls.maxDistance = 420;
  f.iniciarCamera();

  let aoTempo: (dt: number) => void = () => {}, visto = '';
  f.aoQuadro((dt) => aoTempo(Math.min(dt, 0.1)));

  function aplicar(e: EstadoCena) {
    est = e;
    const vista: VistaFolha = { riscado: e.riscado, gotas: e.gotas, marcas: e.marcas, f: e.f, toca: e.toca, molhada: e.molhada, marcada: e.marcada, digital: e.digital, regua: e.regua };
    const chave = JSON.stringify({ ...vista, f: +e.f.toFixed(2) });
    if (chave !== visto) { visto = chave; folha.setVista(vista); if (e.resFolha) rolo.setVista({ ...vista, regua: null }); }
    luvas.setTirada(e.luvas);
    cuba.setNivel(e.nivel);
    sec.setLigado(e.quente);
    if (!ocupado) { folha.grupo.visible = e.lugar !== 'fora'; por1(e.lugar, e.fecho); }
    bq.grupo.visible = e.resEluente; rolo.grupo.visible = e.resFolha;
    setRot(rotCuba, e.rot);
    res.setNiveis(e.niveisBombonas);
  }
  const animar = async (fn: () => Promise<void>) => { ocupado = true; try { await fn(); } finally { ocupado = false; if (est) aplicar(est); } };
  const viagem = (de: { p: THREE.Vector3; r: number }, ate: { p: THREE.Vector3; r: number }, dur: number, alto: number, cada: (k: number) => void = () => {}) =>
    T(dur, (u) => { const k = easeIO(u); folha.grupo.position.lerpVectors(de.p, ate.p, k); folha.grupo.position.y += Math.sin(Math.PI * k) * alto; folha.grupo.rotation.x = de.r + (ate.r - de.r) * k; cada(k); });

  return {
    ...comum.api,
    aplicar,
    /** o capilar vai do frasquinho às marcas `raias` */
    aplicarGotas: (raias: number[]) => animar(async () => {
      const c = est6.capilar; c.visible = true;
      for (const i of raias) {
        const a = est6.boca(i).add(POS.amostras), z = new THREE.Vector3(POS.mesa.x - FOLHA.L / 2 + xRaia(i), 0.8, POS.mesa.z + 5.5 - FOLHA.base);
        await T(raias.length > 1 ? 0.22 : 0.5, (u) => { c.position.lerpVectors(a, z, easeIO(u)); c.position.y += Math.sin(Math.PI * u) * 4; c.rotation.z = -0.35 * u; });
        await T(0.1, () => {});
      }
      c.visible = false;
    }),
    verterEluente: () => animar(async () => {
      const de = eluente.position.clone(), alto = POS.cuba.clone().add(new THREE.Vector3(-13, 13, 0));
      await T(0.6, (u) => { cuba.tampa.position.set(9 * easeIO(u), CENA.cuba.altura_cm + Math.sin(Math.PI * u) * 3, -4 * u); });
      await T(0.7, (u) => { eluente.position.lerpVectors(de, alto, easeIO(u)); eluente.rotation.z = -1.3 * easeIO(Math.max(0, u * 2 - 1)); });
      await T(0.4, () => {});
      await T(0.7, (u) => { eluente.position.lerpVectors(alto, de, easeIO(u)); eluente.rotation.z = -1.3 * (1 - easeIO(Math.min(1, u * 2))); });
      await T(0.4, (u) => { cuba.tampa.position.set(9 * (1 - u), CENA.cuba.altura_cm + Math.sin(Math.PI * u) * 3, -4 * (1 - u)); });
      eluente.position.copy(de); eluente.rotation.z = 0; cuba.tampa.position.set(0, CENA.cuba.altura_cm, 0);
    }),
    porFolha: (fecho: number) => animar(async () => {
      folha.setFecho(fecho);
      const abre = (k: number) => cuba.tampa.position.set(9 * k, CENA.cuba.altura_cm + 5 * Math.sin((Math.PI * k) / 2), -6 * k);
      await viagem(pose('mesa', fecho), { p: POS.cuba.clone().setY(24), r: 0 }, 1, 10, abre);
      await T(0.6, (u) => { folha.grupo.position.y = 24 + (0.45 - 24) * easeIO(u); });
      await T(0.4, (u) => abre(1 - u));
      cuba.tampa.position.set(0, CENA.cuba.altura_cm, 0);
    }),
    tirarFolha: (fecho: number) => animar(async () => {
      folha.setFecho(fecho);
      await T(0.7, (u) => { cuba.tampa.position.set(9 * u, CENA.cuba.altura_cm + 5 * Math.sin((Math.PI * u) / 2), -6 * u); folha.grupo.position.y = 0.45 + 22 * easeIO(Math.max(0, u * 1.6 - 0.6)); });
      await viagem({ p: POS.cuba.clone().setY(22.45), r: 0 }, pose('apoio', 0), 0.9, 3, (k) => folha.setFecho(fecho * (1 - k)));
      cuba.tampa.position.set(0, CENA.cuba.altura_cm, 0);
    }),
    borrifar: () => animar(async () => {
      const g = bor.grupo, de = POS.borrifador.clone(), ate = new THREE.Vector3(POS.apoio.x + 9, 0, POS.apoio.z + 13);
      await T(0.5, (u) => { g.position.lerpVectors(de, ate, easeIO(u)); g.rotation.y = -0.95 * u; });
      for (let i = 0; i < 3; i++) await T(0.35, (u) => { bor.setJato(Math.sin(Math.PI * u)); g.position.x = ate.x - i * 2; });
      bor.setJato(0);
      await T(0.5, (u) => { g.position.lerpVectors(ate, de, easeIO(u)); g.rotation.y = -0.95 * (1 - u); });
    }),
    secar: () => animar(async () => { sec.setLigado(true); await T(1.2, () => {}); sec.setLigado(false); }),
    aoFechar(cb: typeof aoFechar) { aoFechar = cb; }, aoPor(cb: typeof aoPor) { aoPor = cb; }, aoTirar(cb: typeof aoTirar) { aoTirar = cb; }, aoRegua(cb: typeof aoRegua) { aoRegua = cb; },
    aoTempo(cb: (dt: number) => void) { aoTempo = cb; },
  };
}
export type CenaCroma = ReturnType<typeof criarCenaCroma>;
