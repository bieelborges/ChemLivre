<script lang="ts">
  // ============================================================
  // Bancada3DAlAcac.svelte — a bancada 3D do [Al(acac)3].
  // Liga o MOTOR (src/lab/motor/al-acac.svelte.ts) à CENA
  // (src/lab/cena/cenaAlAcac.ts). O aluno toca num objeto e a barra de
  // ações mostra o que dá para fazer com ele; tudo também funciona pela
  // lista de objetos (teclado e leitor de tela). Só é baixado no clique.
  // ============================================================
  import { mount, onMount, unmount } from 'svelte';
  import dados from '../../../data/lab/al-acac3-bancada.json';
  import { criarCenaAlAcac, type CenaAlAcac, type EstadoCena } from '../../../lab/cena/cenaAlAcac';
  import { C_NH3, SIM, TRATAMENTOS, V_BURETA_mL, type BancadaAlAcac } from '../../../lab/motor/al-acac.svelte';
  import LupaAlAcac from './LupaAlAcac.svelte';

  let { b }: { b: BancadaAlAcac } = $props();

  const fmt = (x: number, c: number) => x.toFixed(c).replace('.', ',').replace('-', '−');
  const reduz = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const esperar = (ms: number) => new Promise<void>((r) => setTimeout(r, reduz ? 40 : ms));
  const links = dados.reagentes_seguranca.lista;
  const ficha: Record<string, number> = { 'frasco-sal': 0, 'frasco-hacac': 1, 'frasco-nh3': 2, 'frasco-clf': 3, 'frasco-co': 5 };

  let palco: HTMLDivElement;
  let cena = $state<CenaAlAcac | null>(null);
  let erro = $state('');
  let sel = $state<string | null>(null);
  let raioX = $state(false);
  let lupa = $state(false);
  let ocupado = $state(false);

  // ---------- estado local (o que o motor não precisa saber) ----------
  let portaBal = $state(true);
  let abertura = $state(0);
  let statusPh = $state<string | null>(null);
  let localBq = $state<'chapa' | 'gelo' | 'repouso'>('chapa');
  let localProd = $state<'bancada' | 'estufa' | 'balanca'>('bancada');
  let vacuo = $state(false);
  let filtrado = $state(false);
  let lavado = $state(false);
  let passouSolido = $state(false);
  let produtoSeco = $state(false);
  let produtoCor = $state('#f3eed6');
  let setpoint = $state(105);
  let estufaLigada = $state(false);
  let portaEstufa = $state(false);
  // água que sobrou na proveta (50 mL): 30 mL dissolvem, 10 mL lavam
  const agua = $derived(50 - (b.aguaAdicionada ? 30 : 0) - (lavado ? 10 : 0));

  // ---------- montagem da cena ----------
  onMount(() => {
    try {
      cena = criarCenaAlAcac(palco);
    } catch (e) {
      erro = 'Este aparelho não conseguiu abrir o 3D (WebGL). Os cálculos e o roteiro escrito continuam acima e abaixo da bancada.';
      return;
    }
    const c = cena;
    c.aoTocar((a) => escolher(a));
    c.aoDosar((mL, jorro) => dosar(mL, jorro));
    c.aoGirarTorneira((a) => (abertura = a));
    c.aoSoltarResiduo((item, destino) => soltarResiduo(item, destino));
    const lupaInst = mount(LupaAlAcac, { target: c.ancoraLupa, props: { b } });
    return () => {
      unmount(lupaInst);
      c.destruir();
    };
  });

  // ---------- motor → cena ----------
  const corProduto = $derived(b.erros.includes('secagemQuente') ? '#e0cf7a' : b.erros.includes('gel') ? '#e6e3d2' : '#fbfaf2');
  const volumeBequer = $derived(
    filtrado || !b.aguaAdicionada ? 0 : 30 + (b.vHacacAdic ?? 0) + b.vBase,
  );
  const estado = $derived<EstadoCena>({
    frascos: { sal: 0.85 - b.massaNaBalanca * 0.012, hacac: 0.8 - (b.vHacacAdic ?? 0) * 0.04, nh3: 0.85 - b.vBase * 0.012, clf: b.testePureza === null ? 0.7 : 0.6 },
    balanca: {
      leitura: localProd === 'balanca' ? (b.massaProduto ?? 0) : b.salPesado !== null ? 0 : b.leituraBalanca,
      porta: portaBal || localProd === 'balanca',
      vidroSal: localProd !== 'balanca',
      salNoVidro: b.salPesado !== null ? 0 : b.massaNaBalanca,
    },
    proveta_mL: agua,
    bequer: { volume_mL: volumeBequer, fracao: filtrado ? 0 : b.fracaoReal, po: b.salPesado ?? 0, agitando: b.agitando && localBq === 'chapa' },
    chapa: { ligada: b.agitando, rpm: b.agitando ? 400 : 0 },
    bureta: { restantes_mL: V_BURETA_mL - b.vBase, abertura, cheia: b.buretaCheia },
    ph: { valor: b.phNoVisor, imerso: b.eletrodoImerso, status: statusPh ?? (b.phmetroCalibrado ? 'calibrado 4,00 · 7,00' : 'sem calibração') },
    buchner: { vacuo },
    produto: { po: passouSolido ? (produtoSeco ? 0.8 : 1) : 0, cor: produtoSeco ? corProduto : '#eee8cc' },
    estufa: { ligada: estufaLigada, setpoint, porDentro: raioX },
    residuos: {
      filtrado: b.passosFeitos.includes('lavar') && b.residuos.filtrado !== 'aquoso',
      recristal: b.massaRecristalizada !== null && b.residuos.recristal !== 'organico',
      capela: b.capelaLigada,
      livre: b.modo === 'livre',
      clfDescartado: b.residuos.cloroformio === 'halogenado',
    },
    niveisBombonas: {
      aquoso: 0.1 + (b.residuos.filtrado === 'aquoso' ? 0.25 : 0),
      halogenado: 0.1 + (b.residuos.cloroformio === 'halogenado' ? 0.25 : 0),
      organico: 0.1 + (b.residuos.recristal === 'organico' ? 0.25 : 0),
    },
  });
  $effect(() => cena?.aplicar(estado));
  $effect(() => cena?.mostrarLupa(lupa));
  $effect(() => cena?.definirArrastaveis(arrastaveis));
  const arrastaveis = $derived(
    [
      b.passosFeitos.includes('lavar') && b.residuos.filtrado !== 'aquoso' ? 'res-filtrado' : '',
      b.testePureza !== null && b.residuos.cloroformio !== 'halogenado' ? 'frasco-clf' : '',
      b.massaRecristalizada !== null && b.residuos.recristal !== 'organico' ? 'recristal' : '',
    ].filter(Boolean),
  );

  // recomeço: devolve tudo ao lugar
  let geracaoVista = 0;
  $effect(() => {
    const g = b.geracao;
    if (g === geracaoVista) return;
    geracaoVista = g;
    portaBal = true; abertura = 0; statusPh = null; vacuo = false; filtrado = false; lavado = false; passouSolido = false;
    produtoSeco = false; setpoint = 105; estufaLigada = false; portaEstufa = false; lupa = false; sel = null; raioX = false;
    if (localBq !== 'chapa') { cena?.irBequer('chapa'); localBq = 'chapa'; }
    if (localProd !== 'bancada') { cena?.levarProduto('bancada'); localProd = 'bancada'; }
  });

  // modo demonstração: o motor roda sozinho e a cena acompanha (as ações manuais fazem isso por conta própria)
  let passosVistos = 0;
  $effect(() => {
    const feitos = b.passosFeitos;
    if (b.modo !== 'demonstracao') { passosVistos = feitos.length; return; }
    while (passosVistos < feitos.length) {
      const id = feitos[passosVistos++];
      if (id === 'resfriar') { b.imergirEletrodo(false); void cena?.irBequer('gelo'); localBq = 'gelo'; }
      if (id === 'filtrar') { vacuo = true; void cena?.despejar(corProduto, 0.55).then(() => { filtrado = true; localBq = 'repouso'; }); }
      if (id === 'lavar') { void cena?.lavarSolido('#f7f4e6', 0.55).then(() => { lavado = true; }); }
      if (id === 'secar') {
        void (async () => {
          await cena?.transferirSolido(1, '#eee8cc');
          passouSolido = true;
          cena?.setPortaEstufa(true);
          await cena?.levarProduto('estufa');
          localProd = 'estufa';
          cena?.setPortaEstufa(false);
          estufaLigada = true;
          await cena?.secarNaEstufa();
          produtoSeco = true;
          estufaLigada = false;
          cena?.setPortaEstufa(true);
          await cena?.levarProduto('balanca');
          localProd = 'balanca';
          cena?.setPortaEstufa(false);
        })();
      }
    }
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
  $effect(() => {
    if (b.passosFeitos.includes('base') && abertura > 0) abertura = 0;
  });

  // resíduo solto numa bombona (ou na pia)
  function soltarResiduo(item: string, destino: string) {
    const id = item === 'res-filtrado' ? 'filtrado' : item === 'frasco-clf' ? 'cloroformio' : 'recristal';
    b.destinar(id, destino);
  }

  // ---------- tutorial: o objeto da vez ganha a seta ----------
  const proximo = $derived.by((): string | null => {
    if (b.concluido) return null;
    switch (b.atual.id) {
      case 'fichas': return 'frasco-sal';
      case 'calibrar': return 'phmetro';
      case 'pesar': return !b.taraFeita ? 'balanca' : b.massaNaBalanca < SIM.massa_alvo_sal_g - 0.05 ? 'espatula' : 'vidro-sal';
      case 'dissolver': return 'proveta';
      case 'previsao': return 'bequer';
      case 'hacac': return !b.agitando ? 'chapa-agit' : !b.eletrodoImerso ? 'eletrodo' : 'frasco-hacac';
      case 'base': return !b.buretaCheia ? 'frasco-nh3' : abertura === 0 && b.phReal >= 7 ? 'bureta' : 'torneira';
      case 'salto': return 'phmetro';
      case 'resfriar': return 'banho-gelo';
      case 'filtrar': return !vacuo ? 'vacuo' : 'buchner';
      case 'lavar': return 'proveta';
      case 'secar': return !passouSolido ? 'buchner' : localProd !== 'estufa' ? 'vidro-produto' : 'estufa';
      case 'rendimento': return localProd !== 'balanca' ? 'vidro-produto' : 'balanca';
      case 'ph': return 'bequer';
      case 'comparacao': return 'frasco-co';
      case 'residuos': return b.testePureza === null ? 'frasco-clf' : !b.cumprida('residuos') ? (arrastaveis[0] ?? 'residuo-ácidos/bases aquosos') : null;
      default: return null;
    }
  });
  const guiado = $derived(b.modo === 'tutorial' || b.modo === 'demonstracao' || b.ajudaVisivel);
  $effect(() => cena?.destacar(guiado ? proximo : null));

  const DICA_3D: Record<string, string> = {
    fichas: 'Toque no frasco do sal: abra a ficha e confirme a leitura.',
    calibrar: 'Toque no pHmetro e calibre com os tampões.',
    pesar: 'Tare a balança, tire sal com a espátula até ≈ 3,0 g e transfira pelo vidro de relógio.',
    dissolver: 'Toque na proveta e verta a água no béquer.',
    previsao: 'Toque no béquer e escolha sua previsão do pH.',
    hacac: 'Ligue a agitação (botão da chapa), mergulhe o eletrodo e junte o Hacac.',
    base: 'Encha a bureta no frasco de NH₃ e arraste a torneira. Pare entre pH 7 e 8.',
    salto: 'Toque no pHmetro e analise a curva que ele anotou.',
    resfriar: 'Toque no banho de gelo e coloque o béquer.',
    filtrar: 'Ligue o vácuo e despeje a suspensão no funil.',
    lavar: 'Toque na proveta (água gelada) e lave o sólido no funil.',
    secar: 'Passe o sólido ao vidro de relógio, leve à estufa e ajuste ≈ 70 °C.',
    rendimento: 'Leve o produto à balança e pese.',
    ph: 'Abra a lupa no béquer; marque o pH na pergunta 1, abaixo da bancada.',
    comparacao: 'Veja o [Co(acac)₃] e responda a pergunta 4, abaixo da bancada.',
    residuos: 'Teste a pureza no clorofórmio e arraste cada resíduo para a bombona certa.',
  };

  // ---------- o que cada objeto é ----------
  const OBJETOS: { id: string; nome: string; sobre: string }[] = [
    { id: 'frasco-sal', nome: 'Sal de Al³⁺', sobre: 'Nitrato de alumínio nonahidratado, frasco de boca larga (proporção aproximada). Toque no link para a ficha GHS.' },
    { id: 'frasco-hacac', nome: 'Hacac', sobre: 'Acetilacetona (2,4-pentanodiona), líquida; ceto-enol, ácido fraco. Ficha GHS no link.' },
    { id: 'frasco-nh3', nome: 'NH₃(aq)', sobre: `Amônia ${fmt(C_NH3, 1)} mol/L: é a base que retira o H⁺ liberado quando o acac⁻ se liga ao Al.` },
    { id: 'frasco-clf', nome: 'Clorofórmio', sobre: 'Solvente halogenado do teste de pureza: o complexo dissolve por inteiro; resíduo insolúvel indica impureza.' },
    { id: 'frasco-co', nome: '[Co(acac)₃]', sobre: 'Amostra da bancada 1, para a comparação d⁰ × d⁶: o mesmo ligante e outro metal.' },
    { id: 'espatula', nome: 'Espátula', sobre: 'Espátula de aço inox (≈ 15 cm). Tire o sal aos poucos para o vidro de relógio.' },
    { id: 'balanca', nome: 'Balança', sobre: 'Analítica de 4 casas (0,0001 g), com corta-vento. Proporção aproximada.' },
    { id: 'vidro-sal', nome: 'Vidro de relógio', sobre: 'Vidro de relógio de 80 mm sobre o prato (≈ 18,4 g: por isso se tara).' },
    { id: 'proveta', nome: 'Água (proveta)', sobre: 'Proveta de 50 mL: 30 mL para dissolver e 10 mL de água gelada para lavar.' },
    { id: 'bequer', nome: 'Béquer', sobre: 'Béquer de 100 mL (Ø 50 × 70 mm, ISO 3819) com barra magnética. A lupa mostra o Al³⁺ e o acac⁻ no pH do béquer.' },
    { id: 'chapa', nome: 'Chapa agitadora', sobre: 'Só a agitação é usada (não há aquecimento nesta síntese).' },
    { id: 'bureta', nome: 'Bureta (NH₃)', sobre: 'Bureta de 25 mL, divisão de 0,1 mL (ISO 385). Arraste a torneira para girar: pouco aberta pinga; muito aberta jorra.' },
    { id: 'phmetro', nome: 'pHmetro', sobre: 'Eletrodo combinado de vidro; resolução 0,01. Precisa ser calibrado com tampões 4,00 e 7,00.' },
    { id: 'banho-gelo', nome: 'Banho de gelo', sobre: 'Cristalizador com água e gelo para resfriar o béquer antes de filtrar.' },
    { id: 'buchner', nome: 'Büchner + vácuo', sobre: 'Funil de Büchner de porcelana sobre kitassato, com a bomba de vácuo simbólica.' },
    { id: 'vidro-produto', nome: 'Produto', sobre: 'Vidro de relógio para o sólido: da filtração à estufa e à balança.' },
    { id: 'estufa', nome: 'Estufa', sobre: 'Estufa de secagem de bancada (≈ 50 L). O roteiro pede ≈ 70 °C; acima de 100 °C o complexo sublima.' },
    { id: 'bombonas', nome: 'Bombonas', sobre: 'Três bombonas de resíduo: aquoso, orgânico halogenado e orgânico não halogenado. Arraste o resíduo até a certa.' },
    { id: 'pia', nome: 'Pia', sobre: 'Destino ERRADO para os resíduos deste experimento.' },
  ];
  const paraObjeto = (a: string): string => {
    if (['display', 'tara', 'porta', 'prato'].includes(a)) return 'balanca';
    if (a.startsWith('chapa')) return 'chapa';
    if (['bureta', 'torneira', 'suporte'].includes(a)) return 'bureta';
    if (a === 'eletrodo') return 'phmetro';
    if (['kitassato', 'vacuo'].includes(a)) return 'buchner';
    if (a.startsWith('estufa')) return 'estufa';
    if (a.startsWith('residuo-')) return 'bombonas';
    return a;
  };
  const objetoSel = $derived(sel ? (OBJETOS.find((o) => o.id === paraObjeto(sel!)) ?? (['res-filtrado', 'recristal', 'capela'].includes(sel) ? { id: sel, nome: sel === 'res-filtrado' ? 'Filtrado' : sel === 'recristal' ? 'Recristalização' : 'Capela', sobre: sel === 'res-filtrado' ? 'Água-mãe da filtração: nitrato de amônio, Hacac residual e base.' : sel === 'recristal' ? 'Frasco com o solvente da recristalização (solvente do artigo: [PENDENTE_FONTE]); só no modo livre.' : 'Exaustão da capela: ligue antes de abrir solvente orgânico.' } : null)) : null);

  const VISAO: Record<string, string> = {
    'frasco-sal': 'frascos', 'frasco-hacac': 'frascos', 'frasco-nh3': 'frascos', 'frasco-clf': 'frascos', 'frasco-co': 'frascos', espatula: 'balanca',
    balanca: 'balanca', 'vidro-sal': 'balanca', proveta: 'frascos', bequer: 'bequer', chapa: 'quimica', bureta: 'bureta', phmetro: 'phmetro',
    'banho-gelo': 'banho', buchner: 'filtracao', 'vidro-produto': 'produto', estufa: 'estufa', bombonas: 'residuos', pia: 'residuos',
    'res-filtrado': 'residuos', recristal: 'residuos', capela: 'residuos',
  };
  function escolher(a: string | null) {
    sel = a;
    if (!cena || !a) return;
    const id = paraObjeto(a);
    cena.focar(VISAO[id] ?? 'geral');
  }

  // ---------- ações ----------
  async function rodar(fn: () => Promise<void>) {
    if (ocupado) return;
    ocupado = true;
    try {
      await fn();
    } finally {
      ocupado = false;
    }
  }
  async function calibrar() {
    await rodar(async () => {
      statusPh = 'CAL: tampão 4,00…';
      await esperar(1000);
      statusPh = 'CAL: tampão 7,00…';
      await esperar(1000);
      b.calibrarPhmetro();
      statusPh = null;
    });
  }
  function mergulhar() {
    b.imergirEletrodo(!b.eletrodoImerso);
  }
  async function irAoBanho() {
    await rodar(async () => {
      if (!b.passosFeitos.includes('base')) { b.mensagem = { tipo: 'aviso', texto: 'Ainda falta gotejar a amônia até pH 7–8: o resfriamento vem depois da precipitação.' }; return; }
      if (b.eletrodoImerso) b.imergirEletrodo(false);
      await cena?.irBequer('gelo');
      localBq = 'gelo';
      await esperar(1600);
      b.resfriar();
    });
  }
  async function tirarDoBanho() {
    await rodar(async () => {
      await cena?.irBequer('repouso');
      localBq = 'repouso';
    });
  }
  async function despejar() {
    await rodar(async () => {
      if (!vacuo) { b.mensagem = { tipo: 'erro', texto: 'Ligue o vácuo antes de despejar a suspensão.' }; return; }
      if (!b.passosFeitos.includes('base')) { b.mensagem = { tipo: 'erro', texto: 'Termine a precipitação (pH 7–8) antes de filtrar.' }; return; }
      if (filtrado) return;
      if (b.eletrodoImerso) b.imergirEletrodo(false);
      b.filtrar(); // se não resfriou, o motor marca o erro e segue
      await cena?.despejar(corProduto, 0.55);
      filtrado = true;
      localBq = 'repouso';
    });
  }
  async function lavar() {
    await rodar(async () => {
      if (!filtrado) { b.mensagem = { tipo: 'erro', texto: 'Filtre primeiro: a lavagem é feita no sólido já retido no funil.' }; return; }
      if (lavado) return;
      await cena?.lavarSolido('#f7f4e6', 0.55);
      lavado = true;
      b.lavar();
    });
  }
  async function passarSolido() {
    await rodar(async () => {
      if (!lavado) { b.mensagem = { tipo: 'aviso', texto: 'Lave o sólido antes de passá-lo ao vidro de relógio.' }; return; }
      await cena?.transferirSolido(1, '#eee8cc');
      passouSolido = true;
      vacuo = false;
    });
  }
  async function levar(destino: 'bancada' | 'estufa' | 'balanca') {
    await rodar(async () => {
      if (!passouSolido) { b.mensagem = { tipo: 'aviso', texto: 'Ainda não há sólido no vidro de relógio: passe-o do funil (toque no Büchner).' }; return; }
      if (destino === 'estufa') {
        cena?.setPortaEstufa(true);
        portaEstufa = true;
        await esperar(500);
      }
      if (localProd === 'estufa' && destino !== 'estufa') {
        cena?.setPortaEstufa(true);
        await esperar(500);
      }
      await cena?.levarProduto(destino);
      localProd = destino;
      if (destino !== 'estufa') cena?.setPortaEstufa(false);
      if (destino === 'estufa') {
        cena?.setPortaEstufa(false);
        portaEstufa = false;
      }
      if (destino === 'balanca') portaBal = true;
    });
  }
  async function secar() {
    await rodar(async () => {
      if (localProd !== 'estufa') { b.mensagem = { tipo: 'aviso', texto: 'Ponha o vidro com o produto dentro da estufa primeiro.' }; return; }
      if (!lavado) return;
      estufaLigada = true;
      await cena?.secarNaEstufa();
      produtoSeco = true;
      b.secar(setpoint);
      estufaLigada = false;
    });
  }
  async function retirarDaEstufa() {
    await rodar(async () => {
      cena?.setPortaEstufa(true);
      await esperar(500);
      await cena?.levarProduto('bancada');
      localProd = 'bancada';
      cena?.setPortaEstufa(false);
    });
  }
  function pesarProduto() {
    if (localProd !== 'balanca') { b.mensagem = { tipo: 'aviso', texto: 'Leve o vidro com o produto seco à balança.' }; return; }
    if (!produtoSeco) { b.mensagem = { tipo: 'erro', texto: 'Seque o produto na estufa antes de pesar.' }; return; }
    b.pesarProduto();
  }
  function verterAgua() {
    if (b.salPesado === null) { b.mensagem = { tipo: 'erro', texto: 'Transfira o sal ao béquer antes de dissolver.' }; return; }
    if (b.aguaAdicionada) { b.mensagem = { tipo: 'aviso', texto: 'O sal já está dissolvido.' }; return; }
    b.adicionarAgua();
  }
  const reaisPh = $derived(b.phAtual);
  function fecharTorneira() { abertura = 0; }
  function gotejar() { abertura = 0.3; }
  function jorrar() { abertura = 0.9; }
  function umaGota() {
    if (b.motivoSemBase) { b.mensagem = { tipo: 'erro', texto: b.motivoSemBase }; return; }
    cena?.gota();
    b.adicionarBase(SIM.volume_gota_mL, false);
  }
  const nPontos = $derived(b.pontos.length);
  const itemDestino = (id: string, tratamento: string) => b.destinar(id, tratamento);
  const ehResiduo = $derived(sel === 'res-filtrado' || sel === 'recristal' || (sel === 'frasco-clf' && b.testePureza !== null));
  const idResiduo = $derived(sel === 'res-filtrado' ? 'filtrado' : sel === 'recristal' ? 'recristal' : 'cloroformio');
  const verLupa = () => {
    lupa = !lupa;
    if (lupa) cena?.focar('bequer');
  };
  function alternarRaioX() {
    raioX = !raioX;
    cena?.setRaioX(raioX);
    if (raioX) cena?.focar('dentro');
  }
</script>

<div class="bancada3d">
  <div class="palco" bind:this={palco}>
    {#if erro}<p class="erro-3d" role="alert">{erro}</p>{/if}

    <!-- faixa de cima: balão do tutorial + câmera -->
    <div class="topo-palco">
      {#if !b.concluido && guiado}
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
        <button type="button" class="mini" onclick={() => cena?.focar('geral')}>Visão geral</button>
        <button type="button" class="mini" aria-pressed={raioX} onclick={alternarRaioX}>{raioX ? 'Fechar a estufa' : 'Por dentro'}</button>
      </div>
    </div>

    {#if b.mensagem}
      <p class={`msg ${b.mensagem.tipo}`} role="status">{b.mensagem.texto}</p>
    {/if}

    <!-- barra de ações do objeto tocado -->
    {#if objetoSel}
      {@const id = objetoSel.id}
      <div class="acoes" role="region" aria-label={`Ações: ${objetoSel.nome}`}>
        <div class="acoes-topo">
          <strong>{objetoSel.nome}</strong>
          <button type="button" class="fechar" aria-label="Fechar ações" onclick={() => (sel = null)}>×</button>
        </div>
        <p class="legenda">{objetoSel.sobre}</p>
        {#if ficha[id] !== undefined}
          <p class="legenda"><a href={links[ficha[id]].url} target="_blank" rel="noopener">Ficha GHS no PubChem</a> (CID {links[ficha[id]].cid}); a FISPQ do fornecedor é o documento que vale.</p>
        {/if}
        <div class="botoes">
          {#if id === 'frasco-sal'}
            <button type="button" class="botao botao-principal" disabled={b.fichasLidas} onclick={() => b.lerFichas()}>{b.fichasLidas ? 'Fichas lidas ✓' : 'Li as fichas e vou usar EPI e capela'}</button>
          {:else if id === 'frasco-hacac'}
            <div class="botoes" role="group" aria-label="Volume de Hacac a pipetar">
              <button type="button" class="mini" disabled={b.vHacacAdic !== null} onclick={() => b.ajustarHacac(-0.5)}>−0,5</button>
              <button type="button" class="mini" disabled={b.vHacacAdic !== null} onclick={() => b.ajustarHacac(-0.1)}>−0,1</button>
              <span class="mono">{fmt(b.vHacacAdic ?? b.vHacacSel, 1)} mL</span>
              <button type="button" class="mini" disabled={b.vHacacAdic !== null} onclick={() => b.ajustarHacac(0.1)}>+0,1</button>
              <button type="button" class="mini" disabled={b.vHacacAdic !== null} onclick={() => b.ajustarHacac(0.5)}>+0,5</button>
            </div>
            <button type="button" class="botao botao-principal" disabled={b.vHacacAdic !== null} onclick={() => b.juntarHacac()}>{b.vHacacAdic !== null ? 'Hacac junto ✓' : 'Juntar ao béquer'}</button>
          {:else if id === 'frasco-nh3'}
            <button type="button" class="botao botao-principal" disabled={b.buretaCheia} onclick={() => b.encherBureta()}>{b.buretaCheia ? 'Bureta cheia (0,00 mL) ✓' : 'Encher a bureta (25 mL)'}</button>
          {:else if id === 'frasco-clf'}
            <button type="button" class="botao botao-principal" disabled={b.testePureza !== null} onclick={() => b.testarPureza()}>{b.testePureza === null ? 'Testar a pureza (≈ 50 mg do produto)' : b.testePureza ? 'Pureza: dissolveu por inteiro ✓' : 'Pureza: ficou turvo ✗'}</button>
          {:else if id === 'espatula'}
            <p class="mono">no vidro: {fmt(b.massaNaBalanca, 4)} g (alvo ≈ {fmt(SIM.massa_alvo_sal_g, 1)} g)</p>
            <div class="botoes" role="group" aria-label="Tirar sal com a espátula">
              <button type="button" class="mini" disabled={b.salPesado !== null} onclick={() => b.colherSal(1)}>+1 g</button>
              <button type="button" class="mini" disabled={b.salPesado !== null} onclick={() => b.colherSal(0.1)}>+0,1 g</button>
              <button type="button" class="mini" disabled={b.salPesado !== null} onclick={() => b.colherSal(0.01)}>+0,01 g</button>
              <button type="button" class="mini" disabled={b.salPesado !== null} onclick={() => b.colherSal(-0.01)}>−0,01 g</button>
              <button type="button" class="mini" disabled={b.salPesado !== null} onclick={() => b.colherSal(-0.1)}>−0,1 g</button>
            </div>
          {:else if id === 'balanca'}
            <p class="mono">visor: {fmt(localProd === 'balanca' ? (b.massaProduto ?? 0) : b.salPesado !== null ? 0 : b.leituraBalanca, 4)} g</p>
            <button type="button" class="botao botao-principal" onclick={() => b.tararBalanca()} disabled={localProd === 'balanca'}>Tarar (vidro de relógio vazio)</button>
            <button type="button" class="botao botao-secundario" aria-pressed={portaBal} onclick={() => (portaBal = !portaBal)}>{portaBal ? 'Fechar a porta' : 'Abrir a porta'}</button>
            {#if localProd === 'balanca'}
              <button type="button" class="botao botao-principal" disabled={b.massaProduto !== null} onclick={pesarProduto}>{b.massaProduto !== null ? `Pesado: ${fmt(b.massaProduto, 4)} g ✓` : 'Pesar o produto seco'}</button>
            {/if}
          {:else if id === 'vidro-sal'}
            <button type="button" class="botao botao-principal" disabled={b.salPesado !== null} onclick={() => b.transferirSal()}>{b.salPesado !== null ? `Sal no béquer: ${fmt(b.salPesado, 4)} g ✓` : 'Transferir o sal ao béquer'}</button>
          {:else if id === 'proveta'}
            <p class="mono">água: {fmt(agua, 0)} mL</p>
            <button type="button" class="botao botao-principal" disabled={b.aguaAdicionada} onclick={verterAgua}>{b.aguaAdicionada ? 'Sal dissolvido ✓' : 'Verter 30 mL no béquer'}</button>
            <button type="button" class="botao botao-secundario" disabled={ocupado || !filtrado || lavado} onclick={lavar}>{lavado ? 'Sólido lavado ✓' : 'Lavar o sólido no funil (10 mL gelados)'}</button>
          {:else if id === 'bequer'}
            <p class="mono">V = {fmt(volumeBequer, 1)} mL · pH real {reaisPh === null ? '—' : fmt(reaisPh, 2)} · fração de complexo {fmt(b.fracaoReal * 100, 0)}%</p>
            {#if b.previsao !== 'cai' && (b.modo !== 'livre')}
              <div class="botoes" role="group" aria-label="Previsão do pH ao juntar o Hacac">
                <span class="legenda">Ao juntar o Hacac (sem base), o pH vai:</span>
                <button type="button" class="mini" aria-pressed={b.previsao === 'sobe'} onclick={() => b.prever('sobe')}>↑ subir</button>
                <button type="button" class="mini" aria-pressed={b.previsao === 'cai'} onclick={() => b.prever('cai')}>↓ cair</button>
                <button type="button" class="mini" aria-pressed={b.previsao === 'igual'} onclick={() => b.prever('igual')}>= ficar igual</button>
              </div>
            {/if}
            <button type="button" class="botao botao-secundario" aria-pressed={lupa} onclick={verLupa}>{lupa ? 'Fechar a lupa' : 'Lupa molecular'}</button>
            {#if b.vBase > 0 && !b.passosFeitos.includes('base')}
              <button type="button" class="botao botao-secundario" onclick={() => b.refazerBase()}>Refazer a adição de base</button>
            {/if}
          {:else if id === 'chapa'}
            <button type="button" class="botao botao-principal" aria-pressed={b.agitando} onclick={() => b.ligarAgitacao(!b.agitando)}>{b.agitando ? 'Desligar a agitação' : 'Ligar a agitação (400 rpm)'}</button>
          {:else if id === 'bureta'}
            <p class="mono">{b.buretaCheia ? `V gasto = ${fmt(b.vBase, 2)} mL de ${fmt(V_BURETA_mL, 0)} mL` : 'bureta vazia'}{b.phNoVisor !== null ? ` · pH ${fmt(b.phNoVisor, 2)}` : ''}</p>
            <label class="faixa">
              <span>Torneira: <span class="mono">{abertura < 0.04 ? 'fechada' : abertura < SIM.jorro_acima_de_abertura ? 'pingando' : 'jorrando'}</span></span>
              <input type="range" min="0" max="1" step="0.01" bind:value={abertura} aria-label="Abertura da torneira da bureta" />
            </label>
            <div class="botoes">
              <button type="button" class="mini" onclick={fecharTorneira}>Fechar</button>
              <button type="button" class="mini" onclick={umaGota}>1 gota</button>
              <button type="button" class="mini" onclick={gotejar}>Pingar</button>
              <button type="button" class="mini" onclick={jorrar}>Jorrar</button>
            </div>
            <button type="button" class="botao botao-principal" disabled={b.passosFeitos.includes('base')} onclick={() => { fecharTorneira(); b.fazerPasso('base'); }}>{b.passosFeitos.includes('base') ? 'Base concluída ✓' : 'Terminei (pH 7 a 8)'}</button>
          {:else if id === 'phmetro'}
            <p class="mono">{b.phNoVisor === null ? 'eletrodo fora da solução' : `pH ${fmt(b.phNoVisor, 2)}`} · {nPontos} pontos anotados</p>
            <button type="button" class="botao botao-principal" disabled={ocupado || b.phmetroCalibrado} onclick={calibrar}>{b.phmetroCalibrado ? 'Calibrado (4,00 e 7,00) ✓' : 'Calibrar com tampões 4,00 e 7,00'}</button>
            <button type="button" class="botao botao-secundario" aria-pressed={b.eletrodoImerso} onclick={mergulhar}>{b.eletrodoImerso ? 'Erguer o eletrodo' : 'Mergulhar o eletrodo no béquer'}</button>
            <button type="button" class="botao botao-secundario" disabled={b.saltoOk} onclick={() => b.analisarSalto()}>{b.saltoOk ? `Salto em ${fmt(b.saltoMedido ?? 0, 2)} mL ✓` : 'Analisar a curva anotada (pH × V)'}</button>
          {:else if id === 'banho-gelo'}
            <p class="mono">béquer: {localBq === 'gelo' ? 'no banho' : 'fora do banho'}</p>
            <button type="button" class="botao botao-principal" disabled={ocupado || localBq === 'gelo'} onclick={irAoBanho}>Pôr o béquer no banho (≈ 10 min)</button>
            <button type="button" class="botao botao-secundario" disabled={ocupado || localBq !== 'gelo'} onclick={tirarDoBanho}>Tirar o béquer do banho</button>
          {:else if id === 'buchner'}
            <button type="button" class="botao botao-secundario" aria-pressed={vacuo} disabled={ocupado} onclick={() => (vacuo = !vacuo)}>{vacuo ? 'Desligar o vácuo' : 'Ligar o vácuo'}</button>
            <button type="button" class="botao botao-principal" disabled={ocupado || filtrado} onclick={despejar}>{filtrado ? 'Suspensão filtrada ✓' : 'Despejar a suspensão no funil'}</button>
            <button type="button" class="botao botao-secundario" disabled={ocupado || !filtrado || lavado} onclick={lavar}>{lavado ? 'Sólido lavado ✓' : 'Lavar com 10 mL de água gelada'}</button>
            <button type="button" class="botao botao-secundario" disabled={ocupado || !lavado || passouSolido} onclick={passarSolido}>{passouSolido ? 'Sólido no vidro de relógio ✓' : 'Passar o sólido ao vidro de relógio'}</button>
          {:else if id === 'vidro-produto'}
            <p class="mono">{passouSolido ? (produtoSeco ? 'produto seco' : 'produto úmido') : 'vazio'} · local: {localProd}</p>
            <button type="button" class="botao botao-principal" disabled={ocupado || localProd === 'estufa'} onclick={() => levar('estufa')}>Levar à estufa</button>
            <button type="button" class="botao botao-secundario" disabled={ocupado || localProd === 'balanca'} onclick={() => levar('balanca')}>Levar à balança</button>
            <button type="button" class="botao botao-secundario" disabled={ocupado || localProd === 'bancada'} onclick={() => levar('bancada')}>Deixar na bancada</button>
          {:else if id === 'estufa'}
            <p class="mono">setpoint {fmt(setpoint, 0)} °C · produto {localProd === 'estufa' ? 'dentro' : 'fora'}</p>
            <div class="botoes" role="group" aria-label="Temperatura da estufa">
              <button type="button" class="mini" disabled={ocupado} onclick={() => (setpoint = Math.max(40, setpoint - 5))}>−5 °C</button>
              <span class="mono">{fmt(setpoint, 0)} °C</span>
              <button type="button" class="mini" disabled={ocupado} onclick={() => (setpoint = Math.min(150, setpoint + 5))}>+5 °C</button>
            </div>
            <p class="legenda">O roteiro pede ≈ {SIM.secagem_C_roteiro} °C; este equipamento vem ajustado para 105 °C.</p>
            <button type="button" class="botao botao-principal" disabled={ocupado || localProd !== 'estufa' || produtoSeco} onclick={secar}>{produtoSeco ? 'Produto seco ✓' : 'Ligar e secar (≈ 1 h)'}</button>
            <button type="button" class="botao botao-secundario" disabled={ocupado || localProd !== 'estufa'} onclick={retirarDaEstufa}>Retirar o produto</button>
          {:else if id === 'bombonas'}
            <p class="legenda">Arraste o frasco do resíduo até a bombona certa, ou toque no resíduo e escolha o destino.</p>
          {:else if id === 'pia'}
            <p class="legenda">Hacac, clorofórmio e sais de amônio não vão para a pia.</p>
          {:else if id === 'capela'}
            <button type="button" class="botao botao-principal" aria-pressed={b.capelaLigada} onclick={() => b.ligarCapela(!b.capelaLigada)}>{b.capelaLigada ? 'Desligar a exaustão' : 'Ligar a exaustão'}</button>
          {/if}
          {#if id === 'recristal'}
            <button type="button" class="botao botao-principal" disabled={b.massaRecristalizada !== null} onclick={() => b.recristalizarProduto()}>Recristalizar o produto</button>
            <button type="button" class="botao botao-secundario" aria-pressed={b.capelaLigada} onclick={() => b.ligarCapela(!b.capelaLigada)}>{b.capelaLigada ? 'Capela ligada ✓' : 'Ligar a exaustão da capela'}</button>
          {/if}
        </div>
        {#if ehResiduo}
          <div class="botoes" role="group" aria-label="Destino do resíduo">
            <span class="legenda">Destino:</span>
            {#each TRATAMENTOS as t}
              <button type="button" class="mini" aria-pressed={b.residuos[idResiduo] === t.id} onclick={() => itemDestino(idResiduo, t.id)}>{t.nome}</button>
            {/each}
          </div>
        {/if}
      </div>
    {/if}
  </div>

  <!-- lista de objetos: o mesmo que tocar na cena (teclado e leitor de tela) -->
  <div class="lista" role="toolbar" aria-label="Objetos da bancada">
    {#each OBJETOS as o}
      <button type="button" class="mini" class:proximo={guiado && proximo !== null && paraObjeto(proximo) === o.id} aria-pressed={objetoSel?.id === o.id} onclick={() => escolher(guiado && proximo !== null && paraObjeto(proximo) === o.id ? proximo : o.id)}>{o.nome}</button>
    {/each}
  </div>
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
    height: min(78vh, 720px);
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
    right: var(--espaco-2);
    bottom: var(--espaco-2);
    max-width: 560px;
    max-height: 62%;
    overflow: auto;
    padding: var(--espaco-2) var(--espaco-3);
    border-radius: var(--raio-md);
    background: var(--superficie);
    border: var(--borda-fina) solid var(--borda);
    display: grid;
    gap: var(--espaco-1);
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
      height: 72vh;
    }
    .balao summary {
      min-height: var(--altura-toque);
    }
    .acoes {
      max-height: 50%;
    }
  }
</style>
