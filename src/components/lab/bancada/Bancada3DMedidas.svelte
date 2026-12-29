<script lang="ts">
  // ============================================================
  // Bancada3DMedidas.svelte — a bancada 3D de medidas, algarismos significativos e densidade.
  // Liga o MOTOR (src/lab/motor/medidas-e-densidade.svelte.ts) à CENA (src/lab/cena/cenaMedidas.ts).
  // Gestos centrais: pôr o olho na altura do menisco, inclinar a proveta e soltar o cilindro.
  // ============================================================
  import { onMount, untrack } from 'svelte';
  import dados from '../../../data/lab/medidas-e-densidade.json';
  import { criarCenaMedidas, type CenaMedidas, type EstadoCena } from '../../../lab/cena/cenaMedidas';
  import { CILINDROS, DESTINOS, type BancadaMedidas, type Cil } from '../../../lab/motor/medidas-e-densidade.svelte';
  import { METAIS, type Vidraria } from '../../../lab/modelos/medidas-densidade';
  import { fmt } from '../../../lab/formato';
  import { JanelaAcoes, rotulosDaVez } from '../../../lab/tela/janelaAcoes.svelte';
  import { Demonstracao } from '../../../lab/tela/demonstracao';
  import ControlesMed, { type Acoes } from './ControlesMed.svelte';
  import LupaMed from './LupaMed.svelte';
  import JanelaDoObjeto from './JanelaDoObjeto.svelte';
  import ReprodutorDemonstracao from './ReprodutorDemonstracao.svelte';
  import './bancada3d.css';

  let { b, aoQuadro }: { b: BancadaMedidas; aoQuadro: (alvo: string) => void } = $props();

  let palco: HTMLDivElement;
  let cena = $state<CenaMedidas | null>(null);
  const jan = new JanelaAcoes({
    cena: () => cena,
    palco: () => palco,
    nomeNaCena: (a) => cenaNome(paraObjeto(a)),
    margem: (nome) => MARGEM[nome] ?? 3,
    aoQuadro: (a) => aoQuadro(a),
    semJanela: () => b.modo === 'demonstracao',
  });
  const sel = $derived(jan.sel);
  type Painel = 'etapa' | 'lupa';
  let erro = $state('');
  let painel = $state<Painel | null>(null);
  let ocupado = $state(false);
  let rep: { parar: (reiniciar?: boolean) => void } | undefined = $state();

  onMount(() => {
    try {
      cena = criarCenaMedidas(palco);
    } catch {
      erro = 'Este aparelho não conseguiu abrir o 3D (WebGL). O roteiro, os quadros e a discussão continuam abaixo.';
      return;
    }
    const c = cena;
    c.aoTocar((a) => { if (!ocupado) void jan.escolher(a); });
    c.anticolisaoRotulos([]);
    const vale = () => !ocupado && b.modo !== 'demonstracao';
    c.aoOlhar((v) => { if (vale()) b.olhar(v); });
    c.aoInclinar((g) => { if (vale() && b.fase === 'mergulhar') b.inclinar(g); });
    c.aoMergulhar(() => { if (vale()) void ac.mergulhar(); });
    c.aoBater(() => { if (vale()) void ac.bater(); });

    c.aoSoltarResiduo((_item, destino) => b.descartar(destino));
    return () => c.destruir();
  });

  // ---------- motor → cena ----------
  const sobra = $derived(b.cumprida('encaixar') && !ocupado && !b.guardada);
  const lendo = $derived(b.fase === 'ler1' || b.fase === 'ler2');
  const ultima = $derived.by(() => { const t = (['pipeta', 'proveta', 'bequer'] as const).find((v) => b.massas[v].length); return t ? b.massas[vez ?? t].at(-1) ?? null : null; });
  let vez = $state<Vidraria | null>(null);
  const copos = $derived(b.massas.bequer.length + b.massas.proveta.length + b.massas.pipeta.length);
  const estado = $derived<EstadoCena>({
    massa: b.atualCil && b.atualCil.v2 === null ? b.atualCil.m : ultima ?? (b.tarada ? 0 : null), aguaBequer: Math.min(0.85, copos * 0.085), bequerNoPrato: !b.cil,
    cil: b.fase === 'escolher' ? null : b.cil, dentro: b.dentro, bolha: b.bolha, nivel: b.fase === 'escolher' && b.cil ? 25 : b.nivel, olho: b.olho, lendo, leitura: lendo && b.casas === 1 ? `${fmt(b.lido, 1)} mL` : '', inclina: b.inclina,
    tarja: Object.fromEntries(CILINDROS.map((c) => [c.id, b.nomes[c.id] ? `<b>${c.id}: ${b.nomes[c.id]}</b>` : `<b>${c.id}</b>`])),
    resAgua: sobra, niveisBombonas: { aquosos: 0.12 },
  });
  $effect(() => cena?.aplicar(estado));
  $effect(() => cena?.definirArrastaveis(sobra ? ['res-agua'] : []));

  let geracaoVista = 0;
  $effect(() => {
    if (b.geracao === geracaoVista) return;
    geracaoVista = b.geracao;
    painel = null; vez = null;
    jan.limpar();
  });
  // o painel acompanha a etapa e sai da frente durante os movimentos
  const PAINEL: Record<string, Painel> = { prever: 'etapa', tarar: 'etapa', agua: 'etapa', metais: 'etapa', encaixar: 'etapa', guardar: 'etapa' };
  const painelDaEtapa = () => (painel = b.concluido ? 'etapa' : b.modo === 'livre' ? painel : (PAINEL[b.atual.id] ?? null));
  // cada etapa tem o seu lugar na bancada
  const VISAO: Record<string, string> = { prever: 'vidrarias', tarar: 'balanca', agua: 'balanca', metais: 'metais', encaixar: 'bandeja', guardar: 'fim' };
  // com um cilindro na mão, a vista segue a leitura; na bancada livre, fora disso, a câmera fica onde está
  const visaoDe = (id: string) => (b.cil && b.fase !== 'escolher' ? (lendo ? 'ler' : 'metais') : b.modo === 'livre' ? null : (VISAO[id] ?? null));
  $effect(() => { const id = b.atual.id; if (!ocupado) untrack(() => { painelDaEtapa(); const v = visaoDe(id); if (b.modo !== 'demonstracao' && !b.concluido && v) { jan.limpar(); jan.verVisao(v); } }); });

  // ---------- tutorial: objeto da vez ----------
  const proximo = $derived.by((): string | null => {
    if (b.concluido || ocupado) return null;
    switch (b.atual.id) {
      case 'prever': return null;
      case 'tarar': return 'balanca';
      case 'agua': return (['bequer', 'proveta', 'pipeta'] as const).find((v) => b.massas[v].length < 3) ?? null;
      case 'metais': return b.fase === 'escolher' ? `cilindro-${CILINDROS.find((c) => b.volume(c.id) === null)?.id}` : b.fase === 'mergulhar' || b.bolha ? 'proveta-50' : 'olho';
      case 'encaixar': return null;
      case 'guardar': return 'res-agua';
      default: return null;
    }
  });
  const guiado = $derived(b.modo === 'tutorial' || b.modo === 'demonstracao' || b.ajudaVisivel);
  $effect(() => cena?.destacar(guiado && proximo ? proximo : null));
  const dica = $derived.by((): string => {
    if (ocupado) return 'Acompanhe na bancada.';
    const id = b.atual.id;
    switch (id) {
      case 'prever': return 'Béquer, proveta ou pipeta? Dê o seu palpite.';
      case 'tarar': return 'Zere a balança com o béquer vazio.';
      case 'agua': return 'Meça 10 mL com cada uma, três vezes. Veja onde os pontos caem.';
      case 'metais': return b.fase === 'escolher' ? 'Três cilindros, quase a mesma massa. Escolha um.' : b.fase === 'mergulhar' ? 'Incline a proveta e deixe o cilindro escorregar.' : b.bolha ? 'Há uma bolha presa. Bata de leve na proveta.' : Math.abs(b.olho) > 0.4 ? 'Arraste o olho até as voltas da escala virarem linhas retas.' : 'No nível. Pode anotar.';
      case 'encaixar': return 'Qual metal tem a densidade de cada um?';
      default: return 'Água limpa. Pia ou bombona? Arraste.';
    }
  });

  // ---------- objetos ----------
  const OBJETOS = [
    { id: 'bequer', nome: 'Béquer', sobre: '50 mL, traços de 10 em 10. Serve para conter, não para medir.' },
    { id: 'proveta', nome: 'Proveta de 10 mL', sobre: 'Traços de 1 em 1 mL. Tolerância de ±0,10 mL.' },
    { id: 'pipeta', nome: 'Pipeta volumétrica', sobre: '10 mL, uma marca só. Tolerância de ±0,02 mL.' },
    { id: 'agua-destilada', nome: 'Água destilada', sobre: 'A 20 °C: 0,9982 g/mL.' },
    { id: 'balanca', nome: 'Balança', sobre: 'Quatro casas decimais.' },
    ...CILINDROS.map((c) => ({ id: `cilindro-${c.id}`, nome: `Cilindro ${c.id}`, sobre: c.metal === 'Cu' ? 'Avermelhado. Que metal é?' : 'Cinzento. Que metal é?' })),
    { id: 'proveta-50', nome: 'Proveta de 50 mL', sobre: 'Traços de 1 em 1 mL. Arraste para o lado para inclinar.' },
    { id: 'olho', nome: 'Olho', sobre: 'Arraste para cima e para baixo até a altura do menisco.' },
    { id: 'res-agua', nome: 'Água usada', sobre: 'Só tocou vidro e metal limpo.' },
    { id: 'bombonas', nome: 'Pia e bombona', sobre: 'Escolha o destino da água.' },
  ];
  const QUADROS = dados.quadros.itens.map((q) => ({ id: q.alvo, nome: `Quadro: ${q.titulo}` }));
  const paraObjeto = (a: string): string => (a.startsWith('residuo-') || a === 'pia' ? 'bombonas' : a === 'bequer-prato' || a.startsWith('balanca') ? 'balanca' : a);
  const cenaNome = (id: string) => (id === 'bombonas' ? 'pia' : id);
  const objetoSel = $derived(sel ? (OBJETOS.find((o) => o.id === paraObjeto(sel)) ?? null) : null);
  const MARGEM: Record<string, number> = { bequer: 4, proveta: 3, pipeta: 2, 'agua-destilada': 3, balanca: 2, 'proveta-50': 2.4, olho: 7, 'cilindro-A': 5, 'cilindro-B': 3.6, 'cilindro-C': 5, 'res-agua': 4, pia: 2.4 };
  const ROT_ETAPA: Record<string, string[]> = { tarar: ['balanca'], agua: ['balanca'], metais: ['cilindros', 'proveta-50'], encaixar: ['cilindros'] };
  const ROT_OBJ: Record<string, string> = { balanca: 'balanca', 'proveta-50': 'proveta-50', 'cilindro-A': 'cilindros', 'cilindro-B': 'cilindros', 'cilindro-C': 'cilindros' };
  $effect(() => cena?.mostrarRotulos(rotulosDaVez(b, objetoSel?.id, ROT_ETAPA, ROT_OBJ)));

  // ---------- demonstração narrada ----------
  const DEMO: Record<string, { legenda: string; cam: string }> = {
    prever: { cam: 'pipeta', legenda: 'Dez mililitros, três vidrarias. Palpite: a pipeta.' },
    tarar: { cam: 'balanca', legenda: 'Balança zerada com o béquer no prato: agora ela só vê a água.' },
    agua: { cam: 'balanca', legenda: 'Três vezes com cada uma. O béquer espalha, a proveta junta, a pipeta acerta quase no mesmo ponto.' },
    metais: { cam: 'proveta-50', legenda: 'Olho no menisco, cilindro inclinado, bolha solta. O nível que sobe é o volume do metal.' },
    encaixar: { cam: 'cilindro-B', legenda: 'Mesma massa, volumes bem diferentes: ferro, alumínio e cobre.' },
    guardar: { cam: 'bombonas', legenda: 'Água limpa vai para a pia. Os cilindros voltam secos para a bandeja.' },
  };
  const demo = new Demonstracao(b, DEMO);
  const passosDemo = $derived(demo.passos());
  function cameraDemo(nome: string) {
    if (!cena) return;
    jan.limpar();
    const n = cenaNome(nome);
    cena.anticolisaoRotulos([n]);
    void cena.focarObjeto(n, MARGEM[n] ?? 2.4);
  }
  $effect(() => { if (b.modo !== 'demonstracao') { demo.zerar(); rep?.parar(); } });

  // ---------- ações ----------
  /** movimento da cena com a tela livre; o painel da etapa volta no fim */
  async function mover(visao: string | null, fn: () => Promise<void> | undefined) {
    ocupado = true;
    painel = null;
    jan.limpar();
    if (visao) jan.verVisao(visao);
    try { await fn(); } finally { ocupado = false; if (b.modo === 'livre') painel = 'etapa'; painelDaEtapa(); }
  }
  const ir = async (ok: boolean, visao: string | null, fn: () => Promise<void> | undefined) => { if (ok) await mover(visao, fn); };
  const ac: Acoes = {
    tarar() { if (!ocupado) b.tarar(); },
    async medir(v) {
      if (ocupado) return;
      const n = b.massas[v].length; vez = v;
      if (!b.medir(v)) return;
      while (n > 0 && b.massas[v].length < 3) b.medir(v); // depois da primeira, as repetições vão juntas
      await mover('balanca', () => cena?.medir(v));
    },
    async pegar(c) { if (!ocupado && b.pegar(c)) { await mover('pesar', () => cena?.pesarCilindro(c, b.atualCil!.m)); jan.verVisao('ler'); } },
    async anotar() {
      if (ocupado) return;
      const c = b.cil, f = b.fase;
      if (!b.anotar()) return;
      if (f === 'ler2' && c) await mover('metais', () => cena?.retirar(c)); else jan.verVisao('metais');
    },
    async mergulhar() { const g = b.inclina, c = b.cil; if (!ocupado && b.mergulhar() && c) { await mover('metais', () => cena?.mergulhar(c, g, b.perdido > 0)); jan.verVisao('ler'); } },
    async bater() { const c = b.cil; if (!ocupado && b.bater() && c) await mover('ler', () => cena?.bater(c)); },
  };
  const alternar = (p: Painel) => (painel = painel === p ? null : p);
