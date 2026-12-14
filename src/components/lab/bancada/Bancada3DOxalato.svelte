<script lang="ts">
  // ============================================================
  // Bancada3DOxalato.svelte — a bancada 3D da síntese do K3[Al(C2O4)3]·3H2O
  // e da análise por permanganometria. Liga o MOTOR (estado e regras,
  // src/lab/motor/oxalato.svelte.ts) à CENA (src/lab/cena/cenaOxalato.ts).
  // O aluno toca num objeto e a barra de ações mostra o que dá para fazer.
  // Tudo também funciona pela lista de objetos (teclado e leitor de tela).
  // Este arquivo só é baixado quando o aluno entra na bancada 3D.
  // ============================================================
  import { mount, onMount, tick, unmount, untrack } from 'svelte';
  import dados from '../../../data/lab/oxalato-aluminato-bancada.json';
  import { criarCenaOxalato, DESTINOS, RESIDUOS, type CenaOxalato } from '../../../lab/cena/cenaOxalato';
  import { ALVO_PESO, FICHAS, LIM, SIM, TRATAMENTO_CERTO, type BancadaOxalato } from '../../../lab/motor/oxalato.svelte';
  import { MM } from '../../../lab/modelos/oxalato-sintese';
  import { fracaoOxalatoPrevista } from '../../../lab/modelos/formula-hidratacao';
  import { corDoErlenmeyer, decairPulso, fluxoTorneira, GOTA_ML, intensidadeRosa, somarPulso } from '../../../lab/modelos/titulacao-visual';
  import LupaOxalato from './LupaOxalato.svelte';
  import PrevisaoOxalato from './PrevisaoOxalato.svelte';
  import FormulaOxalato from './FormulaOxalato.svelte';
  import QuadroAmpliado from './QuadroAmpliado.svelte';
  import ReprodutorDemonstracao, { type PassoDemo } from './ReprodutorDemonstracao.svelte';
  import { E0MnO4 } from '../../../lab/modelos/permanganometria';

  let { b }: { b: BancadaOxalato } = $props();

  type Pes = 'Al' | 'KOH' | 'acido' | 'padrao' | 'amostra' | 'secagem' | 'produto';
  const fmt = (x: number, c: number) => x.toFixed(c).replace('.', ',').replace('-', '−');
  const F3 = dados.bancada3d.frascos;
  const urlFicha = (nome: string) => dados.reagentes_seguranca.lista.find((r) => r.nome === nome)?.url ?? '#';
  const NOME_PES: Record<Pes, string> = { Al: 'alumínio', KOH: 'KOH', acido: 'ácido oxálico', padrao: 'oxalato de sódio (padrão)', amostra: 'produto (amostra)', secagem: 'produto (para a estufa)', produto: 'produto seco do funil' };
  const REF: Record<Pes, number> = { Al: ALVO_PESO.Al, KOH: ALVO_PESO.KOH, acido: ALVO_PESO.acido, padrao: dados.padronizacao_kmno4.massa_alvo_g, amostra: dados.analise_amostra.massa_alvo_g, secagem: dados.hidratacao.massa_alvo_g, produto: 1 };
  const COR_PO: Record<Pes, string> = { Al: '#aeb4bb', KOH: '#f1eee6', acido: '#fbfbf8', padrao: '#fbfbf8', amostra: '#f7f7f2', secagem: '#f7f7f2', produto: '#f7f7f2' };

  let palco: HTMLDivElement;
  let cena = $state<CenaOxalato | null>(null);
  let erro = $state('');
  let sel = $state<string | null>(null);
  let raioX = $state(false);
  let lupa = $state<'erl' | 'cristal' | null>(null);
  let acel = $state(false);
  let ocupado = $state(false);
  let bal = $state<{ reag: Pes | null; massa: number }>({ reag: null, massa: 0 });
  let abertura = $state(0); // torneira da bureta: 0 fechada … 1 aberta
  let agit = $state(true);
  let resSel = $state<string | null>(null);
  let pesaOnde = $state<'nenhum' | 'estufa' | 'balanca'>('nenhum');
  let estufaPorta = $state(false);
  let pulso = 0; // rosa da última gota (visual, não é estado do motor)
  let acumGota = 0;
  let acumRelogio = 0;
  let sincTorneira: (a: number) => void = () => {};
  // janela de ações colada ao objeto (px no palco); null = ancorada embaixo
  let acoesEl = $state<HTMLDivElement | undefined>();
  let janela = $state<{ left: number; top: number; w: number; maxH: number } | null>(null);
  let quadroAberto = $state(false);
  let quadroSel = $state(0);
  const QUADROS = dados.bancada3d.quadros;
  const e0 = E0MnO4().toFixed(2).replace('.', ',');
  const textoQuadro = $derived.by(() => {
    const q = QUADROS[quadroSel];
    return `${q.completo.replace('{e0}', e0)}\nFonte: ${q.fonte}`;
  });

  // ---------- lupas montadas dentro da cena (presas ao Erlenmeyer e ao funil) ----------
  const propsLupaErl = $state({ modo: 'titulacao' as const, consumo: 0, excesso: 0, nOxMol: 0, quente: true });
  const propsLupaCristal = $state({ modo: 'complexo' as const });
  const nOxNoFrasco = $derived.by(() => {
    const t = b.tit;
    if (!t) return 0;
    return t.tipo === 'padrao' ? t.massa_g / MM.oxalatoDeSodio : (fracaoOxalatoPrevista(SIM.oxalato_por_Al_verdadeiro, SIM.hidratacao_verdadeira) * t.massa_g) / MM.oxalato;
  });
  $effect(() => {
    const t = b.tit;
    propsLupaErl.consumo = t ? Math.min(1, t.vol_mL / t.veqVerdadeiro_mL) : 0;
    propsLupaErl.excesso = t ? Math.min(1, b.excessoMnO4_mL / 0.4) : 0;
    propsLupaErl.nOxMol = nOxNoFrasco;
    propsLupaErl.quente = t ? t.aquecido : true;
  });

  onMount(() => {
    try {
      cena = criarCenaOxalato(palco);
    } catch {
      erro = 'Este aparelho não conseguiu abrir o 3D (WebGL). Use um navegador com WebGL.';
      return;
    }
    const c = cena;
    c.aoTocar((a) => escolher(a));
    sincTorneira = c.aoGirarTorneira((a) => (abertura = a));
    const m1 = mount(LupaOxalato, { target: c.ancoraLupaErl, props: propsLupaErl });
    const m2 = mount(LupaOxalato, { target: c.ancoraLupaCristal, props: propsLupaCristal });
    c.fabrica.aoQuadro(quadro);
    return () => {
      unmount(m1);
      unmount(m2);
      c.destruir();
    };
  });

  // ---------- laço por quadro: torneira, rosa de cada gota, relógio da simulação ----------
  function quadro(dt: number) {
    const c = cena;
    if (!c) return;
    // relógio: só corre quando há algo esquentando ou esfriando
    acumRelogio += dt;
    if (acumRelogio >= 0.25) {
      const ativo = b.chapa.ligada || b.chapa.T > 26 || b.estufa.ligada || b.estufa.T > 26 || b.bq.local === 'gelo' || Math.abs(b.bq.T - LIM.T_ambiente_C) > 0.5 || (b.tit && b.tit.T > 26);
      if (ativo) b.passarTempo(acumRelogio * (acel ? 10 : 2));
      acumRelogio = 0;
    }
    // torneira
    const fl = fluxoTorneira(abertura);
    if (fl.mLPorSeg > 0 || fl.gotasPorSeg > 0) {
      const m0 = b.mensagem;
      if (!podeTitular()) {
        abertura = 0;
        sincTorneira(0);
      } else if (fl.jato) {
        const dv = fl.mLPorSeg * dt;
        pulso = somarPulso(pulso, dv);
        b.adicionar(dv);
      } else {
        acumGota += fl.gotasPorSeg * dt;
        while (acumGota >= 1) {
          acumGota -= 1;
          c.gota();
          b.adicionar(GOTA_ML);
          pulso = somarPulso(pulso, GOTA_ML);
        }
      }
      if ((b.mensagem !== m0 && b.mensagem?.tipo === 'erro') || b.buretaRestante <= 0) {
        abertura = 0;
        sincTorneira(0);
      }
    }
    pulso = decairPulso(pulso, dt, b.tauDescorar_s);
    const k = corDoErlenmeyer(intensidadeRosa(pulso, b.excessoMnO4_mL, b.rosaFalso));
    c.setCorErlenmeyer(k.cor, k.opacidade);
  }
  function podeTitular(): boolean {
    if (!b.tit) { b.mensagem = { tipo: 'erro', texto: 'Prepare o Erlenmeyer (sólido pesado, água e H₂SO₄) antes de abrir a bureta.' }; return false; }
    if (b.erl.local !== 'bureta') { b.mensagem = { tipo: 'erro', texto: 'O Erlenmeyer não está sob a bureta: o KMnO₄ cairia na bancada. Leve-o para baixo da ponta.' }; return false; }
    return true;
  }

  // ---------- motor → cena ----------
  const bequerConteudo = $derived.by(() => {
    const s = b.passosFeitos.length;
    if (s >= 5) return { vol: 0, txt: 'vazio' };
    let vol = (b.noBequer.KOH ? 30 : 0) + (b.noBequer.acido ? 8 : 0) + (b.noBequer.etanol ? 30 : 0);
    const itens = [b.noBequer.KOH && 'KOH(aq)', b.noBequer.Al && 'Al', b.noBequer.acido && 'H₂C₂O₄', b.noBequer.etanol && 'EtOH'].filter(Boolean);
    if (s === 1 && b.noBequer.KOH) vol = 30;
    return { vol, txt: itens.join(' + ') };
  });
  $effect(() => {
    if (!cena || ocupado) return;
    const s = b.passosFeitos.length;
    cena.setBequer({
      local: b.bq.local,
      volMl: bequerConteudo.vol,
      cor: '#c9e0f1',
      op: 0.5,
      bolhas: b.noBequer.Al && b.noBequer.KOH && !b.bq.dissolvido && b.bq.T >= 50,
      raspas: b.noBequer.Al ? 1 - b.fracDissolucao : 0,
      cristais: s >= 5 || !b.noBequer.etanol ? 0 : Math.min(1, b.bq.geloMin / (LIM.gelo_min * 0.8)),
      T: Math.round(b.bq.T),
      rotulo: bequerConteudo.txt || undefined,
    });
  });
  $effect(() => {
    if (!cena) return;
    const t = b.tit;
    const vol = t && t.acido ? LIM.volume_pre_titulacao_mL + t.vol_mL : 0;
    const k = corDoErlenmeyer(untrack(() => intensidadeRosa(pulso, b.excessoMnO4_mL, b.rosaFalso)));
    cena.setErlenmeyer({ local: b.erl.local, volMl: vol, cor: k.cor, op: k.opacidade, agitando: agit && b.chapa.ligada && b.erl.local === 'chapa' && !!t?.acido, T: Math.round(t?.T ?? LIM.T_ambiente_C), temConteudo: !!t });
  });
  $effect(() => {
    if (!cena) return;
    cena.setChapa({ ligada: b.chapa.ligada, T: Math.round(b.chapa.T), setC: b.chapa.setC, rpm: agit && b.chapa.ligada ? 400 : 0 });
    cena.setTermometro(b.bq.local === 'chapa' ? b.bq.T : b.erl.local === 'chapa' && b.tit ? b.tit.T : b.chapa.T);
  });
  $effect(() => cena?.setGelo(0.8, b.bq.local === 'gelo' ? `banho de gelo · no gelo (≤ ${LIM.T_gelo_C} °C): <b>${fmt(b.bq.geloMin, 0)} min</b>` : null));
  $effect(() => {
    if (!cena || ocupado) return;
    const s = b.passosFeitos.length;
    const cristais = s >= 5 && b.massaProduto === null;
    cena.setFunil({
      filtrando: false,
      vacuo: false,
      torta: cristais ? Math.max(0.15, b.fracCristais) : s >= 2 && s < 5 ? 0.1 : 0,
      corTorta: cristais ? (b.secoAoAr ? '#fbfbf7' : '#eceee8') : '#7d838a',
      papel: s >= 2 && !b.secoAoAr ? 'umido' : 'seco',
      filtrado: s >= 5 ? 0.45 : 0,
      corFiltrado: '#dbe7f3',
    });
    cena.setRotulo('funil', cristais ? (b.secoAoAr ? 'produto seco ao ar' : 'cristais lavados') : null);
  });
  $effect(() => {
    if (!cena) return;
    cena.setEstufa({
      porta: estufaPorta || raioX,
      T: Math.round(b.estufa.T),
      ligada: b.estufa.ligada,
      setC: b.estufa.setC,
      pesaDentro: pesaOnde === 'estufa',
      conteudo: { cor: '#f1f1ea', nivel: b.m0Agua !== null || bal.reag === 'secagem' ? 0.6 : 0 },
    });
  });
  $effect(() => cena?.setPorDentro(raioX));
  $effect(() => cena?.setBureta({ restantes: b.buretaCheia ? b.buretaRestante : 0, torneira: abertura, leitura: b.buretaCheia }));
  $effect(() => {
    if (!cena) return;
    const n: Record<string, number> = { 'ácidos/bases aquosos': 0.1, 'metais pesados': 0.1, 'orgânico não halogenado': 0.1 };
    const mapa: Record<string, string> = { neutralizar: 'ácidos/bases aquosos', redox: 'metais pesados', solvente: 'orgânico não halogenado' };
    for (const r of RESIDUOS) if (b.residuos[r.id] === TRATAMENTO_CERTO[r.id]) n[mapa[TRATAMENTO_CERTO[r.id]]] += 0.22;
    cena.setBombonas(n);
    const s = b.passosFeitos.length;
    const aparece: Record<string, boolean> = { acida: b.padroes.length > 0 || b.amostras.length > 0, kmno4: b.buretaCheia, oxalato: s >= 5, organico: s >= 5 };
    for (const r of RESIDUOS) cena.setResiduo(r.id, aparece[r.id] && b.residuos[r.id] !== TRATAMENTO_CERTO[r.id]);
    cena.setProduto(b.massaProduto !== null);
  });
  // balança: mostra a massa de quem está no prato
  $effect(() => {
    if (!cena) return;
    let item: 'vidro' | 'pesa' | null = null;
    let massa: number | null = null;
    if (pesaOnde === 'balanca') { item = 'pesa'; massa = b.pesagens[b.pesagens.length - 1] ?? null; }
    else if (bal.reag === 'secagem') { item = 'pesa'; massa = bal.massa; }
    else if (bal.reag) { item = 'vidro'; massa = bal.reag === 'produto' ? b.massaProduto ?? b.massaVerdadeiraProduto : bal.massa; }
    const f = bal.reag ? (bal.reag === 'produto' ? 0.8 : bal.massa > 0 ? Math.min(1, 0.18 + Math.sqrt(bal.massa / REF[bal.reag]) * 0.5) : 0) : 0;
    cena.setBalanca({ massa, item, porta: item !== null, po: { f, cor: bal.reag ? COR_PO[bal.reag] : '#ffffff' } });
  });
  $effect(() => cena?.mostrarLupa(lupa));

  // ---------- tutorial: o objeto da vez ganha a seta ----------
  const guia = $derived.by((): { alvo: string | null; texto: string } => {
    if (b.concluido) return { alvo: null, texto: '' };
    const id = b.atual.id;
    const s = b.passosFeitos.length;
    const pesar = (r: 'KOH' | 'Al' | 'acido', nome: string) => {
      if (bal.reag !== r) return { alvo: `frasco-${r}`, texto: `Toque no frasco de ${nome} e pegue uma porção para a balança.` };
      if (b.pesado[r] === null) return { alvo: 'balanca', texto: `Dose ≈ ${fmt(ALVO_PESO[r], 1)} g e anote a massa.` };
      return { alvo: 'balanca', texto: 'Despeje no béquer.' };
    };
    const titular = (tipo: 'padrao' | 'amostra') => {
      const r: Pes = tipo === 'padrao' ? 'padrao' : 'amostra';
      if (!b.tit) {
        if (bal.reag !== r) return { alvo: tipo === 'padrao' ? 'frasco-oxalatoNa' : 'frasco-produto', texto: tipo === 'padrao' ? 'Pegue o oxalato de sódio (padrão primário) para a balança.' : 'Pegue ≈ 0,2 g do produto para a balança.' };
        return { alvo: 'balanca', texto: `Dose ≈ ${fmt(REF[r], 3)} g e passe ao Erlenmeyer.` };
      }
      if (!b.tit.acido) return { alvo: 'frasco-h2so4', texto: 'Ponha água e H₂SO₄ 2 mol/L no Erlenmeyer.' };
      if (!b.tit.aquecido) {
        if (b.erl.local !== 'chapa') return { alvo: 'erlenmeyer', texto: 'Leve o Erlenmeyer à chapa para aquecer a ≈ 60 °C.' };
        if (!b.chapa.ligada) return { alvo: 'chapa', texto: 'Ligue a chapa e ponha a placa em ≈ 70 °C.' };
        return { alvo: 'chapa', texto: `Aquecendo: ${fmt(b.tit.T, 0)} °C (precisa de ≈ 60 °C). Use "Acelerar" para esperar.` };
      }
      if (!b.buretaCheia) return { alvo: 'frasco-kmno4', texto: 'Encha a bureta com KMnO₄ e acerte o zero.' };
      if (b.erl.local !== 'bureta') return { alvo: 'erlenmeyer', texto: 'Leve o Erlenmeyer quente para baixo da bureta.' };
      if (b.rosa && !b.rosaFalso) return { alvo: 'bureta', texto: 'Rosa persistente: anote o ponto final.' };
      return { alvo: 'torneira', texto: 'Gire a torneira: rápido no começo, gota a gota perto do fim. A 1ª gota demora a descorar.' };
    };
    switch (id) {
      case 'sintese': {
        if (s === 0) {
          if (!b.noBequer.KOH) return pesar('KOH', 'KOH');
          if (!b.noBequer.Al) return pesar('Al', 'alumínio');
          if (b.bq.local !== 'chapa') return { alvo: 'bequer', texto: 'Leve o béquer para a chapa.' };
          if (!b.chapa.ligada) return { alvo: 'chapa', texto: 'Ligue a chapa (≈ 100 °C) e deixe ferver: bolhas de H₂.' };
          return { alvo: 'chapa', texto: `Fervendo: ${fmt(b.fracDissolucao * 100, 0)}% do Al dissolvido. Use "Acelerar" para esperar.` };
        }
        if (s === 1) return { alvo: 'buchner', texto: 'Despeje o líquido ainda quente no funil de Büchner.' };
        if (s === 2) return pesar('acido', 'ácido oxálico');
        if (s === 3) {
          if (!b.noBequer.etanol) {
            if (b.bq.T > LIM.T_etanol_max_C) return { alvo: 'bequer', texto: b.bq.local === 'chapa' ? 'Tire o béquer da chapa (leve à bancada) e deixe esfriar.' : `Esfriando (${fmt(b.bq.T, 0)} °C): use "Acelerar" até perto da ambiente.` };
            return { alvo: 'piseta', texto: 'Junte o etanol com a piseta.' };
          }
          if (b.bq.local !== 'gelo') return { alvo: 'bequer', texto: 'Leve o béquer ao banho de gelo.' };
          if (b.bq.geloMin < LIM.gelo_min) return { alvo: 'banho-gelo', texto: `No gelo: ${fmt(b.bq.geloMin, 0)} de ${LIM.gelo_min} min (cristais aparecendo).` };
          return { alvo: 'buchner', texto: 'Filtre os cristais e lave com etanol gelado.' };
        }
        return { alvo: 'buchner', texto: 'Seque o produto ao ar, com o vácuo ligado.' };
      }
      case 'rendimento':
        return bal.reag === 'produto' ? { alvo: 'balanca', texto: 'Anote a massa do produto seco.' } : { alvo: 'buchner', texto: 'Retire o produto seco do funil e leve à balança.' };
      case 'padronizacao': return titular('padrao');
      case 'previsao': return { alvo: 'caderno', texto: 'Abra o caderno e arraste a previsão do volume antes de titular.' };
      case 'amostra': return titular('amostra');
      case 'agua': {
        if (b.m0Agua === null) return bal.reag === 'secagem' ? { alvo: 'balanca', texto: 'Anote ≈ 1,000 g e leve à estufa.' } : { alvo: 'frasco-produto', texto: 'Pegue ≈ 1 g do produto para a balança (pesa-filtro).' };
        if (!b.estufa.ligada || b.estufa.T < LIM.estufa_min_C) return { alvo: 'estufa', texto: b.estufa.ligada ? `Estufa a ${fmt(b.estufa.T, 0)} °C: espere chegar a 120–140 °C ("Acelerar").` : 'Ligue a estufa e ajuste 130 °C.' };
        return { alvo: 'estufa', texto: 'Ciclo de 30 min e pesagem, até a massa ficar constante.' };
      }
      case 'formula': return { alvo: 'caderno', texto: 'Abra o caderno e arraste a fórmula até casar com os seus dados.' };
      default: {
        const f = FICHAS.find((x) => !b.fichasAbertas.includes(x));
        if (f) return { alvo: f === 'etanol' ? 'piseta' : `frasco-${f}`, texto: 'Abra a ficha de segurança (PubChem) de cada reagente.' };
        const r = RESIDUOS.find((x) => b.residuos[x.id] !== TRATAMENTO_CERTO[x.id]);
        return r ? { alvo: r.alvo, texto: 'Escolha cada resíduo e leve ao destino certo.' } : { alvo: null, texto: '' };
      }
    }
  });
  const guiado = $derived(b.modo === 'tutorial' || b.modo === 'demonstracao' || b.ajudaVisivel);
  $effect(() => cena?.destacar(guiado ? guia.alvo : null));

  // ---------- objetos (barra de ações e lista) ----------
  const objetoDe = (a: string) => {
    if (['display', 'tara', 'porta', 'prato', 'vidro-relogio'].includes(a)) return 'balanca';
    if (a.startsWith('chapa') || a === 'termometro') return 'chapa';
    if (['kitassato', 'buchner', 'vacuo'].includes(a)) return 'funil';
    if (a.startsWith('estufa') || a === 'pesa-filtro') return 'estufa';
    if (['suporte', 'bureta'].includes(a)) return 'bureta';
    if (a.startsWith('residuo-') || a === 'pia') return a;
    return a;
  };
  const SOBRE: Record<string, string> = {
    balanca: 'Balança analítica genérica, 4 casas (0,0001 g), com vidro de relógio. Proporção aproximada.',
    bequer: 'Béquer de 100 mL, forma baixa (ISO 3819; proporção aproximada). Aqui ocorrem a dissolução do Al, o oxalato, o etanol e a cristalização.',
    chapa: 'Chapa de aquecimento e agitação (placa Ø 18 cm). O termômetro fica no recipiente que está sobre ela. Superfície quente acima de 50 °C.',
    'banho-gelo': 'Banho de água e gelo (≈ 0 °C) para cristalizar o sal. O roteiro pede cerca de 45 min.',
    funil: 'Funil de Büchner com papel de filtro, kitassato e vácuo (a bomba é só um símbolo).',
    estufa: 'Estufa de secagem com 2 prateleiras (120–140 °C para perder a água de cristalização).',
    bureta: 'Bureta de 50 mL classe A (ISO 385), 0,1 mL por traço, torneira de PTFE e suporte universal. Proporção aproximada.',
    erlenmeyer: 'Erlenmeyer de 250 mL (DIN 12380 / ISO 1773). Recebe o sólido pesado, 30 mL de água e 8 mL de H₂SO₄ 2 mol/L.',
    piseta: 'Piseta com etanol: 30 mL para o béquer e etanol gelado para a lavagem.',
    caderno: 'Seu caderno: dados anotados, a previsão antes da titulação e a fórmula proposta.',
  };
  const ORDEM = [
    ...F3.map((f) => ({ id: `frasco-${f.id}`, nome: f.nome.replace(/ \(.*$/, '').replace('KMnO4 0,02 mol/L', 'KMnO₄ 0,02 mol/L').replace('H2SO4', 'H₂SO₄') })),
    { id: 'frasco-produto', nome: 'Frasco do produto' },
    { id: 'balanca', nome: 'Balança' },
    { id: 'bequer', nome: 'Béquer' },
    { id: 'chapa', nome: 'Chapa e termômetro' },
    { id: 'banho-gelo', nome: 'Banho de gelo' },
    { id: 'funil', nome: 'Funil de Büchner' },
    { id: 'piseta', nome: 'Piseta (etanol)' },
    { id: 'estufa', nome: 'Estufa' },
    { id: 'bureta', nome: 'Bureta' },
    { id: 'erlenmeyer', nome: 'Erlenmeyer' },
    { id: 'caderno', nome: 'Caderno' },
    ...dados.bancada3d.quadros.map((q) => ({ id: q.alvo, nome: `Quadro: ${q.titulo}` })),
  ];
  const resVisiveis = $derived(RESIDUOS.filter((r) => b.residuos[r.id] !== TRATAMENTO_CERTO[r.id] && ({ acida: b.padroes.length > 0 || b.amostras.length > 0, kmno4: b.buretaCheia, oxalato: b.passosFeitos.length >= 5, organico: b.passosFeitos.length >= 5 }[r.id])));
  const sObj = $derived(sel ? objetoDe(sel) : null);

  const idFoco = (a: string) => (a.startsWith('residuo-') || a === 'pia' || a.startsWith('res-') || a.startsWith('frasco-') ? a : objetoDe(a));
  async function posicionarJanela(id: string) {
    if (!cena) return;
    const W = palco.clientWidth;
    const w = Math.min(W < 700 ? W - 16 : 380, W - 16);
    janela = null;
    await tick(); // a janela tem de existir para medir a altura
    const h = Math.min(acoesEl?.offsetHeight ?? 230, palco.clientHeight * 0.6);
    const p = cena.posicaoJanela(id, { w, h });
    if (p && !p.cobre) janela = { left: p.left, top: p.top, w, maxH: palco.clientHeight - p.top - 8 };
  }
  function abrirQuadro(a: string) {
    quadroSel = Math.max(0, QUADROS.findIndex((q) => q.alvo === a));
    quadroAberto = true;
  }
  async function escolher(a: string | null) {
    sel = a;
    janela = null;
    // a lupa só acompanha o Erlenmeyer e o funil; ao trocar de objeto ela fecha
    if (lupa && a !== 'erlenmeyer' && a !== 'funil') lupa = null;
    if (!cena || !a) return;
    if (a.startsWith('quadro-')) { sel = null; abrirQuadro(a); return; }
    if (a === 'torneira') { cena.focar('titulacao'); return; }
    if (a.startsWith('residuo-') || a === 'pia') {
      const d = DESTINOS.find((x) => x.alvo === a);
      if (d && resSel) despejarResiduo(resSel, d.tratamento);
    }
    const o = objetoDe(a);
    if (o.startsWith('res-')) resSel = RESIDUOS.find((r) => r.alvo === o)?.id ?? null;
    const id = idFoco(a);
    await cena.focarObjeto(id);
    if (sel !== a) return; // o aluno já tocou noutro objeto
    await posicionarJanela(id);
  }
  const nomeObjeto = (o: string) => ORDEM.find((x) => x.id === o)?.nome ?? RESIDUOS.find((r) => r.alvo === o)?.nome ?? (o.startsWith('residuo-') ? 'Bombona de resíduo' : o === 'pia' ? 'Pia' : o);

  // ---------- ações: pesagem ----------
  function pegar(r: Pes) {
    if (bal.reag && bal.reag !== r) { b.mensagem = { tipo: 'erro', texto: `A balança está com ${NOME_PES[bal.reag]}: anote e despeje (ou esvazie) antes de pegar outro reagente.` }; return; }
    if ((r === 'padrao' || r === 'amostra') && b.tit) { b.mensagem = { tipo: 'aviso', texto: 'Já há sólido neste Erlenmeyer: termine esta titulação antes.' }; return; }
    if (r === 'secagem' && b.m0Agua !== null) { b.mensagem = { tipo: 'aviso', texto: 'A amostra para a estufa já foi pesada.' }; return; }
    if (bal.reag !== r) bal = { reag: r, massa: 0 };
    b.mensagem = { tipo: 'aviso', texto: `Vá à balança: dose ≈ ${fmt(REF[r], r === 'padrao' || r === 'amostra' ? 3 : 1)} g com o controle da barra.` };
    escolher('balanca');
  }
  const passo = (d: number) => (bal.massa = Math.max(0, Math.round((bal.massa + d) * 1e4) / 1e4));
  function anotarMassa() {
    const r = bal.reag;
    if (r === 'Al' || r === 'KOH' || r === 'acido') b.pesarReagente(r, bal.massa);
  }
  function despejar() {
    const r = bal.reag;
    if (r !== 'Al' && r !== 'KOH' && r !== 'acido') return;
    if (b.pesado[r] === null || Math.abs((b.pesado[r] ?? 0) - bal.massa) > 1e-6) anotarMassa();
    b.despejarNoBequer(r);
    if (b.noBequer[r]) bal = { reag: null, massa: 0 };
  }
  function ParaErlenmeyer() {
    const r = bal.reag;
    if (r !== 'padrao' && r !== 'amostra') return;
    if (b.erl.local === 'bureta') { b.mensagem = { tipo: 'erro', texto: 'Tire o Erlenmeyer de baixo da bureta antes de pôr o sólido.' }; return; }
    b.iniciarTitulacao(r, bal.massa);
    if (b.tit) bal = { reag: null, massa: 0 };
  }
  function aEstufa() {
    if (bal.reag !== 'secagem') return;
    b.iniciarSecagem(bal.massa);
    if (b.m0Agua !== null) { bal = { reag: null, massa: 0 }; pesaOnde = 'estufa'; }
  }
  function anotarProduto() {
    if (bal.reag !== 'produto') return;
    b.pesarProduto();
    bal = { reag: null, massa: 0 };
  }
  function retirarProduto() {
    if (!b.secoAoAr) { b.mensagem = { tipo: 'erro', texto: 'O produto ainda está úmido de etanol: seque ao ar antes de pesar.' }; return; }
    if (b.massaProduto !== null) { b.mensagem = { tipo: 'aviso', texto: 'O produto já foi pesado e está no frasco.' }; return; }
    if (bal.reag && bal.reag !== 'produto') { b.mensagem = { tipo: 'erro', texto: 'Esvazie a balança antes.' }; return; }
    bal = { reag: 'produto', massa: 0 };
    escolher('balanca');
  }

  // ---------- ações: processo ----------
  async function filtrarQuente() {
    if (ocupado) return;
    ocupado = true;
    const antes = b.passosFeitos.length;
    b.filtrarQuente();
    if (b.passosFeitos.length === antes) { ocupado = false; return; }
    await cena?.filtrar({ volMl: 30, corFiltrado: '#c9e0f1', devolver: true, torta: 0.1, corTorta: '#7d838a' });
    ocupado = false;
  }
  async function filtrarFinal() {
    if (ocupado) return;
    ocupado = true;
    const antes = b.passosFeitos.length;
    b.filtrarFinal();
    if (b.passosFeitos.length === antes) { ocupado = false; return; }
    await cena?.filtrar({ volMl: 68, corFiltrado: '#dbe7f3', devolver: false, torta: Math.max(0.15, b.fracCristais), corTorta: '#eceee8' });
    ocupado = false;
  }
  function cicloEstufa() {
    if (b.m0Agua === null) { b.mensagem = { tipo: 'erro', texto: 'Pese a amostra (≈ 1 g) e leve à estufa antes.' }; return; }
    if (b.massaConstante) { b.mensagem = { tipo: 'aviso', texto: 'A massa já está constante.' }; return; }
    const n = b.pesagens.length;
    pesaOnde = 'estufa';
    estufaPorta = true;
    b.aquecerCiclo();
    setTimeout(() => (estufaPorta = false), cena?.reduzirMovimento ? 50 : 700);
    if (b.pesagens.length > n) pesaOnde = 'balanca';
  }
  function mudarSetEstufa(v: number) { b.ligarEstufa(b.estufa.ligada, v); }
  function mudarSetChapa(v: number) { b.ligarChapa(b.chapa.ligada, v); }
  function girar(v: number) { abertura = v; sincTorneira(v); }
  function dosar(mL: number) {
    if (!podeTitular()) return;
    cena?.gota();
    b.adicionar(mL);
    pulso = somarPulso(pulso, mL);
  }
  function anotarPonto() {
    b.anotarPontoFinal();
    if (!b.tit) { abertura = 0; sincTorneira(0); pulso = 0; }
  }
  function verLupa(q: 'erl' | 'cristal') {
    lupa = lupa === q ? null : q;
    if (lupa) { const id = q === 'erl' ? 'erlenmeyer' : 'funil'; sel = id; void escolher(id); }
  }
  function despejarResiduo(id: string, tratamento: string) {
    b.destinar(id, tratamento);
    if (b.residuos[id] === TRATAMENTO_CERTO[id]) { resSel = null; b.mensagem = { tipo: 'certo', texto: 'Destino certo.' }; }
  }
  function levarErl(l: 'mesa' | 'chapa' | 'bureta') {
    b.moverErlenmeyer(l);
    abertura = 0;
    sincTorneira(0);
    if (b.erl.local === l) void escolher(l === 'bureta' ? 'bureta' : l === 'chapa' ? 'chapa' : 'erlenmeyer');
  }
  function levarBq(l: 'mesa' | 'chapa' | 'gelo') {
    b.moverBequer(l);
    if (b.bq.local === l) void escolher(l === 'gelo' ? 'banho-gelo' : l === 'chapa' ? 'chapa' : 'bequer');
  }

  // ---------- demonstração: passos narrados, câmera acompanhando o objeto da etapa ----------
  let reprodutor = $state<ReturnType<typeof ReprodutorDemonstracao> | undefined>();
  const feitos = new Set<number>();
  const passosDemo = $derived.by<PassoDemo[]>(() => {
    if (b.modo !== 'demonstracao') return [];
    return untrack(() =>
      b.roteiroNarrado().map((p, k) => ({
        legenda: p.legenda,
        camera: p.objeto,
        executar() {
          if (k === 0 && feitos.size) { feitos.clear(); b.recomecar(); b.trocarModo('demonstracao'); }
          if (feitos.has(k)) return; // "voltar" só revê a legenda e a câmera; o estado do motor não desfaz
          feitos.add(k);
          p.acoes.forEach((f) => f());
        },
      })),
    );
  });
  function cameraDemo(obj: string) {
    sel = obj;
    janela = null;
    void cena?.focarObjeto(obj);
  }
  $effect(() => { if (b.modo !== 'demonstracao') { feitos.clear(); reprodutor?.parar(); } });

  // ---------- rótulos: só os do objeto escolhido, do da etapa e dos recipientes em uso ----------
  const ROT = (o: string) => (o === 'banho-gelo' ? 'gelo' : o);
  $effect(() => {
    if (!cena) return;
    const e = b.concluido ? '' : b.atual.id;
    const lista = new Set<string>();
    if (sObj) lista.add(ROT(sObj));
    if (guiado && guia.alvo) lista.add(ROT(objetoDe(guia.alvo)));
    if (e === 'sintese' || e === 'rendimento') { lista.add('bequer'); lista.add('gelo'); lista.add('funil'); }
    if (e === 'padronizacao' || e === 'amostra') { lista.add('erlenmeyer'); lista.add('bureta'); }
    if (e === 'agua') lista.add('estufa');
    if (e === 'seguranca') { RESIDUOS.forEach((r) => lista.add(r.alvo)); lista.add('pia'); }
    lista.add('caderno');
    cena.rotulosRelevantes([...lista], sObj ? [sObj] : []);
  });

  const dicaPassoAtual = $derived(guia.texto);
  const tutorialAtivo = $derived(!b.concluido && guiado && b.modo !== 'demonstracao');
</script>

<div class="bancada3d">
  <div class="palco" bind:this={palco}>
    {#if erro}<p class="erro-3d" role="alert">{erro}</p>{/if}

    <!-- faixa de cima: balão do tutorial + câmera -->
    <div class="topo-palco">
      {#if tutorialAtivo}
        <div class="balao" aria-live="polite">
          <p><strong>{b.atual.titulo}.</strong> {dicaPassoAtual}</p>
          <details>
            <summary class="legenda">Por quê?</summary>
            <p class="legenda">{b.atual.instrucao}</p>
          </details>
        </div>
      {:else}
        <span></span>
      {/if}
      <div class="cantos" role="group" aria-label="Câmera e tempo">
        <button type="button" class="mini" onclick={() => { sel = null; janela = null; cena?.liberarTransparencias(); cena?.focar('geral'); }}>Visão geral</button>
        <button type="button" class="mini" aria-pressed={raioX} onclick={() => { raioX = !raioX; if (raioX) cena?.focar('dentro'); }}>{raioX ? 'Fechar a estufa' : 'Por dentro'}</button>
        <button type="button" class="mini" aria-pressed={acel} onclick={() => (acel = !acel)} aria-label={`Relógio da simulação: ${fmt(b.relogioMin, 0)} minutos. ${acel ? 'Acelerado, toque para voltar' : 'Toque para acelerar'}`}>⏱ {fmt(b.relogioMin, 0)} min{acel ? ' ×5' : ''}</button>
      </div>
    </div>

    {#if b.mensagem}
      <p class={`msg ${b.mensagem.tipo}`} role="status">{b.mensagem.texto}</p>
    {/if}

    <!-- barra de ações do objeto tocado -->
    {#if sObj && b.modo !== 'demonstracao'}
      <div class="acoes" bind:this={acoesEl} style={janela ? `left:${janela.left}px;top:${janela.top}px;width:${janela.w}px;max-height:${janela.maxH}px;right:auto;bottom:auto` : ''} role="region" aria-label={`Ações: ${nomeObjeto(sObj)}`}>
        <div class="acoes-topo">
          <strong>{nomeObjeto(sObj)}</strong>
          <button type="button" class="fechar" aria-label="Fechar ações" onclick={() => { sel = null; janela = null; cena?.liberarTransparencias(); }}>×</button>
        </div>
        {#if SOBRE[sObj]}<p class="legenda">{SOBRE[sObj]}</p>{/if}
        <div class="botoes">
          {#if sObj.startsWith('frasco-')}
            {@const id = sObj.slice(7)}
            {#if id === 'Al' || id === 'KOH' || id === 'acido' || id === 'oxalatoNa'}
              <button type="button" class="botao botao-principal" onclick={() => pegar(id === 'oxalatoNa' ? 'padrao' : (id as Pes))}>Pegar com a espátula e pôr no vidro de relógio</button>
            {:else if id === 'produto'}
              <button type="button" class="botao botao-principal" onclick={() => pegar(b.atual.id === 'agua' ? 'secagem' : 'amostra')}>Pegar uma amostra do produto</button>
            {:else if id === 'kmno4'}
              <button type="button" class="botao botao-principal" onclick={() => { b.encherBureta(); b.mensagem = { tipo: 'certo', texto: 'Bureta cheia de KMnO₄ 0,02 mol/L e zerada.' }; void escolher('bureta'); }}>Encher a bureta e zerar</button>
            {:else if id === 'h2so4'}
              <button type="button" class="botao botao-principal" onclick={() => b.adicionarAcidoErlenmeyer()}>Pôr 30 mL de água e 8 mL no Erlenmeyer</button>
            {/if}
            {#if id !== 'produto'}
              {@const f = F3.find((x) => x.id === id)}
              {#if f}<a class="botao botao-secundario" href={urlFicha(f.ficha)} target="_blank" rel="noopener" onclick={() => b.abrirFicha(id)}>Ficha de segurança (PubChem)</a>{/if}
            {/if}
          {:else if sObj === 'piseta'}
            <button type="button" class="botao botao-principal" onclick={() => b.adicionarEtanol()}>Pôr 30 mL de etanol no béquer</button>
            <a class="botao botao-secundario" href={urlFicha('etanol')} target="_blank" rel="noopener" onclick={() => b.abrirFicha('etanol')}>Ficha de segurança (PubChem)</a>
          {:else if sObj === 'balanca'}
            {#if !bal.reag}
              <p class="legenda">Prato vazio. Toque num frasco de sólido e pegue uma porção.</p>
            {:else if bal.reag === 'produto'}
              <p class="mono">produto seco: {fmt(b.massaProduto ?? b.massaVerdadeiraProduto, 4)} g</p>
              <button type="button" class="botao botao-principal" onclick={anotarProduto}>Anotar a massa e guardar no frasco</button>
            {:else}
              <label class="faixa">
                <span>Dosar {NOME_PES[bal.reag]}: <span class="mono">{fmt(bal.massa, 4)} g</span> (roteiro ≈ {fmt(REF[bal.reag], bal.reag === 'padrao' || bal.reag === 'amostra' ? 3 : bal.reag === 'secagem' ? 3 : 1)} g)</span>
                <input type="range" min="0" max={REF[bal.reag] * 2.2} step={REF[bal.reag] / 400} value={bal.massa} oninput={(e) => (bal.massa = Math.round(Number((e.currentTarget as HTMLInputElement).value) * 1e4) / 1e4)} aria-label={`Massa de ${NOME_PES[bal.reag]} no vidro de relógio`} />
              </label>
              <div class="botoes" role="group" aria-label="Ajuste fino da massa">
                {#each [-0.01, -0.001, 0.001, 0.01] as d}<button type="button" class="mini" onclick={() => passo(d)}>{d > 0 ? '+' : '−'}{fmt(Math.abs(d), 3)} g</button>{/each}
                <button type="button" class="mini" onclick={() => (bal = { reag: bal.reag, massa: 0 })}>Zerar</button>
              </div>
              {#if bal.reag === 'Al' || bal.reag === 'KOH' || bal.reag === 'acido'}
                <button type="button" class="botao botao-secundario" onclick={anotarMassa}>Anotar a massa no caderno</button>
                <button type="button" class="botao botao-principal" onclick={despejar}>Despejar no béquer</button>
              {:else if bal.reag === 'padrao' || bal.reag === 'amostra'}
                <button type="button" class="botao botao-principal" onclick={ParaErlenmeyer}>Anotar e passar ao Erlenmeyer</button>
              {:else if bal.reag === 'secagem'}
                <button type="button" class="botao botao-principal" onclick={aEstufa}>Anotar e levar à estufa</button>
              {/if}
              <button type="button" class="botao botao-secundario" onclick={() => (bal = { reag: null, massa: 0 })}>Devolver ao frasco</button>
            {/if}
            {#if pesaOnde === 'balanca'}<p class="mono">pesa-filtro: {fmt(b.pesagens[b.pesagens.length - 1] ?? 0, 4)} g</p>{/if}
          {:else if sObj === 'bequer'}
            <p class="mono">T = {fmt(b.bq.T, 0)} °C · {bequerConteudo.txt || 'vazio'}</p>
            <div class="botoes" role="group" aria-label="Levar o béquer para">
              <button type="button" class="botao botao-secundario" disabled={b.bq.local === 'chapa'} onclick={() => levarBq('chapa')}>Levar à chapa</button>
              <button type="button" class="botao botao-secundario" disabled={b.bq.local === 'gelo'} onclick={() => levarBq('gelo')}>Levar ao banho de gelo</button>
              <button type="button" class="botao botao-secundario" disabled={b.bq.local === 'mesa'} onclick={() => levarBq('mesa')}>Levar à bancada</button>
            </div>
          {:else if sObj === 'chapa'}
            <p class="mono">placa {fmt(b.chapa.T, 0)} °C · ajuste {fmt(b.chapa.setC, 0)} °C · {b.chapa.ligada ? 'ligada' : 'desligada'}</p>
            <button type="button" class="botao botao-principal" aria-pressed={b.chapa.ligada} onclick={() => b.ligarChapa(!b.chapa.ligada)}>{b.chapa.ligada ? 'Desligar a chapa' : 'Ligar a chapa'}</button>
            <label class="faixa">
              <span>Temperatura da placa: <span class="mono">{fmt(b.chapa.setC, 0)} °C</span></span>
              <input type="range" min="30" max="150" step="5" value={b.chapa.setC} oninput={(e) => mudarSetChapa(Number((e.currentTarget as HTMLInputElement).value))} aria-label="Temperatura da placa da chapa" />
            </label>
            <button type="button" class="mini" aria-pressed={agit} onclick={() => (agit = !agit)}>Agitação {agit ? 'ligada' : 'desligada'}</button>
            <p class="legenda">Para ferver o Al/KOH: ≈ 100 °C. Para aquecer o Erlenmeyer a ≈ 60 °C: ≈ 70 °C.</p>
          {:else if sObj === 'banho-gelo'}
            <p class="mono">≈ 0 °C · béquer: {b.bq.local === 'gelo' ? `${fmt(b.bq.T, 0)} °C, ${fmt(b.bq.geloMin, 0)} min a ≤ ${LIM.T_gelo_C} °C` : 'fora do banho'}</p>
            <button type="button" class="botao botao-principal" disabled={b.bq.local === 'gelo'} onclick={() => levarBq('gelo')}>Levar o béquer ao banho</button>
            <p class="legenda">O roteiro pede cerca de {LIM.gelo_min} min no gelo. Use "Acelerar" para esperar.</p>
          {:else if sObj === 'funil'}
            {@const s = b.passosFeitos.length}
            <div class="botoes">
              <button type="button" class="botao botao-principal" disabled={ocupado || s !== 1} onclick={filtrarQuente}>Despejar o béquer quente e filtrar</button>
              <button type="button" class="botao botao-principal" disabled={ocupado || s !== 3} onclick={filtrarFinal}>Filtrar os cristais e lavar (etanol gelado)</button>
              <button type="button" class="botao botao-secundario" disabled={s !== 5 || b.secoAoAr} onclick={() => b.secarAoAr()}>Secar ao ar (vácuo)</button>
              <button type="button" class="botao botao-secundario" disabled={!b.secoAoAr || b.massaProduto !== null} onclick={retirarProduto}>Retirar o produto e levar à balança</button>
              <button type="button" class="botao botao-secundario" aria-pressed={lupa === 'cristal'} onclick={() => verLupa('cristal')}>{lupa === 'cristal' ? 'Fechar a lupa' : 'Lupa molecular: [Al(C₂O₄)₃]³⁻'}</button>
            </div>
            {#if b.avisosProcesso.length}<p class="legenda">Perdas até agora: {b.avisosProcesso.length} (rendimento × {fmt(b.fatorProcesso, 2)}).</p>{/if}
          {:else if sObj === 'estufa'}
            <p class="mono">T = {fmt(b.estufa.T, 0)} °C · ajuste {fmt(b.estufa.setC, 0)} °C · {b.estufa.ligada ? 'ligada' : 'desligada'}</p>
            <button type="button" class="botao botao-secundario" aria-pressed={b.estufa.ligada} onclick={() => b.ligarEstufa(!b.estufa.ligada)}>{b.estufa.ligada ? 'Desligar a estufa' : 'Ligar a estufa'}</button>
            <label class="faixa">
              <span>Temperatura: <span class="mono">{fmt(b.estufa.setC, 0)} °C</span> (roteiro 120–140 °C)</span>
              <input type="range" min="60" max="160" step="5" value={b.estufa.setC} oninput={(e) => mudarSetEstufa(Number((e.currentTarget as HTMLInputElement).value))} aria-label="Temperatura da estufa" />
            </label>
            <button type="button" class="botao botao-principal" onclick={cicloEstufa}>Ciclo de {LIM.ciclo_estufa_min} min: aquecer, retirar e pesar</button>
            {#if b.pesagens.length}<p class="mono">pesagens (g): {b.pesagens.map((p) => fmt(p, 4)).join(' → ')}{b.massaConstante ? ' · massa constante ✓' : ''}</p>{/if}
          {:else if sObj === 'bureta' || sObj === 'torneira'}
            <p class="mono">V gasto = {fmt(b.buretaGasto, 2)} mL{b.tit ? ` · no Erlenmeyer: ${fmt(b.tit.vol_mL, 2)} mL` : ''}{b.buretaCheia ? '' : ' · bureta vazia (use o frasco de KMnO₄)'}</p>
            <label class="faixa">
              <span>Torneira: <span class="mono">{abertura < 0.12 ? 'fechada' : abertura < 0.75 ? 'pingando' : 'jato'}</span> (arraste a torneira na cena ou use este controle)</span>
              <input type="range" min="0" max="1" step="0.01" value={abertura} oninput={(e) => girar(Number((e.currentTarget as HTMLInputElement).value))} aria-label="Abertura da torneira da bureta: fechada à esquerda, jato à direita" />
            </label>
            <div class="botoes" role="group" aria-label="Dosagem por botões">
              <button type="button" class="mini" onclick={() => dosar(GOTA_ML)}>1 gota (0,05 mL)</button>
              <button type="button" class="mini" onclick={() => dosar(0.5)}>+0,5 mL</button>
              <button type="button" class="mini" onclick={() => dosar(1)}>+1 mL</button>
              <button type="button" class="mini" onclick={() => girar(0)}>Fechar a torneira</button>
            </div>
            <button type="button" class="botao botao-principal" onclick={anotarPonto}>Anotar o ponto final no caderno</button>
          {:else if sObj === 'erlenmeyer'}
            <p class="mono">{b.tit ? `${b.tit.tipo === 'padrao' ? 'padrão' : 'amostra'} ${fmt(b.tit.massa_g, 4)} g · ${b.tit.acido ? 'com H₂SO₄' : 'só o sólido'} · T = ${fmt(b.tit.T, 0)} °C · ${fmt(b.tit.vol_mL, 2)} mL de KMnO₄` : 'vazio'}</p>
            <div class="botoes" role="group" aria-label="Levar o Erlenmeyer para">
              <button type="button" class="botao botao-secundario" disabled={b.erl.local === 'chapa'} onclick={() => levarErl('chapa')}>Levar à chapa</button>
              <button type="button" class="botao botao-secundario" disabled={b.erl.local === 'bureta'} onclick={() => levarErl('bureta')}>Levar sob a bureta</button>
              <button type="button" class="botao botao-secundario" disabled={b.erl.local === 'mesa'} onclick={() => levarErl('mesa')}>Levar à bancada</button>
            </div>
            <div class="botoes">
              <button type="button" class="botao botao-secundario" aria-pressed={lupa === 'erl'} onclick={() => verLupa('erl')}>{lupa === 'erl' ? 'Fechar a lupa' : 'Lupa molecular'}</button>
              {#if b.tit}<button type="button" class="botao botao-secundario" onclick={() => b.esvaziarErlenmeyer()}>Esvaziar (perde a pesagem)</button>{/if}
            </div>
          {:else if sObj === 'caderno'}
            <div class="caderno-dados mono">
              {#if b.pesado.KOH !== null || b.pesado.Al !== null || b.pesado.acido !== null}<p>pesados: KOH {b.pesado.KOH !== null ? fmt(b.pesado.KOH, 4) : '—'} g · Al {b.pesado.Al !== null ? fmt(b.pesado.Al, 4) : '—'} g · H₂C₂O₄ {b.pesado.acido !== null ? fmt(b.pesado.acido, 4) : '—'} g</p>{/if}
              {#if b.massaProduto !== null}<p>produto: {fmt(b.massaProduto, 4)} g ({fmt(b.rendimentoPct ?? 0, 1)}% do teórico)</p>{/if}
              {#each b.padroes as p, k}<p>padrão {k + 1}: {fmt(p.massa_g, 4)} g → {fmt(p.volume_mL, 2)} mL</p>{/each}
              {#if b.cKMnO4 !== null}<p>c(KMnO₄) = {fmt(b.cKMnO4, 4)} mol/L</p>{/if}
              {#each b.amostras as p, k}<p>amostra {k + 1}: {fmt(p.massa_g, 4)} g → {fmt(p.volume_mL, 2)} mL</p>{/each}
              {#if b.wOxalatoMedida !== null}<p>oxalato no produto: {fmt(100 * b.wOxalatoMedida, 1)}%</p>{/if}
              {#if b.fAguaMedida !== null}<p>água: {fmt(100 * b.fAguaMedida, 1)}%</p>{/if}
            </div>
            <details open={b.atual.id === 'previsao'}>
              <summary>Prever o volume antes de titular a amostra</summary>
              <PrevisaoOxalato {b} />
            </details>
            <details open={b.atual.id === 'formula'}>
              <summary>Propor a fórmula do sal</summary>
              <FormulaOxalato {b} />
            </details>
          {:else if sObj.startsWith('res-')}
            {@const r = RESIDUOS.find((x) => x.alvo === sObj)}
            <p class="legenda">Resíduo: {r?.nome}. Escolha o destino (ou toque na bombona na cena):</p>
            <div class="botoes" role="group" aria-label="Destino do resíduo">
              {#each DESTINOS as d}<button type="button" class="botao botao-secundario" onclick={() => r && despejarResiduo(r.id, d.tratamento)}>{d.nome}</button>{/each}
            </div>
          {:else if sObj.startsWith('residuo-') || sObj === 'pia'}
            <p class="legenda">{resSel ? `Resíduo escolhido: ${RESIDUOS.find((x) => x.id === resSel)?.nome}.` : 'Toque primeiro num resíduo (béquer na frente) e depois no destino.'}</p>
          {/if}
        </div>
      </div>
    {/if}
  </div>

  {#if b.modo === 'demonstracao'}
    <ReprodutorDemonstracao bind:this={reprodutor} passos={passosDemo} aoCamera={cameraDemo} />
  {/if}
  <QuadroAmpliado titulo={QUADROS[quadroSel].titulo} texto={textoQuadro} bind:aberto={quadroAberto} />

  <!-- lista de objetos: o mesmo que tocar na cena (teclado e leitor de tela) -->
  <div class="lista" role="toolbar" aria-label="Objetos da bancada">
    {#each ORDEM as o}
      <button type="button" class="mini" class:proximo={guiado && guia.alvo !== null && (objetoDe(guia.alvo) === o.id || (o.id === 'chapa' && guia.alvo === 'chapa') || (o.id === 'bureta' && guia.alvo === 'torneira') || (o.id === 'funil' && guia.alvo === 'buchner') || (o.id === 'banho-gelo' && guia.alvo === 'banho-gelo'))} aria-pressed={sObj === o.id} onclick={() => escolher(o.id)}>{o.nome}</button>
    {/each}
    {#each resVisiveis as r}
      <button type="button" class="mini" class:proximo={guiado && guia.alvo === r.alvo} aria-pressed={sObj === r.alvo} onclick={() => escolher(r.alvo)}>Resíduo: {r.nome}</button>
    {/each}
  </div>
  <p class="legenda">
    Peças genéricas, sem marca, de proporção aproximada (as medidas estão em <code>src/data/lab/</code>; o que falta conferir em norma ou catálogo está marcado
    <code>[PENDENTE_FONTE]</code>). Arraste para girar a câmera; arraste a torneira da bureta para abri-la. O relógio é acelerado: 1 s ≈ 2 min (×5 com "Acelerar").
  </p>
</div>

<style>
  .bancada3d { display: grid; gap: var(--espaco-2); }
  .palco { position: relative; width: 100%; height: min(78vh, 720px); min-height: calc(var(--espaco-6) * 7); border-radius: var(--raio-md); overflow: hidden; background: var(--fundo); touch-action: none; }
  .palco :global(canvas) { display: block; }
  .palco :global(.camada-rotulos) { position: absolute; inset: 0; z-index: 1; pointer-events: none; }
  .palco :global(.rotulo-vivo) { background: var(--superficie); color: var(--texto); border: var(--borda-fina) solid var(--borda); border-radius: var(--raio-pilula); padding: 2px var(--espaco-2); font-family: var(--fonte-texto); font-size: var(--tamanho-legenda); white-space: nowrap; opacity: 0.92; }
  .palco :global(.rotulo-vivo.balao) { padding: 0 var(--espaco-1); }
  .palco :global(.rotulo-vivo b) { font-family: var(--fonte-mono); font-weight: 500; }
  .palco :global(.ancora-lupa) { pointer-events: auto; width: min(270px, 46vw); padding: var(--espaco-2); border-radius: var(--raio-sm); background: var(--superficie); border: var(--borda-fina) solid var(--destaque); }
  .topo-palco { position: absolute; z-index: 3; top: var(--espaco-2); left: var(--espaco-2); right: var(--espaco-2); display: flex; gap: var(--espaco-2); align-items: start; justify-content: space-between; pointer-events: none; }
  .topo-palco > * { pointer-events: auto; }
  .balao { flex: 1 1 auto; min-width: 0; max-width: 440px; max-height: 40%; overflow: auto; padding: var(--espaco-2) var(--espaco-3); border-radius: var(--raio-sm); background: var(--superficie); border: var(--borda-fina) solid var(--borda); display: grid; gap: var(--espaco-1); }
  .balao p { margin: 0; }
  .cantos { flex: none; display: flex; flex-direction: column; gap: var(--espaco-1); align-items: end; }
  .msg { position: absolute; z-index: 3; left: 50%; transform: translateX(-50%); top: calc(var(--espaco-6) * 2.1); margin: 0; max-width: min(520px, calc(100% - var(--espaco-4))); padding: var(--espaco-2) var(--espaco-3); border-radius: var(--raio-sm); }
  .msg.erro { background: var(--erro-suave); color: var(--erro); }
  .msg.aviso { background: var(--aviso-suave); color: var(--aviso); }
  .msg.certo { background: var(--destaque-suave); color: var(--destaque-texto); }
  .acoes { position: absolute; z-index: 3; left: var(--espaco-2); right: var(--espaco-2); bottom: var(--espaco-2); max-width: 600px; max-height: 58%; overflow: auto; padding: var(--espaco-2) var(--espaco-3); border-radius: var(--raio-md); background: var(--superficie); border: var(--borda-fina) solid var(--borda); display: grid; gap: var(--espaco-1); }
  .acoes p { margin: 0; }
  .acoes-topo { display: flex; justify-content: space-between; align-items: center; }
  .fechar { min-width: var(--altura-toque); min-height: var(--altura-toque); border: 0; background: none; color: var(--texto-secundario); font-size: var(--tamanho-h3); cursor: pointer; }
  .botoes { display: flex; flex-wrap: wrap; gap: var(--espaco-2); align-items: center; }
  .botoes a.botao { text-decoration: none; display: inline-flex; align-items: center; }
  .faixa { display: grid; gap: var(--espaco-1); flex: 1 1 240px; }
  .faixa input { accent-color: var(--destaque); }
  .caderno-dados p { margin: 0; }
  details summary { cursor: pointer; min-height: var(--altura-toque); display: flex; align-items: center; }
  .lista { display: flex; gap: var(--espaco-1); overflow-x: auto; padding-bottom: var(--espaco-1); }
  .mini { flex: none; min-height: var(--altura-toque); padding: 0 var(--espaco-3); border: var(--borda-fina) solid var(--borda); border-radius: var(--raio-pilula); background: var(--superficie); color: var(--texto); font: inherit; font-size: var(--tamanho-rotulo); cursor: pointer; }
  .mini[aria-pressed='true'] { outline: var(--contorno-foco) solid var(--destaque); }
  .mini.proximo { border-color: var(--destaque); color: var(--destaque-texto); background: var(--destaque-suave); }
  .erro-3d { padding: var(--espaco-4); }
  @media (max-width: 700px) {
    .palco { height: 76vh; }
    .balao summary { min-height: var(--altura-toque); }
    .acoes { max-height: 34%; font-size: 0.85rem; }
    .balao { font-size: 0.85rem; max-height: 26%; }
    .acoes :global(.mono) { font-size: 0.8rem; }
    .msg { top: calc(var(--espaco-6) * 2.6); }
  }
</style>
