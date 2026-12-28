// ============================================================
// cenaCobre.ts — a BANCADA 3D da bancada I-3 (carboxilatos de cobre(II)).
// Só desenha e anima; quem decide a química é o motor (cobre.svelte.ts).
// A tela (Bancada3DCobre.svelte) lê o estado do motor, monta um "retrato"
// (Snap) e chama cena.aplicar(snap); aqui as peças se movem, esquentam,
// enchem e esvaziam. Peças compartilhadas: balança, frascos, bombonas,
// chapa, erlenmeyer, Büchner, estufa, mufla (medidas em pecas-*.json,
// todas proporção aproximada, sem fonte conferida).
// Unidade: cm. Tampo da bancada em y = 0.
// ============================================================
import * as THREE from 'three';
import { CSS2DObject } from 'three/addons/renderers/CSS2DRenderer.js';
import { criarFabricaDeCena, V, type Peca } from './fabrica';
import { caixaArred, fosco, metal } from './base';
import { balancaAnalitica } from './balanca';
import { frascoReagente, vidroDeRelogio } from './frascoReagente';
import { bombonaResiduo } from './recipienteResiduo';
import { gestoPassos, type GestoDeObjeto } from './bancadaComum';
import { banhoDeGelo, chapaAgitadora } from './chapa';
import { alturaParaVolume, erlenmeyer, raioInterno } from './erlenmeyer';
import { conjuntoBuchner, pissetaEtanol } from './funilBuchner';
import { cadinho, dessecador, estufa, pesaFiltro } from './estufa';
import { mufla, pincaDeCadinho } from './mufla';
import { bequer } from './vidraria';
import { quadroNaParede } from './quadroParede';

export type Local = 'bancada' | 'balanca' | 'estufa' | 'mufla' | 'dessecador';

/** Retrato do estado do motor que a cena precisa (montado na tela). */
export interface Snap {
  balanca: { porta: boolean; g: number | null; estavel: boolean };
  prato: { visivel: boolean; f: number; cor: string };
  citrato: { vol: number; cor: string; op: number };
  reacao: { vol: number; cor: string; op: number; onde: 'chapa' | 'gelo' | 'bancada'; agitando: boolean; precip: number; vazio: boolean };
  chapa: { ligada: boolean; setpoint: number; rpm: number; T: number };
  gelo: number;
  funil: { vacuo: boolean; solido: number; corSolido: string; filtrado: number; corFiltrado: string; molhado: boolean; filtrando: boolean };
  estufa: { porta: boolean; ligada: boolean; T: number };
  mufla: { porta: boolean; ligada: boolean; T: number };
  dessec: { tampaAberta: boolean; produto: boolean };
  item: { tipo: 'agua' | 'cuo'; local: Local; cor: string; nivel: number; brilha: boolean } | null;
  pinca: boolean;
  produto: { po: number; cor: string };
  bequerLavagens: number;
  bequerCuo: number;
  bombonas: { metais: number; organico: number; aquoso: number };
  naohDrops: number; // contador: cada incremento solta uma gota do frasco de NaOH
  porDentro: boolean;
  rotulos: Record<string, string>;
}

const CHAVES_ROTULO = ['balanca', 'citrato', 'reacao', 'chapa', 'estufa', 'mufla', 'funil', 'dessec', 'item', 'produto', 'gelo'] as const;

