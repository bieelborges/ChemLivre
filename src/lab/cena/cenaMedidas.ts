// ============================================================
// cenaMedidas.ts — a BANCADA 3D de medidas e densidade. Só desenha e anima; as contas são do motor
// (src/lab/motor/medidas-e-densidade.svelte.ts). Peças novas: pecasMedidas.ts. Unidade: cm. Tampo em y = 0.
// ============================================================
import * as THREE from 'three';
import { easeIO, fosco } from './base';
import { V } from './fabrica';
import { fmt } from '../formato';
import { balancaAnalitica } from './balanca';
import { criarBancadaComum, type GestoDeObjeto } from './bancadaComum';
import { cilindroMetal, olhoLeitor, pipetaVolumetrica, proveta, suportePipeta } from './pecasMedidas';
import { quadroNaParede } from './quadroParede';
import { bequer } from './vidraria';
import a from '../../data/lab/pecas-balanca-frascos.json';
import dados from '../../data/lab/medidas-e-densidade.json';
import { rhoMetal, type Metal, type Vidraria } from '../modelos/medidas-densidade';

const CENA = dados.cena, SIM = dados.simulacao;
const POS = {
  bequer: new THREE.Vector3(-50, 0, 7), proveta: new THREE.Vector3(-41, 0, 7), pipeta: new THREE.Vector3(-31, 0, 5), agua: new THREE.Vector3(-41, 0, -8),
  balanca: new THREE.Vector3(-4, 0, -6), recebe: new THREE.Vector3(-8, 0, 13), bandeja: new THREE.Vector3(24, 0, 11), prov: new THREE.Vector3(44, 0, 4), espera: new THREE.Vector3(36, 0, 9),
};
const COR: Record<string, string> = { Fe: '#8b9199', Al: '#d3d9df', Cu: '#c8703f' };
export interface EstadoCena {
  massa: number | null; aguaBequer: number; bequerNoPrato: boolean; cil: string | null; dentro: boolean; bolha: boolean; nivel: number; olho: number; lendo: boolean; leitura: string; inclina: number;
  tarja: Record<string, string>; resAgua: boolean; niveisBombonas: Record<string, number>;
}