</script>

<div class="bancada3d">
  <div class="moldura">
  <div class="palco" bind:this={palco}>
    {#if erro}<p class="erro-3d" role="alert">{erro}</p>{/if}

    <div class="topo-palco">
      {#if !b.concluido && guiado && !objetoSel && b.modo !== 'demonstracao'}
        <div class="balao" aria-live="polite">
          <p><strong>{b.atual.titulo}.</strong> {dica}</p>
          <details>
            <summary class="legenda">Por quê?</summary>
            <p class="legenda">{b.atual.instrucao}</p>
          </details>
        </div>
      {:else}
        <span></span>
      {/if}
      <div class="cantos" role="group" aria-label="Câmera e painéis">
        <button type="button" class="mini" onclick={() => jan.verVisao('geral')}>Visão geral</button>
        <button type="button" class="mini" onclick={() => jan.verVisao('quadros')}>Quadros</button>
        <button type="button" class="mini" aria-pressed={painel === 'etapa'} onclick={() => alternar('etapa')}>Etapa</button>
        <button type="button" class="mini" aria-pressed={painel === 'lupa'} onclick={() => alternar('lupa')}>Lupa</button>
      </div>
    </div>

    {#if b.mensagem && !ocupado}<p class={`msg ${b.mensagem.tipo}`} class:ao-lado={painel !== null} role="status">{b.mensagem.texto}</p>{/if}

    {#if objetoSel && b.modo !== 'demonstracao'}
      {@const id = objetoSel.id}
      <JanelaDoObjeto {jan} objeto={objetoSel}>
        <div class="botoes">
          {#if id === 'bequer' || id === 'proveta' || id === 'pipeta'}
            {#if b.palpite === null && !copos}<button type="button" class="botao botao-principal" onclick={() => { jan.limpar(); b.prever(id); }}>Confio nesta</button>
            {:else}<button type="button" class="botao botao-principal" disabled={ocupado || b.massas[id].length >= 3} onclick={() => ac.medir(id)}>{b.massas[id].length >= 3 ? 'Três medidas feitas' : 'Medir 10 mL'}</button>{/if}
          {:else if id === 'balanca'}
            <button type="button" class="botao botao-principal" disabled={ocupado || b.tarada} onclick={ac.tarar}>{b.tarada ? 'Tarada' : 'Tarar'}</button>
          {:else if id.startsWith('cilindro-')}
            {@const c = id.slice(9) as Cil}
            <button type="button" class="botao botao-principal" disabled={ocupado || b.volume(c) !== null} onclick={() => (b.cil === c && b.fase === 'mergulhar' ? ac.mergulhar() : ac.pegar(c))}>{b.nomes[c] ? METAIS.find((m) => m.id === b.nomes[c])!.nome : b.volume(c) !== null ? `${b.densidadeTexto(c)} g/mL` : b.cil === c && b.fase === 'mergulhar' ? 'Soltar na proveta' : 'Pesar e medir'}</button>
          {:else if id === 'proveta-50' || id === 'olho'}
            {#if b.bolha && b.dentro}<button type="button" class="botao botao-principal" disabled={ocupado} onclick={ac.bater}>Bater de leve</button>{/if}
            <button type="button" class="botao botao-secundario" onclick={() => { jan.limpar(); painel = 'etapa'; jan.verVisao('ler'); }}>Ver de perto</button>
          {:else if id === 'res-agua'}
            {#if sobra}
              <div class="botoes" role="group" aria-label="Destino do resíduo">
                <span class="legenda">Levar para:</span>
                {#each DESTINOS as t}<button type="button" class="mini" onclick={() => b.descartar(t.id)}>{t.nome}</button>{/each}
              </div>
            {:else}<p class="legenda">Nada para recolher agora.</p>{/if}
          {:else if id === 'bombonas'}
            <p class="legenda">No fim, arraste a água usada até o lugar certo.</p>
          {/if}
        </div>
      </JanelaDoObjeto>
    {/if}
  </div>
  {#if painel}
    <div class="lupa-fixa">
      {#if painel === 'etapa'}<ControlesMed {b} {ac} />{:else}<LupaMed />{/if}
    </div>
  {/if}
  </div>

  <div class="lista" role="toolbar" aria-label="Objetos da bancada">
    {#each QUADROS as q}
      <button type="button" class="mini" onclick={() => jan.escolher(q.id)}>{q.nome}</button>
    {/each}
    {#each OBJETOS as o}
      <button type="button" class="mini" class:proximo={guiado && proximo === o.id} aria-pressed={objetoSel?.id === o.id} onclick={() => jan.escolher(o.id)}>{o.nome}</button>
    {/each}
  </div>
  {#if b.modo === 'demonstracao'}
    <ReprodutorDemonstracao bind:this={rep} passos={passosDemo} aoCamera={cameraDemo} />
  {/if}
  <p class="legenda">Peças genéricas, sem marca, em escala aproximada; os volumes dos cilindros e da escala são os verdadeiros. Arraste o olho para cima e para baixo, a proveta para o lado para inclinar ou bater, e o cilindro até ela.</p>
</div>

<style>
  /* largura fixa e contorno no lugar da borda: medida arredondada quebrava o texto e cortava o botão */
  .palco :global(.acoes) { width: min(22rem, calc(100% - 16px)); border-width: 0; outline: var(--borda-fina) solid var(--borda); }
  .palco .msg.msg { top: auto; bottom: var(--espaco-3); left: var(--espaco-2); right: var(--espaco-2); transform: none; width: fit-content; max-width: 34rem; margin-inline: auto; }
  @media (min-width: 60.01rem) { .palco .msg.ao-lado { left: 20.5rem; margin-inline: 0; } }
  .parar { position: absolute; z-index: 3; left: 0; right: 0; bottom: var(--espaco-3); width: fit-content; margin-inline: auto; }
  @media (min-width: 60.01rem) { .parar.ao-lado { left: 20rem; } }
  .prever { display: flex; flex-wrap: wrap; gap: var(--espaco-1); }
  .prever p { flex-basis: 100%; }
  .moldura { position: relative; }
  .lupa-fixa { position: absolute; z-index: 2; left: var(--espaco-2); bottom: var(--espaco-2); width: 19rem; padding: var(--espaco-2); background: var(--superficie); border: var(--borda-fina) solid var(--destaque); border-radius: var(--raio-md); }
  @media (max-width: 60rem) { .lupa-fixa { position: static; width: auto; max-width: 26rem; margin: var(--espaco-2) auto 0; } }
</style>
