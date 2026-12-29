<script lang="ts">
  // ============================================================
  // Bancada3DFischer.svelte — a bancada 3D da esterificação de Fischer (acetato de isoamila).
  // Liga o MOTOR (src/lab/motor/acetato-de-isoamila.svelte.ts) à CENA (src/lab/cena/cenaFischer.ts).
  // Gestos centrais: escolher o excesso, esperar a curva parar, aliviar o funil e trocar o frasco a 134 °C.
  // ============================================================
  import { onMount, untrack } from 'svelte';
  import dados from '../../../data/lab/acetato-de-isoamila.json';
  import { criarCenaFischer, type CenaFischer, type EstadoCena } from '../../../lab/cena/cenaFischer';
  import { DESTINOS, REC, type BancadaFischer, type Residuo } from '../../../lab/motor/acetato-de-isoamila.svelte';
  import { fmt } from '../../../lab/formato';
  import { JanelaAcoes, rotulosDaVez } from '../../../lab/tela/janelaAcoes.svelte';
  import { Demonstracao } from '../../../lab/tela/demonstracao';
  import ControlesFis, { type Acoes } from './ControlesFis.svelte';
  import LupaFis from './LupaFis.svelte';
  import JanelaDoObjeto from './JanelaDoObjeto.svelte';
  import ReprodutorDemonstracao from './ReprodutorDemonstracao.svelte';
  import './bancada3d.css';

  let { b, aoQuadro }: { b: BancadaFischer; aoQuadro: (alvo: string) => void } = $props();

  const links = dados.reagentes_seguranca.lista;
  const ficha: Record<string, number> = { 'frasco-alcool': 0, 'frasco-acido': 1, 'frasco-h2so4': 2 };

  let palco: HTMLDivElement;
  let cena = $state<CenaFischer | null>(null);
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
      cena = criarCenaFischer(palco);
    } catch {
      erro = 'Este aparelho não conseguiu abrir o 3D (WebGL). O roteiro, os quadros e a discussão continuam abaixo.';
      return;
    }
    const c = cena;
    c.aoTocar((a) => { if (!ocupado) void jan.escolher(a); });
    c.anticolisaoRotulos([]);
    const vale = () => !ocupado && b.modo !== 'demonstracao';
    c.aoMedir((v) => { if (vale()) { painel = 'etapa'; b.medir(v); } });
    c.aoTorneira((v) => { if (vale()) b.girarFunil(v); });
    c.aoAliviar(() => { if (vale()) void ac.aliviar(); });
    c.aoSacudir(() => { if (vale()) void ac.agitar(); });
    c.aoTrocar(() => { if (vale()) void ac.trocar(); });
    c.aoTempo((dt) => { if (!ocupado) b.passar(dt); });
    c.aoSoltarResiduo((item, destino) => b.descartar(ITEM[item], destino));
    return () => c.destruir();
  });

  // ---------- motor → cena ----------
  const ITEM: Record<string, Residuo> = { 'res-aguas': 'aguas', 'res-cabeca': 'cabeca', 'res-sal': 'sal' };
  const sobra = (r: Residuo) => b.pesado && !ocupado && !b.fora.includes(r);
  const estado = $derived<EstadoCena>({
    acido_mL: b.acido_mL, proveta: !b.junto, pedras: b.pedras, aberto: !(b.manta || b.t > 0 || (b.h2so4 && b.pedras)), agua: b.agua, manta: b.manta, seco: b.seco, semAgua: b.manta && !b.agua, destila: b.destilando && b.v > 0,
    balao_mL: b.seco ? b.resta : b.junto && b.lavagens === 0 && !b.cheio ? (REC.alcool_mL + b.acido_mL + (b.h2so4 ? REC.h2so4_mL : 0)) * b.retido : 0,
    T: b.destilando ? b.T : null, t: b.junto && b.t > 0 && !b.lavagens && !b.cheio ? b.t : null,
    funil: { Vaq: b.Vaq, Vorg: b.lavado ? 0 : b.refluxado && (b.cheio || b.lavagens > 0) ? b.Vorg : 0, rolha: b.rolha, abertura: b.tornFunil }, bq: b.escoado,
    secagem: { visivel: b.lavado && !b.pesado, mL: b.seco ? 0 : b.bruto.total, sal: b.sulfato, k: b.secagem },
    cabeca: b.troca ?? b.v, ester: b.troca === null ? 0 : b.v - b.troca, trocado: b.troca !== null, colheita: true, resAguas: sobra('aguas'), resCabeca: sobra('cabeca'), resSal: sobra('sal'),
    niveisBombonas: { organicos: b.fora.includes('cabeca') ? 0.24 : 0.14, aquosos: b.fora.includes('aguas') ? 0.24 : 0.14, solidos: b.fora.includes('sal') ? 0.2 : 0.12 },
  });
  $effect(() => cena?.aplicar(estado));
  $effect(() => cena?.definirArrastaveis(Object.keys(ITEM).filter((r) => sobra(ITEM[r]))));

  let geracaoVista = 0;
  $effect(() => {
    if (b.geracao === geracaoVista) return;
    geracaoVista = b.geracao;
    painel = null;
    jan.limpar();
  });
  // o painel acompanha a etapa e sai da frente durante os movimentos
  const PAINEL: Record<string, Painel> = { prever: 'etapa', montar: 'etapa', refluxo: 'etapa', lavar: 'etapa', secar: 'etapa', destilar: 'etapa', pesar: 'etapa', residuos: 'etapa' };
  const painelDaEtapa = () => (painel = b.concluido ? 'etapa' : b.modo === 'livre' ? painel : (PAINEL[b.atual.id] ?? null));
  // cada etapa tem o seu lugar na bancada
  const VISAO: Record<string, string> = { prever: 'medir', montar: 'refluxo', refluxo: 'refluxo', lavar: 'funil', secar: 'secar', destilar: 'destilar', pesar: 'balanca', residuos: 'fim' };
  $effect(() => { const id = b.atual.id; if (!ocupado) untrack(() => { painelDaEtapa(); if (b.modo !== 'demonstracao' && !b.concluido && VISAO[id]) { jan.limpar(); jan.verVisao(VISAO[id]); } }); });

  // ---------- tutorial: objeto da vez ----------
  const proximo = $derived.by((): string | null => {
    if (b.concluido || ocupado) return null;
    switch (b.atual.id) {
      case 'fichas': return 'frasco-alcool';
      case 'prever': return 'proveta';
      case 'montar': return !b.h2so4 ? 'frasco-h2so4' : !b.pedras ? 'pedras' : 'condensador';
      case 'refluxo': return 'manta';
      case 'lavar': return b.cheio && !b.rolha ? 'funil-torneira' : 'funil';
      case 'secar': return b.sulfato ? null : 'secagem';
      case 'destilar': return !b.manta ? 'manta' : b.troca === null && b.T >= 133.5 ? 'frasco-ester' : null;
      case 'pesar': return 'balanca';
      case 'residuos': return Object.keys(ITEM).find((r) => sobra(ITEM[r])) ?? null;
      default: return null;
    }
  });
  const guiado = $derived(b.modo === 'tutorial' || b.modo === 'demonstracao' || b.ajudaVisivel);
  $effect(() => cena?.destacar(guiado && proximo ? proximo : null));
  const dica = $derived.by((): string => {
    if (ocupado) return 'Acompanhe na bancada.';
    const id = b.atual.id;
    switch (id) {
      case 'fichas': return 'Toque no álcool isoamílico e confirme a leitura das fichas.';
      case 'prever': return 'Arraste o nível da proveta e dê o seu palpite.';
      case 'montar': return !b.h2so4 ? 'O catalisador primeiro, devagar.' : !b.pedras ? 'Agora as pedras, com tudo ainda frio.' : 'Abra a água do condensador.';
      case 'refluxo': return !b.manta ? 'Tudo pronto. Ligue a manta.' : b.t < 45 ? 'O éster cresce cada vez mais devagar. Espere a curva deitar.' : 'Parou de subir. Desligue.';
      case 'lavar': return !b.cheio ? (b.lavagens ? 'Agora, o bicarbonato.' : 'Leve a mistura ao funil, com água fria.') : !b.aliviado ? 'Erga o funil: inverte e solta o gás.' : !b.agitado ? 'Agite: sacuda para os lados.' : b.rolha ? 'Tire a rolha.' : b.Vaq > 8 ? 'Abra a torneira. O éster fica em cima.' : 'Devagar… feche na linha.';
      case 'secar': return b.sulfato ? 'O turvo está sumindo.' : 'Está turvo: ainda há água. Ponha o sulfato.';
      case 'destilar': return !b.manta ? 'A montagem agora é outra. Ligue a manta.' : b.troca !== null ? 'Sai éster. Pare antes de o balão secar.' : b.T >= 133.5 ? '134 °C! Troque o frasco.' : 'Sai álcool. Olhe o termômetro.';
      case 'pesar': return 'Quanto éster você tem?';
      default: return 'Três sobras, três destinos. Arraste cada uma.';
    }
  });

  // ---------- objetos ----------
  const OBJETOS = [
    { id: 'frasco-alcool', nome: 'Álcool isoamílico', sobre: '3-metilbutan-1-ol, 15 mL. É ele que acaba primeiro.' },
    { id: 'frasco-acido', nome: 'Ácido acético', sobre: 'Glacial, em excesso.' },
    { id: 'frasco-h2so4', nome: 'H₂SO₄', sobre: '4 mL, catalisador. Não se gasta.' },
    { id: 'frasco-bicarbonato', nome: 'Bicarbonato', sobre: 'NaHCO₃ a 5%. Tira o ácido e poupa o éster.' },
    { id: 'frasco-sulfato', nome: 'Sulfato de magnésio', sobre: 'Anidro: prende a água.' },
    { id: 'proveta', nome: 'Proveta', sobre: 'Ácido acético. Arraste o nível.' },
    { id: 'pedras', nome: 'Pedras de ebulição', sobre: 'Porosas: as bolhas nascem nelas.' },
    { id: 'manta', nome: 'Manta aquecedora', sobre: 'Aquece sem chama. Os líquidos são inflamáveis.' },
    { id: 'condensador', nome: 'Condensador', sobre: 'A água entra por baixo e enche a camisa.' },
    { id: 'funil', nome: 'Funil de separação', sobre: '125 mL. Erga para aliviar, sacuda para agitar.' },
    { id: 'secagem', nome: 'Frasco de secagem', sobre: 'Éster lavado, ainda turvo de água.' },
    { id: 'frasco-ester', nome: 'Frasco do éster', sobre: 'Vai para baixo do condensador a 134 °C.' },
    { id: 'balanca', nome: 'Balança', sobre: 'Desconta a massa do frasco.' },
    { id: 'res-aguas', nome: 'Águas de lavagem', sobre: 'Água, ácido e sais.' },
    { id: 'res-cabeca', nome: 'Primeira fração', sobre: 'Álcool com éster.' },
    { id: 'res-sal', nome: 'Sulfato usado', sobre: 'Sólido molhado de éster.' },
    { id: 'bombonas', nome: 'Bombonas', sobre: 'Orgânicos sem cloro, aquosos e sólidos.' },
  ];
  const QUADROS = dados.quadros.itens.map((q) => ({ id: q.alvo, nome: `Quadro: ${q.titulo}` }));
  const paraObjeto = (a: string): string => (a.startsWith('residuo-') || a === 'pia' ? 'bombonas' : a.startsWith('condensador') || a === 'cabeca' ? 'condensador' : a === 'balao' ? 'manta' : a.startsWith('funil') || a === 'bequer-aguas' ? 'funil' : a === 'frasco-cabeca' ? 'frasco-ester' : a.startsWith('balanca') ? 'balanca' : a);
  const cenaNome = (id: string) => (id === 'bombonas' ? 'residuo-orgânico não halogenado' : id === 'condensador' && b.seco ? 'condensador-2' : id);
  const objetoSel = $derived(sel ? (OBJETOS.find((o) => o.id === paraObjeto(sel)) ?? null) : null);
  const MARGEM: Record<string, number> = { proveta: 2, pedras: 4, manta: 2.2, condensador: 1.6, 'condensador-2': 1.8, funil: 1.7, 'funil-torneira': 5, secagem: 3, 'frasco-ester': 2.6, balanca: 2, 'res-aguas': 3.4, 'res-cabeca': 3.4, 'res-sal': 3.4, 'residuo-orgânico não halogenado': 2.4 };
  const ROT_ETAPA: Record<string, string[]> = { prever: ['proveta'], refluxo: ['tempo'], lavar: ['funil'], destilar: ['termometro', 'coleta'], pesar: ['balanca'] };
  const ROT_OBJ: Record<string, string> = { proveta: 'proveta', funil: 'funil', balanca: 'balanca', 'frasco-ester': 'coleta', condensador: 'termometro' };
  $effect(() => cena?.mostrarRotulos(rotulosDaVez(b, objetoSel?.id, ROT_ETAPA, ROT_OBJ)));

  // ---------- demonstração narrada ----------
  const DEMO: Record<string, { legenda: string; cam: string }> = {
    fichas: { cam: 'frasco-alcool', legenda: 'Dois líquidos inflamáveis e um ácido que queima: capela, luvas e nenhuma chama.' },
    prever: { cam: 'proveta', legenda: 'Dois e meio de ácido para um de álcool. O excesso empurra o álcool a reagir.' },
    montar: { cam: 'condensador', legenda: 'Ácido sulfúrico devagar, pedras de ebulição e água fria entrando por baixo.' },
    refluxo: { cam: 'condensador', legenda: 'Uma hora fervendo sem perder nada. A curva para em 88%: ida e volta empataram.' },
    lavar: { cam: 'funil', legenda: 'Água, depois bicarbonato. O CO₂ sai antes de agitar, e o éster fica em cima.' },
    secar: { cam: 'secagem', legenda: 'O sulfato prende a água, e o turvo some.' },
    destilar: { cam: 'condensador', legenda: 'Primeiro o álcool. A 134 °C, frasco novo: agora é éster.' },
    pesar: { cam: 'balanca', legenda: 'Menos que o teto do equilíbrio: cada etapa deixou um pouco para trás.' },
    residuos: { cam: 'bombonas', legenda: 'Águas nos aquosos, primeira fração nos orgânicos, sulfato nos sólidos.' },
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
    async juntar() { if (!ocupado) await ir(b.juntar(), 'refluxo', () => cena?.juntar()); },
    async h2so4() { if (!ocupado) await ir(b.porH2so4(), 'refluxo', () => cena?.porH2so4()); },
    async pedras() { if (!ocupado) await ir(b.porPedras(), 'refluxo', () => cena?.porPedras()); },
    agua() { if (!ocupado) b.abrirAgua(); },
    manta() { if (!ocupado && b.ligarManta() && b.manta) { jan.limpar(); jan.verVisao(b.seco ? 'destilar' : 'refluxo'); } },
    async verter() { const q = b.lavagens === 0 ? 'agua' : 'bicarbonato'; if (!ocupado) await ir(b.verter(), 'funil', () => cena?.verter(q)); },
    async aliviar() { if (!ocupado) await ir(b.aliviar(), 'funil', () => cena?.inverter(false)); },
    async agitar() { if (!ocupado) await ir(b.agitar(), 'funil', () => cena?.inverter(true)); },
    async sulfato() { if (!ocupado) await ir(b.secar(), 'secar', () => cena?.porSulfato()); },
    // a destilação não para: a troca acontece com o painel aberto
    async trocar() { if (ocupado || !b.trocarFrasco()) return; ocupado = true; try { await cena?.trocarFrasco(); } finally { ocupado = false; } },
    parar() { if (!ocupado) b.pararDestilacao(); },
    async pesar() { if (!ocupado) await ir(b.pesar(), 'balanca', () => cena?.pesar(b.produto.massa)); },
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
        {#if ficha[id] !== undefined}
          <p class="legenda"><a href={links[ficha[id]].url} target="_blank" rel="noopener">{links[ficha[id]].nome}: ficha GHS{links[ficha[id]].url.includes('pubchem') ? ' no PubChem' : ''}</a>. {links[ficha[id]].frases}.</p>
        {/if}
        <div class="botoes">
          {#if ficha[id] !== undefined && !b.fichasLidas}
            <button type="button" class="botao botao-principal" onclick={() => { b.lerFichas(); jan.limpar(); }}>Li as fichas e vou usar EPI</button>
          {:else if id === 'proveta'}
            <button type="button" class="botao botao-principal" disabled={b.junto} onclick={() => { jan.limpar(); painel = 'etapa'; jan.verVisao('medir'); }}>{b.junto ? 'No balão' : 'Medir o ácido'}</button>
          {:else if id === 'frasco-h2so4'}
            <button type="button" class="botao botao-principal" disabled={ocupado || b.h2so4} onclick={ac.h2so4}>{b.h2so4 ? 'No balão' : 'Juntar 4 mL'}</button>
          {:else if id === 'pedras'}
            <button type="button" class="botao botao-principal" disabled={ocupado || b.pedras} onclick={ac.pedras}>{b.pedras ? 'No balão' : 'Pôr no balão'}</button>
          {:else if id === 'condensador'}
            <button type="button" class="botao botao-principal" disabled={ocupado} onclick={ac.agua}>{b.agua ? 'Fechar a água' : 'Abrir a água'}</button>
          {:else if id === 'manta'}
            <button type="button" class="botao botao-principal" disabled={ocupado || b.parado} onclick={() => { ac.manta(); if (b.manta) { jan.limpar(); painel = 'etapa'; jan.verVisao(b.seco ? 'destilar' : 'refluxo'); } }}>{b.manta ? 'Desligar' : 'Ligar'}</button>
          {:else if id === 'funil' || id === 'frasco-bicarbonato'}
            {#if !b.cheio}<button type="button" class="botao botao-principal" disabled={ocupado || !b.refluxado || b.lavado} onclick={ac.verter}>{b.lavado ? 'Lavado' : b.lavagens ? 'Lavar com bicarbonato' : 'Lavar com água'}</button>
            {:else if !b.agitado}<button type="button" class="botao botao-principal" disabled={ocupado || b.aliviado} onclick={ac.aliviar}>Aliviar</button><button type="button" class="botao botao-secundario" disabled={ocupado} onclick={ac.agitar}>Agitar</button>
            {:else}<button type="button" class="botao botao-principal" onclick={() => { if (b.rolha) b.tirarRolha(); else { jan.limpar(); painel = 'etapa'; jan.verVisao('funil'); } }}>{b.rolha ? 'Tirar a rolha' : 'Escoar'}</button>{/if}
          {:else if id === 'secagem' || id === 'frasco-sulfato'}
            <button type="button" class="botao botao-principal" disabled={ocupado || !b.lavado || b.sulfato} onclick={ac.sulfato}>{b.sulfato ? 'Já está no frasco' : 'Pôr o sulfato'}</button>
          {:else if id === 'frasco-ester'}
            <button type="button" class="botao botao-principal" disabled={ocupado || !b.manta || b.troca !== null} onclick={ac.trocar}>{b.troca !== null ? 'No lugar' : 'Trocar o frasco'}</button>
          {:else if id === 'balanca'}
            <button type="button" class="botao botao-principal" disabled={ocupado || !b.parado || b.pesado} onclick={ac.pesar}>{b.pesado ? 'Pesado' : 'Pesar o éster'}</button>
          {:else if ITEM[id]}
            {#if sobra(ITEM[id])}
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
      {#if painel === 'etapa'}<ControlesFis {b} {ac} />{:else}<LupaFis />{/if}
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
  <p class="legenda">Peças genéricas, sem marca, em escala aproximada; a hora de refluxo passa em 12 s. O amarelo e o azul só separam as camadas. Arraste o nível da proveta, o funil para cima para aliviar e para os lados para agitar, e o frasco do éster para trocar.</p>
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
