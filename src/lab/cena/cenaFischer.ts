// ============================================================
// cenaFischer.ts — a BANCADA 3D da esterificação de Fischer. Só desenha e anima; a química é do motor
// (src/lab/motor/acetato-de-isoamila.svelte.ts). Peças novas: pecasFischer.ts.
// Unidade: cm. Tampo em y = 0.
// ============================================================
import * as THREE from 'three';
import { easeIO, fosco, vidro } from './base';
import { V } from './fabrica';
import { fmt } from '../formato';
import { balancaAnalitica } from './balanca';
import { criarBancadaComum, gestoTorneira, type GestoDeObjeto } from './bancadaComum';
import { erlenmeyer } from './erlenmeyer';
import { funilNoSuporte } from './funilSeparacao';
import { balaoRedondo, cabecaDestilacao, condensador, mangueira, manta, provetaAcido, suporteGarra, TOPO_BALAO } from './pecasFischer';
import { quadroNaParede } from './quadroParede';
import { bequer } from './vidraria';
import a from '../../data/lab/pecas-balanca-frascos.json';
import dados from '../../data/lab/acetato-de-isoamila.json';

const CENA = dados.cena, SEG = dados.reagentes_seguranca.lista;
const X0 = 6, Z0 = -5, Y_BALAO = 5.4, BOCA = new THREE.Vector3(X0, Y_BALAO + TOPO_BALAO, Z0);
const POS = {
  proveta: new THREE.Vector3(-20, 0, 9), pedras: new THREE.Vector3(-9, 0, 13), funil: new THREE.Vector3(56, 0, -4), secagem: new THREE.Vector3(74, 0, 8), balanca: new THREE.Vector3(100, 0, -6),
  sob: new THREE.Vector3(X0 + 22.8, 0, Z0), lado: new THREE.Vector3(X0 + 24, 0, 11),
};
export const TOM = { org: '#e3a51c', aq: '#4f9fe0' };
export type Reagente = 'alcool' | 'acido' | 'h2so4' | 'bicarbonato' | 'sulfato';
export interface EstadoCena {
  acido_mL: number; proveta: boolean; pedras: boolean; balao_mL: number; aberto: boolean; agua: boolean; manta: boolean; seco: boolean; semAgua: boolean; destila: boolean; T: number | null; t: number | null;
  funil: { Vaq: number; Vorg: number; rolha: boolean; abertura: number }; bq: number; secagem: { visivel: boolean; mL: number; sal: boolean; k: number };
  cabeca: number; ester: number; trocado: boolean; colheita: boolean; resAguas: boolean; resCabeca: boolean; resSal: boolean; niveisBombonas: Record<string, number>;
}

