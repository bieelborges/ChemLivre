// ============================================================
// cenaTernario.ts — a BANCADA 3D do diagrama ternário. Só desenha e anima; a química é do motor
// (src/lab/motor/diagrama-ternario.svelte.ts). Peças prontas: bureta, chapa, Erlenmeyer, funil de separação e balança.
// Unidade: cm. Tampo em y = 0.
// ============================================================
import * as THREE from 'three';
import { easeIO, fosco } from './base';
import { V } from './fabrica';
import { fmt } from '../formato';
import { balancaAnalitica } from './balanca';
import { criarBancadaComum, gestoTorneira, type GestoDeObjeto } from './bancadaComum';
import { suporteComBureta } from './bureta';
import { chapaAgitadora } from './chapa';
import { alturaParaVolume, erlenmeyer, raioInterno } from './erlenmeyer';
import { funilNoSuporte } from './funilSeparacao';
import { quadroNaParede } from './quadroParede';
import { bequer } from './vidraria';
import a from '../../data/lab/pecas-balanca-frascos.json';
import p from '../../data/lab/pecas-chapa-bureta.json';
import dados from '../../data/lab/diagrama-ternario.json';

const CENA = dados.cena, SEG = dados.reagentes_seguranca.lista;
const PLACA_Y = 9.7, XB = -14, ZB = -10;
const POS = {
  chapa: new THREE.Vector3(XB + 1.5, 0, ZB + 4), bureta: new THREE.Vector3(XB, 0, ZB), placa: new THREE.Vector3(XB + 1.5, PLACA_Y + 0.2, ZB + 0.2),
  funil: new THREE.Vector3(34, 0, -4), sobFunil: new THREE.Vector3(34, 0.9, -4), org: new THREE.Vector3(52, 0, 4), balanca: new THREE.Vector3(84, 0, -6),
};
const vaga = (i: number) => new THREE.Vector3(-78 + (i % 3) * 13 + (i > 2 ? 4 : 0), 0, i > 2 ? 16 : 2);
/** tons fracos, só para distinguir as camadas: os líquidos reais são incolores */
export const TOM = { aq: '#2f86dc', org: '#e09a12' };
export interface EstadoCena {
  frascos: { V: number; turvo: number }[]; ativo: number | null; agitando: boolean; abertura: number; bureta: number; ramo: 'aq' | 'org';
  funil: { Vaq: number; Vorg: number; rolha: boolean; abertura: number }; bqAq: number; bqOrg: number; leitura: number;
  aliquotas: boolean; rosa: number; resAquosa: boolean; resOrganica: boolean; niveisBombonas: Record<string, number>;
}

