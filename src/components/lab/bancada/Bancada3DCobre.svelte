<script lang="ts">
  // ============================================================
  // Bancada3DCobre.svelte — a bancada 3D dos carboxilatos de cobre(II).
  // Liga o MOTOR (src/lab/motor/cobre.svelte.ts) à CENA (cenaCobre.ts):
  // o aluno toca num objeto e a barra de ações mostra o que dá para fazer
  // com ele. Tudo também funciona pela lista de objetos (teclado e leitor
  // de tela). Este arquivo só é baixado quando o aluno entra na bancada 3D.
  // ============================================================
  import { mount, onMount, tick, unmount } from 'svelte';
  import dados from '../../../data/lab/carboxilatos-cobre-bancada.json';
  import pa from '../../../data/lab/pecas-balanca-frascos.json';
  import pb from '../../../data/lab/pecas-chapa-bureta.json';
  import pc from '../../../data/lab/pecas-filtracao-estufa.json';
  import { criarCenaCobre, type CenaCobre, type Snap } from '../../../lab/cena/cenaCobre';
  import { FICHAS_OBRIGATORIAS, M_ACIDO_g, M_COBRE_g, ORDEM_SINTESE, SIM, TEMPO_AQUECER_MIN, V_NAOH_mL, type BancadaCobre, type LugarResiduo } from '../../../lab/motor/cobre.svelte';
  import { fracaoAguaPrevista, fracaoCuPrevista } from '../../../lab/modelos/cobre-carboxilato';
  import { escolherLadoJanela, type Ret } from '../../../lab/cena/ux3d';
  import Regua from '../../visuais/Regua.svelte';
  import LupaCobre from './LupaCobre.svelte';
  import QuadroAmpliado from './QuadroAmpliado.svelte';
  import ReprodutorDemonstracao from './ReprodutorDemonstracao.svelte';

  let { b }: { b: BancadaCobre } = $props();

  const COR = dados.cena3d.cores;
  const fmt = (x: number, c: number) => x.toFixed(c).replace('.', ',').replace('-', '−');

  let palco: HTMLDivElement;
  let cena = $state<CenaCobre | null>(null);
  let erro = $state('');
  let sel = $state<string | null>(null);
  let raioX = $state(false);
  let lupa = $state(false);
  let carregando = $state<string | null>(null); // resíduo que o aluno está levando à bombona
  let previsao = $state(10);
  let janela = $state<{ left: number; top: number; maxH: number | null } | null>(null);
  let elJanela: HTMLDivElement | undefined = $state();
  let movendo = false;
  let quadroAberto = $state(false);
  let quadroId = $state('quadro-1');
  const QUADROS = dados.quadros.itens;
  const quadroAtual = $derived(QUADROS.find((q) => q.id === quadroId) ?? QUADROS[0]);
  let demoObj = $state<string | null>(null);
  let repro: ReprodutorDemonstracao | undefined = $state();

  // ---------- normalização dos alvos tocados ----------
  function normalizar(a: string): string {
    if (/^(balanca|chapa|estufa|mufla|dessecador)(-|$)/.test(a)) return a.split('-')[0];
    if (a === 'buchner' || a === 'vacuo') return 'funil';
    if (a === 'banho-gelo') return 'gelo';
    if (a.startsWith('quadro-')) return a;
    if (a.startsWith('residuo-')) return a.includes('metais') ? 'b-metais' : a.includes('aquosos') || a.includes('ácidos') ? 'b-aquoso' : 'b-organico';
    return a;
  }
  const ALVO_DO_ID: Record<string, string> = {
    'b-metais': 'residuo-metais pesados', 'b-organico': 'residuo-orgânico não halogenado', 'b-aquoso': 'residuo-ácidos/bases aquosos', gelo: 'banho-gelo', funil: 'buchner',
  };
  const LUGAR: Record<string, LugarResiduo> = { 'b-metais': 'metais', 'b-organico': 'organico', 'b-aquoso': 'aquoso', pia: 'pia' };

  // ---------- rótulos vivos: só os relevantes à etapa, ao objeto aberto e ao passo da demonstração ----------
  const REL_OBJ: Record<string, string[]> = {
    balanca: ['balanca'], 'frasco-cobre': ['balanca'], 'frasco-citrico': ['balanca'], 'frasco-naoh': ['citrato'], 'frasco-fenolft': ['citrato'],
    'erlen-citrato': ['citrato'], 'erlen-reacao': ['reacao', 'chapa'], chapa: ['chapa', 'reacao'], gelo: ['gelo', 'reacao'], funil: ['funil'], kitassato: ['funil'], piseta: ['funil'], 'frasco-eter': ['funil'],
    dessecador: ['dessec', 'item'], estufa: ['estufa', 'item'], mufla: ['mufla', 'item'], pesafiltro: ['item'], cadinho: ['item'], pinca: ['item'], produto: ['produto'],
  };
  const REL_SINTESE: Record<string, string[]> = { titular: ['balanca', 'citrato'], dissolver: ['balanca', 'reacao'], misturar: ['reacao', 'chapa'], resfriar: ['reacao', 'gelo'], filtrar: ['funil'], lavar: ['funil'], secar: ['dessec'] };
  const REL_ETAPA: Record<string, string[]> = { pesar: ['balanca', 'produto'], agua: ['item', 'estufa', 'balanca', 'dessec'], calcinacao: ['item', 'mufla', 'balanca', 'dessec'], formula: ['produto'], rendimento: ['produto'] };
  /** null = bancada livre: todos os rótulos que existirem */
  const relevantes = $derived.by((): Set<string> | null => {
    if (b.modo === 'livre') return null;
    const r = new Set<string>();
    if (!b.concluido) {
      const id = b.atual.id;
      for (const k of id === 'sintese' ? (REL_SINTESE[ORDEM_SINTESE[b.passosFeitos.length]] ?? []) : (REL_ETAPA[id] ?? [])) r.add(k);
    }
    for (const o of [sel, demoObj]) for (const k of (o ? REL_OBJ[o] : null) ?? []) r.add(k);
    return r;
  });

  // ---------- retrato do motor para a cena ----------
  const solidoNoFiltro = $derived(b.funil.despejado && b.dessec.conteudo === 'nada' && !b.produtoSeco);
  const snap = $derived.by((): Snap => {
    const bl = b.balanca;
    const leitura = b.leituraBalanca;
    const it = b.item;
    const prog = b.progressoItem;
    const rosa = b.indicador && b.naoh_mL >= V_NAOH_mL - 1e-6;
    const mist = b.reacao.misturado;
    const volCitrato = b.acidoNoErlen && !mist ? 15 + b.naoh_mL : 0;
    const volReacao = b.cobreNoErlen && !b.reacao.vazio ? 25 + (mist ? 15 + b.naoh_mL : 0) : 0;
    const quente = !!it && it.T > SIM.T_quente_C;
    const nome = it ? (it.tipo === 'agua' ? 'pesa-filtro' : 'cadinho') : '';
    const lav = b.funil.lavagens.length;
    const dest = Object.values(b.destinos);
    const rot: Record<string, string> = {};
    if (bl.conteudo !== 'nada') rot.balanca = `m = <b>${leitura.g === null ? '—' : fmt(leitura.g, 4)} g</b>${leitura.estavel ? '' : ' (oscila)'}`;
    if (volCitrato > 0) rot.citrato = `ácido + NaOH: V = <b>${fmt(b.naoh_mL, 2)} mL</b>`;
    if (b.cobreNoErlen && !b.reacao.vazio) rot.reacao = `T = <b>${fmt(b.reacao.T, 0)} °C</b>${mist ? '' : ' (CuSO₄)'}`;
    if (b.chapa.ligada) rot.chapa = `chapa: <b>${b.chapa.setpoint} °C</b> · ${b.chapa.rpm} rpm`;
    if (b.fornos.estufa.ligada) rot.estufa = `T = <b>${fmt(b.fornos.estufa.T, 0)} °C</b> (alvo ${b.fornos.estufa.set})`;
    if (b.fornos.mufla.ligada) rot.mufla = `T = <b>${fmt(b.fornos.mufla.T, 0)} °C</b> (alvo ${b.fornos.mufla.set})`;
    if (b.funil.despejado) rot.funil = `vácuo ${b.funil.vacuo ? 'ligado' : 'desligado'}${lav ? ` · ${b.funil.lavagens.join(' + ')}` : ''}`;
    if (b.dessec.conteudo === 'produto') rot.dessec = `secando: <b>${fmt(Math.min(b.dessec.min, SIM.tempo_dessecador_secagem_min), 0)} / ${SIM.tempo_dessecador_secagem_min} min</b>`;
    if (it && !it.fim) rot.item = `${nome}: m = <b>${fmt(b.massaDoItem, 4)} g</b> · T = ${fmt(it.T, 0)} °C${quente ? ' <b>(quente!)</b>' : ''}`;
    else if (it) rot.item = `${nome}: m = <b>${fmt(b.massaDoItem, 4)} g</b>`;
    if (b.produtoSeco) rot.produto = `produto seco${b.massaProduto !== null ? `: <b>${fmt(b.massaProduto, 4)} g</b>` : ''}`;
    return {
      balanca: { porta: bl.porta, g: leitura.g, estavel: leitura.estavel },
      prato: {
        visivel: bl.conteudo === 'citrico' || bl.conteudo === 'cobre' || bl.conteudo === 'produto' || bl.conteudo === 'amostra',
        f: bl.massa > 0 ? Math.min(1, 0.15 + (0.6 * bl.massa) / (bl.conteudo === 'cobre' ? 6 : bl.conteudo === 'citrico' ? 2.6 : 1.5)) : 0,
        cor: bl.conteudo === 'cobre' ? '#2e6fd6' : bl.conteudo === 'citrico' ? '#fbfbf8' : COR.solido_citrato,
      },
      citrato: { vol: volCitrato, cor: b.excessoBase ? '#b01562' : rosa ? COR.rosa_fenolftaleina : COR.citrato_incolor, op: rosa ? 0.6 : 0.4 },
      reacao: { vol: volReacao, cor: mist ? COR.mistura : COR.cobre_aquoso, op: 0.55, onde: b.reacao.onde, agitando: b.chapa.rpm > 0, precip: b.precipitado, vazio: b.reacao.vazio },
      chapa: { ligada: b.chapa.ligada, setpoint: b.chapa.setpoint, rpm: b.chapa.rpm, T: 25 },
      gelo: b.reacao.onde === 'gelo' ? 1 : 0.8,
      funil: {
        vacuo: b.funil.vacuo, solido: solidoNoFiltro ? 0.6 : 0, corSolido: COR.solido_citrato,
        filtrado: b.funil.despejado ? Math.min(0.9, 0.5 + 0.08 * lav) : 0, corFiltrado: b.filtradoPrecipitado ? '#a9d9cb' : '#6cc0ee',
        molhado: b.funil.despejado, filtrando: b.funil.vacuo && solidoNoFiltro,
      },
      estufa: { porta: b.fornos.estufa.porta, ligada: b.fornos.estufa.ligada, T: b.fornos.estufa.T },
      mufla: { porta: b.fornos.mufla.porta, ligada: b.fornos.mufla.ligada, T: b.fornos.mufla.T },
      dessec: { tampaAberta: !b.dessec.tampaFechada, produto: b.dessec.conteudo === 'produto' },
      item: it
        ? {
            tipo: it.tipo, local: it.local, nivel: 0.5, brilha: it.T > 400,
            cor: it.tipo === 'agua' ? COR.solido_citrato : '#' + mixHex(COR.solido_citrato, COR.cuo, Math.sqrt(prog)),
          }
        : null,
      pinca: b.pinca,
      produto: { po: b.produtoSeco && bl.conteudo !== 'produto' ? 0.8 : 0, cor: COR.solido_citrato },
      bequerLavagens: lav ? 0.35 : 0,
      bequerCuo: Math.min(0.7, 0.18 * b.pontos.length),
      bombonas: {
        metais: 0.12 * dest.filter((x) => x === 'metais').length,
        organico: 0.12 * dest.filter((x) => x === 'organico').length,
        aquoso: 0.12 * dest.filter((x) => x === 'aquoso').length,
      },
      naohDrops: Math.round(b.naoh_mL * 100),
      porDentro: raioX,
      rotulos: relevantes ? Object.fromEntries(Object.entries(rot).filter(([k]) => relevantes.has(k))) : rot,
    };
  });
  function mixHex(x: string, y: string, k: number) {
    const p = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
    const [a1, a2] = [p(x), p(y)];
    return a1.map((v, i) => Math.round(v + (a2[i] - v) * k).toString(16).padStart(2, '0')).join('');
  }

  onMount(() => {
    try {
      cena = criarCenaCobre(palco, { a: pa, b: pb, c: pc, cena: { ...dados.cena3d, quadros: QUADROS } });
    } catch (e) {
      erro = 'Este aparelho não conseguiu abrir o 3D (WebGL). Tente outro navegador ou aparelho; o procedimento escrito acima continua valendo.';
      return;
    }
    const c = cena;
    c.aoTocar((a) => escolher(normalizar(a)));
    c.aoArrastarControle((alvo, p) => {
      if (alvo === 'chapa-temp') b.ajustarChapa({ setpoint: b.chapa.setpoint + p * 10 });
      else if (alvo === 'estufa-display') b.ajustarForno('estufa', { set: b.fornos.estufa.set + p * 10 });
      else b.ajustarForno('mufla', { set: b.fornos.mufla.set + p * 50 });
    });
    c.aoSoltar((id, sobre) => {
      const n = sobre ? normalizar(sobre) : null;
      if (n && LUGAR[n]) b.descartar(id, LUGAR[n]);
      else b.mensagem = { tipo: 'aviso', texto: 'Solte sobre uma das bombonas (ou a pia, o que seria um erro).' };
    });
    const inst = mount(LupaCobre, { target: c.ancoraLupa, props: propsLupa });
    return () => {
      unmount(inst);
      c.destruir();
    };
  });

  $effect(() => cena?.aplicar(snap));
  $effect(() => cena?.mostrarLupa(lupa));
  // lupa dirigida pelo modelo: a hipótese do aluno e os dados dele
  const propsLupa = $state({ nCu: 2, x: 0, pctCu: null as number | null, pctAgua: null as number | null, confere: false });
  $effect(() => {
    propsLupa.nCu = b.nCu;
    propsLupa.x = b.xAgua;
    propsLupa.pctCu = b.wCuMedida === null ? null : 100 * b.wCuMedida;
    propsLupa.pctAgua = b.fAguaMedida === null ? null : 100 * b.fAguaMedida;
    propsLupa.confere = b.formulaOk;
  });
  // resíduos que podem ser arrastados até a bombona
  $effect(() => {
    if (!cena) return;
    const m: Record<string, { id: string; cor: string }> = {};
    const feito = (id: string) => b.residuos[id] !== undefined && b.destinos[id] !== undefined;
    if (b.residuosDisponiveis.includes('filtrado') && !feito('filtrado')) m.kitassato = { id: 'filtrado', cor: '#6cc0ee' };
    if (b.residuosDisponiveis.includes('lavagem') && !feito('lavagem')) m['res-lavagem'] = { id: 'lavagem', cor: '#e8f2f8' };
    if (b.residuosDisponiveis.includes('cuo') && !feito('cuo')) m['res-cuo'] = { id: 'cuo', cor: COR.cuo };
    cena.definirArrastaveis(m);
  });

  // ---------- o aluno "pergunta" o que fazer: guia do tutorial ----------
  const FICHA_ALVO: Record<string, string> = { cobre: 'frasco-cobre', citrico: 'frasco-citrico', naoh: 'frasco-naoh', fenolft: 'frasco-fenolft', etanol: 'piseta', eter: 'frasco-eter' };
  const guia = $derived.by((): { alvo: string; texto: string } | null => {
    if (b.concluido) return null;
    const id = b.atual.id;
    const P = b.passosFeitos;
    const bl = b.balanca;
    const it = b.item;
    const Tmin = SIM.T_min_estufa_C;
    if (id === 'fichas') {
      const falta = FICHAS_OBRIGATORIAS.find((x) => !b.fichasVistas.includes(x))!;
      return { alvo: FICHA_ALVO[falta], texto: 'Toque neste frasco, abra a ficha e marque "Li a ficha".' };
    }
    if (id === 'estequiometria') return { alvo: 'frasco-naoh', texto: 'Toque no frasco de NaOH e preveja o volume (antes de adicionar).' };
    if (id === 'sintese') {
      if (!P.includes('titular')) {
        if (!b.acidoNoErlen) {
          if (bl.conteudo !== 'citrico') return { alvo: bl.porta ? 'frasco-citrico' : 'balanca', texto: bl.porta ? 'Leve ácido cítrico à balança (frasco de ácido cítrico).' : 'Abra a porta da balança.' };
          return { alvo: 'balanca', texto: `Ajuste ${fmt(M_ACIDO_g, 2)} g, feche a porta e passe ao erlenmeyer do ácido.` };
        }
        if (!b.indicador) return { alvo: 'frasco-fenolft', texto: 'Pingue a fenolftaleína no erlenmeyer do ácido.' };
        return { alvo: 'frasco-naoh', texto: 'Adicione NaOH por partes; perto do volume previsto, vá de gota em gota até o rosa.' };
      }
      if (!P.includes('dissolver')) {
        if (bl.conteudo !== 'cobre') return { alvo: bl.porta ? 'frasco-cobre' : 'balanca', texto: bl.porta ? 'Leve sulfato de cobre à balança.' : 'Abra a porta da balança.' };
        return { alvo: 'balanca', texto: `Ajuste ${fmt(M_COBRE_g, 2)} g, feche a porta e passe ao erlenmeyer da reação (na chapa).` };
      }
      if (!P.includes('misturar')) {
        if (!b.reacao.misturado) return { alvo: 'erlen-citrato', texto: 'Despeje o citrato sobre a solução de cobre.' };
        return { alvo: 'chapa', texto: `Ligue a chapa a ~60 °C com agitação e aguarde ≥ ${TEMPO_AQUECER_MIN} min acima de ${SIM.T_agitacao_min_C} °C.` };
      }
      if (!P.includes('resfriar')) {
        if (b.chapa.ligada) return { alvo: 'chapa', texto: 'Desligue a chapa (o éter vem depois).' };
        return b.reacao.onde !== 'gelo' ? { alvo: 'erlen-reacao', texto: 'Leve o erlenmeyer ao banho de gelo.' } : { alvo: 'banho-gelo', texto: `Aguarde até T ≤ ${SIM.T_resfriado_max_C} °C e os cristais aparecerem.` };
      }
      if (!P.includes('filtrar')) return !b.funil.vacuo ? { alvo: 'buchner', texto: 'Ligue o vácuo do funil de Büchner.' } : { alvo: 'erlen-reacao', texto: 'Verta a suspensão no funil.' };
      if (!P.includes('lavar')) {
        if (!b.enxaguou) return { alvo: 'erlen-reacao', texto: 'Enxágue o erlenmeyer com o filtrado (cristais nas paredes).' };
        if (!b.funil.lavagens.includes('etanol')) return { alvo: 'piseta', texto: 'Lave o sólido com etanol.' };
        return b.chapa.ligada ? { alvo: 'chapa', texto: 'Desligue a chapa antes de abrir o éter.' } : { alvo: 'frasco-eter', texto: 'Lave com éter (longe de chama).' };
      }
      if (b.dessec.conteudo !== 'produto') return { alvo: 'buchner', texto: 'Passe o sólido do filtro ao dessecador.' };
      return { alvo: 'dessecador', texto: 'Feche o dessecador e aguarde 60 min.' };
    }
    if (id === 'pesar') return { alvo: 'balanca', texto: 'Feche a porta e pese o produto seco.' };
    const amostra = (tipo: 'agua' | 'cuo', itemAlvo: string, forno: 'estufa' | 'mufla') => {
      const F = b.fornos[forno];
      const TminF = tipo === 'agua' ? Tmin : SIM.T_min_mufla_C;
      if (!it || it.fim || it.tipo !== tipo) return { alvo: 'balanca', texto: bl.conteudo === 'amostra' ? 'Ajuste a massa (≈ 0,8 g para a água; 0,4 a 0,7 g para o CuO), feche a porta e confirme.' : 'Pegue uma amostra do produto seco para pesar.' };
      if (!F.ligada || F.T < TminF) return { alvo: forno, texto: `Ligue o forno e aguarde chegar a ≥ ${TminF} °C.` };
      const precisaPinca = !b.pinca && (it.local === 'estufa' || it.local === 'mufla' || it.aquecidos === 0);
      if (it.local === 'balanca') return it.aquecidos > 0 ? { alvo: 'balanca', texto: 'Feche a porta e leia a massa para registrar o ciclo.' } : { alvo: precisaPinca ? 'pinca' : itemAlvo, texto: precisaPinca ? 'Pegue a pinça de cadinho.' : `Leve o item ao forno (${forno}).` };
      if (it.local === forno) return it.aquecidos === 0 ? { alvo: forno, texto: 'Feche a porta e rode o ciclo de 2 h.' } : { alvo: itemAlvo, texto: 'Tire com a pinça e leve ao dessecador.' };
      if (it.local === 'dessecador') return it.T > SIM.T_quente_C ? { alvo: 'dessecador', texto: 'Aguarde esfriar (tampa fechada).' } : { alvo: itemAlvo, texto: 'Frio: leve à balança e leia.' };
      return { alvo: itemAlvo, texto: 'Leve o item ao forno.' };
    };
    if (id === 'agua') return amostra('agua', 'pesafiltro', 'estufa');
    if (id === 'calcinacao') return amostra('cuo', 'cadinho', 'mufla');
    if (id === 'formula' || id === 'rendimento') return { alvo: 'produto', texto: id === 'formula' ? 'Proponha n e x e confira com seus % de Cu e de água.' : 'Calcule o rendimento com a fórmula confirmada.' };
    if (id === 'seguranca') {
      const falta = (['filtrado', 'lavagem', 'cuo'] as const).find((r) => b.residuos[r] === undefined || (r === 'filtrado' ? b.residuos[r] !== 'precipitar' : r === 'lavagem' ? b.residuos[r] !== 'solvente' : b.residuos[r] !== 'metais'));
      if (!falta) return null;
      const origem = falta === 'filtrado' ? 'kitassato' : falta === 'lavagem' ? 'res-lavagem' : 'res-cuo';
      if (falta === 'filtrado' && !b.filtradoPrecipitado) return { alvo: 'kitassato', texto: 'Precipite o Cu²⁺ do filtrado antes de recolher.' };
      if (carregando === falta) return { alvo: falta === 'lavagem' ? 'residuo-orgânico não halogenado' : 'residuo-metais pesados', texto: 'Solte na bombona certa.' };
      return { alvo: origem, texto: 'Pegue este resíduo e leve à bombona certa (toque e depois a bombona, ou arraste).' };
    }
    return null;
  });
  const guiado = $derived(b.modo === 'tutorial' || b.ajudaVisivel);
  $effect(() => cena?.destacar(guiado && guia ? guia.alvo : null));
  const guiaId = $derived(guia ? normalizar(guia.alvo) : null);

  // ---------- seleção e câmera: SEMPRE enquadra o objeto tocado (focarObjeto trata a oclusão) ----------
  const ehQuadro = (a: string | null) => !!a && a.startsWith('quadro-');
  async function escolher(a: string | null) {
    const meu = ++tokenSel;
    janela = null;
    demoObj = null;
    if (!a) {
      sel = null;
      cena?.liberarTransparencias();
      return;
    }
    sel = a;
    // tocar numa bombona/pia com um resíduo na mão: despeja
    if (carregando && LUGAR[a]) {
      b.descartar(carregando, LUGAR[a]);
      carregando = null;
    }
    if (!cena) return;
    if (ehQuadro(a)) {
      quadroId = a;
      quadroAberto = true;
    }
    movendo = true;
    if (raioX && (a === 'estufa' || a === 'mufla')) await cena.focar(`${a}-dentro`);
    else await cena.focarObjeto(cena.nome(a), ehQuadro(a) ? 1.25 : 1.7);
    if (meu !== tokenSel) return;
    // abre espaço para a janela de ações: objeto para a esquerda (tela larga) ou para cima (celular)
    if (!ehQuadro(a)) await (palco.clientWidth < 700 ? cena.deslocar(0, 0.2) : cena.deslocar(0.2, 0));
    if (meu !== tokenSel) return;
    movendo = false;
    await tick();
    posicionarJanela();
  }
  let tokenSel = 0;

  /** põe a janela de ações ao lado do objeto (nunca em cima dele nem da lupa), dentro do palco */
  function posicionarJanela() {
    if (!cena || !sel || ehQuadro(sel) || !elJanela || movendo) return;
    let r: Ret | null = cena.retanguloDeTela(cena.nome(sel));
    if (!r) return;
    const pal = palco.getBoundingClientRect();
    if (lupa && sel === 'produto') {
      const l = cena.ancoraLupa.getBoundingClientRect();
      if (l.width > 0) {
        const x0 = Math.min(r.x, l.left - pal.left), y0 = Math.min(r.y, l.top - pal.top);
        r = { x: x0, y: y0, w: Math.max(r.x + r.w, l.right - pal.left) - x0, h: Math.max(r.y + r.h, l.bottom - pal.top) - y0 };
      }
    }
    const w = elJanela.offsetWidth;
    const natural = elJanela.scrollHeight + 2;
    const palcoTam = { w: palco.clientWidth, h: palco.clientHeight };
    if (palcoTam.w < 700) {
      // celular: janela larga encostada abaixo do objeto (ou acima, se não sobrar espaço), rolando por dentro
      const abaixo = palcoTam.h - (r.y + r.h) - 16;
      const acima = r.y - 16;
      const useAbaixo = abaixo >= 130 || abaixo >= acima;
      const maxHm = Math.max(100, Math.floor(useAbaixo ? abaixo : acima));
      const topo = useAbaixo ? Math.round(r.y + r.h + 8) : Math.max(8, Math.round(r.y - 8 - Math.min(natural, maxHm)));
      const novaM = { left: 8, top: topo, maxH: Math.min(natural, maxHm) };
      if (!janela || janela.left !== novaM.left || janela.top !== novaM.top || janela.maxH !== novaM.maxH) janela = novaM;
      return;
    }
    let h = natural;
    let pos = escolherLadoJanela(r, palcoTam, { w, h });
    let maxH: number | null = null;
    // não coube sem cobrir: encolhe a janela (ela rola por dentro) até caber ao lado do objeto
    for (const k of [0.75, 0.55, 0.4]) {
      if (!pos.cobre) break;
      h = Math.max(120, Math.round(natural * k));
      pos = escolherLadoJanela(r, palcoTam, { w, h });
      maxH = h;
    }
    const nova = { left: Math.round(pos.left), top: Math.round(pos.top), maxH };
    if (!janela || janela.left !== nova.left || janela.top !== nova.top || janela.maxH !== nova.maxH) janela = nova;
  }
  // a janela cresce/encolhe com as ações: reposiciona; e depois de girar a câmera à mão
  $effect(() => {
    if (!elJanela) return;
    const ro = new ResizeObserver(() => posicionarJanela());
    ro.observe(elJanela);
    return () => ro.disconnect();
  });
  let tReposicao: ReturnType<typeof setTimeout> | undefined;
  const reposicionarDepois = () => {
    clearTimeout(tReposicao);
    tReposicao = setTimeout(posicionarJanela, 450);
  };

  // anticolisão de rótulos: o objeto aberto, o da etapa e o da demonstração têm prioridade
  $effect(() => {
    if (!cena) return;
    const ids = [sel, demoObj, guiado && guia ? guiaId : null].filter((x): x is string => !!x);
    cena.anticolisaoRotulos(ids.map((i) => cena!.nome(i)));
  });

  // ---------- demonstração narrada ----------
  const passosN = b.passosNarrados();
  let aplicado = -1;
  function aplicarPasso(k: number) {
    if (k === aplicado + 1) passosN[k].acoes.forEach((a) => a());
    else {
      // voltou ou pulou: refaz do zero, com o mesmo ruído, até o passo k
      b.recomecar(true);
      b.trocarModo('demonstracao');
      for (let j = 0; j <= k; j++) passosN[j].acoes.forEach((a) => a());
    }
    aplicado = k;
  }
  const passosDemo = passosN.map((p, k) => ({ legenda: p.legenda, camera: p.objeto, executar: () => aplicarPasso(k) }));
  function cameraDemo(id: string) {
    sel = null;
    janela = null;
    demoObj = id;
    raioX = id === 'estufa' || id === 'mufla';
    if (!cena) return;
    if (raioX) cena.focar(`${id}-dentro`);
    else cena.focarObjeto(cena.nome(id), 1.6);
  }
  $effect(() => {
    if (b.modo !== 'demonstracao') {
      aplicado = -1;
      demoObj = null;
      repro?.parar();
    }
  });
  async function poPorDentro(alvo: 'estufa' | 'mufla') {
    raioX = !raioX;
    if (raioX) await cena?.focar(`${alvo}-dentro`);
    else await cena?.focarObjeto(cena.nome(alvo));
    posicionarJanela();
  }
  async function verLupa() {
    lupa = !lupa;
    if (lupa) await cena?.focar('lupa');
    await tick();
    posicionarJanela();
  }

  // ---------- as ações de cada objeto ----------
  interface Acao { rot: string; fn: () => void; off?: boolean; prim?: boolean; marcado?: boolean }
  interface ReguaLinha { rotulo: string; valor: number; min: number; max: number; passo: number; marcas?: number[]; falado: (v: number) => string; mudar: (v: number) => void }
  interface Linha { titulo?: string; botoes: Acao[]; texto?: string; regua?: ReguaLinha }
  interface Objeto { id: string; nome: string; sobre: string; ficha?: string }
  const OBJETOS: Objeto[] = [
    ...QUADROS.map((q, k) => ({ id: q.id, nome: `Quadro ${k + 1}: ${q.titulo}`, sobre: q.curto })),
    { id: 'frasco-cobre', nome: 'Sulfato de cobre', sobre: 'Frasco de CuSO₄·5H₂O: o Cu²⁺ da síntese. Em água dá o aquo-íon azul.', ficha: 'cobre' },
    { id: 'frasco-citrico', nome: 'Ácido cítrico', sobre: 'Ácido tricarboxílico (três COOH): vira o citrato que liga ao cobre.', ficha: 'citrico' },
    { id: 'frasco-naoh', nome: 'NaOH 2 mol/L', sobre: 'Base para neutralizar os três COOH do ácido (3 mol de NaOH por mol de ácido).', ficha: 'naoh' },
    { id: 'frasco-fenolft', nome: 'Fenolftaleína', sobre: 'Indicador: incolor em meio ácido, rosa quando a base passa do ponto.', ficha: 'fenolft' },
    { id: 'piseta', nome: 'Etanol (piseta)', sobre: 'Primeira lavagem do sólido: leva a água e sais solúveis.', ficha: 'etanol' },
    { id: 'frasco-eter', nome: 'Éter etílico', sobre: 'Segunda lavagem: evapora rápido e ajuda a secar. Muito inflamável: longe de chama e da chapa.', ficha: 'eter' },
    { id: 'balanca', nome: 'Balança', sobre: 'Balança analítica de 4 casas (proporção aproximada). Abra a porta para pôr ou tirar; feche para a leitura estabilizar.' },
    { id: 'erlen-citrato', nome: 'Erlenmeyer do citrato', sobre: 'Erlenmeyer de 125 mL: o ácido cítrico dissolvido, neutralizado pelo NaOH.' },
    { id: 'chapa', nome: 'Chapa e erlenmeyer da reação', sobre: 'Chapa aquecedora com agitação. O erlenmeyer da reação (125 mL) fica sobre ela.' },
    { id: 'erlen-reacao', nome: 'Erlenmeyer da reação', sobre: 'Onde o cobre se dissolve, recebe o citrato, aquece e, depois, cristaliza.' },
    { id: 'gelo', nome: 'Banho de gelo', sobre: 'Cuba com água e gelo (≈ 0 °C): a solubilidade cai e o sólido aparece.' },
    { id: 'funil', nome: 'Funil de Büchner', sobre: 'Funil de porcelana com papel de filtro sobre o kitassato; o vácuo puxa o líquido.' },
    { id: 'kitassato', nome: 'Kitassato (filtrado)', sobre: 'Recebe o filtrado azul, que ainda tem Cu²⁺ dissolvido: é resíduo de metal pesado.' },
    { id: 'dessecador', nome: 'Dessecador', sobre: 'Vidro com sílica-gel: seca o produto e esfria os itens sem pegar umidade do ar.' },
    { id: 'produto', nome: 'Produto seco', sobre: 'O sólido seco no vidro de relógio. Aqui você propõe a fórmula e abre a lupa molecular.' },
    { id: 'estufa', nome: 'Estufa', sobre: 'Estufa de secagem (≈ 150 °C, valor provisório): tira a água de hidratação do pesa-filtro.' },
    { id: 'mufla', nome: 'Mufla', sobre: 'Forno de ≈ 700 °C (valor provisório): queima o citrato e deixa só CuO no cadinho.' },
    { id: 'pesafiltro', nome: 'Pesa-filtro', sobre: 'Pesa-filtro de vidro com tampa: leva a amostra da água de hidratação à estufa.' },
    { id: 'cadinho', nome: 'Cadinho', sobre: 'Cadinho de porcelana: leva a amostra à mufla para calcinar até CuO.' },
    { id: 'pinca', nome: 'Pinça', sobre: 'Pinça de cadinho: obrigatória para pôr e tirar itens quentes dos fornos.' },
    { id: 'res-lavagem', nome: 'Béquer das lavagens', sobre: 'Etanol e éter usados: solvente orgânico, nunca na pia.', ficha: undefined },
    { id: 'res-cuo', nome: 'Béquer do CuO', sobre: 'CuO preto das calcinações: sólido de metal pesado.', ficha: 'cuo' },
    { id: 'b-metais', nome: 'Bombona: metais pesados', sobre: 'Para sólidos e soluções com cobre (depois de precipitado).' },
    { id: 'b-organico', nome: 'Bombona: orgânicos', sobre: 'Para as lavagens com etanol e éter (não halogenados).' },
    { id: 'b-aquoso', nome: 'Bombona: aquosos', sobre: 'Para resíduos ácidos/básicos aquosos sem metal.' },
    { id: 'pia', nome: 'Pia (ralo)', sobre: 'Não é lugar de cobre nem de solvente.' },
  ];
  const objetoSel = $derived(sel ? (OBJETOS.find((o) => o.id === sel) ?? null) : null);
  const fichaDe = (id: string) => dados.reagentes_seguranca.lista.find((r) => r.id === id);
  const nomePrato = $derived(b.balanca.conteudo === 'citrico' ? 'ácido cítrico' : b.balanca.conteudo === 'cobre' ? 'sulfato de cobre' : b.balanca.conteudo === 'produto' ? 'produto seco' : b.balanca.conteudo === 'amostra' ? `amostra (${b.amostraTipo === 'agua' ? 'água' : 'CuO'})` : b.balanca.conteudo === 'item' ? (b.item?.tipo === 'agua' ? 'pesa-filtro' : 'cadinho') : 'nada');

  const graus = (v: number) => `${v} graus Celsius`;
  const reguaMassa = (max: number, marcas: number[] = []): ReguaLinha => ({ rotulo: 'Massa no prato', valor: b.balanca.massa, min: 0, max, passo: 0.01, marcas, falado: (v) => `${fmt(v, 2)} gramas`, mudar: (v) => b.ajustarMassa(v - b.balanca.massa) });
  // a base só entra: a alça anda para a frente, aos poucos e mais devagar perto do ponto final
  const verterNaOH = (v: number) => {
    const falta = V_NAOH_mL - b.naoh_mL;
    const d = Math.min(v - b.naoh_mL, falta < 1.5 ? 0.1 : 0.5);
    if (d > 0) b.adicionarNaOH(d);
  };
  const aguardar = (mins: number[]): Acao[] => mins.map((m) => ({ rot: `Aguardar ${m} min`, fn: () => b.esperar(m) }));

  function linhasDe(id: string): Linha[] {
    const L: Linha[] = [];
    const it = b.item;
    switch (id) {
      case 'frasco-cobre':
      case 'frasco-citrico': {
        const r = id === 'frasco-cobre' ? 'cobre' : 'citrico';
        L.push({ botoes: [{ rot: `Levar um pouco à balança (${r === 'cobre' ? 'CuSO₄' : 'ácido'})`, prim: true, fn: () => b.pegarReagente(r) }] });
        L.push({ texto: `Massa pedida: ${fmt(r === 'cobre' ? M_COBRE_g : M_ACIDO_g, 2)} g (± ${fmt(SIM.tolerancia_reagente_g, 2)} g). Abra a porta da balança antes.`, botoes: [] });
        break;
      }
      case 'frasco-naoh': {
        if (!b.previsaoBaseOk) {
          L.push({ titulo: 'Previsão (antes de adicionar)', texto: `Seu palpite: V = ${fmt(previsao, 1)} mL de NaOH 2 mol/L`, regua: { rotulo: 'Volume previsto de NaOH', valor: previsao, min: 0, max: Math.ceil(V_NAOH_mL * 2), passo: 0.1, falado: (v) => `${fmt(v, 1)} mililitros`, mudar: (v) => (previsao = v) }, botoes: [
            { rot: 'Conferir a previsão', prim: true, fn: () => b.registrarPrevisaoBase(previsao) },
          ] });
        }
        L.push({ titulo: 'Adicionar ao erlenmeyer do ácido', texto: `V adicionado: ${fmt(b.naoh_mL, 2)} mL${b.indicador ? '' : ' (sem indicador você não vê o ponto final)'}`, regua: { rotulo: 'Volume de NaOH adicionado', valor: b.naoh_mL, min: 0, max: Math.ceil(V_NAOH_mL * 1.5), passo: 0.1, falado: (v) => `${fmt(v, 1)} mililitros`, mudar: verterNaOH }, botoes: [
          { rot: '1 gota (0,05 mL)', fn: () => b.adicionarNaOH(SIM.volume_gota_mL), prim: true },
        ] });
        break;
      }
      case 'frasco-fenolft':
        L.push({ botoes: [{ rot: 'Pingar 2 gotas no erlenmeyer do ácido', prim: true, fn: () => b.pingarIndicador(), off: b.indicador }] });
        break;
      case 'piseta':
        L.push({ botoes: [{ rot: 'Lavar o sólido com etanol (≈ 5 mL)', prim: true, fn: () => b.lavar('etanol') }] });
        break;
      case 'frasco-eter':
        L.push({ botoes: [{ rot: 'Lavar o sólido com éter (≈ 5 mL)', prim: true, fn: () => b.lavar('eter') }] });
        break;
      case 'balanca': {
        const bl = b.balanca;
        L.push({ texto: `No prato: ${nomePrato}${bl.conteudo !== 'nada' ? ` · ${fmt(b.leituraBalanca.g ?? 0, 4)} g${b.leituraBalanca.estavel ? '' : ' (leitura oscilando)'}` : ''}`, botoes: [{ rot: bl.porta ? 'Fechar a porta' : 'Abrir a porta', fn: () => b.abrirBalanca(!bl.porta), marcado: bl.porta }] });
        if (bl.conteudo === 'citrico' || bl.conteudo === 'cobre') {
          L.push({ titulo: `Ajustar a massa (pedido: ${fmt(bl.conteudo === 'citrico' ? M_ACIDO_g : M_COBRE_g, 2)} g)`, regua: reguaMassa(Math.ceil((bl.conteudo === 'citrico' ? M_ACIDO_g : M_COBRE_g) * 2), [bl.conteudo === 'citrico' ? M_ACIDO_g : M_COBRE_g]), botoes: [] });
          L.push({ botoes: [
            { rot: bl.conteudo === 'citrico' ? 'Passar ao erlenmeyer do ácido' : 'Passar ao erlenmeyer da reação (chapa)', prim: true, fn: () => b.transferir(bl.conteudo === 'citrico' ? 'citrato' : 'reacao') },
            { rot: 'Esvaziar o prato', fn: () => b.esvaziarPrato() },
          ] });
        } else if (bl.conteudo === 'amostra') {
          L.push({ titulo: `Ajustar a massa da amostra (estoque: ${fmt(b.estoque_g, 3)} g)`, regua: reguaMassa(Math.max(0.01, Math.floor(b.estoque_g * 100) / 100)), botoes: [] });
          L.push({ botoes: [{ rot: 'Confirmar a massa da amostra', prim: true, fn: () => b.confirmarAmostra() }, { rot: 'Esvaziar o prato', fn: () => b.esvaziarPrato() }] });
        } else if (bl.conteudo === 'item') {
          L.push({ botoes: [{ rot: 'Ler a massa (registrar o ciclo)', prim: true, fn: () => b.pesarItem() }, { rot: 'Tirar o item do prato', fn: () => b.esvaziarPrato() }] });
        } else {
          const bots: Acao[] = [];
          if (b.passosFeitos.includes('secar') && b.massaProduto === null) bots.push({ rot: 'Pesar o produto seco', prim: true, fn: () => b.pesarProdutoNaBalanca() });
          if (b.massaProduto !== null) {
            bots.push({ rot: 'Pegar amostra para a água', fn: () => b.pegarAmostra('agua'), off: b.m0Agua !== null });
            bots.push({ rot: 'Pegar amostra para o CuO', fn: () => b.pegarAmostra('cuo') });
          }
          if (bl.conteudo === 'produto') bots.push({ rot: 'Esvaziar o prato', fn: () => b.esvaziarPrato() });
          L.push({ botoes: bots });
        }
        break;
      }
      case 'erlen-citrato':
        L.push({ texto: b.acidoNoErlen ? `Ácido dissolvido + ${fmt(b.naoh_mL, 2)} mL de NaOH${b.excessoBase ? ' (EXCESSO)' : ''}` : 'Vazio: pese o ácido e passe para cá.', botoes: [
          { rot: 'Despejar sobre a solução de cobre', prim: true, fn: () => b.despejarCitrato() },
          ...(b.excessoBase ? [{ rot: 'Descartar e refazer o citrato', fn: () => b.refazerCitrato() }] : []),
        ] });
        break;
      case 'chapa':
      case 'erlen-reacao': {
        if (id === 'erlen-reacao') {
          const r = b.reacao;
          L.push({ texto: !b.cobreNoErlen ? 'Vazio: dissolva o cobre aqui (pese e passe pela balança).' : r.vazio ? 'Vazio: o conteúdo já foi para o funil.' : `${r.misturado ? 'Mistura azul-esverdeada' : 'Solução azul de Cu²⁺'} · T = ${fmt(r.T, 0)} °C · aquecido ${fmt(b.minAquecido, 0)} min`, botoes: [
            { rot: 'Levar à chapa', fn: () => b.moverReacao('chapa'), marcado: r.onde === 'chapa' },
            { rot: 'Levar ao banho de gelo', fn: () => b.moverReacao('gelo'), marcado: r.onde === 'gelo' },
            { rot: 'Pôr na bancada', fn: () => b.moverReacao('bancada'), marcado: r.onde === 'bancada' },
          ] });
          L.push({ botoes: [
            { rot: 'Verter no funil de Büchner', prim: true, fn: () => b.despejarNoFunil() },
            { rot: 'Enxaguar o erlenmeyer com o filtrado', fn: () => b.enxaguarErlen(), off: !b.funil.despejado || b.enxaguou },
          ] });
        }
        L.push({ titulo: 'Chapa', texto: `alvo ${b.chapa.setpoint} °C`, regua: { rotulo: 'Temperatura da chapa', valor: b.chapa.setpoint, min: 30, max: 200, passo: 10, falado: graus, mudar: (v) => b.ajustarChapa({ setpoint: v }) }, botoes: [
          { rot: b.chapa.ligada ? 'Desligar' : 'Ligar', prim: true, fn: () => b.ajustarChapa({ ligada: !b.chapa.ligada }), marcado: b.chapa.ligada },
          { rot: 'Agitação 0', fn: () => b.ajustarChapa({ rpm: 0 }), marcado: b.chapa.rpm === 0 }, { rot: '400 rpm', fn: () => b.ajustarChapa({ rpm: 400 }), marcado: b.chapa.rpm === 400 },
        ] });
        L.push({ botoes: aguardar([1, 5, 10]) });
        break;
      }
      case 'gelo':
        L.push({ texto: `Solução: T = ${fmt(b.reacao.T, 0)} °C (precisa ≤ ${SIM.T_resfriado_max_C} °C)`, botoes: [{ rot: 'Pôr o erlenmeyer no gelo', prim: true, fn: () => b.moverReacao('gelo'), marcado: b.reacao.onde === 'gelo' }, ...aguardar([1, 5])] });
        break;
      case 'funil':
        L.push({ texto: `Lavagens: etanol ${b.funil.lavagens.includes('etanol') ? '✓' : '·'} éter ${b.funil.lavagens.includes('eter') ? '✓' : '·'}`, botoes: [
          { rot: b.funil.vacuo ? 'Desligar o vácuo' : 'Ligar o vácuo', prim: true, fn: () => b.ligarVacuo(!b.funil.vacuo), marcado: b.funil.vacuo },
          { rot: 'Passar o sólido ao dessecador', fn: () => b.levarProdutoAoDessecador(), off: !b.passosFeitos.includes('lavar') || b.dessec.conteudo === 'produto' || b.produtoSeco },
        ] });
        break;
      case 'kitassato':
        L.push({ texto: b.funil.despejado ? `Filtrado azul com Cu²⁺${b.filtradoPrecipitado ? ' (precipitado como carbonato básico)' : ' dissolvido'}` : 'Ainda vazio.', botoes: [{ rot: 'Precipitar o Cu²⁺ (adicionar carbonato)', fn: () => b.precipitarFiltrado(), off: !b.funil.despejado || b.filtradoPrecipitado }] });
        L.push(...residuoLinhas('filtrado'));
        break;
      case 'res-lavagem':
        L.push(...residuoLinhas('lavagem'));
        break;
      case 'res-cuo':
        L.push(...residuoLinhas('cuo'));
        break;
      case 'dessecador':
        L.push({ texto: b.dessec.conteudo === 'produto' ? `Produto secando: ${fmt(Math.min(b.dessec.min, SIM.tempo_dessecador_secagem_min), 0)} / ${SIM.tempo_dessecador_secagem_min} min (tampa fechada)` : it && it.local === 'dessecador' ? `Item aqui: T = ${fmt(it.T, 0)} °C` : 'Vazio.', botoes: [{ rot: b.dessec.tampaFechada ? 'Abrir a tampa' : 'Fechar a tampa', fn: () => b.tampaDessecador(!b.dessec.tampaFechada), marcado: !b.dessec.tampaFechada }, ...aguardar([10, 30])] });
        break;
      case 'estufa':
      case 'mufla': {
        const F = b.fornos[id];
        const passo = id === 'estufa' ? 10 : 50;
        L.push({ texto: `T = ${fmt(F.T, 0)} °C · alvo ${F.set} °C · ${F.ligada ? 'ligada' : 'desligada'} · porta ${F.porta ? 'aberta' : 'fechada'}`, regua: { rotulo: `Temperatura da ${id}`, valor: F.set, min: 50, max: id === 'estufa' ? 250 : 1100, passo, falado: graus, mudar: (v) => b.ajustarForno(id, { set: v }) }, botoes: [
          { rot: F.ligada ? 'Desligar' : 'Ligar', prim: true, fn: () => b.ajustarForno(id, { ligada: !F.ligada }), marcado: F.ligada },
          { rot: F.porta ? 'Fechar a porta' : 'Abrir a porta', fn: () => b.portaForno(id, !F.porta), marcado: F.porta },
        ] });
        L.push({ botoes: [{ rot: 'Rodar um ciclo de 2 h', prim: true, fn: () => b.rodarCiclo() }, ...aguardar([5, 15]), { rot: raioX ? 'Fechar por dentro' : 'Ver por dentro', fn: () => poPorDentro(id), marcado: raioX }] });
        if (it && it.local === id) L.push(...itemLinhas());
        break;
      }
      case 'pesafiltro':
      case 'cadinho':
        L.push(...itemLinhas(id === 'pesafiltro' ? 'agua' : 'cuo'));
        break;
      case 'pinca':
        L.push({ texto: 'Sem a pinça, tirar do forno um item a mais de 50 °C queima a mão.', botoes: [{ rot: b.pinca ? 'Largar a pinça' : 'Pegar a pinça', prim: true, fn: () => b.usarPinca(!b.pinca), marcado: b.pinca }] });
        break;
      case 'produto': {
        const wCu = b.wCuMedida, fa = b.fAguaMedida;
        L.push({ botoes: [{ rot: lupa ? 'Fechar a lupa' : 'Lupa molecular', fn: verLupa, marcado: lupa }] });
        L.push({ titulo: 'Propor a fórmula', texto: `Cu${b.nCu === 2 ? '₂' : ''}(citrato)·${b.xAgua} H₂O → Cu ${fmt(100 * fracaoCuPrevista(b.nCu, b.xAgua), 1)}% · água ${fmt(100 * fracaoAguaPrevista(b.nCu, b.xAgua), 1)}%${wCu !== null && fa !== null ? ` | medido: Cu ${fmt(100 * wCu, 1)}% · água ${fmt(100 * fa, 1)}%` : ' | faltam medidas'}`, regua: { rotulo: 'Águas de hidratação, x', valor: b.xAgua, min: 0, max: 8, passo: 1, falado: (v) => `x igual a ${v}`, mudar: (v) => (b.xAgua = v) }, botoes: [
          { rot: '1 Cu', fn: () => (b.nCu = 1), marcado: b.nCu === 1 }, { rot: '2 Cu', fn: () => (b.nCu = 2), marcado: b.nCu === 2 },
          { rot: 'Conferir a fórmula', prim: true, fn: () => b.conferirFormula() },
        ] });
        L.push({ botoes: [{ rot: 'Calcular o rendimento', prim: true, fn: () => b.calcularRendimento(), off: !b.formulaOk }] });
        if (b.rendimentoPct !== null && b.massaProduto !== null) L.push({ texto: `Rendimento = ${fmt(b.massaProduto, 3)} g ÷ ${fmt(b.teoricoProposto.teorico_g, 3)} g = ${fmt(b.rendimentoPct, 1)}% (limitante: ${b.teoricoProposto.limitante})`, botoes: [] });
        break;
      }
      case 'b-metais':
      case 'b-organico':
      case 'b-aquoso':
      case 'pia':
        L.push({ texto: carregando ? `Levando o resíduo "${nomeResiduo(carregando)}": solte aqui.` : 'Toque num resíduo (kitassato, béquer das lavagens, béquer do CuO) e depois aqui, ou arraste.', botoes: carregando ? [{ rot: 'Despejar aqui', prim: true, fn: () => { b.descartar(carregando!, LUGAR[id]); carregando = null; } }] : [] });
        break;
    }
    return L;
  }
  const nomeResiduo = (r: string) => (r === 'filtrado' ? 'filtrado azul' : r === 'lavagem' ? 'lavagens' : 'CuO');
  function residuoLinhas(r: 'filtrado' | 'lavagem' | 'cuo'): Linha[] {
    const ok = b.residuosDisponiveis.includes(r);
    const dest = b.destinos[r];
    const dNome: Record<string, string> = { metais: 'metais pesados', organico: 'orgânicos', aquoso: 'aquosos', pia: 'pia (errado)' };
    return [{ titulo: 'Resíduo', texto: dest ? `Destinado a: ${dNome[dest]}` : ok ? 'Ainda não destinado.' : 'Ainda não existe.', botoes: [
      { rot: carregando === r ? 'Largar' : 'Pegar para levar à bombona', prim: true, off: !ok, fn: () => (carregando = carregando === r ? null : r), marcado: carregando === r },
      { rot: 'Metais pesados', fn: () => b.descartar(r, 'metais'), off: !ok }, { rot: 'Orgânicos', fn: () => b.descartar(r, 'organico'), off: !ok },
      { rot: 'Aquosos', fn: () => b.descartar(r, 'aquoso'), off: !ok }, { rot: 'Pia', fn: () => b.descartar(r, 'pia'), off: !ok },
    ] }];
  }
  function itemLinhas(tipo?: 'agua' | 'cuo'): Linha[] {
    const it = b.item;
    if (!it || it.fim || (tipo && it.tipo !== tipo)) return [{ texto: tipo ? `Sem amostra em andamento para ${tipo === 'agua' ? 'a água' : 'o CuO'}: pegue uma amostra do produto seco na balança.` : 'Sem item em andamento.', botoes: [] }];
    const forno = it.tipo === 'agua' ? 'estufa' : 'mufla';
    return [{ texto: `${it.tipo === 'agua' ? 'Pesa-filtro' : 'Cadinho'} em: ${it.local} · T = ${fmt(it.T, 0)} °C · m = ${fmt(b.massaDoItem, 4)} g${b.deltaUltimaPesagem !== null ? ` · Δm última = ${fmt(b.deltaUltimaPesagem, 4)} g` : ''}`, botoes: [
      { rot: `Levar à ${forno === 'estufa' ? 'estufa' : 'mufla'}`, fn: () => b.levarItem(forno), off: it.local === forno },
      { rot: 'Levar ao dessecador', fn: () => b.levarItem('dessecador'), off: it.local === 'dessecador' },
      { rot: 'Levar à balança', fn: () => b.levarItem('balanca'), off: it.local === 'balanca' },
      { rot: b.pinca ? 'Largar a pinça' : 'Pegar a pinça', fn: () => b.usarPinca(!b.pinca), marcado: b.pinca },
    ] }, ...(it.tipo === 'cuo' ? [{ botoes: [{ rot: 'Registrar o cadinho (massa constante)', prim: true, fn: () => b.registrarCadinho() }] }] : [])];
  }

  const linhas = $derived(objetoSel ? linhasDe(objetoSel.id) : []);
  const fichaSel = $derived(objetoSel?.ficha ? fichaDe(objetoSel.ficha) : null);
  const fichaVista = $derived(!!objetoSel?.ficha && b.fichasVistas.includes(objetoSel.ficha));
