// ============================================================
// cenaCorrosao.ts — a BANCADA 3D da corrosão em gel. Só desenha e anima; a química é do motor
// (src/lab/motor/corrosao-galvanica.svelte.ts). Peças novas: pecasCorrosao.ts. Unidade: cm. Tampo em y = 0.
// ============================================================
import * as THREE from 'three';
import { caixaArred, easeIO, fosco } from './base';
import { V } from './fabrica';
import { fmt } from '../formato';
import { chapaAgitadora } from './chapa';
import { criarBancadaComum, type GestoDeObjeto } from './bancadaComum';
import { enrolado, placaPetri } from './pecasCorrosao';
import { ZONAS } from './zonasPrego';
import { quadroNaParede } from './quadroParede';
import { bequer } from './vidraria';
import { PLACAS, type Cor, type Placa, type Zona } from '../modelos/corrosao-galvanica';
import pecas from '../../data/lab/pecas-chapa-bureta.json';
import dados from '../../data/lab/corrosao-galvanica.json';

const CENA = dados.cena, SEG = dados.reagentes_seguranca.lista;
const A_CHAPA = new THREE.Vector3(-22, 9.75, -7.8), X: Record<Placa, number> = { dobrado: 10, cobre: 20.5, zinco: 31 }, Z_PL = 7;
export interface EstadoCena {
  lixados: boolean; dobrado: boolean; cobre: boolean; zinco: boolean; chapa: boolean; T: number; sal: boolean; agar: boolean; indicadores: boolean; vertido: boolean; halo: number; misturado: boolean;
  cores: Record<string, Cor>; previsao: Partial<Record<string, Cor>> | null; resGel: boolean; fora: boolean; niveisBombonas: Record<string, number>;
}