export function criarCenaFischer(container: HTMLElement) {
  const comum = criarBancadaComum(container, { tampo: { largura: 350, centroX: 58, centroZ: -7 } });
  const { f, T, mobile, por, reg, setRot, residuos } = comum;
  const frs: Record<Reagente, THREE.Object3D> = {
    alcool: comum.frasco('frasco-alcool', SEG[0] as any, -84, 'líquido', '#f3efdf').grupo,
    acido: comum.frasco('frasco-acido', SEG[1] as any, -71, 'líquido', '#eef3f8').grupo,
    h2so4: comum.frasco('frasco-h2so4', SEG[2] as any, -58, 'líquido', '#eef1f4').grupo,
    bicarbonato: comum.frasco('frasco-bicarbonato', { ...SEG[1], nome: 'NaHCO₃ 5%', formula: 'NaHCO3', pictogramas: [], palavra: '' } as any, -45, 'líquido', '#eef3f8').grupo,
    sulfato: comum.frasco('frasco-sulfato', { ...SEG[1], nome: 'Sulfato de magnésio', formula: 'MgSO4', pictogramas: [], palavra: '' } as any, -32, 'sólido', '#fbfbfb').grupo,
  };
  const prov = provetaAcido();
  por({ grupo: prov.grupo, alvos: { proveta: prov.grupo } } as any, POS.proveta);
  const rotProv = reg('proveta', f.rotulo(prov.grupo, new THREE.Vector3(0, 19.5, 0), 'cima'));
  // pedras de ebulição num vidro raso
  const prato = new THREE.Group();
  prato.add(vidro(new THREE.CylinderGeometry(2.6, 2.1, 0.9, 32, 1, true).translate(0, 0.5, 0), { opacity: 0.25 }));
  const solta = Array.from({ length: 6 }, (_, i) => { const m = new THREE.Mesh(new THREE.DodecahedronGeometry(0.36), fosco('#f1efe9', 0.9)); m.position.set(Math.cos(i * 1.9) * (i % 3) * 0.7, 0.45, Math.sin(i * 1.9) * (i % 3) * 0.7); prato.add(m); return m; });
  por({ grupo: prato, alvos: { pedras: prato } } as any, POS.pedras);

  // ---------------- manta, balão e as duas montagens ----------------
  const man = manta(), bal1 = balaoRedondo();
  por({ grupo: man.grupo, alvos: { manta: man.grupo } } as any, [X0, 0, Z0]);
  por({ grupo: bal1.grupo, alvos: { balao: bal1.grupo }, atualizar: (dt: number) => bal1.atualizar(dt) } as any, [X0, Y_BALAO, Z0]);
  const fundoG = suporteGarra(46, BOCA.y - 3.4, 9); fundoG.position.set(X0, 0, Z0); f.scene.add(fundoG);
  const refl = condensador(20);
  por({ grupo: refl.grupo, alvos: { condensador: refl.grupo }, atualizar: (dt: number) => refl.atualizar(dt) } as any, BOCA.clone().setY(BOCA.y - 0.9));
  refl.grupo.add(mangueira(refl.entrada, new THREE.Vector3(-13, -12, -11), 7), mangueira(refl.saida, new THREE.Vector3(-15, -12, -12), 3));
  const dest = new THREE.Group(), cab = cabecaDestilacao(), cond2 = condensador(20);
  cab.grupo.position.copy(BOCA).setY(BOCA.y - 0.9);
  const dir = new THREE.Vector3(Math.cos(cab.INCLINA), -Math.sin(cab.INCLINA), 0), fim = cab.grupo.position.clone().add(cab.SAIDA).addScaledVector(dir, 20);
  cond2.grupo.position.copy(fim); cond2.grupo.rotation.z = Math.PI / 2 - cab.INCLINA;
  const bica = vidro(new THREE.CylinderGeometry(0.7, 0.42, 4, 20, 1, true), { opacity: 0.22 }); bica.position.copy(fim).add(new THREE.Vector3(0.1, -1.7, 0));
  const sup2 = suporteGarra(34, 0, 8); sup2.position.set(X0 + 15, 0, Z0 - 1); sup2.children[3].position.y = sup2.children[2].position.y = 18.4;
  const base2 = cond2.grupo.position.clone().add(cond2.entrada.clone().applyAxisAngle(new THREE.Vector3(0, 0, 1), cond2.grupo.rotation.z)), topo2 = cond2.grupo.position.clone().add(cond2.saida.clone().applyAxisAngle(new THREE.Vector3(0, 0, 1), cond2.grupo.rotation.z));
  dest.add(cab.grupo, cond2.grupo, bica, sup2, mangueira(base2, new THREE.Vector3(X0 + 10, 0.8, -26), 1), mangueira(topo2, new THREE.Vector3(X0 + 6, 0.8, -26), 1));
  por({ grupo: dest, alvos: { cabeca: cab.grupo, 'condensador-2': cond2.grupo }, atualizar: (dt: number) => cond2.atualizar(dt) } as any, [0, 0, 0]);
  const rotT = reg('termometro', f.rotulo(cab.grupo, new THREE.Vector3(0, 19, 0), 'cima')), rotTempo = reg('tempo', f.rotulo(man.grupo, new THREE.Vector3(8.5, 9, 0), 'cima'));
  const novoErl = (alvo: string, pos: THREE.Vector3, cor: string) => { const e = erlenmeyer({ volume_mL: 125, graduacoes_mL: [] }); e.setCor(cor, 0.7); por({ grupo: e.grupo, alvos: { [alvo]: e.grupo }, atualizar: e.atualizar, destruir: e.destruir } as any, pos); return e; };
  const rCab = novoErl('frasco-cabeca', POS.sob, '#d6dbe0'), rEst = novoErl('frasco-ester', POS.lado, TOM.org);
  const rotCab = reg('coleta', f.rotulo(rCab.grupo, new THREE.Vector3(0, 3.5, 4.5), 'baixo')), rotEst = reg('coleta', f.rotulo(rEst.grupo, new THREE.Vector3(0, 3.5, 4.5), 'baixo'));

  // ---------------- funil, secagem e balança ----------------
  const fun = por(funilNoSuporte(), POS.funil);
  const rotFun = reg('funil', f.rotulo(fun.grupo, new THREE.Vector3(0, 39, 0), 'cima'));
  const bq = bequer(CENA.bequer_250); bq.setCor(TOM.aq, 0.6);
  por({ grupo: bq.grupo, alvos: { 'bequer-aguas': bq.grupo } } as any, POS.funil.clone().setY(0.9));
  const sec = novoErl('secagem', POS.secagem, TOM.org);
  const sal = new THREE.Mesh(new THREE.CylinderGeometry(2.9, 3.05, 0.7, 30).translate(0, 0.55, 0), fosco('#fbfbf8', 0.95)); sec.grupo.add(sal);
  const nevoa = new THREE.Mesh(new THREE.CylinderGeometry(2.55, 3.05, 1.35, 30).translate(0, 0.9, 0), new THREE.MeshBasicMaterial({ color: '#f1ead2', transparent: true, opacity: 0, depthTest: false, depthWrite: false })); nevoa.renderOrder = 7; sec.grupo.add(nevoa);
  const bal = por(balancaAnalitica(a.balanca as any), POS.balanca); bal.setPorta(true);
  const rotBal = reg('balanca', f.rotulo(bal.grupo, new THREE.Vector3(0, 33.5, 0), 'cima'));

  // ---------------- gestos ----------------
  let est: EstadoCena | null = null, ocupado = false;
  let aoMedir: (mL: number) => void = () => {}, aoTorneira: (v: number) => void = () => {}, aoAliviar: () => void = () => {}, aoSacudir: () => void = () => {}, aoTrocar: () => void = () => {};
  let ini = { x: 0, y: 0, ult: 0, soma: 0, v: 0 }, fez = false;
  const down = (e: PointerEvent) => { ini = { x: e.clientX, y: e.clientY, ult: e.clientX, soma: 0, v: est?.acido_mL ?? 0 }; fez = false; };
  const gFunil: GestoDeObjeto = {
    down,
    move(e) {
      if (fez || ocupado) return;
      ini.soma += Math.abs(e.clientX - ini.ult); ini.ult = e.clientX;
      if (ini.y - e.clientY > 50) { fez = true; aoAliviar(); } else if (ini.soma > 220 && Math.abs(e.clientX - ini.x) < 160) { fez = true; aoSacudir(); }
    },
    up() {},
  };
  const gProveta: GestoDeObjeto = { down, move: (e) => { if (est?.proveta) aoMedir(ini.v + (ini.y - e.clientY) / 6); }, up() {} };
  const gTroca: GestoDeObjeto = { down, move(e) { if (!fez && !ocupado && Math.hypot(e.clientX - ini.x, e.clientY - ini.y) > 40) { fez = true; aoTrocar(); } }, up() {} };
  f.raioFixo.add('funil-torneira');
  const res = residuos({
    bombonas: [{ tipo: 'orgânico não halogenado', id: 'organicos', x: 136, cor: '#e0702b' }, { tipo: 'ácidos/bases aquosos', id: 'aquosos', x: 155, cor: '#2f7bbf' }, { tipo: 'sólidos contaminados', id: 'solidos', x: 174, cor: '#6b6f78' }],
    pia: { dados: CENA.pia, pos: new THREE.Vector3(202, 0, 12) }, alcance: 22,
    gestos: { proveta: gProveta, funil: gFunil, 'funil-torneira': { ...gestoTorneira(() => est?.funil.abertura ?? 0, (v) => aoTorneira(v)), up() {} }, 'frasco-ester': gTroca, 'frasco-cabeca': gTroca },
  });
  const rAguas = bequer(CENA.bequer_250); rAguas.setCor(TOM.aq, 0.6); rAguas.setNivel(0.55);
  por({ grupo: rAguas.grupo, alvos: { 'res-aguas': rAguas.grupo } } as any, [130, 0, 24]);
  const rC = novoErl('res-cabeca', new THREE.Vector3(147, 0, 24), '#d6dbe0'), rS = novoErl('res-sal', new THREE.Vector3(164, 0, 24), TOM.org);
  rC.setVolume_mL(14); rS.setVolume_mL(0); rS.grupo.add(sal.clone());

  // ---------------- quadros e câmera ----------------
  dados.quadros.itens.forEach((q, i) => {
    f.adicionarPeca(quadroNaParede({ titulo: q.titulo, texto: q.curto, largura: 34, altura: 24, posicao: [-24 + i * 48, 82], alvo: q.alvo, tipo: i % 2 ? 'branco' : 'negro' }));
  });
  f.registrarVisao('geral', () => (mobile() ? V([20, 92, 235], [20, 30, -8]) : V([48, 106, 262], [48, 36, -8])));
  f.registrarVisao('quadros', () => (mobile() ? V([48, 96, 220], [48, 76, -40]) : V([48, 86, 190], [48, 76, -40])));
  f.registrarVisao('medir', () => (mobile() ? V([-14, 30, 62], [-14, 11, 2]) : V([-22, 28, 56], [-20, 12, 2])));
  f.registrarVisao('refluxo', () => (mobile() ? V([4, 30, 72], [4, 19, -4]) : V([-4, 27, 62], [-1, 16.5, -4])));
  f.registrarVisao('funil', () => (mobile() ? V([58, 32, 82], [58, 20, -4]) : V([46, 32, 72], [46, 19.5, -4])));
  f.registrarVisao('secar', () => (mobile() ? V([74, 22, 44], [74, 5.5, 6]) : V([68, 22, 42], [69, 7, 6])));
  f.registrarVisao('destilar', () => (mobile() ? V([18, 30, 92], [18, 16, -4]) : V([12, 28, 66], [10, 15.5, -4])));
  f.registrarVisao('balanca', () => (mobile() ? V([96, 38, 82], [96, 14, -4]) : V([82, 36, 74], [82, 15, -4])));
  f.registrarVisao('fim', () => (mobile() ? V([158, 50, 128], [158, 12, 4]) : V([152, 54, 122], [150, 14, 4])));
  f.controls.maxDistance = 460;
  f.iniciarCamera();

  let aoTempo: (dt: number) => void = () => {}, yCond = 9;
  f.aoQuadro((dt) => {
    aoTempo(Math.min(dt, 0.1));
    yCond += ((est?.aberto ?? true ? 9 : 0) - yCond) * Math.min(1, dt * 3);
    refl.grupo.position.y = BOCA.y - 0.9 + yCond;
  });

  function aplicar(e: EstadoCena) {
    est = e;
    prov.setVolume(e.proveta ? e.acido_mL : 0); setRot(rotProv, e.proveta ? `ácido: <b>${fmt(e.acido_mL, 0)} mL</b>` : '');
    solta.forEach((m) => (m.visible = !e.pedras));
    bal1.setPedras(e.pedras); bal1.setVolume(e.balao_mL); bal1.setCor(e.seco ? TOM.org : '#dcbf62', 0.66); bal1.setFervura(e.manta ? 1 : 0);
    man.setLigada(e.manta);
    refl.grupo.visible = !e.seco; dest.visible = e.seco;
    refl.setAgua(e.agua); cond2.setAgua(e.agua);
    refl.setGotas(e.manta && !e.seco ? 1 : 0, e.semAgua); cond2.setGotas(e.destila ? 1 : 0);
    setRot(rotT, e.T !== null ? `<b>${fmt(e.T, 1)} °C</b>` : ''); setRot(rotTempo, e.t !== null ? `<b>${fmt(e.t, 0)} min</b>` : '');
    fun.setEstado({ Vaq: e.funil.Vaq, Vorg: e.funil.Vorg, aq: { cor: TOM.aq, opacidade: 0.6 }, org: { cor: TOM.org, opacidade: 0.75 }, aquosaEmbaixo: true, rolha: e.funil.rolha, abertura: e.funil.abertura, alturaQueda: 1.6 + Math.min(1, e.bq / 290) * 9 });
    setRot(rotFun, e.funil.Vaq + e.funil.Vorg > 0.5 ? `água <b>${fmt(e.funil.Vaq, 0)}</b> · éster <b>${fmt(e.funil.Vorg, 0)} mL</b>` : '');
    bq.grupo.visible = !e.resAguas && e.niveisBombonas.aquosos < 0.2; bq.setNivel(Math.min(0.95, e.bq / 290));
    sec.grupo.visible = e.secagem.visivel; sec.setVolume_mL(e.secagem.mL); sal.visible = e.secagem.sal; (nevoa.material as THREE.MeshBasicMaterial).opacity = e.secagem.mL > 1 ? 0.8 * (1 - e.secagem.k) : 0;
    rCab.grupo.visible = rEst.grupo.visible = e.seco && e.colheita; if (e.resCabeca || e.niveisBombonas.organicos > 0.2) rCab.grupo.visible = false;
    rCab.setVolume_mL(e.cabeca); rEst.setVolume_mL(e.ester);
    if (!ocupado) { rCab.grupo.position.copy(e.trocado ? POS.lado : POS.sob); rEst.grupo.position.copy(e.trocado ? POS.sob : POS.lado); }
    setRot(rotCab, e.cabeca > 0.2 ? `1ª fração <b>${fmt(e.cabeca, 1)} mL</b>` : ''); setRot(rotEst, e.ester > 0.2 ? `éster <b>${fmt(e.ester, 1)} mL</b>` : '');
    bal.setMassa(0); setRot(rotBal, '');
    rAguas.grupo.visible = e.resAguas; rC.grupo.visible = e.resCabeca; rS.grupo.visible = e.resSal;
    res.setNiveis(e.niveisBombonas);
  }
  const animar = async (fn: () => Promise<void>) => { ocupado = true; try { await fn(); } finally { ocupado = false; if (est) aplicar(est); } };
  /** leva um frasco até `ate`, inclina e devolve */
  async function despejar(o: THREE.Object3D, ate: THREE.Vector3, meio?: () => void, ang = -1.25) {
    const de = o.position.clone(), alto = ate.clone().add(new THREE.Vector3(-9, 7, 0));
    await T(0.6, (u) => { const k = easeIO(u); o.position.lerpVectors(de, alto, k); o.position.y += Math.sin(Math.PI * k) * 6; o.position.z += Math.sin(Math.PI * k) * 6; });
    await T(0.6, (u) => (o.rotation.z = ang * easeIO(Math.min(1, u * 1.6))));
    meio?.();
    await T(0.6, (u) => { const k = easeIO(u); o.rotation.z = ang * (1 - Math.min(1, u * 1.6)); o.position.lerpVectors(alto, de, k); o.position.y += Math.sin(Math.PI * k) * 6; o.position.z += Math.sin(Math.PI * k) * 6; });
    o.position.copy(de); o.rotation.z = 0;
  }
  const FUNIL_BOCA = new THREE.Vector3(POS.funil.x, 34, POS.funil.z);

  return {
    ...comum.api,
    aplicar,
    juntar: () => animar(async () => { await despejar(prov.grupo, BOCA.clone().add(new THREE.Vector3(-5, -5, 0)), () => prov.setVolume(0)); await despejar(frs.alcool, BOCA); }),
    porH2so4: () => animar(() => despejar(frs.h2so4, BOCA)),
    porPedras: () => animar(() => despejar(prato, BOCA.clone().add(new THREE.Vector3(6, -4, 0)), () => solta.forEach((m) => (m.visible = false)), -0.9)),
    verter: (qual: 'agua' | 'bicarbonato') => animar(() => despejar(qual === 'agua' ? prov.grupo : frs.bicarbonato, FUNIL_BOCA)),
    inverter: (agitar: boolean) => animar(async () => {
      await T(0.7, (k) => fun.setPose(easeIO(k)));
      await T(agitar ? 1.6 : 0.9, (k) => { if (!agitar) return; fun.setTurvo(Math.min(1, k * 4)); fun.setPose(1, 0.22 * Math.sin(k * Math.PI * 10) * (1 - k * 0.3)); });
      await T(0.7, (k) => fun.setPose(1 - easeIO(k)));
      if (agitar) await T(1.2, (k) => fun.setTurvo(1 - k));
    }),
    porSulfato: () => animar(() => despejar(frs.sulfato, POS.secagem.clone().setY(12), () => (sal.visible = true))),
    trocarFrasco: () => animar(async () => {
      await T(0.7, (u) => { const k = easeIO(u), s = Math.sin(Math.PI * k) * 7; rCab.grupo.position.lerpVectors(POS.sob, POS.lado, k); rCab.grupo.position.x -= s; rEst.grupo.position.lerpVectors(POS.lado, POS.sob, k); rEst.grupo.position.x += s; });
    }),
    pesar: (g: number) => animar(async () => {
      const prato2 = POS.balanca.clone().add(bal.pratoPos), o = rEst.grupo, de = o.position.clone();
      const ir = (u: number) => { o.position.lerpVectors(de, prato2, u); o.position.z += Math.sin(Math.PI * u) * 26; o.position.y += Math.sin(Math.PI * u) * 4; };
      await T(1.1, (u) => ir(easeIO(u)));
      await T(1.2, (u) => { bal.setMassa(g * Math.min(1, u * 1.6)); setRot(rotBal, `<b>${fmt(g, 2)} g</b>`); });
      await T(0.9, (u) => ir(1 - easeIO(u)));
      o.position.copy(de);
    }),
    aoMedir(cb: typeof aoMedir) { aoMedir = cb; }, aoTorneira(cb: typeof aoTorneira) { aoTorneira = cb; }, aoAliviar(cb: typeof aoAliviar) { aoAliviar = cb; }, aoSacudir(cb: typeof aoSacudir) { aoSacudir = cb; }, aoTrocar(cb: typeof aoTrocar) { aoTrocar = cb; },
    aoTempo(cb: (dt: number) => void) { aoTempo = cb; },
  };
}
export type CenaFischer = ReturnType<typeof criarCenaFischer>;