</script>

<div class="bancada3d">
  <div class="faixa" aria-live="polite">
    {#if !b.concluido && guiado && guia}
      <div class="balao">
        <p><strong>{b.atual.titulo}.</strong> {guia.texto}</p>
        <details>
          <summary class="legenda">Por quê?</summary>
          <p class="legenda">{b.atual.instrucao}</p>
        </details>
      </div>
    {/if}
    {#if b.mensagem}
      <p class={`msg ${b.mensagem.tipo}`} role="status">{b.mensagem.texto}</p>
    {/if}
  </div>

  <!-- svelte-ignore a11y_no_static_element_interactions -->
  <div class="palco" class:rot-res={sel !== null && /^(b-|pia|res-|kitassato|funil|piseta)/.test(sel)} bind:this={palco} onpointerup={reposicionarDepois} onwheel={reposicionarDepois}>
    {#if erro}<p class="erro-3d" role="alert">{erro}</p>{/if}

    <div class="cantos" role="group" aria-label="Câmera e aparelhos">
      <button type="button" class="mini" onclick={() => { escolher(null); cena?.focar('geral'); }}>Visão geral</button>
      <button type="button" class="mini" aria-pressed={raioX} onclick={() => poPorDentro(sel === 'estufa' ? 'estufa' : 'mufla')}>{raioX ? 'Fechar por dentro' : 'Por dentro'}</button>
      <span class="legenda mono tempo" aria-label="Tempo de bancada">{fmt(b.tempoMin / 60, 1)} h</span>
    </div>

    {#if objetoSel && !ehQuadro(objetoSel.id)}
      <div
        class="acoes"
        class:fixa={!cena}
        role="region"
        aria-label={`Ações: ${objetoSel.nome}`}
        bind:this={elJanela}
        style:left={janela ? `${janela.left}px` : '0px'}
        style:top={janela ? `${janela.top}px` : '0px'}
        style:max-height={janela?.maxH ? `${janela.maxH}px` : undefined}
        style:opacity={janela || !cena ? 1 : 0}
        style:pointer-events={janela || !cena ? 'auto' : 'none'}
      >
        <div class="acoes-topo">
          <strong>{objetoSel.nome}</strong>
          <button type="button" class="fechar" aria-label="Fechar ações" onclick={() => escolher(null)}>×</button>
        </div>
        <p class="legenda">{objetoSel.sobre}</p>
        {#if fichaSel}
          <div class="botoes">
            <a class="legenda" href={fichaSel.url} target="_blank" rel="noopener">Ficha oficial no PubChem (GHS)</a>
            {#if FICHAS_OBRIGATORIAS.includes(objetoSel.ficha!)}
              <button type="button" class="botao botao-secundario" disabled={fichaVista} onclick={() => b.marcarFicha(objetoSel.ficha!)}>{fichaVista ? 'Ficha lida ✓' : 'Li a ficha'}</button>
            {/if}
          </div>
        {/if}
        {#each linhas as l}
          <div class="linha">
            {#if l.titulo}<span class="legenda">{l.titulo}</span>{/if}
            {#if l.texto}<span class="mono txt">{l.texto}</span>{/if}
            {#if l.regua}{@const r = l.regua}<Regua bind:valor={() => r.valor, r.mudar} min={r.min} max={r.max} passo={r.passo} marcas={r.marcas} rotulo={r.rotulo} falado={r.falado} />{/if}
            {#if l.botoes.length}
              <div class="botoes">
                {#each l.botoes as a}
                  <button type="button" class={a.prim ? 'botao botao-principal' : 'mini'} aria-pressed={a.marcado ?? undefined} disabled={a.off} onclick={a.fn}>{a.rot}</button>
                {/each}
              </div>
            {/if}
          </div>
        {/each}
      </div>
    {/if}
  </div>

  {#if b.modo === 'demonstracao'}
    <ReprodutorDemonstracao bind:this={repro} passos={passosDemo} aoCamera={cameraDemo} />
  {/if}

  <div class="lista" role="toolbar" aria-label="Objetos da bancada">
    {#each OBJETOS as o}
      <button type="button" class="mini" class:proximo={guiado && guiaId === o.id} aria-pressed={sel === o.id} onclick={() => escolher(o.id)}>{o.nome}</button>
    {/each}
  </div>
  <p class="legenda">
    Peças em escala aproximada (medidas de catálogo ainda a conferir). Arraste para girar a câmera; arraste o botão de temperatura da chapa ou o visor da estufa e da mufla para mudar a temperatura; para levar um resíduo, arraste-o até a
    bombona ou toque nele e depois na bombona. Tempos e temperaturas da simulação são didáticos (valores provisórios).
  </p>
</div>
<QuadroAmpliado titulo={quadroAtual.titulo} texto={quadroAtual.texto} bind:aberto={quadroAberto} />

<style>
  .bancada3d { display: grid; gap: var(--espaco-2); }
  .palco {
    position: relative;
    width: 100%;
    height: min(78vh, 720px);
    min-height: calc(var(--espaco-6) * 7);
    border-radius: var(--raio-md);
    overflow: hidden;
    background: var(--fundo);
    touch-action: none;
  }
  .palco :global(canvas) { display: block; }
  .palco :global(.camada-rotulos) { position: absolute; inset: 0; z-index: 1; pointer-events: none; }
  .palco :global(.rotulo-vivo) {
    background: var(--superficie);
    color: var(--texto);
    border: var(--borda-fina) solid var(--borda);
    border-radius: var(--raio-pilula);
    padding: 2px var(--espaco-2);
    font-family: var(--fonte-texto);
    font-size: var(--tamanho-legenda);
    white-space: nowrap;
    opacity: 0.92;
  }
  .palco :global(.rotulo-vivo.vazio) { visibility: hidden; }
  .palco:not(.rot-res) :global(.rotulo-vivo.estatico) { visibility: hidden; }
  .palco :global(.rotulo-vivo b) { font-family: var(--fonte-mono); font-weight: 500; }
  .palco :global(.ancora-lupa) {
    pointer-events: auto;
    width: min(280px, 46vw);
    padding: var(--espaco-2);
    border-radius: var(--raio-sm);
    background: var(--superficie);
    border: var(--borda-fina) solid var(--destaque);
  }
  .faixa { display: grid; gap: var(--espaco-1); }
  .faixa:empty { display: none; }
  .balao {
    max-width: 62ch; padding: var(--espaco-2) var(--espaco-3); border-radius: var(--raio-sm);
    background: var(--destaque-suave); border: var(--borda-fina) solid var(--borda); display: grid; gap: var(--espaco-1);
  }
  .balao p { margin: 0; }
  .cantos { position: absolute; z-index: 3; top: var(--espaco-2); right: var(--espaco-2); display: flex; flex-direction: column; gap: var(--espaco-1); align-items: end; }
  .tempo { background: var(--superficie); padding: 0 var(--espaco-2); border-radius: var(--raio-pilula); }
  .msg { margin: 0; padding: var(--espaco-2) var(--espaco-3); border-radius: var(--raio-sm); }
  .msg.erro { background: var(--erro-suave); color: var(--erro); }
  .msg.aviso { background: var(--aviso-suave); color: var(--aviso); }
  .msg.certo { background: var(--destaque-suave); color: var(--destaque-texto); }
  .acoes {
    position: absolute; z-index: 4; width: min(25rem, calc(100% - 16px)); max-height: calc(100% - 16px); overflow: auto;
    padding: var(--espaco-2) var(--espaco-3); border-radius: var(--raio-md);
    background: var(--superficie); border: var(--borda-fina) solid var(--borda); display: grid; gap: var(--espaco-1);
    box-shadow: 0 6px 24px rgb(0 0 0 / 0.18);
  }
  .acoes.fixa { left: var(--espaco-2) !important; bottom: var(--espaco-2); top: auto !important; }
  .acoes p { margin: 0; }
  .acoes-topo { display: flex; justify-content: space-between; align-items: center; }
  .fechar { min-width: var(--altura-toque); min-height: var(--altura-toque); border: 0; background: none; color: var(--texto-secundario); font-size: var(--tamanho-h3); cursor: pointer; }
  .linha { display: grid; gap: var(--espaco-1); }
  .txt { font-size: var(--tamanho-rotulo); }
  .botoes { display: flex; flex-wrap: wrap; gap: var(--espaco-2); align-items: center; }
  .lista { display: flex; gap: var(--espaco-1); overflow-x: auto; padding-bottom: var(--espaco-1); }
  .mini {
    flex: none; min-height: var(--altura-toque); padding: 0 var(--espaco-3); border: var(--borda-fina) solid var(--borda);
    border-radius: var(--raio-pilula); background: var(--superficie); color: var(--texto); font: inherit; font-size: var(--tamanho-rotulo); cursor: pointer;
  }
  .mini[aria-pressed='true'] { outline: var(--contorno-foco) solid var(--destaque); }
  .mini:disabled { opacity: 0.5; cursor: not-allowed; }
  .mini.proximo { border-color: var(--destaque); color: var(--destaque-texto); background: var(--destaque-suave); }
  .erro-3d { padding: var(--espaco-4); }
  /* Reserva: o CSS do ReprodutorDemonstracao não saiu no build quando o componente só é usado dentro de um chunk carregado sob demanda; estas regras repetem o estilo dele (defeito do componente compartilhado, descrito no relatório). */
  .bancada3d :global(.repro) { display: grid; gap: var(--espaco-2); padding: var(--espaco-3); background: var(--superficie); border: var(--borda-fina) solid var(--borda); border-radius: var(--raio-md); }
  .bancada3d :global(.repro .legenda-passo) { min-height: 4.5rem; display: grid; align-content: center; gap: var(--espaco-1); }
  .bancada3d :global(.repro .n) { font-family: var(--fonte-mono); font-size: var(--tamanho-legenda); color: var(--destaque-texto); font-weight: 600; }
  .bancada3d :global(.repro .fala) { margin: 0; font-family: var(--fonte-titulo); font-size: var(--tamanho-h3); line-height: var(--linha-h3); color: var(--texto); }
  .bancada3d :global(.repro .fala.vazio) { font-family: var(--fonte-texto); font-size: var(--tamanho-corpo); color: var(--texto-secundario); }
  .bancada3d :global(.repro .barra) { height: 4px; background: var(--borda); border-radius: var(--raio-pilula); overflow: hidden; }
  .bancada3d :global(.repro .barra span) { display: block; height: 100%; background: var(--destaque); transform-origin: left; }
  .bancada3d :global(.repro .controles) { display: flex; gap: var(--espaco-2); flex-wrap: wrap; align-items: center; }
  .bancada3d :global(.repro .play) { min-width: 8.5rem; }
  .bancada3d :global(.repro .vel) { margin-left: auto; display: inline-flex; border: var(--borda-fina) solid var(--borda); border-radius: var(--raio-pilula); overflow: hidden; }
  .bancada3d :global(.repro .v) { min-height: var(--altura-toque); min-width: 3.2rem; padding: 0 var(--espaco-2); font: inherit; font-family: var(--fonte-mono); font-size: var(--tamanho-rotulo); color: var(--texto); background: var(--superficie); border: 0; cursor: pointer; }
  .bancada3d :global(.repro .v.on) { background: var(--destaque); color: var(--destaque-contraste); }
  @media (max-width: 640px) { .bancada3d :global(.repro .vel) { margin-left: 0; width: 100%; } .bancada3d :global(.repro .v) { flex: 1; } .bancada3d :global(.repro .controles .botao) { flex: 1; } }
  @media (max-width: 700px) {
    .palco { height: 74vh; }
    .balao summary { min-height: var(--altura-toque); }
  }
</style>
