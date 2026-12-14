// ============================================================
// cenaOxalato.ts — a BANCADA 3D da bancada 2 (K3[Al(C2O4)3]·3H2O + permanganometria).
// Só desenha e anima; quem decide a química é o motor
// (src/lab/motor/oxalato.svelte.ts). A tela (Bancada3DOxalato.svelte) lê o
// estado do motor e chama os "set…" daqui. Peças compartilhadas: balança,
// frascos, chapa, termômetro, banho de gelo, Büchner, estufa, bureta,
// Erlenmeyer, bombonas. Peças próprias (pia, caderno, béquer de resíduo)
// ficam neste arquivo. Unidade: cm; tampo da bancada em y = 0.
// ============================================================
import * as THREE from 'three';
import { CSS2DObject } from 'three/addons/renderers/CSS2DRenderer.js';
import { caixaArred, canvasTex, easeIO, fosco, metal } from './base';
import { criarFabricaDeCena, V } from './fabrica';
import { balancaAnalitica } from './balanca';
import { frascoReagente, vidroDeRelogio } from './frascoReagente';
import { bombonaResiduo } from './recipienteResiduo';
import { banhoDeGelo, chapaAgitadora, termometro } from './chapa';
import { suporteComBureta } from './bureta';
import { quadroNaParede } from './quadroParede';
import { alturaParaVolume, erlenmeyer } from './erlenmeyer';
import { conjuntoBuchner, pissetaEtanol } from './funilBuchner';
import { estufa, pesaFiltro } from './estufa';
import { bequer } from './vidraria';
import pb from '../../data/lab/pecas-balanca-frascos.json';
import pq from '../../data/lab/pecas-chapa-bureta.json';
import pf from '../../data/lab/pecas-filtracao-estufa.json';
import dados from '../../data/lab/oxalato-aluminato-bancada.json';

export type LocalBq = 'mesa' | 'chapa' | 'gelo';
export type LocalErl = 'mesa' | 'chapa' | 'bureta';
export const RESIDUOS = [
  { id: 'acida', alvo: 'res-acida', nome: 'ácido das titulações', cor: '#e6e9a8' },
  { id: 'kmno4', alvo: 'res-kmno4', nome: 'KMnO₄ que sobrou', cor: '#9b2c9a' },
  { id: 'oxalato', alvo: 'res-oxalato', nome: 'filtrado (oxalato e base)', cor: '#e5edf2' },
  { id: 'organico', alvo: 'res-organico', nome: 'etanol de lavagem', cor: '#dbe7f3' },
] as const;
/** bombonas (e a pia) e o tratamento que cada uma representa no motor */
export const DESTINOS = [
  { alvo: 'residuo-ácidos/bases aquosos', tratamento: 'neutralizar', nome: 'bombona de ácidos/bases (neutralizar antes)' },
  { alvo: 'residuo-metais pesados', tratamento: 'redox', nome: 'bombona de metais (reduzir o MnO₄⁻ antes)' },
  { alvo: 'residuo-orgânico não halogenado', tratamento: 'solvente', nome: 'bombona de solvente orgânico' },
  { alvo: 'pia', tratamento: 'pia', nome: 'pia' },
] as const;

export const POSICOES = {
  bq: { mesa: new THREE.Vector3(-80, 0, 8), chapa: new THREE.Vector3(-90, 9.7, -17.8), gelo: new THREE.Vector3(-50, 2.6, -12) },
  erl: { mesa: new THREE.Vector3(-68, 0, 3), chapa: new THREE.Vector3(-90, 9.7, -17.8), bureta: new THREE.Vector3(88, 1.2, -14) },
};

const mm = (v: number) => v / 10;

