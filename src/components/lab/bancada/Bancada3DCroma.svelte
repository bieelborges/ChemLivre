<script lang="ts">
  // ============================================================
  // Bancada3DCroma.svelte — a bancada 3D da cromatografia de aminoácidos em papel.
  // Liga o MOTOR (src/lab/motor/cromatografia-aminoacidos.svelte.ts) à CENA (src/lab/cena/cenaCroma.ts).
  // Gestos centrais: enrolar a folha com um vão, tirá-la na hora e subir a régua pelas manchas.
  // ============================================================
  import { onMount, untrack } from 'svelte';
  import dados from '../../../data/lab/cromatografia-aminoacidos.json';
  import { criarCenaCroma, type CenaCroma, type EstadoCena } from '../../../lab/cena/cenaCroma';
  import { DESTINOS, SIM, type BancadaCroma } from '../../../lab/motor/cromatografia-aminoacidos.svelte';
  import { fmt } from '../../../lab/formato';
  import { JanelaAcoes, rotulosDaVez } from '../../../lab/tela/janelaAcoes.svelte';
  import { Demonstracao } from '../../../lab/tela/demonstracao';
  import FolhaCroma from './FolhaCroma.svelte';
  import MontagemCroma from './MontagemCroma.svelte';
  import LupaCroma from './LupaCroma.svelte';
  import JanelaDoObjeto from './JanelaDoObjeto.svelte';
  import ReprodutorDemonstracao from './ReprodutorDemonstracao.svelte';
  import './bancada3d.css';

  let { b, aoQuadro }: { b: BancadaCroma; aoQuadro: (alvo: string) => void } = $props();

  const links = dados.reagentes_seguranca.lista;
  const ficha: Record<string, number> = { 'frasco-eluente': 0, borrifador: 2 };

  let palco: HTMLDivElement;
  let cena = $state<CenaCroma | null>(null);
  const jan = new JanelaAcoes({
    cena: () => cena,
    palco: () => palco,
    nomeNaCena: (a) => cenaNome(paraObjeto(a)),
    margem: (nome) => MARGEM[nome] ?? 3,
    aoQuadro: (a) => aoQuadro(a),
    semJanela: () => b.modo === 'demonstracao',
  });
  const sel = $derived(jan.sel);
  type Painel = 'folha' | 'montagem' | 'lupa';
  let erro = $state('');
  let painel = $state<Painel | null>(null);
  let ocupado = $state(false);
  let rep: { parar: (reiniciar?: boolean) => void } | undefined = $state();

  onMount(() => {
    try {
      cena = criarCenaCroma(palco);
    } catch {
      erro = 'Este aparelho não conseguiu abrir o 3D (WebGL). O roteiro, os quadros e a discussão continuam abaixo.';
      return;
    }
    const c = cena;
    c.aoTocar((a) => { if (!ocupado) void jan.escolher(a); });
    c.anticolisaoRotulos([]);
    const vale = () => !ocupado && b.modo !== 'demonstracao';
    c.aoFechar((v) => { if (vale()) { painel = 'montagem'; b.fechar(v); } });
    c.aoPor(() => { if (vale()) void porFolha(); });
    c.aoTirar(() => { if (vale()) void tirar(); });
    c.aoRegua((y) => { if (vale()) { painel = 'folha'; b.mover(Math.round(y * 10) / 10); } });
    c.aoTempo((dt) => { if (!ocupado) b.passar(dt); });
    c.aoSoltarResiduo((item, destino) => b.descartar(ITEM[item], destino));
    return () => c.destruir();
  });

  // ---------- motor → cena ----------
  const ITEM: Record<string, 'eluente' | 'folha'> = { 'res-eluente': 'eluente', 'res-folha': 'folha' };
  const estado = $derived<EstadoCena>({
    lugar: b.acertou ? 'fora' : b.naCuba ? 'cuba' : b.tirada ? 'apoio' : 'mesa', fecho: b.tirada ? 0 : b.fecho, grampo: b.grampo, nivel: b.acertou ? 0 : b.nivel, luvas: b.luvas, quente: b.aquecendo,
    riscado: b.riscado, gotas: b.gotas, marcas: b.marcas, f: b.frente, toca: b.toca, molhada: b.frente > 0 && !b.seca, marcada: b.tirada, digital: b.digital ? b.cor : 0, regua: b.cor >= 1 && !b.acertou ? b.regua : null,
    resEluente: b.acertou && !b.fora.includes('eluente'), resFolha: b.acertou && !b.fora.includes('folha'),
    rot: b.naCuba ? `<b>${fmt(b.t, 0)} min</b> · ${fmt(b.frente, 1)} cm` : '',
    niveisBombonas: { organicos: b.fora.includes('eluente') ? 0.25 : 0.14, solidos: b.fora.includes('folha') ? 0.2 : 0.12 },
  });
  $effect(() => cena?.aplicar(estado));
  $effect(() => cena?.definirArrastaveis([...(estado.resEluente ? ['res-eluente'] : []), ...(estado.resFolha ? ['res-folha'] : [])]));

  let geracaoVista = 0;
  $effect(() => {
    if (b.geracao === geracaoVista) return;
    geracaoVista = b.geracao;
    painel = null;
    jan.limpar();
  });
  // o painel acompanha a etapa e sai da frente durante os movimentos
  const PAINEL: Record<string, Painel> = { aplicar: 'folha', prever: 'montagem', enrolar: 'montagem', cuba: 'montagem', correr: 'lupa', medir: 'folha', identificar: 'folha', residuos: 'folha' };
  const painelDaEtapa = () => (painel = b.concluido ? 'folha' : b.modo === 'livre' ? painel : (PAINEL[b.atual.id] ?? null));
  // cada etapa tem o seu lugar na bancada
  const VISAO: Record<string, string> = { riscar: 'mesa', aplicar: 'mesa', enrolar: 'enrolar', cuba: 'cuba', correr: 'cuba', revelar: 'apoio', medir: 'apoio', residuos: 'fim' };
  $effect(() => { const id = b.atual.id; if (!ocupado) untrack(() => { painelDaEtapa(); if (b.modo !== 'demonstracao' && !b.concluido && VISAO[id]) { jan.limpar(); jan.verVisao(VISAO[id]); } }); });

  // ---------- tutorial: objeto da vez ----------
  const proximo = $derived.by((): string | null => {
    if (b.concluido || ocupado) return null;
    switch (b.atual.id) {
      case 'fichas': return b.fichasLidas ? 'luvas' : 'frasco-eluente';
      case 'riscar': case 'enrolar': return 'folha';
      case 'aplicar': return 'amostras';
      case 'cuba': return b.nivel < SIM.nivel_bom_cm[0] ? 'frasco-eluente' : 'folha';
      case 'correr': return b.frente >= 9.7 ? 'cuba' : null;
      case 'revelar': return b.aquecendo ? null : b.seca && !b.borrifada ? 'borrifador' : 'secador';
      case 'residuos': return b.fora.includes('eluente') ? 'res-folha' : 'res-eluente';
      default: return null;
    }
  });
  const guiado = $derived(b.modo === 'tutorial' || b.modo === 'demonstracao' || b.ajudaVisivel);
  $effect(() => cena?.destacar(guiado && proximo ? proximo : null));
  const dica = $derived.by((): string => {
    if (ocupado) return 'Acompanhe na bancada.';
    const id = b.atual.id;
    switch (id) {
      case 'fichas': return b.fichasLidas ? 'Calce as luvas.' : 'Toque no eluente e confirme a leitura das fichas.';
      case 'riscar': return 'Toque na folha e risque a linha de base.';
      case 'aplicar': return b.gotas.every((g) => g > 0) ? 'Secou. Dê a segunda gota.' : 'No painel, toque em cada marca.';
      case 'prever': return 'Responda no painel.';
      case 'enrolar': return 'Arraste a folha para a direita: ela se enrola. Pare antes de encostar.';
      case 'cuba': return b.nivel < SIM.nivel_bom_cm[0] ? 'Ponha eluente, abaixo da linha de base.' : 'Agora, a folha na cuba.';
      case 'correr': return b.frente >= 9.7 ? 'Chegou! Puxe a folha para cima.' : 'Espere o eluente chegar à linha.';
      case 'revelar': return b.aquecendo ? 'Aquecendo. Olhe o papel.' : !b.seca ? 'Seque a folha.' : !b.borrifada ? 'Borrife a ninidrina.' : 'Ainda em branco. Aqueça.';
      case 'medir': return 'Suba a régua pela folha, até o topo.';
      case 'identificar': return 'Qual padrão parou na altura do “?”';
      default: return b.fora.includes('eluente') ? 'E a folha? Arraste até o recipiente certo.' : 'O eluente é butanol, ácido acético e água. Para onde vai?';
    }
  });

  // ---------- objetos ----------
  const OBJETOS = [
    { id: 'luvas', nome: 'Luvas', sobre: 'O suor tem aminoácidos. Sem luva, a digital aparece no papel.' },
    { id: 'amostras', nome: 'Amostras', sobre: 'Cinco padrões a 1% e um desconhecido. Todos incolores.' },
    { id: 'folha', nome: 'Folha de papel', sobre: 'Celulose, com água presa. Pegue só pelas bordas.' },
    { id: 'frasco-eluente', nome: 'Eluente', sobre: 'n-Butanol, ácido acético e água, 40:10:50.' },
    { id: 'cuba', nome: 'Cuba', sobre: 'Tampada, para o ar ficar cheio de vapor do eluente.' },
    { id: 'borrifador', nome: 'Ninidrina', sobre: '0,2%. Reage com o nitrogênio do aminoácido.' },
    { id: 'secador', nome: 'Secador', sobre: 'Seca o eluente e, depois, dá o calor que faz a cor.' },
    { id: 'res-eluente', nome: 'Eluente usado', sobre: 'Líquido orgânico, sem cloro.' },
    { id: 'res-folha', nome: 'Folha usada', sobre: 'Papel com ninidrina.' },
    { id: 'bombonas', nome: 'Bombonas', sobre: 'Orgânicos sem cloro e sólidos.' },
  ];
  const QUADROS = dados.quadros.itens.map((q) => ({ id: q.alvo, nome: `Quadro: ${q.titulo}` }));
  const paraObjeto = (a: string): string => (a.startsWith('residuo-') || a === 'pia' ? 'bombonas' : a);
  const cenaNome = (id: string) => (id === 'bombonas' ? 'residuo-orgânico não halogenado' : id);
  const objetoSel = $derived(sel ? (OBJETOS.find((o) => o.id === paraObjeto(sel)) ?? null) : null);
  const MARGEM: Record<string, number> = { luvas: 3, amostras: 2.6, folha: 2.4, cuba: 2.4, borrifador: 3, secador: 3, 'res-eluente': 4, 'res-folha': 3, 'residuo-orgânico não halogenado': 2.4 };
  const ROT_ETAPA: Record<string, string[]> = { correr: ['cuba'] };
  const ROT_OBJ: Record<string, string> = { cuba: 'cuba' };
  $effect(() => cena?.mostrarRotulos(rotulosDaVez(b, objetoSel?.id, ROT_ETAPA, ROT_OBJ)));

  // ---------- demonstração narrada ----------
  const DEMO: Record<string, { legenda: string; cam: string }> = {
    fichas: { cam: 'luvas', legenda: 'O eluente é inflamável, e a ninidrina mancha a pele. As luvas também protegem o papel do seu suor.' },
    riscar: { cam: 'folha', legenda: 'Linha de base a lápis, a 1,5 cm. Tinta de caneta subiria junto.' },
    aplicar: { cam: 'folha', legenda: 'Cinco padrões e um desconhecido, duas gotas em cada marca. Nenhum tem cor.' },
    prever: { cam: 'folha', legenda: 'A leucina não tem carga na cadeia e prefere o butanol. Deve subir mais.' },
    enrolar: { cam: 'folha', legenda: 'Em cilindro, com um vão: bordas encostadas entortariam a frente.' },
    cuba: { cam: 'cuba', legenda: 'Eluente abaixo da linha de base. Acima dela, as amostras se dissolveriam na cuba.' },
    correr: { cam: 'folha', legenda: 'O eluente sobe, cada vez mais devagar. Na linha, a folha sai, e o papel parece vazio.' },
    revelar: { cam: 'folha', legenda: 'Ninidrina e calor. O que ninguém via fica roxo.' },
    medir: { cam: 'folha', legenda: 'Distância da mancha dividida pela do eluente: um Rf para cada uma.' },
    identificar: { cam: 'folha', legenda: 'O desconhecido parou na altura de um dos padrões. É ele.' },
    residuos: { cam: 'bombonas', legenda: 'Eluente nos orgânicos sem cloro, folha nos sólidos.' },
  };
  const demo = new Demonstracao(b, DEMO);
  const passosDemo = $derived(demo.passos());
  function cameraDemo(nome: string) {
    if (!cena) return;
    jan.limpar();
    // a folha já saiu do lugar quando a cena é só do resultado
    const n = cenaNome(nome === 'folha' && b.naCuba ? 'cuba' : nome);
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
  async function aplicar(i: number) { if (!ocupado && b.aplicar(i)) await gotas([i]); }
  async function repetir() { if (!ocupado && b.repetir()) await gotas([0, 1, 2, 3, 4, 5]); }
  /** o painel fica: o capilar se mexe ao fundo */
  async function gotas(r: number[]) { ocupado = true; try { await cena?.aplicarGotas(r); } finally { ocupado = false; } }
  function grampear() { if (!ocupado) b.grampear(); }
  async function eluir() { if (ocupado || b.naCuba || b.tirada || !b.nivelar(Math.max(b.nivel, 0.9))) return; const n = b.nivel; b.nivel = 0; await mover('cuba', async () => { await cena?.verterEluente(); b.nivelar(n); }); painel = 'montagem'; }
  async function porFolha() {
    if (ocupado || !b.porFolha()) return;
    await mover('cuba', () => cena?.porFolha(b.fecho));
    if (b.modo === 'livre') painel = 'lupa';
  }
  async function tirar() { const k = b.fecho; if (!ocupado && b.tirar()) await mover('apoio', () => cena?.tirarFolha(k)); jan.verVisao(b.tirada ? 'apoio' : 'cuba'); }
  async function borrifar() { if (!ocupado && b.borrifar()) await mover('apoio', () => cena?.borrifar()); }
  async function soprar() {
    if (ocupado) return;
    if (!b.seca) { if (b.secar()) await mover('apoio', () => cena?.secar()); return; }
    if (b.aquecer()) { jan.limpar(); painel = null; jan.verVisao('apoio'); }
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
        <button type="button" class="mini" aria-pressed={painel === 'folha'} onclick={() => alternar('folha')}>Folha</button>
        <button type="button" class="mini" aria-pressed={painel === 'montagem'} onclick={() => alternar('montagem')}>Montagem</button>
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
          {:else if id === 'luvas'}
            <button type="button" class="botao {b.luvas ? 'botao-secundario' : 'botao-principal'}" disabled={ocupado} onclick={() => b.calcar()}>{b.luvas ? 'Tirar as luvas' : 'Calçar as luvas'}</button>
          {:else if id === 'amostras'}
            <button type="button" class="botao botao-principal" disabled={ocupado || !b.riscado || b.pronta} onclick={() => { jan.limpar(); painel = 'folha'; jan.verVisao('mesa'); }}>{b.pronta ? 'Aplicadas' : 'Aplicar no papel'}</button>
          {:else if id === 'folha'}
            {#if !b.riscado}<button type="button" class="botao botao-principal" onclick={() => b.riscar()}>Riscar a linha de base</button>
            {:else if !b.grampo}<button type="button" class="botao botao-principal" disabled={!b.pronta && b.modo !== 'livre'} onclick={() => { jan.limpar(); painel = 'montagem'; jan.verVisao('enrolar'); }}>Enrolar</button>
            {:else if !b.tirada && !b.naCuba}<button type="button" class="botao botao-principal" disabled={ocupado} onclick={porFolha}>Pôr na cuba</button>
            {:else if b.naCuba}<button type="button" class="botao botao-principal" disabled={ocupado} onclick={tirar}>Tirar da cuba</button>
            {:else}<button type="button" class="botao botao-principal" onclick={() => { jan.limpar(); painel = 'folha'; }}>Ler a folha</button>{/if}
          {:else if id === 'frasco-eluente'}
            <button type="button" class="botao botao-principal" disabled={ocupado || b.nivel > 0} onclick={eluir}>{b.nivel > 0 ? 'Na cuba' : 'Verter na cuba'}</button>
          {:else if id === 'cuba'}
            <p class="mono">{fmt(b.nivel, 1)} cm de eluente{b.naCuba ? ` · ${fmt(b.t, 0)} min` : ''}</p>
            <button type="button" class="botao botao-principal" disabled={ocupado || !b.naCuba} onclick={tirar}>Tirar a folha</button>
          {:else if id === 'borrifador'}
            <button type="button" class="botao botao-principal" disabled={ocupado || b.borrifada} onclick={borrifar}>{b.borrifada ? 'Borrifada' : 'Borrifar a folha'}</button>
          {:else if id === 'secador'}
            <button type="button" class="botao botao-principal" disabled={ocupado || !b.tirada || b.cor >= 1} onclick={soprar}>{!b.seca ? 'Secar a folha' : b.aquecendo ? 'Parar' : 'Aquecer a folha'}</button>
          {:else if ITEM[id]}
            {#if id === 'res-folha' ? estado.resFolha : estado.resEluente}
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
      {#if painel === 'folha'}<FolhaCroma {b} aoAplicar={aplicar} aoRepetir={repetir} />{:else if painel === 'montagem'}<MontagemCroma {b} aoGrampear={grampear} aoVerter={eluir} aoPor={porFolha} />{:else}<LupaCroma {b} />{/if}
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
  <p class="legenda">Peças genéricas, sem marca, em escala aproximada; a corrida de 50 min passa em 10 s. Arraste a folha para o lado para enrolar, para cima para tirar da cuba. Arraste o fundo para girar a câmera.</p>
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
