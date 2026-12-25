// ============================================================
// cenaClae.ts — a BANCADA 3D de cafeína + analgésicos por SPE C18 e CLAE-UV (bancada A-5).
// Só desenha e anima; quem decide a química é o motor (src/lab/motor/clae-analgesicos.svelte.ts).
// A tela (Bancada3DClae.svelte) liga os dois. Balança, frascos, vidraria, bombonas e pia: as peças comuns;
// módulos do cromatógrafo, SPE e monitor: pecasClae.ts. Unidade: cm. Tampo em y = 0.
// ============================================================
import * as THREE from 'three';
import { V } from './fabrica';
import { fmt } from '../formato';
import { criarBancadaComum, gestoPassos } from './bancadaComum';
import { balancaAnalitica } from './balanca';
import { balaoVolumetrico, bequer } from './vidraria';
import { espatula, vidroDeRelogio } from './frascoReagente';
import { quadroNaParede } from './quadroParede';
import { estanteVials, filtroSeringa, moduloBomba, moduloColuna, moduloDetector, moduloReservatorios, moduloValvula, monitorCromatograma, suporteSPE, type DesenhoCromatograma } from './pecasClae';
import a from '../../data/lab/pecas-balanca-frascos.json';
import co from '../../data/lab/co-acac3-bancada.json';
import dados from '../../data/lab/clae-analgesicos.json';

const CENA = dados.cena;
const POS = {
  balanca: new THREE.Vector3(-126, 0, -10),
  espatula: [-112, 0, 8] as [number, number, number],
  balao: new THREE.Vector3(-108, 0, 24),
  spe: new THREE.Vector3(-86, 0, 22),
  filtro: new THREE.Vector3(-70, 0, 26),
  vials: new THREE.Vector3(-50, 0, 24),
  monitor: new THREE.Vector3(66, 12, -14),
  pia: new THREE.Vector3(92, 0, 30),
  resEfluente: new THREE.Vector3(58, 0, 30),
  resCartucho: new THREE.Vector3(76, 0, 30),
};
const X_FRASCOS = [-104, -93, -82];
const X_MOD = [-42, -15, 12, 39, 66];
const Z_MOD = -14;
const PIA_POS = POS.pia;

export interface EstadoCena {
  frascos: { acn: number; tampao: number; metanol: number };
  balanca: { leitura: number | null; porta: boolean; poNoVidro: number };
  balao: { visivel: boolean; nivel: number; hex: string };
  spe: 'novo' | 'condicionado' | 'aplicado' | 'eluido';
  vialAmostra: boolean;
  phi: number;
  ph: number | null;
  desgaseificada: boolean;
  bomba: { bar: number; ligada: boolean; desarmada: boolean; oscilando: boolean };
  valvula: 'load' | 'inject';
  alca: string | null;
  sujo: boolean;
  monitor: DesenhoCromatograma;
  residuos: { efluente: boolean; cartucho: boolean };
  niveisBombonas: Record<string, number>;
}