export function criarCenaMedidas(container: HTMLElement) {
  const comum = criarBancadaComum(container, { tampo: { largura: 190, centroX: 20, centroZ: -7 } });
  const { f, T, mobile, por, reg, setRot, residuos } = comum;

  // ---------------- as três vidrarias e a água ----------------
  const reserva = bequer(CENA.bequer_250); reserva.setCor('#8fc3ea', 0.5); reserva.setNivel(0.8);
  por({ grupo: reserva.grupo, alvos: { 'agua-destilada': reserva.grupo } } as any, POS.agua);
  const v1 = bequer(CENA.bequer_50), v2 = proveta(10, 0.62, 1), v3 = pipetaVolumetrica();
  v1.setCor('#8fc3ea', 0.5);
  por({ grupo: v1.grupo, alvos: { bequer: v1.grupo } } as any, POS.bequer);
  por({ grupo: v2.grupo, alvos: { proveta: v2.grupo } } as any, POS.proveta);
  const sup = suportePipeta(); sup.position.copy(POS.pipeta); f.scene.add(sup);
  const pipPos = POS.pipeta.clone().setY(1.1);
  por({ grupo: v3.grupo, alvos: { pipeta: v3.grupo } } as any, pipPos);
  const encher = (v: Vidraria, on: boolean) => { if (v === 'bequer') v1.setNivel(on ? 0.13 : 0); else if (v === 'proveta') v2.setNivel(on ? 10 : 0); else v3.setCheia(on); };
  (['bequer', 'proveta', 'pipeta'] as const).forEach((v) => encher(v, true));

  // ---------------- balança e béquer que recebe ----------------
  const bal = por(balancaAnalitica(a.balanca as any), POS.balanca); bal.setPorta(true);
  const PRATO = POS.balanca.clone().add(bal.pratoPos);
  const bq = bequer(CENA.bequer_100); bq.setCor('#8fc3ea', 0.55);
  por({ grupo: bq.grupo, alvos: { 'bequer-prato': bq.grupo } } as any, PRATO);
  const rotBal = reg('balanca', f.rotulo(bal.grupo, new THREE.Vector3(0, 33.5, 0), 'cima'));

  // ---------------- cilindros, proveta de 50 mL e olho ----------------
  const band = new THREE.Mesh(new THREE.BoxGeometry(15, 0.5, 6), fosco('#3b6a8f', 0.7)); band.position.copy(POS.bandeja).setY(0.25); f.scene.add(band);
  const cils = SIM.cilindros.map((c, i) => {
    const p = cilindroMetal(c.massa_g / rhoMetal(c.metal as Metal), COR[c.metal]), casa = POS.bandeja.clone().add(new THREE.Vector3(-4.6 + i * 4.6, 0.5, 0));
    por({ grupo: p.grupo, alvos: { [`cilindro-${c.id}`]: p.grupo } } as any, casa);
    const rot = reg('cilindros', f.rotulo(p.grupo, new THREE.Vector3(0, p.h + 1, 0), 'cima'));
    return { id: c.id, ...p, casa, rot };
  });
  const cilDe = (id: string) => cils.find((c) => c.id === id)!;
  const prov = proveta(50, SIM.raio_proveta_cm, 1);
  por({ grupo: prov.grupo, alvos: { 'proveta-50': prov.grupo } } as any, POS.prov);
  const rotProv = reg('proveta-50', f.rotulo(prov.grupo, new THREE.Vector3(0, prov.H + 2, 0), 'cima'));
  const olho = olhoLeitor(); f.scene.add(olho.linha);
  por({ grupo: olho.grupo, alvos: { olho: olho.grupo } } as any, [0, 0, 0]);
  const gotas = Array.from({ length: 9 }, () => { const g = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 8), fosco('#6fb2e6', 0.2)); g.visible = false; f.scene.add(g); return g; });

  // ---------------- gestos ----------------
  let est: EstadoCena | null = null, ocupado = false;
  let aoOlhar: (cm: number) => void = () => {}, aoInclinar: (g: number) => void = () => {}, aoMergulhar: () => void = () => {}, aoBater: () => void = () => {};
  let ini = { x: 0, y: 0, v: 0 }, fez = false;
  const gOlho: GestoDeObjeto = { down: (e) => (ini = { x: e.clientX, y: e.clientY, v: est?.olho ?? 0 }), move: (e) => aoOlhar(ini.v + (ini.y - e.clientY) / 16), up() {} };
  const gProv: GestoDeObjeto = {
    down: (e) => { ini = { x: e.clientX, y: e.clientY, v: est?.inclina ?? 0 }; fez = false; },
    move(e) {
      if (ocupado || fez) return;
      if (est?.bolha) { if (Math.abs(e.clientX - ini.x) > 24) { fez = true; aoBater(); } return; }
      aoInclinar(ini.v + (e.clientX - ini.x) / 3);
    },
    up() {},
  };
  const gCil: GestoDeObjeto = { down: (e) => { ini = { x: e.clientX, y: e.clientY, v: 0 }; fez = false; }, move(e) { if (!fez && !ocupado && est?.cil && !est.dentro && Math.hypot(e.clientX - ini.x, e.clientY - ini.y) > 45) { fez = true; aoMergulhar(); } }, up() {} };
  const res = residuos({
    bombonas: [{ tipo: 'ácidos/bases aquosos', id: 'aquosos', x: 64, cor: '#2f7bbf' }], pia: { dados: CENA.pia, pos: new THREE.Vector3(94, 0, 10) }, alcance: 22,
    gestos: { olho: gOlho, 'proveta-50': gProv, ...Object.fromEntries(cils.map((c) => [`cilindro-${c.id}`, gCil])) },
  });
  const rAgua = bequer(CENA.bequer_100); rAgua.setCor('#8fc3ea', 0.55); rAgua.setNivel(0.75);
  por({ grupo: rAgua.grupo, alvos: { 'res-agua': rAgua.grupo } } as any, [66, 0, 16]);

  // ---------------- quadros e câmera ----------------
  dados.quadros.itens.forEach((q, i) => {
    f.adicionarPeca(quadroNaParede({ titulo: q.titulo, texto: q.curto, largura: 32, altura: 23, posicao: [-38 + i * 38, 68], alvo: q.alvo, tipo: i % 2 ? 'branco' : 'negro' }));
  });
  f.registrarVisao('geral', () => (mobile() ? V([16, 66, 190], [16, 22, -6]) : V([16, 70, 170], [16, 28, -8])));
  f.registrarVisao('quadros', () => (mobile() ? V([19, 80, 190], [19, 64, -40]) : V([19, 72, 140], [19, 63, -40])));
  f.registrarVisao('vidrarias', () => (mobile() ? V([-41, 32, 66], [-41, 16, 2]) : V([-52, 28, 54], [-49, 13, 2])));
  f.registrarVisao('balanca', () => (mobile() ? V([-14, 38, 86], [-14, 15, 0]) : V([-28, 34, 72], [-26, 14.5, 0])));
  f.registrarVisao('pesar', () => (mobile() ? V([16, 40, 96], [16, 14, 0]) : V([14, 34, 74], [12, 14.5, 0])));
  f.registrarVisao('metais', () => (mobile() ? V([36, 28, 60], [36, 9, 4]) : V([26, 24, 50], [26, 9.5, 4])));
  f.registrarVisao('ler', () => (mobile() ? V([38, 15, 44], [38, 9.5, 4]) : V([31, 14, 38], [32, 9.5, 4])));
  f.registrarVisao('bandeja', () => (mobile() ? V([24, 18, 40], [24, 5, 10]) : V([18, 19, 42], [18, 7.5, 10])));
  f.registrarVisao('fim', () => (mobile() ? V([78, 44, 96], [78, 8, 4]) : V([72, 42, 88], [72, 10, 4])));
  f.controls.maxDistance = 360;
  f.iniciarCamera();

  let aoTempo: (dt: number) => void = () => {}, nivel = 25;
  const provPonto = (y: number) => prov.grupo.localToWorld(new THREE.Vector3(0, y, 0));
  f.aoQuadro((dt) => {
    aoTempo(Math.min(dt, 0.1));
    if (!est) return;
    nivel += (est.nivel - nivel) * Math.min(1, dt * 6); prov.setNivel(nivel);
    const alvo = est.lendo && !ocupado, y = prov.yNivel(nivel);
    olho.grupo.visible = olho.linha.visible = alvo;
    if (alvo) olho.olhar(new THREE.Vector3(POS.prov.x - 13, y + est.olho, POS.prov.z - 6), new THREE.Vector3(POS.prov.x, y, POS.prov.z));
    if (!ocupado) { const w = THREE.MathUtils.degToRad(est.inclina); prov.grupo.rotation.z += (w - prov.grupo.rotation.z) * Math.min(1, dt * 8); }
  });

  function aplicar(e: EstadoCena) {
    est = e;
    bal.setMassa(e.massa); setRot(rotBal, e.massa !== null ? `<b>${fmt(e.massa, 4)} g</b>` : '');
    bq.setNivel(e.aguaBequer); bq.grupo.visible = e.bequerNoPrato;
    setRot(rotProv, e.leitura ? `<b>${e.leitura}</b>` : '');
    cils.forEach((c) => {
      const vez = e.cil === c.id;
      c.bolha.visible = vez && e.dentro && e.bolha;
      setRot(c.rot, e.tarja[c.id] ?? c.id);
      if (ocupado) return;
      c.grupo.rotation.z = 0; c.grupo.position.copy(!vez ? c.casa : e.dentro ? POS.prov.clone().setY(prov.y0) : POS.espera);
    });
    rAgua.grupo.visible = e.resAgua;
    res.setNiveis(e.niveisBombonas);
  }
  const animar = async (fn: () => Promise<void>) => { ocupado = true; try { await fn(); } finally { ocupado = false; if (est) aplicar(est); } };
  const levar = (o: THREE.Object3D, de: THREE.Vector3, ate: THREE.Vector3, t: number, alto = 5, frente = 0) => T(t, (u) => { const k = easeIO(u), s = Math.sin(Math.PI * k); o.position.lerpVectors(de, ate, k); o.position.y += s * alto; o.position.z += s * frente; });

  return {
    ...comum.api,
    aplicar,
    /** o béquer sai da balança, recebe a água e volta */
    medir: (v: Vidraria) => animar(async () => {
      const o = { bequer: v1, proveta: v2, pipeta: v3 }[v].grupo, casa = v === 'pipeta' ? pipPos : POS[v];
      await levar(bq.grupo, PRATO, POS.recebe, 0.4, 2, 6);
      const cima = v === 'pipeta' ? POS.recebe.clone().add(new THREE.Vector3(0, 5, 0)) : POS.recebe.clone().add(new THREE.Vector3(v === 'bequer' ? -7.5 : -8, 8, 0));
      await levar(o, casa, cima, 0.5, 6);
      const ang = v === 'pipeta' ? 0 : -1.35;
      await T(0.45, (u) => { o.rotation.z = ang * easeIO(u); if (u > 0.6) encher(v, false); });
      if (est) bq.setNivel(Math.min(0.9, est.aguaBequer + 0.08));
      await T(0.2, (u) => (o.rotation.z = ang * (1 - u)));
      await Promise.all([levar(o, cima, casa, 0.45, 6), levar(bq.grupo, POS.recebe, PRATO, 0.45, 2, 6)]);
      encher(v, true); o.position.copy(casa); o.rotation.z = 0; bq.grupo.position.copy(PRATO);
    }),
    pesarCilindro: (id: string, g: number) => animar(async () => {
      const c = cilDe(id); bq.grupo.visible = false;
      await levar(c.grupo, c.casa, PRATO, 0.6, 5, 14);
      await T(0.8, (u) => { bal.setMassa(g * Math.min(1, u * 2)); setRot(rotBal, `<b>${fmt(g, 4)} g</b>`); });
      await levar(c.grupo, PRATO, POS.espera, 0.6, 5, 14);
    }),
    mergulhar: (id: string, graus: number, respinga: boolean) => animar(async () => {
      const c = cilDe(id), w = THREE.MathUtils.degToRad(graus);
      c.bolha.visible = false; prov.grupo.rotation.z = w;
      const boca = provPonto(prov.H + 1.2);
      await T(0.6, (u) => { const k = easeIO(u); c.grupo.position.lerpVectors(POS.espera, boca, k); c.grupo.position.y += Math.sin(Math.PI * k) * 4; c.grupo.rotation.z = w * k; });
      await T(respinga ? 0.22 : 0.9, (u) => c.grupo.position.copy(provPonto(prov.H + 1.2 + (prov.y0 - prov.H - 1.2) * u)));
      if (respinga) {
        const vel = gotas.map((_, i) => new THREE.Vector3(Math.cos(i * 2.4) * 5, 9 + (i % 4) * 2, Math.sin(i * 2.4) * 5));
        gotas.forEach((g) => (g.visible = true));
        await T(0.8, (u) => gotas.forEach((g, i) => { const s = u * 1.4; g.position.set(POS.prov.x + vel[i].x * s, prov.H + 1 + vel[i].y * s - 14 * s * s, POS.prov.z + vel[i].z * s); }));
        gotas.forEach((g) => (g.visible = false));
      }
      await T(0.5, (u) => { prov.grupo.rotation.z = w * (1 - easeIO(u)); c.grupo.rotation.z = prov.grupo.rotation.z; c.grupo.position.copy(provPonto(prov.y0)); });
    }),
    bater: (id: string) => animar(async () => {
      const c = cilDe(id), de = c.bolha.position.clone();
      c.bolha.visible = true;
      await T(0.35, (u) => (prov.grupo.rotation.z = 0.05 * Math.sin(u * Math.PI * 6)));
      prov.grupo.rotation.z = 0;
      const sobe = prov.yNivel(nivel) - prov.y0;
      await T(0.6, (u) => (c.bolha.position.y = de.y + (sobe - de.y) * u));
      c.bolha.visible = false; c.bolha.position.copy(de);
    }),
    retirar: (id: string) => animar(async () => {
      const c = cilDe(id), fundo = POS.prov.clone().setY(prov.y0), topo = POS.prov.clone().setY(prov.H + 2);
      await T(0.5, (u) => c.grupo.position.lerpVectors(fundo, topo, easeIO(u)));
      await levar(c.grupo, topo, c.casa, 0.6, 2, 2);
    }),
    aoOlhar(cb: typeof aoOlhar) { aoOlhar = cb; }, aoInclinar(cb: typeof aoInclinar) { aoInclinar = cb; }, aoMergulhar(cb: typeof aoMergulhar) { aoMergulhar = cb; }, aoBater(cb: typeof aoBater) { aoBater = cb; },
    aoTempo(cb: (dt: number) => void) { aoTempo = cb; },
  };
}
export type CenaMedidas = ReturnType<typeof criarCenaMedidas>;
