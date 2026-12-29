// ============================================================
// cenaChama.ts — a BANCADA 3D do teste de chama. Só desenha e anima; a física é do motor
// (src/lab/motor/teste-de-chama.svelte.ts). Peças novas: pecasChama.ts. Unidade: cm. Tampo em y = 0.
// ============================================================
import * as THREE from 'three';
import { easeIO } from './base';
import { V } from './fabrica';
import { criarBancadaComum, gestoTorneira, type GestoDeObjeto } from './bancadaComum';
import { estanteTubos } from './pecasAas';
import { ARGOLA, anteparo, bicoDeBunsen, descanso, espectroscopio, fioNiquelCromo, vidroAzul } from './pecasChama';
import { quadroNaParede } from './quadroParede';
import { bequer } from './vidraria';
import type { Lugar } from '../motor/teste-de-chama.svelte';
import dados from '../../data/lab/teste-de-chama.json';

export interface EstadoCena { gas: boolean; ar: number; cor: string; forca: number; lugar: Lugar; molhado: boolean; espectro: boolean; vidro: boolean; rotFio: string; rotBico: string; sobras: boolean; niveisBombonas: Record<string, number> }

const BICO = new THREE.Vector3(0, 0, -6), Z_EST = 13, DESCANSO = new THREE.Vector3(8, 14.5, 1);
const E1 = { x: 18.5, ids: ['hcl', 'li', 'na', 'k', 'ca', 'sr', 'ba', 'cu'], nomes: ['HCl', 'Li', 'Na', 'K', 'Ca', 'Sr', 'Ba', 'Cu'] }, E2 = { x: 43, ids: ['A', 'B', 'M'], nomes: ['A', 'B', 'M'] };