export function criarCenaCobre(container: HTMLElement, d: { a: any; b: any; c: any; cena: any }) {
  const { a, b, c, cena: dc } = d;
  const f = criarFabricaDeCena(container, { tampo: { largura: dc.tampo.largura_cm, centroX: dc.tampo.centroX_cm, centroZ: -7 } });
  const nomesQuadros: string[] = (dc.quadros ?? []).map((q: any) => q.id);
  const { scene, rotulo, tween } = f;
  const reduz = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const dur = (s: number) => (reduz ? 0.01 : s);
  const fog = scene.fog as THREE.Fog | null;
  if (fog) { fog.near = 700; fog.far = 1800; } // a sala é larga: sem neblina nas peças do fundo
  f.controls.maxDistance = 950;
  f.camera.far = 2500;
  f.camera.updateProjectionMatrix();

  // ---------------- posições (cm): uma ZONA por fase, da esquerda para a direita ----------------
  // 1 reagentes + pesagem + neutralização · 2 reação (chapa, gelo) · 3 filtração e secagem
  // · 4 medição (estufa, mufla, itens) · 5 resíduos (extremo direito). Peças altas atrás,
  // peças baixas na frente e nunca no mesmo x de um aparelho que fica atrás delas.
  const P = {
    balanca: new THREE.Vector3(-112, 0, -6),
    chapa: new THREE.Vector3(-84, 0, -10),
    gelo: new THREE.Vector3(-56, 0, -8),
    estufa: new THREE.Vector3(52, 0, -13),
    mufla: new THREE.Vector3(99, 0, -14),
    dessec: new THREE.Vector3(10, 0, -14),
    buchner: new THREE.Vector3(-30, 0, -8),
    erlCitrato: new THREE.Vector3(-134, 0, 4),
    erlBancada: new THREE.Vector3(-84, 0, 20),
    produto: new THREE.Vector3(-112, 0, 22),
    pesaFiltro: new THREE.Vector3(32, 0, 20),
    cadinho: new THREE.Vector3(88, 0, 20),
    pinca: new THREE.Vector3(66, 0.2, 22),
  };

  // ---------------- balança ----------------
  const bal = balancaAnalitica(a.balanca);
  f.marcar(bal.alvos.display, 'balanca-display');
  f.marcar(bal.alvos.porta, 'balanca-porta');
  f.marcar(bal.alvos.prato, 'balanca-prato');
  f.marcar(bal.alvos.tara, 'balanca-tara');
  f.adicionarPeca({ grupo: bal.grupo, alvos: { balanca: bal.alvos.balanca }, atualizar: bal.atualizar }, P.balanca);
  const pratoMundo = P.balanca.clone().add(bal.pratoPos);
  const vidroBal = vidroDeRelogio(a.vidro_de_relogio);
  vidroBal.grupo.position.copy(pratoMundo).add(new THREE.Vector3(0, 0.02, 0));
  vidroBal.grupo.visible = false;
  scene.add(vidroBal.grupo);

  // ---------------- frascos (vidro + rótulo com pictogramas ilustrativos) ----------------
  const frascos: Record<string, ReturnType<typeof frascoReagente>> = {};
  const xFrasco: Record<string, [number, number]> = { cobre: [-166, -20], citrico: [-157, -20], naoh: [-148, -20], fenolft: [-140, -20], eter: [-5, 20] };
  for (const fr of dc.frascos) {
    const forma = fr.forma as 'sólido' | 'líquido' | 'conta-gotas';
    const dados = forma === 'sólido' ? a.frascos.solido : forma === 'líquido' ? a.frascos.liquido : a.frascos.conta_gotas;
    const peca = frascoReagente({
      formaFrasco: forma, altura_mm: dados.altura_mm, diametro_mm: dados.diametro_mm,
      rotulo: { nome: fr.nome, formula: fr.formula, pictogramas: fr.pictogramas, palavra: fr.palavra }, corConteudo: fr.cor, alvo: `frasco-${fr.id}`,
    });
    const [x, z] = xFrasco[fr.id];
    f.adicionarPeca(peca, [x, 0, z]);
    frascos[fr.id] = peca;
  }
  const piseta = pissetaEtanol();
  f.adicionarPeca(piseta, [-43, 0, 16]);
  rotulo(piseta.grupo, new THREE.Vector3(0, 19.5, 0), 'cima estatico').textContent = 'etanol';

  // ---------------- erlenmeyers (dois, com alvos únicos) ----------------
  const erC = erlenmeyer({ volume_mL: 125 });
  f.adicionarPeca({ grupo: erC.grupo, alvos: { 'erlen-citrato': erC.alvos.erlenmeyer }, atualizar: erC.atualizar, destruir: erC.destruir }, P.erlCitrato);
  const erR = erlenmeyer({ volume_mL: 125 });
  const POS_CHAPA = new THREE.Vector3(P.chapa.x, b.chapa.corpo_cm.altura + 0.7, P.chapa.z - (b.chapa.corpo_cm.profundidade / 2 - b.chapa.placa_diametro_cm / 2 - 1.2));
  const POS_GELO = new THREE.Vector3(P.gelo.x, 0.6, P.gelo.z);
  f.adicionarPeca({ grupo: erR.grupo, alvos: { 'erlen-reacao': erR.alvos.erlenmeyer }, atualizar: erR.atualizar, destruir: erR.destruir }, POS_CHAPA.toArray() as [number, number, number]);
  const rotC = rotulo(erC.grupo, new THREE.Vector3(0, 13.4, 0), 'cima');
  const rotR = rotulo(erR.grupo, new THREE.Vector3(0, 13.4, 0), 'cima');

  // cristais surgindo no erlenmeyer da reação (nuvem de pontos)
  const NC = 160;
  const g = erR.geometria;
  const posCr = new Float32Array(NC * 3);
  const ref: [number, number, number][] = [];
  let sem = 11;
  const rnd = () => ((sem = (sem * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < NC; i++) {
    const h = 0.2 + rnd() * 3.4;
    const r = Math.sqrt(rnd()) * Math.max(0.3, raioInterno(g, h) - 0.3);
    const ang = rnd() * Math.PI * 2;
    ref.push([Math.cos(ang) * r, g.yFundo + 0.1 + h, Math.sin(ang) * r]);
    posCr.set(ref[i], i * 3);
  }
  const geoCr = new THREE.BufferGeometry();
  geoCr.setAttribute('position', new THREE.BufferAttribute(posCr, 3));
  const cristais = new THREE.Points(geoCr, new THREE.PointsMaterial({ color: dc.cores.solido_citrato, size: 0.34, sizeAttenuation: true, transparent: true, opacity: 0.95, depthWrite: false }));
  cristais.renderOrder = 8;
  cristais.visible = false;
  erR.grupo.add(cristais);

  // ---------------- chapa, gelo ----------------
  const chapa = chapaAgitadora(b.chapa);
  f.adicionarPeca(chapa, P.chapa);
  f.raioFixo.add('chapa-temp').add('chapa-agit').add('chapa-liga');
  const gelo = banhoDeGelo(b.banho_de_gelo);
  f.adicionarPeca(gelo, P.gelo);
  gelo.setGelo(0.85);

  // ---------------- funil de Büchner ----------------
  const buch = conjuntoBuchner({ ...c, buchner: c.buchner, kitassato: c.kitassato } as any);
  f.adicionarPeca(buch, P.buchner);
  // papel + sólido que sai do funil e vai ao dessecador
  const papelProd = new THREE.Group();
  papelProd.add(new THREE.Mesh(new THREE.CylinderGeometry(3.4, 3.4, 0.05, 36), fosco('#f7f5ee', 0.9)));
  const montinho = new THREE.Mesh(new THREE.SphereGeometry(2.4, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), fosco(dc.cores.solido_citrato, 0.9));
  montinho.scale.y = 0.3;
  montinho.position.y = 0.03;
  papelProd.add(montinho);

  // ---------------- estufa, mufla, dessecador ----------------
  const est = estufa(c.estufa);
  f.adicionarPeca(est, P.estufa);
  est.setTemperatura(150);
  const muf = mufla(c.mufla);
  f.adicionarPeca(muf, P.mufla);
  muf.setTemperatura(700);
  const des = dessecador(c.dessecador);
  f.adicionarPeca(des, P.dessec);
  const rotEst = rotulo(est.grupo, new THREE.Vector3(0, 66, 18), 'cima');
  const rotMuf = rotulo(muf.grupo, new THREE.Vector3(0, 45, 18), 'cima');
  const rotDes = rotulo(des.grupo, new THREE.Vector3(0, 33, 0), 'cima');

  // ---------------- itens que viajam: pesa-filtro (água) e cadinho (CuO) ----------------
  const pf = pesaFiltro(c.pesa_filtro);
  pf.grupo.position.copy(P.pesaFiltro);
  scene.add(pf.grupo);
  f.marcar(pf.grupo, 'pesafiltro');
  const cad = cadinho(c.cadinho);
  cad.grupo.position.copy(P.cadinho);
  scene.add(cad.grupo);
  f.marcar(cad.grupo, 'cadinho');
  const pin = pincaDeCadinho(c.pinca_cadinho.comprimento_mm);
  pin.grupo.rotation.y = Math.PI / 2;
  pin.grupo.position.copy(P.pinca);
  f.adicionarPeca(pin);
  // o rótulo do item vive num objeto que segue o item ativo (pesa-filtro ou cadinho)
  const rotItem = document.createElement('div');
  rotItem.className = 'rotulo-vivo cima';
  const ancoraItem = new THREE.Object3D();
  pf.grupo.add(ancoraItem);
  const objRotItem = new CSS2DObject(rotItem);
  objRotItem.position.set(0, 4.6, 0);
  objRotItem.center.set(0.5, 1);
  ancoraItem.add(objRotItem);

  // ---------------- produto seco no vidro de relógio (+ lupa) ----------------
  const vidroProd = vidroDeRelogio(a.vidro_de_relogio);
  f.adicionarPeca({ grupo: vidroProd.grupo, alvos: { produto: vidroProd.alvos['vidro-relogio'] } }, P.produto);
  const rotProd = rotulo(vidroProd.grupo, new THREE.Vector3(0, 5.2, 0), 'cima');
  const ancoraLupa = document.createElement('div');
  ancoraLupa.className = 'ancora-lupa';
  const objLupa = new CSS2DObject(ancoraLupa);
  objLupa.position.set(0, 9, 0);
  objLupa.center.set(0.5, 1);
  objLupa.visible = false;
  vidroProd.grupo.add(objLupa);

  // ---------------- béqueres de resíduo, bombonas e pia ----------------
  const bqL = bequer(dc.bequer_50mL);
  f.adicionarPeca({ grupo: bqL.grupo, alvos: { 'res-lavagem': bqL.grupo } }, [126, 0, 14]);
  bqL.setCor('#e8f2f8', 0.3);
  const bqC = bequer(dc.bequer_50mL);
  f.adicionarPeca({ grupo: bqC.grupo, alvos: { 'res-cuo': bqC.grupo } }, [140, 0, 14]);
  bqC.setCor(dc.cores.cuo, 0.95);

  const bombonas = {
    metais: bombonaResiduo({ tipo: 'metais pesados', cor: '#c9a227' }),
    organico: bombonaResiduo({ tipo: 'orgânico não halogenado', cor: '#e0702b' }),
    aquoso: bombonaResiduo({ tipo: 'ácidos/bases aquosos', cor: '#2f7bbf' }),
  };
  f.adicionarPeca(bombonas.metais, [132, 0, -8]);
  f.adicionarPeca(bombonas.organico, [150, 0, -8]);
  f.adicionarPeca(bombonas.aquoso, [168, 0, -8]);

  const pia = new THREE.Group();
  const cuba = new THREE.Mesh(caixaArred(dc.pia.largura_cm, dc.pia.altura_cm, dc.pia.profundidade_cm, 1.5, 0.4), metal('#c3cad1', 0.35));
  const fundoPia = new THREE.Mesh(new THREE.BoxGeometry(dc.pia.largura_cm - 3, 0.2, dc.pia.profundidade_cm - 3), fosco('#8e969f', 0.5));
  fundoPia.position.y = dc.pia.altura_cm + 0.02;
  const ralo = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 1.6, 0.15, 24), fosco('#1c2026', 0.7));
  ralo.position.y = dc.pia.altura_cm + 0.14;
  const torneira = new THREE.Mesh(new THREE.TorusGeometry(2.6, 0.45, 8, 20, Math.PI), metal('#aab2bc', 0.3));
  torneira.position.set(0, dc.pia.altura_cm + 5, -dc.pia.profundidade_cm / 2 + 2);
  const colunaT = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 5, 12), metal('#aab2bc', 0.3));
  colunaT.position.set(-2.6, dc.pia.altura_cm + 2.5, -dc.pia.profundidade_cm / 2 + 2);
  pia.add(cuba, fundoPia, ralo, torneira, colunaT);
  // a cuba é uma caixa cheia pelo "fundo" visual; o topo escuro sugere a cavidade
  f.adicionarPeca({ grupo: pia, alvos: { pia } }, [188, 0, 2]);
  rotulo(pia, new THREE.Vector3(0, 11, 0), 'cima estatico').textContent = 'pia (ralo)';
  const rotBomb = {
    metais: rotulo(bombonas.metais.grupo, new THREE.Vector3(0, 29, 0), 'cima estatico'),
    organico: rotulo(bombonas.organico.grupo, new THREE.Vector3(0, 29, 0), 'cima estatico'),
    aquoso: rotulo(bombonas.aquoso.grupo, new THREE.Vector3(0, 29, 0), 'cima estatico'),
  };
  rotBomb.metais.textContent = 'metais pesados';
  rotBomb.organico.textContent = 'orgânicos';
  rotBomb.aquoso.textContent = 'aquosos';

  // rótulos vivos dos aparelhos
  const R: Record<string, HTMLElement> = {
    citrato: rotC, reacao: rotR, estufa: rotEst, mufla: rotMuf, dessec: rotDes, item: rotItem, produto: rotProd,
    funil: rotulo(buch.grupo, new THREE.Vector3(0, 28, 0), 'cima'),
    chapa: rotulo(chapa.grupo, new THREE.Vector3(0, 9.6, 14), 'cima'),
    balanca: rotulo(bal.grupo, new THREE.Vector3(0, 34, 0), 'cima'),
    gelo: rotulo(gelo.grupo, new THREE.Vector3(0, 11.5, 0), 'cima'),
  };

  // ---------------- quadros nas paredes (antigas lousas) ----------------
  const XQ = [-126, -40, 46, 132];
  (dc.quadros ?? []).forEach((q: any, k: number) => {
    f.adicionarPeca(quadroNaParede({ titulo: q.titulo, texto: q.curto, largura: 72, altura: 46, posicao: [XQ[k], 94], alvo: q.id, tipo: k % 2 ? 'branco' : 'negro' }));
  });

  // ---------------- câmera ----------------
  // O foco em cada objeto é feito por f.focarObjeto (enquadra o objeto e trata oclusão);
  // as visões abaixo servem só para a visão geral, o "por dentro" dos fornos e a lupa.
  const mobile = () => container.clientWidth < 700;
  f.registrarVisao('geral', () => (mobile() ? V([14, 300, 640], [14, 24, -8]) : V([14, 125, 350], [14, 40, -8])));
  const vm = (pos: [number, number, number], alvo: [number, number, number]) => {
    const k = mobile() ? 1.7 : 1;
    return V([alvo[0] + (pos[0] - alvo[0]) * k, alvo[1] + (pos[1] - alvo[1]) * k, alvo[2] + (pos[2] - alvo[2]) * k], alvo);
  };
  f.registrarVisao('estufa-dentro', () => vm([P.estufa.x, 66, 74], [P.estufa.x, 24, -14]));
  f.registrarVisao('mufla-dentro', () => vm([P.mufla.x - 3, 52, 44], [P.mufla.x - 3, 8, -14]));
  f.registrarVisao('lupa', () => vm([P.produto.x + 3, 10, P.produto.z + 14], [P.produto.x, 3, P.produto.z]));
  f.registrarVisao('quadros', () => vm([14, 70, 150], [14, 70, -40]));
  f.iniciarCamera();

  // ---------------- movimentos (uma fila: uma coisa de cada vez) ----------------
  let fila: Promise<void> = Promise.resolve();
  const enfileirar = (fn: () => Promise<void> | void) => (fila = fila.then(fn).catch(() => {}));
  async function voar(obj: THREE.Object3D, para: THREE.Vector3, alto = 34, s = 1) {
    const de = obj.position.clone();
    const topo = Math.max(de.y, para.y, alto);
    await tween(dur(0.35 * s), (k) => obj.position.set(de.x, de.y + (topo - de.y) * k, de.z));
    await tween(dur(0.55 * s), (k) => obj.position.set(de.x + (para.x - de.x) * k, topo, de.z + (para.z - de.z) * k));
    await tween(dur(0.35 * s), (k) => obj.position.set(para.x, topo + (para.y - topo) * k, para.z));
  }

  // ---- reação (erlenmeyer): chapa ↔ gelo ↔ bancada, e o despejo no funil ----
  let ondeReacao: 'chapa' | 'gelo' | 'bancada' = 'chapa';
  let ocupadoReacao = false;
  let pendenteDespejo = false;
  const posReacao = (o: 'chapa' | 'gelo' | 'bancada') => (o === 'chapa' ? POS_CHAPA : o === 'gelo' ? POS_GELO : P.erlBancada);
  const mouth = new THREE.Vector3(P.buchner.x, 0, P.buchner.z);
  async function despejarAnim() {
    ocupadoReacao = true;
    const topoFunil = 27.5;
    const acima = new THREE.Vector3(mouth.x - 11.8, topoFunil + 4.2, mouth.z);
    await voar(erR.grupo, new THREE.Vector3(acima.x, acima.y, acima.z), 46);
    await tween(dur(0.5), (k) => (erR.grupo.rotation.z = -1.9 * k));
    buch.setFiltrando(true);
    for (let i = 0; i <= 8; i++) {
      erR.setVolume_mL(Math.max(0, (1 - i / 8) * Math.max(1, ultimoVolR)));
      await tween(dur(0.18), () => {});
    }
    await tween(dur(0.4), (k) => (erR.grupo.rotation.z = -1.9 * (1 - k)));
    erR.setVolume_mL(0);
    await voar(erR.grupo, posReacao(ondeReacao), 46);
    ocupadoReacao = false;
    pendenteDespejo = false;
  }
  async function moverReacao(para: 'chapa' | 'gelo' | 'bancada') {
    ocupadoReacao = true;
    await voar(erR.grupo, posReacao(para), 40);
    ocupadoReacao = false;
  }

  // ---- itens (pesa-filtro / cadinho) ----
  type ItemObj = { grupo: THREE.Group; resto: THREE.Vector3; local: Local };
  const itens: Record<'agua' | 'cuo', ItemObj> = {
    agua: { grupo: pf.grupo, resto: P.pesaFiltro, local: 'bancada' },
    cuo: { grupo: cad.grupo, resto: P.cadinho, local: 'bancada' },
  };
  const bocas: Record<'estufa' | 'mufla' | 'dessecador', THREE.Vector3> = {
    estufa: new THREE.Vector3(P.estufa.x, 17, P.estufa.z + 20),
    mufla: new THREE.Vector3(P.mufla.x - 1.5, 9, P.mufla.z + 20),
    dessecador: new THREE.Vector3(P.dessec.x, 34, P.dessec.z),
  };
  const destinoMundo = (l: Local, o: ItemObj) => (l === 'balanca' ? pratoMundo.clone().add(new THREE.Vector3(0, 0.12, 0)) : l === 'bancada' ? o.resto.clone() : bocas[l].clone());
  const retirarDe = (l: Local) => (l === 'estufa' ? est.retirar() : l === 'mufla' ? muf.retirar() : l === 'dessecador' ? des.retirar() : null);
  async function levarItem(o: ItemObj, para: Local) {
    if (o.local === para) return;
    const de = o.local;
    retirarDe(de);
    const mundo = o.grupo.getWorldPosition(new THREE.Vector3());
    scene.add(o.grupo); // sai do aparelho (se estava dentro) mantendo o lugar
    o.grupo.position.copy(de === 'estufa' || de === 'mufla' || de === 'dessecador' ? bocas[de] : mundo);
    o.local = para;
    const alvo = destinoMundo(para, o);
    await voar(o.grupo, alvo, 38, 0.8);
    if (para === 'estufa') est.colocar(o.grupo, 0);
    else if (para === 'mufla') muf.colocar(o.grupo);
    else if (para === 'dessecador') des.colocar(o.grupo);
  }
  function posicionarItemSemAnim(o: ItemObj, l: Local) {
    retirarDe(o.local);
    scene.add(o.grupo);
    o.local = l;
    o.grupo.position.copy(destinoMundo(l, o));
    if (l === 'estufa') est.colocar(o.grupo, 0);
    else if (l === 'mufla') muf.colocar(o.grupo);
    else if (l === 'dessecador') des.colocar(o.grupo);
  }

  // ---- gota de NaOH ----
  const gotaMat = new THREE.MeshPhysicalMaterial({ color: '#eaf2ff', transparent: true, opacity: 0.85, roughness: 0.05 });
  const gotaMesh = new THREE.Mesh(new THREE.SphereGeometry(0.28, 12, 8), gotaMat);
  gotaMesh.visible = false;
  scene.add(gotaMesh);
  async function soltarGotas() {
    const de = frascos.naoh.grupo.position.clone().add(new THREE.Vector3(0, 13, 0));
    const ate = P.erlCitrato.clone().add(new THREE.Vector3(0, 9, 0));
    gotaMesh.visible = true;
    for (let i = 0; i < 2; i++) {
      await tween(dur(0.35), (k) => gotaMesh.position.set(de.x + (ate.x - de.x) * Math.min(1, k * 1.2), de.y + (ate.y + 4 - de.y) * k - 5 * Math.sin(k * Math.PI), de.z + (ate.z - de.z) * Math.min(1, k * 1.2)));
    }
    gotaMesh.visible = false;
  }

  // ---------------- arraste dos resíduos até a bombona ----------------
  const arrastaveis = new Map<string, { id: string; cor: string }>();
  let alvoArraste: { id: string; cor: string } | null = null;
  let aoSoltar: (id: string, sobre: string | null) => void = () => {};
  const fantasma = bequer(dc.bequer_50mL);
  fantasma.setNivel(0.6);
  fantasma.grupo.visible = false;
  fantasma.grupo.scale.setScalar(1.25);
  scene.add(fantasma.grupo);
  const plano = new THREE.Plane(new THREE.Vector3(0, 1, 0), -14);
  const raio = new THREE.Raycaster();
  const ponto = new THREE.Vector3();
  function noPlano(ev: PointerEvent) {
    const cv = f.container.querySelector('canvas') as HTMLCanvasElement;
    const r = cv.getBoundingClientRect();
    raio.setFromCamera(new THREE.Vector2(((ev.clientX - r.left) / r.width) * 2 - 1, -((ev.clientY - r.top) / r.height) * 2 + 1), f.camera);
    return raio.ray.intersectPlane(plano, ponto) ? ponto : null;
  }
  let aoArrastarControle: (alvo: string, passos: number) => void = () => {};
  const controles: Record<string, GestoDeObjeto> = Object.fromEntries(['chapa-temp', 'estufa-display', 'mufla-display'].map((n) => [n, gestoPassos((p) => aoArrastarControle(n, p))]));
  let controle: string | null = null;
  f.definirGancho({
    down(alvo, ev) {
      controle = alvo && controles[alvo] ? alvo : null;
      if (controle) {
        controles[controle].down(ev);
        return true;
      }
      const x = alvo ? arrastaveis.get(alvo) : undefined;
      if (!x) return false;
      alvoArraste = x;
      fantasma.setCor(x.cor, 0.85);
      return true;
    },
    move(ev) {
      if (controle) return controles[controle].move(ev);
      const p = noPlano(ev);
      if (!p || !alvoArraste) return;
      fantasma.grupo.visible = true;
      fantasma.grupo.position.set(p.x, 14, p.z);
    },
    up(ev, dist) {
      if (controle) {
        if (dist >= 6) f.emitirToque(controle);
        controle = null;
        return;
      }
      fantasma.grupo.visible = false;
      const x = alvoArraste;
      alvoArraste = null;
      if (!x || dist < 6) return;
      aoSoltar(x.id, f.acharAlvo(ev));
    },
  });

  // ---------------- aplicar o retrato do motor ----------------
  const memo = new Map<string, string>();
  const mudou = (chave: string, valor: unknown) => {
    const s = JSON.stringify(valor);
    if (memo.get(chave) === s) return false;
    memo.set(chave, s);
    return true;
  };
  const cor = (hex: string) => new THREE.Color(hex);
  let ultimoVolR = 0;
  let ultimoNaoh = 0;
  let primeiro = true;
  let anteriorVazio = false;
  const lerp = (x: string, y: string, k: number) => '#' + cor(x).lerp(cor(y), k).getHexString();

  function aplicar(s: Snap) {
    // balança e o que está no prato
    bal.setPorta(s.balanca.porta);
    bal.setEstavel(s.balanca.estavel);
    bal.setMassa(s.balanca.g);
    if (mudou('prato', s.prato)) {
      vidroBal.grupo.visible = s.prato.visivel;
      vidroBal.setPo(s.prato.f, s.prato.cor);
    }
    // erlenmeyer do citrato
    if (mudou('citrato', s.citrato)) {
      erC.setVolume_mL(s.citrato.vol);
      erC.setCor(s.citrato.cor, s.citrato.op);
    }
    // gota de NaOH
    if (s.naohDrops !== ultimoNaoh) {
      if (!primeiro && s.naohDrops > ultimoNaoh) enfileirar(() => soltarGotas());
      ultimoNaoh = s.naohDrops;
    }
    // erlenmeyer da reação
    const despejou = s.reacao.vazio && !anteriorVazio && !primeiro;
    anteriorVazio = s.reacao.vazio;
    if (despejou) pendenteDespejo = true;
    if (!ocupadoReacao && !pendenteDespejo) {
      if (mudou('reacao', [s.reacao.vol, s.reacao.cor, s.reacao.op, s.reacao.precip])) {
        ultimoVolR = s.reacao.vol;
        erR.setVolume_mL(s.reacao.vol);
        erR.setCor(lerp(s.reacao.cor, dc.cores.solido_citrato, 0.45 * s.reacao.precip), Math.min(0.85, s.reacao.op + 0.25 * s.reacao.precip));
        const n = Math.round(NC * s.reacao.precip);
        cristais.visible = n > 0 && s.reacao.vol > 8;
        geoCr.setDrawRange(0, n);
      }
    }
    if (s.reacao.vol > 0) ultimoVolR = s.reacao.vol;
    erR.setAgitando(s.reacao.agitando && s.reacao.onde === 'chapa');
    if (despejou) {
      ondeReacao = s.reacao.onde;
      enfileirar(() => despejarAnim());
    } else if (s.reacao.onde !== ondeReacao) {
      const para = s.reacao.onde;
      ondeReacao = para;
      enfileirar(() => moverReacao(para));
    }
    // chapa e gelo
    chapa.setLigada(s.chapa.ligada);
    chapa.setTemperatura(s.chapa.ligada ? s.chapa.setpoint : s.chapa.T);
    chapa.setAgitacao(s.chapa.ligada ? s.chapa.rpm : 0);
    chapa.setPotencia(s.chapa.ligada ? (s.chapa.setpoint - 30) / 270 : 0);
    gelo.setGelo(s.gelo);
    // funil
    buch.setVacuo(s.funil.vacuo);
    buch.setFiltrando(s.funil.filtrando);
    if (mudou('funil', [s.funil.solido, s.funil.corSolido, s.funil.filtrado, s.funil.corFiltrado, s.funil.molhado])) {
      buch.setSolido(s.funil.solido, s.funil.corSolido);
      buch.setFiltrado(s.funil.filtrado, s.funil.corFiltrado);
      buch.setPapel(s.funil.molhado ? 'umido' : 'seco');
    }
    // fornos e dessecador
    est.setPorta(s.estufa.porta);
    est.setLigada(s.estufa.ligada);
    est.setTemperatura(Math.round(s.estufa.T));
    muf.setPorta(s.mufla.porta);
    muf.setLigada(s.mufla.ligada);
    muf.setTemperatura(Math.round(s.mufla.T));
    des.setTampa(s.dessec.tampaAberta);
    if (mudou('papelProd', s.dessec.produto)) {
      if (s.dessec.produto) des.colocar(papelProd);
      else if (papelProd.parent) papelProd.removeFromParent();
    }
    // item ativo
    if (mudou('item', s.item)) {
      const it = s.item;
      for (const k of ['agua', 'cuo'] as const) {
        const o = itens[k];
        if (!it || it.tipo !== k) {
          if (o.local !== 'bancada') posicionarItemSemAnim(o, 'bancada');
        }
      }
      if (it) {
        const o = itens[it.tipo];
        (it.tipo === 'agua' ? pf : cad).setConteudo(it.cor, it.nivel);
        cad.setQuente(it.tipo === 'cuo' && it.brilha);
        ancoraItem.removeFromParent();
        o.grupo.add(ancoraItem);
        if (primeiro || o.local === it.local) posicionarItemSemAnim(o, it.local);
        else {
          const alvo = it.local;
          enfileirar(() => levarItem(o, alvo));
        }
      }
    }
    // pinça
    if (mudou('pinca', s.pinca)) {
      enfileirar(() => tween(dur(0.3), () => {}).then(() => {
        if (s.pinca) {
          const it = s.item ? itens[s.item.tipo] : null;
          const ref2 = it ? it.grupo.getWorldPosition(new THREE.Vector3()) : P.cadinho;
          pin.grupo.position.set(ref2.x - 4, ref2.y + 3.5, ref2.z + 10);
          pin.grupo.rotation.set(0.5, 0, 0);
        } else {
          pin.grupo.position.copy(P.pinca);
          pin.grupo.rotation.set(0, Math.PI / 2, 0);
        }
      }));
    }
    // produto seco, béqueres e bombonas
    if (mudou('produto', s.produto)) vidroProd.setPo(s.produto.po, s.produto.cor);
    bqL.setNivel(s.bequerLavagens);
    bqL.grupo.visible = true;
    bqC.setNivel(s.bequerCuo);
    bombonas.metais.setNivel(s.bombonas.metais);
    bombonas.organico.setNivel(s.bombonas.organico);
    bombonas.aquoso.setNivel(s.bombonas.aquoso);
    // por dentro
    est.setPorDentro(s.porDentro);
    muf.setPorDentro(s.porDentro);
    // rótulos vivos
    for (const k of CHAVES_ROTULO) {
      const el = R[k];
      if (!el) continue;
      const t = s.rotulos[k] ?? '';
      if (el.innerHTML !== t) el.innerHTML = t;
      el.classList.toggle('vazio', !t); // o CSS2DRenderer mexe no display; por isso a classe
    }
    primeiro = false;
  }

  // cena já nasce sem rótulos de apoio
  Object.values(R).forEach((el) => el.classList.add('vazio'));

  // ---------------- apelidos de foco: a peça INTEIRA de cada objeto da lista da tela ----------------
  // (f.objetos só guarda o mesh tocável; para enquadrar e para a anticolisão de rótulos
  // precisamos do grupo que contém o rótulo). Não são tocáveis, só nomes de foco.
  const grupos: Record<string, THREE.Object3D> = {
    balanca: bal.grupo, chapa: chapa.grupo, 'erlen-citrato': erC.grupo, 'erlen-reacao': erR.grupo, gelo: gelo.grupo, funil: buch.grupo,
    kitassato: buch.alvos.kitassato ?? buch.grupo, dessecador: des.grupo, estufa: est.grupo, mufla: muf.grupo, produto: vidroProd.grupo, piseta: piseta.grupo,
    'b-metais': bombonas.metais.grupo, 'b-organico': bombonas.organico.grupo, 'b-aquoso': bombonas.aquoso.grupo, pia,
  };
  for (const [id, fr] of Object.entries(frascos)) grupos['frasco-' + id] = fr.grupo;
  for (const [k, o] of Object.entries(grupos)) f.objetos['foco:' + k] = o;
  /** nome de foco da peça inteira (ou o próprio nome, se não houver apelido) */
  const nome = (id: string) => (f.objetos['foco:' + id] ? 'foco:' + id : id);

  return {
    f,
    aplicar,
    ancoraLupa,
    aoTocar: (cb: (a: string) => void) => f.aoTocar(cb),
    destacar: (n: string | null) => f.destacar(n),
    focar: (n: string, t?: number) => f.focar(n, t),
    focarObjeto: (n: string, margem = 1.25) => f.focarObjeto(n, { margem }),
    anticolisaoRotulos: (n: string[]) => f.anticolisaoRotulos(n),
    liberarTransparencias: () => f.liberarTransparencias(),
    retanguloDeTela: (n: string) => (f.objetos[n] ? f.retanguloDeTela(f.objetos[n]) : null),
    existe: (n: string) => !!f.objetos[n],
    nome,
    /** desloca o objeto enquadrado na tela (fx = fração da largura para a esquerda, fy = fração da altura para cima): abre espaço para a janela de ações */
    deslocar(fx: number, fy: number) {
      f.camera.updateMatrixWorld();
      const up = new THREE.Vector3().setFromMatrixColumn(f.camera.matrixWorld, 1);
      const dir = new THREE.Vector3().setFromMatrixColumn(f.camera.matrixWorld, 0);
      const d = f.camera.position.distanceTo(f.controls.target);
      const H = 2 * d * Math.tan((f.camera.fov * Math.PI) / 360);
      const mov = dir.multiplyScalar(fx * H * f.camera.aspect).addScaledVector(up, -fy * H);
      return f.irPara({ pos: f.camera.position.clone().add(mov), alvo: f.controls.target.clone().add(mov) }, 0.4);
    },
    nomesQuadros,
    mostrarLupa(on: boolean) { objLupa.visible = on; },
    /** alvos que o aluno pode arrastar até uma bombona (id do resíduo + cor do conteúdo) */
    definirArrastaveis(m: Record<string, { id: string; cor: string }>) {
      arrastaveis.clear();
      for (const [k, v] of Object.entries(m)) arrastaveis.set(k, v);
    },
    /** arrastar o botão da chapa ou o visor dos fornos: passos inteiros (+ para a direita) */
    aoArrastarControle(cb: (alvo: string, passos: number) => void) { aoArrastarControle = cb; },
    aoSoltar(cb: (id: string, sobre: string | null) => void) { aoSoltar = cb; },
    destruir() { f.destruir(); },
  };
}

export type CenaCobre = ReturnType<typeof criarCenaCobre>;
export type { Peca };
