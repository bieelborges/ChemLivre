<script lang="ts">
  // ============================================================
  // Bancada3DArrhenius.svelte — a bancada 3D do relógio iodeto–persulfato.
  // Liga o MOTOR (src/lab/motor/cinetica-arrhenius.svelte.ts) à CENA (src/lab/cena/cenaArrhenius.ts).
  // Gestos centrais: girar o botão do banho, verter A em B e parar o cronômetro no instante do azul.
  // ============================================================
  import { onMount } from 'svelte';
  import dados from '../../../data/lab/cinetica-arrhenius.json';
  import { criarCenaArrhenius, type CenaArrhenius, type EstadoCena } from '../../../lab/cena/cenaArrhenius';
  import { FATORES, SIM, TRATAMENTOS, type BancadaArrhenius } from '../../../lab/motor/cinetica-arrhenius.svelte';
  import { fmt } from '../../../lab/formato';
  import { PADRAO } from '../../../lab/modelos/cineticaArrhenius';
  import { JanelaAcoes, rotulosDaVez } from '../../../lab/tela/janelaAcoes.svelte';
  import { Demonstracao } from '../../../lab/tela/demonstracao';
  import GraficoArrhenius from './GraficoArrhenius.svelte';
  import LupaArrhenius from './LupaArrhenius.svelte';
  import ReceitaArrhenius from './ReceitaArrhenius.svelte';
  import TemposArrhenius from './TemposArrhenius.svelte';
  import JanelaDoObjeto from './JanelaDoObjeto.svelte';
  import ReprodutorDemonstracao from './ReprodutorDemonstracao.svelte';
  import Regua from '../../visuais/Regua.svelte';
  import './bancada3d.css';

  let { b, aoQuadro }: { b: BancadaArrhenius; aoQuadro: (alvo: string) => void } = $props();

  const reduz = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const links = dados.reagentes_seguranca.lista;
  const ficha: Record<string, number> = { 'frasco-ki': 0, 'frasco-persulfato': 1, 'frasco-tio': 2 };

  let palco: HTMLDivElement;
  let cena = $state<CenaArrhenius | null>(null);
  const jan = new JanelaAcoes({
    cena: () => cena,
    palco: () => palco,
    nomeNaCena: (a) => cenaNome(paraObjeto(a)),
    margem: (nome) => MARGEM[nome] ?? 3,
    aoQuadro: (a) => aoQuadro(a),
    semJanela: () => b.modo === 'demonstracao',
  });
  const sel = $derived(jan.sel);
  type Painel = 'receita' | 'tempos' | 'grafico' | 'lupa';
  let erro = $state('');
  let painel = $state<Painel | null>(null);
  let ocupado = $state(false);
  let rep: { parar: (reiniciar?: boolean) => void } | undefined = $state();

  onMount(() => {
    try {
      cena = criarCenaArrhenius(palco);
    } catch {
      erro = 'Este aparelho não conseguiu abrir o 3D (WebGL). O roteiro, os quadros e a discussão continuam abaixo.';
      return;
    }
    const c = cena;
    c.aoTocar((a) => { c.arrumar(); if (b.corrida) { if (['cronometro', 'bequer-b'].includes(a)) parar(); } else if (!ocupado) void jan.escolher(a); });
    c.anticolisaoRotulos([]);
    c.aoVerter(() => void verter());
    c.aoGirarT((d) => b.ajustarT(b.Tbanho + d));
    c.aoTempo((dt) => { if (!ocupado) b.aquecer(dt); });
    c.aoSoltarResiduo((_item, destino) => b.esvaziar(destino));
    return () => c.destruir();
  });

  // ---------- motor → cena ----------
  const n = $derived(b.noBanho);
  const ultima = $derived(b.corridas.at(-1) ?? null);
  const tempo = $derived(b.corrida ? Math.min(b.corrida.t, 5999) : null);
  const estado = $derived<EstadoCena>({
    a: n && !b.vertido ? SIM.V_parte_mL : 0,
    b: n ? (b.vertido ? SIM.V_total_mL : SIM.V_parte_mL + SIM.V_tio_mL) : 0,
    azul: b.azul,
    Tbanho: b.Tbanho,
    Tsol: n ? b.Tsol : null,
    relogio: tempo !== null ? fmt(tempo, 1) : b.vertido && ultima ? fmt(ultima.dt, 1) : '0,0',
    correndo: !!b.corrida && !reduz,
    residuo: b.residuo,
    tratado: b.tratado,
    rotA: n && !b.vertido ? '<b>A</b> iodeto' : '',
    rotB: n ? (b.vertido ? '<b>A + B</b>' : '<b>B</b> persulfato') : '',
    rotRes: b.residuo ? `${b.residuo} mL ${b.tratado < 1 ? 'azuis' : 'incolores'}` : '',
    niveisBombonas: { aquoso: b.recolhido ? 0.3 : 0.1, organico: 0.1 },
  });
  $effect(() => cena?.aplicar(estado));
  $effect(() => cena?.definirArrastaveis(b.residuo && b.tratado > 0 ? ['bequer-residuo'] : []));

  let geracaoVista = 0;
  $effect(() => {
    if (b.geracao === geracaoVista) return;
    geracaoVista = b.geracao;
    painel = null;
    cena?.arrumar();
    jan.limpar();
  });
  // o painel acompanha a etapa; durante o preparo e a corrida ele sai da frente
  function painelDaEtapa(id: string) {
    if (id === 'padrao' || id === 'ordem-i' || id === 'ordem-s') painel = 'receita';
    else if (id === 'temperaturas' || id === 'reta' || id === 'eyring') painel = 'grafico';
    else if (id === 'residuos') painel = null;
  }
  $effect(() => painelDaEtapa(b.concluido ? '' : b.atual.id));
  /** falta dizer a ordem que a última corrida mostrou */
  const falta = $derived((['I', 'S'] as const).some((r) => b.ordens[r] === null && b.par(r) && !b.par(r)!.defeito));
  $effect(() => { if (falta) painel = 'tempos'; });

  // ---------- tutorial: objeto da vez ----------
  /** a corrida que a etapa pede */
  const pedido = $derived.by((): { vI: number; vS: number; T: number } | null => {
    const T0 = b.base?.T ?? SIM.T_sala_C, dobro = 2 * SIM.V_padrao_mL;
    switch (b.atual.id) {
      case 'padrao': return { vI: PADRAO.vI, vS: PADRAO.vS, T: b.Tbanho };
      case 'ordem-i': return { vI: dobro, vS: PADRAO.vS, T: T0 };
      case 'ordem-s': return { vI: PADRAO.vI, vS: dobro, T: T0 };
      case 'temperaturas': return b.proximaT === null ? null : { vI: PADRAO.vI, vS: PADRAO.vS, T: b.proximaT };
      default: return null;
    }
  });
  const receitaCerta = $derived(!!pedido && b.receita.vI === pedido.vI && b.receita.vS === pedido.vS && b.receita.enche === 'sal' && b.comTio);
  const proximo = $derived.by((): string | null => {
    if (b.concluido || ocupado) return null;
    if (b.corrida) return 'cronometro';
    if (b.atual.id === 'fichas') return 'frasco-persulfato';
    if (b.atual.id === 'residuos') return 'bequer-residuo';
    if (!pedido || falta) return null;
    if (b.faltaPrever) return 'controlador';
    if (!receitaCerta || !b.pronto) return 'frasco-ki';
    if (b.Tbanho !== pedido.T) return 'controlador';
    return b.equilibrado ? 'bequer-a' : null;
  });
  const guiado = $derived(b.modo === 'tutorial' || b.modo === 'demonstracao' || b.ajudaVisivel);
  $effect(() => cena?.destacar(guiado && proximo ? proximo : null));
  const dica = $derived.by((): string => {
    if (b.corrida) return b.azul ? 'Azul! Pare agora.' : 'Olhe o béquer. Pare o cronômetro quando ele ficar azul.';
    if (ocupado) return 'Acompanhe na bancada.';
    switch (proximo) {
      case 'frasco-persulfato': return 'Toque no persulfato e confirme a leitura das fichas.';
      case 'frasco-ki':
        if (receitaCerta) return painel === 'receita' ? 'A receita está certa: ponha nos béqueres.' : 'Toque no iodeto e ponha a mistura nos béqueres.';
        return b.atual.id === 'ordem-i' ? 'Na receita, leve o KI a 10 mL.' : b.atual.id === 'ordem-s' ? 'Na receita, volte o KI a 5 mL e leve o persulfato a 10.' : 'Na receita, use 5 mL de cada reagente, completando com sal.';
      case 'controlador': return b.faltaPrever ? 'Toque no controlador e faça a previsão.' : `Gire o botão do banho até ${pedido!.T} °C.`;
      case 'bequer-a': return 'Temperaturas iguais. Arraste o béquer A sobre o B.';
      case 'bequer-residuo': return b.tratado < 1 ? 'Toque no béquer de resíduo e goteje tiossulfato.' : 'Arraste o béquer de resíduo até a bombona de aquosos.';
      default:
        if (falta) return 'Compare as barras e diga a ordem.';
        if (b.atual.id === 'reta') return 'Leve as duas pontas da reta até os pontos.';
        if (b.atual.id === 'eyring') return 'Diga o sinal da entropia de ativação.';
        return 'Espere: a solução ainda está chegando à temperatura do banho.';
    }
  });

  // ---------- objetos ----------
  const OBJETOS = [
    { id: 'frasco-ki', nome: 'Iodeto de potássio', sobre: 'Vai no béquer A. Com KCl, soma sempre 10 mL.' },
    { id: 'frasco-sais', nome: 'Sais inertes', sobre: 'KCl e K₂SO₄. Não reagem: só mantêm a força iônica.' },
    { id: 'frasco-persulfato', nome: 'Persulfato de potássio', sobre: 'Vai no béquer B. É ele que oxida o iodeto.' },
    { id: 'frasco-tio', nome: 'Tiossulfato', sobre: 'Dose pequena e sempre igual, no béquer B: é a medida do relógio.' },
    { id: 'frasco-amido', nome: 'Amido', sobre: 'Fica azul com o iodo que sobra.' },
    { id: 'controlador', nome: 'Controlador do banho', sobre: 'O número laranja é o que você marcou; o de baixo, a solução.' },
    { id: 'banho', nome: 'Banho', sobre: 'Água agitada, com a mesma temperatura em toda a cuba.' },
    { id: 'bequer-a', nome: 'Béquer A', sobre: 'Iodeto e sal.' },
    { id: 'bequer-b', nome: 'Béquer B', sobre: 'Persulfato, sal, tiossulfato e amido.' },
    { id: 'cronometro', nome: 'Cronômetro', sobre: 'Dispara quando A toca B. Você o para no azul.' },
    { id: 'bequer-residuo', nome: 'Béquer de resíduo', sobre: 'Junta as misturas azuis até o fim.' },
    { id: 'bombonas', nome: 'Bombonas', sobre: 'Aquosos; orgânicos não halogenados.' },
    { id: 'pia', nome: 'Pia', sobre: 'Nada daqui vai para ela.' },
  ];
  const QUADROS = dados.quadros.itens.map((q) => ({ id: q.alvo, nome: `Quadro: ${q.titulo}` }));
  const paraObjeto = (a: string): string => (a.startsWith('residuo-') ? 'bombonas' : a);
  const cenaNome = (id: string) => (id === 'bombonas' ? 'residuo-ácidos/bases aquosos' : id);
  const objetoSel = $derived(sel ? (OBJETOS.find((o) => o.id === paraObjeto(sel)) ?? null) : null);
  const MARGEM: Record<string, number> = { banho: 1.5, controlador: 2.2, 'bequer-a': 3.4, 'bequer-b': 3.4, cronometro: 3, 'bequer-residuo': 2.6, pia: 2.2, 'residuo-ácidos/bases aquosos': 2.4 };
  const ROT_BANHO = ['bequer-a', 'bequer-b'];
  const ROT_ETAPA: Record<string, string[]> = { padrao: ROT_BANHO, 'ordem-i': ROT_BANHO, 'ordem-s': ROT_BANHO, temperaturas: ROT_BANHO, residuos: ['bequer-residuo'] };
  const ROT_OBJ: Record<string, string> = { 'bequer-a': 'bequer-a', 'bequer-b': 'bequer-b', 'bequer-residuo': 'bequer-residuo' };
  $effect(() => cena?.mostrarRotulos(rotulosDaVez(b, objetoSel?.id, ROT_ETAPA, ROT_OBJ)));

  // ---------- demonstração narrada ----------
  const DEMO: Record<string, { legenda: string; cam: string }> = {
    fichas: { cam: 'frasco-persulfato', legenda: 'Primeiro, as fichas. O persulfato sólido é oxidante e pode causar alergia: luvas e nada de poeira.' },
    preparar: { cam: 'banho', legenda: 'Iodeto no béquer A. Persulfato, tiossulfato e amido no B. Os dois esperam no mesmo banho, a 22 °C.' },
    padrao: { cam: 'bequer-b', legenda: 'A em B, e o relógio dispara. Fica incolor até o tiossulfato acabar; aí o iodo sobra e o amido fica azul de repente.' },
    'ordem-i': { cam: 'cronometro', legenda: 'Com o dobro de iodeto, o tempo cai pela metade: a velocidade dobrou, e a ordem é 1.' },
    'ordem-s': { cam: 'cronometro', legenda: 'Com o dobro de persulfato, a mesma coisa. A etapa lenta junta um de cada.' },
    frio: { cam: 'controlador', legenda: 'Agora só a temperatura muda. A 15 °C, o azul demora bem mais.' },
    quente: { cam: 'controlador', legenda: '30, 37 e 45 °C, sempre esperando a solução chegar lá. Cada 10 °C quase dobra a velocidade.' },
    reta: { cam: 'banho', legenda: 'ln k contra 1/T dá uma reta. A inclinação é a energia de ativação, perto de 51 kJ/mol.' },
    eyring: { cam: 'banho', legenda: 'Com ln(k/T), a inclinação dá a entalpia, e a altura dá a entropia: negativa, porque dois ânions viram um só.' },
    tratar: { cam: 'bequer-residuo', legenda: 'O resíduo ainda tem iodo. Gotas de tiossulfato até o azul sumir.' },
    residuos: { cam: 'bombonas', legenda: 'Incolor, vai para a bombona de aquosos.' },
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
  async function preparar() {
    if (ocupado) return;
    const azul = b.vertido;
    if (!b.preparar()) return;
    ocupado = true;
    painel = null;
    jan.limpar();
    jan.verVisao('preparo');
    try { await cena?.preparar({ azul, a: SIM.V_parte_mL, b: SIM.V_parte_mL + SIM.V_tio_mL }); } finally { ocupado = false; }
    jan.verVisao('banho');
  }
  async function verter() {
    if (ocupado || b.corrida) return;
    if (!b.verter()) { cena?.arrumar(); if (b.faltaPrever) void jan.escolher('controlador'); return; }
    ocupado = true;
    painel = null;
    jan.limpar();
    jan.verVisao('banho');
    const g = b.geracao;
    try { await cena?.verter(SIM.V_parte_mL, SIM.V_parte_mL + SIM.V_tio_mL); } finally { ocupado = false; }
    const c = b.corrida as BancadaArrhenius['corrida'];
    if (!c || g !== b.geracao) return;
    // relógio acelerado: a corrida mais longa cabe em poucos segundos, e a mais rápida continua a mais curta
    const ms = Math.min(SIM.tela_max_ms, SIM.tela_base_ms + SIM.tela_por_s_ms * c.dt), fim = ms + SIM.folga_ms;
    let ini = 0;
    const passo = (t: number) => {
      if (b.corrida !== c || g !== b.geracao) return;
      ini ||= t;
      b.avancar(((t - ini) / ms) * c.dt);
      if (t - ini > fim) { b.perder(); painelDaEtapa(b.atual.id); } else requestAnimationFrame(passo);
    };
    requestAnimationFrame(passo);
  }
  function parar() {
    b.parar();
    if (falta) painel = 'tempos'; else painelDaEtapa(b.concluido ? '' : b.atual.id);
  }
  async function gotejar() {
    if (ocupado || !b.gotejar()) return;
    ocupado = true;
    try { await cena?.gotejar(); } finally { ocupado = false; }
    // a janela cresce quando surgem os destinos: refaz a posição
    if (b.tratado >= 1 && sel) void jan.escolher('bequer-residuo');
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
        <button type="button" class="mini" aria-pressed={painel === 'receita'} onclick={() => alternar('receita')}>Receita</button>
        <button type="button" class="mini" aria-pressed={painel === 'tempos'} onclick={() => alternar('tempos')}>Tempos</button>
        <button type="button" class="mini" aria-pressed={painel === 'grafico'} onclick={() => alternar('grafico')}>Gráfico</button>
        <button type="button" class="mini" aria-pressed={painel === 'lupa'} onclick={() => alternar('lupa')}>Lupa</button>
      </div>
    </div>

    {#if b.corrida && b.modo !== 'demonstracao'}<button type="button" class="botao botao-principal parar" class:ao-lado={painel !== null} onclick={parar}>{b.azul ? 'Azul! Parar agora' : 'Parar no azul'}</button>{/if}
    {#if b.mensagem}<p class={`msg ${b.mensagem.tipo}`} class:ao-lado={painel !== null} role="status">{b.mensagem.texto}</p>{/if}

    {#if objetoSel && b.modo !== 'demonstracao'}
      {@const id = objetoSel.id}
      <JanelaDoObjeto {jan} objeto={objetoSel}>
        {#if ficha[id] !== undefined}
          <p class="legenda"><a href={links[ficha[id]].url} target="_blank" rel="noopener">{links[ficha[id]].nome}: ficha GHS no PubChem</a>. {links[ficha[id]].frases}.</p>
        {/if}
        {#if id === 'controlador' && b.faltaPrever}
          <div class="prever" role="group" aria-label="Previsão">
            <p>Com 10 °C a mais, o tempo até o azul fica…</p>
            {#each FATORES as x}<button type="button" class="mini" onclick={() => b.prever(x.id)}>{x.nome}</button>{/each}
          </div>
        {/if}
        <div class="botoes">
          {#if ficha[id] !== undefined && !b.fichasLidas}
            <button type="button" class="botao botao-principal" onclick={() => { b.lerFichas(); void jan.escolher(id); }}>Li as fichas e vou usar EPI</button>
          {:else if id.startsWith('frasco-')}
            {#if !b.pronto}<button type="button" class="botao botao-principal" disabled={ocupado} onclick={preparar}>Pôr a mistura nos béqueres</button>{/if}
            <button type="button" class="botao botao-secundario" aria-pressed={painel === 'receita'} onclick={() => (painel = 'receita')}>Ver a receita</button>
          {:else if id === 'controlador' || id === 'banho'}
            <p class="mono">banho {b.Tbanho} °C{n ? ` · solução ${fmt(b.Tsol, 1)} °C` : ''}</p>
            <div class="regua"><Regua valor={b.Tbanho} min={SIM.T_min_C} max={SIM.T_max_C} passo={1} marcas={SIM.T_pedidas_C} rotulo="Temperatura do banho" falado={(v) => `${v} graus Celsius`} onmudou={(v) => b.ajustarT(v)} desativado={!!b.corrida} /></div>
          {:else if id === 'bequer-a'}
            <p class="mono">{n && !b.vertido ? `${fmt(n.mist.vI, 1)} mL de KI + ${fmt(10 - n.mist.vI, 1)} de ${n.mist.enche === 'sal' ? 'KCl' : 'água'} · ${fmt(b.Tsol, 1)} °C` : 'vazio'}</p>
            <button type="button" class="botao botao-principal" disabled={ocupado || !n || b.vertido} onclick={verter}>Verter em B e disparar</button>
          {:else if id === 'bequer-b'}
            <p class="mono">{!n ? 'vazio' : b.vertido ? `25 mL, ${b.azul ? 'azul' : 'incolor'}` : `${fmt(n.mist.vS, 1)} mL de K₂S₂O₈ + ${fmt(10 - n.mist.vS, 1)} de ${n.mist.enche === 'sal' ? 'K₂SO₄' : 'água'}${n.tio ? ' + 5 de tiossulfato' : ''}`}</p>
          {:else if id === 'cronometro'}
            <button type="button" class="botao botao-secundario" onclick={() => (painel = 'tempos')}>Ver os tempos</button>
          {:else if id === 'bequer-residuo'}
            <p class="mono">{b.residuo} mL{b.vertido ? ' + 25 no béquer B' : ''}{b.residuo && b.tratado >= 1 ? ', incolor' : ''}</p>
            {#if b.tratado < 1}<button type="button" class="botao botao-principal" disabled={ocupado} onclick={gotejar}>Gotejar tiossulfato</button>
            {:else}
              <div class="botoes" role="group" aria-label="Destino do resíduo">
                <span class="legenda">Esvaziar em:</span>
                {#each TRATAMENTOS as t}<button type="button" class="mini" onclick={() => b.esvaziar(t.id)}>{t.nome}</button>{/each}
              </div>
            {/if}
          {:else if id === 'bombonas'}
            <p class="legenda">No fim, com o resíduo já incolor, arraste o béquer até a bombona certa.</p>
          {/if}
        </div>
      </JanelaDoObjeto>
    {/if}
  </div>
  {#if painel}
    <div class="lupa-fixa">
      {#if painel === 'receita'}<ReceitaArrhenius {b} {ocupado} aoPreparar={preparar} />{:else if painel === 'tempos'}<TemposArrhenius {b} />{:else if painel === 'grafico'}<GraficoArrhenius {b} />{:else}<LupaArrhenius {b} />{/if}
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
  <p class="legenda">Peças genéricas, sem marca, em escala aproximada; o cronômetro corre acelerado. Gire o botão do banho, arraste o béquer A sobre o B e toque no cronômetro quando ficar azul. Arraste o fundo para girar a câmera.</p>
</div>

<style>
  /* largura fixa e contorno no lugar da borda: medida arredondada quebrava o texto e cortava o botão */
  .palco :global(.acoes) { width: min(22rem, calc(100% - 16px)); border-width: 0; outline: var(--borda-fina) solid var(--borda); }
  .prever { display: flex; flex-wrap: wrap; gap: var(--espaco-1); }
  .prever p { flex-basis: 100%; }
  .palco .msg.msg { top: auto; bottom: var(--espaco-3); left: var(--espaco-2); right: var(--espaco-2); transform: none; width: fit-content; max-width: 34rem; margin-inline: auto; }
  @media (min-width: 60.01rem) { .palco .msg.ao-lado { left: 20.5rem; margin-inline: 0; } }
  .parar { position: absolute; z-index: 3; left: 0; right: 0; bottom: var(--espaco-3); width: fit-content; margin-inline: auto; }
  @media (min-width: 60.01rem) { .parar.ao-lado { left: 20rem; } }
  .moldura { position: relative; }
  .lupa-fixa { position: absolute; z-index: 2; left: var(--espaco-2); bottom: var(--espaco-2); width: 19rem; padding: var(--espaco-2); background: var(--superficie); border: var(--borda-fina) solid var(--destaque); border-radius: var(--raio-md); }
  @media (max-width: 60rem) { .lupa-fixa { position: static; width: auto; max-width: 26rem; margin: var(--espaco-2) auto 0; } }
</style>
