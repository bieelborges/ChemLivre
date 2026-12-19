<script lang="ts">
  // ============================================================
  // Bancada3DMetais.svelte — a bancada 3D dos metais-traço por DPASV (A-6b).
  // Liga o MOTOR (src/lab/motor/metais-asv.svelte.ts) à CENA (src/lab/cena/cenaMetais.ts).
  // O aluno toca num objeto e a barra de ações mostra o que dá para fazer com ele; tudo também
  // funciona pela lista de objetos (teclado e leitor de tela). Só é baixado no clique.
  // ============================================================
  import { mount, onMount, tick, unmount } from 'svelte';
  import dados from '../../../data/lab/metais-asv.json';
  import { criarCenaMetais, type CenaMetais, type EstadoCena } from '../../../lab/cena/cenaMetais';
  import { SIM, TRATAMENTOS, type BancadaMetais } from '../../../lab/motor/metais-asv.svelte';
  import { METAIS } from '../../../lab/modelos/metais-asv';
  import LupaMetais from './LupaMetais.svelte';
  import ReprodutorDemonstracao from './ReprodutorDemonstracao.svelte';

  // aoQuadro: a tela-mãe abre o quadro ampliado (alvo 'quadro-1'…'quadro-4')
  let { b, aoQuadro }: { b: BancadaMetais; aoQuadro: (alvo: string) => void } = $props();

  const fmt = (x: number, c: number) => x.toFixed(c).replace('.', ',').replace('-', '−');
  const links = dados.reagentes_seguranca.lista;
  const ficha: Record<string, number> = { 'frasco-amostra': 0, 'frasco-eletrolito': 1, 'frasco-padrao': 2, 'frasco-hg': 3, 'cilindro-n2': 4 };
  const CORES_CURVA = ['#7fd1ff', '#ffd166', '#ff7b7b'];

  let palco: HTMLDivElement;
  let cena = $state<CenaMetais | null>(null);
  let erro = $state('');
  let sel = $state<string | null>(null);
  let lupa = $state(false);
  let janelaEl = $state<HTMLDivElement | null>(null);
  let janela = $state<{ left: number; top: number; maxH: number; maxW: number } | null>(null);
  let rep: { parar: (reiniciar?: boolean) => void } | undefined = $state();

  // ---------- montagem da cena ----------
  onMount(() => {
    try {
      cena = criarCenaMetais(palco);
    } catch (e) {
      erro = 'Este aparelho não conseguiu abrir o 3D (WebGL). Os cálculos e o roteiro escrito continuam acima e abaixo da bancada.';
      return;
    }
    const c = cena;
    c.aoTocar((a) => escolher(a));
    c.anticolisaoRotulos([]);
    c.aoSoltarResiduo((item, destino) => b.destinar(item === 'res-celula' ? 'medidas' : 'mercurio', destino));
    const lupaInst = mount(LupaMetais, { target: c.ancoraLupa, props: { b } });
    return () => {
      unmount(lupaInst);
      c.destruir();
    };
  });

  // ---------- motor → cena ----------
  const sobrando = $derived(b.resultado !== null && b.residuos.medidas !== 'metais');
  const hgSobrando = $derived(b.resultado !== null && b.residuos.mercurio !== 'mercurio');
  const curvas = $derived([...b.corridas].sort((x, y) => x.k - y.k).map((c) => ({ E: c.v.E, i: c.v.i, cor: CORES_CURVA[c.k] })));
  const statusTela = $derived(b.depositado ? (b.repousou ? 'repouso feito: pronto para varrer' : `deposição ${b.tdep} s a −1,0 V`) : b.ultima ? `varredura concluída (corrida ${b.ultima.k + 1})` : b.celulaPronta ? 'pronto' : 'sem célula');
  const estado = $derived<EstadoCena>({
    frascos: { amostra: 0.8 - (b.amostra ? 0.1 : 0), eletrolito: 0.8 - (b.eletrolito ? 0.05 : 0), padrao: 0.8 - b.nAdic * 0.05, hg: 0.8 },
    liquido: { volume_mL: b.volume_mL, hex: '#dfe9f2', opacidade: 0.45, agitando: b.agitando && b.amostra },
    chapa: { ligada: b.agitando, rpm: b.agitando ? 400 : 0 },
    tampaFechada: b.eletrodos,
    modoN2: b.valvula,
    tela: { curvas, status: statusTela, marcas: METAIS.map((m) => ({ rotulo: m.simbolo.replace('²⁺', ''), e: m.ePico })) },
    residuos: { medidas: sobrando, hgDescartado: b.residuos.mercurio === 'mercurio' },
    niveisBombonas: { metais: 0.1 + (b.residuos.medidas === 'metais' ? 0.25 : 0), mercurio: 0.1 + (b.residuos.mercurio === 'mercurio' ? 0.15 : 0) },
    rotuloCelula: b.amostra ? `célula: <b>${fmt(b.volume_mL, 1)} mL</b>${b.nAdic ? ` · +${b.nAdic} adição(ões)` : ''}` : '',
    rotuloN2: b.celulaPronta ? `N₂: <b>${b.valvula === 'fechada' ? 'fechado' : b.valvula === 'borbulha' ? 'borbulhando' : 'cobertor'}</b> · O₂ restante <b>${fmt(b.o2 * 100, 0)}%</b>` : '',
  });
  $effect(() => cena?.aplicar(estado));
  $effect(() => cena?.mostrarLupa(lupa));
  const arrastaveis = $derived([sobrando ? 'res-celula' : '', hgSobrando ? 'frasco-hg' : ''].filter(Boolean));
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
  const proximo = $derived.by((): string | null => {
    if (b.concluido) return null;
    switch (b.atual.id) {
      case 'fichas': return 'frasco-hg';
      case 'previsao': return 'potenciostato';
      case 'montar': return !b.amostra ? 'frasco-amostra' : !b.eletrolito ? 'frasco-eletrolito' : 'bequer';
      case 'purgar': return 'cilindro-n2';
      case 'corridas':
        if (!b.purgado || b.valvula !== 'cobertor') return 'cilindro-n2';
        if (b.corridaDaVez) return 'frasco-padrao';
        if (!b.agitando && !b.depositado) return 'chapa';
        return 'potenciostato';
      case 'resultado': return 'potenciostato';
      case 'residuos': return sobrando ? 'res-celula' : hgSobrando ? 'frasco-hg' : 'bequer';
      default: return null;
    }
  });
  const guiado = $derived(b.modo === 'tutorial' || b.modo === 'demonstracao' || b.ajudaVisivel);
  $effect(() => cena?.destacar(guiado && proximo ? proximo : null));

  const DICA_3D: Record<string, string> = {
    fichas: 'Toque no frasco de mercúrio: abra a ficha e confirme a leitura.',
    previsao: 'Toque no potenciostato e escolha: dobrar o tempo de deposição dobra o pico?',
    montar: 'Amostra, eletrólito (KNO₃) e depois feche a célula, no béquer.',
    purgar: 'No cilindro de N₂: borbulhe por vários minutos (60 s por toque) e passe a válvula para o cobertor.',
    corridas: 'Com a chapa ligada, no potenciostato: depositar, repouso e varredura. Entre as corridas, adicione o padrão e purgue de novo.',
    resultado: 'No potenciostato: calcule o teor de cada metal pela adição de padrão.',
    residuos: 'Arraste o béquer de resíduo à bombona de metais e o mercúrio ao frasco selado.',
  };

  // ---------- o que cada objeto é ----------
  const OBJETOS = $derived<{ id: string; nome: string; sobre: string }[]>([
    { id: 'frasco-amostra', nome: 'Amostra', sobre: 'Água com Cd²⁺, Pb²⁺ e Cu²⁺ em µg/L. Tóxica: nada vai à pia.' },
    { id: 'frasco-eletrolito', nome: 'KNO₃ (eletrólito)', sobre: 'Eletrólito suporte em excesso: sem migração dos cátions e com queda ôhmica menor.' },
    { id: 'frasco-padrao', nome: 'Padrão misto', sobre: `Padrão misto de Cd, Pb e Cu a ${SIM.padrao_misto_ppb} µg/L cada. Cada adição soma ${fmt(SIM.volume_adicao_mL, 3)} mL.` },
    { id: 'frasco-hg', nome: 'Mercúrio (eletrodo)', sobre: 'Forma o eletrodo de trabalho (gota ou filme). Muito tóxico e bioacumulativo: resíduo em frasco selado.' },
    { id: 'bequer', nome: 'Célula de 3 eletrodos', sobre: 'Célula de vidro com tampa: trabalho (Hg), referência Ag/AgCl, contra-eletrodo de Pt e capilar de N₂, sobre a chapa agitadora.' },
    { id: 'chapa', nome: 'Chapa agitadora', sobre: 'Agita só na deposição. Na varredura precisa estar desligada.' },
    { id: 'cilindro-n2', nome: 'Cilindro de N₂', sobre: 'Gás inerte para tirar o O₂: borbulhando para purgar; cobertor (só sobre a solução) durante a varredura.' },
    { id: 'potenciostato', nome: 'Potenciostato', sobre: 'Aplica −1,0 V na deposição e varre no sentido anódico com pulso diferencial; a tela mostra i × E.' },
    { id: 'bombonas', nome: 'Bombonas', sobre: 'Metais pesados aquosos e frasco selado de mercúrio. Arraste o resíduo até a certa.' },
    { id: 'pia', nome: 'Pia', sobre: 'Destino ERRADO: nem metais nem mercúrio vão à pia.' },
  ]);
  const QUADROS = dados.quadros.itens.map((q) => ({ id: q.alvo, nome: `Quadro: ${q.titulo}` }));
  const CENA_NOME: Record<string, string> = { bombonas: 'residuo-metais pesados', pia: 'pia' };
  const paraObjeto = (a: string): string => {
    if (a.startsWith('chapa')) return 'chapa';
    if (a === 'eletrodos') return 'bequer';
    if (a.startsWith('residuo-')) return 'bombonas';
    return a;
  };
  const cenaNome = (id: string) => CENA_NOME[id] ?? id;
  const objetoSel = $derived(sel ? (OBJETOS.find((o) => o.id === paraObjeto(sel!)) ?? (sel === 'res-celula' ? { id: sel, nome: 'Resíduo da célula', sobre: 'Solução com Cd, Pb e Cu: bombona de metais pesados.' } : null)) : null);

  // ---------- seleção: a câmera enquadra ESSE objeto; a janela de ações fica ao lado dele ----------
  const MARGEM: Record<string, number> = { chapa: 2.6, bequer: 3, potenciostato: 2.6, 'cilindro-n2': 1.6, pia: 2.2, 'residuo-metais pesados': 2.4 };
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
    montar: ['rec'], purgar: ['rec', 'n2'], corridas: ['rec', 'n2', 'pot'], resultado: ['pot'], residuos: ['rec'],
  };
  const ROT_OBJ: Record<string, string> = { bequer: 'rec', 'cilindro-n2': 'n2', potenciostato: 'pot' };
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
    if (lupa) void cena?.focarObjeto('bequer', 2.4);
  };
  const ehResiduo = $derived(sel === 'res-celula' || (sel === 'frasco-hg' && hgSobrando));
  const idResiduo = $derived(sel === 'res-celula' ? 'medidas' : 'mercurio');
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
          {#if id === 'frasco-amostra'}
            <button type="button" class="botao botao-principal" disabled={b.amostra} onclick={() => b.colocarAmostra()}>{b.amostra ? 'Amostra na célula ✓' : 'Pôr 25,0 mL na célula'}</button>
          {:else if id === 'frasco-eletrolito'}
            <button type="button" class="botao botao-principal" disabled={!b.amostra || b.eletrolito} onclick={() => b.juntarEletrolito()}>{b.eletrolito ? 'Eletrólito junto ✓' : 'Juntar o KNO₃ (sem mudar o volume)'}</button>
          {:else if id === 'frasco-padrao'}
            <p class="mono">adições feitas: {b.nAdic}/{SIM.n_adicoes}</p>
            <button type="button" class="botao botao-principal" disabled={b.nAdic >= SIM.n_adicoes} onclick={() => b.adicionarPadrao()}>Adicionar {fmt(SIM.volume_adicao_mL, 3)} mL do padrão misto</button>
          {:else if id === 'frasco-hg'}
            {#if !b.fichasLidas}
              <button type="button" class="botao botao-principal" onclick={() => b.lerFichas()}>Li as fichas e vou usar EPI</button>
            {/if}
            <p class="legenda">Se uma gota cair: recolher com cuidado e guardar no frasco selado; nunca aspirar nem lavar na pia.</p>
          {:else if id === 'bequer'}
            <p class="mono">V = {fmt(b.volume_mL, 1)} mL · eletrodos {b.eletrodos ? 'na solução' : 'fora'} · O₂ {fmt(b.o2 * 100, 0)}% · {b.nAdic} adição(ões)</p>
            {#if b.previsao === null && b.modo !== 'livre'}
              <div class="botoes" role="group" aria-label="Previsão do pico">
                <span class="legenda">Dobrando o tempo de deposição, o pico…</span>
                <button type="button" class="mini" aria-pressed={b.previsao === 'dobra'} onclick={() => b.prever('dobra')}>dobra</button>
                <button type="button" class="mini" aria-pressed={b.previsao === 'menos'} onclick={() => b.prever('menos')}>cresce menos</button>
                <button type="button" class="mini" aria-pressed={b.previsao === 'igual'} onclick={() => b.prever('igual')}>não muda</button>
              </div>
            {/if}
            <button type="button" class="botao botao-principal" disabled={!b.amostra || b.eletrodos} onclick={() => b.fecharCelula()}>{b.eletrodos ? 'Célula fechada ✓' : 'Fechar a tampa com os 3 eletrodos'}</button>
            <button type="button" class="botao botao-secundario" aria-pressed={lupa} onclick={verLupa}>{lupa ? 'Fechar a lupa' : 'Lupa molecular'}</button>
          {:else if id === 'chapa'}
            <button type="button" class="botao botao-principal" aria-pressed={b.agitando} onclick={() => b.ligarAgitacao(!b.agitando)}>{b.agitando ? 'Desligar a agitação' : 'Ligar a agitação (400 rpm)'}</button>
          {:else if id === 'cilindro-n2'}
            <p class="mono">válvula: {b.valvula === 'fechada' ? 'fechada' : b.valvula === 'borbulha' ? 'borbulhando' : 'cobertor'} · O₂ restante {fmt(b.o2 * 100, 0)}% {b.purgado ? '(ok, < 10%)' : ''}</p>
            <div class="botoes" role="group" aria-label="Posição da válvula de N₂">
              <button type="button" class="mini" aria-pressed={b.valvula === 'fechada'} onclick={() => b.ajustarValvula('fechada')}>Fechada</button>
              <button type="button" class="mini" aria-pressed={b.valvula === 'borbulha'} onclick={() => b.ajustarValvula('borbulha')}>Borbulhar</button>
              <button type="button" class="mini" aria-pressed={b.valvula === 'cobertor'} onclick={() => b.ajustarValvula('cobertor')}>Cobertor</button>
            </div>
            <button type="button" class="botao botao-principal" disabled={!b.celulaPronta || b.valvula !== 'borbulha'} onclick={() => b.purgar()}>Purgar mais {SIM.passo_purga_s} s</button>
          {:else if id === 'potenciostato'}
            <div class="botoes" role="group" aria-label="Tempo de deposição">
              <span class="legenda">Deposição a −1,0 V por:</span>
              {#each SIM.tempos_deposicao_s as t}
                <button type="button" class="mini" aria-pressed={b.tdep === t} disabled={b.depositado} onclick={() => b.escolherTdep(t)}>{t} s</button>
              {/each}
            </div>
            <button type="button" class="botao botao-principal" disabled={b.depositado} onclick={() => b.depositar()}>1. Depositar ({b.tdep} s, sob agitação)</button>
            <button type="button" class="botao botao-secundario" disabled={!b.depositado || b.repousou} onclick={() => b.repousar()}>2. Repouso de 30 s (desliga a agitação)</button>
            <button type="button" class="botao botao-principal" disabled={!b.depositado} onclick={() => b.varrer()}>3. Varrer (anódica, pulso diferencial)</button>
            <p class="mono">corridas: {b.corridas.length}/3{#if b.ultima} · última: Cd {fmt(b.ultima.alturas.cd, 2)} · Pb {fmt(b.ultima.alturas.pb, 2)} · Cu {fmt(b.ultima.alturas.cu, 2)} µA{/if}</p>
            <button type="button" class="botao botao-secundario" disabled={!b.serieCompleta} onclick={() => b.calcular()}>{b.resultado ? 'Teores calculados ✓' : 'Calcular por adição de padrão'}</button>
            {#if b.resultado}
              {#each b.resultado as r}
                <p class="mono">{METAIS.find((m) => m.id === r.id)?.simbolo}: {fmt(r.ppb, 1)} µg/L (erro {fmt(r.erroPct, 1)}%)</p>
              {/each}
            {/if}
          {:else if id === 'bombonas'}
            <p class="legenda">Arraste o resíduo até a bombona certa, ou toque no resíduo e escolha o destino.</p>
          {:else if id === 'pia'}
            <p class="legenda">Metais pesados e mercúrio não vão para a pia.</p>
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
    {#if sobrando}<button type="button" class="mini" aria-pressed={sel === 'res-celula'} onclick={() => escolher('res-celula')}>Resíduo da célula</button>{/if}
  </div>
  {#if b.modo === 'demonstracao'}
    <ReprodutorDemonstracao bind:this={rep} passos={passosDemo} aoCamera={cameraDemo} />
  {/if}
  <p class="legenda">
    Peças genéricas, sem marca, em escala aproximada (medidas em <code>src/data/lab/pecas-*.json</code> e <code>metais-asv.json</code>, várias ainda <code>[PENDENTE_FONTE]</code>).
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