export function criarCenaOxalato(container: HTMLElement) {
  const reduz = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const f = criarFabricaDeCena(container, { tampo: { largura: 340, centroX: 0, centroZ: -7 } });
  f.controls.maxDistance = 520;
  f.controls.minDistance = 6;
  const D = (s: number) => (reduz ? 0.01 : s);
  const por = <T extends { grupo: THREE.Group; alvos?: Record<string, THREE.Object3D> }>(p: T, x: number, z: number, y = 0): T => {
    if (!p.alvos) p.alvos = {};
    f.adicionarPeca(p as never, [x, y, z]);
    return p;
  };

  // ---------------- rótulos vivos (com unidade) ----------------
  const rotulos: Record<string, { el: HTMLDivElement; obj: CSS2DObject }> = {};
  function novoRotulo(nome: string, pai: THREE.Object3D, pos: [number, number, number], classe = 'cima') {
    const el = document.createElement('div');
    el.className = 'rotulo-vivo ' + classe;
    const obj = new CSS2DObject(el);
    obj.position.set(...pos);
    obj.center.set(0.5, 1);
    obj.visible = false;
    pai.add(obj);
    rotulos[nome] = { el, obj };
    return rotulos[nome];
  }
  // só aparecem os rótulos relevantes à etapa/seleção (a tela informa quais); null = todos
  let relevantes: Set<string> | null = null;
  const conteudoRotulo: Record<string, string | null> = {};
  function setRotulo(nome: string, html: string | null) {
    const r = rotulos[nome];
    if (!r) return;
    conteudoRotulo[nome] = html;
    r.obj.visible = !!html && (!relevantes || relevantes.has(nome));
    if (html !== null && r.el.innerHTML !== html) r.el.innerHTML = html;
  }
  function filtrarRotulos(nomes: string[] | null) {
    relevantes = nomes ? new Set(nomes) : null;
    for (const n of Object.keys(rotulos)) rotulos[n].obj.visible = !!conteudoRotulo[n] && (!relevantes || relevantes.has(n));
  }

  // ---------------- peças fixas ----------------
  // balança + vidro de relógio no prato
  const bal = por(balancaAnalitica(pb.balanca as never), -135, -20);
  const vidroR = vidroDeRelogio(pb.vidro_de_relogio as never);
  bal.grupo.add(vidroR.grupo);
  vidroR.grupo.position.copy(bal.pratoPos);
  f.marcar(vidroR.grupo, 'vidro-relogio');
  const pfil = pesaFiltro(pf.pesa_filtro as never);
  pfil.grupo.visible = false;
  f.marcar(pfil.grupo, 'pesa-filtro');
  bal.grupo.add(pfil.grupo);
  pfil.grupo.position.copy(bal.pratoPos);
  bal.setMassa(null);
  
  // frascos de reagente (rótulo GHS desenhado)
  const frascos: Record<string, ReturnType<typeof frascoReagente>> = {};
  dados.bancada3d.frascos.forEach((d, i) => {
    const sol = d.forma === 'sólido';
    const fr = frascoReagente({
      formaFrasco: d.forma as 'sólido' | 'líquido',
      altura_mm: sol ? pb.frascos.solido.altura_mm : pb.frascos.liquido.altura_mm,
      diametro_mm: 60,
      rotulo: { nome: d.nome, formula: d.formula, pictogramas: d.pictogramas, palavra: d.palavra as 'Perigo' | 'Atenção' },
      corConteudo: d.cor,
      alvo: `frasco-${d.id}`,
    });
    por(fr, -158 + i * 10.5, 15);
    frascos[d.id] = fr;
  });
  const fp = frascoReagente({
    formaFrasco: 'sólido', altura_mm: pb.frascos.solido.altura_mm, diametro_mm: 60, alvo: 'frasco-produto', corConteudo: '#f7f7f2',
    rotulo: { nome: 'Produto sintetizado', formula: 'K3[Al(C2O4)3]·3H2O', pictogramas: [], palavra: 'Atenção' },
  });
  por(fp, -62, 16);
  fp.grupo.visible = false;
  frascos.produto = fp;
  por(pissetaEtanol(), -92, 16);

  // chapa, termômetro, banho de gelo, Büchner, estufa, bureta
  const chapa = por(chapaAgitadora(pq.chapa as never), -90, -14);
  f.raioFixo.add('chapa-temp').add('chapa-agit').add('chapa-liga').add('torneira');
  const term = termometro(pq.termometro as never);
  const REPOUSO_TERM = new THREE.Vector3(-107, 0, -4);
  por(term, REPOUSO_TERM.x, REPOUSO_TERM.z);
  term.setTemperatura(25);
  const gelo = por(banhoDeGelo(pq.banho_de_gelo as never), -50, -12);
  gelo.setGelo(0.8);
  novoRotulo('gelo', gelo.grupo, [0, 13, 9]);
  const funil = por(conjuntoBuchner({ ...pf, buchner: pf.buchner, kitassato: pf.kitassato } as never), -12, -12);
  funil.setPapel('seco');
  novoRotulo('funil', funil.grupo, [0, 28, 0]);
  const est = por(estufa(pf.estufa as never), 40, -14);
  novoRotulo('estufa', est.grupo, [0, pf.estufa.altura_cm + 4, 0]);
  const bur = por(suporteComBureta({ volume_mL: 50 }), 88, -14);
  bur.setVolume(50);
  novoRotulo('bureta', bur.grupo, [1.6, 30, 0], 'cima');

  // ---------------- quadros nas paredes (um por lousa; o texto ampliado vem da tela) ----------------
  dados.bancada3d.quadros.forEach((q, i) => {
    f.adicionarPeca(quadroNaParede({ titulo: q.titulo, texto: q.curto, largura: 62, altura: 40, posicao: [-118 + i * 78, 80], alvo: q.alvo, tipo: 'negro' }));
  });

  // ---------------- vidraria móvel: béquer da síntese e Erlenmeyer ----------------
  const bq = bequer(dados.bancada3d.bequer_100mL);
  bq.grupo.position.copy(POSICOES.bq.mesa);
  f.adicionarPeca({ grupo: bq.grupo, alvos: { bequer: bq.grupo } });
  const rBq = dados.bancada3d.bequer_100mL;
  const areaBq = Math.PI * (mm(rBq.diametro_mm) / 2 - mm(rBq.parede_min_mm)) ** 2;
  const utilBq = mm(rBq.altura_max_mm) - mm(rBq.parede_min_mm) * 1.5 - 0.4;
  const mLCheioBq = areaBq * utilBq;
  novoRotulo('bequer', bq.grupo, [0, 9.2, 0]);
  const er = erlenmeyer({ volume_mL: 250 });
  er.grupo.position.copy(POSICOES.erl.mesa);
  f.adicionarPeca(er as never);
  er.setNivel(0);
  novoRotulo('erlenmeyer', er.grupo, [0, 17, 0]);

  // detalhes do béquer: raspas de Al, bolhas de H2 e cristais
  const raspas = Array.from({ length: 7 }, (_, i) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.05, 0.28), metal('#aeb4bb', 0.35));
    const a = (i / 7) * Math.PI * 2;
    m.position.set(Math.cos(a) * 1.2, 0.5 + (i % 2) * 0.06, Math.sin(a) * 1.2);
    m.rotation.y = a * 1.7;
    bq.grupo.add(m);
    return m;
  });
  const bolhas = Array.from({ length: 16 }, (_, i) => {
    const m = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 6), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.85 }));
    m.userData.fase = i / 16;
    m.userData.x = Math.cos(i * 2.4) * 1.5;
    m.userData.z = Math.sin(i * 2.4) * 1.5;
    m.visible = false;
    bq.grupo.add(m);
    return m;
  });
  const NC = 60;
  const cristais = Array.from({ length: NC }, (_, i) => {
    const s = 0.12 + ((i * 7) % 5) * 0.03;
    const m = new THREE.Mesh(new THREE.BoxGeometry(s, s, s), fosco('#f6f6f1', 0.5));
    const r = Math.sqrt((i + 0.5) / NC) * 2.0;
    const a = i * 2.399;
    m.position.set(Math.cos(a) * r, 0.42 + ((i * 13) % 4) * 0.05, Math.sin(a) * r);
    m.rotation.set(i, i * 2, i * 3);
    m.visible = false;
    bq.grupo.add(m);
    return m;
  });
  let pesaNaEstufa = false;
  let ultimoVolErl = -1;
  let bolhasOn = false;
  let nivelBqAtual = 0;

  // pia, caderno, béqueres de resíduo, bombonas
  const pia = new THREE.Group();
  const cuba = new THREE.Mesh(caixaArred(24, 4, 18, 0.8, 0.3), metal('#c9ced5', 0.35));
  const bacia = new THREE.Mesh(new THREE.BoxGeometry(19, 0.4, 13), fosco('#6c737c', 0.4, 0.5));
  bacia.position.y = 4.02;
  const ralo = new THREE.Mesh(new THREE.CircleGeometry(1.1, 20).rotateX(-Math.PI / 2), fosco('#20242a', 0.6));
  ralo.position.y = 4.25;
  const torneiraPia = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(0, 4, -8), new THREE.Vector3(0, 11, -8), new THREE.Vector3(0, 12, -5), new THREE.Vector3(0, 10.5, -3)]), 12, 0.45, 8), metal('#d8dde3', 0.25));
  pia.add(cuba, bacia, ralo, torneiraPia);
  por({ grupo: pia, alvos: { pia } }, 150, 14);
  novoRotulo('pia', pia, [0, 13, 0]);
  setRotulo('pia', 'pia');

  const caderno = new THREE.Group();
  const capa = new THREE.Mesh(caixaArred(15, 1.0, 21, 0.4, 0.15), fosco('#2c4a7a', 0.7));
  const pagina = canvasTex(256, 360, (ctx, w, h) => {
    ctx.fillStyle = '#fbfbf6';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#9db4d6';
    ctx.lineWidth = 2;
    for (let y = 60; y < h - 10; y += 24) { ctx.beginPath(); ctx.moveTo(14, y); ctx.lineTo(w - 14, y); ctx.stroke(); }
    ctx.fillStyle = '#2c4a7a';
    ctx.font = '700 28px sans-serif';
    ctx.fillText('Caderno', 16, 40);
  });
  const folha = new THREE.Mesh(new THREE.PlaneGeometry(13.6, 19.6).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ map: pagina.tex, roughness: 0.9 }));
  folha.position.y = 1.02;
  caderno.add(capa, folha);
  por({ grupo: caderno, alvos: { caderno } }, -30, 16);
  caderno.rotation.y = 0.15;
  novoRotulo('caderno', caderno, [0, 5, 0]);
  setRotulo('caderno', 'caderno de dados');

  const resBq: Record<string, ReturnType<typeof bequer>> = {};
  RESIDUOS.forEach((r, i) => {
    const b = bequer(dados.bancada3d.bequer_100mL);
    b.setNivel(0.55);
    b.setCor(r.cor, 0.6);
    por({ grupo: b.grupo, alvos: { [r.alvo]: b.grupo } }, 30 + i * 10, 17);
    b.grupo.visible = false;
    resBq[r.id] = b;
    novoRotulo(r.alvo, b.grupo, [0, 9.2, 0], 'cima balao');
  });
  const bombonas: Record<string, ReturnType<typeof bombonaResiduo>> = {};
  ([['ácidos/bases aquosos', '#2f7bbf', 122], ['metais pesados', '#c9a227', 140], ['orgânico não halogenado', '#e0702b', 158]] as const).forEach(([tipo, cor, x]) => {
    const b = bombonaResiduo({ tipo, cor });
    por(b, x, -6);
    b.setNivel(0.1);
    bombonas[tipo] = b;
  });

  // ---------------- termômetro: no béquer ou no Erlenmeyer que está na chapa ----------------
  function prenderTermometro(em: THREE.Object3D | null, pos?: [number, number, number], inclina = 0.1) {
    if (!em) {
      f.scene.add(term.grupo);
      term.grupo.rotation.set(0, 0, 0);
      term.grupo.position.copy(REPOUSO_TERM);
      return;
    }
    em.add(term.grupo);
    term.grupo.position.set(...(pos ?? [1, 0.6, 0]));
    term.grupo.rotation.set(0, 0, inclina);
  }

  // ---------------- movimentos com arco ----------------
  const fila = new Map<THREE.Object3D, Promise<void>>();
  function mover(g: THREE.Object3D, destino: THREE.Vector3, alto = 20) {
    const prev = fila.get(g) ?? Promise.resolve();
    const p = prev.then(async () => {
      const de = g.position.clone();
      if (de.distanceTo(destino) < 0.01) return;
      const up = Math.max(de.y, destino.y) + alto;
      await f.tween(D(0.35), (k) => (g.position.y = de.y + (up - de.y) * easeIO(k)));
      await f.tween(D(0.7), (k) => g.position.set(de.x + (destino.x - de.x) * easeIO(k), up, de.z + (destino.z - de.z) * easeIO(k)));
      await f.tween(D(0.4), (k) => (g.position.y = up + (destino.y - up) * easeIO(k)));
    });
    fila.set(g, p);
    return p;
  }
  /** o arco passa por cima da estufa e do funil quando o trajeto atravessa x de 0 a 90 */
  const altoEntre = (x0: number, x1: number) => (Math.min(x0, x1) < 90 && Math.max(x0, x1) > 20 ? 70 : 18);

  let localBq: LocalBq = 'mesa';
  let localErl: LocalErl = 'mesa';
  function atualizarTermometro() {
    const noChapa = localBq === 'chapa' ? 'bq' : localErl === 'chapa' ? 'erl' : null;
    if (noChapa === 'bq') prenderTermometro(bq.grupo, [1.1, 0.5, 0.2]);
    else if (noChapa === 'erl') prenderTermometro(er.grupo, [0.4, 1.6, 0], 0.02);
    else prenderTermometro(null);
  }
  prenderTermometro(null);

  // ---------------- estado vindo da tela ----------------
  // ---------------- foco por objeto: nomes que a tela usa → grupo inteiro na cena ----------------
  const grupoDe: Record<string, THREE.Object3D> = {
    balanca: bal.grupo, bequer: bq.grupo, chapa: chapa.grupo, 'banho-gelo': gelo.grupo, funil: funil.grupo,
    estufa: est.grupo, bureta: bur.grupo, erlenmeyer: er.grupo, caderno, pia,
  };
  for (const [id, fr] of Object.entries(frascos)) grupoDe[`frasco-${id}`] = fr.grupo;
  for (const r of RESIDUOS) grupoDe[r.alvo] = resBq[r.id].grupo;
  for (const [tipo, b] of Object.entries(bombonas)) grupoDe[`residuo-${tipo}`] = b.grupo;
  const objetoFoco = (id: string) => {
    const g = grupoDe[id] ?? f.objetos[id];
    if (!g) return null;
    const chave = 'foco:' + id;
    f.objetos[chave] = g;
    return chave;
  };

  const cena = {
    fabrica: f,
    /** enquadra o objeto (câmera trata a oclusão); devolve quando a câmera chega */
    focarObjeto: (id: string, dur?: number) => {
      const c = objetoFoco(id);
      // objetos pequenos ficam menores no quadro para sobrar lugar à janela de ações ao lado
      const grande = ['balanca', 'estufa', 'bureta', 'funil', 'chapa', 'banho-gelo', 'pia'].includes(id) || id.startsWith('residuo-');
      return c ? f.focarObjeto(c, { dur, margem: (grande ? 1.7 : 2.6) * (container.clientWidth < 700 ? 1.15 : 1) }) : f.focar('geral');
    },
    /** posição da janela de ações ao lado do objeto (px no palco); só depois do foco terminar */
    posicaoJanela: (id: string, janela: { w: number; h: number }) => {
      const c = objetoFoco(id);
      return c ? f.posicaoJanelaAcoes(c, janela) : null;
    },
    /** rótulos: só os desta lista aparecem; os que se sobrepõem recolhem (o ativo vence) */
    rotulosRelevantes: (nomes: string[] | null, ativos: string[]) => {
      filtrarRotulos(nomes);
      f.anticolisaoRotulos(ativos.map((a) => objetoFoco(a)).filter((x): x is string => !!x));
    },
    liberarTransparencias: () => f.liberarTransparencias(),
    ancoraLupaErl: document.createElement('div'),
    ancoraLupaCristal: document.createElement('div'),
    aoTocar: (cb: (a: string) => void) => f.aoTocar(cb),
    destacar: (nome: string | null) => f.destacar(nome),
    focar: (nome: string, dur?: number) => f.focar(nome, dur),
    setRotulo,
    reduzirMovimento: reduz,

    setBalanca(e: { massa: number | null; item: 'vidro' | 'pesa' | null; po?: { f: number; cor: string }; porta: boolean; estavel?: boolean }) {
      bal.setMassa(e.massa);
      bal.setPorta(e.porta);
      bal.setEstavel(e.estavel ?? true);
      vidroR.grupo.visible = e.item === 'vidro';
      if (e.po) vidroR.setPo(e.po.f, e.po.cor);
      pfil.grupo.visible = e.item === 'pesa';
      if (e.item === 'pesa' && pesaNaEstufa) {
        est.retirar();
        bal.grupo.add(pfil.grupo);
        pfil.grupo.position.copy(bal.pratoPos);
        pesaNaEstufa = false;
      }
    },
    setFrasco(id: string, nivel: number) {
      frascos[id]?.setNivel(nivel);
    },

    setBequer(e: { local: LocalBq; volMl: number; cor: string; op: number; bolhas: boolean; raspas: number; cristais: number; T: number; rotulo?: string }) {
      nivelBqAtual = e.volMl / mLCheioBq;
      bq.setNivel(Math.min(0.98, nivelBqAtual));
      bq.setCor(e.cor, e.op);
      bolhasOn = e.bolhas;
      raspas.forEach((m, i) => {
        m.visible = e.raspas > 0.02 && i < Math.ceil(7 * e.raspas);
        m.scale.setScalar(Math.max(0.2, e.raspas));
      });
      cristais.forEach((m, i) => (m.visible = i < Math.round(e.cristais * NC)));
      setRotulo('bequer', `béquer${e.rotulo ? ' · ' + e.rotulo : ''} · T = <b>${e.T.toFixed(0)} °C</b>`);
      if (e.local !== localBq) {
        const x0 = bq.grupo.position.x;
        localBq = e.local;
        const dest = POSICOES.bq[e.local];
        mover(bq.grupo, dest, altoEntre(x0, dest.x));
        atualizarTermometro();
      }
    },
    setErlenmeyer(e: { local: LocalErl; volMl: number; cor: string; op: number; agitando: boolean; T: number; temConteudo: boolean }) {
      if (e.volMl !== ultimoVolErl) {
        er.setVolume_mL(e.volMl);
        ultimoVolErl = e.volMl;
      }
      er.setCor(e.cor, e.op);
      er.setAgitando(e.agitando);
      setRotulo('erlenmeyer', e.temConteudo ? `Erlenmeyer · T = <b>${e.T.toFixed(0)} °C</b> · <b>${e.volMl.toFixed(0)} mL</b>` : 'Erlenmeyer (vazio)');
      if (e.local !== localErl) {
        const x0 = er.grupo.position.x;
        localErl = e.local;
        const dest = POSICOES.erl[e.local];
        mover(er.grupo, dest, altoEntre(x0, dest.x));
        atualizarTermometro();
      }
      // a gota cai até a superfície do líquido (coordenadas do grupo da bureta)
      const yFundo = POSICOES.erl.bureta.y + er.geometria.yFundo;
      bur.setAlturaQueda(e.local === 'bureta' ? yFundo + (e.volMl > 0 ? alturaParaVolume(er.geometria, e.volMl) : 0) : 0);
    },
    setChapa(e: { ligada: boolean; T: number; setC: number; rpm: number }) {
      chapa.setLigada(e.ligada);
      chapa.setTemperatura(e.T);
      chapa.setPotencia(e.setC / (pq.chapa.temperatura_max_C ?? 300));
      chapa.setAgitacao(e.rpm);
    },
    /** cor do líquido do Erlenmeyer sem refazer a geometria (chamado a cada quadro durante a titulação) */
    setCorErlenmeyer(cor: string, op: number) {
      er.setCor(cor, op);
    },
    setProduto(visivel: boolean) {
      frascos.produto.grupo.visible = visivel;
    },
    setTermometro(T: number) {
      term.setTemperatura(T);
    },
    setGelo(f01: number, rotuloGelo: string | null) {
      gelo.setGelo(f01);
      setRotulo('gelo', rotuloGelo);
    },
    setFunil(e: { filtrando: boolean; vacuo: boolean; torta: number; corTorta: string; papel: 'seco' | 'umido'; filtrado: number; corFiltrado: string }) {
      funil.setFiltrando(e.filtrando);
      funil.setVacuo(e.vacuo);
      funil.setPapel(e.papel);
      funil.setSolido(e.torta, e.corTorta);
      funil.setFiltrado(e.filtrado, e.corFiltrado);
    },
    setEstufa(e: { porta: boolean; T: number; ligada: boolean; setC: number; pesaDentro: boolean; conteudo?: { cor: string; nivel: number } }) {
      est.setPorta(e.porta);
      est.setLigada(e.ligada);
      est.setTemperatura(e.ligada ? e.setC : e.T);
      if (e.conteudo) pfil.setConteudo(e.conteudo.cor, e.conteudo.nivel);
      if (e.pesaDentro && !pesaNaEstufa) {
        est.colocar(pfil.grupo, 0);
        pfil.grupo.visible = true;
        pesaNaEstufa = true;
      } else if (!e.pesaDentro && pesaNaEstufa) {
        est.retirar();
        bal.grupo.add(pfil.grupo);
        pfil.grupo.position.copy(bal.pratoPos);
        pfil.grupo.visible = false;
        pesaNaEstufa = false;
      }
      setRotulo('estufa', `estufa · ${e.ligada ? 'ajuste' : 'desligada'} ${e.setC.toFixed(0)} °C · T = <b>${e.T.toFixed(0)} °C</b>`);
    },
    setPorDentro(on: boolean) {
      est.setPorDentro(on);
    },
    setBureta(e: { restantes: number; torneira: number; leitura: boolean }) {
      bur.setVolume(e.restantes);
      bur.setTorneira(e.torneira);
      const gasto = 50 - e.restantes;
      const ob = rotulos.bureta.obj;
      ob.position.y = bur.geometria.yFim + Math.max(0, e.restantes) / bur.geometria.areaPorCm + 1.2;
      ob.center.set(0, 0.5);
      ob.position.x = 1.6;
      setRotulo('bureta', e.leitura ? `V = <b>${gasto.toFixed(2).replace('.', ',')} mL</b>` : null);
    },
    gota() {
      if (!reduz) bur.gota();
    },
    setBombonas(n: Record<string, number>) {
      for (const [t, b] of Object.entries(bombonas)) b.setNivel(n[t] ?? 0.1);
    },
    setResiduo(id: string, visivel: boolean) {
      const r = RESIDUOS.find((x) => x.id === id);
      if (!resBq[id] || !r) return;
      resBq[id].grupo.visible = visivel;
      setRotulo(r.alvo, visivel ? r.nome : null);
    },

    /** Despeja o conteúdo do béquer no Büchner (anima); depois o filtrado volta ao béquer se `devolver`. */
    async filtrar(opc: { volMl: number; corFiltrado: string; devolver: boolean; torta: number; corTorta: string }) {
      const g = bq.grupo;
      const de = g.position.clone();
      const topo = new THREE.Vector3(-12 + 6, 33, -12);
      funil.setVacuo(true);
      funil.setPapel('umido');
      funil.setSolido(opc.torta, opc.corTorta);
      prenderTermometro(null);
      await mover(g, topo, 0);
      await f.tween(D(0.4), (k) => (g.rotation.z = k * 1.15));
      funil.setFiltrando(true);
      const n0 = nivelBqAtual;
      const frac = Math.min(0.9, opc.volMl / 250 / 0.55);
      await f.tween(D(2.2), (k) => {
        bq.setNivel(Math.max(0.01, n0 * (1 - k)));
        funil.setFiltrado(frac * k, opc.corFiltrado);
      });
      funil.setFiltrando(false);
      await f.tween(D(0.4), (k) => (g.rotation.z = (1 - k) * 1.15));
      await mover(g, de, 14);
      atualizarTermometro();
      if (opc.devolver) {
        await f.tween(D(1.2), (k) => {
          bq.setNivel(Math.max(0.01, n0 * k));
          funil.setFiltrado(frac * (1 - k), opc.corFiltrado);
        });
        funil.setVacuo(false);
      }
    },

    setRaioX(on: boolean) {
      est.setPorDentro(on);
      est.setPorta(on);
    },
    mostrarLupa(qual: 'erl' | 'cristal' | null) {
      objLupaErl.visible = qual === 'erl';
      objLupaCristal.visible = qual === 'cristal';
    },
    /** gesto de girar a torneira da bureta (arrastar); devolve a abertura 0–1 */
    aoGirarTorneira(cb: (abertura: number) => void) {
      let a0 = 0;
      let x0 = 0;
      let y0 = 0;
      let atual = 0;
      f.definirGancho({
        down(alvo, e) {
          if (alvo !== 'torneira') return false;
          x0 = e.clientX;
          y0 = e.clientY;
          a0 = atual;
          return true;
        },
        move(e) {
          atual = Math.min(1, Math.max(0, a0 + (e.clientX - x0 - (e.clientY - y0)) / 160));
          cb(atual);
        },
        up(_e, dist) {
          if (dist < 6) f.emitirToque('torneira');
        },
      });
      return (a: number) => (atual = a);
    },
    destruir() {
      f.destruir();
    },
  };

  // ---------------- lupa molecular: painéis HTML presos ao Erlenmeyer e ao funil ----------------
  cena.ancoraLupaErl.className = 'ancora-lupa';
  cena.ancoraLupaCristal.className = 'ancora-lupa';
  const objLupaErl = new CSS2DObject(cena.ancoraLupaErl);
  objLupaErl.position.set(5.4, 9, 0);
  objLupaErl.center.set(0, 0.5);
  objLupaErl.visible = false;
  er.grupo.add(objLupaErl);
  const objLupaCristal = new CSS2DObject(cena.ancoraLupaCristal);
  objLupaCristal.position.set(10, 17, 0);
  objLupaCristal.center.set(0, 0.5);
  objLupaCristal.visible = false;
  funil.grupo.add(objLupaCristal);

  // ---------------- animações contínuas: bolhas de H2 ----------------
  f.aoQuadro((_dt, t) => {
    const nivelY = Math.max(1.2, nivelBqAtual * utilBq);
    for (const m of bolhas) {
      m.visible = bolhasOn;
      if (!bolhasOn) continue;
      const ciclo = reduz ? m.userData.fase : (t * 0.9 + m.userData.fase) % 1;
      m.position.set(m.userData.x * (0.5 + 0.5 * ciclo), 0.6 + ciclo * (nivelY - 0.4), m.userData.z * (0.5 + 0.5 * ciclo));
    }
  });

  // ---------------- câmera ----------------
  const mobile = () => container.clientWidth < 700;
  f.registrarVisao('geral', () => (mobile() ? V([-85, 70, 205], [-85, 24, -4]) : V([0, 140, 330], [0, 44, -8])));
  f.registrarVisao('pesagem', () => (mobile() ? V([-135, 44, 78], [-135, 14, -8]) : V([-130, 36, 66], [-132, 14, -8])));
  f.registrarVisao('frascos', () => (mobile() ? V([-125, 30, 70], [-125, 6, 14]) : V([-125, 26, 66], [-122, 6, 14])));
  f.registrarVisao('chapa', () => (mobile() ? V([-86, 44, 40], [-88, 12, -16]) : V([-82, 34, 38], [-88, 12, -16])));
  f.registrarVisao('reacao', () => (mobile() ? V([-60, 62, 74], [-60, 8, -10]) : V([-58, 44, 76], [-56, 8, -10])));
  f.registrarVisao('gelo', () => V([-46, 26, 28], [-50, 5, -12]));
  f.registrarVisao('funil', () => (mobile() ? V([-4, 38, 44], [0, 12, -12]) : V([-4, 28, 42], [2, 12, -12])));
  f.registrarVisao('estufa', () => (mobile() ? V([40, 44, 66], [40, 28, -12]) : V([40, 38, 66], [40, 28, -12])));
  f.registrarVisao('dentro', () => V([40, 54, 30], [40, 24, -16]));
  f.registrarVisao('bureta', () => (mobile() ? V([88, 52, 150], [88, 44, -14]) : V([96, 50, 124], [88, 42, -14])));
  f.registrarVisao('titulacao', () => (mobile() ? V([90, 40, 70], [88, 14, -14]) : V([92, 34, 46], [88, 12, -14])));
  f.registrarVisao('residuos', () => (mobile() ? V([140, 50, 90], [140, 14, 4]) : V([140, 40, 74], [140, 14, 4])));
  f.registrarVisao('caderno', () => V([-30, 30, 50], [-30, 0, 16]));
  f.iniciarCamera();

  return cena;
}

export type CenaOxalato = ReturnType<typeof criarCenaOxalato>;
