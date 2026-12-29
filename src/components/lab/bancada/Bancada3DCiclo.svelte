<script lang="ts">
  // ============================================================
  // Bancada3DCiclo.svelte — a bancada 3D do ciclo do cobre.
  // Liga o MOTOR (src/lab/motor/ciclo-do-cobre.svelte.ts) à CENA (src/lab/cena/cenaCicloCobre.ts).
  // Gestos centrais: marcar a cor no mapa antes de juntar e inclinar o béquer para verter só o líquido.
  // ============================================================
  import { onMount } from 'svelte';
  import dados from '../../../data/lab/ciclo-do-cobre.json';
  import { criarCenaCicloCobre, type CenaCicloCobre, type EstadoCena, type Frasco } from '../../../lab/cena/cenaCicloCobre';
  import { DESTINOS, QTD, SIM, type BancadaCiclo } from '../../../lab/motor/ciclo-do-cobre.svelte';
  import { fmt } from '../../../lab/formato';
  import { JanelaAcoes, rotulosDaVez } from '../../../lab/tela/janelaAcoes.svelte';
  import { Demonstracao } from '../../../lab/tela/demonstracao';
  import MapaCiclo from './MapaCiclo.svelte';
  import CobreCiclo from './CobreCiclo.svelte';
  import LupaCiclo from './LupaCiclo.svelte';
  import JanelaDoObjeto from './JanelaDoObjeto.svelte';
  import ReprodutorDemonstracao from './ReprodutorDemonstracao.svelte';
  import './bancada3d.css';

  let { b, aoQuadro }: { b: BancadaCiclo; aoQuadro: (alvo: string) => void } = $props();

  const links = dados.reagentes_seguranca.lista;
  const ficha: Record<string, number> = { 'frasco-hno3': 0, 'frasco-hcl': 1, 'frasco-naoh': 2, 'frasco-h2so4': 3, 'frasco-zn': 4 };

  let palco: HTMLDivElement;
  let cena = $state<CenaCicloCobre | null>(null);
  const jan = new JanelaAcoes({
    cena: () => cena,
    palco: () => palco,
    nomeNaCena: (a) => cenaNome(paraObjeto(a)),
    margem: (nome) => MARGEM[nome] ?? 3,
    aoQuadro: (a) => aoQuadro(a),
    semJanela: () => b.modo === 'demonstracao',
  });
  const sel = $derived(jan.sel);
  type Painel = 'mapa' | 'cobre' | 'lupa';
  let erro = $state('');
  let painel = $state<Painel | null>(null);
  let ocupado = $state(false);
  let rep: { parar: (reiniciar?: boolean) => void } | undefined = $state();

  onMount(() => {
    try {
      cena = criarCenaCicloCobre(palco);
    } catch {
      erro = 'Este aparelho não conseguiu abrir o 3D (WebGL). O roteiro, os quadros e a discussão continuam abaixo.';
      return;
    }
    const c = cena;
    c.aoTocar((a) => { c.arrumar(); if (!ocupado) void jan.escolher(a); });
    c.anticolisaoRotulos([]);
    c.aoInclinar((t) => { if (ocupado || b.modo === 'demonstracao') return false; if (t > 0) painel = 'cobre'; return b.inclinar(t); });
    c.aoT((d) => { if (!ocupado && d > 0 !== b.aquecendo) aquecer(); });
    c.aoTempo((dt) => { if (!ocupado) b.passar(dt); });
    c.aoSoltarResiduo((item, destino) => b.descartar(ITEM[item], destino));
    return () => c.destruir();
  });

  // ---------- motor → cena ----------
  const ITEM: Record<string, 'liquidos' | 'cobre'> = { 'res-liquidos': 'liquidos', 'res-cobre': 'cobre' };
  const pronto = $derived(!!b.pesagem && !b.pesagem.umido);
  /** pesado molhado, o sólido volta ao béquer para secar */
  const naBalanca = $derived(!!b.pesagem?.umido && !b.seco);
  const estado = $derived<EstadoCena>({
    temFio: b.massa0 !== null && (b.especie === 'metal' || b.especie === 'nitrato'), fio: b.especie === 'metal' ? 1 : b.diluido ? b.fio : 1 - b.x,
    V: b.V, visual: b.visual, susp: b.susp, restante: b.resta,
    no2: b.especie === 'nitrato' && b.x < 1 ? 1 - 0.5 * b.x : 0, h2: b.especie !== 'cobre' ? 0 : b.x < 1 ? 0.7 : b.hcl && b.zn > 0 ? 1 : 0,
    tilt: b.tilt, vertendo: b.tilt > SIM.tilt_min && b.V > SIM.V_fundo_mL * 0.4 + 0.1,
    T: b.T, aquecendo: b.aquecendo, agitando: b.agitando, coletor: Math.min(0.9, b.coletado / 400),
    seco: b.seco, massa: naBalanca ? b.pesagem!.g : null, produto: naBalanca ? 0.45 : 0, vazio: naBalanca || pronto,
    resLiquidos: pronto && !b.fora.includes('liquidos'), resCobre: pronto && !b.fora.includes('cobre'),
    rotB: b.especie === 'nitrato' && b.x < 1 ? `<b>${fmt(b.x * SIM.HNO3_min, 0)} min</b> · NO₂` : b.aquecendo ? `<b>${fmt(b.T, 0)} °C</b>` : b.tilt > 0 ? `<b>${fmt(b.V, 0)} mL</b>` : '',
    niveisBombonas: { metais: b.fora.includes('liquidos') ? 0.25 : 0.14, solidos: b.fora.includes('cobre') ? 0.2 : 0.12 },
  });
  $effect(() => cena?.aplicar(estado));
  $effect(() => cena?.definirArrastaveis([...(estado.resLiquidos ? ['res-liquidos'] : []), ...(estado.resCobre ? ['res-cobre'] : [])]));

  let geracaoVista = 0;
  $effect(() => {
    if (b.geracao === geracaoVista) return;
    geracaoVista = b.geracao;
    painel = null;
    cena?.arrumar();
    jan.limpar();
  });
  // o painel acompanha a etapa e sai da frente durante os movimentos
  const PAINEL: Record<string, Painel> = { pesar: 'mapa', nitrato: 'mapa', hidroxido: 'mapa', oxido: 'mapa', verter: 'cobre', sulfato: 'mapa', cobre: 'mapa', limpar: 'cobre', balanca: 'cobre', residuos: 'cobre' };
  const painelDaEtapa = () => (painel = b.concluido ? 'cobre' : b.modo === 'livre' ? painel : (PAINEL[b.atual.id] ?? null));
  $effect(() => { void b.atual.id; if (!ocupado) painelDaEtapa(); });
  // com a reação correndo, a lupa mostra quem está em volta do cobre
  const correndo = $derived(b.reagindo && !ocupado);
  $effect(() => { if (correndo) painel = 'lupa'; });
  // na hora de verter, a câmera mostra o béquer e o coletor
  const vaiVerter = $derived(!ocupado && (b.atual.id === 'verter' || b.atual.id === 'limpar') && b.decantavel && !b.aquecendo && !b.agitando && b.modo !== 'demonstracao');
  $effect(() => { if (vaiVerter) { painel = 'cobre'; jan.limpar(); jan.verVisao('verter'); } });

  // ---------- tutorial: objeto da vez ----------
  const proximo = $derived.by((): string | null => {
    if (b.concluido || ocupado) return null;
    const v = b.previsao !== null;
    switch (b.atual.id) {
      case 'fichas': return 'frasco-hno3';
      case 'pesar': return 'balanca';
      case 'nitrato': return b.especie === 'metal' ? (v ? 'frasco-hno3' : null) : b.reagindo ? null : 'chaleira';
      case 'hidroxido': return v ? 'frasco-naoh' : null;
      case 'oxido': return b.reagindo || b.aquecendo || !v ? null : 'chapa';
      case 'verter': return b.aquecendo || b.agitando ? 'chapa' : !b.quase ? (b.susp > SIM.susp_ok ? null : 'bequer') : b.lavagens ? null : 'chaleira';
      case 'sulfato': return v ? 'frasco-h2so4' : null;
      case 'cobre': return v ? 'frasco-zn' : null;
      case 'limpar': return b.hcl && b.zn > 0.02 ? null : !b.quase ? (b.susp > SIM.susp_ok ? null : 'bequer') : b.hcl ? 'chaleira' : 'frasco-hcl';
      case 'balanca': return b.seco ? 'balanca' : 'chapa';
      case 'residuos': return b.fora.includes('liquidos') ? 'res-cobre' : 'res-liquidos';
      default: return null;
    }
  });
  const guiado = $derived(b.modo === 'tutorial' || b.modo === 'demonstracao' || b.ajudaVisivel);
  $effect(() => cena?.destacar(guiado && proximo ? proximo : null));
  const dica = $derived.by((): string => {
    if (ocupado) return 'Acompanhe na bancada.';
    const id = b.atual.id;
    switch (proximo) {
      case 'frasco-hno3': return id === 'fichas' ? 'Toque no ácido nítrico e confirme a leitura das fichas.' : 'Junte o ácido nítrico.';
      case 'balanca': return id === 'pesar' ? 'Pese o fio de cobre.' : 'Pese o cobre recuperado.';
      case 'chaleira': return id === 'nitrato' ? 'O fio sumiu. Dilua com água quente.' : id === 'verter' ? 'Lave o sólido com água quente.' : 'Enxágue o cobre.';
      case 'frasco-naoh': return 'Junte a soda.';
      case 'chapa': return id === 'balanca' ? 'Seque o cobre no banho quente.' : id === 'verter' ? 'Desligue o calor e a agitação.' : b.agitando ? 'Agora, ligue o calor.' : 'Ligue a agitação antes do calor.';
      case 'bequer': return 'Arraste o béquer para a direita, devagar. Solte para endireitar.';
      case 'frasco-h2so4': return 'Junte o ácido sulfúrico.';
      case 'frasco-zn': return 'Junte o zinco.';
      case 'frasco-hcl': return 'Junte o HCl para tirar o zinco.';
      case 'res-liquidos': return 'Os líquidos têm zinco e cobre. Para onde vão?';
      case 'res-cobre': return 'E o cobre? Arraste até o recipiente certo.';
      default:
        if (b.reagindo) return id === 'nitrato' ? 'Espere o fio sumir.' : 'Olhe a cor.';
        if (id === 'oxido' && b.aquecendo) return 'Aquecendo. Olhe a cor.';
        if (id === 'limpar' && b.hcl && b.zn > 0.02) return 'Espere as bolhas pararem.';
        if (id === 'verter' || id === 'limpar') return b.tilt > 0 && b.quase ? 'Chegou ao fundo: endireite.' : b.tilt > 0 ? 'Devagar: o sólido tem de ficar.' : 'Espere o sólido assentar.';
        return 'Marque no mapa a cor que você espera.';
    }
  });

  // ---------- objetos ----------
  const OBJETOS = [
    { id: 'balanca', nome: 'Balança', sobre: 'Quatro casas decimais. Pesa o fio no começo e o cobre no fim.' },
    { id: 'frasco-hno3', nome: 'Ácido nítrico', sobre: 'Concentrado. Tira elétrons do cobre e vira NO₂, castanho e tóxico.' },
    { id: 'frasco-hcl', nome: 'Ácido clorídrico', sobre: 'Dissolve o zinco que sobrou. Não ataca o cobre.' },
    { id: 'frasco-zn', nome: 'Zinco', sobre: '2 g: entrega elétrons ao Cu²⁺ e ao ácido que sobrou.' },
    { id: 'chapa', nome: 'Chapa com agitação', sobre: 'Agite antes de aquecer. No fim, aquece o banho que seca o cobre.' },
    { id: 'bequer', nome: 'Béquer', sobre: 'As cinco reações acontecem aqui. Arraste para a direita para verter.' },
    { id: 'frasco-naoh', nome: 'Soda (NaOH)', sobre: '20 mL, 3 mol/L: gasta o ácido e precipita o cobre.' },
    { id: 'frasco-h2so4', nome: 'Ácido sulfúrico', sobre: '10 mL, 6 mol/L: dissolve o óxido.' },
    { id: 'chaleira', nome: 'Água quente', sobre: 'Dilui, lava o óxido e enxágua o cobre.' },
    { id: 'res-liquidos', nome: 'Líquidos vertidos', sobre: 'Tudo o que saiu do béquer, com zinco e um pouco de cobre.' },
    { id: 'res-cobre', nome: 'Cobre recuperado', sobre: 'Metal de novo.' },
    { id: 'bombonas', nome: 'Bombonas', sobre: 'Metais pesados e sólidos.' },
  ];
  const QUADROS = dados.quadros.itens.map((q) => ({ id: q.alvo, nome: `Quadro: ${q.titulo}` }));
  const paraObjeto = (a: string): string =>
    a.startsWith('residuo-') || a === 'pia' ? 'bombonas' : a.startsWith('chapa') ? 'chapa' : ['display', 'tara', 'porta', 'prato', 'produto'].includes(a) ? 'balanca' : a;
  const cenaNome = (id: string) => (id === 'bombonas' ? 'residuo-metais pesados' : id);
  const objetoSel = $derived(sel ? (OBJETOS.find((o) => o.id === paraObjeto(sel)) ?? null) : null);
  const MARGEM: Record<string, number> = { balanca: 1.8, chapa: 2.6, bequer: 3.4, chaleira: 2.6, 'res-liquidos': 3, 'res-cobre': 4, 'residuo-metais pesados': 2.4 };
  const ROT_ETAPA: Record<string, string[]> = { pesar: ['balanca'], nitrato: ['bequer'], oxido: ['bequer'], verter: ['bequer'], limpar: ['bequer'], balanca: ['balanca'], residuos: [] };
  const ROT_OBJ: Record<string, string> = { balanca: 'balanca', bequer: 'bequer', chapa: 'bequer' };
  $effect(() => cena?.mostrarRotulos(rotulosDaVez(b, objetoSel?.id, ROT_ETAPA, ROT_OBJ)));

  // ---------- demonstração narrada ----------
  const DEMO: Record<string, { legenda: string; cam: string }> = {
    fichas: { cam: 'frasco-hno3', legenda: 'Ácidos concentrados e um gás tóxico. Fichas, luvas e capela ligada.' },
    pesar: { cam: 'balanca', legenda: '0,2514 g de cobre: 3,96 mmol. Guarde esse número.' },
    nitrato: { cam: 'bequer', legenda: 'O ácido nítrico tira elétrons do cobre. Sai NO₂, castanho, e o líquido fica azul.' },
    hidroxido: { cam: 'bequer', legenda: 'Com soda, um sólido azul-claro: Cu(OH)₂.' },
    oxido: { cam: 'bequer', legenda: 'Só com calor, preto: o hidróxido perdeu água e virou CuO.' },
    verter: { cam: 'bequer', legenda: 'Sólido no fundo, líquido fora, devagar. Água quente e outra vez.' },
    sulfato: { cam: 'bequer', legenda: 'Ácido sulfúrico no óxido: azul de novo, agora CuSO₄.' },
    cobre: { cam: 'bequer', legenda: 'O zinco devolve os elétrons. O azul some e o metal aparece.' },
    limpar: { cam: 'bequer', legenda: 'O HCl come o zinco que sobrou. O cobre não reage com ele.' },
    balanca: { cam: 'balanca', legenda: 'Seco e pesado: mais de 90% do cobre voltou.' },
    residuos: { cam: 'bombonas', legenda: 'Líquidos nos metais pesados, cobre nos sólidos.' },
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
    try { await fn(); } finally { ocupado = false; painelDaEtapa(); }
  }
  const FRASCO: Record<string, Frasco> = { 'frasco-hno3': 'hno3', 'frasco-hcl': 'hcl', 'frasco-zn': 'zn', 'frasco-naoh': 'naoh', 'frasco-h2so4': 'h2so4' };
  async function juntar(id: string) {
    const q = FRASCO[id];
    // o relógio para durante o transporte; a reação começa quando o frasco volta
    if (!ocupado && b.juntar(q)) { await mover('chapa', () => cena?.juntar(q)); jan.verVisao('chapa'); }
  }
  async function agua() {
    const de = b.V;
    if (ocupado || !b.diluir()) return;
    await mover('chapa', () => cena?.agua(de, b.V));
    if (!b.decantavel) jan.verVisao('chapa');
  }
  function aquecer() { if (!ocupado && b.aquecer() && b.aquecendo) { painel = null; jan.limpar(); jan.verVisao('chapa'); } }
  async function secar() { if (!ocupado && b.secar()) await mover('chapa', () => cena?.secar()); }
  async function pesar() {
    const primeiro = b.massa0 === null;
    if (ocupado || !b.pesar()) return;
    await mover('balanca', () => (primeiro ? cena?.pesarFio(b.massa0!) : cena?.pesar(b.pesagem!.g, 0.45)));
    jan.verVisao(primeiro ? 'chapa' : pronto ? 'fim' : 'balanca');
  }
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
        <button type="button" class="mini" aria-pressed={painel === 'mapa'} onclick={() => alternar('mapa')}>Mapa</button>
        <button type="button" class="mini" aria-pressed={painel === 'cobre'} onclick={() => alternar('cobre')}>Cobre</button>
        <button type="button" class="mini" aria-pressed={painel === 'lupa'} onclick={() => alternar('lupa')}>Lupa</button>
      </div>
    </div>

    {#if b.mensagem && !ocupado}<p class={`msg ${b.mensagem.tipo}`} class:ao-lado={painel !== null} role="status">{b.mensagem.texto}</p>{/if}

    {#if objetoSel && b.modo !== 'demonstracao'}
      {@const id = objetoSel.id}
      <JanelaDoObjeto {jan} objeto={objetoSel}>
        {#if ficha[id] !== undefined}
          <p class="legenda"><a href={links[ficha[id]].url} target="_blank" rel="noopener">{links[ficha[id]].nome}: ficha GHS no PubChem</a>. {links[ficha[id]].frases}.</p>
        {/if}
        <div class="botoes">
          {#if ficha[id] !== undefined && !b.fichasLidas}
            <button type="button" class="botao botao-principal" onclick={() => { b.lerFichas(); void jan.escolher(id); }}>Li as fichas e vou usar EPI</button>
          {:else if FRASCO[id]}
            <button type="button" class="botao botao-principal" disabled={ocupado} onclick={() => juntar(id)}>Juntar ao béquer</button>
          {:else if id === 'chapa'}
            {#if b.especie === 'cobre'}
              <button type="button" class="botao botao-principal" disabled={ocupado || b.seco} onclick={secar}>{b.seco ? 'Seco' : 'Secar no banho quente'}</button>
            {:else}
              <button type="button" class="botao {b.agitando ? 'botao-secundario' : 'botao-principal'}" disabled={ocupado} onclick={() => b.agitar()}>{b.agitando ? 'Parar a agitação' : 'Ligar a agitação'}</button>
              <button type="button" class="botao {b.agitando && !b.aquecendo ? 'botao-principal' : 'botao-secundario'}" disabled={ocupado} onclick={aquecer}>{b.aquecendo ? 'Desligar o calor' : 'Aquecer'}</button>
            {/if}
          {:else if id === 'bequer'}
            <p class="mono">{fmt(b.V, 0)} mL · {fmt(b.T, 0)} °C</p>
            <button type="button" class="botao botao-principal" disabled={ocupado || !b.decantavel} onclick={() => { jan.limpar(); painel = 'cobre'; jan.verVisao('verter'); }}>Verter o líquido</button>
          {:else if id === 'chaleira'}
            <button type="button" class="botao botao-principal" disabled={ocupado} onclick={agua}>{b.diluido ? 'Lavar o sólido' : `Diluir com ${QTD.agua_mL} mL`}</button>
          {:else if id === 'balanca'}
            <button type="button" class="botao botao-principal" disabled={ocupado || pronto} onclick={pesar}>{b.massa0 === null ? 'Pesar o fio' : 'Pesar o cobre'}</button>
          {:else if ITEM[id]}
            {#if id === 'res-cobre' ? estado.resCobre : estado.resLiquidos}
              <div class="botoes" role="group" aria-label="Destino do resíduo">
                <span class="legenda">Levar para:</span>
                {#each DESTINOS as t}<button type="button" class="mini" onclick={() => b.descartar(ITEM[id], t.id)}>{t.nome}</button>{/each}
              </div>
            {:else}<p class="legenda">Nada para recolher agora.</p>{/if}
          {:else if id === 'bombonas'}
            <p class="legenda">No fim, arraste cada resíduo até o lugar certo.</p>
          {/if}
        </div>
      </JanelaDoObjeto>
    {/if}
  </div>
  {#if painel}
    <div class="lupa-fixa">
      {#if painel === 'mapa'}<MapaCiclo {b} />{:else if painel === 'cobre'}<CobreCiclo {b} />{:else}<LupaCiclo {b} />{/if}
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
  <p class="legenda">Peças genéricas, sem marca, em escala aproximada; as reações e o tempo de assentar correm acelerados. Arraste o béquer para a direita para verter. Arraste o fundo para girar a câmera.</p>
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