export function criarCenaTernario(container: HTMLElement) {
  const comum = criarBancadaComum(container, { tampo: { largura: 300, centroX: 32, centroZ: -7 } });
  const { f, T, mobile, por, reg, setRot, residuos } = comum;
  comum.frasco('frasco-ester', SEG[0] as any, -62, 'líquido', '#f0dfb0');
  comum.frasco('frasco-acido', SEG[1] as any, -49, 'líquido', '#eef3f8');
  const frNaoh = comum.frasco('frasco-naoh', SEG[2] as any, -36, 'líquido', '#eef1f4');
  void frNaoh;

  // ---------------- titulação: chapa, bureta, fundo escuro e seis frascos ----------------
  const chapa = por(chapaAgitadora(p.chapa as any), POS.chapa);
  chapa.setTemperatura(25); chapa.setLigada(false); chapa.setAgitacao(0);
  // cartão e base pretos: contra eles, a turvação salta aos olhos
  const preto = new THREE.MeshBasicMaterial({ color: '#10151c' });
  const fundo = new THREE.Mesh(new THREE.BoxGeometry(13, 12, 0.3), preto), base = new THREE.Mesh(new THREE.BoxGeometry(13, 0.16, 9.4), preto);
  fundo.position.set(POS.placa.x, PLACA_Y + 6, POS.placa.z - 4.4); base.position.set(POS.placa.x, PLACA_Y + 0.1, POS.placa.z + 0.2);
  f.scene.add(fundo, base);
  const bur = por(suporteComBureta({ volume_mL: 50, altura_ponta_ao_tampo_cm: 24 }), POS.bureta);
  const sup = bur.alvos.suporte as THREE.Group; // a base do suporte atrapalharia a chapa: encolhe e vai para trás
  sup.children.forEach((o) => { if (o.position.y < 0 && o.position.z === 6) o.visible = false; });
  sup.children[0].position.z = -13; sup.children[0].scale.set(0.8, 1, 0.32);
  const rotBur = reg('bureta', f.rotulo(bur.grupo, new THREE.Vector3(2.4, bur.geometria.yTorneira - 2.5, 0), 'cima'));
  const frs = Array.from({ length: 6 }, (_, i) => {
    const e = erlenmeyer({ volume_mL: 125, graduacoes_mL: [] });
    por({ grupo: e.grupo, alvos: { [`frasco-${i}`]: e.grupo }, atualizar: e.atualizar, destruir: e.destruir } as any, vaga(i));
    const rolha = new THREE.Mesh(new THREE.CylinderGeometry(1.35, 1.1, 1.8, 20), fosco('#4b5663', 0.8)); rolha.position.y = 12.9; e.grupo.add(rolha);
    // leite: corpo claro e sem sombra, que cobre o fundo escuro quando turva
    const leite = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshBasicMaterial({ color: '#f4f6f8', transparent: true, opacity: 0, depthWrite: false, depthTest: false, side: THREE.FrontSide, toneMapped: false }));
    leite.renderOrder = 7; e.grupo.add(leite);
    return { ...e, leite, vLeite: -1, rolha, rot: reg('frascos', f.rotulo(e.grupo, new THREE.Vector3(0, 15.4, 0), 'cima')) };
  });
  frs.forEach((e, i) => setRot(e.rot, `<b>${i + 1}</b>`));

  // ---------------- funil, béqueres, alíquotas e balança ----------------
  const fun = por(funilNoSuporte(), POS.funil);
  const rotFun = reg('funil', f.rotulo(fun.grupo, new THREE.Vector3(0, 39, 0), 'cima'));
  const novoBq = (alvo: string, pos: THREE.Vector3, cor: string) => { const q = bequer(CENA.bequer_250); q.setCor(cor, 0.7); por({ grupo: q.grupo, alvos: { [alvo]: q.grupo } } as any, pos); return q; };
  const bqAq = novoBq('bq-aquosa', POS.sobFunil, TOM.aq), bqOrg = novoBq('bq-organica', POS.org, TOM.org);
  const rotAq = reg('camadas', f.rotulo(bqAq.grupo, new THREE.Vector3(0, 11.5, 0), 'cima')), rotOrg = reg('camadas', f.rotulo(bqOrg.grupo, new THREE.Vector3(0, 11.5, 0), 'cima'));
  const aliq = [TOM.aq, TOM.org].map((cor, i) => {
    const e = erlenmeyer({ volume_mL: 125 }); e.setVolume_mL(24); e.setCor(cor, 0.5);
    por({ grupo: e.grupo, alvos: { [`aliquota-${i}`]: e.grupo }, atualizar: e.atualizar, destruir: e.destruir } as any, [2 + i * 10, 0, 14]);
    return e;
  });
  const bal = por(balancaAnalitica(a.balanca as any), POS.balanca);
  bal.setPorta(true);
  const rotBal = reg('balanca', f.rotulo(bal.grupo, new THREE.Vector3(0, 33.5, 0), 'cima'));
  f.raioFixo.add('chapa-temp').add('chapa-agit').add('chapa-liga').add('torneira').add('funil-torneira');

  // ---------------- gestos ----------------
  let est: EstadoCena | null = null, ocupado = false;
  let aoTorneira: (v: number) => void = () => {}, aoTorneiraFunil: (v: number) => void = () => {}, aoAliviar: () => void = () => {}, aoSacudir: () => void = () => {};
  let ini = { x: 0, y: 0, ult: 0, soma: 0 }, fez = false;
  const gFunil: GestoDeObjeto = {
    down: (e) => { ini = { x: e.clientX, y: e.clientY, ult: e.clientX, soma: 0 }; fez = false; },
    move(e) { // erguer inverte e alivia; vaivém agita
      if (fez || ocupado) return;
      ini.soma += Math.abs(e.clientX - ini.ult); ini.ult = e.clientX;
      if (ini.y - e.clientY > 50) { fez = true; aoAliviar(); } else if (ini.soma > 220 && Math.abs(e.clientX - ini.x) < 160) { fez = true; aoSacudir(); }
    },
    up() {},
  };
  const res = residuos({
    bombonas: [{ tipo: 'orgânico não halogenado', id: 'organicos', x: 118, cor: '#e0702b' }, { tipo: 'ácidos/bases aquosos', id: 'aquosos', x: 137, cor: '#2f7bbf' }],
    pia: { dados: CENA.pia, pos: new THREE.Vector3(162, 0, 12) }, alcance: 22,
    gestos: { torneira: { ...gestoTorneira(() => est?.abertura ?? 0, (v) => aoTorneira(v)), up() {} }, 'funil-torneira': { ...gestoTorneira(() => est?.funil.abertura ?? 0, (v) => aoTorneiraFunil(v)), up() {} }, funil: gFunil },
  });
  const nivelBq = (mL: number) => Math.min(1, mL / 330);
  const resA = novoBq('res-aquosa', new THREE.Vector3(110, 0, 24), TOM.aq), resO = novoBq('res-organica', new THREE.Vector3(127, 0, 24), TOM.org);
  resA.setNivel(nivelBq(25)); resO.setNivel(nivelBq(25));

  // ---------------- quadros e câmera ----------------
  dados.quadros.itens.forEach((q, i) => {
    f.adicionarPeca(quadroNaParede({ titulo: q.titulo, texto: q.curto, largura: 34, altura: 24, posicao: [-38 + i * 46, 76], alvo: q.alvo, tipo: i % 2 ? 'branco' : 'negro' }));
  });
  f.registrarVisao('geral', () => (mobile() ? V([0, 86, 215], [0, 28, -8]) : V([26, 96, 232], [26, 34, -8])));
  f.registrarVisao('quadros', () => (mobile() ? V([10, 90, 210], [10, 70, -40]) : V([10, 80, 180], [10, 70, -40])));
  f.registrarVisao('frasco', () => (mobile() ? V([-11, 28, 48], [-12, 21.5, -9]) : V([-16, 26, 40], [-18, 21, -9])));
  f.registrarVisao('funil', () => (mobile() ? V([36, 32, 82], [36, 20, -4]) : V([24, 32, 72], [24, 19.5, -4])));
  f.registrarVisao('aliquotas', () => (mobile() ? V([6, 24, 58], [6, 7, 10]) : V([0, 24, 54], [0, 8, 10])));
  f.registrarVisao('balanca', () => (mobile() ? V([80, 36, 80], [80, 14, -4]) : V([66, 36, 74], [66, 15, -4])));
  f.registrarVisao('fim', () => (mobile() ? V([130, 48, 115], [130, 12, 4]) : V([122, 52, 112], [122, 14, 4])));
  f.controls.maxDistance = 420;
  f.iniciarCamera();

  let aoTempo: (dt: number) => void = () => {}, gota = 0;
  f.aoQuadro((dt) => {
    aoTempo(Math.min(dt, 0.1));
    if (!est) return;
    if (est.abertura > 0) { gota += dt * (3 + 14 * est.abertura); while (gota >= 1) { gota -= 1; bur.gota(); } }
  });

  function aplicar(e: EstadoCena) {
    est = e;
    frs.forEach((x, i) => {
      const s = e.frascos[i], ativo = i === e.ativo;
      if (!ocupado) x.grupo.position.copy(ativo ? POS.placa : vaga(i));
      x.rolha.visible = !ativo; x.setAgitando(ativo && e.agitando);
      x.setVolume_mL(s.V);
      // incolor quando límpido; leitoso quando turva
      const t = s.turvo;
      x.setCor(i < 3 ? '#a9cdf0' : '#efdca6', 0.3);
      if (Math.abs(x.vLeite - s.V) > 0.2) {
        x.vLeite = s.V; const g = x.geometria, h = alturaParaVolume(g, s.V), pts = [new THREE.Vector2(0.001, g.yFundo - 0.01)];
        for (let k = 0; k <= 14; k++) pts.push(new THREE.Vector2(Math.max(0.05, raioInterno(g, (h * k) / 14) - 0.015), g.yFundo + (h * k) / 14));
        pts.push(new THREE.Vector2(0.001, g.yFundo + h + 0.06));
        x.leite.geometry.dispose(); x.leite.geometry = new THREE.LatheGeometry(pts, 36);
      }
      (x.leite.material as THREE.MeshBasicMaterial).opacity = Math.min(0.95, t * 1.9); x.leite.visible = t > 0.02;
      if (ativo) bur.setAlturaQueda(POS.placa.y + x.geometria.yFundo + alturaParaVolume(x.geometria, s.V) - POS.bureta.y + 0.05);
    });
    chapa.setLigada(e.agitando); chapa.setAgitacao(e.agitando ? 500 : 0);
    bur.setVolume(e.bureta); bur.setTorneira(e.abertura);
    setRot(rotBur, e.ativo === null ? '' : `${e.ramo === 'aq' ? 'acetato' : 'água'}: <b>${fmt(50 - e.bureta, 1)} mL</b>`);
    fun.setEstado({ Vaq: e.funil.Vaq, Vorg: e.funil.Vorg, aq: { cor: TOM.aq, opacidade: 0.72 }, org: { cor: TOM.org, opacidade: 0.72 }, aquosaEmbaixo: true, rolha: e.funil.rolha, abertura: e.funil.abertura, alturaQueda: 1.6 + nivelBq(e.bqAq) * 9 });
    setRot(rotFun, e.funil.Vaq + e.funil.Vorg > 0.5 ? `aquosa <b>${fmt(e.funil.Vaq, 0)}</b> · orgânica <b>${fmt(e.funil.Vorg, 0)} mL</b>` : '');
    bqAq.setNivel(nivelBq(e.bqAq)); bqOrg.setNivel(nivelBq(e.bqOrg));
    bqAq.grupo.visible = !e.resAquosa && e.bqAq >= 0; bqOrg.grupo.visible = !e.resOrganica && e.bqOrg > 0;
    setRot(rotAq, e.bqAq > 1 ? 'aquosa' : ''); setRot(rotOrg, e.bqOrg > 0 ? 'orgânica' : '');
    bal.setMassa(e.leitura); setRot(rotBal, e.leitura > 0 ? `<b>${fmt(e.leitura, 2)} g</b>` : '');
    aliq.forEach((x, i) => { x.grupo.visible = e.aliquotas; if (e.rosa > 0) x.setCorSuave('#ee4f9a'); else x.setCor([TOM.aq, TOM.org][i], 0.5); });
    resA.grupo.visible = e.resAquosa; resO.grupo.visible = e.resOrganica;
    res.setNiveis(e.niveisBombonas);
  }
  const animar = async (fn: () => Promise<void>) => { ocupado = true; try { await fn(); } finally { ocupado = false; if (est) aplicar(est); } };

  return {
    ...comum.api,
    aplicar,
    trocarFrasco: (de: number | null, para: number) => animar(async () => {
      const A = de === null || de === para ? null : frs[de].grupo, B = frs[para].grupo, b0 = B.position.clone();
      if (A) A.position.copy(POS.placa);
      await T(0.6, (u) => { const k = easeIO(u), s = Math.sin(Math.PI * k) * 8; if (A) { A.position.lerpVectors(POS.placa, vaga(de!), k); A.position.y += s; A.position.z += s; } B.position.lerpVectors(b0, POS.placa, k); B.position.y += s * 0.6; B.position.z += s * 1.6; });
    }),
    inverter: (agitar: boolean) => animar(async () => {
      await T(0.7, (k) => fun.setPose(easeIO(k)));
      await T(agitar ? 1.8 : 0.9, (k) => { if (!agitar) return; fun.setTurvo(Math.min(1, k * 4)); fun.setPose(1, 0.22 * Math.sin(k * Math.PI * 10) * (1 - k * 0.3)); });
      await T(0.7, (k) => fun.setPose(1 - easeIO(k)));
      if (agitar) await T(1.4, (k) => fun.setTurvo(1 - k));
    }),
    titularAliquotas: () => animar(async () => {
      for (const [i, e] of aliq.entries()) {
        const de = e.grupo.position.clone();
        frs.forEach((x, j) => x.grupo.position.copy(vaga(j)));
        await T(0.5, (u) => { e.grupo.position.lerpVectors(de, POS.placa, easeIO(u)); e.grupo.position.z += Math.sin(Math.PI * u) * 10; });
        let g = 0; await T(1.1, (u) => { if (u * 9 > g) { g++; bur.gota(); } if (u > 0.85) e.setCorSuave('#ee4f9a'); });
        await T(0.5, (u) => { e.grupo.position.lerpVectors(POS.placa, de, easeIO(u)); e.grupo.position.z += Math.sin(Math.PI * u) * 10; });
        e.grupo.position.copy(de); void i;
      }
    }),
    pesar: (g: [number, number]) => animar(async () => {
      const prato = POS.balanca.clone().add(bal.pratoPos);
      for (const [i, q] of [bqAq, bqOrg].entries()) {
        const de = q.grupo.position.clone();
        const ir = (u: number) => { q.grupo.position.lerpVectors(de, prato, u); q.grupo.position.z += Math.sin(Math.PI * u) * 24; q.grupo.position.y += Math.sin(Math.PI * u) * 3; };
        await T(0.8, (u) => ir(easeIO(u)));
        await T(0.7, (u) => { bal.setMassa(g[i] * Math.min(1, u * 1.6)); setRot(rotBal, `<b>${fmt(g[i], 2)} g</b>`); });
        await T(0.7, (u) => ir(1 - easeIO(u)));
        bal.setMassa(0); q.grupo.position.copy(de);
      }
    }),
    aoTorneira(cb: typeof aoTorneira) { aoTorneira = cb; }, aoTorneiraFunil(cb: typeof aoTorneiraFunil) { aoTorneiraFunil = cb; }, aoAliviar(cb: typeof aoAliviar) { aoAliviar = cb; }, aoSacudir(cb: typeof aoSacudir) { aoSacudir = cb; },
    aoTempo(cb: (dt: number) => void) { aoTempo = cb; },
  };
}
export type CenaTernario = ReturnType<typeof criarCenaTernario>;
