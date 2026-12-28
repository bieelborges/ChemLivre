// ============================================================
// cenaArrhenius.ts — a BANCADA 3D do relógio iodeto–persulfato. Só desenha e anima; a química é do motor
// (src/lab/motor/cinetica-arrhenius.svelte.ts). Peça nova: banhoTermostatico.ts.
// Unidade: cm. Tampo em y = 0.
// ============================================================
import * as THREE from 'three';
import { easeIO, liquidoMat, vidro } from './base';
import { V } from './fabrica';
import { criarBancadaComum, gestoPassos, type GestoDeObjeto } from './bancadaComum';
import { bequer } from './vidraria';
import { banhoTermostatico } from './banhoTermostatico';
import { cronometro } from './pecasBradford';
import { quadroNaParede } from './quadroParede';
import dados from '../../data/lab/cinetica-arrhenius.json';

const CENA = dados.cena, SIM = dados.simulacao;
const BANHO = new THREE.Vector3(0, 0, 2);
const RESIDUO = new THREE.Vector3(44, 0, 8);
const CLARO = '#dfeaf3', AZUL = '#101c66';
/** fração do béquer de 50 mL que cada mL ocupa */
const F_ML = 1 / 70;
const F_RES = 1 / 700;

export interface EstadoCena {
  /** mL em cada béquer do banho (0 = vazio) */
  a: number; b: number;
  azul: boolean;
  Tbanho: number; Tsol: number | null;
  relogio: string;
  correndo: boolean;
  residuo: number; tratado: number;
  rotA: string; rotB: string; rotRes: string;
  niveisBombonas: Record<string, number>;
}