export function criarCenaClae(container: HTMLElement) {
  const comum = criarBancadaComum(container, { tampo: { largura: 250, centroX: -12, centroZ: -7 } });
  const { f, mobile, por, painelPreso, residuos } = comum;
  const { scene, rotulo, marcar, sombra } = f;

  // ---------------- balança, vidro de relógio, espátula ----------------
  const bal = por(balancaAnalitica(a.balanca as any), POS.balanca);
  bal.setMassa(null);
  const vidroPo = por(vidroDeRelogio(a.vidro_de_relogio), POS.balanca.clone().add(bal.pratoPos));
  vidroPo.setPo(0, '#fbfbf8');
  por(espatula(a.espatula), POS.espatula);
  const rotBal = rotulo(bal.grupo, new THREE.Vector3(0, 33.5, 0), 'cima');

  // ---------------- frascos de reagente ----------------
  const lr = CENA.rotulos_frascos.itens;
  const frasco = (alvo: string, x: number, cor: string) => comum.frasco(alvo, lr.find((i) => i.alvo === alvo)!, x, 'líquido', cor, -2);
  const frAcn = frasco('frasco-acn', X_FRASCOS[0], '#eef3f8');
  const frTampao = frasco('frasco-tampao', X_FRASCOS[1], '#d8ecff');
  const frMetanol = frasco('frasco-metanol', X_FRASCOS[2], '#eef3f8');

  // ---------------- balão de 250 mL ----------------
  const balao = balaoVolumetrico(CENA.balao_250mL);
  balao.grupo.position.copy(POS.balao);
  balao.grupo.visible = false;
  scene.add(sombra(balao.grupo));
  marcar(balao.grupo, 'balao');
  const rotBalao = rotulo(balao.grupo, new THREE.Vector3(0, 21, 0), 'cima');
  rotBalao.innerHTML = '<b>extrato 250 mL</b>';
  // o balão aparece sobre a bancada desde o início, vazio (nível 0)
  balao.grupo.visible = true;
  balao.setNivel(0);

  // ---------------- SPE, filtro, vials ----------------
  const spe = por(suporteSPE(CENA.cartucho_spe), POS.spe);
  const rotSpe = rotulo(spe.grupo, new THREE.Vector3(0, 26, 0), 'cima');
  const filtro = por(filtroSeringa(), POS.filtro);
  const rotFiltro = rotulo(filtro.grupo, new THREE.Vector3(0, 8, 0), 'cima');
  rotFiltro.textContent = 'filtro 0,45 µm';
  const vials = por(estanteVials(), POS.vials);
  vials.setCheio('amostra', false);
  const rotVials = rotulo(vials.grupo, new THREE.Vector3(0, 10.5, 0), 'cima');
  rotVials.textContent = 'padrões 50 · 100 · 150% e amostra';

  // ---------------- cromatógrafo (5 módulos) ----------------
  const modRes = por(moduloReservatorios(), [X_MOD[0], 0, Z_MOD]);
  const modBomba = por(moduloBomba(), [X_MOD[1], 0, Z_MOD]);
  const modValv = por(moduloValvula(), [X_MOD[2], 0, Z_MOD]);
  const modCol = por(moduloColuna(), [X_MOD[3], 0, Z_MOD]);
  const modDet = por(moduloDetector(), [X_MOD[4], 0, Z_MOD]);
  const mon = por(monitorCromatograma(), POS.monitor);
  const nomesMod = ['reservatórios + desgaseificador', 'bomba', 'válvula injetora', 'coluna C18', 'detector UV'];
  [modRes, modBomba, modValv, modCol, modDet].forEach((m, i) => {
    const r = rotulo(m.grupo, new THREE.Vector3(0, 13.4 + (i === 0 ? 18 : i === 4 ? 27 : 0), 0), 'cima');
    r.textContent = nomesMod[i];
  });
  const rotMon = rotulo(mon.grupo, new THREE.Vector3(0, 28, 0), 'cima');
  rotMon.textContent = 'cromatograma ao vivo';
  const { ancora: ancoraLupa, obj: objLupa } = painelPreso(modCol.grupo, [17, 7, 4]);

  // ---------------- resíduos: 2 destinos + pia; itens arrastáveis ----------------
  const BOMB = [
    { tipo: 'orgânico não halogenado' as const, id: 'organicos', x: 88, cor: '#b5452a' },
    { tipo: 'sólidos contaminados' as const, id: 'solidos', x: 105, cor: '#6b6b6b' },
  ];
  let aoArrastarPhi: (passos: number) => void = () => {};
  const res = residuos({ bombonas: BOMB, pia: { dados: CENA.pia, pos: PIA_POS }, gestos: { 'reservatorio-b': gestoPassos((passos) => aoArrastarPhi(passos)) } });
  const resEf = bequer(co.bequer_50mL);
  resEf.grupo.scale.setScalar(1.5);
  resEf.grupo.position.copy(POS.resEfluente);
  resEf.setNivel(0.7);
  resEf.setCor('#e9f3ff', 0.45);
  scene.add(sombra(resEf.grupo));
  marcar(resEf.grupo, 'res-efluente');
  resEf.grupo.visible = false;
  rotulo(resEf.grupo, new THREE.Vector3(0, 7, 0), 'cima').textContent = 'efluente da fase móvel';
  const resCart = new THREE.Group();
  const cc = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 0.95, 4.4, 18), new THREE.MeshStandardMaterial({ color: '#d9c68a', roughness: 0.6 }));
  cc.position.y = 2.2;
  resCart.add(cc);
  resCart.position.copy(POS.resCartucho);
  scene.add(sombra(resCart));
  marcar(resCart, 'res-cartucho');
  resCart.visible = false;
  rotulo(resCart, new THREE.Vector3(0, 6.2, 0), 'cima').textContent = 'cartucho e filtro usados';

  // ---------------- quadros nas paredes ----------------
  const QX = [-96, -50, -4, 42];
  dados.quadros.itens.forEach((q, i) => {
    f.adicionarPeca(quadroNaParede({ titulo: q.titulo, texto: q.curto, largura: 34, altura: 24, posicao: [QX[i], 64], alvo: q.alvo, tipo: i % 2 ? 'branco' : 'negro' }));
  });
  f.raioFixo.add('reservatorio-b').add('valvula').add('reservatorio-a');

  // ---------------- câmera ----------------
  f.registrarVisao('geral', () => (mobile() ? V([-14, 95, 245], [-14, 20, -2]) : V([-14, 85, 220], [-14, 20, -2])));
  f.registrarVisao('quadros', () => (mobile() ? V([-30, 80, 190], [-30, 56, -40]) : V([-30, 70, 190], [-30, 56, -40])));
  f.registrarVisao('preparo', () => V([-100, 52, 82], [-100, 8, 12]));
  f.registrarVisao('balanca', () => V([-120, 38, 34], [-126, 12, -10]));
  f.registrarVisao('balao', () => V([-108, 36, 62], [-108, 10, 24]));
  f.registrarVisao('spe', () => V([-80, 32, 58], [-86, 12, 22]));
  f.registrarVisao('vials', () => V([-56, 30, 62], [-56, 4, 24]));
  f.registrarVisao('cromatografo', () => (mobile() ? V([12, 58, 120], [12, 14, -14]) : V([12, 46, 100], [12, 12, -14])));
  f.registrarVisao('reservatorios', () => V([X_MOD[0] + 4, 38, 40], [X_MOD[0], 12, Z_MOD]));
  f.registrarVisao('bomba', () => V([X_MOD[1], 24, 38], [X_MOD[1], 7, Z_MOD]));
  f.registrarVisao('valvula', () => V([X_MOD[2], 24, 38], [X_MOD[2], 6, Z_MOD]));
  f.registrarVisao('coluna', () => V([X_MOD[3], 22, 38], [X_MOD[3], 6.5, Z_MOD]));
  f.registrarVisao('monitor', () => V([POS.monitor.x, 34, 56], [POS.monitor.x, 26, POS.monitor.z]));
  f.registrarVisao('residuos', () => V([80, 50, 90], [80, 6, 6]));
  f.controls.maxDistance = 420;
  f.iniciarCamera();


  // ---------------- aplicar o estado do motor ----------------
  let phiAnt = -1;
  function aplicar(e: EstadoCena) {
    frAcn.setNivel(e.frascos.acn);
    frTampao.setNivel(e.frascos.tampao);
    frMetanol.setNivel(e.frascos.metanol);
    bal.setMassa(e.balanca.leitura);
    bal.setPorta(e.balanca.porta);
    vidroPo.setPo(Math.min(1, e.balanca.poNoVidro), '#fbfbf8');
    rotBal.innerHTML = e.balanca.leitura === null ? '' : `m = <b>${fmt(e.balanca.leitura, 4)} g</b>`;
    balao.setNivel(e.balao.nivel);
    balao.setCor(e.balao.hex, 0.55);
    spe.setEstado(e.spe);
    rotSpe.innerHTML = `cartucho C18: <b>${{ novo: 'seco', condicionado: 'condicionado', aplicado: 'amostra retida', eluido: 'eluído' }[e.spe]}</b>`;
    vials.setCheio('amostra', e.vialAmostra);
    if (e.phi !== phiAnt) { modRes.setPhi(e.phi); phiAnt = e.phi; }
    modRes.setPh(e.ph);
    modRes.setDesgaseificada(e.desgaseificada);
    modBomba.setVisor(e.bomba);
    modValv.setPosicao(e.valvula);
    modValv.setAlca(e.alca ? '#e9f3ff' : null);
    modCol.setSujo(e.sujo);
    modDet.setLigado(e.bomba.ligada);
    mon.desenhar(e.monitor);
    resEf.grupo.visible = e.residuos.efluente;
    resCart.visible = e.residuos.cartucho;
    res.setNiveis(e.niveisBombonas);
  }

  return {
    ...comum.api,
    aplicar,
    ancoraLupa,
    aoArrastarPhi(cb: (passos: number) => void) { aoArrastarPhi = cb; },
    focarObjeto: (n: string, margem = 1.25) => f.focarObjeto(n, { margem }),
    mostrarRotulos(ids: string[] | null) {
      const ver = (id: string) => !ids || ids.includes(id);
      const alt = (el: HTMLElement, id: string) => el.classList.toggle('rot-off', !ver(id));
      alt(rotBal, 'balanca'); alt(rotBalao, 'balao'); alt(rotSpe, 'spe'); alt(rotFiltro, 'filtro'); alt(rotVials, 'vials'); alt(rotMon, 'monitor');
    },
    mostrarLupa(on: boolean) { objLupa.visible = on; },
  };
}

export type CenaClae = ReturnType<typeof criarCenaClae>;
