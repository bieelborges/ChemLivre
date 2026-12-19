<script lang="ts">
  // ============================================================
  // Bancada3DClae.svelte — a bancada 3D de SPE C18 + CLAE-UV de cafeína, paracetamol e AAS (A-5).
  // Liga o MOTOR (src/lab/motor/clae-analgesicos.svelte.ts) à CENA (src/lab/cena/cenaClae.ts).
  // O aluno toca num objeto e a barra de ações mostra o que dá para fazer com ele; tudo também
  // funciona pela lista de objetos (teclado e leitor de tela). Só é baixado no clique.
  // ============================================================
  import { onMount, tick, unmount, untrack, mount } from 'svelte';
  import dados from '../../../data/lab/clae-analgesicos.json';
  import { criarCenaClae, type CenaClae, type EstadoCena } from '../../../lab/cena/cenaClae';
  import { NOME_FRASCO, SIM, TRATAMENTOS, type BancadaClae, type FrascoInj, type Previsao } from '../../../lab/motor/clae-analgesicos.svelte';
  import { CURTO, rsMinimo } from '../../../lab/modelos/clae-analgesicos';
  import LupaClae from './LupaClae.svelte';
  import ReprodutorDemonstracao from './ReprodutorDemonstracao.svelte';

  // aoQuadro: a tela-mãe abre o quadro ampliado (alvo 'quadro-1'…'quadro-4')
  let { b, aoQuadro }: { b: BancadaClae; aoQuadro: (alvo: string) => void } = $props();

  const fmt = (x: number, c: number) => x.toFixed(c).replace('.', ',').replace('-', '−');
  const reduz = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const links = dados.reagentes_seguranca.lista;
  const ficha: Record<string, number> = { 'frasco-acn': 0, 'frasco-tampao': 1, 'frasco-metanol': 2, 'vial-p1': 3, 'vial-p2': 3, 'vial-p3': 3, 'vial-amostra': 4 };
  const FRASCOS: FrascoInj[] = ['p1', 'p2', 'p3', 'amostra'];
  const RES_BOMB = 'residuo-orgânico não halogenado';

  let palco: HTMLDivElement;
  let raiz: HTMLDivElement;
  let cena = $state<CenaClae | null>(null);
  let erro = $state('');
  let sel = $state<string | null>(null);
  let raioX = $state(false);
  let lupa = $state(false);
  let janelaEl = $state<HTMLDivElement | null>(null);
  let janela = $state<{ left: number; top: number; maxH: number; maxW: number } | null>(null);
  let rep: { parar: (reiniciar?: boolean) => void } | undefined = $state();

  // ---------- montagem da cena ----------
  onMount(() => {
    try {
      cena = criarCenaClae(palco);
    } catch (e) {
      erro = 'Este aparelho não conseguiu abrir o 3D (WebGL). Os cálculos e o roteiro escrito continuam acima e abaixo da bancada.';
      return;
    }
    const c = cena;
    c.anticolisaoRotulos([]);
    c.aoTocar((a) => escolher(a));
    c.aoArrastarPhi((p) => b.ajustarPhi(b.phi + 0.05 * p));
    c.aoSoltarResiduo((item, destino) => b.destinar(item === 'res-efluente' ? 'efluente' : 'cartucho', destino));
    const lupaInst = mount(LupaClae, { target: c.ancoraLupa, props: { b } });
    return () => {
      unmount(lupaInst);
      c.destruir();
    };
  });
  $effect(() => cena?.mostrarLupa(lupa));

  // ---------- motor → cena ----------
  const COR_PICO: Record<string, string> = { paracetamol: '#2f7bbf', cafeina: '#8a6d3b', aas: '#b5452a' };
  const resEf = $derived(b.resultado !== null && b.residuos.efluente !== 'organicos');
  const resCart = $derived(b.resultado !== null && b.residuos.cartucho !== 'solidos');
  const estado = $derived<EstadoCena>({
    frascos: { acn: b.bombaLigada ? 0.6 : 0.85, tampao: b.ph !== null ? 0.6 : 0.85, metanol: b.spe === 'novo' ? 0.85 : 0.7 },
    balanca: { leitura: b.poNoBalao ? 0 : b.leituraBalanca / 1000, porta: b.massaPesada === null && b.taraFeita, poNoVidro: b.poNoBalao ? 0 : b.massaNaBalanca / 700 },
    balao: { visivel: true, nivel: b.avolumado ? 1 : b.poNoBalao ? 0.12 : 0, hex: b.avolumado ? '#f1ecd8' : '#eef4ff' },
    spe: b.spe,
    vialAmostra: b.vialCheio,
    phi: b.phi,
    ph: b.ph,
    desgaseificada: b.desgaseificada,
    bomba: { bar: b.pressao, ligada: b.bombaLigada, desarmada: b.erros.includes('pressao') && !b.bombaLigada && b.desarmada, oscilando: b.bombaLigada && !b.desgaseificada },
    valvula: b.valvula,
    alca: b.alca,
    sujo: b.sujo,
    monitor: {
      pontos: b.cromatograma.pontos,
      tMax: b.cromatograma.tMax,
      picos: b.cromatograma.picos.map((p) => ({ id: p.id, nome: p.nome, cor: COR_PICO[p.id], tR: p.tR })),
      espiculas: b.espiculas,
      vazio: b.ultima === null,
      aviso: b.ultima === null ? null : b.picoNaFrente ? 'pico colado à frente do solvente' : b.rsAgora < SIM.rs_linha_de_base ? `Rs mínimo ${fmt(b.rsAgora, 1)} (< 1,5)` : null,
    },
    residuos: { efluente: resEf, cartucho: resCart },
    niveisBombonas: { organicos: 0.1 + (b.residuos.efluente === 'organicos' ? 0.25 : 0), solidos: 0.1 + (b.residuos.cartucho === 'solidos' ? 0.25 : 0) },
  });
  $effect(() => cena?.aplicar(estado));
  const arrastaveis = $derived([resEf ? 'res-efluente' : '', resCart ? 'res-cartucho' : ''].filter(Boolean));
  $effect(() => cena?.definirArrastaveis(arrastaveis));

  // recomeço: devolve tudo ao lugar
  let geracaoVista = 0;
  $effect(() => {
    const g = b.geracao;
    if (g === geracaoVista) return;
    geracaoVista = g;
    lupa = false; sel = null; raioX = false;
  });

  // ---------- tutorial: o objeto da vez ganha a seta ----------
  const proxFrasco = $derived(FRASCOS.find((f) => !b.injecoes.some((i) => i.frasco === f)) ?? null);
  const proximo = $derived.by((): string | null => {
    if (b.concluido) return null;
    switch (b.atual.id) {
      case 'fichas': return 'frasco-acn';
      case 'previsao': return 'monitor';
      case 'pesar': return 'balanca';
      case 'extrair': return b.poNoBalao ? 'balao' : 'balanca';
      case 'spe': return 'cartucho';
      case 'filtrar': return b.spe === 'eluido' ? 'filtro' : 'cartucho';
      case 'fasemovel': return b.ph === null ? 'reservatorio-a' : !b.desgaseificada ? 'desgaseificador' : 'bomba';
      case 'injetar': {
        if (b.valvula === 'inject') return 'valvula';
        if (!b.alca && proxFrasco) return `vial-${proxFrasco}`;
        return 'valvula';
      }
      case 'resultado': return 'monitor';
      case 'residuos': return resEf ? 'res-efluente' : 'res-cartucho';
      default: return null;
    }
  });
  const guiado = $derived(b.modo === 'tutorial' || b.modo === 'demonstracao' || b.ajudaVisivel);
  $effect(() => cena?.destacar(guiado ? proximo : null));

  const DICA_3D: Record<string, string> = {
    fichas: 'Toque no frasco de acetonitrila: abra a ficha e confirme a leitura.',
    previsao: 'Toque no monitor e aposte: com mais acetonitrila os picos saem mais cedo, mais tarde ou iguais?',
    pesar: 'Toque na balança: tare, coloque o pó até ≈ 600 mg e registre a massa.',
    extrair: 'Toque na balança para transferir o pó e depois no balão de 250 mL para dissolver e avolumar.',
    spe: 'Toque no cartucho: condicione, aplique e elua (nessa ordem).',
    filtrar: 'Toque no filtro de 0,45 µm para passar o eluato ao vial.',
    fasemovel: 'Escolha o pH no reservatório A, desgaseifique e ligue a bomba. A % de acetonitrila é o botão do reservatório B (arraste).',
    injetar: 'Toque num vial para carregar a alça; depois gire a válvula para INJECT. Padrões 50, 100, 150% e a amostra. Gire o botão de φ e veja os picos andarem.',
    resultado: 'Toque no monitor: calcule as retas e compare os teores com o declarado.',
    residuos: 'Arraste o efluente à bombona A e o cartucho usado ao recipiente C.',
  };

  // ---------- o que cada objeto é ----------
  const OBJETOS: { id: string; nome: string; sobre: string }[] = [
    { id: 'frasco-acn', nome: 'Acetonitrila', sobre: 'Modificador orgânico da fase móvel (reservatório B). Inflamável e tóxica: trabalhe sob exaustão.' },
    { id: 'frasco-tampao', nome: 'Tampão pH 2,5', sobre: 'Reservatório A: água tamponada abaixo do pKa do AAS (3,48), para ele ficar neutro e retido. pH e composição do tampão [PENDENTE_FONTE].' },
    { id: 'frasco-metanol', nome: 'Metanol', sobre: 'Condiciona a C18 (molha as cadeias) antes de aplicar a amostra.' },
    { id: 'balanca', nome: 'Balança', sobre: 'Balança analítica; o pó do comprimido vai no vidro de relógio. O resultado final é corrigido pela massa que você pesou.' },
    { id: 'balao', nome: 'Balão de 250 mL', sobre: 'Extrato do comprimido: 1 comprimido (≈ 600 mg) em 250 mL. Concentração conhecida de tudo o que dissolveu. Medidas de catálogo, proporção aproximada.' },
    { id: 'cartucho', nome: 'Cartucho SPE C18', sobre: 'Extração em fase sólida (Skoog-Fund8, p. 926–927): condicionar, aplicar 0,5 mL e eluir com 5 mL. A C18 retém os analitos e deixa passar sais e açúcares.' },
    { id: 'filtro', nome: 'Filtro de seringa 0,45 µm', sobre: 'Retém partículas que entupiriam a coluna.' },
    { id: 'vials', nome: 'Vials e padrões', sobre: 'Padrões mistos de 50, 100 e 150% (o 100% é o que o comprimido teria se tivesse exatamente o declarado) e o vial da amostra.' },
    { id: 'reservatorio-a', nome: 'Reservatório A', sobre: 'Tampão aquoso com pH escolhido por você. Pescador com filtro de 2 µm.' },
    { id: 'reservatorio-b', nome: 'Reservatório B (acetonitrila)', sobre: 'O botão giratório define a % de acetonitrila (10–80%). Em fase reversa, mais orgânico = picos mais cedo.' },
    { id: 'desgaseificador', nome: 'Desgaseificador', sobre: 'Remove o ar dissolvido: bolhas dão espículas e variam a vazão (Skoog-Inst5, p. 643–644).' },
    { id: 'bomba', nome: 'Bomba e visor de pressão', sobre: 'Vazão constante de 1,0 mL/min; o visor mostra a pressão (corte didático 400 bar).' },
    { id: 'valvula', nome: 'Válvula injetora (6 vias)', sobre: 'LOAD: a alça de 20 µL enche. INJECT: a fase móvel varre a alça para a coluna (Skoog-Inst5, Fig. 28-7).' },
    { id: 'coluna', nome: 'Coluna C18', sobre: '150 × 4,6 mm, 5 µm (proporção de catálogo). Fase reversa: apolar na coluna, polar na fase móvel.' },
    { id: 'detector', nome: 'Detector UV', sobre: 'Um canal em λ fixo; a cela em Z devolve absorbância contra tempo.' },
    { id: 'monitor', nome: 'Monitor: cromatograma', sobre: 'Cromatograma ao vivo: o último frasco injetado, nas condições de agora. Mexa em φ e veja os picos andarem.' },
    { id: 'bombonas', nome: 'Destinos de resíduo', sobre: 'Bombona A: solventes orgânicos / fase móvel. Recipiente C: sólidos contaminados (cartucho, filtro). Arraste o resíduo até o certo.' },
    { id: 'pia', nome: 'Pia', sobre: 'Destino ERRADO: acetonitrila e fármacos não vão à pia.' },
  ];
  const QUADROS = dados.quadros.itens.map((q) => ({ id: q.alvo, nome: `Quadro: ${q.titulo}` }));
  const paraObjeto = (a: string): string => {
    if (a.startsWith('vial-')) return 'vials';
    if (a.startsWith('residuo-')) return 'bombonas';
    if (a === 'vidro-relogio' || a === 'espatula') return 'balanca';
    return a;
  };
  const OBJETO_RES: Record<string, { id: string; nome: string; sobre: string }> = {
    'res-efluente': { id: 'res-efluente', nome: 'Efluente da fase móvel', sobre: 'Água/acetonitrila com fármacos. Arraste à bombona A.' },
    'res-cartucho': { id: 'res-cartucho', nome: 'Cartucho e filtro usados', sobre: 'Sólidos contaminados com orgânicos e fármacos. Arraste ao recipiente C.' },
  };
  const objetoSel = $derived(sel ? (OBJETO_RES[sel] ?? OBJETOS.find((o) => o.id === paraObjeto(sel!)) ?? null) : null);

  // ---------- seleção: a câmera enquadra ESSE objeto; a janela de ações fica ao lado dele ----------
  const VISOES = ['geral', 'quadros', 'preparo', 'balanca', 'balao', 'spe', 'vials', 'cromatografo', 'reservatorios', 'bomba', 'valvula', 'coluna', 'monitor', 'residuos'];
  const MARGEM: Record<string, number> = { balanca: 1.5, balao: 2, cartucho: 2.2, filtro: 4, 'vial-p2': 3, monitor: 1.6, valvula: 2.2, bomba: 2.2, coluna: 2.2, detector: 2.2, desgaseificador: 2.4, 'reservatorio-a': 2.6, 'reservatorio-b': 2.2, pia: 2.2, 'res-efluente': 3, 'res-cartucho': 4, [RES_BOMB]: 2.4 };
  const margemDe = (nome: string) => (nome.startsWith('frasco-') ? 3 : (MARGEM[nome] ?? 2.5)) * (palco.clientWidth < 700 ? 1.3 : 1);
  const cenaNome = (a: string) => (a === 'bombonas' ? RES_BOMB : a === 'vials' ? 'vial-p2' : a);
  let fichaSel = 0;
  /** acha o lugar da janela ao lado do objeto; `minimo` = menor fração da altura natural aceita */
  async function posicionarJanela(nome: string, minimo: number): Promise<boolean> {
    await tick();
    if (!cena || !janelaEl) return true;
    const nat = { w: Math.min(Math.ceil(janelaEl.getBoundingClientRect().width) + 2, palco.clientWidth - 16, 460), h: janelaEl.scrollHeight };
    for (const f of [1, 0.7, 0.55, 0.4]) {
      if (f < minimo) break;
      const alt = Math.max(120, Math.round(nat.h * f) + 6);
      const p = cena.posicaoJanelaAcoes(nome, { w: nat.w, h: alt });
      if (p && !p.cobre) {
        janela = { left: p.left, top: p.top, maxH: alt, maxW: nat.w };
        return true;
      }
    }
    return false;
  }
  async function escolher(a: string | null) {
    if (a?.startsWith('quadro-')) {
      aoQuadro(a);
      return;
    }
    if (a === 'vials') a = `vial-${proxFrasco ?? 'p2'}`;
    const minha = ++fichaSel;
    sel = a;
    janela = null;
    if (!cena || !a) {
      cena?.liberarTransparencias();
      cena?.anticolisaoRotulos([]);
      return;
    }
    const nome = cenaNome(a);
    cena.anticolisaoRotulos([nome]);
    let m = margemDe(nome);
    for (let t = 0; t < 4; t++) {
      await cena.focarObjeto(nome, m);
      if (minha !== fichaSel || b.modo === 'demonstracao') return;
      if (await posicionarJanela(nome, t < 3 ? 1 : 0.4)) return;
      if (minha !== fichaSel) return;
      m *= 1.35;
    }
    if (janelaEl) janela = { left: 8, top: 8, maxH: Math.round(palco.clientHeight * 0.5), maxW: Math.min(460, palco.clientWidth - 16) };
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
    pesar: ['balanca'], extrair: ['balanca', 'balao'], spe: ['spe', 'balao'], filtrar: ['spe', 'filtro', 'vials'], injetar: ['vials', 'monitor'], resultado: ['monitor'],
  };
  const ROT_OBJ = (a: string): string[] => {
    const o = paraObjeto(a);
    return o === 'balanca' ? ['balanca'] : o === 'balao' ? ['balao'] : o === 'cartucho' ? ['spe'] : o === 'filtro' ? ['filtro'] : o === 'vials' ? ['vials'] : o === 'monitor' ? ['monitor'] : [];
  };
  $effect(() => {
    if (!cena) return;
    if (b.modo === 'livre') return cena.mostrarRotulos(null);
    const ids = new Set(b.concluido ? [] : (ROT_ETAPA[b.atual.id] ?? []));
    if (sel) ROT_OBJ(sel).forEach((i) => ids.add(i));
    cena.mostrarRotulos([...ids]);
  });

  // ---------- demonstração narrada (ReprodutorDemonstracao) ----------
  const DEMO = dados.demonstracao.passos as Record<string, { camera: string; legenda: string }>;
  let maxFeito = -1;
  const passosDemo = $derived(
    b.roteiroNarrado().map((g, k) => ({
      legenda: DEMO[g.id]?.legenda ?? g.id,
      camera: DEMO[g.id]?.camera,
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
  function cameraDemo(nome: string) {
    if (!cena) return;
    sel = null;
    janela = null;
    cena.liberarTransparencias();
    if (VISOES.includes(nome)) {
      cena.anticolisaoRotulos([]);
      cena.focar(nome);
    } else {
      cena.anticolisaoRotulos([nome]);
      void cena.focarObjeto(nome, margemDe(nome));
    }
  }
  $effect(() => {
    if (b.modo !== 'demonstracao') {
      maxFeito = -1;
      rep?.parar();
    }
  });
  // ao entrar na demonstração, rola a página para ver o palco e a legenda juntos
  $effect(() => {
    if (b.modo === 'demonstracao' && cena) untrack(() => raiz?.scrollIntoView({ block: 'start', behavior: reduz ? 'auto' : 'smooth' }));
  });

  // ---------- ações ----------
  function verLupa() {
    lupa = !lupa;
    if (lupa) cena?.focar('coluna');
  }
  const CAMINHO = [
    'Reservatórios A (tampão) e B (acetonitrila), com filtro de 2 µm no pescador',
    'Desgaseificador: tira o ar dissolvido',
    'Bomba: vazão constante de 1,0 mL/min, pressão no visor',
    'Válvula injetora: LOAD enche a alça de 20 µL; INJECT leva a amostra à coluna',
    'Coluna C18: separa por polaridade (fase reversa)',
    'Detector UV: cela em Z, um canal',
    'Monitor: absorbância × tempo (cromatograma)',
  ];
  const ehResiduo = $derived(sel === 'res-efluente' || sel === 'res-cartucho');
  const idResiduo = $derived(sel === 'res-efluente' ? 'efluente' : 'cartucho');
  const idSel = $derived(sel ? (OBJETO_RES[sel] ? sel : paraObjeto(sel)) : null);
  const vialSel = $derived(sel && sel.startsWith('vial-') ? (sel.slice(5) as FrascoInj) : null);
</script>

<div class="bancada3d" bind:this={raiz}>
  <div class="palco" class:demo={b.modo === 'demonstracao'} bind:this={palco}>
    {#if erro}<p class="erro-3d" role="alert">{erro}</p>{/if}

    <!-- faixa de cima: balão do tutorial + câmera -->
    <div class="topo-palco">
      {#if !b.concluido && guiado && b.modo !== 'demonstracao' && !objetoSel}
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
        <button type="button" class="mini" onclick={() => { fecharJanela(); cena?.focar('preparo'); }}>Preparo</button>
        <button type="button" class="mini" onclick={() => { fecharJanela(); cena?.focar('cromatografo'); }}>Cromatógrafo</button>
        <button type="button" class="mini" aria-pressed={raioX} onclick={() => { raioX = !raioX; if (raioX) { fecharJanela(); cena?.focar('cromatografo'); } }}>
          {raioX ? 'Fechar' : 'Por dentro'}
        </button>
      </div>
    </div>

    {#if b.mensagem && b.modo !== 'demonstracao'}
      <p class={`msg ${b.mensagem.tipo}`} role="status">{b.mensagem.texto}</p>
    {/if}

    <!-- legenda do caminho da fase móvel (aparelho aberto) -->
    {#if raioX && !objetoSel && !lupa && cena}
      <div class="caminho" role="region" aria-label="Caminho da fase móvel">
        <div class="acoes-topo">
          <strong>Caminho da fase móvel</strong>
          <button type="button" class="fechar" aria-label="Fechar o aparelho" onclick={() => (raioX = false)}>×</button>
        </div>
        <ol>
          {#each CAMINHO as t}<li>{t}</li>{/each}
        </ol>
        <p class="legenda">Mesma ordem das peças do equipamento: <a href="/equipamentos/clae-hplc">CLAE por dentro</a> (Skoog-Inst5, cap. 28, p. 645–650).</p>
      </div>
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
          <strong>{vialSel ? `Vial: ${NOME_FRASCO[vialSel]}` : objetoSel.nome}</strong>
          <button type="button" class="fechar" aria-label="Fechar ações" onclick={fecharJanela}>×</button>
        </div>
        <p class="legenda">{objetoSel.sobre}</p>
        {#if idSel && ficha[sel ?? ''] !== undefined}
          <p class="legenda"><a href={links[ficha[sel ?? '']].url} target="_blank" rel="noopener">Ficha GHS no PubChem</a> (busca oficial; CID [PENDENTE_FONTE]); a FISPQ do fornecedor é o documento que vale.</p>
        {/if}
        <div class="botoes">
          {#if id === 'frasco-acn'}
            <button type="button" class="botao botao-principal" disabled={b.fichasLidas} onclick={() => b.lerFichas()}>{b.fichasLidas ? 'Fichas lidas ✓' : 'Li as fichas e vou usar EPI'}</button>
          {:else if id === 'balanca'}
            <p class="mono">balança: {fmt(b.leituraBalanca / 1000, 4)} g{b.massaPesada !== null ? ` · registrado ${fmt(b.massaPesada, 1)} mg` : ''}</p>
            <button type="button" class="botao botao-secundario" disabled={b.taraFeita} onclick={() => b.tararBalanca()}>{b.taraFeita ? 'Tara feita ✓' : 'Tarar (zerar com o vidro de relógio)'}</button>
            <div class="botoes" role="group" aria-label="Pó do comprimido">
              <span class="legenda">Pó (mg):</span>
              {#each [100, 10, 1] as p}<button type="button" class="mini" disabled={b.massaPesada !== null} onclick={() => b.colherPo(p)}>+{p}</button>{/each}
              {#each [10, 1] as p}<button type="button" class="mini" disabled={b.massaPesada !== null} onclick={() => b.colherPo(-p)}>−{p}</button>{/each}
            </div>
            <button type="button" class="botao botao-principal" disabled={b.massaPesada !== null} onclick={() => b.registrarMassa()}>{b.massaPesada !== null ? 'Massa registrada ✓' : 'Registrar a massa'}</button>
            <button type="button" class="botao botao-secundario" disabled={b.massaPesada === null || b.poNoBalao} onclick={() => b.transferirPo()}>{b.poNoBalao ? 'Pó no balão ✓' : 'Transferir o pó ao balão'}</button>
          {:else if id === 'balao'}
            <button type="button" class="botao botao-secundario" disabled={b.massaPesada === null || b.poNoBalao} onclick={() => b.transferirPo()}>{b.poNoBalao ? 'Pó no balão ✓' : 'Transferir o pó'}</button>
            <button type="button" class="botao botao-principal" disabled={!b.poNoBalao || b.avolumado} onclick={() => b.dissolverEAvolumar()}>{b.avolumado ? 'Avolumado a 250 mL ✓' : 'Dissolver e avolumar'}</button>
          {:else if id === 'cartucho'}
            <p class="legenda">Cartucho: {{ novo: 'seco', condicionado: 'condicionado', aplicado: 'amostra retida', eluido: 'eluído' }[b.spe]}</p>
            <button type="button" class="botao botao-secundario" disabled={b.spe !== 'novo'} onclick={() => b.condicionarSPE()}>1. Condicionar (metanol, depois água)</button>
            <button type="button" class="botao botao-secundario" disabled={b.spe === 'aplicado' || b.spe === 'eluido'} onclick={() => b.aplicarSPE()}>2. Aplicar 0,5 mL do extrato</button>
            <button type="button" class="botao botao-principal" disabled={b.spe !== 'aplicado'} onclick={() => b.eluirSPE()}>3. Eluir com 5 mL</button>
          {:else if id === 'filtro'}
            <button type="button" class="botao botao-principal" disabled={b.vialCheio} onclick={() => b.filtrar()}>{b.filtrado ? 'Filtrado ✓' : 'Filtrar o eluato e encher o vial'}</button>
            <button type="button" class="botao botao-secundario" disabled={b.vialCheio} onclick={() => b.encherVialDireto()}>Encher o vial sem filtrar</button>
          {:else if id === 'vials'}
            {#if vialSel}
              <p class="legenda">{vialSel === 'amostra' ? (b.vialCheio ? 'Vial da amostra pronto.' : 'Ainda vazio: faça o SPE e filtre.') : 'Padrão misto de paracetamol, cafeína e AAS.'}</p>
              <button type="button" class="botao botao-principal" disabled={b.valvula !== 'load' || (vialSel === 'amostra' && !b.vialCheio)} onclick={() => b.carregarAlca(vialSel)}>{b.alca === vialSel ? 'Alça carregada ✓' : 'Carregar a alça (LOAD)'}</button>
              {#if b.injecaoDe(vialSel)}<p class="mono">já injetado: Rs mín. {fmt(rsMinimo(b.injecaoDe(vialSel)!.picos), 1)}</p>{/if}
            {/if}
            <div class="botoes" role="group" aria-label="Frascos">
              {#each FRASCOS as f}
                <button type="button" class="mini" aria-pressed={vialSel === f} onclick={() => escolher(`vial-${f}`)}>{NOME_FRASCO[f]}{b.injecaoDe(f) ? ' ✓' : ''}</button>
              {/each}
            </div>
          {:else if id === 'reservatorio-a'}
            <div class="botoes" role="group" aria-label="pH do tampão">
              <span class="legenda">pH do tampão:</span>
              {#each SIM.ph_opcoes as p}
                <button type="button" class="mini" aria-pressed={b.ph === p} disabled={b.bombaLigada} onclick={() => b.escolherPh(p)}>{fmt(p, 1)}</button>
              {/each}
            </div>
            <p class="legenda">O pKa do AAS é 3,48. Troque o pH e veja o AAS andar no monitor.</p>
          {:else if id === 'reservatorio-b'}
            <label class="faixa">
              <span>acetonitrila: <span class="mono">{fmt(b.phi * 100, 0)}%</span></span>
              <input type="range" min={SIM.phi_min} max={SIM.phi_max} step={SIM.phi_passo} value={b.phi} oninput={(e) => b.ajustarPhi(Number((e.currentTarget as HTMLInputElement).value))} aria-label="Porcentagem de acetonitrila na fase móvel" />
            </label>
            <p class="legenda">Resolução mínima agora: <strong class="mono">{fmt(b.rsAgora, 1)}</strong> (linha de base: 1,5).</p>
          {:else if id === 'desgaseificador'}
            <button type="button" class="botao botao-principal" disabled={b.desgaseificada} onclick={() => b.desgaseificar()}>{b.desgaseificada ? 'Desgaseificada ✓' : 'Desgaseificar a fase móvel'}</button>
          {:else if id === 'bomba'}
            <p class="mono">{b.bombaLigada ? `${fmt(b.pressao, 0)} bar · 1,0 mL/min` : 'desligada'}{b.desarmada ? ' · acima do corte' : ''}</p>
            <button type="button" class="botao botao-principal" disabled={b.bombaLigada} onclick={() => b.ligarBomba()}>{b.bombaLigada ? 'Bomba ligada ✓' : 'Ligar a bomba'}</button>
            {#if b.sujo}<button type="button" class="botao botao-secundario" onclick={() => b.trocarPrecoluna()}>Trocar a pré-coluna entupida</button>{/if}
          {:else if id === 'valvula'}
            <p class="mono">válvula: {b.valvula === 'load' ? 'LOAD' : 'INJECT'} · alça: {b.alca ? NOME_FRASCO[b.alca] : 'vazia'}</p>
            <button type="button" class="botao botao-principal" disabled={b.valvula === 'inject'} onclick={() => b.girarValvula('inject')}>Girar para INJECT</button>
            <button type="button" class="botao botao-secundario" disabled={b.valvula === 'load'} onclick={() => b.girarValvula('load')}>Voltar para LOAD</button>
          {:else if id === 'coluna'}
            <p class="legenda">Pratos: {b.sujo ? 'caiu (pré-coluna suja)' : '5.000 (didático)'}.</p>
            <button type="button" class="botao botao-secundario" aria-pressed={lupa} onclick={verLupa}>{lupa ? 'Fechar a lupa' : 'Lupa molecular'}</button>
          {:else if id === 'monitor'}
            {#if b.previsao === null}
              <div class="botoes" role="group" aria-label="Previsão: com mais acetonitrila os picos saem…">
                <span class="legenda">Com mais acetonitrila os picos saem…</span>
                {#each [['cedo', 'mais cedo'], ['tarde', 'mais tarde'], ['igual', 'no mesmo tempo']] as [v, nome]}
                  <button type="button" class="mini" onclick={() => b.prever(v as Previsao)}>{nome}</button>
                {/each}
              </div>
            {:else}
              <p class="legenda">Sua aposta: <strong>{b.previsao === 'cedo' ? 'mais cedo' : b.previsao === 'tarde' ? 'mais tarde' : 'no mesmo tempo'}</strong>{b.previsaoCerta === null ? '.' : b.previsaoCerta ? ' ✓ (confirmada ao mexer em φ).' : ' ✗ (veja o monitor ao mexer em φ).'}</p>
            {/if}
            <p class="mono">Rs mínimo: {fmt(b.rsAgora, 1)} · {b.cromatograma.picos.map((p) => `${CURTO[p.id]} ${fmt(p.tR, 1)} min`).join(' · ')}</p>
            <button type="button" class="botao botao-principal" disabled={!b.cadernoCompleto} onclick={() => b.calcular()}>{b.resultado ? 'Retas calculadas ✓' : 'Calcular as retas e os teores'}</button>
          {:else if id === 'bombonas'}
            <p class="legenda">Arraste o resíduo até o destino certo, ou toque no resíduo e escolha.</p>
          {:else if id === 'pia'}
            <p class="legenda">Acetonitrila e fármacos não vão para a pia.</p>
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
  <div class="lista" role="toolbar" aria-label="Objetos da bancada" hidden={b.modo === 'demonstracao'}>
    {#each QUADROS as q}
      <button type="button" class="mini" onclick={() => escolher(q.id)}>{q.nome}</button>
    {/each}
    {#each OBJETOS as o}
      <button type="button" class="mini" class:proximo={guiado && proximo !== null && paraObjeto(proximo) === o.id} aria-pressed={objetoSel?.id === o.id} onclick={() => escolher(guiado && proximo !== null && paraObjeto(proximo) === o.id ? proximo : o.id)}>{o.nome}</button>
    {/each}
    {#if resEf}<button type="button" class="mini" aria-pressed={sel === 'res-efluente'} onclick={() => escolher('res-efluente')}>Efluente</button>{/if}
    {#if resCart}<button type="button" class="mini" aria-pressed={sel === 'res-cartucho'} onclick={() => escolher('res-cartucho')}>Cartucho usado</button>{/if}
  </div>
  {#if b.modo === 'demonstracao'}
    <ReprodutorDemonstracao bind:this={rep} passos={passosDemo} aoCamera={cameraDemo} />
  {/if}
  <p class="legenda">
    Em escala aproximada (medidas em <code>src/data/lab/</code>, várias ainda <code>[PENDENTE_FONTE]</code>); o cromatógrafo é genérico, sem marca, na mesma ordem de peças de <a href="/equipamentos/clae-hplc">CLAE por dentro</a>. O botão de φ gira arrastando; arraste os resíduos até os destinos.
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
  .palco :global(.rotulo-vivo.rot-off) {
    display: none !important;
  }
  .palco :global(.rotulo-vivo.balao) {
    padding: 0 var(--espaco-1);
  }
  .palco :global(.rotulo-vivo.peca) {
    min-width: 1.6em;
    padding: 0 var(--espaco-1);
    text-align: center;
    font-family: var(--fonte-mono);
    background: var(--destaque);
    color: var(--superficie);
    border-color: var(--destaque);
    opacity: 1;
  }
  .palco.demo {
    height: min(50vh, 460px);
  }
  .bancada3d {
    scroll-margin-top: 64px;
  }
  .caminho {
    position: absolute;
    z-index: 3;
    left: var(--espaco-2);
    right: var(--espaco-2);
    bottom: var(--espaco-2);
    max-width: 560px;
    padding: var(--espaco-2) var(--espaco-3);
    border-radius: var(--raio-md);
    background: var(--superficie);
    border: var(--borda-fina) solid var(--borda);
    display: grid;
    gap: var(--espaco-1);
  }
  .caminho p {
    margin: 0;
  }
  .caminho ol {
    margin: 0;
    padding-left: var(--espaco-4);
    columns: 2;
    column-gap: var(--espaco-4);
    font-size: var(--tamanho-rotulo);
  }
  @media (max-width: 700px) {
    .caminho {
      max-height: 45%;
      overflow: auto;
    }
    .caminho ol {
      columns: 1;
    }
  }
</style>
