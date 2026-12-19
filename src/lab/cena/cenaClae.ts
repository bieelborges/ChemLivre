// ============================================================
// cenaClae.ts — a BANCADA 3D de cafeína + analgésicos por SPE C18 e CLAE-UV (bancada A-5).
// Só desenha e anima; quem decide a química é o motor (src/lab/motor/clae-analgesicos.svelte.ts).
// A tela (Bancada3DClae.svelte) liga os dois. Balança, frascos, vidraria, bombonas e pia: as peças comuns;
// módulos do cromatógrafo, SPE e monitor: pecasClae.ts. Unidade: cm. Tampo em y = 0.
// ============================================================
import * as THREE from 'three';
import { CSS2DObject } from 'three/addons/renderers/CSS2DRenderer.js';
import { easeIO } from './base';
import { criarFabricaDeCena, V } from './fabrica';
import { balancaAnalitica } from './balanca';
import { balaoVolumetrico, bequer } from './vidraria';
import { espatula, frascoReagente, vidroDeRelogio } from './frascoReagente';
import { bombonaResiduo } from './recipienteResiduo';
import { pia } from './pecasAlAcac';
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
  const f = criarFabricaDeCena(container, { tampo: { largura: 250, centroX: -12, centroZ: -7 } });
  const { scene, rotulo, marcar, sombra, tween } = f;
  const reduzMov = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const T = (dur: number, fn: (k: number) => void) => tween(reduzMov ? 0.01 : dur, fn);
  const por = <P extends { grupo: THREE.Group; alvos?: Record<string, THREE.Object3D> }>(p: P, pos: THREE.Vector3 | [number, number, number]): P => {
    if (!p.alvos) p.alvos = {};
    f.adicionarPeca(p as any, Array.isArray(pos) ? pos : pos.clone());
    return p;
  };

  // ---------------- balança, vidro de relógio, espátula ----------------
  const bal = por(balancaAnalitica(a.balanca as any), POS.balanca);
  bal.setMassa(null);
  const vidroPo = por(vidroDeRelogio(a.vidro_de_relogio), POS.balanca.clone().add(bal.pratoPos));
  vidroPo.setPo(0, '#fbfbf8');
  por(espatula(a.espatula), POS.espatula);
  const rotBal = rotulo(bal.grupo, new THREE.Vector3(0, 33.5, 0), 'cima');

  // ---------------- frascos de reagente ----------------
  const lr = CENA.rotulos_frascos.itens;
  const frasco = (alvo: string, x: number, cor: string) => {
    const r = lr.find((i) => i.alvo === alvo)!;
    return por(
      frascoReagente({
        formaFrasco: 'líquido', altura_mm: a.frascos.liquido.altura_mm, diametro_mm: 60,
        rotulo: { nome: r.nome, formula: r.formula, pictogramas: r.pictogramas, palavra: r.palavra as 'Perigo' | 'Atenção' },
        corConteudo: cor, alvo,
      }),
      [x, 0, -2],
    );
  };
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
  const ancoraLupa = document.createElement('div');
  ancoraLupa.className = 'ancora-lupa';
  const objLupa = new CSS2DObject(ancoraLupa);
  objLupa.position.set(17, 7, 4);
  objLupa.center.set(0, 0.5);
  objLupa.visible = false;
  modCol.grupo.add(objLupa);

  // ---------------- resíduos: 2 destinos + pia; itens arrastáveis ----------------
  const BOMB = [
    { tipo: 'orgânico não halogenado' as const, id: 'organicos', x: 88, cor: '#b5452a' },
    { tipo: 'sólidos contaminados' as const, id: 'solidos', x: 105, cor: '#6b6b6b' },
  ];
  const bombonas = BOMB.map((bb) => {
    const p = por(bombonaResiduo({ tipo: bb.tipo, cor: bb.cor }), [bb.x, 0, -12]);
    p.setNivel(0.1);
    return { ...bb, p };
  });
  por(pia(CENA.pia), PIA_POS);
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
  const mobile = () => container.clientWidth < 700;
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

  // ---------------- gestos: girar o botão de φ; arrastar resíduos ----------------
  let aoArrastarPhi: (passos: number) => void = () => {};
  let arr = { x: 0, ultimo: 0 };
  const arrastaveis = new Set<string>();
  let aoSoltar: (item: string, destino: string) => void = () => {};
  const ray = new THREE.Raycaster();
  const ndc = new THREE.Vector2();
  const plano = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
  let modoGesto: 'nenhum' | 'phi' | 'residuo' = 'nenhum';
  let item: { nome: string; obj: THREE.Object3D; origem: THREE.Vector3 } | null = null;
  const pontoNoPlano = (ev: PointerEvent, y: number) => {
    const rect = f.container.querySelector('canvas')!.getBoundingClientRect();
    ndc.set(((ev.clientX - rect.left) / rect.width) * 2 - 1, -((ev.clientY - rect.top) / rect.height) * 2 + 1);
    ray.setFromCamera(ndc, f.camera);
    plano.constant = -y;
    const p = new THREE.Vector3();
    return ray.ray.intersectPlane(plano, p) ? p : null;
  };
  const alvosBomb = bombonas.map((x) => ({ id: x.id, pos: new THREE.Vector3(x.x, 0, -12) }));
  f.definirGancho({
    down(alvo, e) {
      if (alvo === 'reservatorio-b') {
        modoGesto = 'phi';
        arr = { x: e.clientX, ultimo: 0 };
        return true;
      }
      if (alvo && arrastaveis.has(alvo)) {
        const obj = f.objetos[alvo];
        modoGesto = 'residuo';
        item = { nome: alvo, obj, origem: obj.position.clone() };
        return true;
      }
      modoGesto = 'nenhum';
      return false;
    },
    move(e) {
      if (modoGesto === 'phi') {
        const passos = Math.round((e.clientX - arr.x) / 14); // 14 px = 5 pontos percentuais
        if (passos !== arr.ultimo) {
          aoArrastarPhi(passos - arr.ultimo);
          arr.ultimo = passos;
        }
      } else if (modoGesto === 'residuo' && item) {
        const p = pontoNoPlano(e, item.origem.y + 3);
        if (p) item.obj.position.set(p.x, item.origem.y + 3, p.z);
      }
    },
    up(_e, dist) {
      if (modoGesto === 'phi') {
        if (dist >= 6) f.emitirToque('reservatorio-b');
      } else if (modoGesto === 'residuo' && item) {
        const it = item;
        item = null;
        if (dist < 6) {
          it.obj.position.copy(it.origem);
          return;
        }
        let melhor: { id: string; d: number } | null = null;
        for (const bb of alvosBomb) {
          const dd = Math.hypot(it.obj.position.x - bb.pos.x, it.obj.position.z - bb.pos.z);
          if (dd < 12 && (!melhor || dd < melhor.d)) melhor = { id: bb.id, d: dd };
        }
        const dPia = Math.hypot(it.obj.position.x - PIA_POS.x, it.obj.position.z - PIA_POS.z);
        if (dPia < 22 && (!melhor || dPia < melhor.d)) melhor = { id: 'pia', d: dPia };
        if (melhor) {
          it.obj.position.copy(it.origem);
          aoSoltar(it.nome, melhor.id);
        } else {
          const de = it.obj.position.clone();
          T(0.3, (k) => it.obj.position.lerpVectors(de, it.origem, easeIO(k)));
        }
      }
      modoGesto = 'nenhum';
    },
  });

  // ---------------- aplicar o estado do motor ----------------
  let phiAnt = -1;
  const fmt = (x: number, c: number) => x.toFixed(c).replace('.', ',');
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
    bombonas.forEach((bb) => bb.p.setNivel(e.niveisBombonas[bb.id] ?? 0.1));
  }

  return {
    aplicar,
    ancoraLupa,
    aoTocar: (cb: (alvo: string) => void) => f.aoTocar(cb),
    aoArrastarPhi(cb: (passos: number) => void) { aoArrastarPhi = cb; },
    aoSoltarResiduo(cb: (item: string, destino: string) => void) { aoSoltar = cb; },
    definirArrastaveis(ids: string[]) {
      arrastaveis.clear();
      ids.forEach((i) => arrastaveis.add(i));
    },
    destacar: (n: string | null) => f.destacar(n),
    focar: (n: string, dur?: number) => f.focar(n, dur),
    focarObjeto: (n: string, margem = 1.25) => f.focarObjeto(n, { margem }),
    liberarTransparencias: () => f.liberarTransparencias(),
    posicaoJanelaAcoes: (n: string, janela?: { w: number; h: number }) => f.posicaoJanelaAcoes(n, janela),
    anticolisaoRotulos: (ativos: string[]) => f.anticolisaoRotulos(ativos),
    nomes: () => Object.keys(f.objetos),
    tem: (n: string) => !!f.objetos[n],
    emitirToque: (n: string) => f.emitirToque(n),
    mostrarRotulos(ids: string[] | null) {
      const ver = (id: string) => !ids || ids.includes(id);
      const alt = (el: HTMLElement, id: string) => el.classList.toggle('rot-off', !ver(id));
      alt(rotBal, 'balanca'); alt(rotBalao, 'balao'); alt(rotSpe, 'spe'); alt(rotFiltro, 'filtro'); alt(rotVials, 'vials'); alt(rotMon, 'monitor');
    },
    mostrarLupa(on: boolean) { objLupa.visible = on; },
    destruir() { f.destruir(); },
  };
}

export type CenaClae = ReturnType<typeof criarCenaClae>;