export function criarCenaCorrosao(container: HTMLElement) {
  const comum = criarBancadaComum(container, { tampo: { largura: 230, centroX: 28, centroZ: -7 } });
  const { f, T, mobile, por, reg, setRot, frasco, residuos } = comum;
  const semFicha = (nome: string, formula: string) => ({ nome, formula, pictogramas: [], palavra: '' }) as any;
  const sal = frasco('frasco-nacl', semFicha('Cloreto de sódio', 'NaCl'), -68, 'sólido', '#f7f9fb', -4).grupo, agar = frasco('frasco-agar', semFicha('Ágar', 'gelificante'), -57, 'sólido', '#efe6cf', -4).grupo;
  const ferri = frasco('frasco-ferri', SEG[0] as any, -46, 'líquido', '#e8c93a', 4).grupo, feno = frasco('frasco-feno', SEG[1] as any, -35.5, 'líquido', '#f3f6fa', 4).grupo;

  // ---------------- chapa e béquer ----------------
  const chapa = por(chapaAgitadora(pecas.chapa as any), [-22, 0, -4]);
  const bq = bequer(CENA.bequer_400);
  por({ grupo: bq.grupo, alvos: { bequer: bq.grupo } } as any, A_CHAPA);
  const bolhas = Array.from({ length: 16 }, (_, i) => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.16 + (i % 3) * 0.07, 10, 8), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.8, depthTest: false, depthWrite: false })); m.renderOrder = 7; m.visible = false; bq.grupo.add(m); return { m, f: i / 16, a: i * 2.4 }; });
  const rotBq = reg('bequer', f.rotulo(bq.grupo, new THREE.Vector3(0, 13, 0), 'cima'));

  // ---------------- placas, pregos, lixa e metais soltos ----------------
  const placas = Object.fromEntries(PLACAS.map(({ id, nome }) => {
    const p = placaPetri(id), alvos: Record<string, THREE.Object3D> = { [`placa-${id}`]: p.grupo };
    ZONAS[id].forEach((z) => (alvos[`zona-${id}-${z.id}`] = p.marcas[z.id].m));
    por({ grupo: p.grupo, alvos } as any, [X[id], 0, Z_PL]);
    const r = reg(`placa-${id}`, f.rotulo(p.grupo, new THREE.Vector3(0, 0.5, 5.6), 'baixo')); setRot(r, `<b>${nome}</b>`);
    return [id, p];
  })) as Record<Placa, ReturnType<typeof placaPetri>>;
  const lixa = new THREE.Group(), grao = new THREE.Mesh(caixaArred(5, 0.5, 3.4, 0.2, 0.05), fosco('#b06a3c', 0.95)); lixa.add(grao);
  const LIXA = new THREE.Vector3(10, 0.3, 17.5); por({ grupo: lixa, alvos: { lixa } } as any, LIXA);
  const soltos = { cobre: enrolado('cobre'), zinco: enrolado('zinco') }, SOLTO = { cobre: new THREE.Vector3(X.cobre, 0.7, 18), zinco: new THREE.Vector3(X.zinco, 0.7, 18) };
  for (const k of ['cobre', 'zinco'] as const) { soltos[k].scale.setScalar(1.5); por({ grupo: soltos[k], alvos: { [`solto-${k}`]: soltos[k] } } as any, SOLTO[k]); }

  // ---------------- gestos ----------------
  let e0: EstadoCena | null = null, ocupado = false;
  let aoArrastar: (o: 'lixa' | 'dobra' | 'cobre' | 'zinco' | 'verter') => void = () => {};
  const puxar = (o: Parameters<typeof aoArrastar>[0], vale: () => boolean): GestoDeObjeto => { let ini = { x: 0, y: 0 }, fez = false; return { down: (e) => { ini = { x: e.clientX, y: e.clientY }; fez = false; }, move: (e) => { if (!fez && !ocupado && e0 && vale() && Math.hypot(e.clientX - ini.x, e.clientY - ini.y) > 34) { fez = true; aoArrastar(o); } }, up() {} }; };
  const res = residuos({
    bombonas: [{ tipo: 'sólidos contaminados', id: 'solidos', x: 62, cor: '#8a6d3b' }, { tipo: 'ácidos/bases aquosos', id: 'acidos', x: 84, cor: '#2f7bbf' }], pia: { dados: CENA.pia, pos: new THREE.Vector3(118, 0, 10) }, alcance: 20,
    gestos: { lixa: puxar('lixa', () => !e0!.lixados), 'placa-dobrado': puxar('dobra', () => !e0!.dobrado), 'solto-cobre': puxar('cobre', () => !e0!.cobre), 'solto-zinco': puxar('zinco', () => !e0!.zinco), bequer: puxar('verter', () => e0!.indicadores && !e0!.vertido) },
  });
  const rGel = new THREE.Group();
  for (const [x, z, s] of [[0, 0, 1], [3.2, 1.2, 0.8], [-2.6, 1.8, 0.7]]) { const m = new THREE.Mesh(new THREE.CylinderGeometry(3 * s, 3.3 * s, 1.1, 28), fosco('#d9cf8a', 0.4)); m.position.set(x, 0.55 + (s < 1 ? 0.5 : 0), z); rGel.add(m); const h = new THREE.Mesh(new THREE.CylinderGeometry(1.2 * s, 1.2 * s, 0.05, 20), fosco(x > 0 ? '#e0348c' : '#123f9e', 0.5)); h.position.set(x, 1.13 + (s < 1 ? 0.5 : 0), z); rGel.add(h); }
  por({ grupo: rGel, alvos: { 'res-gel': rGel } } as any, [66, 0, 15]);

  // ---------------- quadros e câmera ----------------
  dados.quadros.itens.forEach((q, i) => f.adicionarPeca(quadroNaParede({ titulo: q.titulo, texto: q.curto, largura: 34, altura: 24, posicao: [-34 + i * 40, 72], alvo: q.alvo, tipo: i % 2 ? 'branco' : 'negro' })));
  f.registrarVisao('geral', () => (mobile() ? V([18, 72, 200], [18, 22, -6]) : V([22, 78, 186], [22, 28, -8])));
  f.registrarVisao('quadros', () => (mobile() ? V([26, 84, 195], [26, 68, -40]) : V([26, 78, 146], [26, 67, -40])));
  f.registrarVisao('gel', () => (mobile() ? V([-36, 34, 96], [-36, 11, -4]) : V([-44, 34, 74], [-44, 11, -3])));
  f.registrarVisao('pregos', () => (mobile() ? V([20, 46, 50], [20, 0, 10]) : V([15, 34, 35], [15, 1, 9.5])));
  f.registrarVisao('placas', () => (mobile() ? V([20.5, 50, 34], [20.5, 0, 7]) : V([15.2, 30, 21.5], [15.2, 0.5, 7.8])));
  f.registrarVisao('verter', () => (mobile() ? V([8, 50, 110], [8, 10, 0]) : V([6, 44, 76], [6, 10, 0])));
  f.registrarVisao('fim', () => (mobile() ? V([84, 46, 116], [84, 8, 2]) : V([78, 46, 92], [78, 10, 2])));
  f.controls.maxDistance = 400;
  f.iniciarCamera();

  let aoTempo: (dt: number) => void = () => {}, relogio = 0;
  f.aoQuadro((dt) => {
    aoTempo(Math.min(dt, 0.1)); relogio += dt;
    const ferve = !!e0 && !e0.vertido && e0.T > 92;
    for (const { m, f: k, a } of bolhas) { m.visible = ferve; const u = (relogio * 0.9 + k) % 1; m.position.set(Math.cos(a + u) * 2.6 * Math.sin(a * 3), 0.5 + u * 6, Math.sin(a) * 2.4); }
  });

  function aplicar(e: EstadoCena) {
    e0 = e;
    for (const { id } of PLACAS) {
      const p = placas[id]; p.setLixado(e.lixados);
      if (!ocupado) p.setGel(e.fora ? 0 : e.vertido ? 1 : 0);
      p.setPrevisao(e.previsao ? Object.fromEntries(ZONAS[id].map((z) => [z.id, e.previsao![`${id}-${z.id}`]])) as Partial<Record<Zona, Cor>> : null);
      p.setHalos(e.fora ? 0 : e.halo, Object.fromEntries(ZONAS[id].map((z) => [z.id, e.cores[`${id}-${z.id}`]])) as Partial<Record<Zona, Cor>>, e.misturado);
    }
    if (!ocupado) {
      placas.dobrado.setDobra(e.dobrado ? 1 : 0);
      for (const k of ['cobre', 'zinco'] as const) { placas[k].metal!.visible = e[k]; soltos[k].visible = !e[k]; soltos[k].position.copy(SOLTO[k]); }
      bq.setNivel(e.vertido ? 0.02 : 0.62); lixa.position.copy(LIXA);
    }
    bq.setCor(e.indicadores ? '#e6d66a' : e.agar ? '#eee7cf' : '#8fc3ea', e.agar ? 0.6 : 0.45);
    chapa.setLigada(e.chapa); chapa.setTemperatura(e.chapa ? 250 : 24);
    setRot(rotBq, e.vertido ? '' : `<b>${fmt(e.T, 0)} °C</b>`);
    rGel.visible = e.resGel; res.setNiveis(e.niveisBombonas);
  }
  const animar = async (fn: () => Promise<void>) => { ocupado = true; try { await fn(); } finally { ocupado = false; if (e0) aplicar(e0); } };
  const levar = (o: THREE.Object3D, de: THREE.Vector3, ate: THREE.Vector3, t: number, alto = 5) => T(t, (u) => { const k = easeIO(u); o.position.lerpVectors(de, ate, k); o.position.y += Math.sin(Math.PI * k) * alto; });
  /** o frasco vem, inclina sobre o béquer e volta */
  async function despejar(o: THREE.Object3D, t = 0.8) {
    const de = o.position.clone(), em = A_CHAPA.clone().add(new THREE.Vector3(-10, 13, 1));
    await levar(o, de, em, 0.6, 8); await T(t, (u) => (o.rotation.z = -1.75 * easeIO(Math.min(1, u * 2)))); await T(0.2, (u) => (o.rotation.z = -1.75 * (1 - u))); await levar(o, em, de, 0.5, 8);
    o.position.copy(de); o.rotation.z = 0;
  }

  return {
    ...comum.api,
    aplicar,
    lixar: () => animar(async () => {
      for (const { id } of PLACAS) { const em = new THREE.Vector3(X[id], 1.6, Z_PL - (id === 'dobrado' ? 1.3 : 0)), de = lixa.position.clone(); await levar(lixa, de, em, 0.3, 3); await T(0.5, (u) => (lixa.position.x = em.x + 1.6 * Math.sin(u * Math.PI * 4))); }
      await levar(lixa, lixa.position.clone(), LIXA, 0.4, 3);
    }),
    dobrar: () => animar(async () => { await T(0.9, (u) => placas.dobrado.setDobra(easeIO(u))); }),
    enrolar: (k: 'cobre' | 'zinco') => animar(async () => {
      const o = soltos[k], em = new THREE.Vector3(X[k], 0.6, Z_PL); await levar(o, SOLTO[k], em, 0.7, 4);
      await T(0.6, (u) => { o.scale.setScalar(1.5 - 0.5 * easeIO(u)); o.rotation.x = u * Math.PI * 4; }); o.scale.setScalar(1.5); o.rotation.x = 0;
    }),
    porSal: () => animar(() => despejar(sal)),
    porAgar: () => animar(() => despejar(agar)),
    pingar: () => animar(async () => { await despejar(ferri, 0.6); await despejar(feno, 0.6); }),
    verter: () => animar(async () => {
      const g = bq.grupo; let de = A_CHAPA.clone();
      for (const [i, { id }] of PLACAS.entries()) {
        const em = new THREE.Vector3(X[id] - 8, 7, Z_PL); await levar(g, de, em, i ? 0.35 : 0.8, i ? 1 : 6);
        await T(0.6, (u) => { g.rotation.z = -1.35 * Math.sin(Math.PI * Math.min(1, u * 1.05)); placas[id].setGel(easeIO(u)); bq.setNivel(0.62 * (1 - (i + u) / 3)); }); g.rotation.z = 0; de = em;
      }
      await levar(g, de, A_CHAPA, 0.7, 6);
    }),
    aoArrastar(cb: typeof aoArrastar) { aoArrastar = cb; }, aoTempo(cb: (dt: number) => void) { aoTempo = cb; },
  };
}
export type CenaCorrosao = ReturnType<typeof criarCenaCorrosao>;