export function criarCenaChama(container: HTMLElement) {
  const comum = criarBancadaComum(container, { tampo: { largura: 210, centroX: 28, centroZ: -7 } });
  const { f, T, mobile, por, reg, setRot, residuos } = comum;

  const preto = por(anteparo(), [6, 0, -20]); void preto;
  const bico = por(bicoDeBunsen(), BICO), fio = por(fioNiquelCromo(), DESCANSO);
  bico.manga.position.copy(BICO); f.scene.add(bico.manga);
  por(descanso(DESCANSO.y), [DESCANSO.x, 0, DESCANSO.z]); fio.grupo.rotation.y = Math.PI; // em repouso, o cabo fica para a direita
  const LONGE = new THREE.Vector3(37, 0, -8), PERTO = new THREE.Vector3(5.2, 0, -6), VLONGE = new THREE.Vector3(27, 0, -13), VPERTO = new THREE.Vector3(0.3, 0, -0.5);
  const esp = por(espectroscopio(), LONGE), vid = por(vidroAzul(), VLONGE);

  // ---------------- estantes: cada tubo é um alvo ----------------
  const boca: Record<string, THREE.Vector3> = {};
  for (const e of [E1, E2]) {
    const est = estanteTubos(e.nomes), alvos: Record<string, THREE.Object3D> = {};
    e.ids.forEach((id, i) => {
      est.setTubo(i, id === 'cu' ? '#5cc3d6' : '#dfeaf6', id === 'cu' ? 0.8 : 0.5);
      const x = (i - (e.ids.length - 1) / 2) * 4, m = new THREE.Mesh(new THREE.CylinderGeometry(1.7, 1.7, 13, 10), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false }));
      m.position.set(x, 7, 0); est.grupo.add(m); alvos[`tubo-${id}`] = m; boca[id] = new THREE.Vector3(e.x + x, 4.6, Z_EST);
    });
    por({ grupo: est.grupo, alvos }, [e.x, 0, Z_EST]);
  }
  const chamaEm = BICO.clone().add(ARGOLA);
  const rotBico = reg('bunsen', f.rotulo(bico.grupo, new THREE.Vector3(0, 0.6, 5), 'baixo')), rotFio = reg('fio', f.rotulo(fio.grupo, new THREE.Vector3(-7, 1.4, 0), 'cima'));

  // ---------------- gestos ----------------
  let e0: EstadoCena | null = null, mexendo = false, arrastando = false;
  let aoLevar: (a: string) => void = () => {}, aoGirar: (a: number) => void = () => {}, aoPuxar: (o: 'espectroscopio' | 'vidro' | 'tubo') => void = () => {};
  const ray = new THREE.Raycaster(), plano = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0), tela = (p: THREE.Vector3) => { const r = container.querySelector('canvas')!.getBoundingClientRect(), q = p.clone().project(f.camera); return { x: r.left + ((q.x + 1) / 2) * r.width, y: r.top + ((1 - q.y) / 2) * r.height }; };
  /** o fio segue o dedo e gruda no alvo mais perto ao soltar */
  const pegarFio = (): GestoDeObjeto => {
    let p = { x: 0, y: 0 };
    const ate = (x: number, y: number) => Object.entries({ chama: chamaEm, ...Object.fromEntries(Object.entries(boca).map(([k, b]) => [k, b.clone().setY(13)])) }).map(([k, q]) => { const s = tela(q); return { k, d: Math.hypot(s.x - x, s.y - y) }; }).sort((a, b) => a.d - b.d)[0];
    return {
      down(e) { p = { x: e.clientX, y: e.clientY }; },
      move(e) {
        if (mexendo) return;
        arrastando = true; p = { x: e.clientX, y: e.clientY };
        const r = container.querySelector('canvas')!.getBoundingClientRect(), n = new THREE.Vector2(((p.x - r.left) / r.width) * 2 - 1, 1 - ((p.y - r.top) / r.height) * 2);
        ray.setFromCamera(n, f.camera); plano.constant = -5; const q = ray.ray.intersectPlane(plano, new THREE.Vector3());
        if (q) { fio.grupo.position.set(q.x, Math.max(1.6, q.y), 5); fio.grupo.rotation.set(0, 0.2, -0.5); }
      },
      up() {
        arrastando = false;
        const a = ate(p.x, p.y);
        if (a.d < (mobile() ? 46 : 64)) aoLevar(a.k);
        if (e0) void mover(e0.lugar); // se o motor recusou, volta para onde estava
      },
    };
  };
  const puxar = (o: 'espectroscopio' | 'vidro' | 'tubo'): GestoDeObjeto => { let x = { x: 0, y: 0 }, fez = false; return { down: (e) => { x = { x: e.clientX, y: e.clientY }; fez = false; }, move: (e) => { if (!fez && Math.hypot(e.clientX - x.x, e.clientY - x.y) > 34) { fez = true; aoPuxar(o); } }, up() {} }; };
  const res = residuos({
    bombonas: [{ tipo: 'metais pesados', id: 'metais', x: 66, cor: '#7a5bb0' }, { tipo: 'ácidos/bases aquosos', id: 'aquosos', x: 88, cor: '#2f7bbf' }], pia: { dados: dados.cena.pia, pos: new THREE.Vector3(112, 0, 10) }, alcance: 20,
    gestos: { fio: pegarFio(), anel: { ...gestoTorneira(() => e0?.ar ?? 0, (a) => aoGirar(a)), up() {} }, espectroscopio: puxar('espectroscopio'), vidro: puxar('vidro'), ...Object.fromEntries(Object.keys(boca).map((k) => [`tubo-${k}`, puxar('tubo')])) },
  });
  const bq = bequer({ diametro_mm: 70, altura_max_mm: 95, parede_min_mm: 1.2 }); bq.setNivel(0.45); bq.setCor('#a9dfe6', 0.6);
  por({ grupo: bq.grupo, alvos: { 'res-sais': bq.grupo } } as any, [56, 0, 16]);

  // ---------------- quadros e câmera ----------------
  dados.quadros.itens.forEach((q, i) => f.adicionarPeca(quadroNaParede({ titulo: q.titulo, texto: q.curto, largura: 34, altura: 24, posicao: [-34 + i * 40, 72], alvo: q.alvo, tipo: i % 2 ? 'branco' : 'negro' })));
  f.registrarVisao('geral', () => (mobile() ? V([18, 72, 200], [18, 26, -6]) : V([22, 74, 176], [22, 30, -8])));
  f.registrarVisao('quadros', () => (mobile() ? V([26, 84, 195], [26, 68, -40]) : V([26, 78, 146], [26, 67, -40])));
  f.registrarVisao('bancada', () => (mobile() ? V([21, 38, 82], [21, 11, 2]) : V([10, 34, 67], [10, 13.5, 0])));
  f.registrarVisao('bico', () => (mobile() ? V([4, 28, 50], [2, 13, -6]) : V([-1, 25, 42], [-4.5, 14, -6])));
  f.registrarVisao('chama', () => (mobile() ? V([4, 28, 44], [4, 20, -6]) : V([-1, 27, 38], [-3.5, 19.5, -6])));
  f.registrarVisao('fim', () => (mobile() ? V([76, 46, 116], [76, 8, 2]) : V([68, 46, 92], [68, 10, 2])));
  f.controls.maxDistance = 400;
  f.iniciarCamera();
  f.aoQuadro((dt) => bico.animar(dt));

  // ---------------- movimento do fio ----------------
  let onde: Lugar = 'descanso', vez = 0;
  const pose = (l: Lugar) => (l === 'chama' ? { p: chamaEm, z: 0, y: 0.45 } : l === 'descanso' ? { p: DESCANSO, z: 0, y: Math.PI } : { p: boca[l], z: -Math.PI / 2, y: 0 });
  /** sobe, atravessa por cima e desce no lugar */
  async function mover(l: Lugar) {
    const minha = ++vez, g = fio.grupo, de = g.position.clone(), rz = g.rotation.z, ry = g.rotation.y, a = pose(l), alto = Math.max(de.y, a.p.y, 21);
    onde = l; mexendo = true;
    const c = new THREE.CatmullRomCurve3([de, new THREE.Vector3(de.x, alto, (de.z * 2 + a.p.z) / 3), new THREE.Vector3(a.p.x, alto, (de.z + a.p.z * 2) / 3), a.p.clone()], false, 'centripetal');
    await T(0.75, (u) => { if (minha !== vez || arrastando) return; const k = easeIO(u); g.position.copy(c.getPoint(k)); g.rotation.z = rz + (a.z - rz) * Math.min(1, k * 1.6); g.rotation.y = ry + (a.y - ry) * k; });
    if (minha !== vez) return;
    mexendo = false; g.position.copy(a.p); if (e0) pintar(e0);
  }
  const visto = { e: 0, v: 0 };
  const deslizar = (o: THREE.Object3D, ate: THREE.Vector3, q: 'e' | 'v') => { const n = ++visto[q], de = o.position.clone(); if (de.distanceTo(ate) < 0.1) return; void T(0.7, (u) => { if (n === visto[q]) o.position.lerpVectors(de, ate, easeIO(u)); }); };
  function pintar(e: EstadoCena) {
    bico.setChama(e.gas, e.cor, e.forca, e.vidro); fio.setGota(e.molhado && e.lugar !== 'chama' ? '#e8f2ff' : null); fio.setBrasa(e.gas && e.lugar === 'chama' ? 1.4 : 0);
  }
  function aplicar(e: EstadoCena) {
    const a = e0; e0 = e;
    bico.setAr(e.ar);
    if (e.lugar !== onde) void mover(e.lugar);
    // a cor nova só aparece quando o fio chega
    if (!mexendo || !e.gas) pintar(e);
    if (!a || a.espectro !== e.espectro) deslizar(esp.grupo, e.espectro ? PERTO : LONGE, 'e');
    if (!a || a.vidro !== e.vidro) deslizar(vid.grupo, e.vidro ? VPERTO : VLONGE, 'v');
    setRot(rotBico, e.rotBico); setRot(rotFio, e.rotFio);
    bq.grupo.visible = e.sobras; res.setNiveis(e.niveisBombonas);
  }

  return {
    ...comum.api,
    aplicar,
    aoLevar(cb: typeof aoLevar) { aoLevar = cb; }, aoGirar(cb: typeof aoGirar) { aoGirar = cb; }, aoPuxar(cb: typeof aoPuxar) { aoPuxar = cb; },
  };
}
export type CenaChama = ReturnType<typeof criarCenaChama>;