export function criarCenaArrhenius(container: HTMLElement) {
  const comum = criarBancadaComum(container, { tampo: { largura: 216, centroX: 22, centroZ: -7 } });
  const { f, T, mobile, por, reg, setRot, residuos } = comum;

  // ---------------- frascos ----------------
  const seg = dados.reagentes_seguranca.lista;
  const fr = {
    ki: comum.frasco('frasco-ki', seg[0], -72, 'líquido', '#f2f4ec', -8),
    sais: comum.frasco('frasco-sais', CENA.sais, -62.5, 'líquido', '#eef3f8', -8),
    persulfato: comum.frasco('frasco-persulfato', seg[1], -53, 'líquido', '#eef3f8', -8),
    tio: comum.frasco('frasco-tio', seg[2], -43.5, 'líquido', '#eef3f8', -8),
    amido: comum.frasco('frasco-amido', CENA.amido, -34, 'líquido', '#e9edf0', -8),
  };
  Object.values(fr).forEach((x) => x.setNivel(0.8));

  // ---------------- banho com os dois béqueres ----------------
  const banho = por(banhoTermostatico(CENA.banho), BANHO);
  const CASA_A = new THREE.Vector3(BANHO.x - 1.6, banho.yGrade, BANHO.z + 3.4);
  const CASA_B = new THREE.Vector3(BANHO.x + 9, banho.yGrade, BANHO.z + 3.4);
  const novo = (nome: string, casa: THREE.Vector3) => { const r = bequer(CENA.bequer); por({ grupo: r.grupo, alvos: { [nome]: r.grupo } }, casa); r.setNivel(0); return r; };
  const A = novo('bequer-a', CASA_A), B = novo('bequer-b', CASA_B);
  const rotA = reg('bequer-a', f.rotulo(A.grupo, new THREE.Vector3(-1, 8, 0), 'cima'));
  const rotB = reg('bequer-b', f.rotulo(B.grupo, new THREE.Vector3(1, 8, 0), 'cima'));
  const crono = por(cronometro([9, 7, 4]), [27, 0, 12]);
  const resid = bequer(CENA.residuo);
  por({ grupo: resid.grupo, alvos: { 'bequer-residuo': resid.grupo } }, RESIDUO);
  const rotRes = reg('bequer-residuo', f.rotulo(resid.grupo, new THREE.Vector3(0, 13.5, 0), 'cima'));

  // ---------------- pipeta graduada, usada para encher ----------------
  const pipeta = new THREE.Group();
  const corpoP = vidro(new THREE.CylinderGeometry(0.42, 0.42, 22, 20).translate(0, 14, 0), { opacity: 0.25 });
  const pontaP = vidro(new THREE.CylinderGeometry(0.42, 0.12, 3, 20).translate(0, 1.5, 0), { opacity: 0.25 });
  const pera = new THREE.Mesh(new THREE.SphereGeometry(1.7, 24, 18), new THREE.MeshStandardMaterial({ color: '#b5422f', roughness: 0.6 }));
  pera.position.y = 26.4;
  const colP = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 1, 16).translate(0, 0.5, 0), liquidoMat('#cfe2ef', 0.75));
  colP.position.y = 1.5;
  pipeta.add(corpoP, pontaP, pera, colP);
  pipeta.visible = false;
  f.scene.add(pipeta);

  // ---------------- gestos ----------------
  let aoVerter: () => void = () => {}, aoGirarT: (d: number) => void = () => {};
  let ocupado = false, soltou = false, xIni = 0;
  const gestos: Record<string, GestoDeObjeto> = {
    'bequer-a': {
      down: (e) => { xIni = e.clientX; soltou = false; },
      move(e) {
        if (soltou || ocupado) return;
        const dx = e.clientX - xIni;
        A.grupo.position.set(CASA_A.x + Math.min(4, Math.max(0, dx * 0.04)), CASA_A.y + Math.min(4, Math.max(0, dx * 0.05)), CASA_A.z);
        if (dx > 70) { soltou = true; aoVerter(); }
      },
    },
    controlador: gestoPassos((d) => aoGirarT(d)),
  };
  const res = residuos({
    bombonas: [
      { tipo: 'ácidos/bases aquosos', id: 'aquoso', x: 66, cor: '#2f7bbf' },
      { tipo: 'orgânico não halogenado', id: 'organico', x: 84, cor: '#c98a2b' },
    ],
    pia: { dados: CENA.pia, pos: new THREE.Vector3(108, 0, 12) },
    alcance: 26,
    gestos,
  });

  // ---------------- quadros e câmera ----------------
  const QX = [-46, -4, 38, 80];
  dados.quadros.itens.forEach((q, i) => {
    f.adicionarPeca(quadroNaParede({ titulo: q.titulo, texto: q.curto, largura: 34, altura: 24, posicao: [QX[i], 66], alvo: q.alvo, tipo: i % 2 ? 'branco' : 'negro' }));
  });
  f.registrarVisao('geral', () => (mobile() ? V([18, 74, 170], [18, 25, -8]) : V([18, 74, 172], [18, 28, -8])));
  f.registrarVisao('quadros', () => (mobile() ? V([17, 80, 190], [17, 60, -40]) : V([17, 70, 165], [17, 60, -40])));
  f.registrarVisao('banho', () => (mobile() ? V([12, 30, 66], [12, 12, 0]) : V([9, 26, 46], [9, 12, 0])));
  f.registrarVisao('preparo', () => (mobile() ? V([-26, 54, 116], [-26, 16, 0]) : V([-30, 44, 98], [-30, 17, 0])));
  f.registrarVisao('residuo', () => (mobile() ? V([56, 40, 84], [56, 12, 0]) : V([52, 34, 76], [52, 12, 0])));
  f.controls.maxDistance = 400;
  f.iniciarCamera();

  // ---------------- a cada quadro ----------------
  const cor = new THREE.Color(CLARO), claro = new THREE.Color(CLARO), escuro = new THREE.Color(AZUL);
  const alvo = { a: 0, b: 0, azul: false }, vol = { a: 0, b: 0 };
  let mistura = 0, correndo = false;
  let aoTempo: (dt: number) => void = () => {};
  const pintar = () => {
    A.setNivel(vol.a * F_ML); B.setNivel(vol.b * F_ML);
    A.setCor(CLARO, 0.6);
    B.setCor(`#${cor.copy(claro).lerp(escuro, mistura).getHexString()}`, 0.6 + 0.4 * mistura);
  };
  f.aoQuadro((dt) => {
    aoTempo(Math.min(dt, 0.1));
    banho.girarHelice(dt);
    if (!ocupado) for (const k of ['a', 'b'] as const) if (vol[k] !== alvo[k]) vol[k] += Math.sign(alvo[k] - vol[k]) * Math.min(60 * dt, Math.abs(alvo[k] - vol[k]));
    // a virada é súbita: um quinto de segundo
    const m = alvo.azul ? 1 : 0;
    if (mistura !== m) mistura = m ? Math.min(1, mistura + dt * 5) : 0;
    // agitação leve enquanto o relógio corre
    B.grupo.rotation.z = correndo && !ocupado ? 0.012 * Math.sin(performance.now() / 90) : 0;
    pintar();
  });

  async function levar(g: THREE.Object3D, ate: THREE.Vector3, alto: number, dur: number) {
    const de = g.position.clone();
    await T(dur * 0.3, (k) => (g.position.y = de.y + (alto - de.y) * easeIO(k)));
    await T(dur * 0.4, (k) => g.position.set(de.x + (ate.x - de.x) * easeIO(k), alto, de.z + (ate.z - de.z) * easeIO(k)));
    await T(dur * 0.3, (k) => (g.position.y = alto + (ate.y - alto) * easeIO(k)));
    g.position.copy(ate);
  }

  function aplicar(e: EstadoCena) {
    Object.assign(alvo, { a: e.a, b: e.b, azul: e.azul });
    correndo = e.correndo;
    banho.setLeitura(e.Tbanho, e.Tsol, [SIM.T_min_C, SIM.T_max_C]);
    crono.setTexto(e.relogio);
    resid.setNivel(e.residuo * F_RES);
    resid.setCor(`#${new THREE.Color(AZUL).lerp(claro, e.tratado).getHexString()}`, 0.95 - 0.4 * e.tratado);
    setRot(rotA, e.rotA); setRot(rotB, e.rotB); setRot(rotRes, e.rotRes);
    res.setNiveis(e.niveisBombonas);
  }

  return {
    ...comum.api,
    aplicar,
    /** se B está azul, ele vai antes ao béquer de resíduo; depois a pipeta enche os dois */
    async preparar(o: { azul: boolean; a: number; b: number }) {
      ocupado = true;
      try {
        if (o.azul) {
          const g = B.grupo, de = vol.b, boca = new THREE.Vector3(RESIDUO.x - 6, 15.5, RESIDUO.z);
          alvo.azul = true;
          await levar(g, boca, 22, 0.8);
          await T(0.45, (k) => { g.rotation.z = -1.5 * easeIO(k); vol.b = de * (1 - k); });
          await T(0.2, (k) => (g.rotation.z = -1.5 * (1 - easeIO(k))));
          alvo.azul = false; mistura = 0;
          await levar(g, CASA_B, 22, 0.7);
        }
        vol.a = vol.b = 0;
        pipeta.visible = true;
        const viagens: [keyof typeof fr, 'a' | 'b', number][] = [['ki', 'a', o.a * 0.6], ['sais', 'a', o.a * 0.4], ['persulfato', 'b', o.b * 0.6], ['tio', 'b', o.b * 0.3], ['amido', 'b', o.b * 0.1]];
        for (const [de, para, v] of viagens) {
          const g = fr[de].grupo.position, casa = para === 'a' ? CASA_A : CASA_B, ini = vol[para];
          const p0 = new THREE.Vector3(g.x, 15.5, g.z), p1 = new THREE.Vector3(casa.x, casa.y + 5.5, casa.z);
          await T(0.16, (k) => { pipeta.position.copy(p0).setY(20 - 4.5 * easeIO(k)); colP.scale.y = 0.01 + 12 * k; });
          await T(0.26, (k) => { pipeta.position.lerpVectors(p0, p1, easeIO(k)); pipeta.position.y += Math.sin(k * Math.PI) * 9; });
          await T(0.16, (k) => { colP.scale.y = 12.01 - 12 * k; vol[para] = ini + v * k; });
        }
      } finally {
        pipeta.visible = false;
        B.grupo.rotation.z = 0; A.grupo.position.copy(CASA_A); B.grupo.position.copy(CASA_B);
        vol.a = alvo.a; vol.b = alvo.b;
        ocupado = false;
      }
    },
    /** A sobe, passa sobre B e verte */
    async verter(a: number, b: number) {
      ocupado = true;
      const g = A.grupo, de = g.position.clone(), sobre = new THREE.Vector3(CASA_B.x - 5.6, CASA_B.y + 9, CASA_B.z);
      vol.a = a; vol.b = b;
      try {
        await T(0.3, (k) => { g.position.lerpVectors(de, sobre, easeIO(k)); g.position.y += Math.sin(k * Math.PI) * 2; });
        await T(0.35, (k) => { g.rotation.z = -1.45 * easeIO(k); vol.a = a * (1 - k); vol.b = b + a * k; });
        await T(0.4, (k) => { g.rotation.z = -1.45 * (1 - easeIO(k)); g.position.lerpVectors(sobre, CASA_A, easeIO(k)); });
      } finally { g.rotation.z = 0; g.position.copy(CASA_A); vol.a = 0; vol.b = a + b; ocupado = false; }
    },
    /** gotas de tiossulfato no resíduo */
    async gotejar() {
      const alto = new THREE.Vector3(RESIDUO.x, 14.5, RESIDUO.z);
      pipeta.visible = true;
      colP.scale.y = 8;
      try { await T(0.7, (k) => { pipeta.position.copy(alto).setY(14.5 + 0.4 * Math.sin(k * 25)); colP.scale.y = 8 * (1 - k) + 0.01; }); } finally { pipeta.visible = false; }
    },
    arrumar() { if (!ocupado) A.grupo.position.copy(CASA_A); },
    aoVerter(cb: () => void) { aoVerter = cb; },
    aoGirarT(cb: (d: number) => void) { aoGirarT = cb; },
    aoTempo(cb: (dt: number) => void) { aoTempo = cb; },
  };
}
export type CenaArrhenius = ReturnType<typeof criarCenaArrhenius>;
