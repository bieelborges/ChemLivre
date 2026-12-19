<script lang="ts">
  // ============================================================
  // Bancada3DTitulacao.svelte — a bancada 3D da titulação ácido-base (A-2).
  // Liga o MOTOR (src/lab/motor/titulacao-acido-base.svelte.ts) à CENA
  // (src/lab/cena/cenaTitulacao.ts). O aluno toca num objeto e a barra de
  // ações mostra o que dá para fazer com ele; tudo também funciona pela
  // lista de objetos (teclado e leitor de tela). Só é baixado no clique.
  // ============================================================
  import { mount, onMount, tick, unmount } from 'svelte';
  import dados from '../../../data/lab/titulacao-acido-base.json';
  import { url } from '../../../lib/caminhos';
  import { criarCenaTitulacao, type CenaTitulacao, type EstadoCena } from '../../../lab/cena/cenaTitulacao';
  import { N_REPLICAS, SIM, TRATAMENTOS, V_BURETA_mL, type BancadaTitulacao } from '../../../lab/motor/titulacao-acido-base.svelte';
  import { corDaTitulacao, emJanelaDoBCG, rosaVisivel } from '../../../lab/modelos/titulacao-acido-base';
  import LupaTitulacao from './LupaTitulacao.svelte';
  import ReprodutorDemonstracao from './ReprodutorDemonstracao.svelte';

  // aoQuadro: a tela-mãe abre o quadro ampliado (alvo 'quadro-1'…'quadro-4')
  let { b, aoQuadro }: { b: BancadaTitulacao; aoQuadro: (alvo: string) => void } = $props();

  const fmt = (x: number, c: number) => x.toFixed(c).replace('.', ',').replace('-', '−');
  const reduz = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const esperar = (ms: number) => new Promise<void>((r) => setTimeout(r, reduz ? 40 : ms));
  const links = dados.reagentes_seguranca.lista;
  const ficha: Record<string, number> = { 'frasco-khp': 0, 'frasco-naoh': 1, 'frasco-h3po4': 2, 'frasco-bcg': 3, 'frasco-pp': 4 };

  let palco: HTMLDivElement;
  let cena = $state<CenaTitulacao | null>(null);
  let erro = $state('');
  let sel = $state<string | null>(null);
  let lupa = $state(false);
  let ocupado = $state(false);
  let janelaEl = $state<HTMLDivElement | null>(null);
  let janela = $state<{ left: number; top: number; maxH: number; maxW: number } | null>(null);
  let rep: { parar: (reiniciar?: boolean) => void } | undefined = $state();
  let portaBal = $state(true);
  let abertura = $state(0);
  let statusPh = $state<string | null>(null);

  // ---------- montagem da cena ----------
  onMount(() => {
    try {
      cena = criarCenaTitulacao(palco);
    } catch (e) {
      erro = 'Este aparelho não conseguiu abrir o 3D (WebGL). Os cálculos e o roteiro escrito continuam acima e abaixo da bancada.';
      return;
    }
    const c = cena;
    c.aoTocar((a) => escolher(a));
    c.anticolisaoRotulos([]);
    c.aoDosar((mL, jorro) => dosar(mL, jorro));
    c.aoGirarTorneira((a) => (abertura = a));
    c.aoSoltarResiduo((item, destino) => b.destinar(item === 'res-titulado' ? 'titulado' : 'indicadores', destino));
    const lupaInst = mount(LupaTitulacao, { target: c.ancoraLupa, props: { b } });
    return () => {
      unmount(lupaInst);
      c.destruir();
    };
  });

  // ---------- motor → cena ----------
  const recipiente = $derived<'erlenmeyer' | 'bequer'>(b.fase === 'padronizacao' ? 'erlenmeyer' : 'bequer');
  const volumeRecipiente = $derived(
    b.fase === 'padronizacao'
      ? (b.aguaAdic ? SIM.agua_khp_mL + b.vBase : 0)
      : b.alicuota ? SIM.volume_alicuota_h3po4_mL + (b.aguaAdic ? SIM.agua_h3po4_mL : 0) + b.vBase : 0,
  );
  const liquido = $derived.by(() => {
    const cor = corDaTitulacao(b.phReal ?? 1.7, b.fase === 'h3po4' && b.bcgAdic, b.ppAdic);
    return { volume_mL: volumeRecipiente, hex: cor.hex, opacidade: cor.opacidade, agitando: b.agitando };
  });
  const resSobrando = $derived(b.v2Vis !== null && b.residuos.titulado !== 'aquoso');
  const indSobrando = $derived(b.v2Vis !== null && b.residuos.indicadores !== 'organico');
  const estado = $derived<EstadoCena>({
    frascos: { khp: 0.85 - b.massas.length * 0.05, naoh: 0.85 - (b.buretaCheia ? 0.1 : 0), h3po4: 0.8 - (b.alicuota ? 0.05 : 0), bcg: b.bcgAdic ? 0.7 : 0.8, pp: b.ppAdic ? 0.7 : 0.8 },
    balanca: { leitura: b.leituraBalanca, porta: portaBal, khpNoVidro: b.massaNaBalanca },
    proveta_mL: 50,
    recipiente,
    liquido,
    chapa: { ligada: b.agitando, rpm: b.agitando ? 400 : 0 },
    bureta: { restantes_mL: b.restantes, abertura, cheia: b.buretaCheia, leitura: b.leitura },
    ph: { valor: b.phNoVisor, imerso: b.eletrodoImerso, status: statusPh ?? (b.phmetroCalibrado ? `calibrado ${SIM.tampoes_calibracao.map((x) => fmt(x, 2)).join(' · ')}` : 'sem calibração') },
    residuos: { titulado: resSobrando, indicadorDescartado: b.residuos.indicadores === 'organico' },
    niveisBombonas: { aquoso: 0.1 + (b.residuos.titulado === 'aquoso' ? 0.25 : 0), organico: 0.1 + (b.residuos.indicadores === 'organico' ? 0.25 : 0) },
  });
  $effect(() => cena?.aplicar(estado));
  $effect(() => cena?.mostrarLupa(lupa));
  const arrastaveis = $derived([resSobrando ? 'res-titulado' : '', indSobrando ? 'frasco-pp' : ''].filter(Boolean));
  $effect(() => cena?.definirArrastaveis(arrastaveis));

  // recomeço: devolve tudo ao lugar
  let geracaoVista = 0;
  $effect(() => {
    const g = b.geracao;
    if (g === geracaoVista) return;
    geracaoVista = g;
    portaBal = true; abertura = 0; statusPh = null; lupa = false; sel = null;
  });
  // fechou a anotação: a torneira fecha sozinha
  let replicasVistas = 0;
  $effect(() => {
    const n = b.replicas.length;
    if (n !== replicasVistas) { replicasVistas = n; abertura = 0; }
  });

  // torneira: fecha sozinha quando não pode pingar
  function dosar(mL: number, jorro: boolean) {
    const motivo = b.motivoSemBase;
    if (motivo) {
      abertura = 0;
      b.mensagem = { tipo: 'erro', texto: motivo };
      return;
    }
    b.adicionarBase(mL, jorro && abertura >= SIM.jorro_acima_de_abertura);
  }

  // ---------- tutorial: o objeto da vez ganha a seta ----------
  const proximo = $derived.by((): string | null => {
    if (b.concluido) return null;
    const ph = b.phReal;
    switch (b.atual.id) {
      case 'fichas': return 'frasco-khp';
      case 'calibrar': return 'phmetro';
      case 'pesar': return !b.taraFeita ? 'balanca' : b.massaNaBalanca < SIM.massa_khp_min_g ? 'espatula' : 'vidro-khp';
      case 'bureta': return !b.naohTampado || !b.ambientada || !b.buretaCheia ? 'frasco-naoh' : 'bureta';
      case 'padronizar': return !b.agitando ? 'chapa' : !b.aguaAdic ? 'proveta' : !b.ppAdic ? 'frasco-pp' : ph !== null && rosaVisivel(ph) ? 'bureta' : 'torneira';
      case 'media': return 'recipiente';
      case 'alicuota': return b.restantes < 45 && b.L0 === null ? 'frasco-naoh' : !b.buretaCheia || b.bolha ? 'bureta' : !b.alicuota ? 'frasco-h3po4' : !b.aguaAdic ? 'proveta' : !b.agitando ? 'chapa' : !b.eletrodoImerso ? 'phmetro' : 'frasco-bcg';
      case 'previsao': return 'recipiente';
      case 'v1': return ph !== null && emJanelaDoBCG(ph) ? 'bureta' : 'torneira';
      case 'v2': return !b.ppAdic ? 'frasco-pp' : ph !== null && rosaVisivel(ph) ? 'bureta' : 'torneira';
      case 'curva': return 'phmetro';
      case 'resultado': return 'recipiente';
      case 'residuos': return b.residuos.titulado === 'aquoso' ? 'frasco-pp' : (b.phResiduo ?? 7) > SIM.ph_residuo_max || (b.phResiduo ?? 7) < SIM.ph_residuo_min ? 'recipiente' : 'res-titulado';
      default: return null;
    }
  });
  const guiado = $derived(b.modo === 'tutorial' || b.modo === 'demonstracao' || b.ajudaVisivel);
  $effect(() => cena?.destacar(guiado && proximo ? (proximo === 'recipiente' ? recipiente : proximo) : null));

  const DICA_3D: Record<string, string> = {
    fichas: 'Toque no frasco de KHP: abra a ficha e confirme a leitura.',
    calibrar: 'Toque no pHmetro e calibre com os tampões 7,00 e 4,01.',
    pesar: 'Tare a balança, tire KHP com a espátula (0,70 a 0,95 g) e guarde a porção; repita 3 vezes.',
    bureta: 'No frasco de NaOH: tampe, ambiente e encha a bureta; depois solte o ar da ponta.',
    padronizar: 'Ligue a agitação, verta a água, junte a fenolftaleína e arraste a torneira até o 1º rosa; anote V com o olho no menisco.',
    media: 'Toque no erlenmeyer e calcule a média e o desvio.',
    alicuota: 'Reencha a bureta, pipete o H₃PO₄, junte a água, mergulhe o eletrodo e junte o bromocresol.',
    previsao: 'Toque no béquer e escolha quantos saltos de pH vão aparecer.',
    v1: 'Arraste a torneira; perto do verde-azulado, gota a gota. Anote V₁ na bureta.',
    v2: 'Junte a fenolftaleína, titule até o 1º rosa e anote V₂. Siga ≈ 3 mL além.',
    curva: 'Toque no pHmetro e analise a curva (dpH/dV e d²pH/dV²).',
    resultado: 'Toque no béquer e calcule c(H₃PO₄).',
    residuos: 'Neutralize o resíduo (pH 6–8) e arraste-o à bombona A; o indicador vai à B.',
  };

  // ---------- o que cada objeto é ----------
  const OBJETOS = $derived<{ id: string; nome: string; sobre: string }[]>([
    { id: 'frasco-khp', nome: 'KHP', sobre: 'Biftalato de potássio: padrão primário (204,2 g/mol), 1 H⁺ por unidade, estável ao ar. Ficha GHS no link.' },
    { id: 'frasco-naoh', nome: 'NaOH ≈ 0,1 mol/L', sobre: 'Base de concentração só aproximada: absorve CO₂ e água do ar. Guarde em plástico, bem fechado.' },
    { id: 'frasco-h3po4', nome: 'H₃PO₄ 0,1000 mol/L', sobre: 'Ácido fosfórico triprótico, o analito. Pipete 20,00 mL.' },
    { id: 'frasco-bcg', nome: 'Verde de bromocresol', sobre: 'Indicador de pH 3,8–5,4 (amarelo → azul): marca o V₁.' },
    { id: 'frasco-pp', nome: 'Fenolftaleína', sobre: 'Indicador de pH 8,3–10,0 (incolor → rosa): marca o fim da padronização e o V₂. A sobra vai à bombona B.' },
    { id: 'espatula', nome: 'Espátula', sobre: 'Espátula de aço inox (≈ 15 cm). Tire o KHP aos poucos para o vidro de relógio.' },
    { id: 'balanca', nome: 'Balança', sobre: 'Analítica de 4 casas (0,0001 g), com corta-vento. Proporção aproximada.' },
    { id: 'vidro-khp', nome: 'Vidro de relógio', sobre: 'Vidro de relógio de 80 mm sobre o prato (≈ 18,4 g: por isso se tara).' },
    { id: 'proveta', nome: 'Água (proveta)', sobre: 'Proveta de 50 mL, reposta a cada uso: 50 mL dissolvem o KHP e 30 mL cobrem o eletrodo no béquer.' },
    { id: 'recipiente', nome: recipiente === 'erlenmeyer' ? 'Erlenmeyer' : 'Béquer', sobre: recipiente === 'erlenmeyer' ? 'Erlenmeyer de 125 mL (ISO 1773) com barra magnética: recebe o KHP e a fenolftaleína.' : 'Béquer de 100 mL (ISO 3819) com barra magnética e o eletrodo. A lupa mostra as formas do H₃PO₄ no pH atual.' },
    { id: 'chapa', nome: 'Chapa agitadora', sobre: 'Só a agitação é usada (não há aquecimento).' },
    { id: 'bureta', nome: 'Bureta (NaOH)', sobre: 'Bureta de 50 mL classe A, divisão de 0,1 mL (±0,05 mL, ISO 385). Arraste a torneira: pouco aberta pinga; muito aberta jorra.' },
    { id: 'phmetro', nome: 'pHmetro', sobre: 'Eletrodo combinado de vidro (≈ 59 mV por unidade de pH). Precisa ser calibrado com tampões 7,00 e 4,01.' },
    { id: 'bombonas', nome: 'Bombonas', sobre: 'A: ácidos/bases aquosos (pH 6–8). B: orgânicos não halogenados (indicadores em etanol). Arraste o resíduo até a certa.' },
    { id: 'pia', nome: 'Pia', sobre: 'Destino ERRADO para os resíduos deste experimento.' },
  ]);
  const QUADROS = dados.quadros.itens.map((q) => ({ id: q.alvo, nome: `Quadro: ${q.titulo}` }));
  const CENA_NOME: Record<string, string> = { espatula: 'espatula', balanca: 'balanca', proveta: 'proveta', chapa: 'chapa', bureta: 'bureta', phmetro: 'phmetro', bombonas: 'residuo-ácidos/bases aquosos', pia: 'pia' };
  const paraObjeto = (a: string): string => {
    if (['display', 'tara', 'porta', 'prato'].includes(a)) return 'balanca';
    if (a.startsWith('chapa')) return 'chapa';
    if (['bureta', 'torneira', 'suporte'].includes(a)) return 'bureta';
    if (a === 'eletrodo') return 'phmetro';
    if (a === 'erlenmeyer' || a === 'bequer') return 'recipiente';
    if (a.startsWith('residuo-')) return 'bombonas';
    return a;
  };
  const cenaNome = (id: string) => (id === 'recipiente' ? recipiente : (CENA_NOME[id] ?? id));
  const objetoSel = $derived(sel ? (OBJETOS.find((o) => o.id === paraObjeto(sel!)) ?? (sel === 'res-titulado' ? { id: sel, nome: 'Resíduo titulado', sobre: 'Solução final da titulação, com traços de indicador. Leve a pH 6–8 e arraste à bombona A.' } : null)) : null);

  // ---------- seleção: a câmera enquadra ESSE objeto; a janela de ações fica ao lado dele ----------
  const MARGEM: Record<string, number> = { bureta: 1.5, balanca: 2.1, chapa: 2.6, erlenmeyer: 3.2, bequer: 3.2, phmetro: 3, proveta: 1.8, pia: 2.2, 'residuo-ácidos/bases aquosos': 2.4 };
  const margemFoco = (nome: string) => (MARGEM[nome] ?? 3) * (palco.clientWidth < 700 ? 1.5 : 1);
  let fichaSel = 0;
  async function posicionarJanela(nome: string) {
    await tick();
    if (!cena || !janelaEl) return;
    const nat = { w: Math.min(janelaEl.scrollWidth, palco.clientWidth - 16, 460), h: janelaEl.scrollHeight };
    for (const f of [1, 0.75, 0.55, 0.4]) {
      const alt = Math.max(120, Math.round(nat.h * f));
      const p = cena.posicaoJanelaAcoes(nome, { w: nat.w, h: alt });
      if (p && (!p.cobre || f === 0.4)) {
        janela = { left: p.left, top: p.top, maxH: alt, maxW: nat.w };
        return;
      }
    }
  }
  async function escolher(a: string | null) {
    if (a?.startsWith('quadro-')) {
      aoQuadro(a);
      return;
    }
    const minha = ++fichaSel;
    sel = a;
    janela = null;
    if (!cena || !a) {
      cena?.liberarTransparencias();
      cena?.anticolisaoRotulos([]);
      return;
    }
    const id = paraObjeto(a);
    const nome = cenaNome(id);
    cena.anticolisaoRotulos([nome]);
    await cena.focarObjeto(nome, margemFoco(nome), palco.clientWidth < 700 ? 'cima' : 'lado');
    if (minha !== fichaSel || b.modo === 'demonstracao') return;
    await posicionarJanela(nome);
  }
  function fecharJanela() {
    fichaSel++;
    sel = null;
    janela = null;
    cena?.liberarTransparencias();
    cena?.anticolisaoRotulos([]);
  }
  function visaoGeral() {
    fecharJanela();
    cena?.focar('geral');
  }

  // rótulos vivos só dos objetos da etapa (e do que está selecionado)
  const ROT_ETAPA: Record<string, string[]> = {
    calibrar: ['ph'], pesar: ['bal'], bureta: ['bur'], padronizar: ['prov', 'rec', 'bur'], media: ['rec'], alicuota: ['prov', 'rec', 'ph', 'bur'],
    previsao: ['rec', 'ph'], v1: ['rec', 'bur', 'ph'], v2: ['rec', 'bur', 'ph'], curva: ['ph', 'bur'], resultado: ['rec'], residuos: ['rec'],
  };
  const ROT_OBJ: Record<string, string> = { balanca: 'bal', 'vidro-khp': 'bal', proveta: 'prov', recipiente: 'rec', bureta: 'bur', phmetro: 'ph' };
  $effect(() => {
    if (!cena) return;
    if (b.modo === 'livre') return cena.mostrarRotulos(null);
    const ids = new Set(ROT_ETAPA[b.atual.id] ?? []);
    if (objetoSel && ROT_OBJ[objetoSel.id]) ids.add(ROT_OBJ[objetoSel.id]);
    cena.mostrarRotulos([...ids]);
  });

  // ---------- demonstração narrada: ≥ 6 s por passo, legenda, câmera no objeto da etapa ----------
  const DEMO: Record<string, { legenda: string; cam: string }> = {
    fichas: { cam: 'frasco-khp', legenda: 'Antes de abrir qualquer frasco, lemos as fichas de segurança: cada rótulo mostra os pictogramas de risco. Óculos, jaleco e luvas são o mínimo.' },
    calibrar: { cam: 'phmetro', legenda: 'Calibramos o pHmetro com os tampões 7,00 e 4,01. Assim o visor passa a seguir o pH real (≈ 59 mV por unidade de pH).' },
    pesar: { cam: 'balanca', legenda: 'Tara com o vidro de relógio e três porções de KHP, entre 0,75 e 0,90 g. A massa que de fato foi pesada é a que entra nas contas.' },
    bureta: { cam: 'frasco-naoh', legenda: 'O frasco de NaOH fica fechado (o CO₂ do ar o carbonata). Ambientamos a bureta, enchemos e soltamos o ar da ponta: com bolha, o V lido sairia maior que o entregue.' },
    agitar: { cam: 'chapa', legenda: 'Ligamos a agitação, para a base se misturar à medida que cai.' },
    'padronizar-1': { cam: 'recipiente', legenda: 'Porção 1: o KHP dissolve em 50 mL de água com fenolftaleína. A base cai rápido no começo e gota a gota perto do fim; paramos no primeiro rosa que persiste. A conta é c = m/(M·V).' },
    'padronizar-2': { cam: 'bureta', legenda: 'Porção 2, com a bureta reenchida e zerada. Lemos sempre com o olho na altura do menisco: por baixo o valor sobe, por cima desce.' },
    'padronizar-3': { cam: 'recipiente', legenda: 'Porção 3. Três réplicas com massas diferentes dão pontos alinhados: massa de KHP × volume de base é uma reta pela origem.' },
    media: { cam: 'recipiente', legenda: 'Média e desvio das três concentrações: o desvio relativo pequeno mostra boa repetibilidade, e a média é a concentração padronizada do NaOH.' },
    alicuota: { cam: 'phmetro', legenda: 'Reenchemos a bureta, pipetamos 20,00 mL de H₃PO₄ no béquer, juntamos 30 mL de água para cobrir o eletrodo e uma gota de verde de bromocresol.' },
    previsao: { cam: 'recipiente', legenda: 'Antes de titular: o H₃PO₄ tem três prótons, mas esperamos só dois saltos, porque o Ka₃ ≈ 10⁻¹³ fica perto do Kw.' },
    v1: { cam: 'bureta', legenda: 'Titulamos até o bromocresol passar do amarelo ao verde-azulado, em pH ≈ 4,7: é o V₁ (H₃PO₄ → H₂PO₄⁻). O pHmetro anota a curva o tempo todo.' },
    v2: { cam: 'recipiente', legenda: 'Juntamos a fenolftaleína e seguimos até o primeiro rosa: é o V₂ (H₂PO₄⁻ → HPO₄²⁻), perto de 2·V₁. Passamos uns 3 mL para a curva mostrar o 2º pico.' },
    curva: { cam: 'phmetro', legenda: 'Na curva anotada, V₁ e V₂ aparecem como picos de dpH/dV e como cruzamentos de zero de d²pH/dV².' },
    resultado: { cam: 'recipiente', legenda: 'Com o NaOH padronizado, c(H₃PO₄) = c(NaOH)·V₂/(2·20,00 mL); a razão V₂/V₁ ≈ 2 confirma que não houve erro grosseiro.' },
    residuos: { cam: 'bombonas', legenda: 'Neutralizamos o resíduo até pH 6–8 e o levamos à bombona A; o indicador em etanol vai à bombona B. Nada disso vai para a pia.' },
  };
  let maxFeito = -1;
  const passosDemo = $derived(
    b.roteiroNarrado().map((g, k) => ({
      legenda: DEMO[g.id]?.legenda ?? g.id,
      camera: DEMO[g.id]?.cam,
      executar() {
        // voltar ao passo 1 recomeça o experimento; nos demais, o que já foi feito não se desfaz
        if (k === 0 && maxFeito > 0) {
          b.recomecar();
          b.trocarModo('demonstracao');
          maxFeito = -1;
        }
        if (k > maxFeito) {
          maxFeito = k;
          g.executar();
        }
      },
    })),
  );
  function cameraDemo(id: string) {
    if (!cena) return;
    sel = null;
    janela = null;
    const nome = cenaNome(paraObjeto(id));
    cena.anticolisaoRotulos([nome]);
    void cena.focarObjeto(nome, 1.9);
  }
  $effect(() => {
    if (b.modo !== 'demonstracao') {
      maxFeito = -1;
      rep?.parar();
    }
  });

  // ---------- ações ----------
  async function calibrar() {
    if (ocupado) return;
    ocupado = true;
    try {
      statusPh = `CAL: tampão ${fmt(SIM.tampoes_calibracao[0], 2)}…`;
      await esperar(1000);
      statusPh = `CAL: tampão ${fmt(SIM.tampoes_calibracao[1], 2)}…`;
      await esperar(1000);
      b.calibrarPhmetro();
      statusPh = null;
    } finally {
      ocupado = false;
    }
  }
  const mergulhar = () => b.imergirEletrodo(!b.eletrodoImerso);
  function fecharTorneira() { abertura = 0; }
  function gotejar() { abertura = 0.3; }
  function jorrar() { abertura = 0.9; }
  function umaGota() {
    if (b.motivoSemBase) { b.mensagem = { tipo: 'erro', texto: b.motivoSemBase }; return; }
    cena?.gota();
    b.adicionarBase(SIM.volume_gota_mL, false);
  }
  const verLupa = () => {
    lupa = !lupa;
    if (lupa) void cena?.focarObjeto(recipiente, 2.6);
  };
  const ehResiduo = $derived(sel === 'res-titulado' || (sel === 'frasco-pp' && b.v2Vis !== null));
  const idResiduo = $derived(sel === 'res-titulado' ? 'titulado' : 'indicadores');
  const anotar = () => (b.fase === 'padronizacao' ? b.anotarPadronizacao() : b.v1Vis === null ? b.anotarV1() : b.anotarV2());
  const rotuloAnotar = $derived(b.fase === 'padronizacao' ? 'Anotar V (1º rosa persistente)' : b.v1Vis === null ? 'Anotar V₁ (bromocresol)' : b.v2Vis === null ? 'Anotar V₂ (fenolftaleína)' : 'V₁ e V₂ anotados ✓');
