<script lang="ts">
  // ============================================================
  // Bancada3DTernario.svelte — a bancada 3D do diagrama ternário água, ácido acético e acetato de etila.
  // Liga o MOTOR (src/lab/motor/diagrama-ternario.svelte.ts) à CENA (src/lab/cena/cenaTernario.ts).
  // Gestos centrais: fechar a torneira na turvação que fica, escoar até a linha e levar as pontas da amarração.
  // ============================================================
  import { onMount, untrack } from 'svelte';
  import dados from '../../../data/lab/diagrama-ternario.json';
  import { criarCenaTernario, type CenaTernario, type EstadoCena } from '../../../lab/cena/cenaTernario';
  import { DESTINOS, FRASCOS, MIST, type BancadaTernario } from '../../../lab/motor/diagrama-ternario.svelte';
  import { fmt } from '../../../lab/formato';
  import { JanelaAcoes, rotulosDaVez } from '../../../lab/tela/janelaAcoes.svelte';
  import { Demonstracao } from '../../../lab/tela/demonstracao';
  import ControlesTern from './ControlesTern.svelte';
  import LupaTern from './LupaTern.svelte';
  import JanelaDoObjeto from './JanelaDoObjeto.svelte';
  import ReprodutorDemonstracao from './ReprodutorDemonstracao.svelte';
  import './bancada3d.css';

  let { b, aoQuadro }: { b: BancadaTernario; aoQuadro: (alvo: string) => void } = $props();

  const links = dados.reagentes_seguranca.lista;
  const ficha: Record<string, number> = { 'frasco-ester': 0, 'frasco-acido': 1, 'frasco-naoh': 2 };

  let palco: HTMLDivElement;
  let cena = $state<CenaTernario | null>(null);
  const jan = new JanelaAcoes({
    cena: () => cena,
    palco: () => palco,
    nomeNaCena: (a) => cenaNome(paraObjeto(a)),
    margem: (nome) => MARGEM[nome] ?? 3,
    aoQuadro: (a) => aoQuadro(a),
    semJanela: () => b.modo === 'demonstracao',
  });
  const sel = $derived(jan.sel);
  type Painel = 'triangulo' | 'lupa';
  let erro = $state('');
  let painel = $state<Painel | null>(null);
  let ocupado = $state(false);
  let rep: { parar: (reiniciar?: boolean) => void } | undefined = $state();

  onMount(() => {
    try {
      cena = criarCenaTernario(palco);
    } catch {
      erro = 'Este aparelho não conseguiu abrir o 3D (WebGL). O roteiro, os quadros e a discussão continuam abaixo.';
      return;
    }
    const c = cena;
    c.aoTocar((a) => { if (!ocupado) void jan.escolher(a); });
    c.anticolisaoRotulos([]);
    const vale = () => !ocupado && b.modo !== 'demonstracao';
    c.aoTorneira((v) => { if (vale()) b.girar(v); });
    c.aoTorneiraFunil((v) => { if (vale()) b.girarFunil(v); });
    c.aoAliviar(() => { if (vale()) void aliviar(); });
    c.aoSacudir(() => { if (vale()) void agitar(); });
    c.aoTempo((dt) => { if (!ocupado) b.passar(dt); });
    c.aoSoltarResiduo((item, destino) => b.descartar(ITEM[item], destino));
    return () => c.destruir();
  });

  // ---------- motor → cena ----------
  const ITEM: Record<string, 'aquosa' | 'organica'> = { 'res-aquosa': 'aquosa', 'res-organica': 'organica' };
  const noFrasco = $derived(b.cumprida('ester') && b.pontos[b.ativo] !== null ? null : b.ativo);
  const estado = $derived<EstadoCena>({
    frascos: b.pontos.map((p, i) => { const viva = i === b.ativo && p === null, V = p ?? (viva ? b.V : 0); return { V: 25 + FRASCOS[i].acido + V, turvo: viva || (i === b.ativo && p !== null) ? b.turvo : p !== null ? 0.5 : 0 }; }),
    ativo: noFrasco, agitando: b.agitando && noFrasco !== null, abertura: b.abertura, bureta: 50 - b.V, ramo: b.frasco.ramo,
    funil: { Vaq: b.Vaq, Vorg: b.separado ? 0 : b.Vorg, rolha: b.rolha, abertura: b.tornFunil }, bqAq: b.colhido, bqOrg: b.separado ? b.Vorg : 0, leitura: 0,
    aliquotas: b.separado, rosa: b.titulado && !ocupado ? 1 : 0, resAquosa: b.pesado && !ocupado && !b.fora.includes('aquosa'), resOrganica: b.pesado && !ocupado && !b.fora.includes('organica'),
    niveisBombonas: { organicos: b.fora.includes('organica') ? 0.24 : 0.14, aquosos: b.fora.includes('aquosa') ? 0.24 : 0.14 },
  });
  $effect(() => cena?.aplicar(estado));
  $effect(() => cena?.definirArrastaveis([...(estado.resAquosa ? ['res-aquosa'] : []), ...(estado.resOrganica ? ['res-organica'] : [])]));

  let geracaoVista = 0;
  $effect(() => {
    if (b.geracao === geracaoVista) return;
    geracaoVista = b.geracao;
    painel = null;
    jan.limpar();
  });
  // o painel acompanha a etapa e sai da frente durante os movimentos
  const PAINEL: Record<string, Painel> = { prever: 'triangulo', agua: 'triangulo', ester: 'triangulo', funil: 'triangulo', titular: 'triangulo', amarrar: 'triangulo', pesar: 'triangulo', residuos: 'triangulo' };
  const painelDaEtapa = () => (painel = b.concluido ? 'triangulo' : b.modo === 'livre' ? painel : (PAINEL[b.atual.id] ?? null));
  // cada etapa tem o seu lugar na bancada
  const VISAO: Record<string, string> = { agua: 'frasco', ester: 'frasco', funil: 'funil', titular: 'aliquotas', pesar: 'balanca', residuos: 'fim' };
  $effect(() => { const id = b.atual.id; if (!ocupado) untrack(() => { painelDaEtapa(); if (b.modo !== 'demonstracao' && !b.concluido && VISAO[id]) { jan.limpar(); jan.verVisao(VISAO[id]); } }); });

  // ---------- tutorial: objeto da vez ----------
  const proximo = $derived.by((): string | null => {
    if (b.concluido || ocupado) return null;
    switch (b.atual.id) {
      case 'fichas': return 'frasco-ester';
      case 'agua': case 'ester': return b.agitando ? 'bureta' : 'chapa';
      case 'funil': return b.carregado && !b.rolha ? 'funil-torneira' : 'funil';
      case 'titular': return 'aliquota-0';
      case 'pesar': return 'balanca';
      case 'residuos': return b.fora.includes('aquosa') ? 'res-organica' : 'res-aquosa';
      default: return null;
    }
  });
  const guiado = $derived(b.modo === 'tutorial' || b.modo === 'demonstracao' || b.ajudaVisivel);
  $effect(() => cena?.destacar(guiado && proximo ? proximo : null));
  const dica = $derived.by((): string => {
    if (ocupado) return 'Acompanhe na bancada.';
    const id = b.atual.id;
    switch (id) {
      case 'fichas': return 'Toque no acetato de etila e confirme a leitura das fichas.';
      case 'prever': return 'Responda no painel.';
      case 'agua': case 'ester':
        if (b.pontos[b.ativo] !== null) return 'Escolha o próximo frasco.';
        if (!b.agitando) return 'Ligue a agitação.';
        return b.persiste ? 'Turvo de vez. Feche e marque o ponto.' : b.turvo > 0 ? 'Turva e some: está perto. Vá gota a gota.' : 'Abra a torneira e olhe o frasco contra o fundo escuro.';
      case 'funil': return !b.carregado ? 'Ponha no funil uma mistura de dentro do domo.' : !b.aliviado ? 'Erga o funil: ele inverte e solta o vapor.' : !b.agitado ? 'Agite: sacuda o funil para os lados.' : b.rolha ? 'Sem ar não escoa. Tire a rolha.' : b.Vaq > 4 ? 'Abra a torneira.' : 'Devagar… feche na linha.';
      case 'titular': return 'Quanto ácido ficou em cada camada?';
      case 'amarrar': return 'Leve cada ponta pela curva até o teor medido.';
      case 'pesar': return 'A alavanca promete uma massa. Confira na balança.';
      default: return b.fora.includes('aquosa') ? 'E a orgânica?' : 'Quase toda água, mas com acetato dissolvido. Para onde?';
    }
  });

  // ---------- objetos ----------
  const OBJETOS = [
    { id: 'frasco-ester', nome: 'Acetato de etila', sobre: 'Éster, menos denso que a água. Evapora e pega fogo fácil.' },
    { id: 'frasco-acido', nome: 'Ácido acético', sobre: 'Mistura-se com a água e com o acetato.' },
    { id: 'frasco-naoh', nome: 'NaOH', sobre: '1 mol/L, para medir o ácido de cada camada.' },
    { id: 'chapa', nome: 'Agitador', sobre: 'Agitação ligada, sem aquecer.' },
    { id: 'bureta', nome: 'Bureta', sobre: 'Cheia de novo a cada frasco. Arraste a torneira.' },
    { id: 'frascos', nome: 'Frascos', sobre: 'Seis, tampados: o acetato evapora.' },
    { id: 'funil', nome: 'Funil de separação', sobre: '125 mL. Erga para aliviar, sacuda para agitar.' },
    { id: 'aliquota-0', nome: 'Alíquotas', sobre: '5 mL de cada camada, com fenolftaleína.' },
    { id: 'balanca', nome: 'Balança', sobre: 'Desconta a massa do béquer.' },
    { id: 'res-aquosa', nome: 'Camada aquosa', sobre: 'Água, com cerca de 10% de acetato.' },
    { id: 'res-organica', nome: 'Camada orgânica', sobre: 'Acetato, com um pouco de água e ácido.' },
    { id: 'bombonas', nome: 'Bombonas', sobre: 'Orgânicos sem cloro e aquosos.' },
  ];
  const QUADROS = dados.quadros.itens.map((q) => ({ id: q.alvo, nome: `Quadro: ${q.titulo}` }));
  const paraObjeto = (a: string): string => (a.startsWith('residuo-') || a === 'pia' ? 'bombonas' : a.startsWith('chapa') ? 'chapa' : a === 'torneira' || a === 'suporte' ? 'bureta' : a.startsWith('funil') ? 'funil' : /^frasco-\d/.test(a) ? 'frascos' : a.startsWith('aliquota') ? 'aliquota-0' : a.startsWith('balanca') ? 'balanca' : a);
  const cenaNome = (id: string) => (id === 'bombonas' ? 'residuo-orgânico não halogenado' : id === 'frascos' ? 'frasco-1' : id);
  const objetoSel = $derived(sel ? (OBJETOS.find((o) => o.id === paraObjeto(sel)) ?? null) : null);
  const MARGEM: Record<string, number> = { chapa: 2.4, bureta: 1.6, 'frasco-1': 4, funil: 1.7, 'funil-torneira': 5, 'aliquota-0': 3.4, balanca: 2, 'res-aquosa': 3.4, 'res-organica': 3.4, 'residuo-orgânico não halogenado': 2.4 };
  const ROT_ETAPA: Record<string, string[]> = { agua: ['bureta'], ester: ['bureta'], funil: ['funil'], titular: ['camadas'], pesar: ['balanca', 'camadas'] };
  const ROT_OBJ: Record<string, string> = { bureta: 'bureta', funil: 'funil', balanca: 'balanca', frascos: 'frascos' };
  $effect(() => cena?.mostrarRotulos(rotulosDaVez(b, objetoSel?.id, ROT_ETAPA, ROT_OBJ)));

  // ---------- demonstração narrada ----------
  const DEMO: Record<string, { legenda: string; cam: string }> = {
    fichas: { cam: 'frasco-ester', legenda: 'Acetato de etila pega fogo fácil: capela, frascos tampados e nenhuma chama.' },
    prever: { cam: 'frascos', legenda: 'O ácido acético conversa com os dois líquidos. Palpite: vai caber mais acetato na água.' },
    agua: { cam: 'chapa', legenda: 'Acetato na água até a turvação que não some. Com ácido, coube cada vez mais.' },
    ester: { cam: 'chapa', legenda: 'Agora água no acetato. Os seis pontos desenham o domo: dentro dele, duas camadas.' },
    funil: { cam: 'funil', legenda: 'Uma mistura de dentro do domo. Aliviar, agitar, esperar e escoar só a camada de baixo.' },
    titular: { cam: 'aliquota-0', legenda: 'O NaOH diz quanto ácido ficou em cada camada.' },
    amarrar: { cam: 'funil', legenda: 'As duas composições são as pontas da linha. A mistura cai em cima dela.' },
    pesar: { cam: 'balanca', legenda: 'O braço oposto prevê a massa de cada camada, e a balança concorda.' },
    residuos: { cam: 'bombonas', legenda: 'Orgânica nos orgânicos sem cloro. A aquosa tem acetato: também não vai à pia.' },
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
    try { await fn(); } finally { ocupado = false; if (b.modo === 'livre') painel = 'triangulo'; painelDaEtapa(); }
  }
  async function frasco(i: number) {
    const de = noFrasco;
    if (ocupado || !b.escolher(i) || de === i) return;
    ocupado = true; // o painel fica: só o frasco troca de lugar
    try { await cena?.trocarFrasco(de, i); } finally { ocupado = false; }
  }
  async function aliviar() { if (!ocupado && b.aliviar()) await mover('funil', () => cena?.inverter(false)); }
  async function agitar() { if (!ocupado && b.agitarFunil()) await mover('funil', () => cena?.inverter(true)); }
  async function titular() { if (!ocupado && b.titular()) { await mover('frasco', () => cena?.titularAliquotas()); jan.verVisao('geral'); } }
  async function pesar() { if (!ocupado && b.pesar()) await mover('balanca', () => cena?.pesar([MIST.aq.g, MIST.org.g])); }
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
        <button type="button" class="mini" aria-pressed={painel === 'triangulo'} onclick={() => alternar('triangulo')}>Triângulo</button>
        <button type="button" class="mini" aria-pressed={painel === 'lupa'} onclick={() => alternar('lupa')}>Lupa</button>
      </div>
    </div>

    {#if b.mensagem && !ocupado}<p class={`msg ${b.mensagem.tipo}`} class:ao-lado={painel !== null} role="status">{b.mensagem.texto}</p>{/if}

    {#if objetoSel && b.modo !== 'demonstracao'}
      {@const id = objetoSel.id}
      <JanelaDoObjeto {jan} objeto={objetoSel}>
        {#if ficha[id] !== undefined}
          <p class="legenda"><a href={links[ficha[id]].url} target="_blank" rel="noopener">{links[ficha[id]].nome}: ficha GHS{links[ficha[id]].url.includes('pubchem') ? ' no PubChem' : ''}</a>. {links[ficha[id]].frases}.</p>
        {/if}
        <div class="botoes">
          {#if ficha[id] !== undefined && !b.fichasLidas}
            <button type="button" class="botao botao-principal" onclick={() => { b.lerFichas(); void jan.escolher(id); }}>Li as fichas e vou usar EPI</button>
          {:else if id === 'chapa'}
            <button type="button" class="botao botao-principal" onclick={() => b.agitar()}>{b.agitando ? 'Desligar' : 'Ligar'} a agitação</button>
          {:else if id === 'bureta'}
            <p class="mono">{fmt(b.V, 1)} mL de {b.frasco.ramo === 'aq' ? 'acetato' : 'água'}</p>
            <button type="button" class="botao botao-principal" onclick={() => { jan.limpar(); painel = 'triangulo'; jan.verVisao('frasco'); }}>Titular</button>
          {:else if id === 'frascos'}
            <button type="button" class="botao botao-principal" disabled={b.feitos === 6} onclick={() => { jan.limpar(); painel = 'triangulo'; jan.verVisao('frasco'); }}>{b.feitos === 6 ? 'Todos medidos' : 'Escolher e titular'}</button>
          {:else if id === 'funil'}
            {#if !b.carregado}<button type="button" class="botao botao-principal" onclick={() => { if (b.carregar()) { jan.limpar(); painel = 'triangulo'; jan.verVisao('funil'); } }}>Pôr a mistura</button>
            {:else if !b.agitado}<button type="button" class="botao botao-principal" disabled={ocupado || b.aliviado} onclick={aliviar}>Aliviar</button><button type="button" class="botao botao-secundario" disabled={ocupado} onclick={agitar}>Agitar</button>
            {:else}<button type="button" class="botao botao-principal" disabled={b.separado} onclick={() => { if (b.rolha) b.alternarRolha(); else { jan.limpar(); painel = 'triangulo'; jan.verVisao('funil'); } }}>{b.separado ? 'Separado' : b.rolha ? 'Tirar a rolha' : 'Escoar'}</button>{/if}
          {:else if id === 'aliquota-0'}
            <button type="button" class="botao botao-principal" disabled={ocupado || !b.separado || b.titulado} onclick={titular}>{b.titulado ? 'Tituladas' : 'Titular com NaOH'}</button>
          {:else if id === 'balanca'}
            <button type="button" class="botao botao-principal" disabled={ocupado || !b.amarrada || b.pesado} onclick={pesar}>{b.pesado ? 'Pesadas' : 'Pesar as camadas'}</button>
          {:else if ITEM[id]}
            {#if id === 'res-organica' ? estado.resOrganica : estado.resAquosa}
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
      {#if painel === 'triangulo'}<ControlesTern {b} aoFrasco={frasco} aoAliviar={aliviar} aoAgitar={agitar} aoTitular={titular} aoPesar={pesar} />{:else}<LupaTern {b} />{/if}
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
  <p class="legenda">Peças genéricas, sem marca, em escala aproximada. Os líquidos reais são incolores: o azul e o amarelo do funil só separam as camadas. Arraste a torneira para abrir, o funil para cima para aliviar e para os lados para agitar.</p>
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
