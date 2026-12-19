<script lang="ts">
  // ============================================================
  // Bancada3DFluoreto.svelte — a bancada 3D do fluoreto com eletrodo íon-seletivo (A-6a).
  // Liga o MOTOR (src/lab/motor/fluoreto-ise.svelte.ts) à CENA (src/lab/cena/cenaFluoreto.ts).
  // O aluno toca num objeto e a barra de ações mostra o que dá para fazer com ele; tudo também
  // funciona pela lista de objetos (teclado e leitor de tela). Só é baixado no clique.
  // ============================================================
  import { mount, onMount, tick, unmount } from 'svelte';
  import dados from '../../../data/lab/fluoreto-ise.json';
  import { url } from '../../../lib/caminhos';
  import { criarCenaFluoreto, type CenaFluoreto, type EstadoCena } from '../../../lab/cena/cenaFluoreto';
  import { SIM, TRATAMENTOS, type BancadaFluoreto } from '../../../lab/motor/fluoreto-ise.svelte';
  import { PADROES, type Solucao } from '../../../lab/modelos/fluoreto-ise';
  import LupaFluoreto from './LupaFluoreto.svelte';
  import ReprodutorDemonstracao from './ReprodutorDemonstracao.svelte';

  // aoQuadro: a tela-mãe abre o quadro ampliado (alvo 'quadro-1'…'quadro-4')
  let { b, aoQuadro }: { b: BancadaFluoreto; aoQuadro: (alvo: string) => void } = $props();

  const fmt = (x: number, c: number) => x.toFixed(c).replace('.', ',').replace('-', '−');
  const reduz = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  void reduz;
  const links = dados.reagentes_seguranca.lista;
  const ficha: Record<string, number> = { 'frasco-p01': 0, 'frasco-p1': 0, 'frasco-p10': 0, 'frasco-tisab': 1, 'frasco-amostra': 2, 'frasco-acido': 3, 'frasco-base': 4 };
  const SOL: Record<string, Solucao> = { 'frasco-p01': 'p01', 'frasco-p1': 'p1', 'frasco-p10': 'p10', 'frasco-amostra': 'amostra' };

  let palco: HTMLDivElement;
  let cena = $state<CenaFluoreto | null>(null);
  let erro = $state('');
  let sel = $state<string | null>(null);
  let lupa = $state(false);
  let janelaEl = $state<HTMLDivElement | null>(null);
  let janela = $state<{ left: number; top: number; maxH: number; maxW: number } | null>(null);
  let rep: { parar: (reiniciar?: boolean) => void } | undefined = $state();

  // ---------- montagem da cena ----------
  onMount(() => {
    try {
      cena = criarCenaFluoreto(palco);
    } catch (e) {
      erro = 'Este aparelho não conseguiu abrir o 3D (WebGL). Os cálculos e o roteiro escrito continuam acima e abaixo da bancada.';
      return;
    }
    const c = cena;
    c.aoTocar((a) => escolher(a));
    c.anticolisaoRotulos([]);
    c.aoSoltarResiduo((item, destino) => b.destinar(item === 'res-medidas' ? 'medidas' : 'ajuste', destino));
    const lupaInst = mount(LupaFluoreto, { target: c.ancoraLupa, props: { b } });
    return () => {
      unmount(lupaInst);
      c.destruir();
    };
  });

  // o tempo passa enquanto o eletrodo está na solução: a leitura vai estabilizando
  $effect(() => {
    if (!b.imerso) return;
    const id = setInterval(() => b.passarTempo(0.5), 500);
    return () => clearInterval(id);
  });

  // ---------- motor → cena ----------
  const visorTexto = $derived(b.eNoVisor === null ? null : `${fmt(b.eNoVisor, 1)} mV`);
  const sobrando = $derived(b.eCom !== null && b.residuos.medidas !== 'fluoretos');
  const ajusteSobrando = $derived(b.sobraAjuste && b.eCom !== null && b.residuos.ajuste !== 'aquosos');
  const estado = $derived<EstadoCena>({
    frascos: { p01: 0.8, p1: 0.8, p10: 0.8, tisab: 0.8 - (b.bequer.diluente === 'tisab' ? 0.05 : 0), amostra: 0.8, acido: 0.8, base: 0.8 },
    proveta_mL: 25,
    liquido: { volume_mL: b.volume_mL, hex: '#dfe9f2', opacidade: 0.45, agitando: b.agitando && b.cheio },
    chapa: { ligada: b.agitando, rpm: b.agitando ? 400 : 0 },
    visor: { texto: visorTexto, imerso: b.imerso, status: b.imerso ? (b.estavel ? 'estável' : 'estabilizando…') : 'eletrodo fora da solução' },
    residuos: { medidas: sobrando },
    niveisBombonas: { fluoretos: 0.1 + (b.residuos.medidas === 'fluoretos' ? 0.25 : 0), aquosos: 0.1 + (b.residuos.ajuste === 'aquosos' ? 0.25 : 0) },
    rotuloBequer: b.volume_mL > 0.05 && b.detalhe ? `béquer: <b>${fmt(b.volume_mL, 0)} mL</b> · pH <b>${fmt(b.detalhe.pH, 1)}</b>` : '',
  });
  $effect(() => cena?.aplicar(estado));
  $effect(() => cena?.mostrarLupa(lupa));
  const arrastaveis = $derived([sobrando ? 'res-medidas' : '', ajusteSobrando ? 'frasco-acido' : ''].filter(Boolean));
  $effect(() => cena?.definirArrastaveis(arrastaveis));

  // recomeço: devolve tudo ao lugar
  let geracaoVista = 0;
  $effect(() => {
    const g = b.geracao;
    if (g === geracaoVista) return;
    geracaoVista = g;
    lupa = false; sel = null;
  });

  // ---------- tutorial: o objeto da vez ganha a seta ----------
  const FRASCO_DE: Record<string, string> = { p01: 'frasco-p01', p1: 'frasco-p1', p10: 'frasco-p10', amostra: 'frasco-amostra' };
  /** passo a passo de uma medida (padrão ou amostra com certo diluente) */
  function proximaMedida(s: Solucao, dil: 'tisab' | 'agua'): string {
    if (b.cheio && (b.bequer.solucao !== s || (b.bequer.diluente !== 'nenhum' && b.bequer.diluente !== dil))) return 'bequer';
    if (!b.cheio) return FRASCO_DE[s];
    if (b.bequer.diluente === 'nenhum') return dil === 'tisab' ? 'frasco-tisab' : 'proveta';
    if (!b.agitando) return 'chapa';
    return 'phmetro';
  }
  const proximo = $derived.by((): string | null => {
    if (b.concluido) return null;
    switch (b.atual.id) {
      case 'fichas': return 'frasco-p10';
      case 'previsao': return 'bequer';
      case 'padroes': {
        const k = b.cal.findIndex((x) => x === null);
        const s = PADROES[Math.max(0, k)].id;
        return proximaMedida(s, 'tisab');
      }
      case 'reta': return 'phmetro';
      case 'sem': return proximaMedida('amostra', 'agua');
      case 'com': return proximaMedida('amostra', 'tisab');
      case 'resultado': return 'phmetro';
      case 'residuos': return sobrando ? 'res-medidas' : ajusteSobrando ? 'frasco-acido' : 'bequer';
      default: return null;
    }
  });
  const guiado = $derived(b.modo === 'tutorial' || b.modo === 'demonstracao' || b.ajudaVisivel);
  $effect(() => cena?.destacar(guiado && proximo ? proximo : null));

  const DICA_3D: Record<string, string> = {
    fichas: 'Toque num frasco de padrão: abra a ficha e confirme a leitura.',
    previsao: 'Toque no béquer e escolha: 100× mais fluoreto sobe ou cai o potencial?',
    padroes: 'Para cada padrão: 25 mL no béquer, 25 mL de TISAB, ligue a chapa, mergulhe o eletrodo, espere estabilizar e anote.',
    reta: 'Toque no medidor e ajuste a reta E × log c com os 3 pontos.',
    sem: 'Esvazie o béquer; ponha a amostra e junte 25 mL de ÁGUA (proveta), não TISAB. Meça e anote.',
    com: 'Esvazie o béquer; ponha a amostra e junte TISAB. Meça e anote.',
    resultado: 'No medidor: calcule o teor pelas duas medidas e adote uma.',
    residuos: 'Arraste o béquer de resíduo à bombona de fluoretos (e o ácido ou a base de ajuste, se usou, à de aquosos).',
  };

  // ---------- o que cada objeto é ----------
  const OBJETOS = $derived<{ id: string; nome: string; sobre: string }[]>([
    { id: 'frasco-p01', nome: 'Padrão 0,1 mg/L', sobre: 'Padrão de F⁻ (NaF) de 0,1 mg/L, o mais diluído. Ficha GHS no link.' },
    { id: 'frasco-p1', nome: 'Padrão 1,0 mg/L', sobre: 'Padrão de F⁻ (NaF) de 1,0 mg/L.' },
    { id: 'frasco-p10', nome: 'Padrão 10 mg/L', sobre: 'Padrão de F⁻ (NaF) de 10 mg/L, o mais concentrado. O sal é tóxico.' },
    { id: 'frasco-tisab', nome: 'TISAB', sobre: 'Tampão de ajuste de força iônica: NaCl em excesso, acetato e citrato/CDTA. Receita exata [PENDENTE_FONTE].' },
    { id: 'frasco-amostra', nome: 'Amostra (água de poço)', sobre: 'Água com F⁻ e Al³⁺ dissolvido: o Al³⁺ prende o F⁻ se não houver TISAB.' },
    { id: 'frasco-acido', nome: 'HNO₃ 0,1 mol/L', sobre: 'Para baixar o pH de propósito e ver o F⁻ virar HF. A sobra vai à bombona de aquosos.' },
    { id: 'frasco-base', nome: 'NaOH 0,1 mol/L', sobre: 'Para subir o pH de propósito e ver o OH⁻ interferir no cristal.' },
    { id: 'proveta', nome: 'Água desionizada', sobre: 'Proveta com 25 mL de água: serve para diluir 1:1 SEM TISAB, só para comparar.' },
    { id: 'bequer', nome: 'Béquer de 100 mL', sobre: 'Béquer com barra magnética. Na prática seria de polipropileno, porque o F⁻ ataca o vidro; aqui aparece como béquer comum.' },
    { id: 'chapa', nome: 'Chapa agitadora', sobre: 'Só a agitação é usada. Sem agitar, a resposta do eletrodo fica 3 vezes mais lenta.' },
    { id: 'phmetro', nome: 'Medidor (mV) e ISE', sobre: 'Medidor de alta impedância no modo mV com eletrodo de LaF₃ e referência Ag/AgCl. Mede potencial, não pH.' },
    { id: 'bombonas', nome: 'Bombonas', sobre: 'Fluoretos aquosos (nunca acidificar forte) e ácidos/bases aquosos. Arraste o resíduo até a certa.' },
    { id: 'pia', nome: 'Pia', sobre: 'Destino ERRADO: fluoreto não vai para a pia.' },
  ]);
  const QUADROS = dados.quadros.itens.map((q) => ({ id: q.alvo, nome: `Quadro: ${q.titulo}` }));
  const CENA_NOME: Record<string, string> = { bombonas: 'residuo-fluoretos aquosos', pia: 'pia', phmetro: 'phmetro' };
  const paraObjeto = (a: string): string => {
    if (a.startsWith('chapa')) return 'chapa';
    if (a === 'eletrodo') return 'phmetro';
    if (a.startsWith('residuo-')) return 'bombonas';
    return a;
  };
  const cenaNome = (id: string) => CENA_NOME[id] ?? id;
  const objetoSel = $derived(sel ? (OBJETOS.find((o) => o.id === paraObjeto(sel!)) ?? (sel === 'res-medidas' ? { id: sel, nome: 'Resíduo das medidas', sobre: 'Soluções com F⁻ e TISAB: vão à bombona de fluoretos.' } : null)) : null);

  // ---------- seleção: a câmera enquadra ESSE objeto; a janela de ações fica ao lado dele ----------
  const MARGEM: Record<string, number> = { chapa: 2.6, bequer: 3.2, phmetro: 3, proveta: 1.8, pia: 2.2, 'residuo-fluoretos aquosos': 2.4 };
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
    const nome = cenaNome(paraObjeto(a));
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
    padroes: ['rec', 'ph'], reta: ['ph'], sem: ['prov', 'rec', 'ph'], com: ['rec', 'ph'], resultado: ['ph'], residuos: ['rec'],
  };
  const ROT_OBJ: Record<string, string> = { proveta: 'prov', bequer: 'rec', phmetro: 'ph' };
  $effect(() => {
    if (!cena) return;
    if (b.modo === 'livre') return cena.mostrarRotulos(null);
    const ids = new Set(ROT_ETAPA[b.atual.id] ?? []);
    if (objetoSel && ROT_OBJ[objetoSel.id]) ids.add(ROT_OBJ[objetoSel.id]);
    cena.mostrarRotulos([...ids]);
  });

  // ---------- demonstração narrada: ≥ 6 s por passo, legenda, câmera no objeto da etapa ----------
  const DEMO = dados.demonstracao.passos as Record<string, { legenda: string; camera: string }>;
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

  const verLupa = () => {
    lupa = !lupa;
    if (lupa) void cena?.focarObjeto('bequer', 2.6);
  };
  const ehResiduo = $derived(sel === 'res-medidas' || (sel === 'frasco-acido' && ajusteSobrando));
  const idResiduo = $derived(sel === 'res-medidas' ? 'medidas' : 'ajuste');
  const detalhe = $derived(b.detalhe);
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
          {#if id === 'frasco-p10' || id === 'frasco-p1' || id === 'frasco-p01' || id === 'frasco-amostra'}
            {#if id === 'frasco-p10' && !b.fichasLidas}
              <button type="button" class="botao botao-principal" onclick={() => b.lerFichas()}>Li as fichas e vou usar EPI</button>
            {/if}
            <button type="button" class="botao botao-secundario" disabled={b.cheio} onclick={() => b.colocarSolucao(SOL[id])}>{b.cheio ? 'Béquer ocupado (esvazie antes)' : 'Pôr 25 mL no béquer'}</button>
          {:else if id === 'frasco-tisab'}
            <button type="button" class="botao botao-principal" disabled={!b.cheio || b.bequer.diluente !== 'nenhum'} onclick={() => b.juntarDiluente('tisab')}>{b.bequer.diluente === 'tisab' ? 'TISAB junto ✓' : 'Juntar 25 mL de TISAB (1:1)'}</button>
          {:else if id === 'proveta'}
            <button type="button" class="botao botao-secundario" disabled={!b.cheio || b.bequer.diluente !== 'nenhum'} onclick={() => b.juntarDiluente('agua')}>{b.bequer.diluente === 'agua' ? 'Água junta ✓' : 'Juntar 25 mL de água (1:1, sem TISAB)'}</button>
          {:else if id === 'frasco-acido'}
            <button type="button" class="botao botao-secundario" disabled={!b.cheio} onclick={() => b.ajustarPh('acido')}>Juntar gotas de HNO₃ (pH → {fmt(SIM.ph_acido, 1)})</button>
          {:else if id === 'frasco-base'}
            <button type="button" class="botao botao-secundario" disabled={!b.cheio} onclick={() => b.ajustarPh('basico')}>Juntar gotas de NaOH (pH → {fmt(SIM.ph_basico, 0)})</button>
          {:else if id === 'bequer'}
            <p class="mono">V = {fmt(b.volume_mL, 0)} mL{#if detalhe} · pH {fmt(detalhe.pH, 1)} · μ {fmt(detalhe.mu, 3)} mol/L · γ(F⁻) {fmt(detalhe.gamma, 2)}{/if}</p>
            {#if b.previsao === null && b.modo !== 'livre'}
              <div class="botoes" role="group" aria-label="Previsão do potencial">
                <span class="legenda">100× mais F⁻: o potencial…</span>
                <button type="button" class="mini" aria-pressed={b.previsao === 'sobe118'} onclick={() => b.prever('sobe118')}>sobe ≈ 118 mV</button>
                <button type="button" class="mini" aria-pressed={b.previsao === 'cai118'} onclick={() => b.prever('cai118')}>cai ≈ 118 mV</button>
                <button type="button" class="mini" aria-pressed={b.previsao === 'cai59'} onclick={() => b.prever('cai59')}>cai ≈ 59 mV</button>
              </div>
            {/if}
            <button type="button" class="botao botao-secundario" aria-pressed={lupa} onclick={verLupa}>{lupa ? 'Fechar a lupa' : 'Lupa molecular'}</button>
            <button type="button" class="botao botao-principal" disabled={!b.cheio} onclick={() => b.limparBequer()}>Esvaziar, enxaguar e secar o béquer</button>
          {:else if id === 'chapa'}
            <button type="button" class="botao botao-principal" aria-pressed={b.agitando} onclick={() => b.ligarAgitacao(!b.agitando)}>{b.agitando ? 'Desligar a agitação' : 'Ligar a agitação (400 rpm)'}</button>
          {:else if id === 'phmetro'}
            <p class="mono">{b.eNoVisor === null ? 'eletrodo fora da solução' : `${fmt(b.eNoVisor, 1)} mV · ${b.estavel ? 'estável' : 'estabilizando…'}`}</p>
            <button type="button" class="botao botao-secundario" aria-pressed={b.imerso} onclick={() => b.imergirEletrodo(!b.imerso)}>{b.imerso ? 'Erguer o eletrodo' : 'Mergulhar o eletrodo'}</button>
            <button type="button" class="mini" disabled={!b.imerso || b.estavel} onclick={() => b.esperarEstabilizar()}>Esperar estabilizar</button>
            <button type="button" class="botao botao-principal" disabled={!b.imerso} onclick={() => b.anotar()}>Anotar potencial ({b.bequer.solucao === 'amostra' ? 'amostra' : 'padrão'})</button>
            <p class="mono">padrões: {b.cal.map((x, k) => `${fmt(PADROES[k].mgL, 1)} mg/L → ${x === null ? '—' : `${fmt(x, 1)} mV`}`).join(' · ')}</p>
            <button type="button" class="botao botao-secundario" disabled={b.nCal < PADROES.length} onclick={() => b.ajustarRetaCal()}>{b.reta ? `Reta: ${fmt(b.reta.m, 1)} mV/década ✓` : 'Ajustar a reta E × log c'}</button>
            <p class="mono">amostra sem TISAB: {b.eSem === null ? '—' : `${fmt(b.eSem, 1)} mV`} · com TISAB: {b.eCom === null ? '—' : `${fmt(b.eCom, 1)} mV`}</p>
            <button type="button" class="botao botao-secundario" disabled={!b.reta || b.eSem === null || b.eCom === null} onclick={() => b.calcular()}>{b.resultado ? 'Teores calculados ✓' : 'Calcular o teor pelas duas medidas'}</button>
            {#if b.resultado}
              <div class="botoes" role="group" aria-label="Resultado a adotar">
                <span class="legenda">Adotar:</span>
                <button type="button" class="mini" aria-pressed={b.adocao === 'sem'} onclick={() => b.adotar('sem')}>sem TISAB ({fmt(b.resultado.cSem, 2)} mg/L)</button>
                <button type="button" class="mini" aria-pressed={b.adocao === 'com'} onclick={() => b.adotar('com')}>com TISAB ({fmt(b.resultado.cCom, 2)} mg/L)</button>
              </div>
            {/if}
            <p class="legenda">Por dentro do eletrodo: <a href={url('/equipamentos/phmetro-e-eletrodo-vidro')}>pHmetro e eletrodo de vidro</a> (mesmo medidor, em mV).</p>
          {:else if id === 'bombonas'}
            <p class="legenda">Arraste o resíduo até a bombona certa, ou toque no resíduo e escolha o destino.</p>
          {:else if id === 'pia'}
            <p class="legenda">Soluções com fluoreto não vão para a pia.</p>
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
    {#if sobrando}<button type="button" class="mini" aria-pressed={sel === 'res-medidas'} onclick={() => escolher('res-medidas')}>Resíduo das medidas</button>{/if}
  </div>
  {#if b.modo === 'demonstracao'}
    <ReprodutorDemonstracao bind:this={rep} passos={passosDemo} aoCamera={cameraDemo} />
  {/if}
  <p class="legenda">
    Peças genéricas, sem marca, em escala aproximada (medidas em <code>src/data/lab/pecas-*.json</code>, várias ainda <code>[PENDENTE_FONTE]</code>).
    Arraste para girar a câmera; arraste os resíduos até as bombonas.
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