</script>

<div class="bancada3d">
  <div class="palco" bind:this={palco}>
    {#if erro}<p class="erro-3d" role="alert">{erro}</p>{/if}

    <!-- faixa de cima: balão do tutorial + câmera -->
    <div class="topo-palco">
      {#if !b.concluido && guiado && !objetoSel}
        <div class="balao" aria-live="polite">
          <p><strong>{b.atual.titulo}.</strong> {DICA_3D[b.atual.id]}</p>
          <details>
            <summary class="legenda">Por quê?</summary>
            <p class="legenda">{b.atual.instrucao}</p>
          </details>
        </div>
      {:else}
        <span></span>
      {/if}
      <div class="cantos" role="group" aria-label="Câmera e aparelho">
        <button type="button" class="mini" onclick={visaoGeral}>Visão geral</button>
        <button type="button" class="mini" onclick={() => { fecharJanela(); cena?.focar('quadros'); }}>Quadros</button>
      </div>
    </div>

    {#if b.mensagem}
      <p class={`msg ${b.mensagem.tipo}`} role="status">{b.mensagem.texto}</p>
    {/if}

    <!-- barra de ações do objeto tocado -->
    {#if objetoSel && b.modo !== 'demonstracao'}
      {@const id = objetoSel.id}
      <div
        class="acoes"
        class:medindo={!janela}
        bind:this={janelaEl}
        style={janela ? `left:${janela.left}px; top:${janela.top}px; max-height:${janela.maxH}px; max-width:${janela.maxW}px` : ''}
        role="region"
        aria-label={`Ações: ${objetoSel.nome}`}
      >
        <div class="acoes-topo">
          <strong>{objetoSel.nome}</strong>
          <button type="button" class="fechar" aria-label="Fechar ações" onclick={fecharJanela}>×</button>
        </div>
        <p class="legenda">{objetoSel.sobre}</p>
        {#if ficha[id] !== undefined}
          <p class="legenda"><a href={links[ficha[id]].url} target="_blank" rel="noopener">Ficha GHS no PubChem</a> (busca oficial; CID [PENDENTE_FONTE]); a FISPQ do fornecedor é o documento que vale.</p>
        {/if}
        <div class="botoes">
          {#if id === 'frasco-khp'}
            <button type="button" class="botao botao-principal" disabled={b.fichasLidas} onclick={() => b.lerFichas()}>{b.fichasLidas ? 'Fichas lidas ✓' : 'Li as fichas e vou usar EPI'}</button>
          {:else if id === 'frasco-naoh'}
            <button type="button" class="botao botao-secundario" aria-pressed={b.naohTampado} disabled={b.naohTampado} onclick={() => b.tamparNaoh()}>{b.naohTampado ? 'Frasco fechado ✓' : 'Tampar bem o frasco (plástico)'}</button>
            <button type="button" class="botao botao-secundario" aria-pressed={b.ambientada} onclick={() => b.ambientar()}>{b.ambientada ? 'Bureta ambientada ✓' : 'Ambientar a bureta (2 × 5 mL)'}</button>
            <button type="button" class="botao botao-principal" disabled={b.vBase > 0} onclick={() => b.encherBureta()}>{b.buretaCheia ? 'Reencher e zerar (50 mL)' : 'Encher a bureta (50 mL)'}</button>
          {:else if id === 'frasco-h3po4'}
            <button type="button" class="botao botao-principal" disabled={b.alicuota} onclick={() => b.pipetarH3PO4()}>{b.alicuota ? 'Alíquota no béquer ✓' : 'Pipetar 20,00 mL para o béquer'}</button>
          {:else if id === 'frasco-bcg'}
            <button type="button" class="botao botao-principal" disabled={b.bcgAdic} onclick={() => b.juntarBCG()}>{b.bcgAdic ? 'Bromocresol junto ✓' : 'Juntar 2 gotas ao béquer'}</button>
          {:else if id === 'frasco-pp'}
            <button type="button" class="botao botao-principal" disabled={b.ppAdic} onclick={() => b.juntarPP()}>{b.ppAdic ? 'Fenolftaleína junta ✓' : 'Juntar 2 gotas'}</button>
          {:else if id === 'espatula'}
            <p class="mono">no vidro: {fmt(b.massaNaBalanca, 4)} g (alvo ≈ {fmt(SIM.massa_khp_alvo_g, 2)} g)</p>
            <div class="botoes" role="group" aria-label="Tirar KHP com a espátula">
              {#each [0.5, 0.1, 0.01, -0.01, -0.1] as dm}
                <button type="button" class="mini" disabled={b.massas.length >= N_REPLICAS} onclick={() => b.colherKhp(dm)}>{dm > 0 ? '+' : '−'}{fmt(Math.abs(dm), dm === 0.01 || dm === -0.01 ? 2 : 1)} g</button>
              {/each}
            </div>
          {:else if id === 'balanca'}
            <p class="mono">visor: {fmt(b.leituraBalanca, 4)} g · porções guardadas: {b.massas.length}/{N_REPLICAS}</p>
            <button type="button" class="botao botao-principal" onclick={() => b.tararBalanca()}>Tarar (vidro de relógio vazio)</button>
            <button type="button" class="botao botao-secundario" aria-pressed={portaBal} onclick={() => (portaBal = !portaBal)}>{portaBal ? 'Fechar a porta' : 'Abrir a porta'}</button>
          {:else if id === 'vidro-khp'}
            <button type="button" class="botao botao-principal" disabled={b.massas.length >= N_REPLICAS} onclick={() => b.transferirKhp()}>{b.massas.length >= N_REPLICAS ? 'As 3 porções estão guardadas ✓' : `Guardar a porção ${b.massas.length + 1} no erlenmeyer ${b.massas.length + 1}`}</button>
          {:else if id === 'proveta'}
            <button type="button" class="botao botao-principal" disabled={b.aguaAdic} onclick={() => b.verterAgua()}>{b.aguaAdic ? 'Água adicionada ✓' : b.fase === 'padronizacao' ? 'Verter 50 mL no erlenmeyer' : 'Verter 30 mL no béquer'}</button>
          {:else if id === 'recipiente'}
            <p class="mono">V = {fmt(volumeRecipiente, 1)} mL · pH real {b.phReal === null ? '—' : fmt(b.phReal, 2)} · cor: {corDaTitulacao(b.phReal ?? 1.7, b.fase === 'h3po4' && b.bcgAdic, b.ppAdic).rotulo}</p>
            {#if b.fase === 'padronizacao'}
              {#each b.replicas as r, k}
                <p class="mono">réplica {k + 1}: {fmt(r.m, 4)} g · V = {fmt(r.V, 2)} mL · c = {fmt(r.c, 4)} mol/L</p>
              {/each}
              <button type="button" class="botao botao-principal" disabled={b.replicas.length < N_REPLICAS} onclick={() => b.calcularMedia()}>Calcular média e desvio (3 réplicas)</button>
            {:else}
              {#if b.previsao !== 'dois' && b.modo !== 'livre'}
                <div class="botoes" role="group" aria-label="Previsão do número de saltos">
                  <span class="legenda">Quantos saltos de pH vai ter a curva do H₃PO₄?</span>
                  <button type="button" class="mini" aria-pressed={b.previsao === 'dois'} onclick={() => b.prever('dois')}>2 saltos</button>
                  <button type="button" class="mini" aria-pressed={b.previsao === 'tres'} onclick={() => b.prever('tres')}>3 saltos</button>
                </div>
              {/if}
              <button type="button" class="botao botao-secundario" aria-pressed={lupa} onclick={verLupa}>{lupa ? 'Fechar a lupa' : 'Lupa molecular'}</button>
              <button type="button" class="botao botao-principal" disabled={b.v1Vis === null || b.v2Vis === null || b.resultado !== null} onclick={() => b.calcularResultado()}>{b.resultado ? `c(H₃PO₄) = ${fmt(b.resultado.cV2, 4)} mol/L ✓` : 'Calcular c(H₃PO₄)'}</button>
              {#if b.phResiduo !== null && b.v2Vis !== null}
                <div class="botoes" role="group" aria-label="Neutralizar o resíduo">
                  <span class="mono">resíduo pH {fmt(b.phResiduo, 1)}</span>
                  <button type="button" class="mini" onclick={() => b.neutralizar(-1)}>+ ácido diluído</button>
                  <button type="button" class="mini" onclick={() => b.neutralizar(1)}>+ base diluída</button>
                </div>
              {/if}
            {/if}
          {:else if id === 'chapa'}
            <button type="button" class="botao botao-principal" aria-pressed={b.agitando} onclick={() => b.ligarAgitacao(!b.agitando)}>{b.agitando ? 'Desligar a agitação' : 'Ligar a agitação (400 rpm)'}</button>
          {:else if id === 'bureta'}
            <p class="mono">{b.buretaCheia ? `leitura ${fmt(b.leitura, 2)} mL · restam ${fmt(b.restantes, 1)} de ${fmt(V_BURETA_mL, 0)} mL` : 'bureta vazia'}</p>
            <div class="botoes" role="group" aria-label="Posição do olho ao ler o menisco">
              <span class="legenda">Olho:</span>
              <button type="button" class="mini" aria-pressed={b.olho === 'cima'} onclick={() => b.olharDe('cima')}>por cima</button>
              <button type="button" class="mini" aria-pressed={b.olho === 'nivel'} onclick={() => b.olharDe('nivel')}>na altura do menisco</button>
              <button type="button" class="mini" aria-pressed={b.olho === 'baixo'} onclick={() => b.olharDe('baixo')}>por baixo</button>
            </div>
            <label class="faixa">
              <span>Torneira: <span class="mono">{abertura < 0.04 ? 'fechada' : abertura < SIM.jorro_acima_de_abertura ? 'pingando' : 'jorrando'}</span></span>
              <input type="range" min="0" max="1" step="0.01" bind:value={abertura} aria-label="Abertura da torneira da bureta" />
            </label>
            <div class="botoes">
              <button type="button" class="mini" onclick={fecharTorneira}>Fechar</button>
              <button type="button" class="mini" onclick={umaGota}>1 gota</button>
              <button type="button" class="mini" onclick={gotejar}>Pingar</button>
              <button type="button" class="mini" onclick={jorrar}>Jorrar</button>
              <button type="button" class="mini" disabled={!b.buretaCheia || b.vBase > 0} onclick={() => b.soltarAr()}>Soltar o ar da ponta</button>
            </div>
            <button type="button" class="botao botao-principal" disabled={b.v2Vis !== null && b.fase === 'h3po4'} onclick={() => { fecharTorneira(); anotar(); }}>{rotuloAnotar}</button>
          {:else if id === 'phmetro'}
            <p class="mono">{b.phNoVisor === null ? 'eletrodo fora da solução' : `pH ${fmt(b.phNoVisor, 2)}`} · {b.pontos.length} pontos anotados</p>
            <button type="button" class="botao botao-principal" disabled={ocupado || b.phmetroCalibrado} onclick={calibrar}>{b.phmetroCalibrado ? 'Calibrado (7,00 e 4,01) ✓' : 'Calibrar com tampões 7,00 e 4,01'}</button>
            <button type="button" class="botao botao-secundario" aria-pressed={b.eletrodoImerso} onclick={mergulhar}>{b.eletrodoImerso ? 'Erguer o eletrodo' : 'Mergulhar o eletrodo'}</button>
            <button type="button" class="botao botao-secundario" disabled={b.analise !== null} onclick={() => b.analisarCurva()}>{b.analise ? `V₁ = ${fmt(b.analise.v1, 2)} · V₂ = ${fmt(b.analise.v2, 2)} mL ✓` : 'Analisar a curva (dpH/dV, d²pH/dV²)'}</button>
            <p class="legenda">Por dentro do eletrodo: <a href={url('/equipamentos')}>página de equipamentos</a>.</p>
          {:else if id === 'bombonas'}
            <p class="legenda">Arraste o resíduo até a bombona certa, ou toque no resíduo e escolha o destino.</p>
          {:else if id === 'pia'}
            <p class="legenda">Soluções com traços de indicador em etanol não vão para a pia.</p>
          {/if}
        </div>
        {#if ehResiduo}
          <div class="botoes" role="group" aria-label="Destino do resíduo">
            <span class="legenda">Destino:</span>
            {#each TRATAMENTOS as t}
              <button type="button" class="mini" aria-pressed={b.residuos[idResiduo] === t.id} onclick={() => b.destinar(idResiduo, t.id)}>{t.nome}</button>
            {/each}
          </div>
        {/if}
      </div>
    {/if}
  </div>

  <!-- lista de objetos: o mesmo que tocar na cena (teclado e leitor de tela) -->
  <div class="lista" role="toolbar" aria-label="Objetos da bancada">
    {#each QUADROS as q}
      <button type="button" class="mini" onclick={() => escolher(q.id)}>{q.nome}</button>
    {/each}
    {#each OBJETOS as o}
      <button type="button" class="mini" class:proximo={guiado && proximo !== null && paraObjeto(proximo) === o.id} aria-pressed={objetoSel?.id === o.id} onclick={() => escolher(guiado && proximo !== null && paraObjeto(proximo) === o.id ? proximo : o.id)}>{o.nome}</button>
    {/each}
    {#if resSobrando}<button type="button" class="mini" aria-pressed={sel === 'res-titulado'} onclick={() => escolher('res-titulado')}>Resíduo titulado</button>{/if}
  </div>
  {#if b.modo === 'demonstracao'}
    <ReprodutorDemonstracao bind:this={rep} passos={passosDemo} aoCamera={cameraDemo} />
  {/if}
  <p class="legenda">
    Peças genéricas, sem marca, em escala aproximada (medidas em <code>src/data/lab/pecas-*.json</code>, várias ainda <code>[PENDENTE_FONTE]</code>).
    Arraste para girar a câmera; arraste a torneira da bureta para abri-la; arraste os resíduos até as bombonas.
  </p>
</div>
<style>
  .bancada3d {
    display: grid;
    gap: var(--espaco-2);
  }
  .palco {
    position: relative;
    width: 100%;
    height: min(62vh, 560px);
    min-height: calc(var(--espaco-6) * 7);
    border-radius: var(--raio-md);
    overflow: hidden;
    background: var(--fundo);
    touch-action: none;
  }
  .palco :global(canvas) {
    display: block;
  }
  .palco :global(.camada-rotulos) {
    position: absolute;
    inset: 0;
    z-index: 1;
    pointer-events: none;
  }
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
  .palco :global(.rotulo-vivo b) {
    font-family: var(--fonte-mono);
    font-weight: 500;
  }
  .palco :global(.ancora-lupa) {
    pointer-events: auto;
    width: min(290px, 46vw);
    padding: var(--espaco-2);
    border-radius: var(--raio-sm);
    background: var(--superficie);
    border: var(--borda-fina) solid var(--destaque);
  }
  .topo-palco {
    position: absolute;
    z-index: 3;
    top: var(--espaco-2);
    left: var(--espaco-2);
    right: var(--espaco-2);
    display: flex;
    gap: var(--espaco-2);
    align-items: start;
    justify-content: space-between;
    pointer-events: none;
  }
  .topo-palco > * {
    pointer-events: auto;
  }
  .balao {
    flex: 1 1 auto;
    min-width: 0;
    max-width: 440px;
    max-height: 40%;
    overflow: auto;
    padding: var(--espaco-2) var(--espaco-3);
    border-radius: var(--raio-sm);
    background: var(--superficie);
    border: var(--borda-fina) solid var(--borda);
    display: grid;
    gap: var(--espaco-1);
  }
  .balao p {
    margin: 0;
  }
  .cantos {
    flex: none;
    display: flex;
    flex-direction: column;
    gap: var(--espaco-1);
    align-items: end;
  }
  .msg {
    position: absolute;
    z-index: 3;
    left: 50%;
    transform: translateX(-50%);
    top: calc(var(--espaco-6) * 1.9);
    margin: 0;
    max-width: calc(100% - var(--espaco-4));
    padding: var(--espaco-2) var(--espaco-3);
    border-radius: var(--raio-sm);
  }
  .msg.erro {
    background: var(--erro-suave);
    color: var(--erro);
  }
  .msg.aviso {
    background: var(--aviso-suave);
    color: var(--aviso);
  }
  .msg.certo {
    background: var(--destaque-suave);
    color: var(--destaque-texto);
  }
  .acoes {
    position: absolute;
    z-index: 3;
    left: var(--espaco-2);
    top: var(--espaco-2);
    width: max-content;
    max-width: min(460px, calc(100% - 16px));
    max-height: 62%;
    overflow: auto;
    padding: var(--espaco-2) var(--espaco-3);
    border-radius: var(--raio-md);
    background: var(--superficie);
    border: var(--borda-fina) solid var(--borda);
    display: grid;
    gap: var(--espaco-1);
  }
  .acoes.medindo {
    visibility: hidden; /* mede o tamanho natural antes de achar o lugar ao lado do objeto */
  }
  .acoes p {
    margin: 0;
  }
  .acoes-topo {
    display: flex;
    justify-content: space-between;
    align-items: center;
  }
  .fechar {
    min-width: var(--altura-toque);
    min-height: var(--altura-toque);
    border: 0;
    background: none;
    color: var(--texto-secundario);
    font-size: var(--tamanho-h3);
    cursor: pointer;
  }
  .botoes {
    display: flex;
    flex-wrap: wrap;
    gap: var(--espaco-2);
    align-items: center;
  }
  .faixa {
    display: grid;
    gap: var(--espaco-1);
    flex: 1 1 220px;
  }
  .faixa input {
    accent-color: var(--destaque);
  }
  .lista {
    display: flex;
    gap: var(--espaco-1);
    overflow-x: auto;
    padding-bottom: var(--espaco-1);
  }
  .mini {
    flex: none;
    min-height: var(--altura-toque);
    padding: 0 var(--espaco-3);
    border: var(--borda-fina) solid var(--borda);
    border-radius: var(--raio-pilula);
    background: var(--superficie);
    color: var(--texto);
    font: inherit;
    font-size: var(--tamanho-rotulo);
    cursor: pointer;
  }
  .mini[aria-pressed='true'],
  .botao[aria-pressed='true'] {
    outline: var(--contorno-foco) solid var(--destaque);
  }
  .mini:disabled {
    opacity: 0.5;
    cursor: default;
  }
  .mini.proximo {
    border-color: var(--destaque);
    color: var(--destaque-texto);
    background: var(--destaque-suave);
  }
  .erro-3d {
    padding: var(--espaco-4);
  }
  @media (max-width: 700px) {
    .palco {
      height: 68vh;
    }
    .balao summary {
      min-height: var(--altura-toque);
    }
  }
</style>
