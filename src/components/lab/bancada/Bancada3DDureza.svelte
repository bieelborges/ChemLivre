<script lang="ts">
  // ============================================================
  // Bancada3DDureza.svelte — a bancada 3D da dureza da água com EDTA (A-3).
  // Liga o MOTOR (src/lab/motor/dureza-edta.svelte.ts) à CENA (src/lab/cena/cenaDureza.ts).
  // O aluno toca num objeto e a barra de ações mostra o que dá para fazer com ele; tudo
  // também funciona pela lista de objetos (teclado e leitor de tela). Só é baixado no clique.
  // ============================================================
  import { mount, onMount, tick, unmount } from 'svelte';
  import dados from '../../../data/lab/dureza-edta.json';
  import { criarCenaDureza, type CenaDureza, type EstadoCena } from '../../../lab/cena/cenaDureza';
  import { CLASSES, SIM, TRATAMENTOS, V_AMOSTRA_TEORICO, V_BURETA_mL, type BancadaDureza } from '../../../lab/motor/dureza-edta.svelte';
  import LupaDureza from './LupaDureza.svelte';
  import ReprodutorDemonstracao from './ReprodutorDemonstracao.svelte';

  // aoQuadro: a tela-mãe abre o quadro ampliado (alvo 'quadro-1'…'quadro-4')
  let { b, aoQuadro }: { b: BancadaDureza; aoQuadro: (alvo: string) => void } = $props();

  const fmt = (x: number, c: number) => x.toFixed(c).replace('.', ',').replace('-', '−');
  const reduz = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const esperar = (ms: number) => new Promise<void>((r) => setTimeout(r, reduz ? 40 : ms));
  const links = dados.reagentes_seguranca.lista;
  const ficha: Record<string, number> = { 'frasco-caco3': 0, 'frasco-hcl': 1, 'frasco-edta': 2, 'frasco-tampao': 3, 'frasco-ebt': 4, 'frasco-mgedta': 5, 'frasco-amostra': 6 };

  let palco: HTMLDivElement;
  let cena = $state<CenaDureza | null>(null);
  let erro = $state('');
  let sel = $state<string | null>(null);
  let lupa = $state(false);
  let janelaEl = $state<HTMLDivElement | null>(null);
  let janela = $state<{ left: number; top: number; maxH: number; maxW: number } | null>(null);
  let rep: { parar: (reiniciar?: boolean) => void } | undefined = $state();
  let portaBal = $state(true);
  let abertura = $state(0);

  // ---------- montagem da cena ----------
  onMount(() => {
    try {
      cena = criarCenaDureza(palco);
    } catch (e) {
      erro = 'Este aparelho não conseguiu abrir o 3D (WebGL). Os cálculos e o roteiro escrito continuam acima e abaixo da bancada.';
      return;
    }
    const c = cena;
    c.aoTocar((a) => escolher(a));
    c.anticolisaoRotulos([]);
    c.aoDosar((mL) => dosar(mL));
    c.aoGirarTorneira((a) => (abertura = a));
    c.aoSoltarResiduo((item, destino) => b.destinar(item === 'res-titulado' ? 'titulado' : 'indicadores', destino));
    const lupaInst = mount(LupaDureza, { target: c.ancoraLupa, props: { b } });
    return () => {
      unmount(lupaInst);
      c.destruir();
    };
  });

  // ---------- motor → cena ----------
  const liquido = $derived.by(() => {
    if (b.frasco) return { volume_mL: b.volumeRecipiente, hex: b.cor.hex, opacidade: b.cor.opacidade, agitando: b.agitando };
    // CaCO₃ com HCl: sólido branco turvo até dissolver
    return { volume_mL: b.volumeRecipiente, hex: b.dissolvido ? '#e9eef2' : '#f3f3ef', opacidade: b.dissolvido ? 0.4 : 0.8, agitando: b.agitando };
  });
  const resSobrando = $derived(b.vAmostra !== null && b.residuos.titulado !== 'aquoso');
  const indSobrando = $derived(b.vAmostra !== null && b.residuos.indicadores !== 'organico');
  const estado = $derived<EstadoCena>({
    frascos: {
      caco3: 0.85 - (b.massa !== null ? 0.05 : 0), hcl: 0.8 - (b.hclAdic ? 0.05 : 0), edta: 0.85 - (b.buretaCheia ? 0.1 : 0),
      tampao: 0.8 - (b.tampaoMl > 0 ? 0.05 : 0), ebt: b.ebtAdic ? 0.7 : 0.8, mgedta: b.mgAdic ? 0.7 : 0.8, amostra: 0.85 - (b.vAmostra !== null ? 0.1 : 0),
    },
    balanca: { leitura: b.leituraBalanca, porta: portaBal, poNoVidro: b.massaNaBalanca },
    balao: { cheio: b.balaoPronto, hex: '#e9eef2' },
    recipiente: liquido,
    chapa: { agitando: b.agitando, aquecendo: b.aquecendo },
    bureta: { restantes_mL: b.restantes, abertura, cheia: b.buretaCheia, leitura: b.leitura },
    residuos: { titulado: resSobrando, indicadorDescartado: b.residuos.indicadores === 'organico' },
    niveisBombonas: { aquoso: 0.1 + (b.residuos.titulado === 'aquoso' ? 0.25 : 0), organico: 0.1 + (b.residuos.indicadores === 'organico' ? 0.25 : 0) },
  });
  $effect(() => cena?.aplicar(estado));
  $effect(() => cena?.mostrarLupa(lupa));
  const arrastaveis = $derived([resSobrando ? 'res-titulado' : '', indSobrando ? 'frasco-ebt' : ''].filter(Boolean));
  $effect(() => cena?.definirArrastaveis(arrastaveis));

  // recomeço: devolve tudo ao lugar
  let geracaoVista = 0;
  $effect(() => {
    const g = b.geracao;
    if (g === geracaoVista) return;
    geracaoVista = g;
    portaBal = true; abertura = 0; lupa = false; sel = null;
  });
  // fechou a anotação: a torneira fecha sozinha
  $effect(() => {
    void b.cEdta; void b.vAmostra;
    abertura = 0;
  });

  // torneira: fecha sozinha quando não pode pingar
  function dosar(mL: number) {
    const motivo = b.motivoSemBase;
    if (motivo) {
      abertura = 0;
      b.mensagem = { tipo: 'erro', texto: motivo };
      return;
    }
    b.adicionarEdta(mL);
  }

  // ---------- tutorial: o objeto da vez ganha a seta ----------
  const proximo = $derived.by((): string | null => {
    if (b.concluido) return null;
    switch (b.atual.id) {
      case 'fichas': return 'frasco-caco3';
      case 'pesar': return !b.taraFeita ? 'balanca' : b.massaNaBalanca < SIM.massa_caco3_min_g ? 'espatula' : 'vidro-caco3';
      case 'padrao': return !b.hclAdic ? 'frasco-hcl' : !b.dissolvido || b.aquecendo ? 'chapa' : 'balao';
      case 'bureta': return !b.buretaCheia ? 'frasco-edta' : 'bureta';
      case 'padronizar': return !b.aliquota ? 'balao' : b.tampaoMl === 0 ? 'frasco-tampao' : !b.mgAdic ? 'frasco-mgedta' : !b.ebtAdic ? 'frasco-ebt' : !b.agitando ? 'chapa' : b.fimVisivel ? 'bureta' : 'torneira';
      case 'previsao': return 'recipiente';
      case 'amostra': return b.L0 === null && b.restantes < V_AMOSTRA_TEORICO * 1.15 ? 'frasco-edta' : !b.buretaCheia || b.bolha ? 'bureta' : !b.aliquota ? 'frasco-amostra' : b.tampaoMl === 0 ? 'frasco-tampao' : !b.ebtAdic ? 'frasco-ebt' : !b.agitando ? 'chapa' : b.fimVisivel ? 'bureta' : 'torneira';
      case 'resultado': return 'recipiente';
      case 'residuos': return b.residuos.titulado === 'aquoso' ? 'frasco-ebt' : 'res-titulado';
      default: return null;
    }
  });
  const guiado = $derived(b.modo === 'tutorial' || b.modo === 'demonstracao' || b.ajudaVisivel);
  $effect(() => cena?.destacar(guiado && proximo ? (proximo === 'recipiente' ? 'erlenmeyer' : proximo) : null));

  const DICA_3D: Record<string, string> = {
    fichas: 'Toque no frasco de CaCO₃: abra a ficha e confirme a leitura.',
    pesar: 'Tare a balança, tire CaCO₃ com a espátula (0,20 a 0,30 g) e passe ao erlenmeyer.',
    padrao: 'HCl 1:1 no erlenmeyer, aqueça de leve na chapa, desligue e avolume no balão de 250 mL.',
    bureta: 'No frasco de EDTA: encha a bureta; depois solte o ar da ponta.',
    padronizar: 'No balão, pipete 20,00 mL; junte tampão, Mg-EDTA e EBT; ligue a agitação e titule até o azul puro.',
    previsao: 'Toque no erlenmeyer e escolha a dureza que você espera da água.',
    amostra: 'Reencha a bureta, pipete 50,00 mL da água, junte tampão e EBT; titule devagar até o azul puro.',
    resultado: 'Toque no erlenmeyer e calcule a dureza em mg/L de CaCO₃.',
    residuos: 'Arraste o resíduo titulado à bombona A e o frasco de EBT à bombona B.',
  };

  // ---------- o que cada objeto é ----------
  const OBJETOS = $derived<{ id: string; nome: string; sobre: string }[]>([
    { id: 'frasco-caco3', nome: 'CaCO₃', sobre: 'Carbonato de cálcio seco: padrão primário (100,09 g/mol) do Ca²⁺. Ficha GHS no link.' },
    { id: 'frasco-hcl', nome: 'HCl 1:1', sobre: 'Dissolve o CaCO₃ soltando CO₂. Poucos mL, sem excesso de ácido.' },
    { id: 'frasco-edta', nome: 'EDTA ≈ 0,01 mol/L', sobre: 'Titulante de concentração só aproximada, guardado em plástico (o vidro solta Ca²⁺ e Mg²⁺). Será padronizado com o CaCO₃.' },
    { id: 'frasco-tampao', nome: 'Tampão pH 10', sobre: 'NH₃/NH₄Cl: segura o pH em 10,0 (α4 = 0,35) enquanto a reação libera H⁺. Cheiro forte: tampe logo. O pH do tampão se confere com o pHmetro (página de equipamentos).' },
    { id: 'frasco-ebt', nome: 'EBT', sobre: 'Negro de Eriocromo T: vinho ligado ao Mg²⁺/Ca²⁺, azul livre em pH 10. A sobra vai à bombona B.' },
    { id: 'frasco-mgedta', nome: 'Mg-EDTA', sobre: 'Traço de MgY²⁻: dá Mg²⁺ ao indicador no padrão de Ca²⁺ puro. Não muda a quantidade de EDTA gasta.' },
    { id: 'frasco-amostra', nome: 'Água da torneira', sobre: 'A amostra didática: Ca²⁺ e Mg²⁺ dissolvidos. Pipete 50,00 mL.' },
    { id: 'espatula', nome: 'Espátula', sobre: 'Espátula de aço inox (≈ 15 cm). Tire o CaCO₃ aos poucos para o vidro de relógio.' },
    { id: 'balanca', nome: 'Balança', sobre: 'Analítica de 4 casas (0,0001 g), com corta-vento. Proporção aproximada.' },
    { id: 'vidro-caco3', nome: 'Vidro de relógio', sobre: 'Vidro de relógio de 80 mm sobre o prato (≈ 18,4 g: por isso se tara).' },
    { id: 'balao', nome: 'Balão de 250 mL', sobre: 'Balão volumétrico classe A (ISO 1042): o padrão de Ca²⁺ é avolumado aqui e dele saem as alíquotas de 20,00 mL.' },
    { id: 'recipiente', nome: 'Erlenmeyer', sobre: 'Erlenmeyer de 250 mL com barra magnética sobre fundo claro: a cor do EBT é o instrumento. A lupa mostra com quem o indicador está ligado.' },
    { id: 'chapa', nome: 'Chapa', sobre: 'Agita (400 rpm) e aquece de leve só para expulsar o CO₂ do padrão.' },
    { id: 'bureta', nome: 'Bureta (EDTA)', sobre: 'Bureta de 25 mL classe A, divisão de 0,1 mL (±0,03 mL, ISO 385). Arraste a torneira: pouco aberta pinga; muito aberta jorra. Perto do fim, uma gota por vez.' },
    { id: 'bombonas', nome: 'Bombonas', sobre: 'A: aquosos com sais, tampão e quelantes. B: orgânicos não halogenados (EBT em solvente). Arraste o resíduo até a certa.' },
    { id: 'pia', nome: 'Pia', sobre: 'Destino ERRADO para os resíduos deste experimento.' },
  ]);
  const QUADROS = dados.quadros.itens.map((q) => ({ id: q.alvo, nome: `Quadro: ${q.titulo}` }));
  const CENA_NOME: Record<string, string> = { espatula: 'espatula', balanca: 'balanca', balao: 'balao', chapa: 'chapa', bureta: 'bureta', bombonas: 'residuo-ácidos/bases aquosos', pia: 'pia' };
  const paraObjeto = (a: string): string => {
    if (['display', 'tara', 'porta', 'prato'].includes(a)) return 'balanca';
    if (a.startsWith('chapa')) return 'chapa';
    if (['bureta', 'torneira', 'suporte'].includes(a)) return 'bureta';
    if (a === 'erlenmeyer') return 'recipiente';
    if (a.startsWith('residuo-')) return 'bombonas';
    return a;
  };
  const cenaNome = (id: string) => (id === 'recipiente' ? 'erlenmeyer' : (CENA_NOME[id] ?? id));
  const objetoSel = $derived(sel ? (OBJETOS.find((o) => o.id === paraObjeto(sel!)) ?? (sel === 'res-titulado' ? { id: sel, nome: 'Resíduo titulado', sobre: 'Solução final da titulação: tampão amoniacal, EDTA, Ca²⁺/Mg²⁺ e traços de EBT. Arraste à bombona A.' } : null)) : null);

  // ---------- seleção: a câmera enquadra ESSE objeto; a janela de ações fica ao lado dele ----------
  const MARGEM: Record<string, number> = { bureta: 1.5, balanca: 2.1, chapa: 2.6, erlenmeyer: 3.2, balao: 2.6, pia: 2.2, 'residuo-ácidos/bases aquosos': 2.4 };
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
    pesar: ['bal'], padrao: ['rec', 'balao'], bureta: ['bur'], padronizar: ['balao', 'rec', 'bur'], previsao: ['rec'], amostra: ['rec', 'bur'], resultado: ['rec'], residuos: ['rec'],
  };
  const ROT_OBJ: Record<string, string> = { balanca: 'bal', 'vidro-caco3': 'bal', balao: 'balao', recipiente: 'rec', bureta: 'bur' };
  $effect(() => {
    if (!cena) return;
    if (b.modo === 'livre') return cena.mostrarRotulos(null);
    const ids = new Set(ROT_ETAPA[b.atual.id] ?? []);
    if (objetoSel && ROT_OBJ[objetoSel.id]) ids.add(ROT_OBJ[objetoSel.id]);
    cena.mostrarRotulos([...ids]);
  });

  // ---------- demonstração narrada: ≥ 6 s por passo, legenda, câmera no objeto da etapa ----------
  const DEMO: Record<string, { legenda: string; cam: string }> = {
    fichas: { cam: 'frasco-caco3', legenda: 'Antes de abrir qualquer frasco, lemos as fichas de segurança: cada rótulo mostra os pictogramas de risco. Óculos, jaleco e luvas são o mínimo; o tampão amoniacal pede frasco sempre tampado.' },
    pesar: { cam: 'balanca', legenda: 'Tara com o vidro de relógio e 0,25 g de CaCO₃, o padrão primário de Ca²⁺. A massa que de fato foi pesada é a que entra nas contas.' },
    padrao: { cam: 'chapa', legenda: 'HCl 1:1 dissolve o CaCO₃ soltando CO₂ (CaCO₃ + 2 H⁺ → Ca²⁺ + CO₂ + H₂O). Um aquecimento brando expulsa o CO₂ dissolvido; depois de esfriar, avolumamos a 250 mL: é o padrão de Ca²⁺.' },
    bureta: { cam: 'frasco-edta', legenda: 'O EDTA fica em frasco de plástico, porque o vidro solta Ca²⁺ e Mg²⁺. Enchemos a bureta e soltamos o ar da ponta: com bolha, o V lido sairia maior que o entregue.' },
    agitar: { cam: 'chapa', legenda: 'Ligamos a agitação, para o EDTA se misturar à medida que cai.' },
    padronizar: { cam: 'recipiente', legenda: 'Alíquota de 20,00 mL, tampão pH 10 (α4 = 0,35), um traço de Mg-EDTA e EBT: vinho. O EDTA complexa o Ca²⁺ e, no fim, tira o Mg²⁺ do indicador, que fica azul. A conta é c(EDTA) = n(Ca²⁺)/V.' },
    previsao: { cam: 'recipiente', legenda: 'Antes de titular a água da torneira: a crosta na chaleira sugere muito cálcio e magnésio. Esperamos uma água dura, e só o resultado vai dizer o quanto.' },
    amostra: { cam: 'bureta', legenda: 'Reenchemos a bureta e pipetamos 50,00 mL da água. Com tampão e EBT a solução fica vinho; perto do fim vai uma gota por vez, porque a troca no indicador é lenta. Paramos no azul puro, sem vestígio de vinho.' },
    resultado: { cam: 'recipiente', legenda: 'Dureza = c(EDTA)·V·M(CaCO₃)·1000/V(amostra), em mg/L de CaCO₃. Comparamos com o valor verdadeiro da água simulada e classificamos como mole, moderada, dura ou muito dura.' },
    residuos: { cam: 'bombonas', legenda: 'O resíduo aquoso, com tampão e EDTA, vai à bombona A; o EBT em solvente vai à bombona B. Nada disso vai para a pia.' },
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
  function fecharTorneira() { abertura = 0; }
  function gotejar() { abertura = 0.3; }
  function jorrar() { abertura = 0.9; }
  function umaGota() {
    if (b.motivoSemBase) { b.mensagem = { tipo: 'erro', texto: b.motivoSemBase }; return; }
    cena?.gota();
    b.adicionarEdta(SIM.volume_gota_mL);
  }
  const verLupa = () => {
    lupa = !lupa;
    if (lupa) void cena?.focarObjeto('erlenmeyer', 2.6);
  };
  const ehResiduo = $derived(sel === 'res-titulado' || (sel === 'frasco-ebt' && b.vAmostra !== null));
  const idResiduo = $derived(sel === 'res-titulado' ? 'titulado' : 'indicadores');
  const anotar = () => (b.fase === 'padronizacao' ? b.anotarPadronizacao() : b.anotarAmostra());
  const rotuloAnotar = $derived(b.fase === 'padronizacao' ? 'Anotar V (azul puro)' : b.vAmostra === null ? 'Anotar V da água (azul puro)' : 'V anotado ✓');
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
          {#if id === 'frasco-caco3'}
            <button type="button" class="botao botao-principal" disabled={b.fichasLidas} onclick={() => b.lerFichas()}>{b.fichasLidas ? 'Fichas lidas ✓' : 'Li as fichas e vou usar EPI'}</button>
          {:else if id === 'frasco-hcl'}
            <button type="button" class="botao botao-principal" disabled={b.hclAdic} onclick={() => b.juntarHcl()}>{b.hclAdic ? 'HCl junto ✓' : 'Juntar HCl 1:1 ao CaCO₃'}</button>
          {:else if id === 'frasco-edta'}
            <button type="button" class="botao botao-principal" disabled={b.vBase > 0} onclick={() => b.encherBureta()}>{b.buretaCheia ? 'Reencher e zerar (25 mL)' : 'Encher a bureta (25 mL)'}</button>
          {:else if id === 'frasco-tampao'}
            <button type="button" class="botao botao-principal" disabled={b.tampaoMl > 0} onclick={() => b.juntarTampao()}>{b.tampaoMl > 0 ? 'Tampão junto ✓' : `Juntar ${SIM.volume_tampao_mL} mL (pH 10)`}</button>
            <button type="button" class="botao botao-secundario" onclick={() => b.juntarTampao(true)}>Juntar mais {SIM.volume_tampao_excesso_mL} mL (excesso)</button>
          {:else if id === 'frasco-ebt'}
            <button type="button" class="botao botao-principal" disabled={b.ebtAdic} onclick={() => b.juntarEbt()}>{b.ebtAdic ? 'EBT junto ✓' : 'Juntar 3 gotas de EBT'}</button>
          {:else if id === 'frasco-mgedta'}
            <button type="button" class="botao botao-principal" disabled={b.mgAdic} onclick={() => b.juntarMgEdta()}>{b.mgAdic ? 'Mg-EDTA junto ✓' : 'Juntar o traço de Mg-EDTA'}</button>
          {:else if id === 'frasco-amostra'}
            <button type="button" class="botao botao-principal" disabled={b.aliquota && b.fase === 'amostra'} onclick={() => b.pipetarAmostra()}>{b.aliquota && b.fase === 'amostra' ? 'Água no erlenmeyer ✓' : 'Pipetar 50,00 mL para o erlenmeyer'}</button>
          {:else if id === 'espatula'}
            <p class="mono">no vidro: {fmt(b.massaNaBalanca, 4)} g (alvo ≈ {fmt(SIM.massa_caco3_alvo_g, 2)} g)</p>
            <div class="botoes" role="group" aria-label="Tirar CaCO₃ com a espátula">
              {#each [0.1, 0.05, 0.01, -0.01, -0.05] as dm}
                <button type="button" class="mini" disabled={b.massa !== null} onclick={() => b.colherCaco3(dm)}>{dm > 0 ? '+' : '−'}{fmt(Math.abs(dm), 2)} g</button>
              {/each}
            </div>
          {:else if id === 'balanca'}
            <p class="mono">visor: {fmt(b.leituraBalanca, 4)} g · {b.massa === null ? 'sem porção guardada' : `porção guardada: ${fmt(b.massa, 4)} g`}</p>
            <button type="button" class="botao botao-principal" onclick={() => b.tararBalanca()}>Tarar (vidro de relógio vazio)</button>
            <button type="button" class="botao botao-secundario" aria-pressed={portaBal} onclick={() => (portaBal = !portaBal)}>{portaBal ? 'Fechar a porta' : 'Abrir a porta'}</button>
          {:else if id === 'vidro-caco3'}
            <button type="button" class="botao botao-principal" disabled={b.massa !== null} onclick={() => b.transferirCaco3()}>{b.massa !== null ? 'CaCO₃ no erlenmeyer ✓' : 'Passar o CaCO₃ ao erlenmeyer'}</button>
          {:else if id === 'balao'}
            <p class="mono">{b.balaoPronto ? `padrão: ${fmt((b.cPadrao ?? 0) * 1000, 3)} mmol/L de Ca²⁺` : 'padrão ainda não preparado'}</p>
            <button type="button" class="botao botao-principal" disabled={b.balaoPronto} onclick={() => b.avolumar()}>{b.balaoPronto ? 'Avolumado a 250 mL ✓' : 'Transferir e avolumar a 250 mL'}</button>
            <button type="button" class="botao botao-secundario" disabled={!b.balaoPronto || (b.aliquota && b.fase === 'padronizacao') || b.fase !== 'padronizacao'} onclick={() => b.pipetarPadrao()}>{b.aliquota && b.fase === 'padronizacao' ? 'Alíquota no erlenmeyer ✓' : 'Pipetar 20,00 mL para o erlenmeyer'}</button>
          {:else if id === 'recipiente'}
            <p class="mono">V = {fmt(b.volumeRecipiente, 1)} mL · pH {b.aliquota ? fmt(b.ph, 1) : '—'} · cor: {b.ebtAdic && b.aliquota ? b.cor.rotulo : 'incolor'}</p>
            {#if b.vPadrao !== null}<p class="mono">padronização: V = {fmt(b.vPadrao, 2)} mL · c(EDTA) = {fmt(b.cEdta ?? 0, 5)} mol/L</p>{/if}
            {#if b.cEdta !== null && b.previsao === null}
              <div class="botoes" role="group" aria-label="Previsão da dureza">
                <span class="legenda">Que dureza você espera?</span>
                {#each CLASSES as c}
                  <button type="button" class="mini" aria-pressed={b.previsao === c} onclick={() => b.prever(c)}>{c}</button>
                {/each}
              </div>
            {/if}
            <button type="button" class="botao botao-secundario" aria-pressed={lupa} onclick={verLupa}>{lupa ? 'Fechar a lupa' : 'Lupa molecular'}</button>
            <button type="button" class="botao botao-secundario" disabled={!b.aliquota || (b.fase === 'amostra' && b.vAmostra !== null)} onclick={() => b.refazerFrasco()}>Esvaziar e refazer este erlenmeyer</button>
            <button type="button" class="botao botao-principal" disabled={b.vAmostra === null || b.resultado !== null} onclick={() => b.calcularResultado()}>{b.resultado ? `dureza = ${fmt(b.resultado.dureza, 1)} mg/L ✓` : 'Calcular a dureza'}</button>
          {:else if id === 'chapa'}
            <button type="button" class="botao botao-principal" aria-pressed={b.agitando} onclick={() => b.ligarAgitacao(!b.agitando)}>{b.agitando ? 'Desligar a agitação' : 'Ligar a agitação (400 rpm)'}</button>
            <button type="button" class="botao botao-secundario" aria-pressed={b.aquecendo} disabled={!b.hclAdic || b.balaoPronto} onclick={() => b.aquecer(!b.aquecendo)}>{b.aquecendo ? 'Desligar o aquecimento' : b.dissolvido ? 'Aquecimento feito ✓ (ligar de novo)' : 'Aquecer de leve (≈ 80 °C)'}</button>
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
            <button type="button" class="botao botao-principal" disabled={b.fase === 'amostra' && b.vAmostra !== null} onclick={() => { fecharTorneira(); anotar(); }}>{rotuloAnotar}</button>
          {:else if id === 'bombonas'}
            <p class="legenda">Arraste o resíduo até a bombona certa, ou toque no resíduo e escolha o destino.</p>
          {:else if id === 'pia'}
            <p class="legenda">Tampão amoniacal e EBT não vão para a pia.</p>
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
    Peças genéricas, sem marca, em escala aproximada (medidas em <code>src/data/lab/pecas-*.json</code>, várias ainda <code>[PENDENTE_FONTE]</code>; a pipeta volumétrica não é desenhada: pipetar é uma ação no balão e no frasco da água).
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
